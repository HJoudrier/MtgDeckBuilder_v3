/* =====================================================================
   js/forge/motsCles/forgeSoifX.js — « Bloodthirst X »

   Lot F159. `K:Bloodthirst:X` (Indoraptor, Petrified Wood-Kin) : la créature
   entre avec autant de marqueurs +1/+1 que de dégâts infligés aux adversaires
   ce tour-ci — et non un nombre fixe quand un adversaire a perdu de la vie.
   Le X de la carte, quand elle en écrit un (Indoraptor : sa force), n'est pas
   celui de la soif : on le remplace dans la face qui porte ce mot-clé.
   ===================================================================== */

forgeSait('expr', 'Count$DamageOppsThisTurn');

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'DamageOppsThisTurn')
    return adversaires(P, env.ctrl).reduce((s, i) => s + ((histoire(P).degatsRecus || {})[i] || 0), 0);
  return g(P, tete, q, env);
})(exprEtendue);

motCleForge = (g => function (def, k, face, jetons) {
  if (k !== 'Bloodthirst:X') return g(def, k, face, jetons);
  def.entree = Object.assign(def.entree || {}, {marqueursForge: {genre: '+1/+1', n: 'SoifX',
    face: {...face, svars: {...face.svars, SoifX: 'Count$DamageOppsThisTurn'}}}});
  return true;
})(motCleForge);
