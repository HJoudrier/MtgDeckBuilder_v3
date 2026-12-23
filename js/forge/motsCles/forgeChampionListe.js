/* =====================================================================
   js/forge/motsCles/forgeChampionListe.js — « Champion a Goblin or Shaman »

   Lot F161. Le champion de js/forge/motsCles/forgeMotsClesH.js ne lisait qu'un seul type ;
   `K:Champion:Goblin,Shaman` (Lightning Crafter) en donne deux, l'un ou
   l'autre, que le filtre Forge sait déjà dire avec la virgule. On réécrit la
   ligne en un type unique que le filtre développe.
   ===================================================================== */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Champion:([A-Za-z]+(?:,[A-Za-z]+)+)$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  const h = synthese(def, face, jetons, 'ChampionEntre', ENTRE, `DB$ Champion | Type$ ${m[1]}`);
  return h && synthese(def, face, jetons, 'ChampionSort', {Mode: 'ChangesZone', Origin: 'Battlefield', Destination: 'Any', ValidCard: 'Card.Self'},
    'DB$ ChangeZone | Defined$ ChampionedCard | Origin$ Exile | Destination$ Battlefield');
})(motCleForge);
