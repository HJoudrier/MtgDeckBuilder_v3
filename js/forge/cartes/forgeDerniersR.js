/* =====================================================================
   js/forge/cartes/forgeDerniersR.js — Les rives, les piles, le cercueil et les brumes

   Lot F371, des cartes anciennes dont la règle ne sert qu'à elles :
   - Raging River : le défenseur range ses créatures au sol sur deux rives,
     l'attaquant choisit la rive de chacune des siennes ;
   - Camouflage : des piles de bloqueurs tirées au sort ;
   - Torrent of Lava : un abri que toute créature a tant que le sort est sur
     la pile ;
   - Tawnos's Coffin : la créature et ses auras reviennent ensemble ;
   - Frankenstein's Monster : des cadavres pour entrer ;
   - Unpredictable Cyclone : une pioche de recyclage devient un sort ;
   - Swirl the Mists : tous les mots de couleur n'en disent plus qu'un.
   ===================================================================== */

FORGE_REECRITURES.push(
  [/^SVar:TrigRepeatDefender:DB\$ RepeatEach \| RepeatPlayers\$ TriggeredAttackedTarget \| RepeatSubAbility\$ DBDefLeftEffect\b.*$/m, 'SVar:TrigRepeatDefender:DB$$ DeuxRives'],
  [/^A:SP\$ Effect \| ReplacementEffects\$ RDeclareBlocker\b/m, 'A:SP$$ Camoufle'],
  [/^S:Mode\$ Continuous \| Affected\$ Creature \| AddAbility\$ TOPrevent\b.*$/m, 'K:Abri contre la lave'],
  [/^A:AB\$ Effect \| Cost\$ 3 T \| ValidTgts\$ Creature \| (?:TgtPrompt\$ [^|]*\| )?Triggers\$ LeavesPlay,Untap\b.*$/m, 'A:AB$$ MetAuCercueil | Cost$$ 3 T | ValidTgts$$ Creature\n' +
    'T:Mode$$ Untaps | ValidCard$$ Card.Self | TriggerZones$$ Battlefield | Execute$$ RendCercueil\n' +
    'T:Mode$$ ChangesZone | Origin$$ Battlefield | Destination$$ Any | ValidCard$$ Card.Self | Execute$$ RendCercueil\nSVar:RendCercueil:DB$$ RendDuCercueil'],
  [/^R:Event\$ Moved \| ValidCard\$ Card\.Self \| Destination\$ Battlefield \| ReplaceWith\$ ExileCreature\b.*$/m, 'K:Fait de cadavres'],
  [/^S:Mode\$ Continuous \| Affected\$ Spell,Permanent \|.*ChangeColorWordsTo\$ ChosenColor\b.*$/m, 'K:Brumes de couleur'],
  [/Defined\$ Remembered\.nonLand\+sharesCardTypeWith ReplacedSource/, 'Defined$$ Remembered.PartageRecyclee']
);

/* Un mot-clé qui n'est qu'un drapeau sur la définition. */
const DRAPEAUX_R = {'Abri contre la lave': 'abriLave', 'Brumes de couleur': 'brumes'};
motCleForge = (g => function (def, k, face, jetons) {
  if (k === 'Fait de cadavres') { (def.entree = def.entree || {}).payeAvant = {cadavres: true}; return true; }
  if (!DRAPEAUX_R[k]) return g(def, k, face, jetons);
  def.params[DRAPEAUX_R[k]] = true;
  return true;
})(motCleForge);
forgeSait('kw', 'Fait de cadavres', ...Object.keys(DRAPEAUX_R));

/* —— Raging River ———————————————————————————————————————————————————————— */

