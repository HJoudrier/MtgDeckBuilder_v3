/* =====================================================================
   js/forge/regles/forgeMarqueursChaque.js — « for each kind of counter on target, give another counter of that kind »

   Lot F156. `PutCounter | CounterType$ ExistingCounter | EachExistingCounter$ True`
   (Maulfist Revolutionary, Powerful Broker, Skyship Plunderer) : un marqueur de
   plus de chaque genre que la cible porte déjà. Les genres se lisent avant de
   poser quoi que ce soit, puis l'effet de base joue une fois par genre — il
   garde ainsi ses remplacements et ses événements.
   ===================================================================== */

etendEffet('PutCounter', ['EachExistingCounter'], null, null);

/* L'écriture de Forge pour un genre que le moteur nomme autrement. */
const ECRITURE_GENRE = {'+1/+1': 'P1P1', '-1/-1': 'M1M1', loyaute: 'LOYALTY'};

function genresPortes(P, x) {
  if (x.j != null) {
    const J = P.joueurs[x.j];
    return [J.energie > 0 ? 'energy' : null, J.poison > 0 ? 'poison' : null,
      ...Object.keys(J.marqueurs || {}).filter(g => J.marqueurs[g] > 0)].filter(Boolean);
  }
  return Object.keys(x.marq || {}).filter(g => x.marq[g] > 0);
}

FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (t.EachExistingCounter !== 'True') return yield* g(P, t, env);
  const l = env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env);
  const genres = new Set();
  l.forEach(x => { if (x) genresPortes(P, x).forEach(k => genres.add(k)); });
  for (const k of genres) yield* g(P, {...t, EachExistingCounter: undefined, CounterType: ECRITURE_GENRE[k] || k}, env);
})(FORGE_API.PutCounter.gen);
