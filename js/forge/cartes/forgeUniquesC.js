/* =====================================================================
   js/forge/cartes/forgeUniquesC.js — Lot F201 : ce qu'une seule carte demandait, III

   - Les cibles « chosen at random » : le hasard choisit à la place du
     joueur (Goblin Test Pilot, Power Pack, Scab-Clan Giant, Witch Hunt) ;
   - la radiance d'une prévention (Wojek Apothecary) ; la provocation
     levée (Serene Sleuth) ; la créature pompée retenue (Starlight
     Spectacular) ; l'enquête que chaque adversaire peut refuser (Will
     the Wise) ;
   - un exil qui laisse la carte présagée (The Foretold Soldier) ; des
     marqueurs retirés à l'étape de fin (Shambling Swarm) ;
   - un seuil de dégâts sur un lot (Spinneret and Spiderling), le joueur
     qui retire un marqueur (Watcher of Hours), le total de bushido
     (Takeno, Samurai General).
   ===================================================================== */

/* Le hasard se joue au choix des cibles (js/jeu/jeuLancer.js `choisitCibles`). */
emplacementForge = (g => function (t, face) {
  const sl = g(t, face);
  if (sl && t.TargetsAtRandom === 'True') sl.auHasard = true;
  return sl;
})(emplacementForge);

FORGE_API.PreventDamage.gen = (g => function* (P, t, env) {
  if (t.Radiance !== 'True' || env.op.slot == null) return yield* g(P, t, env);
  const l = ciblesForge(P, env, false), n = t.Amount === 'All' ? Infinity : forgeNombre(P, t.Amount || 1, env);
  const tous = l[0] && l[0].j == null ? [...new Set([...l, ...compagnesDeCouleur(P, l[0])])] : l;
  tous.forEach(x => { const p = x.j != null ? P.joueurs[x.j] : x; p.prevention = (p.prevention || 0) + n; });
})(FORGE_API.PreventDamage.gen);

/* « Then each creature you control is no longer goaded. » */
FORGE_API.Goad.gen = (g => function* (P, t, env) {
  if (t.NoLonger !== 'True') return yield* g(P, t, env);
  objetsForge(P, t, env, 'Targeted').filter(o => o && o.zone === 'champ' && o.goad).forEach(o => { delete o.goad; P.ver++; });
})(FORGE_API.Goad.gen);

etendEffet('Pump', ['RememberPumped'], null, function* (P, t, env, touches) {
  if (t.RememberPumped === 'True') (touches || []).filter(o => o && o.j == null).forEach(o => retiensForge(env.ctx, o.id));
});

/* « Each opponent may investigate » : chacun décide pour soi, et ceux qui
   enquêtent sont retenus pour la suite (« each opponent who doesn't loses
   1 life »). La question générale ne demanderait qu'au contrôleur. */
FORGE_API.Investigate.optionnel = true;
FORGE_API.Investigate.gen = (g => function* (P, t, env) {
  if (t.Optional !== 'True' && !t.Defined) return yield* g(P, t, env);
  const def = (env.op.jetons || {}).c_a_clue_draw;
  if (!def) return;
  for (const j of joueursForge(P, t, env)) {
    if (t.Optional === 'True') {
      const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: env.op.texte || msg('q.leFaire'), source: env.src && env.src.id, extra: {ops: [env.op]}});
      if (r !== 1) continue;
    }
    yield* creeJetonsForge(P, [def], forgeNombre(P, t.Num || 1, env), [j], false, env, false);
    emetEnquetes(P, j, forgeNombre(P, t.Num || 1, env));
    if (t.RememberInvestigatingPlayers === 'True') retiensForge(env.ctx, {j});
  }
})(FORGE_API.Investigate.gen);

/* « Exile it face down. It becomes foretold » : la carte se lancera depuis
   l'exil pour son coût de présage, à partir du tour suivant. */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (t.Foretold !== 'True') return yield* g(P, t, env);
  /* Ce qui vient d'arriver en exil, d'où que ce soit : une carte choisie dans la main n'est désignée nulle part avant l'effet. */
  const exils = () => P.joueurs.flatMap(J => J.exil), avant = new Set(exils());
  yield* g(P, t, env);
  exils().filter(id => !avant.has(id)).forEach(id => { obj(P, id).presageTour = P.tour; P.ver++; });
})(FORGE_API.ChangeZone.gen);
forgeSait('param', 'ChangeZone.Foretold');

