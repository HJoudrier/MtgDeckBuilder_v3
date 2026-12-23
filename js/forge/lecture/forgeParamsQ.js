/* =====================================================================
   js/forge/lecture/forgeParamsQ.js — Lot F188 : jouer avec un autre coût que le sien

   Une permission `MayPlay$` peut remplacer le coût de mana de la carte
   (`MayPlayAltManaCost$`). Le moteur savait « 0 » et « autant de vie que sa
   valeur de mana » hors de la main. De plus :
   - depuis la main aussi, une fois par tour pendant son tour, en payant de
     la vie (Cramped Vents // Access Room, Demon of Fate's Design) : une
     variante de plus, à côté du coût imprimé ;
   - un coût écrit, de mana et d'autre chose (Glimpse the Cosmos : {U} ;
     Demilich : {U}{U}{U}{U} et quatre éphémères ou rituels exilés ; Ral's
     Reinforcements, Pyre of Heroes… : `PayEnergy<n>`, `CollectEvidence<n>`)
     — ce que js/forge/regles/forgeCout.js `coutForge()` sait lire.
   ===================================================================== */

/* Le coût de remplacement, s'il en est un qu'on sait payer ; `null` pour « 0 » et la vie, que js/forge/regles/forgeCoutsC.js tient déjà. */
function coutRemplacePermis(t) {
  const v = t && t.MayPlayAltManaCost;
  if (!v || v === '0' || v === 'PayLife<ConvertedManaCost>' || /ConvertedManaCost/.test(v)) return null;
  const c = coutForge(v);
  return c && !c.cout.engage && !c.cout.x ? c : null;
}

statiqueTenable = (g => function (t) {
  if (t.MayPlay === 'True' && t.MayPlayAltManaCost && t.MayPlayAltManaCost !== '0' && (coutRemplacePermis(t) || t.MayPlayAltManaCost === 'PayLife<ConvertedManaCost>'))
    return g({...t, MayPlayAltManaCost: '0'});
  return g(t);
})(statiqueTenable);

coutPermis = (g => function (P, j, o, depuis, x) {
  const c = coutRemplacePermis(x.s.t);
  return c ? coutSort(P, j, o, depuis, c.cout.mana) : g(P, j, o, depuis, x);
})(coutPermis);

autrePermis = (g => function (d, x) {
  const r = g(d, x), c = coutRemplacePermis(x.s.t);
  return c && r !== undefined ? fusionAutres(r, autresCout(c.cout)) : r;
})(autrePermis);

forgeSait('param', 'Continuous.MayPlayDontGrantZonePermissions');
