/* =====================================================================
   js/forge/cartes/forgeRaresN.js — Ce qu'une carte devient pour un temps

   Lot F337, suite :
   - un même mode choisi plusieurs fois (les Confluences), et autant de
     modes que X (Doomsday Confluence, The Ruinous Wrecking Crew) ;
   - un remplacement posé par une animation (« this creature doesn't
     untap », « prevent that damage and draw »), et « this permanent
     enters tapped / with an additional counter » donné pour toujours à une
     carte (Boareskyr Tollkeeper, Brokers' Safeguard) ;
   - la copie qui dure tant que l'hôte reste, ou jusqu'à l'étape de fin
     (Secret Invasion, Niko) ;
   - les cartes d'un cimetière qui perdent leurs capacités ou gagnent un
     type (Yixlid Jailer, Ashes of the Fallen) ;
   - le terrain qu'on n'aurait pas détruit (Pyramids), les créatures qui ne
     se dégagent pas (Blinding Beam), la bibliothèque au lieu du cimetière
     et de l'exil (Yawgmoth's Testament).
   ===================================================================== */

/* —— Choisir le même mode plusieurs fois ——————————————————————————————————————— */

/* « Choose three. You may choose the same mode more than once » : un mode à la fois. Chacun d'eux se cible quand il est choisi. */
prepareEffets = (g => function* (P, j, src, effet, couleurs, extra) {
  const m = effet && effet.modes;
  if (!m || !m.repete || m.pattes || m.restr) return yield* g(P, j, src, effet, couleurs, extra);
  const compte = f => forgeNombre(P, f.v, {face: f.face, ctx: {cibles: [], memo: [], memoJ: [], evt: extra && extra.evt}, src, ctrl: j, op: {}});
  const min = m.minForge ? compte(m.minForge) : m.min, n = m.maxForge ? Math.max(0, compte(m.maxForge)) : m.max, effets = [];
  for (let k = 0; k < Math.min(n, 30); k++) {
    const ok = m.options.filter(o => o.cibles.every(sl => ciblesLegales(P, sl, src, j, couleurs).length >= sl.min));
    const libre = !m.exact && k >= min;
    if (!ok.length) { if (libre) break; return null; }
    const texte = ok.map(o => o.texte).concat(libre ? [msg('qv.terminer')] : []);
    const r = yield question(P, j, 'modes', texte, {min: 1, max: 1, multi: true, source: src && src.id, texte: msg('q.modeNumero', {n: k + 1, total: n}), defaut: [0], extra: {options: ok, rang: k}});
    const i = (Array.isArray(r) ? r : [r])[0];
    if (i == null || i >= ok.length) { if (libre) break; return null; }
    const cibles = yield* choisitCibles(P, j, src, ok[i].cibles, couleurs, {...extra, ops: ok[i].ops});
    if (!cibles) return null;
    effets.push({ops: ok[i].ops, slots: ok[i].cibles, cibles});
  }
  return effets;
})(prepareEffets);
/* Un seul mode jouable suffit : il se choisira autant de fois qu'il faut. */
effetCiblable = (g => function (P, j, src, effet, couleurs) {
  const m = effet && effet.modes;
  return m && m.repete && !m.restr && !m.pattes ? !m.min || g(P, j, src, {...effet, modes: {...m, min: 1}}, couleurs) : g(P, j, src, effet, couleurs);
})(effetCiblable);
/* X avant les modes, comme il se choisit avant les cibles qui se comptent en X. */
sortXCibles = (g => function (effet) { return (!!effet.modes && !!effet.modes.repete && !!effet.modes.maxForge && /xPaid/.test(effet.modes.maxForge.v)) || g(effet); })(sortXCibles);

/* —— Un remplacement posé sur un objet ——————————————————————————————————————————— */

