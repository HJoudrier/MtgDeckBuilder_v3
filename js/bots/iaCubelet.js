/* =====================================================================
   js/bots/iaCubelet.js — Quelle carte poser en terrain, au cubelet

   Chaque terrain y coûte une carte. Le joueur automatique donne la moins utile
   de sa main, et s'arrête quand un terrain de plus ne paierait plus rien : sans
   cela il viderait sa main en terrains, un par tour, jusqu'à la fin.
   ===================================================================== */

/* En dessous, on pose toujours : une main qui ne lance rien ne vaut rien. */
const TERRAINS_CUBELET_MIN = 4;

/* Ce que vaut de poser cette carte face cachée. Au-dessus de cent, comme tout
   terrain, pour passer avant les sorts ; négatif, on la garde. */
function noteTerrainCache(P, j, id) {
  const reste = P.joueurs[j].main.filter(x => x !== id), n = champDe(P, j).filter(o => estType(o, 'land')).length;
  /* Un terrain de plus sert encore à lancer plus gros, ou deux sorts dans le même tour. */
  const couts = reste.map(x => obj(P, x).def.mv), attend = couts.some(mv => mv > n) || couts.reduce((s, mv) => s + mv, 0) > n + 3;
  if (n >= TERRAINS_CUBELET_MIN && !attend) return -1;
  /* La dernière carte de la main, si elle peut se lancer, se lance. */
  if (n > 2 && !reste.length && obj(P, id).def.mv <= n) return -1;
  return Math.max(101, 130 - utiliteEnMain(P, j, id));
}
