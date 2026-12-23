/* =====================================================================
   js/forge/regles/forgeCiblesX.js — « X target … » : autant de cibles que X

   Lot F361. « Exile X target creatures » (Curse of the Swine), « up to X
   targets » (Crackle with Power), « untap X target lands » (Candelabra of
   Tawnos). Le mécanisme existait (js/forge/cartes/forgeInstantsG.js), mais
   il attendait un `Announce$` que les scripts n'écrivent plus : près de
   quatre-vingt-dix cartes dites complètes n'offraient qu'une seule cible.
   - l'emplacement dont le maximum se compte en X payé le dit de lui-même,
     que X vienne tout droit ou à travers une autre variable ;
   - un sort dont le X est dans le reste du coût (« discard X cards »,
     Vengeful Dreams) choisit X avant ses cibles lui aussi ;
   - une capacité activée le choisit avant elles, comme pour « mana value X »
     (js/forge/regles/forgeMuetsB.js) ;
   - « exactement X » ne se propose que s'il y a X cibles.
   ===================================================================== */

/* La valeur de cette variable vient-elle du X payé, fût-ce par une autre variable ? */
function vientDeX(face, nom, vus = new Set()) {
  const v = ((face || {}).svars || {})[nom];
  if (v == null || vus.has(nom)) return false;
  vus.add(nom);
  return /Count\$xPaid/.test(v) || [...v.matchAll(/(?:SVar\$|(?:Plus|Minus|Times|NMinus)\.)(\w+)/g)].some(m => vientDeX(face, m[1], vus));
}

emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  if (!r || r.xCibles || r.auPlusX || t.XParCible || !vientDeX(face, t.TargetMax)) return r;
  return {...r, xCibles: true, xDabord: true, maxExpr: t.TargetMax, maxFace: face, ...(t.TargetMin === t.TargetMax ? {minX: true} : {})};
})(emplacementForge);

/* « Exactement X » : il faut X cibles, pas une de moins. */
effetCiblable = (g => function (P, j, src, effet, couleurs) {
  if (!g(P, j, src, effet, couleurs)) return false;
  if (!src || src.xAnnonce == null || !effet || effet.modes) return true;
  return (effet.cibles || []).every(sl => !sl.minX || ciblesLegales(P, sl, src, j, couleurs).length >= plafondDeX(P, sl, src, j));
})(effetCiblable);

/* Le nombre de cibles que vaut le X annoncé. */
function plafondDeX(P, sl, src, j) {
  return forgeNombre(P, sl.maxExpr, {face: sl.maxFace, ctx: {memo: [], memoJ: [], cibles: [], x: src.xAnnonce || 0}, src, ctrl: j, op: {}});
}
