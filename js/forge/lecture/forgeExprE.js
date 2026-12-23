/* =====================================================================
   js/forge/lecture/forgeExprE.js — Des quantités de choix et de seuils

   Lot F114.
   - **`Count$ChosenSize`**, **`ChosenCard$Amount`** : combien de cartes on
     vient de choisir (Reckoner Shakedown : « if you do… if you don't », Spry
     and Mighty : « exactly two ») ; zéro quand on a décliné ;
   - **`Count$FatefulHour.A.B`** (Gather the Townsfolk) : A si l'on a cinq
     points de vie ou moins, B sinon ;
   - un `ChooseCard` dont le titre dit « You may » se décline : on peut ne
     rien choisir, et la taille du choix le dit ensuite.
   ===================================================================== */

exprEtendue = (g => function (P, tete, q, env) {
  let k;
  if ((tete === 'Count' && q === 'ChosenSize') || (tete === 'ChosenCard' && q === 'Amount')) return cartesChoisies(P, env).length;
  if (tete === 'Count' && (k = /^FatefulHour\.([^.]+)\.(.+)$/.exec(q))) return forgeNombre(P, P.joueurs[env.ctrl].vie <= 5 ? k[1] : k[2], env);
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('expr', 'Count$ChosenSize', 'ChosenCard$Amount', 'Count$FatefulHour');

FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.Mandatory === 'True' || t.MinAmount != null || !/^You may/.test(t.ChoiceTitle || '')) return yield* g(P, t, env);
  return yield* g(P, {...t, MinAmount: '0'}, env);
})(FORGE_API.ChooseCard.gen);

/* La plus petite valeur d'un lot de cartes (« the difference between the chosen creatures' powers », Spry and Mighty). */
forgeSait('expr', '$LeastCardPower', '$LeastCardToughness', '$LeastCardManaCost');
