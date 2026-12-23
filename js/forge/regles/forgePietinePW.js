/* =====================================================================
   js/forge/regles/forgePietinePW.js — « Trample over planeswalkers »

   Lot F160. `K:Trample:Planeswalker` (Kevin, Questing Dragon ; Thrasta,
   Tempest's Roar) : bloquée pendant qu'elle attaque un planeswalker, la
   créature assigne d'abord ce qu'il faut au planeswalker, puis le reste au
   joueur qui le contrôle. Le piétinement ordinaire s'arrête au planeswalker ;
   ici on coupe sa part au-delà de sa loyauté et on la tourne vers son maître.
   ===================================================================== */

motCleForge = (g => function (def, k, face, jetons) {
  if (k !== 'Trample:Planeswalker') return g(def, k, face, jetons);
  if (!g(def, 'Trample', face, jetons)) return false;
  def.params.pietinePW = true;
  return true;
})(motCleForge);

/* Les coups d'une part de dégâts : un seul, sauf piétineur sur planeswalker au-delà de sa loyauté. */
function coupsPietinePW(P, a, cible, n, reste) {
  if (!reste || !cible || cible.j != null || !a.def.params.pietinePW) return [[a, cible, n]];
  const loyaute = Math.max(0, (cible.marq || {}).loyaute || 0);
  return n > loyaute ? [[a, cible, loyaute], [a, {j: cible.ctrl}, n - loyaute]].filter(x => x[2] > 0) : [[a, cible, n]];
}
