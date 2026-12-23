/* =====================================================================
   js/forge/lecture/forgeChoixJoueurs.js — Se souvenir des joueurs qu'on a choisis

   Lot F120. `ChoosePlayer | RememberChosen$ True` (Gluntch, the Bestower :
   « choose a player… choose a second player… a third ») : le joueur choisi
   se retient pour la suite de la chaîne, d'où le choix suivant l'écarte
   (`Choices$ Player.!IsRemembered`).
   ===================================================================== */

forgeSait('param', 'ChoosePlayer.RememberChosen');

FORGE_API.ChoosePlayer.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.RememberChosen !== 'True') return;
  const j = choixDe(P, env.src).joueur;
  if (j != null) retiensForge(env.ctx, {j});
})(FORGE_API.ChoosePlayer.gen);

/* « Player.!IsRemembered » : tout joueur que la chaîne n'a pas encore retenu. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === '!IsRemembered') return !(env && env.ctx && (env.ctx.memoJ || []).includes(j));
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
