/* =====================================================================
   js/forge/regles/forgeEffetsA.js — Exécuter une capacité de Forge : le registre, et les
   effets de zones et de cartes

   Une capacité de Forge entre dans le moteur comme une opération `forge`
   par table de sa chaîne (js/forge/forgeDefinition.js) : le lancement, les
   cibles, la pile, l'IA la traitent comme les autres. `executeForge()`
   (js/forge/forgeExecute.js) en est la porte : conditions, « you may », « unless …
   pays », objets retenus, puis l'effet du registre `FORGE_API`.

   Chaque effet s'inscrit avec les paramètres qu'il lit vraiment : une
   table qui en porte un autre n'est pas jouée (js/forge/forgeCouverture.js).
   Les objets retenus (`Remembered`) appartiennent à la carte, comme dans
   Forge : « exile target creature » puis, plus tard, « return the exiled
   card » parlent de la même liste.
   ===================================================================== */

const FORGE_API = {};

/* Inscrire un effet : son générateur, les paramètres qu'il comprend, et
   ce que l'IA doit en penser (`ia(t, op)` pose `op.op`, `op.hostile`…). */
/* Les paramètres communs (js/forge/forgeCouverture.js), que la porte
   ci-dessous et la construction (js/forge/forgeDefinition.js) lisent tous. */
forgeSait('param', ...FORGE_COMMUNS);

function forgeEffet(api, params, gen, ia, opts = {}) {
  FORGE_API[api] = {gen, ia, ...opts};
  forgeSait('api', api);
  forgeSait('param', ...params.map(p => api + '.' + p));
}

/* Un seuil de Forge : `GE1`, `EQ0`, `LTX`. */
function seuilForge(P, v, cmp, env) {
  const m = /^(GE|LE|GT|LT|EQ|NE)(.+)$/.exec(String(cmp || 'GE1'));
  return m ? compareForge(v, m[1], forgeNombre(P, m[2], env)) : false;
}

const FORGE_CONDITIONS = {
  Threshold: (P, env) => P.joueurs[env.ctrl].cimetiere.length >= 7,
  Hellbent: (P, env) => !P.joueurs[env.ctrl].main.length,
  Metalcraft: (P, env) => champDe(P, env.ctrl).filter(o => estType(o, 'artifact')).length >= 3,
  PlayerTurn: (P, env) => P.actif === env.ctrl,
  NotPlayerTurn: (P, env) => P.actif !== env.ctrl,
  Delirium: (P, env) => new Set([].concat(...P.joueurs[env.ctrl].cimetiere.map(id => obj(P, id).def.types))).size >= 4,
  Kicked: (P, env) => !!(env.ctx.kicked || (env.src && env.src.kicked))
};

/* Les conditions d'une table : `Condition*`, `CheckSVar`, `IsPresent`,
   `PlayerTurn`. Une condition inconnue est fausse. */
function conditionForge(P, t, env) {
  if (t.Condition && !(FORGE_CONDITIONS[t.Condition] && FORGE_CONDITIONS[t.Condition](P, env))) return false;
  if (t.ConditionPlayerTurn && (P.actif === env.ctrl) !== (t.ConditionPlayerTurn === 'True')) return false;
  if (t.PlayerTurn === 'True' && P.actif !== env.ctrl) return false;
  /* « STATION N+ » : la statique n'agit qu'avec N marqueurs charge ou plus sur sa source (js/forge/motsCles/forgePaliers.js). */
  if (t.Station && !(env.src && (env.src.marq || {}).charge >= +t.Station)) return false;
  if (t.ConditionCheckSVar && !seuilForge(P, forgeNombre(P, t.ConditionCheckSVar, env), t.ConditionSVarCompare, env)) return false;
  if (t.CheckSVar && !seuilForge(P, forgeNombre(P, t.CheckSVar, env), t.SVarCompare, env)) return false;
  if (t.ConditionDefined || t.ConditionPresent) {
    const zone = ZONES_FORGE[t.ConditionZone] || 'champ';
    const base = t.ConditionDefined ? forgeDefinis(P, t.ConditionDefined, env).filter(x => x.j == null) : objetsZone(P, zone);
    const n = t.ConditionPresent ? base.filter(o => forgeValideObjet(P, o, t.ConditionPresent, env.src, env.ctrl, env)).length : base.length;
    if (!seuilForge(P, n, t.ConditionCompare, env)) return false;
  }
  /* Une présence, et une seconde (`IsPresent2$` : Gisela et Bruna, toutes deux là). */
  for (const sfx of ['', '2']) {
    if (!t['IsPresent' + sfx]) continue;
    /* Compté sur des objets désignés (`PresentDefined$`), ou chez un joueur (`PresentPlayer$`). */
    const zone = ZONES_FORGE[t['PresentZone' + sfx]] || 'champ', qui = t['PresentPlayer' + sfx] ? forgeDefinis(P, t['PresentPlayer' + sfx], env).map(x => joueurDe(x)) : null;
    const n = (t['PresentDefined' + sfx] ? forgeDefinis(P, t['PresentDefined' + sfx], env).filter(x => x && x.j == null) : objetsZone(P, zone))
      .filter(o => (!qui || qui.includes(zone === 'champ' ? o.ctrl : o.prop)) && forgeValideObjet(P, o, t['IsPresent' + sfx], env.src, env.ctrl, env)).length;
    if (!seuilForge(P, n, t['PresentCompare' + sfx], env)) return false;
  }
  return true;
}

