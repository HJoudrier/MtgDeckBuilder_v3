/* =====================================================================
   js/forge/regles/forgeMainVide.js — Hellbent, hors des conditions de capacité

   Lot F177. `Count$Hellbent.3.1` (Captain Kirk : trois modes sans carte en main,
   un seul sinon) et `Phase | Hellbent$ True` (Case of the Crimson Pulse : la
   condition « you have no cards in hand » d'un déclencheur de phase).
   `conditionForge()` juge déjà le paramètre (js/forge/regles/forgeDeclencheursE.js) ; il ne
   manquait que sa déclaration pour Phase, et la forme chiffrée.
   ===================================================================== */

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && /^Hellbent\./.test(q)) return siAlors(P, q, FORGE_CONDITIONS.Hellbent(P, env), env);
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('param', 'Phase.Hellbent');
forgeSait('expr', 'Count$Hellbent');
