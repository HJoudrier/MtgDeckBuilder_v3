/* =====================================================================
   js/forge/motsCles/forgeLicides.js — Lot F215 : les Licids

   « {W}, {T} : CARDNAME loses this ability and becomes an Aura enchantment
   with enchant creature. Attach it to target creature. You may pay {W} to
   end this effect. » Forge l'écrit `Animate | RemoveThisAbility$ True |
   RevertCost$ W | Types$ Enchantment,Aura | RemoveCardTypes$ True`, suivi
   d'un `Attach` vers la cible.

   Comme le Bestow (js/forge/regles/forgeAuras.js), la Licid change de définition : une
   aura « enchant creature », sans la capacité qui l'a transformée, qui garde
   la sienne d'avant (`licideDe`). Une aura orpheline va au cimetière : la
   Licid dont la créature meurt aussi, contrairement au Bestow.

   Mettre fin à l'effet est une action spéciale (règle 116.2) : à tout moment
   où son contrôleur a la priorité, sans passer par la pile. Elle se propose
   comme une action (`k: 'licide'`) et rend la créature d'avant, détachée.
   L'automate ne la prend jamais : elle ne vaut rien à ses yeux
   (js/bots/iaPriorite.js note -1 ce qu'il ne connaît pas).
   ===================================================================== */

/* Le coût qui met fin à l'effet, en mana seulement. */
function coutLicide(t) {
  const c = coutForge(t.RevertCost);
  return c && Object.keys(c.cout).every(k => k === 'mana') ? c.cout.mana : null;
}
const licideTenable = t => !!t.RevertCost && t.RemoveThisAbility === 'True' && (t.Defined || 'Self') === 'Self' && t.Duration === 'Permanent' &&
  t.Types === 'Enchantment,Aura' && t.RemoveCardTypes === 'True' && t.Keywords === 'Enchant:Creature' && !!coutLicide(t);

FORGE_API.Animate.prepare = (p => (t, op) => {
  if (!t.RevertCost && !t.RemoveThisAbility && !t.RemoveEnchantmentTypes) return p(t, op);
  return licideTenable(t) && p(t, op);
})(FORGE_API.Animate.prepare);
forgeSait('param', 'Animate.RemoveThisAbility', 'Animate.RevertCost', 'Animate.RemoveEnchantmentTypes');

FORGE_API.Animate.gen = (g => function* (P, t, env) {
  if (!t.RevertCost) return yield* g(P, t, env);
  const o = env.src && obj(P, env.src.id);
  if (!o || o.zone !== 'champ' || o.lki || o.def.licideDe) return;
  const base = o.def, cap = base.capacites.find(k => k.effet && k.effet.ops.includes(env.op));
  o.def = {...base, types: ['enchantment'], sousTypes: ['aura'], aura: descForge('Creature'), capacites: base.capacites.filter(k => k !== cap),
    licideDe: base, licideCout: coutLicide(t)};
  P.ver++;
  jn(P, 'jn.licide', {carte: base.nom});
})(FORGE_API.Animate.gen);

/* —— Mettre fin à l'effet ————————————————————————————————————————————— */

/* Les Licids qu'un joueur peut rendre à leur forme de créature maintenant. */
function licidesRevocables(P, j) {
  return champDe(P, j).filter(o => o.def.licideDe && o.def.licideCout && planPaiement(P, j, o.def.licideCout, 0, {capacite: o}));
}

/* L'action se range avant « passer », sans toucher à la liste partagée que rend une passe rapide. */
actionsLegales = (g => function (P, j) {
  const r = g(P, j);
  if (secondeFendue(P)) return r;
  const plus = licidesRevocables(P, j).map(o => ({k: 'licide', id: o.id}));
  if (!plus.length) return r;
  const i = r.lastIndexOf(PASSE);
  return i < 0 ? r.concat(plus) : [...r.slice(0, i), ...plus, ...r.slice(i)];
})(actionsLegales);
actionsPossibles = (g => function (P, j) {
  const r = g(P, j);
  return r.length === 1 && r[0] === PASSE && licidesRevocables(P, j).length ? actionsLegales(P, j) : r;
})(actionsPossibles);

executeAction = (g => function* (P, j, a) {
  if (a.k !== 'licide') return yield* g(P, j, a);
  const o = obj(P, a.id);
  if (!o || o.zone !== 'champ' || o.ctrl !== j || !o.def.licideDe) return false;
  if (!paieMana(P, j, o.def.licideCout, 0, {capacite: o})) return false;
  o.def = o.def.licideDe;
  o.att = null;
  P.ver++;
  jn(P, 'jn.licideFin', {jo: P.joueurs[j].nom, carte: o.def.nom});
  return true;
})(executeAction);

libelleAction = (g => function (P, a) {
  if (a.k !== 'licide') return g(P, a);
  const o = obj(P, a.id);
  return msg('act.licide', {nom: o ? o.def.nom : '?', cout: o && o.def.licideCout ? o.def.licideCout.sym.join('') : ''});
})(libelleAction);
