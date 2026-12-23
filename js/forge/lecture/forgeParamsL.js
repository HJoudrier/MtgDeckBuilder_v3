/* =====================================================================
   js/forge/lecture/forgeParamsL.js — Lot F183 : propriétaires désignés, et l'attaque
   du joueur choisi

   - `EnchantedOwner` : le propriétaire de l'enchanté, non son contrôleur
     (Enslave : la créature volée blesse celui à qui elle appartient ;
     Become the Pilot : seuls les siens ne peuvent la bloquer).
   - `CardOwner` : le propriétaire de la source (Gandalf, Mirror-Mad
     Phantasm), qui diffère de son contrôleur dès qu'on l'a prise.
   - `attacking ChosenPlayer` : les créatures qui attaquent le dernier
     joueur choisi par la source (Beckoning Will-o'-Wisp, Triarch Stalker),
     un planeswalker attaqué comptant pour son contrôleur.
   - `RegenerationAbility$` : ce qui suit une régénération (Matopi Golem).
   ===================================================================== */

forgeDefinis = (g => function (P, val, env) {
  const v = String(val || '').trim(), src = env.src;
  if (v === 'EnchantedOwner') { const a = src && src.att != null ? obj(P, src.att) : null; return a ? [{j: a.prop}] : []; }
  if (v === 'CardOwner') return src && src.prop != null ? [{j: src.prop}] : [];
  return g(P, val, env);
})(forgeDefinis);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'attacking ChosenPlayer') {
    const d = P && P.combat && P.combat.attaquants.get(o.id), j = src ? choixDe(P, src).joueur : null;
    return !!d && j != null && joueurAttaque(P, {defenseur: d}) === j;
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* « Regenerate it. When it regenerates this way, put a -1/-1 counter on
   it » (Matopi Golem) : le bouclier porte sa suite, qui part comme un
   déclencheur réflexe quand il sert. Un bouclier ne vit que le tour. */
FORGE_API.Regenerate.gen = (g => function* (P, t, env) {
  const avant = new Map(objetsForge(P, t, env).filter(o => o && o.j == null).map(o => [o.id, o.regen || 0]));
  yield* g(P, t, env);
  if (!t.RegenerationAbility) return;
  for (const [id, n] of avant) {
    const o = obj(P, id);
    if (!o || (o.regen || 0) <= n) continue;
    (o.regenSuites = (o.regenSuites || []).filter(x => x.tour === P.tour)).push({tour: P.tour, face: env.op.face, nom: t.RegenerationAbility, jetons: env.op.jetons, ctrl: env.ctrl,
      memo: (env.ctx.memo || []).slice(), memoJ: (env.ctx.memoJ || []).slice()});
  }
})(FORGE_API.Regenerate.gen);
detruitObjet = (g => function (P, o, sansRegen) {
  const n = o && o.zone === 'champ' ? o.regen || 0 : 0;
  const r = g(P, o, sansRegen);
  if (!r && o && o.zone === 'champ' && (o.regen || 0) < n && o.regenSuites) {
    const x = (o.regenSuites = o.regenSuites.filter(y => y.tour === P.tour)).shift();
    const sub = x && forgeSousCapacite(x.face, x.nom);
    /* Le déclencheur réflexe ne pose qu'une entrée d'attente, sans rien demander : on le mène ici d'une traite. */
    if (sub && forgeApi(sub) === 'ImmediateTrigger') {
      const env = {face: x.face, ctx: {cibles: [], memo: x.memo, memoJ: x.memoJ, evt: {}}, src: o, ctrl: x.ctrl, op: {face: x.face, jetons: x.jetons}};
      const it = FORGE_API.ImmediateTrigger.gen(P, sub, env);
      for (let k = 0; k < 50 && !it.next().done; k++);
    }
  }
  return r;
})(detruitObjet);

forgeSait('param', 'Regenerate.RegenerationAbility');
forgeSait('defini', 'EnchantedOwner', 'CardOwner');
forgeSait('filtre', 'attacking ChosenPlayer');
