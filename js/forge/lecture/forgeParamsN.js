/* =====================================================================
   js/forge/lecture/forgeParamsN.js — Lot F185 : quelques désignations et quantités de plus

   - `ImprintedLKI` : ce que la carte a marqué de son empreinte, suivi dans
     sa nouvelle zone (Identity Thief, Niko : la créature exilée revient à
     l'étape de fin).
   - `TriggeredCardController$ValidGraveyard …` : le cimetière compté du
     point de vue du contrôleur de la carte qui déclenche (Herald of the
     Forgotten, Iname).
   - `PlayerCountOpponents$LowestValid` : déjà lu par js/forge/lecture/forgeExprB.js
     `compteJoueurs()`, à qui il ne manquait que d'être déclaré.
   ===================================================================== */

definisEtendus = (g => function (P, v, env) {
  if (v === 'ImprintedLKI') return definisEtendus(P, 'Imprinted', env);
  return g(P, v, env);
})(definisEtendus);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'TriggeredCardController' && /^Valid(Graveyard|Hand|Exile|Library)? /.test(q)) {
    const o = objetEvt(P, env.ctx || {});
    return o ? forgeExpression(P, 'Count$' + q, {...env, ctrl: o.ctrl}, 1) : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('defini', 'ImprintedLKI');
forgeSait('expr', 'TriggeredCardController$ValidGraveyard', 'TriggeredCardController$Valid', 'PlayerCountOpponents$LowestValid');
