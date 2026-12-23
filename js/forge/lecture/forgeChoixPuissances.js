/* =====================================================================
   js/forge/lecture/forgeChoixPuissances.js — Choisir des créatures de forces toutes différentes

   Lot F120. `ChooseCard | WithDifferentPowers$ True | MinAmount$ 0 | Amount$ Max`
   (Sigarda's Vanguard : « choose any number of creatures with different
   powers ») : une créature à la fois, parmi celles dont la force n'a pas
   encore été prise ; on s'arrête quand on le veut, ou quand il n'en reste plus.
   ===================================================================== */

forgeSait('param', 'ChooseCard.WithDifferentPowers');

FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.WithDifferentPowers !== 'True') return yield* g(P, t, env);
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  const choisis = [], forces = new Set();
  for (;;) {
    const ids = objetsZone(P, 'champ').filter(o => !choisis.includes(o.id) && !forces.has(car(P, o).force) &&
      forgeValideObjet(P, o, t.Choices || 'Card', env.src, env.ctrl, env)).map(o => o.id);
    if (!ids.length) break;
    const [id] = yield* choisitCartes(P, j, ids, 1, msg('qv.choisir'), undefined, 0);
    if (id == null) break;
    choisis.push(id); forces.add(car(P, obj(P, id)).force);
  }
  choixDe(P, env.src).cartes = choisis;
  if (t.RememberChosen === 'True') choisis.forEach(id => retiensForge(env.ctx, id));
})(FORGE_API.ChooseCard.gen);