/* Une zone de destination de Forge, dans le vocabulaire du moteur. */
function zoneForge(z) {
  const r = ZONES_FORGE[String(z || '').split(',')[0].trim()] || null;
  /* Ni la pile ni la zone de commandement : on n'y met rien qu'en lançant
     un sort ou en jouant un commandant. */
  return r === 'pile' || r === 'commandement' ? null : r;
}

/* Déplacer un objet où Forge le dit. Rend le nouvel identifiant. */
function* deplaceForge(P, o, dest, env, opts = {}) {
  if (!o || o.lki || o.j != null) return null;
  /* Désignée deux fois, sous son ancien identifiant et sous le nouveau (Conqueror's Galleon), une carte ne se déplace qu'une fois. */
  if (!obj(P, o.id)) return null;
  if (o.zone === 'pile') retireDeLaPile(P, o.id);
  if (dest === 'champ') {
    /* Face cachée, un rituel ou un éphémère tient au champ (Magar of the Magic Strings). */
    if (!opts.faceCachee && !o.def.types.some(x => TYPES_PERMANENTS.includes(x))) return null;
    const ctrl = opts.ctrl != null ? opts.ctrl : o.prop;
    const face = P.entreTransforme ? faceArriere(P, o) : null;
    return yield* metEnJeu(P, o.id, ctrl, {engage: !!opts.engage, marqueurs: opts.marqueurs, faceCachee: !!opts.faceCachee, ...(face ? {face} : {})});
  }
  if (dest === 'bibliotheque') return deplace(P, o.id, opts.dessous ? 'dessous' : 'dessus');
  const n = deplace(P, o.id, dest);
  /* Des marqueurs sur ce qui arrive ailleurs que sur le champ (une carte exilée avec un marqueur d'argent, Karn). */
  if (opts.marqueurs && n != null && obj(P, n)) Object.entries(opts.marqueurs).forEach(([g, k]) => { obj(P, n).marq[g] = (obj(P, n).marq[g] || 0) + k; });
  return n;
}

/* Les objets d'une zone d'origine (`Battlefield,Graveyard`, `Any`). */
function dansOrigine(o, origine) {
  if (!origine || origine === 'Any' || origine === 'All') return true;
  return origine.split(',').some(z => ZONES_FORGE[z.trim()] === o.zone);
}

