/* =====================================================================
   js/forge/regles/forgePermisFlash.js — « you may cast them as though they had flash »

   Lot F168. `MayPlay$ True | MayPlayWithFlash$ True` (Aluren, Azula, Elsha of
   the Infinite, Primal Prayers) : la permission de jouer d'ailleurs, ou sans
   payer, porte aussi le flash. Le moteur juge le flash à part
   (`flashAccorde()`, statique `CastWithFlash`) : on y ajoute la permission
   qui couvre cette carte, si elle le dit.
   ===================================================================== */

forgeSait('param', 'Continuous.MayPlayWithFlash');

flashAccorde = (g => function (P, j, o, d) {
  if (g(P, j, o, d)) return true;
  const px = permisDeJouer(P, j, o);
  return !!px && px.s.t.MayPlayWithFlash === 'True';
})(flashAccorde);
