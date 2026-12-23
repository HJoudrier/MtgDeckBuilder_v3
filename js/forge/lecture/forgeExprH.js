/* =====================================================================
   js/forge/lecture/forgeExprH.js — Des expressions de plus

   Lot F124.
   - `TriggeredAttacker$CardPower` (et `CardToughness`, `CardManaCost`) :
     la force de l'attaquant qui a déclenché (Aradesh, Farrel's Mantle) ;
   - `Count$Random.min.max` : un entier tiré dans l'intervalle, bornes
     comprises ; une borne peut être une variable (`Random.0.X`) ;
   - le total de cartes d'une zone du contrôleur de la cible
     (`TargetedController$CardsInLibrary`, `…InGraveyard`) était lu, sans
     être déclaré.
   ===================================================================== */

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'TriggeredAttacker' && /^Card(Power|Toughness|ManaCost)$/.test(q)) {
    const o = forgeDefinis(P, 'TriggeredAttacker', env).find(x => x && x.j == null);
    return o ? caracForge(P, o, q) : 0;
  }
  let m;
  if (tete === 'Count' && (m = /^Random\.(\w+)\.(\w+)$/.exec(q))) {
    const bas = forgeNombre(P, m[1], env), haut = forgeNombre(P, m[2], env);
    return haut < bas ? bas : bas + entierHasard(P.rng, haut - bas + 1);
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'TriggeredAttacker$CardPower', 'TriggeredAttacker$CardToughness', 'TriggeredAttacker$CardManaCost', 'Count$Random',
  'TargetedController$CardsInLibrary', 'TargetedController$CardsInGraveyard', 'TargetedController$Counters.Poison');
