/* =====================================================================
   js/forge/regles/forgeCloneProchain.js — copier « jusqu'à votre prochain tour »

   Lot F157. `Clone | Duration$ UntilYourNextTurn` (Absorbing Man, Shapesharer,
   Crystalline Resonance) : le clone d'un tour de js/forge/regles/forgeDurees.js redevenait
   lui-même au nettoyage ; celui-ci attend le début du prochain tour de son
   contrôleur. On mémorise l'identité d'origine sur l'objet, avec le joueur
   dont le tour la rendra.
   ===================================================================== */

FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'UntilYourNextTurn') return yield* g(P, t, env);
  const c = forgeDefinis(P, t.CloneTarget || t.Defined || 'Self', env).find(x => x && x.j == null && x.zone === 'champ');
  const avant = c ? {def: c.def, copie: !!c.copie} : null;
  yield* g(P, t, env);
  if (c && avant && c.def !== avant.def && !c.cloneJusqua) c.cloneJusqua = {...avant, par: env.ctrl};
})(FORGE_API.Clone.gen);
FORGE_API.Clone.prepare = (p => (t, op) => t.Duration === 'UntilYourNextTurn' ? p({...t, Duration: undefined}, op) : p(t, op))(FORGE_API.Clone.prepare);

/* Au début du tour de celui qui l'a copié, l'objet reprend sa face d'origine. */
debutDuTour = (g => function (P) {
  for (const id of P.champ) {
    const o = obj(P, id);
    if (o.cloneJusqua && o.cloneJusqua.par === P.actif) { o.def = o.cloneJusqua.def; o.copie = o.cloneJusqua.copie; o.cloneJusqua = null; P.ver++; }
  }
  return g(P);
})(debutDuTour);
