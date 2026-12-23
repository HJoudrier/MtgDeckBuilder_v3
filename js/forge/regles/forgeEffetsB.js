/* =====================================================================
   js/forge/regles/forgeEffetsB.js — Les effets de Forge : regarder la bibliothèque,
   dégâts et vie, retraits, jetons et marqueurs

   Suite de js/forge/regles/forgeEffetsA.js. Chaque effet lit ses paramètres dans la
   table, ses objets par `objetsForge()` (ce qu'il cible, sinon ce que
   `Defined$` désigne) et ses quantités par `forgeNombre()`, au moment de
   la résolution.
   ===================================================================== */

forgeEffet('Dig', ['DigNum', 'ChangeNum', 'ChangeValid', 'DestinationZone', 'DestinationZone2', 'LibraryPosition',
  'LibraryPosition2', 'DefinedPlayer', 'AnyNumber', 'Optional', 'RememberChanged', 'RevealOptional', 'WithCounters', 'Choser', 'ExileWithCounters'], function* (P, t, env) {
  /* La bibliothèque de chaque joueur désigné (`Defined$ Player` : de tous),
     ou ciblé. */
  const qui = t.DefinedPlayer ? [...new Set(forgeDefinis(P, t.DefinedPlayer, env).map(x => joueurDe(x)).filter(j => j != null))]
    : joueursForge(P, t, env);
  for (const j of qui) yield* fouilleForge(P, t, env, j);
}, (t, op) => { op.op = 'cherche'; op.n = 1; op.hostile = false; op.desc = {types: /Land/.test(t.ChangeValid || '') ? ['land'] : []}; },
{optionnel: true});

/* Fouiller le dessus d'une bibliothèque : en prendre, renvoyer le reste. */
function* fouilleForge(P, t, env, j) {
  const B = P.joueurs[j].bibliotheque, n = forgeNombre(P, t.DigNum || 1, env);
  const dessus = B.slice(-n).reverse();
  if (!dessus.length) return;
  const ok = dessus.filter(id => !t.ChangeValid || forgeValideObjet(P, obj(P, id), t.ChangeValid, env.src, env.ctrl, env));
  const k = t.ChangeNum === 'All' ? ok.length : forgeNombre(P, t.ChangeNum || 1, env);
  const libre = t.AnyNumber === 'True' || t.Optional === 'True';
  /* « An opponent chooses one of them » (`Choser$ Player.Opponent`, Karn, Scion of Urza). */
  const chooser = t.Choser ? joueurDe(forgeDefinis(P, t.Choser, env)[0]) : null;
  let pris = yield* choisitCartes(P, chooser != null ? chooser : env.ctrl, ok, k, msg('qv.prendre'), 'cartes', libre ? 0 : k);
  /* « With total mana value 4 or less » (Ao, Smelting Vat) : ce qui dépasse retourne avec le reste. */
  if (t.WithTotalCMC) pris = restreintValeurTotale(P, forgeNombre(P, t.WithTotalCMC, env), pris);
  const d1 = zoneForge(t.DestinationZone) || 'main', d2 = zoneForge(t.DestinationZone2) || 'bibliotheque';
  for (const id of pris) {
    const nid = yield* deplaceForge(P, obj(P, id), d1, env, {dessous: t.LibraryPosition === '-1', marqueurs: t.WithCounters || (d1 === 'exil' && t.ExileWithCounters) ? {[genreMarqueur(t.WithCounters || t.ExileWithCounters)]: 1} : null});
    if (nid != null && t.RememberChanged === 'True') retiensForge(env.ctx, nid);
    if (nid != null && t.Imprint === 'True') retiensEmpreinte(empreinteDe(P, env.ctx, env.src), nid);
  }
  for (const id of dessus.filter(x => !pris.includes(x))) {
    /* `DestZone2Optional$` : l'autre destination n'est qu'une permission (« otherwise, you may put it into your graveyard »). */
    if (t.DestZone2Optional === 'True' && d2 !== 'bibliotheque' && (yield question(P, env.ctrl, 'oui', ['non', 'oui'], {texte: msg(d2 === 'cimetiere' ? 'q.mettreCimetiere' : 'q.mettreAutreZone', {carte: obj(P, id).def.nom}), source: env.ctx.source})) !== 1) continue;
    if (d2 === 'bibliotheque') { if (t.LibraryPosition2 !== '0') { retireDe(B, id); B.unshift(id); } }
    else yield* deplaceForge(P, obj(P, id), d2, env, {marqueurs: t.ExileWithCounters ? {[genreMarqueur(t.ExileWithCounters)]: 1} : null});
  }
}

