/* =====================================================================
   js/forge/regles/forgeDevores.js — « for each creature it devoured »

   Lot F175. `Count$Devoured Card` (Skullmulcher, Tar Fiend, Marrow Chomper) :
   le nombre de créatures que Devour a sacrifiées à l'entrée de cette carte.
   Le nombre se mesure par l'historique des sacrifices du tour, avant et après
   `OPS.devore`, et se range sur l'objet : le déclencheur d'entrée le lit après.
   ===================================================================== */

OPS.devore = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), avant = (histoire(P).sacrifies[ctx.ctrl] || 0);
  yield* g(P, op, ctx);
  if (s && !s.lki) s.devores = (histoire(P).sacrifies[ctx.ctrl] || 0) - avant;
})(OPS.devore);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'Devoured Card') return env.src ? (obj(P, env.src.id) || env.src).devores || 0 : 0;
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$Devoured');
