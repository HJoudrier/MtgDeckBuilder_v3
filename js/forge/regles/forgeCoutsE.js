/* =====================================================================
   js/forge/regles/forgeCoutsE.js — Les coûts de plot et de déverrouillage qui baissent

   Lot F119. Une statique de réduction peut viser autre chose qu'un sort ou
   une capacité du champ : « Plotting cards from your hand costs {2} less »
   (ValidSpell Static.Plotting, Doc Aurlock) et « Unlock costs you pay cost
   {1} less » (ValidSpell Static.Unlock, Inquisitive Glimmer). Ni l'une ni
   l'autre n'est un sort : les réductions de sorts les ignorent déjà, et
   ce fichier les lit à part, là où le coût se paie.
   ===================================================================== */

/* La famille de coût que la statique vise, ou null si elle vise autre chose. */
const FAMILLES_COUT = {'Static.Plotting': 'complot', 'Static.Unlock': 'deverrouille'};

/* Ce que les statiques de la famille retirent au générique d'un coût payé par le joueur j. */
function reductionFamille(P, j, famille) {
  let n = 0;
  for (const {src, s} of statiquesMode(P, 'ReduceCost')) {
    const t = s.t;
    if (FAMILLES_COUT[t.ValidSpell] !== famille || t.Cost || t.ValidTarget) continue;
    if (t.Activator === 'You' && j !== src.ctrl) continue;
    if (t.Activator === 'Opponent' && j === src.ctrl) continue;
    const env = envCout(src, s);
    if (conditionForge(P, t, env)) n += forgeNombre(P, t.Amount || 1, env);
  }
  return n;
}

/* Le coût de plot d'une carte de la main, une fois les réductions retranchées : elles ne mordent que sur le générique. */
function coutComplot(P, j, o) {
  const c = o.def.complot;
  const n = c ? reductionFamille(P, j, 'complot') : 0;
  return n ? moinsGenerique(c, n) : c;
}

/* Les statiques de réduction de ces deux familles sont lisibles, sans autre réserve. */
capacitesLisibles = (g => function (t) {
  return (t.Mode === 'ReduceCost' && !!FAMILLES_COUT[t.ValidSpell] && !t.Cost && !t.ValidTarget) || g(t);
})(capacitesLisibles);

/* Le plot se paie depuis la main : la zone que la statique nomme n'est pas celle d'où elle agit, elle précise d'où vient la carte. */
statiqueTenable = (g => function (t) {
  if (t.Mode === 'ReduceCost' && FAMILLES_COUT[t.ValidSpell] && !t.Cost && !t.ValidTarget) return !t.AffectedZone || t.AffectedZone === 'Hand';
  return g(t);
})(statiqueTenable);

/* Le déverrouillage d'une Room est une capacité activée qui porte une porte : sa réduction vient d'ici. */
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k);
  if (r.porte == null || !r.cout || !r.cout.mana) return r;
  const n = reductionFamille(P, j, 'deverrouille');
  return n ? {...r, cout: {...r.cout, mana: moinsGenerique(r.cout.mana, n)}} : r;
})(capaciteReduite);

forgeSait('param', 'ReduceCost.ValidSpell');