/* Regarder le dessus et en envoyer une part dessous (regard) ou au
   cimetière (surveillance). */
function* regardeForge(P, j, n, cimetiere) {
  const B = P.joueurs[j].bibliotheque, dessus = B.slice(-n).reverse();
  if (!dessus.length) return;
  const partent = yield* choisitCartes(P, j, dessus, dessus.length, cimetiere ? 'Surveiller' : 'Regard', 'scrute', 0);
  const deplaces = [];
  partent.forEach(id => { if (cimetiere) { const n = deplace(P, id, 'cimetiere'); if (n != null) deplaces.push(n); } else { retireDe(B, id); B.unshift(id); } });
  return deplaces;
}

forgeEffet('Scry', ['ScryNum'], function* (P, t, env) {
  for (const j of joueursForge(P, t, env)) { const n = forgeNombre(P, t.ScryNum || 1, env); yield* regardeForge(P, j, n, false); emet(P, {t: 'scry', joueur: j, n}); }
}, (t, op) => { op.op = 'scrute'; op.n = nombreIA(t.ScryNum || 1); op.hostile = false; });

forgeEffet('Surveil', ['Amount', 'RememberMoved'], function* (P, t, env) {
  for (const j of joueursForge(P, t, env)) {
    const n = forgeNombre(P, t.Amount || 1, env), deplaces = yield* regardeForge(P, j, n, true);
    /* « If you put a noncreature, nonland card into your graveyard this way » : ce qui est parti au cimetière. */
    if (t.RememberMoved === 'True') (deplaces || []).forEach(id => retiensForge(env.ctx, id));
    emet(P, {t: 'surveil', joueur: j, n});
  }
}, (t, op) => { op.op = 'scrute'; op.cimetiere = true; op.n = nombreIA(t.Amount || 1); op.hostile = false; });

/* La source des dégâts : `DamageSource$`, sinon la source de la capacité. */
function sourceDegats(P, t, env) {
  return (t.DamageSource ? forgeDefinis(P, t.DamageSource, env).find(x => x.j == null) : null) || env.src;
}

/* Ce qu'il faut pour tuer la cible : l'endurance moins les blessures déjà
   marquées, ou la loyauté. Un joueur n'a pas de seuil (règle 120.4a). */
function letalPour(P, c) {
  if (c.j != null || c.zone !== 'champ') return Infinity;
  if (estType(c, 'planeswalker') && !estCreature(c)) return Math.max(0, c.marq.loyaute || 0);
  return Math.max(0, enduranceLetale(P, c) - c.bless);
}

/* Infliger, et noter ce qui dépasse le létal : `ExcessSVar$ Excess` pose
   la somme dans la variable que lira `ConditionCheckSVar$ Excess`
   (« if excess damage was dealt this way »). */
function infligeAvecExces(P, t, env, src, c, n) {
  const letal = letalPour(P, c);
  /* `ExcessDamage$ TargetedController` : la créature ne reçoit que de quoi la tuer, le reste va à son contrôleur. */
  if (t.ExcessDamage === 'TargetedController' && c.j == null && c.zone === 'champ') {
    const part = Math.min(n, letal), exces = n - part, fait = part > 0 ? infligeDegats(P, src, c, part, false) : 0;
    if (exces > 0) infligeDegats(P, src, {j: c.ctrl}, exces, false);
    if (t.RememberRedirectedExcess === 'True') env.ctx.nombre = exces;
    if (t.ExcessSVar) { const v = varsDe(env.ctx); v[t.ExcessSVar] = (v[t.ExcessSVar] || 0) + exces; }
    return fait + exces;
  }
  const fait = infligeDegats(P, src, c, n, false);
  if (t.ExcessSVar) { const v = varsDe(env.ctx); v[t.ExcessSVar] = (v[t.ExcessSVar] || 0) + Math.max(0, fait - letal); }
  return fait;
}

