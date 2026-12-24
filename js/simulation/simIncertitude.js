/* =====================================================================
   js/simulation/simIncertitude.js — Ce qu'un chiffre d'un lot vaut vraiment

   Un gain de « +6 pts » sur quarante parties ne dit presque rien, et rien ne
   le disait. Chaque écart porte donc l'intervalle où il se tient à 95 %, écrit
   et dessiné : un point pour la mesure, un trait pour la marge, un repère
   pour « aucun effet ». Tant que le trait touche le repère, le hasard suffit
   à expliquer l'écart, et le verdict le dit en mots.

   Tout se calcule depuis les décomptes que le résumé d'un lot garde déjà :
   les lots d'hier ont leur marge sans être rejoués.
   ===================================================================== */

/* L'intervalle à 95 % de l'écart entre deux proportions, k1/n1 − k2/n2, par
   la méthode de Newcombe : les intervalles de Wilson des deux, combinés. Il
   reste juste sur de petits effectifs, où la formule usuelle donne une marge
   nulle dès qu'une carte n'a connu que des victoires. */
function ecartProportions(k1, n1, k2, n2) {
  if (!n1 || !n2) return null;
  const p1 = k1 / n1, p2 = k2 / n2, [b1, h1] = wilson(k1, n1), [b2, h2] = wilson(k2, n2), d = p1 - p2;
  return {d, bas: d - Math.hypot(p1 - b1, h2 - p2), haut: d + Math.hypot(h1 - p1, p2 - b2)};
}

/* Ce qu'un écart permet de conclure. */
const verdictEcart = e => e.bas > 0 ? 'favorable' : e.haut < 0 ? 'defavorable' : 'incertain';

/* Le point, sa marge et le repère, sur une échelle commune à toutes les
   lignes. Une marge plus large que l'échelle s'arrête au bord. */
function margeSVG(val, bas, haut, min, max, repere, classe = '') {
  const x = v => Math.round((4 + (Math.min(max, Math.max(min, v)) - min) / (max - min) * 112) * 10) / 10;
  return `<svg class="sm ${classe}" viewBox="0 0 120 16" aria-hidden="true"><line class="sm-repere" x1="${x(repere)}" x2="${x(repere)}" y1="0" y2="16"/>
    <line class="sm-marge" x1="${x(bas)}" x2="${x(haut)}" y1="8" y2="8"/><circle class="sm-point" cx="${x(val)}" cy="8" r="4"/></svg>`;
}

/* Un écart en points de pourcentage, avec son signe. */
const pointsSignes = x => { const n = Math.round(x * 100); return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); };

/* L'écart de chaque carte, et l'échelle qui les contient tous : celle des
   cartes assez vues, arrondie à dix points, cinquante au plus. */
function ecartsCartes(cartes) {
  const e = new Map(cartes.map(c => [c.nom, ecartProportions(c.vPiochee, c.piochee, c.vNon, c.non)]));
  const vus = cartes.filter(c => c.piochee >= 10 && e.get(c.nom)).map(c => e.get(c.nom));
  const max = Math.min(.5, Math.max(.1, Math.ceil(Math.max(0, ...vus.map(x => Math.max(-x.bas, x.haut))) * 10) / 10));
  return {e, max};
}

/* Les deux cases d'une carte : son gain et sa marge, puis le dessin et ce
   qu'on peut en conclure. */
function gainHTML(ecart, max) {
  if (!ecart) return '<td>—</td><td></td>';
  const v = verdictEcart(ecart);
  return `<td>${t('simRes.pts', {n: pointsSignes(ecart.d)})}<br><small class="muted">${t('simMarge.deA', {a: pointsSignes(ecart.bas), b: pointsSignes(ecart.haut)})}</small></td>
    <td class="sm-case">${margeSVG(ecart.d, ecart.bas, ecart.haut, -max, max, 0, v)}<small class="sm-verdict ${v}">${t('simMarge.' + v)}</small></td>`;
}