forgeEffet('ChangeZone', ['Origin', 'Destination', 'ChangeType', 'ChangeNum', 'Shuffle', 'Tapped', 'LibraryPosition',
  'GainControl', 'RememberChanged', 'DefinedPlayer', 'Chooser', 'ShuffleNonMandatory', 'NoLooking', 'Reorder', 'Duration',
  'WithCountersType', 'WithCountersAmount', 'OriginAlternative', 'FaceDown', 'ShareLandType', 'NumCards', 'Exactly'], function* (P, t, env) {
  const dest = zoneForge(t.Destination), ctx = env.ctx;
  if (!dest) return;
  /* « Exile … until ~ leaves the battlefield » : si l'hôte est déjà parti,
     rien n'est exilé (règle 610.3c). */
  const jusqua = t.Duration === 'UntilHostLeavesPlay';
  if (jusqua && (!env.src || env.src.lki || env.src.zone !== 'champ')) return;
  const opts = {engage: t.Tapped === 'True', ctrl: t.GainControl === 'True' ? env.ctrl : null, dessous: t.LibraryPosition === '-1',
    marqueurs: t.WithCountersType ? {[genreMarqueur(t.WithCountersType)]: forgeNombre(P, t.WithCountersAmount || 1, env)} : null,
    faceCachee: t.FaceDown === 'True'};
  const cache = /Library|Hand/.test(t.Origin || '') && env.op.slot == null && !t.Defined;
  let objets;
  if (cache || ((t.ChangeType || t.AtRandom === 'True') && env.op.slot == null && !t.Defined)) {
    const j = t.DefinedPlayer ? forgeDefinis(P, t.DefinedPlayer, env).map(x => joueurDe(x))[0] : env.ctrl;
    if (j == null) return;
    tientCommun(P, j);
    const zones = String((t.Origin || 'Library') + (t.OriginAlternative ? ',' + t.OriginAlternative : '')).split(',').map(z => ZONES_FORGE[z.trim()]).filter(Boolean);
    /* « A creature card from a graveyard », « a card exiled with ~ » : sans joueur nommé, ces zones publiques se fouillent chez tout le monde ;
       quand la carte dit « your », c'est le filtre qui le porte (`YouOwn`). */
    const partout = !t.DefinedPlayer && !!t.ChangeType && zones.length > 0 && zones.every(z => z === 'cimetiere' || z === 'exil');
    const ids = [].concat(...zones.map(z => z === 'champ' ? P.champ.filter(id => obj(P, id).ctrl === j) : partout ? [].concat(...porteurs(P, z).map(J => J[z])) : P.joueurs[j][z].slice()))
      .filter(id => !t.ChangeType || chaqueFiltres(t.ChangeType) ? true : forgeValideObjet(P, obj(P, id), t.ChangeType, env.src, env.ctrl, env));
    const n = t.ChangeNum === 'All' ? ids.length : forgeNombre(P, t.ChangeNum || t.NumCards || 1, env);
    /* `Chooser$ Opponent` (Elemental Teachings : « an opponent chooses two of those cards ») : c'est un adversaire qui désigne les cartes,
       celui que le lanceur nomme s'ils sont plusieurs — js/forge/regles/forgeChoisisseur.js. */
    const choisit = /^(Player\.)?Opponent$/.test(t.Chooser || '');
    const qui = choisit ? yield* adversaireChoisisseur(P, env.ctrl, env.src) : t.Chooser ? env.ctrl : j;
    const texte = choisit ? msg('qv.choisirPourAdversaire') : msg(zones.includes('bibliotheque') ? 'qv.chercher' : dest === 'champ' ? 'qv.mettreEnJeu' : 'qv.choisirCarte');
    let pris;
    /* « A card at random » (Make a Wish) : personne ne choisit. */
    /* « Up to two basic land cards that share a land type » (Myriad Landscape) :
       la première se choisit librement, la seconde parmi celles de son type. */
    if (t.AtRandom === 'True') pris = melangeHasard(P.rng, ids.slice()).slice(0, n);
    else if (t.ShareLandType === 'True' && n > 1) {
      pris = yield* choisitCartes(P, qui, ids, 1, texte, 'cartes', 0);
      if (pris.length) {
        const type = id => (obj(P, id).def.sousTypes || []).find(x => TERRAINS_DE_BASE.includes(x));
        pris = pris.concat(yield* choisitCartes(P, qui, ids.filter(id => id !== pris[0] && type(id) === type(pris[0])), n - 1, texte, 'cartes', 0));
      }
    } else if (t.DifferentNames === 'True' && n > 1) {
      /* « Up to four land cards with different names » (Elemental Teachings) : une carte à la fois, parmi celles dont le nom n'est pas déjà pris. */
      pris = [];
      while (pris.length < n) {
        const noms = pris.map(id => obj(P, id).def.nom);
        const reste = ids.filter(id => !pris.includes(id) && !noms.includes(obj(P, id).def.nom));
        const un = yield* choisitCartes(P, qui, reste, 1, texte, 'cartes', t.Mandatory === 'True' || t.Exactly === 'True' ? 1 : 0);
        if (!un.length) break;
        pris.push(un[0]);
      }
    } else if (chaqueFiltres(t.ChangeType)) pris = yield* choisitChacun(P, qui, ids, chaqueFiltres(t.ChangeType), env);
    else pris = yield* choisitCartes(P, qui, ids, n, texte, 'cartes', t.Mandatory === 'True' || t.Exactly === 'True' ? n : 0);
    objets = pris.map(id => obj(P, id));
    if (zones.includes('bibliotheque') && t.Shuffle !== 'False' && t.NoShuffle !== 'True') ctx._melange = j;
  } else objets = objetsForge(P, t, env).filter(o => dansOrigine(o, t.Origin));
  const poses = [];
  for (const o of objets) {
    const n = yield* deplaceForge(P, o, dest, env, opts);
    if (n != null) poses.push(n);
    if (n != null && (t.RememberChanged === 'True' || t.RememberLKI === 'True')) retiensForge(ctx, n);
    if (n != null && t.Imprint === 'True') retiensEmpreinte(empreinteDe(P, ctx, env.src), n);
    if (t.ForgetChanged === 'True') { const i = ctx.memo.indexOf(o.id); if (i >= 0) ctx.memo.splice(i, 1); }
    if (n != null && dest === 'exil' && env.src && P.cartes[env.src.cid]) (P.cartes[env.src.cid].exilees = P.cartes[env.src.cid].exilees || []).push(n);
    if (n != null && jusqua && dest === 'exil') durees(P).retours.push({hote: env.src.id, ids: [n]});
  }
  if (ctx._melange != null) {
    const B = P.joueurs[ctx._melange].bibliotheque;
    melangeHasard(P.rng, B);
    ctx._melange = null;
    /* « Search, then shuffle and put that card on top » (Worldly Tutor, Vampiric Tutor) : la carte se pose après le
       mélange. Posée avant, elle s'y perdait. `LibraryPosition$ 2` : la troisième en partant du dessus (Long-Term Plans). */
    if (dest === 'bibliotheque') for (const id of poses) {
      retireDe(B, id);
      B.splice(t.LibraryPosition === '-1' ? 0 : Math.max(0, B.length - (+t.LibraryPosition || 0)), 0, id);
    }
  }
}, (t, op) => {
  const o = String(t.Origin || ''), d = t.Destination;
  if (/Library|Hand/.test(o) && op.slot == null && !t.Defined) {
    op.op = 'cherche'; op.hostile = false; op.n = 1; op.desc = {types: /Land/.test(t.ChangeType || '') ? ['land'] : []};
  } else if (/Battlefield/.test(o) || (!o && op.slot != null)) {
    op.op = d === 'Exile' ? 'exile' : d === 'Graveyard' ? 'detruit' : 'place';
    op.vers = d === 'Hand' ? 'main' : d === 'Library' ? 'dessus' : null;
    op.a = op.slot != null ? {cible: op.slot} : {soi: 1};
    op.hostile = d !== 'Battlefield';
  } else { op.op = 'place'; op.vers = d === 'Battlefield' ? 'champ' : 'main'; op.hostile = false; }
}, {optionnel: false, prepare: t => !t.Duration || t.Duration === 'UntilHostLeavesPlay'});

