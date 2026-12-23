/* =====================================================================
   js/forge/cartes/forgeRaresB.js — D'autres tournures rares, suite de js/forge/cartes/forgeRaresA.js

   Lot F300 : des cartes cherchées sous contrainte — valeurs de mana ou
   forces toutes différentes (Seasons Past, Threats Undetected, Rip-Spawn
   Hunter), force totale bornée (Moorland Rescuer) ; une créature par force
   présente (Celestial Judgment) ; le nombre de cibles du sort lancé
   (Voracious Bibliophile) ; le nombre de joueurs attaqués (Commander Liara
   Portyr) ; les créatures que la cible a bloquées (Sewers of Estark).

   Lot F301 : quatre types parmi les cartes choisies (Winter) ; deux cibles
   sans type de créature commun (Rivals' Duel) ; deux marqueurs différents
   au choix (Grimdancer) ; un marqueur ôté de chacune de deux créatures
   (Dyadrine) ; les paires de couleurs (Niv-Mizzet, Guildpact).

   Lot F302 : une carte par paire de couleurs (Niv-Mizzet Reborn) ; la main
   regardée en partie (Slayer's Bounty) ; le dessus rangé par un autre
   (Tahngarth's Glare) ; la traversée du terrain sacrifié (Excavator) ; des
   capacités « as an instant » (Mana Screw, Jack-in-the-Mox).

   Lot F303 : les cartes mises au cimetière par la fouille, retenues
   (Discerning Taste) ; l'empreinte ôtée (Distant Memories) ; un marqueur
   au choix par créature (Invoke the Ancients).
   ===================================================================== */

/* La force d'une carte, où qu'elle soit. */
const forceDe = (P, o) => (o.zone === 'champ' ? car(P, o).force : +(o.def.force || 0)) || 0;

/* Le choix qui suit une contrainte se fait une carte à la fois, parmi celles
   qui la respectent encore. La contrainte, posée par l'effet, ne vaut que
   pour le premier choix de cartes qu'il demande. */
choisitCartes = (g => function* (P, j, ids, n, texte, q, min) {
  const c = P && P.contrainteChoix;
  if (!c || !(n > 1)) return yield* g(P, j, ids, n, texte, q, min);
  P.contrainteChoix = null;
  const pris = [];
  while (pris.length < n) {
    const reste = ids.filter(id => !pris.includes(id) && obj(P, id) && c(pris.map(x => obj(P, x)), obj(P, id)));
    if (!reste.length) break;
    const un = yield* g(P, j, reste, 1, texte, q, pris.length < (min || 0) ? 1 : 0);
    if (!un.length) break;
    pris.push(un[0]);
  }
  return pris;
})(choisitCartes);

/* La contrainte que dit la table, ou `null`. */
function contrainteForge(P, t, env) {
  if (t.DifferentCMC === 'True') return (l, o) => !l.some(x => mvDe(x) === mvDe(o));
  if (t.DifferentPower === 'True' || t.WithDifferentPowers === 'True') return (l, o) => !l.some(x => forceDe(P, x) === forceDe(P, o));
  if (t.WithTotalPower) { const max = forgeNombre(P, t.WithTotalPower, env); return (l, o) => l.reduce((s, x) => s + forceDe(P, x), 0) + forceDe(P, o) <= max; }
  return null;
}
function* sousContrainte(P, t, env, g) {
  P.contrainteChoix = contrainteForge(P, t, env);
  try { yield* g(P, {...t, DifferentCMC: undefined, DifferentPower: undefined, WithDifferentPowers: undefined, WithTotalPower: undefined}, env); }
  finally { P.contrainteChoix = null; }
}
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (!contrainteForge(P, t, env)) return yield* g(P, t, env);
  yield* sousContrainte(P, t, env, g);
})(FORGE_API.ChangeZone.gen);
FORGE_API.Dig.gen = (g => function* (P, t, env) {
  if (!contrainteForge(P, t, env)) return yield* g(P, t, env);
  yield* sousContrainte(P, t, env, g);
})(FORGE_API.Dig.gen);

/* « For each different power among creatures on the battlefield, choose a
   creature with that power » : une seule de même force, sans question. */
FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.EachDifferentPower !== 'True') return yield* g(P, t, env);
  const groupes = new Map();
  objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices || 'Creature', env.src, env.ctrl, env))
    .forEach(o => { const f = forceDe(P, o); groupes.set(f, [...(groupes.get(f) || []), o.id]); });
  const pris = [];
  for (const ids of groupes.values()) pris.push(...(ids.length === 1 ? ids : yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.choisir'), undefined, 1)));
  choixDe(P, env.src).cartes = pris;
})(FORGE_API.ChooseCard.gen);

/* « Whenever you cast a spell with one or more targets » : `ValidSA$
   Spell.numTargets GE1`, que la lecture des sorts lancés sait maintenant. */
saLisible = (g => function (v) { return /^Spell\.numTargets (EQ|GE|LE|GT|LT)\d+$/.test(v) || g(v); })(saLisible);
saValide = (g => function (P, v, e, s, env) {
  const m = /^Spell\.numTargets (EQ|GE|LE|GT|LT)(\d+)$/.exec(v || '');
  return m ? compareForge(ciblesDuSort(P, e.id).length, m[1], +m[2]) : g(P, v, e, s, env);
})(saValide);

exprEtendue = (g => function (P, tete, q, env) {
  const e = env && env.ctx && env.ctx.evt;
  if (tete === 'TriggeredSpellAbility>TargetedObjects' && q === 'Amount') return e ? ciblesDuSort(P, e.id).length : 0;
  if (tete === 'TriggeredPlayersAttackedTarget' && q === 'Amount') return e && e.defs ? new Set(e.defs.filter(d => d && d.j != null).map(d => d.j)).size : 0;
  return g(P, tete, q, env);
})(exprEtendue);

/* « Each creature it's blocking » (Sewers of Estark) : les attaquants que la
   cible a bloqués ce tour, comme pour la cible du parent (js/forge/cartes/forgeUniquesZ.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'blockedByValidThisTurn Targeted') return g(P, o, p, c, src, ctrl, env);
  const murs = P && env ? forgeDefinis(P, 'Targeted', env).map(x => x && x.id).filter(x => x != null) : [];
  return murs.length > 0 && (histoire(P).blocs || []).some(b => b.att === o.id && murs.includes(b.blq));
})(proprieteDesignee);

/* « Cards with four or more card types among them » (Winter) : un choix
   qui n'atteint pas le compte ne se fait pas du tout. */
choisitCartes = (g => function* (P, j, ids, n, texte, q, min) {
  const v = P && P.validationChoix;
  if (!v) return yield* g(P, j, ids, n, texte, q, min);
  P.validationChoix = null;
  const pris = yield* g(P, j, ids, n, texte, q, min);
  return v(pris.map(id => obj(P, id)).filter(Boolean)) ? pris : [];
})(choisitCartes);
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (!t.WithTotalCardTypes) return yield* g(P, t, env);
  const k = forgeNombre(P, t.WithTotalCardTypes, env);
  P.validationChoix = l => new Set([].concat(...l.map(o => o.def.types || []))).size >= k;
  try { yield* g(P, {...t, WithTotalCardTypes: undefined}, env); } finally { P.validationChoix = null; }
})(FORGE_API.ChangeZone.gen);

/* « Two target creatures that share no creature types » (Rivals' Duel) :
   une restriction entre cibles, jugée après le choix comme les autres. */
emplacementForge = (g => function (t, face) {
  const sl = g(t, face);
  if (sl && t.TargetsWithoutSameCreatureType === 'True') sl.restr = {...(sl.restr || {}), sansType: true};
  return sl;
})(emplacementForge);
restreintCibles = (g => function (P, sl, l) {
  const r = g(P, sl, l);
  if (!sl.restr || !sl.restr.sansType) return r;
  const out = [];
  for (const c of r) {
    const o = typeof c === 'number' ? obj(P, c) : null;
    if (!o || !out.some(x => typeof x === 'number' && obj(P, x) && partageTypeCreature(P, o, obj(P, x)))) out.push(c);
  }
  return out;
})(restreintCibles);

/* « Your choice of two different counters from among menace, deathtouch,
   and lifelink » (Grimdancer) : un marqueur de chaque sorte choisie. */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (!t.ChooseDifferent) return yield* g(P, t, env);
  const opts = String(t.CounterType || '').split(',').map(x => x.trim()).filter(Boolean), n = Math.min(+t.ChooseDifferent || 1, opts.length);
  const pris = [];
  while (pris.length < n) {
    const reste = opts.filter(x => !pris.includes(x));
    pris.push(reste[yield* choisitUn(P, env.ctrl, reste, msg('qv.choisir'), 0, env.ctx.source)] || reste[0]);
  }
  for (const c of pris) yield* g(P, {...t, CounterType: c, ChooseDifferent: undefined}, env);
})(FORGE_API.PutCounter.gen);