forgeEffet('DealDamage', ['NumDmg', 'DamageSource', 'DividedAsYouChoose', 'ExcessSVar', 'ExcessDamage', 'ExcessSVarCondition'], function* (P, t, env) {
  const n = forgeNombre(P, t.NumDmg || 0, env), src = sourceDegats(P, t, env);
  if (t.ExcessSVar) varsDe(env.ctx)[t.ExcessSVar] = 0;
  const cibles = env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Targeted', env);
  if (t.DividedAsYouChoose && cibles.length > 1) {
    /* Au moins 1 à chaque cible (règle 601.2d), puis ce que son contrôleur
       décide ; faute de choix, de quoi tuer chaque créature dans l'ordre,
       le reste à la dernière. */
    const total = forgeNombre(P, t.DividedAsYouChoose, env);
    let reste = total - cibles.length;
    let parts = cibles.map(() => 1);
    cibles.forEach((c, i) => {
      if (i === cibles.length - 1 || reste <= 0 || c.j != null || c.zone !== 'champ') return;
      const plus = Math.min(reste, Math.max(0, car(P, c).endurance - c.bless - 1));
      parts[i] += plus; reste -= plus;
    });
    if (reste > 0) parts[parts.length - 1] += reste;
    if (total > cibles.length) {
      const nom = src && src.def ? src.def.nom : '';
      parts = yield* repartitDegats(P, env.ctrl, nom, total, cibles.map((c, i) => ({nom: nomCibleDegats(P, c), defaut: parts[i], min: 1})));
    }
    for (let i = 0; i < cibles.length; i++) infligeAvecExces(P, t, env, src, cibles[i], parts[i]);
    return;
  }
  for (const c of cibles) infligeAvecExces(P, t, env, src, c, n);
}, (t, op) => { op.op = 'degats'; op.n = nombreIA(t.NumDmg || 0); op.a = op.slot != null ? {cible: op.slot} : null; op.hostile = op.slot != null || /Opponent/.test(t.Defined || ''); op.soi = t.Defined === 'You'; });

forgeEffet('DamageAll', ['NumDmg', 'ValidCards', 'ValidPlayers', 'DamageSource'], function* (P, t, env) {
  const n = forgeNombre(P, t.NumDmg || 0, env), src = sourceDegats(P, t, env);
  const objets = t.ValidCards ? objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards, env.src, env.ctrl, env)) : [];
  const joueurs = t.ValidPlayers ? vivants(P).filter(J => forgeValideJoueur(P, J.i, t.ValidPlayers, env.ctrl, env)).map(J => ({j: J.i})) : [];
  for (const c of [...objets, ...joueurs]) infligeDegats(P, src, c, n, false);
}, (t, op) => { op.op = 'degats'; op.n = nombreIA(t.NumDmg || 0); op.a = t.ValidCards ? {chaque: descForge(t.ValidCards)} : null; op.hostile = false; });

forgeEffet('GainLife', ['LifeAmount'], function* (P, t, env) {
  const n = forgeNombre(P, t.LifeAmount || 0, env);
  joueursForge(P, t, env).forEach(j => gagneVie(P, j, n));
}, (t, op) => { op.op = 'gagneVie'; op.n = nombreIA(t.LifeAmount || 0); op.qui = quiIA(t, op); op.hostile = false; });

forgeEffet('LoseLife', ['LifeAmount'], function* (P, t, env) {
  const n = forgeNombre(P, t.LifeAmount || 0, env);
  joueursForge(P, t, env).forEach(j => { const k = vieReduite(P, j, n, false); if (k > 0) { P.joueurs[j].vie -= k; emet(P, {t: 'perteVie', joueur: j, n: k}); } });
}, (t, op) => { op.op = 'perdVie'; op.n = nombreIA(t.LifeAmount || 0); op.qui = quiIA(t, op); op.hostile = !(op.qui && op.qui.vous); });

/* Détruire : l'indestructible reste. */
function detruitForge(P, objets, sansRegeneration) {
  const ok = objets.filter(o => o.zone === 'champ' && !o.lki && !aMot(P, o, MOT.INDESTRUCTIBLE));
  if (ok.length) jn(P, 'jn.detruit', {cartes: ok.map(o => o.def.nom).join(', ')});
  ok.forEach(o => detruitObjet(P, o, sansRegeneration));
}

forgeEffet('Destroy', ['NoRegen'], function* (P, t, env) { detruitForge(P, objetsForge(P, t, env, 'Targeted'), t.NoRegen === 'True'); },
  (t, op) => { op.op = 'detruit'; op.a = op.slot != null ? {cible: op.slot} : {soi: 1}; op.hostile = op.slot != null; });

forgeEffet('DestroyAll', ['ValidCards', 'NoRegen'], function* (P, t, env) {
  detruitForge(P, objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards || 'Permanent', env.src, env.ctrl, env)), t.NoRegen === 'True');
}, (t, op) => { op.op = 'detruit'; op.a = {chaque: descForge(t.ValidCards || 'Permanent')}; op.hostile = false; });

