/* =====================================================================
   js/forge/motsCles/forgeMorphAutre.js — retourner en payant autre chose que du mana

   Lot F158. « Morph—Reveal a blue card in your hand », « Morph—Return two
   Islands you control to their owner's hand », « Morph—Sacrifice two Mountains » :
   la carte face cachée se retourne contre un coût qui n'est pas du mana
   (Dragon's Eye Savants, Fathom Seer, Horde Ambusher, Skirk Volcanist, Temur
   Charger…). Le mana, s'il y en a, se paie comme avant ; le reste passe par
   les coûts d'activation ordinaires (js/jeu/jeuCoutsB.js), qui savent révéler,
   renvoyer et sacrifier.
   ===================================================================== */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^(Morph|Megamorph|Disguise):(.+)$/.exec(k);
  if (!m || /:/.test(m[2]) || manaSeul(m[2])) return g(def, k, face, jetons);
  const c = coutForge(m[2]);
  if (!c || c.cout.engage || c.cout.sacSoi || c.cout.exileSoi) return false;
  def.morph = {cout: c.cout.mana, autre: c.cout, mega: m[1] === 'Megamorph', garde: m[1] === 'Disguise'};
  return true;
})(motCleForge);

retournable = (g => function (P, j, o) {
  if (!g(P, j, o)) return false;
  const m = o.vraieDef.morph;
  return !m.autre || coutAutrePossible(P, j, o, m.autre);
})(retournable);

retourne = (g => function* (P, j, a) {
  const o = obj(P, a.id), m = o && o.vraieDef && o.vraieDef.morph;
  if (!m || !m.autre) return yield* g(P, j, a);
  if (!retournable(P, j, o) || !paieMana(P, j, m.cout, 0, {capacite: o})) return false;
  yield* paieAutre(P, j, o, m.autre);
  retourneFace(P, o);
  return true;
})(retourne);
