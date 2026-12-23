/* =====================================================================
   js/forge/regles/forgeHausseCouleur.js — « Black spells you cast cost {B} more to cast »

   Lot F145. Les Leeches (Alabaster, Andradite…) et Derelor imposent à
   leur contrôleur un coût de mana coloré en plus pour une couleur de
   sorts : `RaiseCost | ValidCard$ Card.White | Activator$ You | Type$
   Spell | Cost$ W`. Le coût en plus est du mana, non un nombre de
   génériques : on l'ajoute au coût total du sort après les taxes
   ordinaires (js/jeu/jeuLancer.js `coutSort()`).
   ===================================================================== */

/* Un coût de mana pur, qui frappe les sorts selon un filtre. */
function hausseCouleur(t) {
  if (t.Mode !== 'RaiseCost' || !t.Cost || (t.Type && t.Type !== 'Spell') || !t.ValidCard || t.ValidCard === 'Card.Self' || t.ValidTarget || t.ValidSpell) return null;
  const c = coutForge(t.Cost);
  return c && Object.keys(c.cout).every(k => k === 'mana') && c.cout.mana && !c.cout.mana.x ? c.cout.mana : null;
}

statiqueTenable = (g => function (t) { return hausseCouleur(t) ? true : g(t); })(statiqueTenable);

coutSort = (g => function (P, j, o, depuis, imprime) {
  let c = g(P, j, o, depuis, imprime);
  for (const {src, s} of statiquesMode(P, 'RaiseCost')) {
    const t = s.t, m = s.s === 'forge' && hausseCouleur(t);
    if (!m || (t.Activator === 'You' && j !== src.ctrl) || (t.Activator === 'Opponent' && j === src.ctrl)) continue;
    if (!forgeValideDef(o.def, t.ValidCard, src.ctrl, j, o.id, P, src, zoneDeLancement(o), envCout(src, s)) || !conditionForge(P, t, envCout(src, s))) continue;
    c = sommeMana(c, m);
  }
  return c;
})(coutSort);
