/* =====================================================================
   js/forge/regles/forgeMaitrises.js — Maîtriser les quatre éléments

   Lot F356. « Whenever you waterbend, earthbend, firebend, or airbend »
   (Avatar Aang) : le moteur savait faire les quatre gestes, mais aucun ne
   s'entendait. Chacun émet désormais `maitrise`, et l'histoire du tour
   retient lesquels un joueur a faits (`Count$AllFourBend`).
   ===================================================================== */

function maitrise(P, j, element) {
  const l = histoire(P).maitrises = histoire(P).maitrises || {};
  (l[j] = l[j] || {})[element] = true;
  emet(P, {t: 'maitrise', joueur: j, element});
}
for (const [api, element] of [['Earthbend', 'terre'], ['Airbend', 'air']]) FORGE_API[api].gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  maitrise(P, env.ctrl, element);
})(FORGE_API[api].gen);
OPS.feu = (g => function* (P, op, ctx) { yield* g(P, op, ctx); maitrise(P, ctx.ctrl, 'feu'); })(OPS.feu);

/* Le coût « waterbend {N} » n'était que du mana : il garde en plus son nom, et s'entend quand il se paie. */
COUTS_B.Waterbend = (f => (c, n, p, mana) => { c.maitriseEau = true; return f(c, n, p, mana); })(COUTS_B.Waterbend);
paieAutre = (g => function* (P, j, o, c) {
  const r = yield* g(P, j, o, c);
  if (c && c.maitriseEau) maitrise(P, j, 'eau');
  return r;
})(paieAutre);

/* « Ward—Waterbend {4} » (The Unagi of Kyoshi Island) : une garde en mana ordinaire ; celui qui la paie ne s'entend pas maîtriser l'eau. */
motCleForge = (g => function (def, k, face, jetons) { return g(def, k.replace(/^Ward:Waterbend<(\d+)>$/, 'Ward:$1'), face, jetons); })(motCleForge);

forgeMode('ElementalBend', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'maitrise' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));
exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'Count' && /^AllFourBend(\..+)?$/.exec(q);
  return m ? siSinon(P, q, Object.keys((histoire(P).maitrises || {})[env.ctrl] || {}).length === 4, env) : g(P, tete, q, env);
})(exprEtendue);
/* `DealDamage | CounterNum$` : un paramètre recopié de l'effet d'à côté, sans effet. */
forgeSait('expr', 'Count$AllFourBend');
forgeSait('param', 'DealDamage.CounterNum');
