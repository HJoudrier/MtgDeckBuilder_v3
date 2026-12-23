/* =====================================================================
   js/forge/lecture/forgeExprF.js — Des expressions et des joueurs désignés, pour EDHREC

   Lot F116.
   - **`TriggeredTarget$Valid`** (Battle Angels of Tyr) : ce que le joueur
     touché contrôle, jugé de son point de vue ;
   - **`TriggeredPlayersTargets$Amount`** (Hordewing Skaab) : combien de
     joueurs le lot de dégâts a touchés ;
   - **`Discarded$Amount`** (Forgotten Creation) : le nombre de cartes que
     le coût a défaussées ;
   - **`PlayerCount$HasPropertyHasCardsInHand`** (Aclazotz) : sans groupe
     écrit, tous les joueurs ;
   - **`Player.attackedBySourceThisTurn`** (Angel of Destiny) : les joueurs
     que cette créature a attaqués ce tour ;
   - **`TriggeredActivator`** (The Lord of Pain) et **`attackedYouTheirCurrentTurn`**
     (Faramir), **`lifeGTX`** (Breena) : trois propriétés de joueur ;
   - **« can only attack alone »** (Master of Cruelties) : seule, ou pas du
     tout.
   ===================================================================== */

forgeSait('expr', 'TriggeredTarget$Valid', 'TriggeredPlayersTargets$Amount', 'Discarded$Amount', 'PlayerCount$HasPropertyHasCardsInHand',
  'PlayerCountDefinedTriggeredPlayer$HasPropertyattackedYouTheirCurrentTurn', 'PlayerCountDefinedTriggeredAttackedTarget$HasPropertylifeGTX');
forgeSait('defini', 'Player.attackedBySourceThisTurn');
forgeSait('filtre', 'TriggeredActivator');

exprEtendue = (g => function (P, tete, q, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || {};
  let k;
  if (tete === 'TriggeredTarget' && (k = /^Valid (.+)$/.exec(q))) {
    const j = evt.joueur;
    return j == null ? 0 : objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, k[1], env.src, j, env)).length;
  }
  if (tete === 'TriggeredPlayersTargets' && q === 'Amount') { const l = lotDe(env); return l && l.joueurs ? l.joueurs.length : 0; }
  if (tete === 'Discarded' && q === 'Amount') return ((ctx.coutPaye || (env.src && env.src.lance && env.src.lance.coutPaye) || {}).defausses || []).length;
  if (tete === 'PlayerCount' && /^HasPropertyHasCardsIn/.test(q)) return compteJoueurs(P, 'PlayerCountPlayers', q, env);
  return g(P, tete, q, env);
})(exprEtendue);

definisEtendus = (g => function (P, v, env) {
  if (v === 'Player.attackedBySourceThisTurn') {
    const s = env.src, l = s && s.cibleTour && s.cibleTour.tour === P.tour ? [...new Set(s.cibleTour.l)] : [];
    return l.filter(j => !P.joueurs[j].elimine).map(j => ({j}));
  }
  return g(P, v, env);
})(definisEtendus);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const non = p[0] === '!', q = non ? p.slice(1) : p;
  if (q === 'TriggeredActivator') { const e = (env && env.ctx && env.ctx.evt) || {}; return (e.joueur === j) !== non; }
  if (p === 'lifeGTX') return P.joueurs[j].vie > forgeNombre(P, 'X', env);
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

aProprieteJoueur = (g => function (P, j, prop, env) {
  if (prop === 'attackedYouTheirCurrentTurn') { const J = P.joueurs[j]; return !!J.atq && J.atq.tour === P.tour && J.atq.defs.includes(env.ctrl); }
  if (prop === 'lifeGTX') return P.joueurs[j].vie > forgeNombre(P, 'X', env);
  return g(P, j, prop, env);
})(aProprieteJoueur);

/* —— Attaquer seul ————————————————————————————————————————————————— */

motCleForge = (g => function (def, k, face, jetons) {
  if (/^CARDNAME can only attack alone\.?$/.test(k)) { def.params.attaqueSeule = true; return true; }
  return g(def, k, face, jetons);
})(motCleForge);
limiteAttaquants = (g => function (P, choisis) {
  g(P, choisis);
  if (choisis.size > 1) for (const id of [...choisis.keys()]) if (obj(P, id).def.params.attaqueSeule || statiquesForgeSur(P, obj(P, id)).attaqueSeule) choisis.delete(id);
})(limiteAttaquants);
forgeSait('kw', 'CARDNAME can only attack alone.');

/* Master of Cruelties : « jusqu'à la fin du combat, ou plus tôt si l'hôte part », lu comme la fin du tour : un deuxième combat du même tour garderait l'effet, approximation assumée. */
FORGE_DUREES.UntilHostLeavesPlayOrEndOfCombat = 'tour';
