/* =====================================================================
   js/forge/motsCles/forgeGardeCouts.js — la garde qui se paie en autre chose que du mana

   Lot F175. `Ward:Blight<2>` (Auntie Ool), `Ward:CollectEvidence<4>` (Axebane
   Ferox), `Ward:AddCounterYou<5/POISON>` (The Serpent Society) : comme pour
   « Ward—Pay 3 life », le moteur lit la garde au lancement d'un sort qui vise
   le permanent et en fait un coût de plus (js/jeu/jeuCoutsX.js `gardeAutre()`), payé
   avec les autres coûts. Les deux premiers coûts existent déjà
   (js/jeu/jeuCoutsB.js) ; les marqueurs de poison qu'on se donne s'ajoutent ici.
   ===================================================================== */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Ward:(Blight|CollectEvidence|AddCounterYou)<(\d+)(?:\/(\w+))?>$/.exec(k);
  if (!m || (m[1] === 'AddCounterYou' && m[3] !== 'POISON')) return g(def, k, face, jetons);
  def.mots |= MOT.GARDE; def.params.garde = 0;
  def.params.gardeAutre = m[1] === 'Blight' ? {fletrit: +m[2]} : m[1] === 'CollectEvidence' ? {indices: +m[2]} : {poisonSoi: +m[2]};
  return true;
})(motCleForge);

/* L'instantané que rend le paiement (la carte exilée ou sacrifiée en coût) passe tel quel : encore et embaumement le lisent. */
paieAutre = (g => function* (P, j, o, c) {
  const lki = yield* g(P, j, o, c);
  if (c.poisonSoi) { P.joueurs[j].poison += c.poisonSoi; P.ver++; }
  return lki;
})(paieAutre);