forgeEffet('ChangeZoneAll', ['Origin', 'Destination', 'ChangeType', 'Shuffle', 'LibraryPosition', 'RememberChanged', 'ForgetChanged'], function* (P, t, env) {
  const dest = zoneForge(t.Destination);
  if (!dest) return;
  const zones = String(t.Origin || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]).filter(Boolean);
  let objets = [].concat(...zones.map(z => objetsZone(P, z))).filter(o => forgeValideObjet(P, o, t.ChangeType || 'Card', env.src, env.ctrl, env));
  /* « Target opponent's library » : les cartes du joueur visé, pas de toutes les bibliothèques. */
  const visés = env.op.slot != null ? ciblesForge(P, env, false).filter(x => x && x.j != null).map(x => x.j) : [];
  if (visés.length) objets = objets.filter(o => visés.includes(o.prop));
  /* « In a random order » : le dessous de la bibliothèque se remplit dans un ordre tiré. */
  if (t.RandomOrder === 'True') melangeHasard(P.rng, objets);
  for (const o of objets) {
    const n = yield* deplaceForge(P, o, dest, env, {dessous: t.LibraryPosition === '-1'});
    if (n != null && t.RememberChanged === 'True') retiensForge(env.ctx, n);
    /* « The cards exiled with ~ » (Day of the Dragons, Realm Razer) : l'exil en bloc se note comme l'exil d'une seule carte. */
    if (n != null && dest === 'exil' && env.src && P.cartes[env.src.cid]) (P.cartes[env.src.cid].exilees = P.cartes[env.src.cid].exilees || []).push(n);
    /* Ce qui vient de bouger n'est plus retenu : la suite ne vise que le reste. */
    if (t.ForgetChanged === 'True') { const i = env.ctx.memo.indexOf(o.id); if (i >= 0) env.ctx.memo.splice(i, 1); }
  }
  if (dest === 'bibliotheque' && t.Shuffle === 'True') P.joueurs.forEach(J => melangeHasard(P.rng, J.bibliotheque));
}, (t, op) => { op.op = /Battlefield/.test(t.Origin || 'Battlefield') ? 'exile' : 'forge'; op.a = {chaque: descForge(t.ChangeType || 'Card')}; op.hostile = false; });