/* Ce que donne « this permanent enters tapped », ou « with an additional counter » ; `null` pour autre chose. */
function entreeAccordee(face, r) {
  const w = r.Event === 'Moved' && r.Destination === 'Battlefield' && r.ValidCard === 'Card.Self' ? forgeSousCapacite(face, r.ReplaceWith) : null;
  if (!w || w.ETB !== 'True' || w.Defined !== 'ReplacedCard' || w.SubAbility) return null;
  if (w.DB === 'Tap') return {engage: true};
  return w.DB === 'PutCounter' && genreMarqueur(w.CounterType) && /^\d+$/.test(w.CounterNum || '1') ? {marqueur: genreMarqueur(w.CounterType), n: +(w.CounterNum || 1)} : null;
}
const listeAnime = t => String(t.Replacements || '').split(',').map(n => n.trim()).filter(Boolean);
FORGE_API.Animate.prepare = (p => function (t, op) {
  if (!t.Replacements || p.call(this, t, op)) return !t.Replacements ? p.call(this, t, op) : true;
  const l = listeAnime(t).map(n => op.face.svars[n] && forgeTable(op.face.svars[n]));
  if (!l.length || l.some(r => !r)) return false;
  if (t.Duration === 'Perpetual') op.entreesDues = l.map(r => entreeAccordee(op.face, r));
  else op.remplPoses = l.map(r => ({forme: formeRemplacement(op.face, r.ValidStepTurnToController ? {...r, ValidStepTurnToController: 'You'} : r), t: r, face: op.face}));
  if ((op.entreesDues || []).some(x => !x) || (op.remplPoses || []).some(x => !/^(untap|degats|prevention)$/.test(x.forme || ''))) return false;
  return p.call(this, {...t, Replacements: undefined}, op);
})(FORGE_API.Animate.prepare);
FORGE_API.Animate.gen = (g => function* (P, t, env) {
  const {entreesDues, remplPoses} = env.op;
  if (!entreesDues && !remplPoses) return yield* g(P, t, env);
  const l = (env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env)).filter(o => o && o.j == null && !o.lki);
  yield* g(P, {...t, Replacements: undefined}, env);
  for (const o of l) {
    if (entreesDues && P.cartes[o.cid]) (P.cartes[o.cid].entreesDues = P.cartes[o.cid].entreesDues || []).push(...entreesDues);
    if (remplPoses && o.zone === 'champ') o.remplPoses = (o.remplPoses || []).concat(remplPoses.map(r => ({r, tour: t.Duration === 'Permanent' ? null : P.tour})));
  }
  P.ver++;
})(FORGE_API.Animate.gen);
remplacementsEnJeu = (g => function (P) {
  const r = g(P);
  if (P._remPoseV === P.ver && P._remPoseBase === r) return P._remPose;
  const plus = P.champ.map(id => obj(P, id)).filter(o => o.remplPoses).flatMap(o => o.remplPoses.filter(x => x.tour == null || x.tour === P.tour).map(x => ({src: o, r: x.r})));
  P._remPoseV = P.ver; P._remPoseBase = r; P._remPose = plus.length ? r.concat(plus) : r;
  return P._remPose;
})(remplacementsEnJeu);
/* La carte garde sa façon d'entrer d'une zone à l'autre : l'objet qui naît sur le champ la porte déjà. */
creeObjet = (g => function (P, cid, prop, zone, ctrl) {
  const o = g(P, cid, prop, zone, ctrl), k = P.cartes[cid];
  if (zone === 'champ' && k && k.entreesDues) k.entreesDues.filter(e => e.marqueur).forEach(e => { o.marq[e.marqueur] = (o.marq[e.marqueur] || 0) + e.n; });
  return o;
})(creeObjet);
entreeEngageeParAutre = (g => function (P, d, ctrl, o) {
  const k = o && P.cartes[o.cid];
  return (!!k && (k.entreesDues || []).some(e => e.engage)) || g(P, d, ctrl, o);
})(entreeEngageeParAutre);

/* —— La copie qui ne dure qu'un temps ————————————————————————————————————————————— */

const COPIE_BORNEE = {UntilHostLeavesPlay: 'hote', UntilNextEndStep: 'fin'};
FORGE_API.Clone.prepare = (p => (t, op) => p(COPIE_BORNEE[t.Duration] ? {...t, Duration: undefined} : t, op))(FORGE_API.Clone.prepare);
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  const fin = COPIE_BORNEE[t.Duration];
  if (!fin) return yield* g(P, t, env);
  if (fin === 'hote' && (!env.src || env.src.lki || env.src.zone !== 'champ')) return;
  const avant = new Map(P.champ.map(id => [id, {def: obj(P, id).def, copie: !!obj(P, id).copie}]));
  yield* g(P, {...t, Duration: undefined}, env);
  for (const [id, a] of avant) { const o = obj(P, id); if (o && o.def !== a.def && !o.copieBornee) o.copieBornee = {...a, fin, hote: env.src ? env.src.id : null}; }
})(FORGE_API.Clone.gen);
function rendCopies(P, juge) {
  for (const id of P.champ) {
    const o = obj(P, id), c = o.copieBornee;
    if (c && juge(c)) { o.def = c.def; o.copie = c.copie; o.copieBornee = null; P.ver++; }
  }
}
hotePart = (g => function (P, id) { g(P, id); rendCopies(P, c => c.fin === 'hote' && c.hote === id); })(hotePart);
copiesFin = (g => function (P) { rendCopies(P, c => c.fin === 'fin'); return g(P); })(copiesFin);

