/* =====================================================================
   js/forgeCopies.js — Les copies de Forge : un jeton copie d'un
   permanent, un objet qui entre comme copie, la copie d'un sort

   Les valeurs copiables d'un objet sont sa définition du moment (la face
   qu'il joue), plus ce que l'effet de copie ajoute (types, mots-clés) —
   règle 707.2. Une copie de sort n'est pas une carte : un élément de pile
   qui se résout comme le sort et disparaît.
   ===================================================================== */

/* La définition d'une copie, avec ce que l'effet ajoute : des types (et
   « Legendary »), des mots-clés, une force, un nom (`NewName$`), une couleur
   (`SetColor$`), des types de créature qui remplacent les siens
   (`SetCreatureTypes$`), et la capacité qui copie (`GainThisAbility$`,
   passée par l'appelant). */
function defCopie(def, t, capaciteCopie) {
  if (!t.AddTypes && !t.AddKeywords && !t.SetPower && !t.SetToughness && !t.PumpKeywords && !t.NewName && !t.SetColor && !t.SetCreatureTypes && !capaciteCopie) return def;
  const mots = String(t.AddTypes || '').split(/\s*[,&]\s*/).filter(Boolean), legendaire = mots.includes('Legendary');
  const ty = typesForge(mots.filter(m => m !== 'Legendary').join(','));
  const d = {...def, types: [...new Set([...def.types, ...ty.types])], sousTypes: [...new Set([...def.sousTypes, ...ty.sousTypes])],
    mots: def.mots | motsForge(t.AddKeywords) | motsForge(t.PumpKeywords)};
  if (legendaire) d.supers = [...new Set([...(def.supers || []), 'legendary'])];
  if (t.SetPower) d.force = +t.SetPower;
  if (t.SetToughness) d.endurance = +t.SetToughness;
  if (t.NewName) d.nom = t.NewName;
  if (t.SetColor) { const c = couleursMots(t.SetColor); if (c.length || /^Colorless$/.test(t.SetColor)) d.couleurs = c; }
  if (t.SetCreatureTypes) d.sousTypes = [...new Set([...def.sousTypes.filter(x => SOUSTYPES_NON_CREATURE.has(x)), ...typesForge(t.SetCreatureTypes).sousTypes])];
  if (capaciteCopie && !d.capacites.includes(capaciteCopie)) d.capacites = [...d.capacites, capaciteCopie];
  delete d._eph; delete d._ecoute; delete d._faceCachee;
  return d;
}

