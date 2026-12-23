/* =====================================================================
   js/forge/cartes/forgeRaresO.js — Conditions de joueur, modes d'en face, vieux jetons

   Lot F343 :
   - des conditions qui comparent des points de vie (le cycle des Pulse,
     Timely Reinforcements) ou qui jugent un joueur (Minion of Leshrac) ;
   - des modes qu'un adversaire choisit (Library of Lat-Nam, Misfortune) ;
   - des jetons du type et de la couleur choisis (Riptide Replicator), ou
     nés avec des marqueurs (Printlifter Ooze) ;
   - manifester une carte de sa main (Scroll of Fate, Kozilek) ;
   - un vol qui tient à la force ou à l'aura du volé (Old Man of the Sea) ;
   - attaquer ou bloquer accompagné (Okk, Orcish Conscripts).
   ===================================================================== */

/* —— Les conditions ———————————————————————————————————————————————————————————— */

['ConditionLifeTotal', 'ConditionLifeAmount', 'ConditionPlayerDefined', 'ConditionPlayerContains'].forEach(p => { FORGE_COMMUNS.add(p); forgeSait('param', p); });
conditionForge = (g => function (P, t, env) {
  if (t.ConditionLifeTotal) {
    const j = forgeDefinis(P, t.ConditionLifeTotal, env).map(x => joueurDe(x)).find(x => x != null);
    if (j == null || !seuilForge(P, P.joueurs[j].vie, t.ConditionLifeAmount, env)) return false;
  }
  if (t.ConditionPlayerDefined) {
    const l = forgeDefinis(P, t.ConditionPlayerDefined, env).filter(x => x && x.j != null).map(x => x.j), v = t.ConditionPlayerContains || 'Player';
    const voulus = /^(You|Targeted)$/.test(v) ? forgeDefinis(P, v, env).filter(x => x && x.j != null).map(x => x.j) : null;
    if (!l.some(j => voulus ? voulus.includes(j) : forgeValideJoueur(P, j, v, env.ctrl, env))) return false;
  }
  return g(P, t, env);
})(conditionForge);

/* —— Les modes choisis en face ————————————————————————————————————————————————— */

forgeSait('param', 'Charm.Chooser');
forgeValeurs('Charm.Chooser', ['Opponent', 'You']);
forgeSait('defini', 'ChoosingPlayer');
effetForge = (g => function (face, t0, ...r) {
  const e = g(face, t0, ...r);
  if (e && e.modes && t0.Chooser === 'Opponent') e.modes.adverse = true;
  return e;
})(effetForge);
/* Celui qui a choisi le mode se retient sur la carte : ses cibles se jugent avant que le sort se résolve. */
definisEtendus = (g => function (P, v, env) {
  if (v !== 'ChoosingPlayer') return g(P, v, env);
  const j = env.src && P.cartes[env.src.cid] ? P.cartes[env.src.cid].choisisseurModes : null;
  return j != null && !P.joueurs[j].elimine ? [{j}] : [];
})(definisEtendus);

/* —— Les jetons ———————————————————————————————————————————————————————————————— */

forgeSait('param', 'Token.TokenTypes', 'Token.TokenColors', 'Token.WithCountersType', 'Token.WithCountersAmount');
forgeValeurs('Token.TokenTypes', ['ChosenType']);
forgeValeurs('Token.TokenColors', ['ChosenColor']);
FORGE_API.Token.gen = (g => function* (P, t, env) {
  if (!t.TokenTypes && !t.TokenColors && !t.WithCountersType) return yield* g(P, t, env);
  /* « The number of other creatures you control » : compté avant que le jeton en soit une. */
  const n = t.WithCountersType ? forgeNombre(P, t.WithCountersAmount || 1, env) : 0;
  let e = env;
  if (t.TokenTypes || t.TokenColors) {
    const c = env.src ? choixDe(P, env.src) : {}, jetons = {...env.op.jetons};
    for (const k in jetons) jetons[k] = {...jetons[k], ...(t.TokenTypes && c.type ? {sousTypes: [c.type], nom: majuscule(c.type)} : {}), ...(t.TokenColors && c.couleur ? {couleurs: [c.couleur]} : {})};
    e = {...env, op: {...env.op, jetons}};
  }
  const avant = new Set(P.champ);
  yield* g(P, t, e);
  if (n > 0) P.champ.filter(id => !avant.has(id)).map(id => obj(P, id)).filter(o => o && o.jeton).forEach(o => poseMarqueurs(P, o, genreMarqueur(t.WithCountersType), n, env.src));
})(FORGE_API.Token.gen);

/* —— Manifester de sa main ————————————————————————————————————————————————————— */

