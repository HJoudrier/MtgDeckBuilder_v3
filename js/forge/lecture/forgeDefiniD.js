/* =====================================================================
   js/forge/lecture/forgeDefiniD.js — Ce que le coût vient de défausser ou d'exiler

   Lot F120. Le coût d'une capacité garde ce qu'il a pris (`P.coutPaye`,
   js/jeu/jeuActions.js `paieCout()`), et la suite de la chaîne le désigne :
   - `DiscardedCards` : les cartes défaussées, la carte même quand le coût
     est « Discard CARDNAME » (Kogla and Yidaro la remet dans la
     bibliothèque depuis le cimetière) ;
   - `ExiledCards`, `Exiled` : les cartes exilées du cimetière ou de la main
     (Osgir copie l'artefact exilé, Jhoira lui pose des marqueurs temps).
   Comme pour `Remembered`, la désignation se filtre (`ExiledCards.withoutSuspend`).
   ===================================================================== */

DESIGNES_FILTRABLES.push('ExiledCards', 'Exiled', 'DiscardedCards');

definisEtendus = (g => function (P, v, env) {
  const ctx = env.ctx || {}, cp = ctx.coutPaye || (env.src && env.src.lance && env.src.lance.coutPaye) || {};
  if (v === 'DiscardedCards') return objetsDeIds(P, cp.defausses || []);
  if (v === 'ExiledCards' || v === 'Exiled') return objetsDeIds(P, cp.exiles || []);
  return g(P, v, env);
})(definisEtendus);

forgeSait('defini', 'DiscardedCards', 'ExiledCards', 'Exiled', 'ExiledCards.withoutSuspend');