/* « Choose a nonbasic land type », « a planeswalker type » : ceux qu'on a sous les yeux, puis ceux de son deck. */
const TYPE_DE = {'Nonbasic Land': o => o.types.includes('land'), Planeswalker: o => o.types.includes('planeswalker')};
FORGE_API.ChooseType.prepare = (p => function (t, op) { return !!TYPE_DE[t.Type] || !p || p.call(this, t, op); })(FORGE_API.ChooseType.prepare);
FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  const dela = TYPE_DE[t.Type];
  if (!dela) return yield* g(P, t, env);
  const base = ['plains', 'island', 'swamp', 'mountain', 'forest'], n = {};
  const note = (d, k) => { if (dela(d)) d.sousTypes.filter(s => !base.includes(s)).forEach(s => { n[s] = (n[s] || 0) + k; }); };
  champDe(P, env.ctrl).forEach(o => note(car(P, o), 100));
  P.cartes.filter(k => k.prop === env.ctrl && !k.jeton).forEach(k => note(k.def, 1));
  const opts = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 12);
  if (!opts.length) { delete choixDe(P, env.src).type; return; }
  choixDe(P, env.src).type = opts[yield* choisitUn(P, env.ctrl, opts.map(majuscule), msg('q.sousType'), 0, env.ctx.source)];
})(FORGE_API.ChooseType.gen);

/* —— Ce qui vaut dans un cimetière ————————————————————————————————————————————————— */

/* `couchesHorsChamp()` ne connaît que des mots-clés : une perte ou un type passe par un mot d'emprunt. */
const PERD_TOUT = '\u0001perdTout', GAGNE_TYPE = '\u0001type:';
const auCimetiere = t => t.Mode === 'Continuous' && t.AffectedZone === 'Graveyard' && !t.EffectZone && (t.RemoveAllAbilities === 'True' || t.AddType === 'ChosenType');
horsChampTenable = (g => function (t) {
  return (auCimetiere(t) && Object.keys(t).every(k => /^(Mode|Affected|AffectedZone|RemoveAllAbilities|AddType|Description)$/.test(k))) ||
    (t.EffectZone === 'Stack' && t.AffectedZone === 'Stack' && t.Affected === 'Card.Self' && t.AddKeyword === 'Cascade' && t.Condition === 'Delirium') || g(t);
})(horsChampTenable);
statiquesAccord = (g => function (P) {
  if (P._accord2V === P.ver) return P._accord2;
  const plus = statiquesMode(P, 'Continuous').filter(x => auCimetiere(x.s.t)).map(x => {
    const type = x.s.t.AddType ? choixDe(P, x.src).type : null;
    return x.s.t.AddType && !type ? null : {...x, s: {...x.s, t: {...x.s.t, AddKeyword: type ? GAGNE_TYPE + type : PERD_TOUT}}};
  }).filter(Boolean);
  P._accord2 = g(P).concat(plus);
  P._accord2V = P.ver;
  return P._accord2;
})(statiquesAccord);
const DEFS_CIMETIERE = new WeakMap();
defAvecMots = (g => function (base, mots) {
  const propres = mots.filter(k => k[0] !== '\u0001');
  if (propres.length === mots.length) return g(base, mots);
  const m = DEFS_CIMETIERE.get(base) || new Map(), cle = mots.join('|');
  DEFS_CIMETIERE.set(base, m);
  if (m.has(cle)) return m.get(cle);
  let d = propres.length ? g(base, propres) || base : base;
  if (mots.includes(PERD_TOUT)) d = {...defEssai(), ...Object.fromEntries(['nom', 'cout', 'mv', 'types', 'sousTypes', 'supers', 'couleurs', 'force', 'endurance', 'loyaute', 'defense', 'sort', 'aura',
    'couverture', 'coutTexte', 'typeLigne', 'texteOracle', 'source', 'jeton'].map(k => [k, base[k]]))};
  const types = mots.filter(k => k.startsWith(GAGNE_TYPE)).map(k => k.slice(GAGNE_TYPE.length));
  if (types.length) d = {...d, sousTypes: [...new Set([...d.sousTypes, ...types])]};
  delete d._eph; delete d._ecoute;
  m.set(cle, d);
  return d;
})(defAvecMots);
/* Bloodbraid Marauder : la cascade ne se lit qu'au lancement, sous sa condition. */
const CAP_CASCADE = {genre: 'declenchee', ecoutes: [{evt: 'lanceSoi'}], texte: 'Cascade', effet: {ops: [{op: 'cascade', hostile: false}], cibles: [], modes: null}};
declencheursDeLancement = (g => function (P, item) {
  g(P, item);
  const o = obj(P, item.id);
  if (o && (o.def.statiques || []).some(s => s.t && s.t.EffectZone === 'Stack' && s.t.AddKeyword === 'Cascade' && conditionForge(P, s.t, envStatique(o, s))))
    P.enAttente.push({src: item.id, ctrl: item.ctrl, cap: CAP_CASCADE, evt: {t: 'lance', joueur: item.ctrl, def: item.def, id: item.id}});
})(declencheursDeLancement);

