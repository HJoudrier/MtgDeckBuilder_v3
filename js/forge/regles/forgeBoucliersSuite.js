/* =====================================================================
   js/forge/regles/forgeBoucliersSuite.js — « If damage is prevented this way… »

   Lot F343. `PreventDamage | PreventionSubAbility$ X` : le bouclier fait
   quelque chose de ce qu'il arrête — autant de marqueurs (Temper, Test of
   Faith), autant de dégâts à une autre cible (Acolyte's Reward, Vengeful
   Archon), ou des marqueurs à la prochaine étape de fin (Sacred Boon,
   Scars of the Veteran).
   Le montant arrêté est écrit dans la suite au moment où il l'est : elle
   peut poser un effet qui ne le lira qu'en fin de tour.
   ===================================================================== */

const faceBouclier = (face, n) => ({...face, svars: {...face.svars, PreventedDamage: 'Number$' + n}});
const suiteBouclier = (op, t, n) => {
  const face = faceBouclier(op.face, n), sub = forgeSousCapacite(face, t.PreventionSubAbility);
  return sub ? effetForge(face, sub, op.jetons) : null;
};
FORGE_RENVOIS.push('PreventionSubAbility');
forgeSait('param', 'PreventDamage.PreventionSubAbility', 'PreventDamage.ShieldEffectTarget');
forgeSait('defini', 'ShieldEffectTarget');
forgeSait('expr', 'PreventedDamage');

FORGE_API.PreventDamage.prepare = (p => function (t, op) {
  if (t.PreventionSubAbility && (t.Radiance || t.DividedAsYouChoose || t.CombatDamage || !suiteBouclier(op, t, 1))) return false;
  return !p || p.call(this, t, op);
})(FORGE_API.PreventDamage.prepare);
FORGE_API.PreventDamage.gen = (g => function* (P, t, env) {
  if (!t.PreventionSubAbility) return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount || 1, env), vers = forgeDefinis(P, t.ShieldEffectTarget || 'Targeted', env).map(x => x.j != null ? {j: x.j} : x.id);
  const l = env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env);
  if (n > 0) l.forEach(x => {
    const p = x.j != null ? P.joueurs[x.j] : x;
    (p.prevSuites = (p.prevSuites || []).filter(b => b.tour === P.tour)).push({tour: P.tour, n, t, op: env.op, ctrl: env.ctrl, source: env.src ? env.src.id : null,
      lki: env.src ? {...env.src, lki: true} : null, vers});
  });
})(FORGE_API.PreventDamage.gen);

degatsApresPrevention = (g => function (P, src, cible, n, combat) {
  let r = g(P, src, cible, n, combat);
  const p = cible && (cible.j != null ? P.joueurs[cible.j] : cible);
  if (r <= 0 || !p || !(p.prevSuites || []).length || preventionInterdite(P, src, combat)) return r;
  for (const b of p.prevSuites.filter(x => x.tour === P.tour && x.n > 0)) {
    const q = Math.min(b.n, r);
    if (q <= 0) break;
    b.n -= q; r -= q;
    const e = suiteBouclier(b.op, b.t, q);
    if (e) suiteRemplacement(P, e.ops, {source: b.source, lki: b.lki, ctrl: b.ctrl, cibles: [], trouves: [], x: 0, memo: [], memoJ: [], bouclierVers: b.vers, evt: {t: 'previent', n: q}});
  }
  return r;
})(degatsApresPrevention);

definisEtendus = (g => function (P, v, env) {
  if (v !== 'ShieldEffectTarget') return g(P, v, env);
  return (env.ctx.bouclierVers || []).map(x => typeof x === 'object' ? x : obj(P, x)).filter(x => x && (x.j != null ? !P.joueurs[x.j].elimine : x.zone === 'champ'));
})(definisEtendus);