/* « Remove a -1/-1 counter from that creature at the beginning of the next
   end step » : autant de marqueurs que l'effet en a posé, retirés à l'étape
   de fin (`copiesFin`, js/forge/regles/forgeCopies.js), ou au nettoyage (Bounty of the
   Hunt). */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (!t.RemovePhase) return yield* g(P, t, env);
  const genre = genreMarqueur(t.CounterType), avant = new Map(P.champ.map(id => [id, (obj(P, id).marq || {})[genre] || 0]));
  const quand = t.RemovePhase === 'Cleanup' ? 'nettoyage' : 'fin';
  yield* g(P, t, env);
  P.champ.forEach(id => {
    const o = obj(P, id), n = ((o.marq || {})[genre] || 0) - (avant.has(id) ? avant.get(id) : 0);
    if (n > 0) (o.retireFin = o.retireFin || []).push({genre, n, quand});
  });
})(FORGE_API.PutCounter.gen);
function retireMarqueursFin(P, quand) {
  P.champ.map(id => obj(P, id)).filter(o => o.retireFin).forEach(o => {
    o.retireFin.filter(r => r.quand === quand).forEach(({genre, n}) => {
      const k = Math.min(n, (o.marq || {})[genre] || 0);
      if (k > 0) { o.marq[genre] -= k; emet(P, {t: 'marqueurRetire', id: o.id, genre, n: k}); }
    });
    o.retireFin = o.retireFin.filter(r => r.quand !== quand);
    if (!o.retireFin.length) delete o.retireFin;
    P.ver++;
  });
}
copiesFin = (g => function (P) { retireMarqueursFin(P, 'fin'); return g(P); })(copiesFin);
nettoyage = (g => function* (P) { retireMarqueursFin(P, 'nettoyage'); return yield* g(P); })(nettoyage);

/* « Whenever it deals 4 or more damage » : le total du lot, une seule fois. */
FORGE_MODES.DamageDoneOnce = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.DamageAmount) return true;
  const total = (P._evtsLot || [e]).filter(x => x === e || (() => { try { return j(P, t, x, s, {...env, ctx: {...env.ctx, evt: x}}); } catch (err) { return false; } })())
    .reduce((a, x) => a + (x.n || 0), 0);
  return seuilForge(P, total, t.DamageAmount, env);
})(FORGE_MODES.DamageDoneOnce);

/* Qui retire le marqueur : celui que l'évènement nomme, sinon le
   contrôleur du permanent, ou le propriétaire de la carte exilée (la
   suspension : son propriétaire, à son entretien). */
FORGE_MODES.CounterRemoved = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.ValidPlayer) return true;
  const o = obj(P, e.id) || {}, qui = e.par != null ? e.par : o.zone === 'champ' ? o.ctrl : o.prop;
  return qui != null && forgeValideJoueur(P, qui, t.ValidPlayer, s.ctrl, env);
})(FORGE_MODES.CounterRemoved);

/* Le bushido imprimé, retenu à la lecture du mot-clé, pour
   `Count$TotalValue Bushido` (« +1/+1 for each point of bushido it has »). */
motCleTraine = (g => function (def, k, face, jetons, tete, reste) {
  const r = g(def, k, face, jetons, tete, reste);
  if (r && tete === 'Bushido') def.params.bushido = (def.params.bushido || 0) + +reste[0];
  return r;
})(motCleTraine);
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'TotalValue Bushido') { const o = env.src; return (o && o.def && o.def.params && o.def.params.bushido) || 0; }
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('param', ...['DealDamage', 'ChangeZone', 'Fight', 'GainControl', 'Tap'].map(a => a + '.TargetsAtRandom'), 'PreventDamage.Radiance', 'Goad.NoLonger',
  'Investigate.RememberInvestigatingPlayers', 'PutCounter.RemovePhase', 'DamageDoneOnce.DamageAmount', 'DamageDoneOnce.ActiveZones', 'CounterRemoved.ValidPlayer',
  'ChangeZoneAll.AbilityCount');
forgeSait('expr', 'Count$TotalValue Bushido', 'Count$TotalValue');
