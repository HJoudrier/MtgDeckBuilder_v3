/* =====================================================================
   js/forge/lecture/forgeExprG.js — Des expressions de plus, pour les dernières cartes d'EDHREC

   Lot F120.
   - **`PlayerCountHasLost$Amount`** (Rampant Frogantua : +10/+10 par joueur
     qui a perdu la partie) : combien de joueurs sont éliminés ;
   - **`ChangeZone | AnyNumber$ True`** : « any number » est déjà le comportement
     d'un choix sans `Mandatory$` (on prend de zéro à `ChangeNum$` cartes).
   ===================================================================== */

forgeSait('expr', 'PlayerCountHasLost$Amount');
forgeSait('param', 'ChangeZone.AnyNumber');

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'PlayerCountHasLost' && q === 'Amount') return P.joueurs.filter(J => J.elimine).length;
  return g(P, tete, q, env);
})(exprEtendue);
