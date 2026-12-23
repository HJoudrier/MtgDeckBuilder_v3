/* =====================================================================
   js/jeu/jeuOpsB.js — Exécuter les opérations : jetons, marqueurs, pompes,
   mana, recherches, déplacements, et l'enchaînement

   Suite de js/jeu/jeuOpsA.js. `executeOps()` est la porte : elle déroule une
   liste d'opérations, applique « for each » et « unless … pays », et
   s'arrête net si la partie se termine en cours de route.
   ===================================================================== */

/* Le plafond d'objets sur le champ : une boucle de jetons mal comprise ne
   doit pas faire tomber la page, elle fait finir la partie au plafond. */
const PLAFOND_CHAMP = 500;

OPS.jetons = function* (P, op, ctx) {
  const n = valeur(P, op.n, ctx);
  if (!op._def) op._def = definitionJeton(op.jeton);
  const qui = op.qui ? joueursDe(P, op.qui, ctx) : [ctx.ctrl];
  for (const j of qui) {
    for (let k = 0; k < n; k++) {
      if (P.champ.length >= PLAFOND_CHAMP) { P.fin = P.fin || {nulle: true, raison: 'plafond'}; return; }
      const cid = nouvelleCarte(P, op._def, j, false, true);
      const o = creeObjet(P, cid, j, 'champ');
      o.engage = !!op.engage;
      P.champ.push(o.id);
      P.ver++;
      emet(P, {t: 'entre', id: o.id, ctrl: j, jeton: true});
      noteEntree(P, null, 'champ', o);
    }
  }
  jn(P, 'jn.jetons', {n, nom: op._def.nom});
};
OPS.marqueurs = function* (P, op, ctx) {
  const n = valeur(P, op.n, ctx);
  resous(P, op.a, ctx).filter(o => o.j == null && o.zone === 'champ').forEach(o => poseMarqueurs(P, o, op.genre, n, sourceCtx(P, ctx)));
};
OPS.prolifere = function* (P, op, ctx) {
  P.champ.forEach(id => {
    const o = obj(P, id);
    if (o.ctrl === ctx.ctrl) ['+1/+1', 'loyaute'].forEach(g => { if (o.marq[g] > 0) o.marq[g]++; });
    else if (o.marq['-1/-1'] > 0) o.marq['-1/-1']++;
  });
  P.joueurs.forEach(J => { if (J.i !== ctx.ctrl && J.poison > 0) J.poison++; });
  P.ver++;
  emet(P, {t: 'prolifere', joueur: ctx.ctrl});
};
OPS.pompe = function* (P, op, ctx) {
  const f = valeur(P, op.f, ctx), e = valeur(P, op.e, ctx);
  resous(P, op.a, ctx).filter(o => o.j == null && o.zone === 'champ').forEach(o => {
    o.mods.push(op.impose ? {f, e, mots: op.mots || 0, doitEtreBloque: true, fin: 'tour'} : {f, e, mots: op.mots || 0, fin: 'tour'});
    P.ver++;
  });
};
/* Plusieurs options : le joueur choisit (js/jeu/jeuManaManuel.js) ; un automate garde la première. */
OPS.mana = function* (P, op, ctx) { ajouteMana(P, ctx.ctrl, yield* choisitManaOption(P, ctx.ctrl, op.options, ctx.source, 0)); };
OPS.cherche = function* (P, op, ctx) {
  const j = op.qui ? joueursDe(P, op.qui, ctx)[0] : ctx.ctrl;
  if (j == null) return;
  const src = sourceCtx(P, ctx);
  const ids = P.joueurs[j].bibliotheque.filter(id => correspond(P, obj(P, id), op.desc, src, j));
  ctx.trouves = yield* choisitCartes(P, j, ids, op.n, msg('qv.chercher'), 'cartes', 0);
  melangeHasard(P.rng, P.joueurs[j].bibliotheque);
};
OPS.engage = function* (P, op, ctx) {
  resous(P, op.a, ctx).filter(o => o.j == null && o.zone === 'champ').forEach(o => engageObjet(P, o));
};
OPS.degage = function* (P, op, ctx) {
  let cibles;
  if (op.a.choix) {
    const ids = champDe(P, ctx.ctrl).filter(o => o.engage && correspond(P, o, op.a.choix, sourceCtx(P, ctx), ctx.ctrl)).map(o => o.id);
    cibles = (yield* choisitCartes(P, ctx.ctrl, ids, op.a.n, msg('qv.degager'), 'cartes', 0)).map(id => obj(P, id));
  } else cibles = resous(P, op.a, ctx);
  cibles.filter(o => o && o.j == null && o.zone === 'champ').forEach(o => degageObjet(P, o));
};
OPS.place = function* (P, op, ctx) {
  let cibles;
  if (op.a.choix) {
    const d = op.a.choix, src = sourceCtx(P, ctx);
    const ids = P.joueurs[ctx.ctrl][d.zone || 'main'].filter(id => correspond(P, obj(P, id), d, src, ctx.ctrl));
    cibles = (yield* choisitCartes(P, ctx.ctrl, ids, op.a.n, msg('qv.mettreEnJeu'), 'cartes', 0)).map(id => obj(P, id));
  } else cibles = resous(P, op.a, ctx);
  for (const o of cibles) {
    if (!o || o.j != null || o.lki) continue;
    if (o.zone === 'pile') retireDeLaPile(P, o.id);
    if (op.vers === 'champ') {
      const ctrl = o.zone === 'bibliotheque' || o.zone === 'main' ? o.prop : ctx.ctrl;
      if (o.def.types.some(t => TYPES_PERMANENTS.includes(t))) yield* metEnJeu(P, o.id, ctrl, {engage: op.engage});
    } else deplace(P, o.id, op.vers);
  }
};
OPS.scrute = function* (P, op, ctx) {
  const n = valeur(P, op.n, ctx), B = P.joueurs[ctx.ctrl].bibliotheque;
  const dessus = B.slice(-n).reverse();
  if (!dessus.length) return;
  const partent = yield* choisitCartes(P, ctx.ctrl, dessus, dessus.length, op.cimetiere ? 'Surveiller' : 'Regard', 'scrute', 0);
  partent.forEach(id => {
    if (op.cimetiere) deplace(P, id, 'cimetiere');
    else { retireDe(B, id); B.unshift(id); }
  });
};

