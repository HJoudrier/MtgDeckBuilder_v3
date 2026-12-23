/* =====================================================================
   js/forge/motsCles/forgeMiracle.js — Miracle, tel que Forge l'écrit

   Lot F125. La pioche sait déjà lancer une carte pour son coût de miracle
   (`miracle()`, js/jeu/jeuPioche.js, qui lit `def.miracle`) ; seul le mot-clé
   de Forge n'y menait pas : `motClePioche()` le cherchait sous le nom d'un
   message codé, jamais sous « Miracle ». `K:Miracle:1 W` pose donc
   `def.miracle`, et rien d'autre ne change.
   ===================================================================== */

forgeSait('kw', 'Miracle');

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Miracle:(.+)$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  const c = manaSeul(m[1]);
  if (!c) return false;
  def.miracle = coutComplet(c).mana;
  return true;
})(motCleForge);
