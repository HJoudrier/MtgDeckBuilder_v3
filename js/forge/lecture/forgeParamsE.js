/* =====================================================================
   js/forge/lecture/forgeParamsE.js — Retenir ce qu'un effet de masse a touché

   Lot F133.
   - `TapAll | RememberTapped$ True` : les créatures que l'effet vient
     d'engager, et elles seules, entrent dans la mémoire de la suite
     (Angel's Trumpet : les dégâts vont à celles qu'on a engagées) ;
   - `DamageAll | RememberDamaged$ True` : les objets blessés (Aggravate) ;
   - le filtre `dealtDamageThisTurn` (Avenging Arrow) et `withHorsemanship` ;
   - `Enchanted$CardPower` : la force de la carte que l'aura enchante ;
   - `ActivationFirstCombat$ True` : « avant les attaquants, au premier
     combat » — l'étape (`ActivationPhases`) est déjà jugée ; un combat de
     plus ne se distingue pas, la restriction se lit donc comme l'étape.
   ===================================================================== */

forgeSait('param', 'TapAll.RememberTapped', 'DamageAll.RememberDamaged', 'ChangeZone.ActivationFirstCombat', 'DealDamage.ActivationFirstCombat');
forgeSait('filtre', 'dealtDamageThisTurn', 'withHorsemanship');
forgeSait('expr', 'Enchanted$CardPower');

FORGE_API.TapAll.gen = (g => function* (P, t, env) {
  if (t.RememberTapped !== 'True') return yield* g(P, t, env);
  const avant = new Set(objetsZone(P, 'champ').filter(o => o.engage).map(o => o.id));
  yield* g(P, t, env);
  objetsZone(P, 'champ').filter(o => o.engage && !avant.has(o.id)).forEach(o => retiensForge(env.ctx, o.id));
})(FORGE_API.TapAll.gen);

FORGE_API.DamageAll.gen = (g => function* (P, t, env) {
  if (t.RememberDamaged !== 'True') return yield* g(P, t, env);
  const n0 = P.evts.length;
  yield* g(P, t, env);
  const vus = new Set();
  P.evts.slice(n0).filter(e => e.t === 'degatsObjet' && e.n > 0 && !vus.has(e.id)).forEach(e => { vus.add(e.id); retiensForge(env.ctx, e.id); });
})(FORGE_API.DamageAll.gen);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'dealtDamageThisTurn') return !!P && ((histoire(P).degatsDe || {})[o.id] || 0) > 0;
  if (p === 'withHorsemanship') return !!(o.def.params.cavalerie || (o.mods || []).some(m => m.cavalerie));
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Enchanted' && q === 'CardPower') {
    const s = env.src;
    return caracForge(P, s && s.att != null ? obj(P, s.att) : null, 'CardPower');
  }
  return g(P, tete, q, env);
})(exprEtendue);

/* « If a creature dealt damage this way would die this turn, exile it instead » : la même marque que DealDamage
   (js/forge/regles/forgeEffetsF.js), posée sur ce que l'effet de masse a blessé, ou sur la cible d'une pompe. */
for (const api of ['DamageAll', 'Pump']) {
  etendEffet(api, ['ReplaceDyingDefined'], null, function* (P, t, env) {
    if (!t.ReplaceDyingDefined) return;
    forgeDefinis(P, t.ReplaceDyingDefined, env).filter(o => o && o.j == null && o.zone === 'champ').forEach(o => { o.exilSiMeurt = P.tour; });
  });
}
