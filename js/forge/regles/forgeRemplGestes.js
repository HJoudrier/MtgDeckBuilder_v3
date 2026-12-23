/* =====================================================================
   js/forge/regles/forgeRemplGestes.js — Les gestes qu'un remplacement change ou accompagne

   Lot F349. Chacun de ces gestes a son évènement chez Forge, que rien n'écoutait :
   - **`DrawCards`** : piocher N cartes d'un coup, avant de les piocher une à une (Alms Collector, Quantum
     Riddler). `pioche()` ne voyait que la carte (`Draw`, js/jeu/jeuPioche.js) ;
   - **`Scry`** : un regard plus long (Kenessos), ou une pioche à la place (Eligeth) ;
   - **`Attached`** : « as ~ becomes attached to a creature, choose a color » (Sanctuary Blade) — pas un
     déclencheur, la suite se joue avant que quiconque ait la priorité ;
   - **`Connive`** (Leader), **`Learn`** depuis le cimetière (Retriever Phoenix) ;
   - **`Counter`** : exiler le sort et le jouer au lieu de le contrecarrer (Guile) ;
   - **`BeginPhase`** : sauter sa pioche pour autre chose (Fasting).

   Un remplacement ne s'applique pas à ce qu'il fait lui-même (règle 614.5) : `P.gestesEnCours` le retient.
   ===================================================================== */

const GESTES_REMPLACES = {DrawCards: 'piocheN', Attached: 'attache', Connive: 'manigance', Learn: 'apprend'};

formeRemplacement = (g => function (face, r) {
  /* « If ~ is in your graveyard » : le seul remplacement qui agisse de là. */
  if (r.Event === 'Learn' && r.ActiveZones === 'Graveyard') return suiteGeste(face, r) ? 'apprend' : null;
  return g(face, r);
})(formeRemplacement);

formeRemplacementC = (g => function (face, r) {
  const w = r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  if (!w) return g(face, r);
  if (r.Event === 'Scry') {
    if (forgeApi(w) === 'ReplaceEffect') return w.VarName === 'Num' && w.VarValue && !w.SubAbility ? 'regardN' : null;
    return suiteGeste(face, r) ? 'regard' : null;
  }
  if (r.Event === 'BeginPhase' && r.Phase === 'Draw') return suiteGeste(face, r) ? 'piochePour' : null;
  if (r.Event === 'Counter' && r.ValidSA === 'Spell' && r.ValidCause === 'SpellAbility.YouCtrl') {
    if (forgeApi(w) !== 'ChangeZone' || w.Defined !== 'ReplacedCard' || w.Destination !== 'Exile' || w.RememberChanged !== 'True' || !w.SubAbility) return null;
    return suiteGeste(face, {ReplaceWith: w.SubAbility}) ? 'contreExil' : null;
  }
  const forme = GESTES_REMPLACES[r.Event];
  return forme && (r.Event !== 'Attached' || r.ValidCard === 'Card.Self') && suiteGeste(face, r) ? forme : g(face, r);
})(formeRemplacementC);

/* La chaîne jouée à la place, si elle ne cible rien : personne ne la lance. */
function suiteGeste(face, r) {
  const su = infoRemp(face, r.ReplaceWith);
  if (su) return su.suite;
  const e = effetForge(face, forgeSousCapacite(face, r.ReplaceWith), JETONS_COURANTS);
  if (!e || e.cibles.length || e.modes) return null;
  infoRemp(face, r.ReplaceWith, {suite: e});
  return e;
}

/* Les remplacements d'une forme qui valent pour ce geste : `quoi` porte le joueur, l'objet, le nombre. */
function gestesApplicables(P, forme, quoi, tous) {
  return (tous || remplacementsEnJeu(P)).filter(({src, r}) => {
    if (r.forme !== forme || (P.gestesEnCours || []).includes(src.id)) return false;
    const t = r.t, env = envRemplacement(src, r);
    if (t.ValidPlayer && !forgeValideJoueur(P, quoi.j, t.ValidPlayer, src.ctrl, env)) return false;
    if (t.ValidCard && quoi.o && !forgeValideObjet(P, quoi.o, t.ValidCard, src, src.ctrl, env, true)) return false;
    if (t.Number && !seuilForge(P, quoi.n, t.Number, env)) return false;
    return conditionForge(P, t, env);
  });
}

