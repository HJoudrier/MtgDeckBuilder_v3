/* =====================================================================
   js/forge/regles/forgeReduitTypes.js — « the first instant or sorcery spell you cast each turn costs {3} less »

   Lot F163. Melek, Reforged Researcher écrit la réduction par `ValidSpell$
   Spell.Instant,Spell.Sorcery` plutôt que par `ValidCard$`. Le moteur juge
   le type du sort sur `ValidCard$` (js/forge/regles/forgeStatiques.js `coutsForge()`),
   qu'il lit déjà pour « the first creature spell you cast each turn » : on
   déplace la liste de types de l'un vers l'autre à la lecture du script.
   ===================================================================== */

const TYPE_SORT = 'Spell\\.(Instant|Sorcery|Creature|Artifact|Enchantment|Planeswalker|Land|Battle)';
const SORTS_PAR_TYPES = new RegExp('^' + TYPE_SORT + '(,' + TYPE_SORT + ')*$');

lisScriptForge = (g => function (texte) {
  const s = g(texte);
  if (/Mode\$ ReduceCost[^\n]*ValidSpell\$ Spell\./.test(String(texte || '')))
    s.faces.forEach(f => {
      f.s = f.s.map(t => {
        if (t.Mode !== 'ReduceCost' || t.ValidCard || !SORTS_PAR_TYPES.test(t.ValidSpell || '')) return t;
        const {ValidSpell, ...reste} = t;
        return {...reste, ValidCard: ValidSpell.split(',').map(x => x.slice('Spell.'.length)).join(',')};
      });
    });
  return s;
})(lisScriptForge);
