/* =====================================================================
   js/forge/regles/forgeManaChaque.js — « X de l'une ou X de l'autre »

   Lot F114. `Each$` répète chaque mana du choix : « Add X {G} or X {W} »
   (Brigid, Doun's Mind : `Produced$ Combo G W | Each$ X`) vaut X mana de la
   même couleur, pas un mélange ; « two mana of any one color and two mana of
   any other color » (Open the Omenpaths : `Amount$ 2 | Each$ 2 | Produced$
   Combo AnyDifferent`) vaut deux couleurs différentes, deux fois chacune.

   - une capacité de mana dont `Each$` est un nombre calculé se lit comme le
     `Amount$` calculé qu'elle sait déjà (js/jeu/jeuMana.js `montant`) ;
   - un effet de mana répète chaque lettre de l'option choisie.
   ===================================================================== */

capaciteForge = (g => function (def, face, t, jetons) {
  if (forgeApi(t) === 'Mana' && t.Each && !t.Amount && !/^\d+$/.test(t.Each)) { const u = {...t, Amount: t.Each}; delete u.Each; return g(def, face, u, jetons); }
  return g(def, face, t, jetons);
})(capaciteForge);

/* Le nombre de répétitions de l'effet de mana en cours : le temps de lire ses options. */
let MANA_CHAQUE = 1;

optionsMana = (g => function (produit, montant) {
  const r = g(produit, montant);
  return MANA_CHAQUE > 1 ? r.map(s => [...s].map(c => c.repeat(MANA_CHAQUE)).join('')) : r;
})(optionsMana);

FORGE_API.Mana.gen = (g => function* (P, t, env) {
  const n = t.Each ? Math.max(1, forgeNombre(P, t.Each, env)) : 1;
  if (n === 1) return yield* g(P, t, env);
  MANA_CHAQUE = n;
  try { yield* g(P, t, env); } finally { MANA_CHAQUE = 1; }
})(FORGE_API.Mana.gen);

forgeSait('param', 'Mana.Each');

/* —— Le paiement : une source qui verse N mana d'une seule couleur, au choix ——————————
   Le solveur (js/jeu/jeuMana.js `planPaiement()`) ne lit qu'une part par source quand elle a
   plusieurs options. Brigid verse « GG » ou « WW » : on essaie chaque option à son tour,
   la source figée sur elle, et le premier plan qui tient est le bon. */

let SOURCES_FIGEES = null;

const multiOptions = s => s.options.length > 1 && s.options.every(o => o.length > 1 && new Set(o).size === 1);

sourcesMana = (g => function (P, j, pour) {
  const r = g(P, j, pour);
  if (!SOURCES_FIGEES) return r;
  return r.map(s => SOURCES_FIGEES.has(s.id) && multiOptions(s) ? {...s, options: [SOURCES_FIGEES.get(s.id)], couleurs: [SOURCES_FIGEES.get(s.id)[0]]} : s);
})(sourcesMana);

planPaiement = (g => function (P, j, cout, x, pour) {
  if (SOURCES_FIGEES) return g(P, j, cout, x, pour);
  const multi = sourcesMana(P, j, pour).filter(multiOptions).slice(0, 3);
  if (!multi.length) return g(P, j, cout, x, pour);
  const essais = multi.reduce((acc, s) => acc.flatMap(m => s.options.map(o => [...m, [s.id, o]])), [[]]);
  try {
    for (const choix of essais) {
      SOURCES_FIGEES = new Map(choix);
      const plan = g(P, j, cout, x, pour);
      if (plan) return plan;
    }
    return null;
  } finally { SOURCES_FIGEES = null; }
})(planPaiement);