/* —— Un permanent, un joueur, une bibliothèque —————————————————————————————————————— */

/* « Goaded for as long as ~ remains on the battlefield » (The War Games). */
FORGE_API.Goad.prepare = (p => function (t, op) { return t.Duration === 'AsLongAsInPlay' || !p || p.call(this, t, op); })(FORGE_API.Goad.prepare);
FORGE_API.Goad.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'AsLongAsInPlay') return yield* g(P, t, env);
  if (!env.src || env.src.zone !== 'champ' || env.src.lki) return;
  objetsForge(P, t, env, 'Targeted').filter(o => o.zone === 'champ' && !o.lki).forEach(o => { o.goad = {par: env.ctrl, tour: P.tour, hote: env.src.id}; P.ver++; });
})(FORGE_API.Goad.gen);
goadActif = (g => function (P, o) { return !!o.goad && o.goad.hote != null ? (obj(P, o.goad.hote) || {}).zone === 'champ' : g(P, o); })(goadActif);

/* « Until end of turn », dit en toutes lettres, est la durée ordinaire d'une animation. */
FORGE_API.AnimateAll.prepare = (p => function (t, op) { return p.call(this, t.Duration === 'UntilEndOfTurn' ? {...t, Duration: undefined} : t, op); })(FORGE_API.AnimateAll.prepare);

/* Les cartes retenues en exil se manifestent (Jeskai Infiltrator) ; le joueur blessé nomme une carte (Sphinx Ambassador). */
FORGE_API.Manifest.prepare = (p => (t, op) => (t.Defined === 'Remembered' && !t.Choices) || !p || p(t, op))(FORGE_API.Manifest.prepare);
FORGE_API.NameCard.prepare = (p => (t, op) => t.Defined === 'TriggeredTarget' || p(t, op))(FORGE_API.NameCard.prepare);

/* « Creatures don't untap during target player's next untap step » : le joueur s'en souvient jusqu'à son dégagement. */
const engourditTout = (t, face) => t.ReplacementEffects === 'DontUntap' && t.Duration === 'Permanent' && t.RememberObjects === 'Targeted' &&
  /^Event\$ Untap \| ValidCard\$ Creature \| ValidStepTurnToController\$ Player\.IsRemembered \| Layer\$ CantHappen/.test((face && face.svars.DontUntap) || '');
FORGE_API.Effect.prepare = (p => (t, op) => engourditTout(t, op && op.face) || p(t, op))(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!engourditTout(t, env.op.face)) return yield* g(P, t, env);
  forgeDefinis(P, 'Targeted', env).filter(x => x && x.j != null).forEach(x => { P.joueurs[x.j].engourdi = true; });
})(FORGE_API.Effect.gen);
degagementEmpeche = (g => function (P, o) { return (!!P.joueurs[o.ctrl].engourdi && estCreature(o)) || g(P, o); })(degagementEmpeche);
degagement = (g => function (P) { const r = g(P); P.joueurs[P.actif].engourdi = false; return r; })(degagement);

/* « The next time target land would be destroyed this turn, remove all damage marked on it instead » (Pyramids). */
formeRemplacement = (g => function (face, r) {
  const f = g(face, r);
  if (f || r.Event !== 'Destroy' || !r.ReplaceWith) return f;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'HealDamage' && w.Defined === 'ReplacedCard' && effetSExile(face, w.SubAbility) ? 'epargne' : null;
})(formeRemplacement);
detruitObjet = (g => function (P, o, sansRegen) {
  const x = o && o.zone === 'champ' && !o.lki && P.effets && P.effets.length ? remplacementsEnJeu(P).find(({src, r}) => r.forme === 'epargne' &&
    forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true)) : null;
  if (!x) return g(P, o, sansRegen);
  o.bless = 0; o.toucheMortel = false;
  finEffet(P, x.src);
  return false;
})(detruitObjet);
forgeSait('api', 'HealDamage');
forgeSait('param', 'HealDamage.Defined');

