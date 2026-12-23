/* =====================================================================
   js/forge/lecture/forgeExprJoueurs.js — Ce que les joueurs ont subi, et le mana payé

   Lot F179.
   - les propriétés de joueur `withMoreLandsThanYou`, `wasDealtDamageThisTurn`,
     `wasDealtNonCombatDamageThisTurn`, `controlsArtifact`, `IsCorrupted`
     (trois marqueurs poison ou plus) et `hasInitiative` ;
   - `PlayerCount…$LifeLostLastTurn` (la vie perdue au tour d'avant, que
     l'historique garde, js/jeu/jeuHistorique.js), `$DamageThisTurn` (les
     blessures reçues) et `$HighestCardsInGraveyard` ;
   - `Count$NumInAllHands`, `Count$YouCastThisGame`, `Count$YouSurveilThisTurn`,
     `Count$YouRolledThisTurn` : trois compteurs de plus, tenus à l'émission
     des évènements comme le reste de l'historique ;
   - `Count$ManaColorsPaid` (les couleurs payées pour la capacité, ou pour le
     sort), `Count$EachSpentToCast.U` (combien de ce mana), `Count$TotalManaSpent`
     et `Count$TotalManaSpent Treasure` : les Trésors parmi les sources du
     paiement se comptent quand on paie (`manaTresors`, porté jusqu'à la
     résolution, js/jeu/jeuActions.js et js/jeu/jeuPile.js).
   ===================================================================== */

noteHistorique = (g => function (P, e) {
  g(P, e);
  const h = histoire(P);
  if (e.t === 'degatsJoueur' && !e.combat) plusUn(h.horsCombatRecus = h.horsCombatRecus || {}, e.joueur, e.n || 0);
  if (e.t === 'surveil') plusUn(h.surveils = h.surveils || {}, e.joueur);
  if (e.t === 'de') { plusUn(h.des = h.des || {}, e.joueur, e.nb || 1); e.rang = h.des[e.joueur]; }
  if (e.t === 'lance' && P.joueurs[e.joueur]) P.joueurs[e.joueur].lancesPartie = (P.joueurs[e.joueur].lancesPartie || 0) + 1;
})(noteHistorique);

aProprieteJoueur = (g => function (P, j, prop, env) {
  const h = histoire(P), terrains = i => champDe(P, i).filter(o => estType(o, 'land')).length;
  switch (prop) {
    case 'withMoreLandsThanYou': return terrains(j) > terrains(env.ctrl);
    case 'wasDealtDamageThisTurn': return ((h.degatsRecus || {})[j] || 0) > 0;
    case 'wasDealtNonCombatDamageThisTurn': return ((h.horsCombatRecus || {})[j] || 0) > 0;
    case 'controlsArtifact': return champDe(P, j).some(o => estType(o, 'artifact'));
    case 'IsCorrupted': return (P.joueurs[j].poison || 0) >= 3;
    case 'hasInitiative': return P.initiative === j;
  }
  return g(P, j, prop, env);
})(aProprieteJoueur);

quantiteGroupe = (g => function (P, qui, q, env) {
  if (!/^(LifeLostLastTurn|DamageThisTurn|HighestCardsInGraveyard)$/.test(q)) return g(P, qui, q, env);
  const J = groupeJoueurs(P, qui, env);
  if (J == null) return undefined;
  if (q === 'HighestCardsInGraveyard') return Math.max(0, ...J.map(j => P.joueurs[j].cimetiere.length));
  const m = q === 'LifeLostLastTurn' ? (P.histPrec || {}).perdu || {} : histoire(P).degatsRecus || {};
  return J.reduce((s, j) => s + (m[j] || 0), 0);
})(quantiteGroupe);

/* Combien des sources d'un paiement étaient des Trésors. Lu au moment de payer : le Trésor sacrifié
   aura disparu, instantané compris, quand la capacité se résoudra. */
function tresorsDe(P, sources) {
  return (sources || []).filter(id => { const o = obj(P, id) || P.lkis.get(id); return !!o && (o.lki ? o.sousTypes || [] : car(P, o).sousTypes || []).includes('treasure'); }).length;
}

/* Le mana payé pour ce qui se résout : celui de la capacité, sinon celui du sort. */
const manaPaye = env => (env.ctx && env.ctx.manaDepense) || manaDepenseDe(env.src) || {};

exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'Count') return g(P, tete, q, env);
  const h = histoire(P), j = env.ctrl;
  let m;
  if (q === 'NumInAllHands') return P.joueurs.reduce((s, J) => s + J.main.length, 0);
  if (q === 'YouCastThisGame') return P.joueurs[j].lancesPartie || 0;
  if (q === 'YouSurveilThisTurn') return (h.surveils || {})[j] || 0;
  if (q === 'YouRolledThisTurn') return (h.des || {})[j] || 0;
  if (q === 'ManaColorsPaid') { const k = manaPaye(env); return ['W', 'U', 'B', 'R', 'G'].filter(c => k[c] > 0).length; }
  if ((m = /^EachSpentToCast\.([WUBRGC])$/.exec(q))) return manaDepenseDe(env.src) ? manaDepenseDe(env.src)[m[1]] || 0 : 0;
  if ((m = /^TotalManaSpent( Treasure)?$/.exec(q))) {
    if (!m[1]) return Object.values(manaPaye(env)).reduce((s, n) => s + n, 0);
    /* Chaque Trésor sacrifié a donné un mana : compté au paiement, quand on le voyait encore (`tresorsDe`). */
    return (env.ctx && env.ctx.manaTresors) || ((env.src && env.src.manaDe) || {}).treasure || 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('expr', 'Count$NumInAllHands', 'Count$YouCastThisGame', 'Count$YouSurveilThisTurn', 'Count$YouRolledThisTurn', 'Count$ManaColorsPaid',
  'Count$EachSpentToCast', 'Count$TotalManaSpent',
  ...['Players', 'Opponents', 'RegisteredOpponents', 'PropertyYou', 'DefinedRegistered', 'DefinedTriggeredPlayer', ''].flatMap(w =>
    ['HasPropertywithMoreLandsThanYou', 'HasPropertywasDealtDamageThisTurn', 'HasPropertywasDealtNonCombatDamageThisTurn', 'HasPropertycontrolsArtifact',
      'HasPropertyIsCorrupted', 'HasPropertyhasInitiative', 'LifeLostLastTurn', 'DamageThisTurn', 'HighestCardsInGraveyard'].map(q => 'PlayerCount' + w + '$' + q)));
