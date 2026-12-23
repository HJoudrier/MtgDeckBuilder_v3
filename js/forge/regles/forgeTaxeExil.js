/* =====================================================================
   js/forge/regles/forgeTaxeExil.js — « Its owner may play it. A spell cast this way costs {2} more. »

   Lot F142. Elite Spellbinder et Zero, Incorporeal Sensate exilent une
   carte de la main adverse et la laissent jouer, avec un surcoût. Forge
   écrit deux statiques dans l'effet, la permission (`MayPlay`) et la
   hausse (`RaiseCost | ValidCard$ Card.IsRemembered+CastSa
   Spell.MayPlaySource`). La permission du moteur sait déjà porter son
   propre surcoût (`RaiseCost$`, js/jeu/jeuPermis.js) : on fond donc la hausse
   dans la permission à la lecture du script, et l'effet n'en porte plus
   qu'une.
   ===================================================================== */

const HAUSSE_PERMISSION = /^Card\.IsRemembered\+CastSa Spell\.MayPlaySource$/;

/* Fond la hausse de coût dans la permission, face par face. */
function fondTaxePermission(f) {
  for (const [nom, v] of Object.entries(f.svars)) {
    if (!/^\s*DB\$ Effect\b/.test(v)) continue;
    const t = forgeTable(v), noms = String(t.StaticAbilities || '').split(',').map(x => x.trim()).filter(Boolean);
    if (noms.length !== 2) continue;
    const tables = noms.map(n => (f.svars[n] ? forgeTable(f.svars[n]) : null));
    const i = tables.findIndex(x => x && x.Mode === 'RaiseCost' && HAUSSE_PERMISSION.test(x.ValidCard || '') && /^\d+$/.test(x.Amount || '') && !x.Cost);
    const k = 1 - i;
    if (i < 0 || !tables[k] || tables[k].MayPlay !== 'True' || tables[k].RaiseCost) continue;
    f.svars[noms[k]] = f.svars[noms[k]] + ' | RaiseCost$ ' + tables[i].Amount;
    f.svars[nom] = v.replace(/StaticAbilities\$ *[^|]+/, 'StaticAbilities$ ' + noms[k] + ' ');
  }
}

lisScriptForge = (g => function (texte) {
  const s = g(texte);
  if (/CastSa Spell\.MayPlaySource/.test(String(texte || ''))) s.faces.forEach(fondTaxePermission);
  return s;
})(lisScriptForge);
