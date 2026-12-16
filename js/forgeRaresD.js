/* =====================================================================
   js/forgeRaresD.js — Lot F308 et suivants : des cartes rares, une à une

   Chaque lot ajoute ce qui manquait à quelques cartes, vérifié en partie.
   ===================================================================== */

/* —— F308 ———————————————————————————————————————————————————————————— */

/* « If they do, you may discard a card. If you do, draw a card » : le
   libellé du choix contraire (`OrString$`), que l'écran dit déjà. */
forgeSait('param', 'Draw.OrString', 'ChooseCard.OrString');


/* « Loses all abilities except mana abilities » (Town-razer Tyrant) : il
   perd tout, puis ses capacités de mana lui reviennent. */
animeForge = (g => function (P, objets, t, env) {
  if (t.RemoveNonManaAbilities !== 'True') return g(P, objets, t, env);
  g(P, objets, {...t, RemoveAllAbilities: 'True'}, env);
  objets.filter(o => o && o.anime && o.anime.length && !o.lki).forEach(o => { o.anime[o.anime.length - 1].saufMana = true; });
})(animeForge);
capacitesDe = (g => function (P, o) {
  const r = g(P, o);
  if (!o || o.zone !== 'champ' || !o.anime || !o.anime.some(a => a.saufMana)) return r;
  const mana = o.def.capacites.filter(k => k.genre === 'mana' && !r.includes(k));
  return mana.length ? mana.concat(r) : r;
})(capacitesDe);
forgeSait('param', 'Animate.RemoveNonManaAbilities');
