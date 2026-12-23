/* =====================================================================
   js/forge/regles/forgePiecesNotees.js — Des pièces que l'on retient

   Lot F356. Mana Clash et Goblin Assassin font jouer une pièce à plusieurs
   joueurs, puis s'en prennent à ceux qui ont eu pile (`RememberResult$
   True`, `FlippedTails`) : le résultat de chacun se garde jusqu'à ce que
   l'effet l'efface (`Cleanup | ClearCoinFlips$`).
   ===================================================================== */

FORGE_API.FlipCoin.prepare = (p => function (t, op) {
  if (t.RememberResult !== 'True') return p.call(this, t, op);
  const {Flipper, ...u} = t;
  return t.NoCall === 'True' && /^(Player|Remembered)$/.test(Flipper || '') && p.call(this, u, op);
})(FORGE_API.FlipCoin.prepare);
FORGE_API.FlipCoin.gen = (g => function* (P, t, env) {
  if (t.RememberResult !== 'True') return yield* g(P, t, env);
  const joueurs = t.Flipper === 'Player' ? vivants(P).map(J => J.i) : joueursForge(P, {Defined: t.Flipper}, env);
  for (const j of joueurs) {
    const face = pieceGagnee(P, j);
    (P.pieces = P.pieces || {})[j] = face ? 'face' : 'pile';
    jn(P, 'jn.pieceDe', {jo: P.joueurs[j].nom, res: msg(face ? 'jn.pieceFace' : 'jn.piecePile')});
    emet(P, {t: 'piece', joueur: j, gagne: null});
    yield* joueSous(P, env, face ? t.HeadsSubAbility : t.TailsSubAbility);
  }
})(FORGE_API.FlipCoin.gen);
FORGE_API.Cleanup.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.ClearCoinFlips === 'True') P.pieces = null;
})(FORGE_API.Cleanup.gen);

const ontEuPile = P => Object.keys(P.pieces || {}).map(Number).filter(j => P.pieces[j] === 'pile' && !P.joueurs[j].elimine);
definisEtendus = (g => function (P, v, env) { return v === 'FlippedTails' ? ontEuPile(P).map(j => ({j})) : g(P, v, env); })(definisEtendus);
forgeValideJoueur = (g => function (P, j, valid, ctrl, env) { return valid === 'FlippedTails' ? ontEuPile(P).includes(j) : g(P, j, valid, ctrl, env); })(forgeValideJoueur);
forgeSait('param', 'FlipCoin.RememberResult', 'Cleanup.ClearCoinFlips');
forgeSait('defini', 'FlippedTails');
forgeSait('filtre', 'FlippedTails');