/* « Remove a +1/+1 counter from each of two creatures you control. If you
   do… » (Dyadrine) : il en faut autant que demandé, sinon rien. */
FORGE_API.RemoveCounter.gen = (g => function* (P, t, env) {
  if (!t.Choices || !t.ChoiceNum) return yield* g(P, t, env);
  const genre = genreMarqueur(t.CounterType), n = forgeNombre(P, t.ChoiceNum, env), k = forgeNombre(P, t.CounterNum || 1, env);
  const ids = P.champ.map(id => obj(P, id)).filter(o => o && (o.marq[genre] || 0) >= k && forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  let total = 0;
  if (ids.length >= n) {
    for (const id of yield* choisitCartes(P, env.ctrl, ids, n, msg('qv.retirerMarqueurs'), undefined, n)) {
      const o = obj(P, id); o.marq[genre] -= k; total += k; P.ver++;
      emet(P, {t: 'marqueurRetire', id, genre, n: k});
    }
  }
  if (t.RememberAmount === 'True') env.ctx.nombre = total;
})(FORGE_API.RemoveCounter.gen);

/* « The number of different two-color combinations among permanents you
   control » (Niv-Mizzet, the Firemind… Guildpact). */
agregeForge = (g => function (P, l, agg) {
  if (agg !== 'DifferentColorPair') return g(P, l, agg);
  const paires = new Set();
  l.forEach(o => { const c = [...new Set(car(P, o).couleurs || [])].sort(); c.forEach((a, i) => c.slice(i + 1).forEach(b => paires.add(a + b))); });
  return paires.size;
})(agregeForge);

/* « For each color pair, choose a card that's exactly those colors from
   among them » (Niv-Mizzet Reborn) : une carte par paire, le reste dessous
   dans un ordre au hasard. */
const PAIRES_COULEURS = ['WU', 'UB', 'BR', 'RG', 'GW', 'WB', 'UR', 'BG', 'RW', 'GU'];
FORGE_API.Dig.gen = (g => function* (P, t, env) {
  if (t.ForEachColorPair !== 'True') return yield* g(P, t, env);
  const j = env.ctrl, B = P.joueurs[j].bibliotheque, dessus = B.slice(-forgeNombre(P, t.DigNum || 1, env)).reverse();
  const exactement = (id, [a, b]) => { const c = new Set(obj(P, id).def.couleurs || []); return c.size === 2 && c.has(a) && c.has(b); };
  const pris = [];
  for (const paire of PAIRES_COULEURS) {
    const ids = dessus.filter(id => !pris.includes(id) && exactement(id, paire));
    if (ids.length) pris.push(...(ids.length === 1 ? ids : yield* choisitCartes(P, j, ids, 1, msg('qv.prendre'), undefined, 1)));
  }
  for (const id of pris) yield* deplaceForge(P, obj(P, id), 'main', env, {});
  melangeHasard(P.rng, dessus.filter(id => !pris.includes(id))).forEach(id => { retireDe(B, id); B.unshift(id); });
  P.ver++;
})(FORGE_API.Dig.gen);

/* Ce que le coût d'activation a sacrifié : l'élément de pile le garde dans
   son coût payé, que la résolution d'une capacité activée ne recopie pas
   parmi les sacrifiés du contexte. */
forgeDefinis = (g => function (P, val, env) {
  const l = g(P, val, env);
  if (l.length || (val !== 'Sacrificed' && val !== 'SacrificedCards')) return l;
  const cp = env && ((env.ctx && env.ctx.coutPaye) || (env.src && env.src.lance && env.src.lance.coutPaye));
  return ((cp && cp.sacrifies) || []).filter(Boolean);
})(forgeDefinis);

/* « Gains landwalk of each of the land types of the sacrificed land »
   (Excavator) : une traversée par type de base du terrain sacrifié. */
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (!t.DefinedLandwalk) return yield* g(P, t, env);
  const types = [...new Set([].concat(...forgeDefinis(P, t.DefinedLandwalk, env).filter(x => x && x.j == null).map(x => x.def.sousTypes || [])))]
    .filter(x => TERRAINS_DE_BASE.includes(x)).map(majuscule);
  if (!types.length) return;
  const objets = objetsForge(P, t, env).filter(o => o && o.zone === 'champ' && !o.lki);
  pompeForge(P, objets, {}, env);
  objets.forEach(o => { o.mods[o.mods.length - 1].passage = types; });
})(FORGE_API.Pump.gen);