forgeEffet('Sacrifice', ['SacValid', 'Amount', 'RememberSacrificed', 'Random'], function* (P, t, env) {
  const v = t.SacValid || 'Self';
  if (/^(Self|CARDNAME|Card\.Self)$/.test(v)) {
    const o = forgeDefinis(P, 'Self', env)[0];
    if (o && !o.lki && o.zone === 'champ' && o.ctrl === env.ctrl) { const lki = instantane(P, o); sacrifie(P, o.id); env.ctx.sacrifies = [lki]; if (t.RememberSacrificed === 'True') retiensForge(env.ctx, lki.id); }
    return;
  }
  const n = forgeNombre(P, t.Amount || 1, env);
  for (const j of joueursForge(P, t, env)) {
    const ids = champDe(P, j).filter(o => forgeValideObjet(P, o, v, env.src, env.ctrl, env)).map(o => o.id);
    /* Tyrant of Discord : « sacrifices a permanent at random » — le hasard, non le choix du joueur. */
    const choix = t.Random === 'True' ? melangeHasard(P.rng, ids.slice()).slice(0, n) : yield* choisitCartes(P, j, ids, n, msg('qv.sacrifier'), 'sacrifice');
    choix.forEach(id => {
      const lki = instantane(P, obj(P, id));
      sacrifie(P, id);
      (env.ctx.sacrifies = env.ctx.sacrifies || []).push(lki);
      if (t.RememberSacrificed === 'True') retiensForge(env.ctx, lki.id);
    });
  }
}, (t, op) => { op.op = 'sacrifie'; op.n = nombreIA(t.Amount || 1); op.qui = quiIA(t, op); op.hostile = !(op.qui && op.qui.vous); });

/* `Defined$` : ces objets-là seulement (« that creature's controller sacrifices it »). */
forgeEffet('SacrificeAll', ['ValidCards'], function* (P, t, env) {
  (t.Defined ? forgeDefinis(P, t.Defined, env).filter(o => o.j == null && !o.lki && o.zone === 'champ' && (!t.ValidCards || forgeValideObjet(P, o, t.ValidCards, env.src, env.ctrl, env)))
    : objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards || 'Permanent', env.src, env.ctrl, env))).forEach(o => sacrifie(P, o.id));
}, (t, op) => { op.op = 'detruit'; op.a = {chaque: descForge(t.ValidCards || 'Permanent')}; op.hostile = false; });

forgeEffet('Counter', ['Destination'], function* (P, t, env) {
  const dest = zoneForge(t.Destination) || 'cimetiere';
  for (const o of objetsForge(P, t, env, 'Targeted').filter(o => o.zone === 'pile' && !incontrecarrable(P, o))) {
    /* Le sort contrecarré change d'objet en quittant la pile : « if the mana
       spent was less than its mana value » le lit sur cet instantané. */
    P.lkis.set(o.id, {id: o.id, cid: o.cid, def: o.def, ctrl: o.ctrl, prop: o.prop, force: o.def.force, endurance: o.def.endurance, mots: o.def.mots,
      types: o.def.types, sousTypes: o.def.sousTypes, couleurs: o.def.couleurs, marq: {}, jeton: o.jeton, cmd: o.cmd, att: null, zone: 'pile', lki: true,
      caps: null, manaSort: o.manaSort, manaDe: o.manaDe, lance: o.lance, x: o.x || 0});
    retireDeLaPile(P, o.id);
    deplace(P, o.id, dest === 'bibliotheque' ? 'dessus' : dest);
    emet(P, {t: 'contre', joueur: o.ctrl, cause: env.ctrl, lki: P.lkis.get(o.id)});
    jn(P, 'jn.contrecarre', {carte: o.def.nom});
  }
}, (t, op) => { op.op = 'contre'; op.a = op.slot != null ? {cible: op.slot} : null; op.hostile = true; });

/* Créer des jetons, d'après leurs scripts (`TokenScript$ b_2_2_zombie`). */
function* creeJetonsForge(P, defs, n0, qui, engage, env, retenir) {
  for (const j of qui) for (const def of defs) for (let k = 0, n = quantiteRemplacee(P, 'CreateToken', n0, {def, j}); k < n; k++) {
    if (P.champ.length >= PLAFOND_CHAMP) { P.fin = P.fin || {nulle: true, raison: 'plafond'}; return; }
    const o = creeObjet(P, nouvelleCarte(P, def, j, false, true), j, 'champ');
    o.engage = !!engage;
    if (def.loyaute != null) o.marq.loyaute = def.loyaute;
    P.champ.push(o.id);
    P.ver++;
    if (!(yield* entreeJeton(P, o))) continue;
    emet(P, {t: 'entre', id: o.id, ctrl: o.ctrl, jeton: true});
    noteEntree(P, null, 'champ', o);
    if (retenir) retiensForge(env.ctx, o.id);
  }
  if (defs.length && n0) jn(P, 'jn.jetons', {n: n0 * qui.length, nom: defs.map(d => d.nom).join(", ")});
}