forgeEffet('Draw', ['NumCards', 'RememberDrawn'], function* (P, t, env) {
  const n = forgeNombre(P, t.NumCards || 1, env);
  for (const j of joueursForge(P, t, env)) {
    const avant = P.joueurs[j].main.slice();
    yield* pioche(P, j, n);
    if (t.RememberDrawn === 'True' || t.RememberDrawn === 'AllReplaced') P.joueurs[j].main.filter(id => !avant.includes(id)).forEach(id => retiensForge(env.ctx, id));
  }
}, (t, op) => { op.op = 'pioche'; op.n = nombreIA(t.NumCards || 1); op.qui = quiIA(t, op); op.hostile = false; });

forgeEffet('Discard', ['NumCards', 'Mode', 'DiscardValid', 'RememberDiscarded'], function* (P, t, env) {
  const n = forgeNombre(P, t.NumCards || 1, env);
  for (const j of joueursForge(P, t, env)) {
    const main = P.joueurs[j].main.filter(id => !t.DiscardValid || forgeValideObjet(P, obj(P, id), t.DiscardValid, env.src, env.ctrl, env));
    let ids;
    if (t.Mode === 'Hand') ids = main;
    else if (t.Mode === 'Random') ids = melangeHasard(P.rng, main.slice()).slice(0, n);
    else if (t.Mode === 'RevealYouChoose') ids = yield* choisitCartes(P, env.ctrl, main, n, msg('qv.faireDefausser'), 'defausse');
    else if (!t.Mode || t.Mode === 'TgtChoose') ids = yield* choisitCartes(P, j, main, n, msg('qv.defausser'), 'defausse');
    else return;
    ids.forEach(id => { const nid = defausseCarte(P, id, j); if (t.RememberDiscarded === 'True') retiensForge(env.ctx, nid); });
  }
}, (t, op) => { op.op = 'defausse'; op.n = nombreIA(t.NumCards || 1); op.qui = quiIA(t, op); op.hostile = !(op.qui && op.qui.vous); });

forgeEffet('Mill', ['NumCards', 'Destination', 'RememberMilled'], function* (P, t, env) {
  const n = forgeNombre(P, t.NumCards || 1, env), dest = zoneForge(t.Destination) || 'cimetiere';
  for (const j of joueursForge(P, t, env)) {
    const B = P.joueurs[j].bibliotheque;
    for (let k = 0; k < n && B.length; k++) { const nid = deplace(P, B[B.length - 1], dest, {meule: true}); if (t.RememberMilled === 'True') retiensForge(env.ctx, nid); }
  }
}, (t, op) => { op.op = 'meule'; op.n = nombreIA(t.NumCards || 1); op.qui = quiIA(t, op); op.hostile = !(op.qui && op.qui.vous); });

/* Le nombre qu'une table annonce, pour l'IA : un entier, ou X. */
function nombreIA(v) { return /^\d+$/.test(String(v)) ? +v : 'X'; }

/* À qui une table profite ou nuit, pour l'IA. */
function quiIA(t, op) {
  if (op.slot != null) return {cible: op.slot};
  if (!t.Defined || t.Defined === 'You') return {vous: 1};
  if (/Opponent|Player\.Other/.test(t.Defined)) return {chaque: {genre: 'joueur', joueur: 'adv'}};
  return {chaque: {genre: 'joueur'}};
}