const TYPES_PERMANENTS = ['creature', 'artifact', 'enchantment', 'land', 'planeswalker', 'battle'];

/* Ce que les conditions d'une entrée engagée disent, sur le champ d'à
   présent : vrai pour engagé, faux pour dégagé, `null` sans condition. Le
   permanent n'est pas encore sur le champ : « two or more other lands »
   compte les autres. L'IA s'en sert pour juger le terrain à poser. */
function entreeConditionnee(P, ctrl, o, ent) {
  if (!ent || !ent.engagee) return null;
  if (ent.sauf && ent.sauf.some(d => champDe(P, ctrl).some(x => correspondBase(P, x, d, null, ctrl)))) return false;
  if (ent.saufCompte) {
    const {d, min = 0, max = Infinity} = ent.saufCompte, n = champDe(P, ctrl).filter(x => x.id !== o.id && correspondBase(P, x, d, null, ctrl)).length;
    return !(n >= min && n <= max);
  }
  if (ent.condForge) return conditionForge(P, ent.condForge.t, {face: ent.condForge.face, ctx: {cibles: [], memo: [], memoJ: []}, src: o, ctrl, op: {}});
  return ent.sauf ? true : null;
}

/* Un permanent arrive sur le champ, avec sa façon d'entrer : engagé,
   engagé sauf si, en payant de la vie, avec des marqueurs, et la loyauté
   d'un planeswalker. Rend l'identifiant du nouvel objet. */
