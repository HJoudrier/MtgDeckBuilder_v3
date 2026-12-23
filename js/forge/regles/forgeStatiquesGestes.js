/* =====================================================================
   js/forge/regles/forgeStatiquesGestes.js — Des statiques rares, sur le combat et les gestes d'un joueur

   Lot F350, la suite de js/forge/regles/forgeStatiquesObjets.js :
   - **`PlayerMustAttack`** (Trove of Temptation) : c'est le joueur qui doit attaquer, avec l'attaquant qu'il
     veut ; `declareAttaquants()` n'en désigne un que s'il n'en a envoyé aucun ;
   - **`AttackVigilance`** (Johan), **`CanBlockIfReach`** (Dragon Hunter) ;
   - **`Panharmonicon`** selon la source des dégâts (Felix Five-Boots) ;
   - **`ForetellAnyTurn`** et le présage moins cher (Cosmos Charger), **`PlotZone`** (Fblthp) ;
   - **`FlipCoinMod`** (Edgar), **`CantVenture`** (Keen-Eared Sentry).
   ===================================================================== */

/* —— Le combat ————————————————————————————————————————————————————————————————— */

forgeStatique('PlayerMustAttack', ['ValidPlayer', 'MustAttack'], () => {});
/* Le défenseur répond-il à « you or a planeswalker you control » ? */
function defenseurExige(P, d, v, src, env) {
  return !v || v.split(',').some(f => d.j != null ? /^(You|Opponent|Player)\b/.test(f) && forgeValideJoueur(P, d.j, f, src.ctrl, env)
    : !/^(You|Opponent|Player)\b/.test(f) && objetOuRien(P, obj(P, d.pw), f, src, env));
}
function joueurDoitAttaquer(P, j, cands, defenseurs, choisis) {
  for (const {src, s} of statiquesMode(P, 'PlayerMustAttack')) {
    const env = envStatique(src, s);
    if (!joueurStatique(P, j, s.t.ValidPlayer, src, env) || !conditionForge(P, s.t, env)) continue;
    const permis = defenseurs.filter(d => defenseurExige(P, d, s.t.MustAttack, src, env));
    if ([...choisis.values()].some(d => permis.includes(d))) continue;
    const essai = id => permis.find(d => attaquePermise(P, obj(P, id), d) && !taxeAttaque(P, obj(P, id), d));
    /* D'abord une créature restée à la maison ; à défaut, une de celles qui attaquent ailleurs. */
    const id = [...cands.filter(x => !choisis.has(x)), ...choisis.keys()].find(essai);
    if (id != null) choisis.set(id, essai(id));
  }
}

forgeStatique('AttackVigilance', ['ValidCard'], () => {});
const attaqueSansEngager = statiqueObjet('AttackVigilance', 'ValidCard');
CACHES_DU_TOUR["cardname can't attack."] = {nePeutAttaquer: true};
forgeSait('kwval', "cardname can't attack.");

forgeStatique('CanBlockIfReach', ['ValidAttacker', 'ValidBlocker'], () => {});
/* « ~ can block Dragons as though it had reach. » */
function bloqueCommePortee(P, a, b) {
  return !!statiqueQui(P, 'CanBlockIfReach', (t, src, env) => objetOuRien(P, a, t.ValidAttacker, src, env) && objetOuRien(P, b, t.ValidBlocker, src, env));
}

conditionForge = (g => function (P, t, env) {
  const e = evtPanharmonicon;
  if (e && t && t.Mode === 'Panharmonicon' && (t.ValidSource || t.CombatDamage)) {
    if (t.CombatDamage && !!e.combat !== (t.CombatDamage === 'True')) return false;
    if (t.ValidSource && !objetOuRien(P, e.source != null ? passeOuPresent(P, e.source) : null, t.ValidSource, env.src, env)) return false;
  }
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Panharmonicon.ValidSource', 'Panharmonicon.CombatDamage');

/* —— Présager, comploter ———————————————————————————————————————————————————————— */

forgeStatique('ForetellAnyTurn', ['ValidPlayer'], () => {});
FAMILLES_COUT['Static.Foretelling'] = 'presage';
function presageTousTours(P, j) { return !!statiqueQui(P, 'ForetellAnyTurn', (t, src, env) => joueurStatique(P, j, t.ValidPlayer, src, env)); }
function coutPresager(P, j) { const n = reductionFamille(P, j, 'presage'); return n ? moinsGenerique(MANA_DEUX, n) : MANA_DEUX; }

forgeStatique('PlotZone', ['ValidCard'], () => {});
/* La carte du dessus qu'on peut comploter pour son coût de mana (Fblthp), ou `null`. */
function complotDuDessus(P, j) {
  if (!statiquesMode(P, 'PlotZone').length) return null;
  const B = P.joueurs[j].bibliotheque, o = obj(P, B[B.length - 1]);
  return o && o.def.cout && statiqueQui(P, 'PlotZone', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)) ? o : null;
}
coutComplot = (g => function (P, j, o) {
  if (o.zone !== 'bibliotheque') return g(P, j, o);
  const n = reductionFamille(P, j, 'complot');
  return n ? moinsGenerique(o.def.cout, n) : o.def.cout;
})(coutComplot);
actionsComplot = (g => function (P, j, rituel) {
  const r = g(P, j, rituel), o = rituel ? complotDuDessus(P, j) : null;
  return o && planPaiement(P, j, coutComplot(P, j, o), 0) ? [...r, {k: 'comploter', id: o.id}] : r;
})(actionsComplot);
complote = (g => function* (P, j, a) {
  const o = obj(P, a.id);
  if (!o || o.zone !== 'bibliotheque') return yield* g(P, j, a);
  if (complotDuDessus(P, j) !== o || !paieMana(P, j, coutComplot(P, j, o), 0)) return false;
  obj(P, deplace(P, o.id, 'exil')).complotTour = P.tour;
  jn(P, 'jn.complote', {jo: P.joueurs[j].nom, carte: o.def.nom});
  return true;
})(complote);

/* —— La pièce, le donjon ———————————————————————————————————————————————————————— */

/* Edgar : la première pièce lancée chaque tour tombe du bon côté. */
forgeStatique('FlipCoinMod', ['ValidPlayer', 'Result'], () => {});
pieceGagnee = (g => function (P, j) {
  const J = P.joueurs[j], x = statiqueQui(P, 'FlipCoinMod', (t, src, env) => joueurStatique(P, j, t.ValidPlayer, src, env));
  const r = x ? x.s.t.Result === 'True' : g(P, j);
  J.piecesTour = {tour: P.tour, n: piecesDuTour(P, j) + 1};
  P.ver++;
  return r;
})(pieceGagnee);
function piecesDuTour(P, j) { const k = P.joueurs[j].piecesTour; return k && k.tour === P.tour ? k.n : 0; }
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Count' && q === 'YouFlipThisTurn' ? piecesDuTour(P, env.ctrl) : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$YouFlipThisTurn');

forgeStatique('CantVenture', ['ValidPlayer'], () => {});
FORGE_API.Venture.gen = (g => function* (P, t, env) {
  if (statiqueQui(P, 'CantVenture', (s, src, e) => joueurStatique(P, env.ctrl, s.ValidPlayer, src, e))) return;
  P.joueurs[env.ctrl].aventureTour = P.tour; P.ver++;
  yield* g(P, t, env);
})(FORGE_API.Venture.gen);
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  return p === 'VenturedThisTurn' ? P.joueurs[j].aventureTour === P.tour : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
forgeSait('filtre', 'VenturedThisTurn');