/* Ce qu'on copie : la cible, sinon ce qu'on choisit parmi `Choices`. */
function* aCopier(P, t, env) {
  if (env.op.slot != null || t.Defined) return objetsForge(P, t, env, 'Targeted');
  if (!t.Choices) return [];
  const ids = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  return (yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.copier'), 'cartes', 1)).map(id => obj(P, id));
}

forgeEffet('CopyPermanent', ['NumCopies', 'AddTypes', 'AddKeywords', 'PumpKeywords', 'SetPower', 'SetToughness', 'SetColor', 'SetCreatureTypes', 'AtEOT', 'AtEOTTrig', 'Choices',
  'Populate', 'Controller', 'RememberCopied', 'TokenTapped', 'TokenAttacking', 'AtEOTCondition', 'WithCountersType', 'WithCountersAmount'], function* (P, t, env) {
  const modeles = (yield* aCopier(P, t.Populate === 'True' && !t.Choices ? {...t, Choices: 'Creature.token+YouCtrl'} : t, env))
    .filter(o => o && o.j == null);
  const j = t.Controller ? forgeDefinis(P, t.Controller, env).map(x => joueurDe(x))[0] : env.ctrl;
  if (j == null) return;
  const n = forgeNombre(P, t.NumCopies || 1, env);
  /* Une force écrite en SVar (« half that creature's power ») se calcule ici. */
  const tc = {...t, SetPower: t.SetPower && String(forgeNombre(P, t.SetPower, env)), SetToughness: t.SetToughness && String(forgeNombre(P, t.SetToughness, env))};
  for (const m of modeles) {
    const def = defCopie(m.def, tc);
    for (let k = 0; k < n; k++) {
      if (P.champ.length >= PLAFOND_CHAMP) { P.fin = P.fin || {nulle: true, raison: 'plafond'}; return; }
      const o = creeObjet(P, nouvelleCarte(P, def, j, false, true), j, 'champ');
      /* `AtEOTTrig$` : le jeton porte lui-même « at the beginning of the end step,
         sacrifice this token » — même départ, à la même étape. */
      const fin = t.AtEOT || t.AtEOTTrig;
      if (fin) { o.finEtape = fin === 'Exile' ? 'exil' : 'sacrifice'; o.finEtapeSi = conditionFinEtape(P, t, env); }
      if (t.TokenTapped === 'True') o.engage = true;
      P.champ.push(o.id);
      P.ver++;
      /* « Except it enters with an additional +1/+1 counter » (Littjara Mirrorlake). */
      if (t.WithCountersType && genreMarqueur(t.WithCountersType)) poseMarqueurs(P, o, genreMarqueur(t.WithCountersType), forgeNombre(P, t.WithCountersAmount || 1, env), o);
      if (!(yield* entreeJeton(P, o))) continue;
      emet(P, {t: 'entre', id: o.id, ctrl: o.ctrl, jeton: true});
      noteEntree(P, null, 'champ', o);
      if (t.RememberCopied === 'True' || t.RememberTokens === 'True') retiensForge(env.ctx, o.id);
      /* « Tapped and attacking » : dans le combat en cours, sans être déclaré. */
      if (t.TokenAttacking === 'True') entreAttaquant(P, o, env);
      /* Echoing Assault : le jeton attaque le même défenseur que la créature copiée. */
      else if (t.TokenAttacking === 'TriggeredAttackedTarget') entreAttaquant(P, o, {...env, src: m});
    }
    jn(P, 'jn.copies', {n, carte: m.def.nom});
  }
}, (t, op) => { op.op = 'jetons'; op.n = 1; op.hostile = false; op._def = {types: ['creature'], force: 2, endurance: 2, mots: 0, capacites: [], statiques: [], mv: 2}; },
{prepare: t => (!t.AtEOT || t.AtEOT === 'Sacrifice' || t.AtEOT === 'Exile') && (!t.AtEOTTrig || t.AtEOTTrig === 'Sacrifice' || t.AtEOTTrig === 'Exile')});

/* Devenir la copie d'un objet (« Clone ») : l'objet désigné — souvent
   la carte qui entre — prend la définition copiée. */
forgeEffet('Clone', ['Choices', 'AddTypes', 'AddKeywords', 'SetPower', 'SetToughness', 'NewName', 'GainThisAbility', 'SetColor', 'SetCreatureTypes'], function* (P, t, env) {
  const m = (yield* aCopier(P, {...t, Defined: undefined}, env))[0];
  const cible = forgeDefinis(P, t.Defined || 'Self', env).find(x => x && x.j == null && !x.lki && x.zone === 'champ');
  if (!m || !cible || m.id === cible.id) return;
  /* « Except it has this ability » : la capacité qui vient de s'activer, gardée par la copie. */
  const moi = t.GainThisAbility === 'True' ? cible.def.capacites.find(k => k.effet && k.effet.ops.includes(env.op)) : null;
  cible.def = defCopie(m.def, t, moi);
  cible.copie = true;
  P.ver++;
  jn(P, 'jn.devientCopie', {carte: P.cartes[cible.cid].def.nom, modele: m.def.nom});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* Copier un sort sur la pile : un élément qui se résout comme lui, avec de
   nouvelles cibles si l'on veut, et qui ne laisse aucune carte. */
forgeEffet('CopySpellAbility', ['MayChooseTarget', 'Controller'], function* (P, t, env) {
  const j = t.Controller ? forgeDefinis(P, t.Controller, env).map(x => joueurDe(x))[0] : env.ctrl;
  if (j == null) return;
  for (const o of objetsForge(P, t, env, 'Targeted').filter(o => o.zone === 'pile')) {
    const it = P.pile.find(x => x.id === o.id);
    if (it) yield* copieSort(P, j, o, it, t.MayChooseTarget === 'True');
  }
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* Une copie d'un sort de la pile, avec de nouvelles cibles si l'on veut :
   la copie de Twincast, celles de la tempête. */
function* copieSort(P, j, o, it, nouvelles) {
  if (!o || !it.def.sort || it.def.types.some(x => TYPES_PERMANENTS.includes(x))) return;
  let effets = it.effets.map(ef => ({...ef, cibles: ef.cibles.map(c => c.slice())}));
  if (nouvelles) {
    const nouv = yield* prepareEffets(P, j, o, it.def.sort, it.def.couleurs);
    if (nouv) effets = nouv;
  }
  P.pile.push({id: P.prochainId++, capacite: true, copie: true, source: o.id, lki: instantane(P, o), ctrl: j, effets, x: it.x,
    nom: it.def.nom + ' (copie)', kicked: it.kicked});
  jn(P, 'jn.copie', {jo: P.joueurs[j].nom, carte: it.def.nom});
}

/* Les jetons copiés « jusqu'à la fin du tour » partent à l'étape de fin. */
function copiesFin(P) {
  P.champ.filter(id => obj(P, id).finEtape).forEach(id => {
    const o = obj(P, id);
    /* Un départ conditionnel (`AtEOTCondition$`) : la condition se juge maintenant ;
       fausse, le jeton reste, et le départ est oublié. */
    if (o.finEtapeSi) {
      const c = o.finEtapeSi, env = {face: c.face, ctx: {cibles: [], memo: [], memoJ: []}, src: c.srcId != null ? obj(P, c.srcId) || null : null, ctrl: c.ctrl, op: {}};
      o.finEtapeSi = null;
      if (!(forgeNombre(P, c.expr, env) > 0)) { o.finEtape = null; return; }
    }
    if (o.finEtape === 'exil' || o.finEtape === 'main') {
      const n = deplace(P, id, o.finEtape);
      /* Warp : relançable de l'exil à partir du tour suivant. */
      if (o.warp && n != null && obj(P, n)) obj(P, n).warpTour = P.tour;
    } else {
      /* Un sacrifice qu'une statique interdit n'a lieu qu'une fois, comme le déclencheur dont il tient lieu (Zurgo, Thunder's Decree) : le jeton reste. */
      if (typeof sacrificeInterdit === 'function' && sacrificeInterdit(P, o, false)) o.finEtape = null;
      else sacrifie(P, id);
    }
  });
}
