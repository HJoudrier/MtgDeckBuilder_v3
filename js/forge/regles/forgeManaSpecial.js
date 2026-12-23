/* =====================================================================
   js/forge/regles/forgeManaSpecial.js — Du mana qui se lit ailleurs que sur la carte

   Lot F329. Forge écrit `Produced$ Special …` quand la couleur du mana se
   lit au moment où il naît :
   - `EachColorAmong_Valid` : les couleurs de ses permanents (Bloom
     Tender, Faeburrow Elder) — une capacité de mana ordinaire, que le
     paiement compte (js/jeu/jeuMana.js `couleursParmi()`) ;
   - `EachColorAmong_ExiledWith` : celles des cartes qui ont servi à
     fabriquer la source (Sunbird Standard) ;
   - `EnchantedManaCost` : le coût du permanent enchanté (Elemental
     Resonance) ;
   - `EachColoredManaSymbol_Milled` : les symboles colorés de la carte
     meulée en payant (Charmed Pendant).
   ===================================================================== */

/* Les deux premières sortes sont des capacités de mana comme les autres : le détour par la pile les rendait muettes. */
const MANA_PARMI = /^Special EachColorAmong_(?:Valid .+|ExiledWith)$/;
couleursParmi = (g => function (P, j, o, valid) {
  if (valid !== 'ExiledWith') return g(P, j, o, valid);
  const r = new Set([].concat(...forgeDefinis(P, 'ExiledWith', {src: o, ctrl: j, op: {}, ctx: {cibles: [], memo: [], memoJ: []}}).map(x => x.def.couleurs)));
  return ['W', 'U', 'B', 'R', 'G'].filter(c => r.has(c)).join('');
})(couleursParmi);

/* Le mana d'un coût, symbole par symbole ; un symbole à deux couleurs se choisit. `couleur` : les symboles colorés seuls. */
function* manaDuCout(P, env, cout, couleur) {
  for (const s of (cout && cout.sym) || []) {
    const x = s.slice(1, -1), l = x.split('/').filter(c => /^[WUBRG]$/.test(c));
    if (/^\d+$/.test(x)) { if (!couleur) for (let k = 0; k < +x; k++) ajouteMana(P, env.ctrl, 'C'); }
    else if (l.length) ajouteMana(P, env.ctrl, l[l.length > 1 ? yield* choisitUn(P, env.ctrl, l, msg('qv.choisir'), 0, env.ctx.source) : 0]);
    else if (x === 'C' && !couleur) ajouteMana(P, env.ctrl, 'C');
  }
  P.ver++;
}

function* manaSpecial(P, t, env) {
  if (t.Produced === 'Special EnchantedManaCost') { const h = env.src && env.src.att != null ? obj(P, env.src.att) : null; if (h) yield* manaDuCout(P, env, h.def.cout, false); return true; }
  if (t.Produced === 'Special EachColoredManaSymbol_Milled') {
    for (const id of (env.src && env.src.meuleesPayees) || []) { const o = passeOuPresent(P, id); if (o) yield* manaDuCout(P, env, o.def.cout, true); }
    return true;
  }
  return false;
}
['Mana', 'ManaSpecial'].forEach(api => {
  FORGE_API[api].gen = (g => function* (P, t, env) { if (!/^Special /.test(t.Produced || '') || !(yield* manaSpecial(P, t, env))) yield* g(P, t, env); })(FORGE_API[api].gen);
});

/* Ce que le coût a meulé, gardé sur la source le temps que sa capacité le lise. */
paieAutreB = (g => function* (P, j, o, c) {
  if (!c.meule) return yield* g(P, j, o, c);
  const B = P.joueurs[j].bibliotheque, avant = B.slice(-c.meule);
  const r = yield* g(P, j, o, c);
  o.meuleesPayees = avant.map(id => suit(P, id));
  return r;
})(paieAutreB);
/* « Activate only as an instant » : elle passe par la pile comme les autres manas spéciaux, à la vitesse d'un éphémère. */
capaciteForge = (g => function (def, face, t, jetons) {
  if (t.Produced !== 'Special EachColoredManaSymbol_Milled') return g(def, face, t, jetons);
  const {AB, InstantSpeed, ...reste} = t;
  return g(def, face, {...reste, AB: 'ManaSpecial'}, jetons);
})(capaciteForge);
