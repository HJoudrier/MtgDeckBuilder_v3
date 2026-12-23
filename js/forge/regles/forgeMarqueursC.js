/* =====================================================================
   js/forge/regles/forgeMarqueursC.js — Marqueurs et dés : des paramètres de plus

   Lot F77 :
   - `Amass | RememberAmass$` (Foray of Orcs, Grishnákh, Widespread Brutality) :
     l'armée qui a reçu les marqueurs se retient, pour « when you do, deal damage
     equal to the amassed Army's power » ;
   - `Connive | ConniveNum$`, `Explore | Num$` : N fois ;
   - `PutCounter | CounterNumPerDefined$` (Canopy Gargantuan) : autant de
     marqueurs sur chaque objet désigné ; `UpTo$` (Terra, Magical Adept) : au
     plus N, au choix ;
   - `RollDice | EvenOddResults$` (Clown Car) : chaque dé se lit à part, et les
     SVars `EvenResults` et `OddResults` donnent combien sont pairs et impairs.
   ===================================================================== */

FORGE_API.Amass.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.RememberAmass === 'True') {
    const a = champDe(P, env.ctrl).find(o => car(P, o).sousTypes.includes('army'));
    if (a) retiensForge(env.ctx, a.id);
  }
})(FORGE_API.Amass.gen);
forgeSait('param', 'Amass.RememberAmass');

FORGE_API.Connive.gen = (g => function* (P, t, env) { yield* g(P, t.ConniveNum ? {...t, Num: t.ConniveNum} : t, env); })(FORGE_API.Connive.gen);
FORGE_API.Explore.gen = (g => function* (P, t, env) {
  for (let k = t.Num ? Math.min(forgeNombre(P, t.Num, env), 10) : 1; k > 0; k--) yield* g(P, t, env);
})(FORGE_API.Explore.gen);
forgeSait('param', 'Connive.ConniveNum', 'Explore.Num');

FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  /* « On each other creature equal to that creature's toughness » (Canopy Gargantuan) : le nombre se compte sur chaque créature, non sur la
     source ; tous d'abord, sans quoi le premier marqueur posé changerait le compte des suivants. */
  if (t.CounterNumPerDefined) {
    const l = objetsForge(P, t, env, 'Self').filter(o => o && o.j == null && !o.lki && o.zone === 'champ');
    const n = l.map(o => forgeNombre(P, t.CounterNumPerDefined, {...env, src: o}));
    l.forEach((o, i) => { if (n[i] > 0) poseMarqueurs(P, o, genreMarqueur(t.CounterType), n[i], env.src); });
    return;
  }
  /* « You get {E} », sur un sort qui vise autre chose (Jolted Awake) : c'est à vous que vont les marqueurs. */
  if (t.Defined === 'You' && env.op.slot != null) return yield* g(P, t, {...env, op: {...env.op, slot: null}});
  let u = t;
  /* « Up to three lore counters » : on choisit de zéro à N. */
  if (t.UpTo === 'True') {
    const max = forgeNombre(P, u.CounterNum || 1, env), opts = Array.from({length: max + 1}, (_, i) => String(i));
    const i = yield* choisitUn(P, env.ctrl, opts, msg('q.combienMarqueurs'), max, env.ctx.source);
    if (!i) return;
    u = {...u, CounterNum: String(i)};
  }
  yield* g(P, u, env);
})(FORGE_API.PutCounter.gen);
forgeSait('param', 'PutCounter.CounterNumPerDefined', 'PutCounter.UpTo');

FORGE_API.RollDice.gen = (g => function* (P, t, env) {
  if (t.EvenOddResults !== 'True') return yield* g(P, t, env);
  const faces = forgeNombre(P, t.Sides || 6, env), n = forgeNombre(P, t.Amount || 1, env);
  let pairs = 0, impairs = 0, max = 0, total = forgeNombre(P, t.Modifier || 0, env);
  for (let k = 0; k < n; k++) { const r = 1 + entierHasard(P.rng, faces); total += r; max = Math.max(max, r); if (r % 2) impairs++; else pairs++; }
  jn(P, 'jn.desPairs', {jo: P.joueurs[env.ctrl].nom, n, pairs, impairs});
  Object.assign(varsDe(env.ctx), {EvenResults: pairs, OddResults: impairs});
  if (t.ResultSVar) varsDe(env.ctx)[t.ResultSVar] = total;
  emet(P, {t: 'de', joueur: env.ctrl, n: total, faces, nb: n, max});
})(FORGE_API.RollDice.gen);
forgeSait('param', 'RollDice.EvenOddResults', 'RolledDie.ResolvedLimit');
