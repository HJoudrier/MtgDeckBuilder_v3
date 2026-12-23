/* =====================================================================
   js/forge/lecture/forgeFiltresF.js — Des propriétés de filtre, VI

   Lot F110.
   - **`dealtDamagetoAny`** (Karakyk Guardian : « hexproof if it hasn't dealt
     damage yet ») : l'objet a infligé des dégâts depuis qu'il est entré — un
     objet neuf à chaque changement de zone, le drapeau repart de zéro ;
   - **`withWarp`** (Blade of the Swarm) : une carte qui porte warp.
   ===================================================================== */

infligeUnePart = (g => function (P, src, cible, n, combat) {
  const r = g(P, src, cible, n, combat);
  if (r > 0 && src && !src.lki && !src.aInflige) { src.aInflige = true; P.ver++; }
  return r;
})(infligeUnePart);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'dealtDamagetoAny') return !!o.aInflige;
  if (p === 'withWarp') return !!o.def.warp;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

forgeSait('filtre', 'dealtDamagetoAny', 'withWarp');
