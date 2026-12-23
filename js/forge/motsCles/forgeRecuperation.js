/* =====================================================================
   js/forge/motsCles/forgeRecuperation.js — Recover

   Lot F129. « Recover {cost} » : quand une créature de son propriétaire va
   du champ au cimetière, la carte (qui attend dans ce cimetière) revient
   en main si on paie, sinon elle est exilée. Forge écrit la ligne `K:Recover:cost` ;
   ici c'est un déclencheur de cimetière, dont l'effet « revenir en main
   si l'on paie » est suivi de l'exil de ce qui n'a pas bougé.
   Seul le coût en mana est lu : « pay half your life » reste partiel.
   ===================================================================== */

forgeSait('kw', 'Recover');

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Recover:([\dWUBRGCX ]+|PayLife<X(?=\/[^>]*>$))/.exec(k);
  if (!m) return g(def, k, face, jetons);
  return synthese(def, face, jetons, 'Recuperation',
    {Mode: 'ChangesZone', Origin: 'Battlefield', Destination: 'Graveyard', ValidCard: 'Creature.YouOwn+Other', TriggerZones: 'Graveyard'},
    `DB$ ChangeZone | Origin$ Graveyard | Destination$ Hand | Defined$ Self | UnlessCost$ ${m[1]}${/</.test(m[1]) ? '>' : ''} | UnlessPayer$ You | UnlessSwitched$ True | SubAbility$ RecuperationExil`,
    {RecuperationExil: 'DB$ ChangeZone | Origin$ Graveyard | Destination$ Exile | Defined$ Self'});
})(motCleForge);