/* Jouer la chaîne du premier remplacement accepté ; rend vrai si le geste est remplacé. */
function* remplaceGeste(P, forme, quoi, tous) {
  for (const {src, r} of gestesApplicables(P, forme, quoi, tous)) {
    if (r.t.Optional === 'True' && (yield question(P, src.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.appliquerRemplacement', {carte: src.def.nom}), source: src.id})) !== 1) continue;
    const ctx = ctxRemplacement(src, null, null, quoi.n || 0);
    ctx.evt = {t: 'remplace', remJoueur: quoi.j, n: quoi.n, ...(quoi.o ? {id: quoi.o.id} : {})};
    P.gestesEnCours = [...(P.gestesEnCours || []), src.id];
    try { yield* executeOps(P, suiteGeste(r.face, r.t).ops, ctx); }
    finally { P.gestesEnCours = P.gestesEnCours.filter(x => x !== src.id); }
    return true;
  }
  return false;
}

pioche = (g => function* (P, j, n) {
  if (n > 0 && !P.joueurs[j].elimine && (yield* remplaceGeste(P, 'piocheN', {j, n}))) return;
  yield* g(P, j, n);
})(pioche);

FORGE_API.Scry.gen = (g => function* (P, t, env) {
  if (!remplacementsEnJeu(P).some(x => x.r.forme === 'regard' || x.r.forme === 'regardN')) return yield* g(P, t, env);
  for (const j of joueursForge(P, t, env)) {
    const n = gestesApplicables(P, 'regardN', {j}).reduce((s, x) => nombreRemplace(P, x, s), forgeNombre(P, t.ScryNum || 1, env));
    if (n <= 0 || (yield* remplaceGeste(P, 'regard', {j, n}))) continue;
    yield* regardeForge(P, j, n, false);
    emet(P, {t: 'scry', joueur: j, n});
  }
})(FORGE_API.Scry.gen);

FORGE_API.Connive.gen = (g => function* (P, t, env) {
  if (!remplacementsEnJeu(P).some(x => x.r.forme === 'manigance')) return yield* g(P, t, env);
  const Num = String(forgeNombre(P, t.Num || 1, env));
  for (const o of objetsForge(P, t, env).filter(x => x.zone === 'champ' && !x.lki)) {
    if (yield* remplaceGeste(P, 'manigance', {j: o.ctrl, o})) continue;
    yield* g(P, {...t, Num, Defined: 'Self', ValidTgts: undefined}, {...env, src: o, op: {...env.op, slot: null}});
  }
})(FORGE_API.Connive.gen);

FORGE_API.Learn.gen = (g => function* (P, t, env) {
  const tous = P.joueurs[env.ctrl].cimetiere.map(id => obj(P, id)).flatMap(o => (o.def.remplacements || []).filter(r => r.forme === 'apprend').map(r => ({src: o, r})));
  if (tous.length && (yield* remplaceGeste(P, 'apprend', {j: env.ctrl}, tous))) return;
  yield* g(P, t, env);
})(FORGE_API.Learn.gen);

/* Contrecarrer pour exiler, puis jouer la carte sans la payer : le sort quitte la pile comme par un
   contre — « can't be countered » le protège donc encore —, et la suite retient ce qui est en exil. */
FORGE_API.Counter.gen = (g => function* (P, t, env) {
  const x = gestesApplicables(P, 'contreExil', {}).find(y => y.src.ctrl === env.ctrl);
  if (!x) return yield* g(P, t, env);
  const avant = new Set(P.joueurs.flatMap(J => J.exil)), sorts = new Set(P.pile.map(it => obj(P, it.id)).filter(Boolean).map(o => o.cid));
  yield* g(P, {...t, Destination: 'Exile'}, env);
  const partis = P.joueurs.flatMap(J => J.exil).filter(id => !avant.has(id) && sorts.has(obj(P, id).cid));
  const w = forgeSousCapacite(x.r.face, x.r.t.ReplaceWith);
  for (const id of partis) {
    const ctx = ctxRemplacement(x.src, null, null, 0);
    ctx.memo = [id];
    yield* executeOps(P, suiteGeste(x.r.face, {ReplaceWith: w.SubAbility}).ops, ctx);
  }
})(FORGE_API.Counter.gen);

/* L'attachement se constate avec les déclencheurs (js/forge/regles/forgeAttaches.js). La suite se joue avant
   la prochaine priorité, et l'évènement n'est émis qu'après elle : « becomes attached » lit le choix fait. */
collecteDeclencheurs = (g => function (P) {
  for (const id of P.champ) {
    const o = obj(P, id);
    if (!o || o.att == null || o.attePose === o.att || !o.def.remplacements) continue;
    const h = obj(P, o.att), rs = o.def.remplacements.filter(r => r.forme === 'attache' && valideOuRien(P, h, r.t.ValidTarget, o, envRemplacement(o, r)));
    if (!rs.length) continue;
    o.attePose = o.att;
    suiteRemplacement(P, [...rs.flatMap(r => suiteGeste(r.face, r.t).ops), {op: 'attacheFait', hote: o.att}], ctxRemplacement(o, null, null, 0));
  }
  g(P);
})(collecteDeclencheurs);
OPS.attacheFait = function* (P, op, ctx) { const o = obj(P, ctx.source); if (o && o.att === op.hote) emet(P, {t: 'attache', id: o.id, hote: op.hote}); };

/* « You may skip that step instead. If you do, you gain 2 life. » */
etape = (g => function* (P, e) {
  if (e === 'pioche' && (yield* remplaceGeste(P, 'piochePour', {j: P.actif}))) return;
  yield* g(P, e);
})(etape);

forgeSait('repl', 'DrawCards', 'Scry', 'Attached', 'Connive', 'Learn');
forgeSait('param', ...['DrawCards', 'Scry', 'Attached', 'Connive', 'Learn'].flatMap(e => ['ActiveZones', 'ReplaceWith', 'ValidPlayer', 'ValidCard', 'ValidTarget', 'Number', 'Optional'].map(p => e + '.' + p)),
  'Counter.ReplaceWith', 'Counter.ValidCause', 'BeginPhase.ReplaceWith', 'BeginPhase.Layer', 'BeginPhase.Optional');