/* « If a card would be put into your graveyard or exile, put it on the bottom of your library instead » : d'où qu'elle vienne. */
formeRemplacement = (g => function (face, r) {
  const w = r.Event === 'Moved' && r.Destination === 'Graveyard,Exile' && r.ValidCard === 'Card.!token+YouOwn' ? forgeSousCapacite(face, r.ReplaceWith) : null;
  return w && w.DB === 'ChangeZone' && w.Destination === 'Library' && w.LibraryPosition === '-1' && w.Defined === 'ReplacedCard' && !w.SubAbility ? 'versDessous' : g(face, r);
})(formeRemplacement);
deplace = (g => function (P, id, vers, opts) {
  const o = (vers === 'cimetiere' || vers === 'exil') && P.effets && P.effets.length ? obj(P, id) : null;
  return g(P, id, o && !o.jeton && remplacementsEnJeu(P).some(x => x.r.forme === 'versDessous' && x.src.ctrl === o.prop) ? 'dessous' : vers, opts);
})(deplace);

/* « You may prevent X of that damage » (Battletide Alchemist) : la question ne peut se poser au milieu des dégâts. On ne prévient
   que ceux qu'on subit soi-même, ce qu'on choisirait toujours ; ceux des autres joueurs passent. */
formeRemplacementC = (g => function (face, r) {
  if (r.Event !== 'DamageDone' || r.Optional !== 'True' || r.OptionalDecider !== 'You' || r.PreventionEffect !== 'True' || r.ValidTarget !== 'Player') return g(face, r);
  return g(face, {...r, Optional: undefined});
})(formeRemplacementC);
remplacementDegatsVaut = (g => function (P, x, src, c, n, combat) {
  return !(x.r.t.Optional === 'True' && c.j !== x.src.ctrl) && g(P, x, src, c, n, combat);
})(remplacementDegatsVaut);
forgeSait('param', 'DamageDone.Optional', 'DamageDone.OptionalDecider');

/* « Target creature that target Wall blocked this turn » (Glyph of Delusion), « target creature that player controls » (Chandra, Pyromaster),
   « any other target » : la seconde cible se juge d'après la première, connue au moment du choix seulement. Jugé plus tôt, un tel filtre
   ne laissait passer personne, et le sort ne se lançait jamais. */
const PAR_LA_CIBLE = {'blockedByValidThisTurn ParentTarget': 'bloque', 'AttachedTo ParentTarget': 'attache', TargetedPlayerCtrl: 'tenue', 'ControlledBy TargetedOrController': 'tenue',
  'ControlledBy ParentTargetedController': 'tenue', 'ControlledBy ParentTarget': 'tenue', NotDefinedParentTarget: 'autre'};
const lienDuFiltre = p => { const m = /[.+]([^.+]+)$/.exec(p); return m && PAR_LA_CIBLE[m[1]] ? {lien: PAR_LA_CIBLE[m[1]], reste: p.slice(0, m.index)} : null; };
emplacementForge = (g => function (t, face) {
  const l = String(t.ValidTgts || '').split(',').map(x => x.trim()), m = l.map(lienDuFiltre), lien = (m.find(Boolean) || {}).lien;
  if (!lien) return g(t, face);
  return {...g({...t, ValidTgts: [...new Set(l.map((x, i) => m[i] ? m[i].reste : x))].join(',')}, face), lienParent: lien};
})(emplacementForge);
candidatsDuControleur = (g => function (P, sl, cands, src, j, extra, choix) {
  const l = g(P, sl, cands, src, j, extra, choix);
  if (!sl.lienParent) return l;
  const avant = choix[choix.length - 1] || [], ctrl = c => c && typeof c === 'object' ? c.j : (obj(P, c) || {}).ctrl, qui = avant.map(ctrl);
  return l.filter(c => ({attache: () => avant.includes((obj(P, c) || {}).att), bloque: () => (histoire(P).blocs || []).some(b => b.att === c && avant.includes(b.blq)),
    tenue: () => typeof c === 'number' && qui.includes(ctrl(c)), autre: () => !avant.some(a => a === c || (a && c && a.j != null && a.j === c.j))})[sl.lienParent]());
})(candidatsDuControleur);
