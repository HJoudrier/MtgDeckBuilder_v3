/* =====================================================================
   js/forge/regles/forgeDeclencheursI.js — Lot F204 : des déclencheurs nouveaux

   Chacun écoute un geste que le moteur faisait déjà sans le dire :
   - `Exerted` : une créature exercée, à l'attaque ou pour un coût
     (Resolute Survivors, Vizier of the True) ;
   - `Enlisted` : une créature enrôlée, et celle qui enrôle (Guardian of
     New Benalia, Goblin Morale Sergeant) ;
   - `FlippedCoin` : une pièce gagnée ou perdue (Chance Encounter, Okaun) ;
   - `AttackerBlockedOnce` : un ou plusieurs attaquants bloqués, une fois
     par lot (Hezrou) ;
   - `CounterAddedAll` : des marqueurs posés sur un ou plusieurs
     permanents, une fois par lot (Cloaked Cadet, Bioessence Hydra) ;
   - `Crewed` : une créature qui a piloté un véhicule (Gearshift Ace) ;
   - `SpellCopy` : un sort copié (Kalamax, Mage Hunter).
   ===================================================================== */

/* —— Les évènements ——————————————————————————————————————————————————— */

/* L'exertion se lit sur le drapeau `exerce` : posé à l'attaque
   (js/forge/regles/forgeStatiquesB.js) ou par un coût (js/jeu/jeuCoutsB.js). */
const exercees = l => new Set(l.filter(o => o && o.exerce).map(o => o.id));
exertsAttaque = (g => function* (P, j, choisis) {
  const l = [...choisis.keys()].map(id => obj(P, id)), avant = exercees(l);
  yield* g(P, j, choisis);
  l.filter(o => o && o.exerce && !avant.has(o.id)).forEach(o => emet(P, {t: 'exerce', id: o.id, joueur: j}));
})(exertsAttaque);
paieAutreB = (g => function* (P, j, o, c) {
  const avant = !!(o && o.exerce), r = yield* g(P, j, o, c);
  if (c.exerce && o && o.exerce && !avant) emet(P, {t: 'exerce', id: o.id, joueur: j});
  return r;
})(paieAutreB);

/* La créature enrôlée est celle que l'enrôlement vient d'engager (js/forge/motsCles/forgeMotsClesJ.js). */
FORGE_API.Enlist.gen = (g => function* (P, t, env) {
  const a = env.src && obj(P, env.src.id);
  const libres = a ? champDe(P, a.ctrl).filter(o => !o.engage).map(o => o.id) : [];
  yield* g(P, t, env);
  const x = libres.map(id => obj(P, id)).find(o => o && o.engage && o.id !== a.id);
  if (a && x && a.enrole === P.tour) emet(P, {t: 'enrole', id: a.id, enrolee: x.id, joueur: a.ctrl});
})(FORGE_API.Enlist.gen);

/* Le sort copié : l'original porte ce que la copie montre. */
copieSort = (g => function* (P, j, o, it, nouvelles) {
  const n = P.pile.length;
  yield* g(P, j, o, it, nouvelles);
  if (P.pile.length > n && o) emet(P, {t: 'copieSort', id: o.id, joueur: j, copie: P.pile[P.pile.length - 1].id});
})(copieSort);

/* —— Les déclencheurs ———————————————————————————————————————————————— */

forgeMode('Exerted', ['ValidCard', 'ValidPlayer'], (P, t, e, s, env) => e.t === 'exerce' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env) &&
  joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));
forgeMode('Enlisted', ['ValidCard', 'ValidEnlisted'], (P, t, e, s, env) => e.t === 'enrole' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env) &&
  valideOuRien(P, obj(P, e.enrolee), t.ValidEnlisted, s, env));
forgeMode('FlippedCoin', ['ValidPlayer', 'ValidResult'], (P, t, e, s, env) => e.t === 'piece' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env) &&
  (!t.ValidResult || (t.ValidResult === 'Win' ? e.gagne === true : t.ValidResult === 'Lose' ? e.gagne === false : true)));
forgeMode('AttackerBlockedOnce', ['ValidCard'], (P, t, e, s, env) => e.t === 'estBloque' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));
MODES_PAR_LOT.add('AttackerBlockedOnce');
/* « Put that many » : le nombre de l'évènement qui déclenche, celui d'un seul permanent le plus souvent. */
forgeMode('CounterAddedAll', ['CounterType', 'Valid'], (P, t, e, s, env) => e.t === 'marqueur' && (!t.CounterType || genreMarqueur(t.CounterType) === e.genre) &&
  valideOuRien(P, obj(P, e.id), t.Valid, s, env));
MODES_PAR_LOT.add('CounterAddedAll');
forgeMode('Crewed', ['ValidCrew', 'ValidVehicle'], (P, t, e, s, env) => e.t === 'equipe' && (e.ids || []).some(id => valideOuRien(P, obj(P, id), t.ValidCrew, s, env)) &&
  valideOuRien(P, obj(P, e.id), t.ValidVehicle, s, env));
forgeMode('SpellCopy', ['ValidCard', 'ValidActivatingPlayer'], (P, t, e, s, env) => e.t === 'copieSort' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env) &&
  joueurOuRien(P, e.joueur, t.ValidActivatingPlayer, s, env));

/* « That creature » : la créature enrôlée. */
definisEtendus = (g => function (P, v, env) {
  if (v === 'TriggeredEnlisted') { const e = env.ctx && env.ctx.evt, o = e && e.enrolee != null ? passeOuPresent(P, e.enrolee) : null; return o ? [o] : []; }
  return g(P, v, env);
})(definisEtendus);
forgeSait('defini', 'TriggeredEnlisted');
