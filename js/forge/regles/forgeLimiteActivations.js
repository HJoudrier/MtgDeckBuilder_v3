/* =====================================================================
   js/forge/regles/forgeLimiteActivations.js — « si cette capacité a été activée quatre fois ce tour »

   Lot F155. `ConditionActivationLimit$ GE4` (Dragon Whelp, Farrelite Priest,
   Initiates of the Ebon Hand) garde un effet joint à la capacité : il n'agit
   qu'à partir de la quatrième activation du tour. On compte les activations de
   la source dans l'historique du tour, celle qui vient d'être payée comprise.
   Limite assumée : toutes les capacités activées de la source comptent, non la
   seule capacité écrite — les trois cartes n'en ont qu'une.
   ===================================================================== */

FORGE_COMMUNS.add('ConditionActivationLimit');
forgeSait('param', 'ConditionActivationLimit');

conditionForge = (g => function (P, t, env) {
  if (t.ConditionActivationLimit) {
    const id = env.src && env.src.id;
    const n = (histoire(P).activations || []).filter(a => a.id === id).length;
    if (!seuilForge(P, n, t.ConditionActivationLimit, env)) return false;
  }
  return g(P, t, env);
})(conditionForge);
