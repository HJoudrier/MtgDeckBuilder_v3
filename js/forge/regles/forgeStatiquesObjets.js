/* =====================================================================
   js/forge/regles/forgeStatiquesObjets.js — Des statiques rares, sur les objets et leurs cibles

   Lot F350. Chacune est un mode de statique que rien ne lisait :
   - **`MustTarget`** (Coalition Flag, Standard Bearer) : un adversaire qui choisit des cibles doit prendre
     un porte-drapeau s'il le peut. Ni les déclencheurs ni les copies n'y sont tenus ;
   - **`CantBeCopied`** (See Double), **`CountersRemain`** (Skullbriar), **`MaxCounter`** (Rasputin) ;
   - **`CantPhaseOut`** et le déclencheur **`PhaseOut`** (Ertai's Familiar, Spatial Binding) ;
   - **`IgnoreShroud`** (Autumn Willow), lu par `ciblable()` ;
   - **`IgnorePlaneswalkerZeroLoyaltyRule`** (Sanctum Lurker), lu par `appliqueSBA()` ;
   - **`CantGainControl`** et l'aura qu'on ne peut plus poser (Guardian Beast).
   ===================================================================== */

const statiqueObjet = (mode, cle) => (P, o) => statiquesMode(P, mode).length > 0 && !!statiqueQui(P, mode, (t, src, env) => objetOuRien(P, o, t[cle], src, env));

/* —— Le porte-drapeau ————————————————————————————————————————————————————————— */

forgeStatique('MustTarget', ['ValidSA', 'ValidTarget', 'ValidZone'], () => {});
/* Les candidats dont l'un doit être pris à cet emplacement, ou `null`. Un seul drapeau suffit au sort entier :
   l'obligation pèse sur le dernier emplacement qui peut encore en recevoir un. */
function drapeauExige(P, j, src, slots, si, cands, choix, extra, couleurs) {
  if (!statiquesMode(P, 'MustTarget').length || !extra || extra.declencheur || extra.copie) return null;
  const drapeau = c => typeof c === 'number' && !!statiqueQui(P, 'MustTarget', (t, s, env) => s.ctrl !== j && objetOuRien(P, obj(P, c), t.ValidTarget, s, env));
  const ici = cands.filter(drapeau);
  if (!ici.length || choix.some(cs => cs.some(drapeau))) return null;
  return slots.slice(si + 1).some(sl => ciblesLegales(P, sl, src, j, couleurs).some(drapeau)) ? null : ici;
}

/* —— Copies et marqueurs ———————————————————————————————————————————————————————— */

forgeStatique('CantBeCopied', ['ValidCard', 'EffectZone'], () => {});
copieSort = (g => function* (P, j, o, it, nouvelles) {
  if (o && statiquesPropresDuSort(P, o, 'CantBeCopied').length) return;
  yield* g(P, j, o, it, nouvelles);
})(copieSort);

/* « Counters remain on ~ as it moves to any zone other than a player's hand or library. » */
forgeStatique('CountersRemain', ['ValidCard', 'EffectZone'], () => {});
deplace = (g => function (P, id, vers, opts) {
  const o = obj(P, id), garde = o && (o.def.statiques || []).some(s => s.t && s.t.Mode === 'CountersRemain') ? {...o.marq} : null;
  const n = g(P, id, vers, opts), x = garde && n != null ? obj(P, n) : null;
  if (x && x.zone !== 'main' && x.zone !== 'bibliotheque') { x.marq = {...garde, ...x.marq}; P.ver++; }
  return n;
})(deplace);

/* Ces deux-là ne parlent que de la carte elle-même, où qu'elle soit : la zone écrite n'ajoute rien à tenir. */
statiqueTenable = (g => function (t) {
  return ((t.Mode === 'CountersRemain' && t.EffectZone === 'All') || (t.Mode === 'CantBeCopied' && t.EffectZone === 'Stack')) && t.ValidCard === 'Card.Self' ? true : g(t);
})(statiqueTenable);

/* « If ~ started the turn untapped » : noté avant le dégagement. */
debutDuTour = (g => function (P) { P.champ.forEach(id => { const o = obj(P, id); o.tourDegage = o.engage ? null : P.tour; }); g(P); })(debutDuTour);