const auSol = (P, o) => !!o && estCreature(o) && !(car(P, o).mots & MOT.VOL);
/* Chaque rivière a ses propres rives : deux Raging River se cumulent. */
forgeEffet('DeuxRives', [], function* (P, t, env) {
  const cb = P.combat;
  if (!cb) return;
  const rive = new Map(), miens = [...cb.attaquants.keys()].filter(id => obj(P, id) && obj(P, id).ctrl === env.ctrl);
  const defenseurs = new Set(miens.map(id => defenseurDe(P, cb.attaquants.get(id))));
  const range = function* (j, ids) {
    const gauche = yield* choisitCartes(P, j, ids, ids.length, msg('qv.riveGauche'), 'cartes', 0);
    ids.forEach(id => rive.set(id, gauche.includes(id)));
  };
  for (const d of ordreApnap(P)) if (defenseurs.has(d)) yield* range(d, champDe(P, d).filter(o => auSol(P, o)).map(o => o.id));
  yield* range(env.ctrl, miens);
  (cb.rives = cb.rives || []).push({rive, attaquants: miens});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
peutBloquer = (g => function (P, b, a) {
  if (!g(P, b, a)) return false;
  const l = P.combat && P.combat.rives;
  return !l || !auSol(P, b) || l.every(x => !x.attaquants.includes(a.id) || x.rive.get(b.id) === x.rive.get(a.id));
})(peutBloquer);

/* —— Camouflage —————————————————————————————————————————————————————————— */

forgeEffet('Camoufle', [], function* (P) { P.camoufle = P.tour; }, (t, op) => { op.op = 'forge'; op.hostile = false; });
/* La question des bloqueurs reçoit sa réponse des piles : le reste de la déclaration, bornes et restrictions, ne change pas. */
declareBloqueurs = (g => function* (P) {
  if (P.camoufle !== P.tour) return yield* g(P);
  const suite = g(P);
  let r = suite.next();
  while (!r.done) r = suite.next(r.value.q === 'bloqueurs' ? yield* pilesCamouflees(P, r.value) : yield r.value);
  return r.value;
})(declareBloqueurs);
function* pilesCamouflees(P, q) {
  const atts = q.extra.attaquants, sort = melangeHasard(P.rng, atts.map((_, i) => i)), libres = q.options.slice(), paires = [];
  for (let k = 0; k < atts.length && libres.length; k++) {
    const pile = yield* choisitCartes(P, q.joueur, libres.slice(), libres.length, msg('qv.pileBloqueurs', {n: k + 1, sur: atts.length}), 'cartes', 0);
    pile.forEach(id => { libres.splice(libres.indexOf(id), 1); paires.push([q.options.indexOf(id), sort[k]]); });
  }
  return paires;
}

/* —— Torrent of Lava ————————————————————————————————————————————————————— */

const ABRI_LAVE = {genre: 'activee', cout: {mana: coutManaVide(), engage: true}, texte: msg('cap.abriLave'), effet: {ops: [{op: 'abriLave', hostile: false}], cibles: [], modes: null}};
const laveEnPile = P => P.pile.some(it => it.sort && it.def && it.def.params && it.def.params.abriLave);
capacitesDe = (g => function (P, o) {
  const r = g(P, o);
  return o && o.zone === 'champ' && P.pile && P.pile.length && laveEnPile(P) && estCreature(o) ? r.concat(ABRI_LAVE) : r;
})(capacitesDe);
OPS.abriLave = function* (P, op, ctx) {
  const o = sourceCtx(P, ctx);
  if (o && !o.lki) o.abriLave = {tour: P.tour, n: (o.abriLave && o.abriLave.tour === P.tour ? o.abriLave.n : 0) + 1};
};
infligeDegats = (g => function (P, src, cible, n, ...r) {
  const a = cible && cible.abriLave;
  if (a && a.tour === P.tour && a.n > 0 && src && src.def && src.def.params && src.def.params.abriLave && !preventionInterdite(P, src, false)) {
    const q = Math.min(a.n, n);
    a.n -= q; n -= q;
  }
  return g(P, src, cible, n, ...r);
})(infligeDegats);

/* —— Tawnos's Coffin ————————————————————————————————————————————————————— */

/* Ce que le cercueil tient, sous l'objet qu'il est : revenu en jeu, c'en est un autre, et il ne rend plus rien. */
forgeEffet('MetAuCercueil', [], function* (P, t, env) {
  const o = ciblesForge(P, env, false)[0];
  if (!o || o.j != null || o.zone !== 'champ' || !env.src) return;
  const auras = P.champ.filter(id => obj(P, id).att === o.id && obj(P, id).def.aura), marq = {...o.marq};
  const hote = deplace(P, o.id, 'exil');
  (P.cercueils = P.cercueils || []).push({src: env.src.id, hote, marq, auras: auras.map(id => deplace(P, id, 'exil')).filter(id => id != null)});
}, (t, op) => { op.op = 'exile'; op.hostile = true; });
forgeEffet('RendDuCercueil', [], function* (P, t, env) {
  const mien = c => env.src && c.src === env.src.id, tenus = (P.cercueils || []).filter(mien);
  P.cercueils = (P.cercueils || []).filter(c => !mien(c));
  for (const c of tenus) {
    const h = c.hote != null && obj(P, c.hote);
    if (!h || h.zone !== 'exil') continue;
    const n = yield* metEnJeu(P, h.id, h.prop, {engage: true}), o = n != null && obj(P, n);
    if (!o || o.zone !== 'champ') continue;
    Object.keys(c.marq).forEach(k => { if (c.marq[k] > 0) poseMarqueurs(P, o, k, c.marq[k] - (/^(loyaute|defense)$/.test(k) ? o.marq[k] || 0 : 0), o); });
    for (const id of c.auras) {
      const a = obj(P, id);
      if (a && a.zone === 'exil' && correspondBase(P, o, a.def.aura, a, a.prop)) yield* metEnJeu(P, id, a.prop, {attache: o.id});
    }
  }
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* —— Frankenstein's Monster —————————————————————————————————————————————— */

/* « Exile X creature cards from your graveyard. If you can't, put ~ into its owner's graveyard. For each, it enters with an additional +2/+0, +1/+1, or +0/+2 counter ». */
const CADAVRES = ['p2p0', '+1/+1', 'p0p2'], CADAVRES_LUS = ['+2/+0', '+1/+1', '+0/+2'];
payeAvantEntree = (g => function* (P, id, j, pa) {
  if (!pa.cadavres) return yield* g(P, id, j, pa);
  const x = obj(P, id).x || 0, ids = P.joueurs[j].cimetiere.filter(k => k !== id && obj(P, k).def.types.includes('creature'));
  if (ids.length < x) return false;
  const pris = x ? yield* choisitCartes(P, j, ids, x, msg('qv.exiler'), 'cartes', x) : [], recus = {};
  pris.forEach(k => deplace(P, k, 'exil'));
  for (let k = 0; k < pris.length; k++) { const m = CADAVRES[yield* choisitUn(P, j, CADAVRES_LUS, msg('q.quelMarqueur'), 1, id)]; recus[m] = (recus[m] || 0) + 1; }
  P.cartes[obj(P, id).cid].cadavres = recus;
  return true;
})(payeAvantEntree);
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const n = yield* g(P, id, ctrl, opts), o = n != null && obj(P, n), k = o && P.cartes[o.cid];
  if (k && k.cadavres) { const m = k.cadavres; delete k.cadavres; for (const genre in m) poseMarqueurs(P, o, genre, m[genre], o); }
  return n;
})(metEnJeu);

/* —— Unpredictable Cyclone ——————————————————————————————————————————————— */

/* La carte recyclée se retient le temps que sa pioche se résolve : c'est elle, la source du remplacement. */
const PAR_RECYCLAGE = 'Activated.Cycling+nonLand';
resoudre = (g => function* (P, item) {
  P.recyclage = item.cycle && item.lki && !item.lki.def.types.includes('land') ? item.lki : null;
  yield* g(P, item);
  P.recyclage = null;
})(resoudre);
formePioche = (g => function (face, r) { return g(face, r.ValidCause === PAR_RECYCLAGE ? {...r, ValidCause: undefined} : r); })(formePioche);
conditionForge = (g => function (P, t, env) { return (t.ValidCause !== PAR_RECYCLAGE || !!P.recyclage) && g(P, t, env); })(conditionForge);
const partageRecyclee = (P, o) => !!P.recyclage && o.def.types.some(x => P.recyclage.def.types.includes(x));
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  return p === 'sharesCardTypeWith ReplacedSource' ? partageRecyclee(P, o) : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
const RECYCLEE_A_JOUER = 'Remembered.PartageRecyclee';
definisEtendus = (g => function (P, v, env) {
  if (v !== RECYCLEE_A_JOUER) return g(P, v, env);
  return forgeDefinis(P, 'Remembered', env).filter(o => o && o.def && !o.def.types.includes('land') && partageRecyclee(P, o));
})(definisEtendus);
forgeSait('param', 'Draw.ValidCause');
forgeSait('filtre', 'sharesCardTypeWith ReplacedSource');
forgeSait('defini', RECYCLEE_A_JOUER);

/* —— Swirl the Mists ————————————————————————————————————————————————————— */

const DEFS_BRUMEES = new WeakMap();
/* Une définition dont chaque mot de couleur est devenu celui-là, relue une seule fois. */
function defBrumee(def, c) {
  const m = DEFS_BRUMEES.get(def) || {};
  DEFS_BRUMEES.set(def, m);
  if (!m[c]) {
    const vers = MOTS_COULEUR.find(x => x[0] === c)[1];
    m[c] = motsDuTexte(def, MOTS_COULEUR.map(x => x[1]).filter(x => x !== vers)).reduce((d, de) => defAuxMotsChanges(d, de, vers), def);
  }
  return m[c];
}
/* Tant que les brumes durent, les textes du champ et de la pile sont changés ; ils redeviennent les leurs quand elles se lèvent. */
function brumes(P) {
  const src = P.champ.map(id => obj(P, id)).filter(o => o.def.params && o.def.params.brumes && choixDe(P, o).couleur).pop();
  if (!src && !P.brumees) return;
  const c = src ? choixDe(P, src).couleur : null;
  P.brumees = !!src;
  const objets = [...P.champ, ...P.pile.filter(it => it.sort).map(it => it.id)].map(id => obj(P, id)).filter(Boolean);
  for (const o of objets) {
    const b = o.brume && o.def === o.brume.apres ? o.brume : null;
    if (b && b.c === c) continue;
    const avant = b ? b.avant : o.def, apres = c ? defBrumee(avant, c) : avant;
    o.brume = c && apres !== avant ? {avant, apres, c} : null;
    if (o.def === apres) continue;
    if (c && o.zone === 'pile') MOTS_COULEUR.filter(x => x[0] !== c).forEach(x => changeMotEnPile(P, o, x[1], MOTS_COULEUR.find(y => y[0] === c)[1]));
    o.def = apres; P.ver++;
  }
}
stabilise = (g => function* (P) { brumes(P); return yield* g(P); })(stabilise);
/* Une carte à deux faces se transforme d'après son vrai texte. */
transforme = (g => function (P, o) {
  if (o && o.brume && o.def === o.brume.apres) { o.def = o.brume.avant; o.brume = null; }
  return g(P, o);
})(transforme);
