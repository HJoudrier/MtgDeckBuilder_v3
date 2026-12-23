/* =====================================================================
   js/forge/lecture/forgeParamsF.js — Des paramètres d'effets de plus

   Lot F134.
   - `Seek | ImprintFound$ True` : la carte trouvée entre dans l'empreinte ;
   - `ManifestDread | Amount$ 2` : manifester dans l'effroi autant de fois ;
   - `GenericChoice | AtRandom$ True` : le mode se tire au hasard, personne
     ne le choisit (Whack-a-Doodle) ;
   - `Continuous | CantHaveKeyword$` : lu comme le retrait, js/forge/regles/forgeStatiques.js.
   ===================================================================== */

empreinteAuLieu('Seek', 'ImprintFound', 'RememberFound');
forgeSait('param', 'ManifestDread.Amount', 'GenericChoice.AtRandom');

FORGE_API.ManifestDread.gen = (g => function* (P, t, env) {
  const n = t.Amount ? forgeNombre(P, t.Amount, env) : 1;
  for (let i = 0; i < n; i++) yield* g(P, t, env);
})(FORGE_API.ManifestDread.gen);

FORGE_API.GenericChoice.gen = (g => function* (P, t, env) {
  const modes = env.op.modes;
  if (t.AtRandom !== 'True' || !modes || !modes.length) return yield* g(P, t, env);
  yield* executeOps(P, modes[entierHasard(P.rng, modes.length)].effet.ops, env.ctx);
})(FORGE_API.GenericChoice.gen);