forgeEffet('Token', ['TokenScript', 'TokenAmount', 'TokenOwner', 'TokenTapped', 'RememberTokens', 'AttachedTo'], function* (P, t, env) {
  const defs = String(t.TokenScript || '').split(',').map(s => (env.op.jetons || {})[s.trim()]).filter(Boolean);
  const qui = t.TokenOwner ? forgeDefinis(P, t.TokenOwner, env).map(x => joueurDe(x)).filter(j => j != null && !P.joueurs[j].elimine) : [env.ctrl];
  const avant = P.champ.length;
  yield* creeJetonsForge(P, defs, forgeNombre(P, t.TokenAmount || 1, env), qui, t.TokenTapped === 'True', env, t.RememberTokens === 'True');
  /* Un jeton qui naît attaché (un équipement, une aura) à ce qu'on désigne. */
  const hote = t.AttachedTo ? forgeDefinis(P, t.AttachedTo, env).find(x => x && x.j == null && x.zone === 'champ') : null;
  if (hote) P.champ.slice(avant).forEach(id => { obj(P, id).att = hote.id; P.ver++; });
}, (t, op) => {
  op.op = 'jetons'; op.n = nombreIA(t.TokenAmount || 1); op.hostile = false;
  op._def = Object.values(op.jetons || {})[0] || {types: ['creature'], force: 1, endurance: 1, mots: 0, capacites: [], statiques: [], mv: 0};
});

/* Des marqueurs sur des permanents, ou — énergie, poison — sur des joueurs. */
forgeEffet('PutCounter', ['CounterType', 'CounterNum', 'ETB'], function* (P, t, env) {
  const g = genreMarqueur(t.CounterType), n = forgeNombre(P, t.CounterNum || 1, env);
  const l = env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env);
  l.forEach(x => {
    if (x.j != null) {
      const J = P.joueurs[x.j], m = quantiteRemplacee(P, 'AddCounter', n, {genre: g, o: null, j: x.j, src: env.src});
      if (g === 'energy') J.energie = (J.energie || 0) + m; else if (g === 'poison') J.poison += m;
      else (J.marqueurs = J.marqueurs || {})[g] = ((J.marqueurs || {})[g] || 0) + m;
      if (m > 0) emet(P, {t: 'marqueurJoueur', joueur: x.j, genre: g, n: m, source: env.src ? env.src.id : null});
      return;
    }
    if (x.zone === 'champ' && !x.lki) poseMarqueurs(P, x, g, n, env.src);
  });
}, (t, op) => { op.op = 'marqueurs'; op.genre = genreMarqueur(t.CounterType); op.n = nombreIA(t.CounterNum || 1); op.a = op.slot != null ? {cible: op.slot} : {soi: 1}; op.hostile = op.genre === '-1/-1'; });

forgeEffet('PutCounterAll', ['CounterType', 'CounterNum', 'ValidCards'], function* (P, t, env) {
  const g = genreMarqueur(t.CounterType), n = forgeNombre(P, t.CounterNum || 1, env);
  objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards || 'Permanent', env.src, env.ctrl, env)).forEach(o => poseMarqueurs(P, o, g, n, env.src));
}, (t, op) => { op.op = 'marqueurs'; op.genre = genreMarqueur(t.CounterType); op.n = nombreIA(t.CounterNum || 1); op.hostile = false; });

forgeEffet('RemoveCounter', ['CounterType', 'CounterNum'], function* (P, t, env) {
  const g = genreMarqueur(t.CounterType);
  objetsForge(P, t, env).filter(o => o.zone === 'champ' && !o.lki).forEach(o => {
    const n = t.CounterNum === 'All' ? (o.marq[g] || 0) : forgeNombre(P, t.CounterNum || 1, env);
    const avant = o.marq[g] || 0;
    o.marq[g] = Math.max(0, avant - n); P.ver++;
    if (avant > o.marq[g]) emet(P, {t: 'marqueurRetire', id: o.id, genre: g, n: avant - o.marq[g]});
  });
}, (t, op) => { op.op = 'forge'; op.hostile = op.slot != null; });

forgeEffet('Proliferate', ['Amount'], function* (P, t, env) {
  for (let k = forgeNombre(P, t.Amount || 1, env); k > 0; k--) yield* OPS.prolifere(P, {}, env.ctx);
},
  (t, op) => { op.op = 'prolifere'; op.hostile = false; });