forgeSait('param', 'Manifest.Choices', 'Manifest.ChoiceZone');
FORGE_API.Manifest.prepare = (p => (t, op) => (!!t.Choices && t.ChoiceZone === 'Hand') || !p || p(t, op))(FORGE_API.Manifest.prepare);
FORGE_API.Manifest.gen = (g => function* (P, t, env) {
  if (!t.Choices) return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount || 1, env);
  for (const j of t.DefinedPlayer ? forgeDefinis(P, t.DefinedPlayer, env).map(x => joueurDe(x)) : [env.ctrl]) {
    const l = P.joueurs[j].main.filter(id => t.DefinedPlayer || forgeValideObjet(P, obj(P, id), t.Choices, env.src, env.ctrl, env));
    for (const id of yield* choisitCartes(P, j, l, n, msg('qv.manifester'))) {
      const o = yield* manifeste(P, j, id);
      if (o != null && t.RememberManifested === 'True') retiensForge(env.ctx, o);
    }
  }
})(FORGE_API.Manifest.gen);

/* —— Un vol qui tient à l'état du volé ————————————————————————————————————————— */

forgeSait('param', 'GainControl.StaticCommandCheckSVar', 'GainControl.StaticCommandSVarCompare');
const sansConstat = t => {
  const l = String(t.LoseControl || '').split(',').map(x => x.trim());
  return l.includes('StaticCommandCheck') ? {...t, LoseControl: l.filter(x => x !== 'StaticCommandCheck').join(',') || 'LeavesPlay'} : null;
};
FORGE_API.GainControl.prepare = (p => function (t, op) { return !p || p.call(this, sansConstat(t) || t, op); })(FORGE_API.GainControl.prepare);
FORGE_API.GainControl.gen = (g => function* (P, t, env) {
  const s = sansConstat(t);
  if (!s || !env.src) return yield* g(P, t, env);
  yield* g(P, s, env);
  for (const id of P.champ) {
    const o = obj(P, id);
    if (o.ctrlHote && o.ctrlHote.hote === env.src.id && !o.ctrlHote.constat) { o.ctrlHote.constat = {v: t.StaticCommandCheckSVar, cmp: t.StaticCommandSVarCompare, face: env.face}; P.volsJuges = true; }
  }
})(FORGE_API.GainControl.gen);
/* Le constat se lit sur le volé, son seuil sur la source : « that creature's power remains less than or equal to ~'s power ». */
appliqueSBA = (g => function (P) {
  if (P.volsJuges) for (const id of P.champ) {
    const x = obj(P, id), k = x.ctrlHote && x.ctrlHote.constat, h = k && obj(P, x.ctrlHote.hote);
    if (!h) continue;
    const env = src => ({src, ctrl: h.ctrl, face: k.face, ctx: {cibles: [], memo: [], memoJ: [], evt: {}}, op: {}});
    if (seuilForge(P, forgeNombre(P, k.v, env(x)), k.cmp, env(h))) { x.ctrl = x.ctrlHote.rendu; x.ctrlHote = null; x.pret = false; P.ver++; }
  }
  return g(P);
})(appliqueSBA);

/* —— Attaquer, bloquer accompagné —————————————————————————————————————————————— */

const ACCOMPAGNE = {
  "CARDNAME can't attack unless a creature with greater power also attacks.": ['attaqueAvec', 'fort'],
  "CARDNAME can't block unless a creature with greater power also blocks.": ['bloqueAvec', 'fort'],
  "CARDNAME can't attack unless at least two other creatures attack.": ['attaqueAvec', 'deux'],
  "CARDNAME can't block unless at least two other creatures block.": ['bloqueAvec', 'deux']
};
motCleForge = (g => function (def, k, face, jetons) {
  if (!Object.hasOwn(ACCOMPAGNE, k)) return g(def, k, face, jetons);
  def.params[ACCOMPAGNE[k][0]] = ACCOMPAGNE[k][1];
  return true;
})(motCleForge);
forgeSait('kw', ...Object.keys(ACCOMPAGNE));
/* En retirer une peut en priver une autre de sa compagnie : on recommence jusqu'à ce que rien ne bouge. */
function sansCompagnie(P, param, ids, retire) {
  for (let bouge = true; bouge;) {
    bouge = false;
    for (const id of ids()) {
      const o = obj(P, id), quoi = o.def.params[param];
      if (!quoi) continue;
      const autres = ids().filter(x => x !== id);
      if (quoi === 'deux' ? autres.length >= 2 : autres.some(x => car(P, obj(P, x)).force > car(P, o).force)) continue;
      retire(id); bouge = true;
    }
  }
}
limiteAttaquants = (g => function (P, choisis) {
  g(P, choisis);
  sansCompagnie(P, 'attaqueAvec', () => [...choisis.keys()], id => choisis.delete(id));
})(limiteAttaquants);
retireBloqueursSeuls = (g => function (P, cb) {
  g(P, cb);
  sansCompagnie(P, 'bloqueAvec', () => [...cb.bloqueurs.keys()], id => {
    cb.bloqueurs.delete(id); cb.blocsSup.delete(id);
    for (const [a, l] of [...cb.bloquesPar]) { const r = l.filter(b => b !== id); if (r.length) cb.bloquesPar.set(a, r); else cb.bloquesPar.delete(a); }
  });
})(retireBloqueursSeuls);
