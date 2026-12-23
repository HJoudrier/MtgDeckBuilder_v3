/* =====================================================================
   js/forge/lecture/forgeParamsS.js — Lot F190 : la cible qu'un autre joueur choisit

   Le lot F99 (js/forge/regles/forgeChoisisseur.js) faisait choisir à un adversaire la
   cible d'un engagement. Tout effet ciblé peut le demander :
   - un adversaire, au choix de qui active (Cuombajj Witches, Diaochan,
     Mausoleum Turnkey, Mogg Assassin, Preacher, Echo Chamber) ;
   - le joueur que le déclencheur désigne : celui qui contrôle la créature
     arrivée (Pandemonium, Death Match), le joueur concerné (Erithizon), le
     défenseur ou l'attaquant (Curse of Inertia).
   Le descripteur de l'emplacement porte la désignation telle quelle
   (js/forge/lecture/forgeDescripteurs.js) ; elle se lit ici quand vient le choix.

   Et, dans le même lot :
   - « exile it if it would leave the battlefield » accordé par un Pump
     (Moira and Teshar, Dreams of the Dead) ;
   - revenir en masse avec des marqueurs (Ghost Vacuum : un marqueur de vol ;
     Shilgengar : un marqueur de finalité) ;
   - « for each kind of counter on target permanent, put another counter of
     that kind on it or remove one from it » (Dramatist's Puppet) ;
   - un flashback accordé dont le coût est nul (Archmage's Newt sellé).
   ===================================================================== */

const CHOISISSEURS_DESIGNES = ['TriggeredPlayer', 'TriggeredCardController', 'TriggeredTarget', 'TriggeredAttackingPlayer', 'TriggeredDefendingPlayer'];

adversaireChoisisseur = (g => function* (P, j, src, sl, extra) {
  if (!sl || sl.choisisseur === 'adversaire') return yield* g(P, j, src, sl, extra);
  const env = {src, ctrl: j, face: null, op: {}, ctx: {evt: (extra && extra.evt) || P.evtCible, memo: [], memoJ: [], cibles: []}};
  const l = CHOISISSEURS_DESIGNES.includes(sl.choisisseur) ? forgeDefinis(P, sl.choisisseur, env) : [];
  /* Une carte désignée plutôt qu'un joueur : c'est son contrôleur qui choisit. */
  const qui = l.map(x => x && (x.j != null ? x.j : x.ctrl)).find(x => x != null && !P.joueurs[x].elimine);
  return qui != null ? qui : j;
})(adversaireChoisisseur);

const API_CHOISISSEUR = ['DealDamage', 'Destroy', 'PutCounter', 'ChangeZone', 'TargetOnly', 'Pump', 'TapOrUntap', 'GainControl', 'CopyPermanent', 'Effect', 'ExchangeControl'];
API_CHOISISSEUR.forEach(a => {
  forgeSait('param', a + '.TargetingPlayer', a + '.TargetingPlayerControls');
  forgeValeurs(a + '.TargetingPlayer', ['Player.Opponent', 'Opponent', ...CHOISISSEURS_DESIGNES]);
});
forgeValeurs('Tap.TargetingPlayer', ['Player.Opponent', 'Opponent', ...CHOISISSEURS_DESIGNES]);

/* —— Exilé s'il quitte le champ ————————————————————————————————————— */

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.LeaveBattlefield === 'Exile') objetsForge(P, t, env).filter(o => o && o.j == null && o.zone === 'champ' && !o.lki).forEach(o => { o.exilSiQuitte = true; });
})(FORGE_API.Pump.gen);
forgeSait('param', 'Pump.LeaveBattlefield');
forgeValeurs('Pump.LeaveBattlefield', ['Exile']);

/* —— Revenir en masse avec des marqueurs ———————————————————————————————— */

/* Posés sitôt arrivés : ce que le lot fait entrer, les objets nouveaux du champ. */
etendEffet('ChangeZoneAll', ['WithCountersType', 'WithCountersAmount'], null, function* (P, t, env, touches, nouveaux) {
  const g = t.WithCountersType && genreMarqueur(t.WithCountersType);
  if (!g || !nouveaux.length) return;
  const n = forgeNombre(P, t.WithCountersAmount || 1, env);
  nouveaux.forEach(o => poseMarqueurs(P, o, g, n, env.src));
});

/* —— Un marqueur de plus ou de moins, de chaque sorte ——————————————————— */

FORGE_API.AddOrRemoveCounter.gen = (g => function* (P, t, env) {
  if (t.EachExistingCounter !== 'True') return yield* g(P, t, env);
  const n = forgeNombre(P, t.CounterNum || 1, env);
  for (const o of surChampForge(P, env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env))) {
    for (const genre of Object.keys(o.marq).filter(k => o.marq[k] > 0)) {
      /* Comme pour un seul marqueur (js/forge/regles/forgeEffetsH.js) : on retire chez soi ce qui gêne, on l'ajoute chez l'adversaire. */
      const pref = (o.ctrl === env.ctrl) === MARQUEURS_GENANTS.has(genre) ? 1 : 0;
      const i = yield* choisitUn(P, env.ctrl, [msg('qv.ajouter'), msg('qv.retirer')], msg('q.marqueursSur', {genre, carte: o.def.nom}), pref, env.ctx.source);
      if (i === 0) poseMarqueurs(P, o, genre, n, env.src);
      else { o.marq[genre] = Math.max(0, o.marq[genre] - n); P.ver++; }
    }
  }
})(FORGE_API.AddOrRemoveCounter.gen);
FORGE_API.AddOrRemoveCounter.prepare = (p => function (t, op) { return t.EachExistingCounter === 'True' || !p || p.call(this, t, op); })(FORGE_API.AddOrRemoveCounter.prepare);
forgeSait('param', 'AddOrRemoveCounter.EachExistingCounter');

/* —— Un flashback gratuit ———————————————————————————————————————————— */

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (t.PumpZone !== 'Graveyard' || t.KW !== 'Flashback:0') return yield* g(P, t, env);
  objetsForge(P, t, env).filter(o => o.zone === 'cimetiere').forEach(o => { o.flashbackTemp = P.tour; o.flashbackGratuit = P.tour; });
})(FORGE_API.Pump.gen);
FORGE_API.Pump.prepare = (p => function (t, op) { return (t.PumpZone === 'Graveyard' && t.KW === 'Flashback:0' && !t.NumAtt && !t.NumDef) || !p || p.call(this, t, op); })(FORGE_API.Pump.prepare);
coutSort = (g => function (P, j, o, depuis, imprime, ...r) {
  const gratuit = depuis === 'cimetiere' && !imprime && o && o.flashbackGratuit === P.tour && !o.def.flashback;
  return g(P, j, o, depuis, gratuit ? coutManaVide() : imprime, ...r);
})(coutSort);
forgeSait('kwval', 'flashback:0');
