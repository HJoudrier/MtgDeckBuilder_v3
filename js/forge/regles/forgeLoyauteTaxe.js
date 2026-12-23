/* =====================================================================
   js/forge/regles/forgeLoyauteTaxe.js — Une capacité de loyauté qui coûte un marqueur de plus

   Lot F120. `RaiseCost | ValidSpell$ Activated.Loyalty | Cost$ AddCounter<1/LOYALTY>`
   (Carth the Lion : « planeswalkers' loyalty abilities you activate cost an
   additional [+1] ») : on pose le marqueur de loyauté avant de payer le coût
   de la capacité. Le net revient au même : le coût de la capacité vaut un de
   plus, ce que `capaciteReduite()` fait ici (js/jeu/jeuActions.js `activeCapacite()`
   lit le coût réduit).
   ===================================================================== */

const taxeLoyaute = t => t.Mode === 'RaiseCost' && t.ValidSpell === 'Activated.Loyalty' && t.Cost === 'AddCounter<1/LOYALTY>' && !t.ValidTarget;

statiqueTenable = (g => function (t) { return taxeLoyaute(t) || g(t); })(statiqueTenable);

capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k);
  if (r.genre !== 'loyaute' || typeof r.delta !== 'number') return r;
  let n = 0;
  for (const {src, s} of statiquesMode(P, 'RaiseCost')) {
    const t = s.t;
    if (!taxeLoyaute(t) || (t.Activator === 'You' && j !== src.ctrl)) continue;
    const env = envCout(src, s);
    if (t.ValidCard && !forgeValideObjet(P, o, t.ValidCard, src, src.ctrl, env, true)) continue;
    if (conditionForge(P, t, env)) n++;
  }
  return n ? {...r, delta: r.delta + n} : r;
})(capaciteReduite);