/* « Then put the cards you didn't choose into your graveyard », retenues
   (Discerning Taste) : ce que la fouille a ajouté au cimetière. */
FORGE_API.Dig.gen = (g => function* (P, t, env) {
  if (t.RememberMovedToZone !== '2') return yield* g(P, t, env);
  const J = P.joueurs[env.ctrl], avant = new Set(J.cimetiere);
  yield* g(P, {...t, RememberMovedToZone: undefined}, env);
  J.cimetiere.filter(id => !avant.has(id)).forEach(id => retiensForge(env.ctx, id));
})(FORGE_API.Dig.gen);

/* « Put that card into their hand » (Distant Memories) : la carte partie
   n'est plus empreinte. */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (t.Unimprint !== 'True') return yield* g(P, t, env);
  const partis = objetsForge(P, t, env).filter(Boolean).map(o => o.id);
  yield* g(P, {...t, Unimprint: undefined}, env);
  const e = empreinteDe(P, env.ctx, env.src);
  partis.forEach(id => { const i = e.indexOf(id); if (i >= 0) e.splice(i, 1); });
})(FORGE_API.ChangeZone.gen);

/* « For each of them, put your choice of a vigilance, reach, or trample
   counter on it » (Invoke the Ancients) : un choix par objet désigné. */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (t.CounterTypePerDefined !== 'True') return yield* g(P, t, env);
  const opts = String(t.CounterType || '').split(',').map(x => x.trim()).filter(Boolean), n = forgeNombre(P, t.CounterNum || 1, env);
  for (const o of forgeDefinis(P, t.Defined || 'Self', env).filter(x => x && x.j == null && x.zone === 'champ' && !x.lki)) {
    const c = opts[yield* choisitUn(P, env.ctrl, opts, msg('qv.choisir'), 0, env.ctx.source)] || opts[0];
    poseMarqueurs(P, o, genreMarqueur(c), n, env.src);
  }
})(FORGE_API.PutCounter.gen);

/* Deux précisions sans effet sur la partie : ce qu'on regarde de la main
   révélée (Slayer's Bounty), qui range le dessus d'une bibliothèque, que le
   moteur laisse dans l'ordre (Tahngarth's Glare). */
forgeSait('param', 'RevealHand.RevealType', 'RearrangeTopOfLibrary.RearrangePlayer', 'Dig.ForEachColorPair', 'Pump.DefinedLandwalk');
/* « Activate only as an instant » : la vitesse d'une capacité activée qui
   passe par la pile, et l'indice laissé à l'automate de Forge (Frozen Solid). */
forgeSait('param', 'Dig.RememberMovedToZone', 'ChangeZone.Unimprint', 'PutCounter.CounterTypePerDefined', 'ChangeZoneAll.Random');
forgeValeurs('Dig.RememberMovedToZone', ['2']);
/* « Shuffles their hand and graveyard into their library » : `Random$` ne dit
   que l'ordre au hasard, que le mélange donne déjà (Mine, Mine, Mine!). */
forgeValeurs('ChangeZoneAll.Random', v => v === 'True');
forgeSait('param', 'FlipCoin.InstantSpeed', 'RollDice.InstantSpeed', 'PreventDamage.InstantSpeed', 'Untap.AddSVar');

forgeSait('param', 'ChangeZone.WithTotalCardTypes', 'Fight.TargetsWithoutSameCreatureType', 'PutCounter.ChooseDifferent', 'RemoveCounter.ChoiceNum');
forgeSait('expr', '$DifferentColorPair');
forgeSait('param', 'ChangeZone.DifferentCMC', 'ChangeZone.DifferentPower', 'ChangeZone.WithTotalPower', 'Dig.WithDifferentPowers', 'ChooseCard.EachDifferentPower');
forgeSait('expr', 'TriggeredSpellAbility>TargetedObjects$Amount', 'TriggeredPlayersAttackedTarget$Amount');
forgeSait('filtre', 'blockedByValidThisTurn Targeted');
