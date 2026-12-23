/* =====================================================================
   js/forge/regles/forgeReductionVariante.js — « costs {2} less to cast if it's bargained »

   Lot F162. Une réduction de coût qui tient à la façon de lancer le sort :
   marchandée (Hamlet Glutton, Ice Out, Johann's Stopgap), ou face cachée
   (Dream Chisel, Obscuring Aether). Le coût de base ne connaît pas la variante
   (js/jeu/jeuLancer.js `coutSort()`), qui se choisit après lui : on réécrit donc
   la statique à la lecture du script en un mode à part, que `coutsForge()`
   ignore, et on applique la réduction quand la variante est proposée, avant
   de juger qu'on peut la payer.
   Pas encore : le rachat (Memory Crystal), dont la variante se bâtit sans
   passer par ces crochets.
   ===================================================================== */

/* Le dash aussi (Warbringer, « dash costs you pay cost {2} less »), lot F242. */
const VARIANTES_REDUITES = {'Spell.Bargain': 'bargain', 'Spell.isCastFaceDown': 'morph', 'Spell.Dash': 'dash', 'Spell.Blitz': 'blitz'};

forgeStatique('ReduceCostVariante', ['ValidCard', 'Type', 'Activator', 'Amount', 'EffectZone', 'Variante'], () => {});

/* Un nombre, ou une SVar qu'on évalue au lancement (Henzie : les fois où le commandant a été lancé). */
const montantVariante = v => /^(\d+|[A-Za-z]\w*)$/.test(v || '');

lisScriptForge = (g => function (texte) {
  const s = g(texte);
  if (/ValidSpell\$ Spell\.(Bargain|isCastFaceDown|Dash|Blitz)\b/.test(String(texte || ''))) {
    s.faces.forEach(f => {
      f.s = f.s.map(t => {
        if (t.Mode !== 'ReduceCost' || !VARIANTES_REDUITES[t.ValidSpell] || !montantVariante(t.Amount) || t.Cost) return t;
        const {ValidSpell, ...reste} = t;
        return {...reste, Mode: 'ReduceCostVariante', Variante: VARIANTES_REDUITES[ValidSpell]};
      });
    });
  }
  return s;
})(lisScriptForge);

/* Ce que la variante retire au coût générique, en additionnant les statiques en jeu et celles du sort lui-même. */
function reductionVariante(P, j, o, variante) {
  const siennes = o.def.statiques.filter(s => s.s === 'forge' && s.t.Mode === 'ReduceCostVariante').map(s => ({src: o, s}));
  let n = 0;
  for (const {src, s} of [...statiquesMode(P, 'ReduceCostVariante').filter(x => x.src.id !== o.id), ...siennes]) {
    const t = s.t;
    if (t.Variante !== variante) continue;
    if (t.Activator === 'You' && j !== src.ctrl) continue;
    if (variante !== 'morph' && t.ValidCard && !forgeValideDef(o.def, t.ValidCard, src.ctrl, j, o.id, P, src, zoneDeLancement(o), envCout(src, s))) continue;
    n += /^\d+$/.test(t.Amount) ? +t.Amount : forgeNombre(P, t.Amount, envCout(src, s));
  }
  return n;
}

const essaieReduit = (P, j, o, essaie) => (variante, mana, autre, def) => {
  const n = mana && (variante === 'bargain' || variante === 'morph' || variante === 'dash' || variante === 'blitz') ? reductionVariante(P, j, o, variante) : 0;
  if (!n) return essaie(variante, mana, autre, def);
  const generique = Math.max(0, mana.generique - n);
  return essaie(variante, {...mana, generique, total: mana.total - mana.generique + generique}, autre, def);
};

variantesEtendues = (g => function (P, j, o, depuis, essaie) { return g(P, j, o, depuis, essaieReduit(P, j, o, essaie)); })(variantesEtendues);
variantesFaces = (g => function (P, j, o, depuis, essaie) { return g(P, j, o, depuis, essaieReduit(P, j, o, essaie)); })(variantesFaces);

/* Sa zone d'effet est « All » : la carte la porte en main comme en jeu. */
statiqueTenable = (g => function (t) { return t.Mode === 'ReduceCostVariante' && montantVariante(t.Amount) ? true : g(t); })(statiqueTenable);
