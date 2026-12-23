/* =====================================================================
   js/forge/lecture/forgeParamsY.js — Lot F196 : prévention accordée, contexte du
   créateur, protection choisie par le contrôleur, équipement attaché

   - « Prevent all combat damage that would be dealt to and dealt by
     CARDNAME » et « … dealt by CARDNAME », accordés pour le tour (Urborg
     Phantom, Goblin Snowman, Zealot il-Vec) : des drapeaux du bonus, lus
     comme ceux que la carte imprime (js/forge/motsCles/forgeMotsClesG.js) ;
   - `Spawner>…` lu dans le contexte de la capacité qui a créé le
     déclencheur retardé ou réflexe : à la fin du combat, l'attaquant est
     celui de l'attaque qui l'a fait naître (Contempt), le défenseur celui
     des dégâts (Memory Vampire, Auron) ;
   - `Choser$ Controller` : la couleur de la protection est choisie par le
     contrôleur de la créature visée (Pale Wayfarer, Wishmonger) ;
   - `AttachAfter$` : l'équipement trouvé s'attache, en arrivant, à une
     créature choisie (Stonehewer Giant, Quest for the Holy Relic).
   ===================================================================== */

CACHES_DU_TOUR['prevent all combat damage that would be dealt to and dealt by cardname.'] = {prevCombatVers: true, prevCombatPar: true};
CACHES_DU_TOUR['prevent all combat damage that would be dealt by cardname.'] = {prevCombatPar: true};

degatsApresPrevention = (g => function (P, src, cible, n, combat) {
  if (combat && src && !src.lki && (src.mods || []).some(m => m.prevCombatPar)) return 0;
  return g(P, src, cible, n, combat);
})(degatsApresPrevention);

/* Le contexte du créateur passe avant celui du déclencheur : son événement, ses sacrifiés, sa mémoire. */
definisEtendus = (g => function (P, v, env) {
  const sp = env.ctx && env.ctx.spawner;
  if (sp && /^Spawner>/.test(v)) return forgeDefinis(P, v.slice(8), {...env, ctx: {...env.ctx, ...sp, spawner: null}});
  return g(P, v, env);
})(definisEtendus);

/* La protection au choix du contrôleur de chaque créature : chacune son choix, par son contrôleur. */
FORGE_API.Protection.gen = (g => function* (P, t, env) {
  if (t.Choser !== 'Controller') return yield* g(P, t, env);
  const u = {...t, Choser: undefined};
  for (const o of objetsForge(P, t, env).filter(x => x.zone === 'champ' && !x.lki)) yield* g(P, {...u, Defined: 'Self', ValidTgts: undefined}, {...env, ctrl: o.ctrl, src: o, op: {...env.op, slot: null, slotParent: null}});
})(FORGE_API.Protection.gen);
FORGE_API.Protection.prepare = (p => function (t, op) { return !p || p.call(this, t.Choser === 'Controller' ? {...t, Choser: undefined} : t, op); })(FORGE_API.Protection.prepare);

/* L'équipement mis en jeu s'attache à la créature que choisit celui qui le contrôle ; l'IA prend la plus forte. */
etendEffet('ChangeZone', ['AttachAfter'], null, function* (P, t, env, touches, nouveaux) {
  if (!t.AttachAfter) return;
  for (const o of nouveaux.filter(x => x.def.equipe || x.def.aura)) {
    const hotes = objetsZone(P, 'champ').filter(h => h.id !== o.id && forgeValideObjet(P, h, t.AttachAfter, env.src, o.ctrl, env));
    if (!hotes.length) continue;
    const forces = hotes.map(h => car(P, h).force), pref = forces.indexOf(Math.max(...forces));
    const i = yield* choisitUn(P, o.ctrl, hotes.map(h => nomAffiche(h.def.nom)), msg('q.attacherA', {carte: o.def.nom}), pref, env.ctx.source);
    o.att = (hotes[i] || hotes[pref]).id;
    P.ver++;
  }
});

forgeSait('kwval', 'prevent all combat damage that would be dealt to and dealt by cardname.', 'prevent all combat damage that would be dealt by cardname.');
forgeSait('param', 'Protection.Choser');
forgeSait('defini', ...['TriggeredDefendingPlayer', 'TriggeredAttackerLKICopy', 'TriggeredAttacker', 'TriggeredBlocker', 'TriggeredBlockerLKICopy'].map(v => 'Spawner>' + v));