function* metEnJeu(P, id, ctrl, opts = {}) {
  const o = obj(P, id);
  const d0 = opts.face || o.def;
  const ent = d0.entree || {};
  /* Payer avant d'entrer, sinon le cimetière (js/forge/regles/forgeEntrees.js). */
  if (ent.payeAvant && !(yield* payeAvantEntree(P, id, ctrl, ent.payeAvant))) { deplace(P, id, 'cimetiere'); return null; }
  let engage = !!opts.engage || !!ent.engagee || (!!ent.siJouee && !!opts.terrainJoue);
  /* « Instead sacrifice each other permanent named… » (Sheltered Valley). */
  if (ent.sacMemeNom) champDe(P, ctrl).filter(x => x.id !== id && x.def.nom === d0.nom).forEach(x => sacrifie(P, x.id));
  const cond = opts.engage ? null : entreeConditionnee(P, ctrl, o, ent);
  if (cond != null) engage = cond;
  /* « Creatures your opponents control enter tapped » (js/forge/regles/forgeRemplacements.js). */
  if (!engage && entreeEngageeParAutre(P, d0, ctrl, o)) engage = true;
  /* « Lands you control enter untapped » (js/forge/regles/forgeDegagements.js). */
  if (engage && entreeDegageeParAutre(P, d0, ctrl, o)) engage = false;
  /* « Unless you reveal a Giant card from your hand ». */
  if (ent.engagee && ent.saufRevele && !opts.engage && P.joueurs[ctrl].main.some(x => x !== id && correspond(P, obj(P, x), ent.saufRevele, o, ctrl))) engage = false;
  if (ent.engagee && ent.payeVie && !opts.engage) {
    const r = yield question(P, ctrl, 'oui', ['non', 'oui'], {texte: msg('q.pv.entreeDegagee', {n: ent.payeVie}), source: id});
    if (r === 1) { payeVie(P, ctrl, ent.payeVie, false); engage = false; }
  }
  const x = o.x || 0;
  const avec = entreAvecPrevu(P, id);
  if (avec.some(m => m.engage)) engage = true;
  const n = deplace(P, id, 'champ', {ctrl, engage});
  const no = obj(P, n);
  if (!no) return n;
  /* Un sort de permanent garde qui l'a lancé, d'où, avec quel mana. */
  if (o.lance) no.lance = o.lance;
  /* Et quelles créatures l'ont convoqué (« for each creature that convoked it », Ancient Imperiosaur). */
  if (o.convoquees) no.convoquees = o.convoquees;
  if (opts.face) no.def = opts.face;
  if (opts.faceCachee) { no.vraieDef = P.cartes[no.cid].def; no.faceCachee = true; no.def = defFaceCachee(no.vraieDef); }
  if (no.def.loyaute != null) no.marq.loyaute = no.def.loyaute;
  if (no.def.defense != null) poseDefense(P, no);
  if (ent.marqueurs && (!ent.siKicke || opts.kicked)) no.marq[ent.genre === 'loyalty' ? 'loyaute' : ent.genre] = ent.marqueurs === 'X' ? x : ent.marqueurs;
  /* Une aura de joueur (js/forge/regles/forgeAuras.js) tient au joueur, pas à un objet. */
  if (opts.attache != null) { if (typeof opts.attache === 'object') no.attJoueur = opts.attache.j; else no.att = opts.attache; }
  no.x = x;
  if (opts.kicked) no.kicked = true;
  if (opts.escaped) no.escaped = true;
  /* La variante de lancement, lue dès l'entrée (« for each time it was kicked »). */
  if (opts.variante) no.varianteLance = opts.variante;
  if (opts.suspendu) no.mods.push({f: 0, e: 0, mots: MOT.CELERITE, fin: 'jamais'});
  if (no.def.echo) no.echoDu = true;
  if (no.def.chapitres) yield* chapitreInitial(P, no);
  if (opts.evoque) P.enAttente.push({src: n, ctrl, cap: CAP_EVOCATION, evt: {t: 'entre', id: n}});
  P.ver++;
  if (no.def.entree && no.def.entree.forge) yield* effetsEntree(P, no);
  /* Ce que les autres permanents font à ce qui entre (js/forge/regles/forgeEntrees.js). */
  yield* entreesAutres(P, no);
  /* Tribut (js/forge/motsCles/forgeTribut.js) : un adversaire peut doter la créature de marqueurs, avant qu'elle ne soit là pour les déclencheurs. */
  if (no.def.tribut && obj(P, n)) yield* tribut(P, no);
  /* Amplify (js/forge/motsCles/forgeMotsClesK.js) : des marqueurs pour chaque carte de la main qui partage un type de créature. */
  if (no.def.amplify && obj(P, n)) amplifieEntree(P, no);
  if (ent.marqueursForge && obj(P, n)) {
    const m = ent.marqueursForge, env = {face: m.face, ctx: {x, kicked: !!opts.kicked, cibles: [], memo: [], memoJ: []}, src: no, ctrl, op: {}};
    const vise = (!m.cond || !m.cond.ValidCard || forgeValideObjet(P, no, m.cond.ValidCard, no, ctrl, env, true)) && conditionEntree(P, m.cond, no, ctrl);
    if (vise && (!m.cond || conditionForge(P, m.cond, env))) { const k = forgeNombre(P, m.n, env); if (k > 0) poseMarqueurs(P, no, m.genre, k, no); }
  }
  avec.filter(m => !m.engage).forEach(m => { const y = obj(P, n); if (y) poseMarqueurs(P, y, m.genre, m.n, y); });
  if (opts.marqueurs) Object.entries(opts.marqueurs).forEach(([g, k]) => { const y = obj(P, n); if (y) poseMarqueurs(P, y, g, k, y); });
  return n;
}

/* Proposer à un joueur de payer pour empêcher une opération (« unless that
   player pays {1} »). Rend vrai s'il a payé. */
function* proposePaiement(P, op, ctx) {
  const j = joueursDe(P, op.sauf.qui, ctx)[0];
  if (j == null || !planPaiement(P, j, op.sauf.cout, 0)) return false;
  const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.payer', {cout: op.sauf.cout.sym.join('')}), source: ctx.source, extra: {sauf: op}});
  return r === 1 && paieMana(P, j, op.sauf.cout, 0);
}

/* Dérouler une liste d'opérations. */
function* executeOps(P, ops, ctx) {
  for (const op of ops) {
    if (P.fin) return;
    if (op.sauf && (yield* proposePaiement(P, op, ctx))) continue;
    const fois = op.parChaque ? compteObjets(P, op.parChaque, sourceCtx(P, ctx), ctx.ctrl) : 1;
    const f = op.forge ? executeForge : OPS[op.op];
    if (!f) continue;
    for (let k = 0; k < fois && !P.fin; k++) yield* f(P, op, ctx);
    if (P.suitesRemp && P.suitesRemp.length) yield* joueSuitesRemplacement(P);
  }
}