forgeStatique('MaxCounter', ['ValidCard', 'CounterType', 'MaxNum'], () => {});
poseMarqueurs = (g => function (P, o, genre, n, src) {
  if (o && o.marq) for (const x of statiquesMode(P, 'MaxCounter')) {
    const t = x.s.t, env = envStatique(x.src, x.s);
    if (genreMarqueur(t.CounterType) === genre && objetOuRien(P, o, t.ValidCard, x.src, env)) n = Math.min(n, forgeNombre(P, t.MaxNum, env) - (o.marq[genre] || 0));
  }
  return n > 0 ? g(P, o, genre, n, src) : 0;
})(poseMarqueurs);

/* —— Ne pas sortir du jeu par le phasing ————————————————————————————————————————— */

forgeStatique('CantPhaseOut', ['ValidCard'], () => {});
/* « Until your next upkeep » : passe le dégagement, où le phasing agit, et finit à l'entretien. */
FORGE_DUREES.UntilYourNextUpkeep = 'prochainEntretien';
etape = (g => function* (P, e) {
  if (e === 'entretien' && (P.effets || []).some(x => x.fin === 'prochainEntretien' && x.ctrl === P.actif)) {
    P.effets = P.effets.filter(x => !(x.fin === 'prochainEntretien' && x.ctrl === P.actif)); P.ver++;
  }
  yield* g(P, e);
})(etape);
const dephasageInterdit = statiqueObjet('CantPhaseOut', 'ValidCard');
forgeMode('PhaseOut', ['ValidCard'], (P, t, e, s, env) => e.t === 'phaseOut' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));
forgeMode('PhaseOutAll', ['ValidCards'], (P, t, e, s, env) => e.t === 'phaseOutTous' && e.ids.some(id => valideOuRien(P, obj(P, id), t.ValidCards, s, env)));
/* « When ~ phases out » se déclenche du permanent qui vient de sortir : il n'est plus sur le champ quand la collecte passe. */
sourcesHorsChamp = (g => function (P) {
  const partis = new Set((P._evtsLot || []).filter(e => e.t === 'phaseOut').map(e => e.id));
  return partis.size ? [...g(P), ...[...partis].filter(id => !P.champ.includes(id)).map(id => obj(P, id)).filter(Boolean)] : g(P);
})(sourcesHorsChamp);
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'phasedOutSelf') return !!src && o.id === src.id;
  if (p === 'startedTheTurnUntapped') return o.tourDegage === P.tour;
  if (p === 'phasedOutOther') return !!src && o.id !== src.id;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'phasedOutSelf', 'phasedOutOther', 'startedTheTurnUntapped');

/* —— Le linceul qu'on ignore, le planeswalker à zéro ————————————————————————————— */

forgeStatique('IgnoreShroud', ['Activator', 'ValidEntity'], () => {});
function linceulIgnore(P, o, ctrl) {
  return !!statiqueQui(P, 'IgnoreShroud', (t, src, env) => joueurStatique(P, ctrl, t.Activator, src, env) && objetOuRien(P, o, t.ValidEntity, src, env));
}
forgeStatique('IgnorePlaneswalkerZeroLoyaltyRule', ['ValidCard'], () => {});
const loyauteNulleIgnoree = statiqueObjet('IgnorePlaneswalkerZeroLoyaltyRule', 'ValidCard');

/* —— Ce dont on ne prend pas le contrôle ————————————————————————————————————————— */

forgeStatique('CantGainControl', ['ValidCard'], () => {});
forgeSait('param', 'CantAttach.ValidCardToTarget');
const controleInterdit = statiqueObjet('CantGainControl', 'ValidCard');
/* Chaque effet pose le contrôle à sa façon (pour toujours, pour le tour, le temps d'un hôte) : on rend ce qu'il
   a pris plutôt que de l'empêcher partout. Un échange qui ne peut se faire entier ne se fait pas (règle 701.10b). */
for (const api of ['GainControl', 'ExchangeControl', 'GainControlVariant']) {
  FORGE_API[api].gen = (g => function* (P, t, env) {
    if (!statiquesMode(P, 'CantGainControl').length) return yield* g(P, t, env);
    const avant = new Map(P.champ.map(id => { const o = obj(P, id); return [id, {ctrl: o.ctrl, pret: o.pret, garde: controleInterdit(P, o)}]; }));
    yield* g(P, t, env);
    const pris = [...avant].filter(([id, a]) => obj(P, id) && obj(P, id).ctrl !== a.ctrl), gardes = pris.filter(([, a]) => a.garde);
    (api === 'ExchangeControl' && gardes.length ? pris : gardes).forEach(([id, a]) => {
      Object.assign(obj(P, id), {ctrl: a.ctrl, pret: a.pret, ctrlRendu: null, ctrlHote: null}); P.ver++;
    });
  })(FORGE_API[api].gen);
}
