/* =====================================================================
   js/forge/regles/forgeSansDegats.js — « Prevent all damage that would be dealt to ~ »

   Lot F149. Un mot-clé en toutes lettres (Dawn Elemental, Glittering Lion,
   Cho-Manno…) : la créature ne reçoit jamais de dégâts. La prévention passe
   par `degatsApresPrevention()` (js/forge/regles/forgeRemplacements.js), qui lit
   `def.params.sansDegats`. Glittering Lion le perd jusqu'à la fin du tour
   par un `Debuff` dont le « mot-clé » est ce texte même : la perte se
   marque sur l'objet, au tour courant.
   ===================================================================== */

const TEXTE_SANS_DEGATS = 'Prevent all damage that would be dealt to CARDNAME.';
forgeSait('kw', TEXTE_SANS_DEGATS);

motCleForge = (g => function (def, k, face, jetons) {
  if (k.trim() !== TEXTE_SANS_DEGATS) return g(def, k, face, jetons);
  def.params.sansDegats = true;
  return true;
})(motCleForge);

degatsApresPrevention = (g => function (P, src, cible, n, combat) {
  if (cible && cible.j == null && cible.def && cible.def.params && cible.def.params.sansDegats && cible.sansDegatsPerdu !== P.tour && !preventionInterdite(P, src, combat)) return 0;
  return g(P, src, cible, n, combat);
})(degatsApresPrevention);

FORGE_API.Debuff.gen = (g => function* (P, t, env) {
  if (t.Keywords !== TEXTE_SANS_DEGATS) return yield* g(P, t, env);
  objetsForge(P, t, env, 'Targeted').filter(o => o.zone === 'champ' && !o.lki).forEach(o => { o.sansDegatsPerdu = P.tour; P.ver++; });
})(FORGE_API.Debuff.gen);
FORGE_API.Debuff.prepare = (p => (t, op) => (t.Keywords === TEXTE_SANS_DEGATS && !t.Duration) || p(t, op))(FORGE_API.Debuff.prepare);
