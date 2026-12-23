/* =====================================================================
   js/forge/lecture/forgeExprK.js — Les comptes qui valaient toujours zéro

   Lot F338. Un audit a évalué toutes les expressions des cartes dites
   complètes : une centaine tombait dans le « sinon 0 » de
   `forgeExpression()`, parce que la couverture range une expression sous
   sa famille (`Count$Landfall`) sans regarder ses arguments
   (`Landfall.3.1`). Elles se lisent ici :
   - `Landfall.a.b`, `Revolt.a.b`, `Night.a.b`, `wasCastFromYourHandByYou.a.b` ;
   - plusieurs zones réunies (`ValidBattlefield,Graveyard Elf.YouCtrl`) ;
   - le mana d'une sorte de source (`CastTotalManaSpent Treasure`, `Snow`) ;
   - ce qu'on contrôlait en lançant le sort
     (`LastStateBattlefieldWithFallback Faerie.YouCtrl`) ;
   - les marqueurs posés ce tour, par qui et sur quoi ; les sources qui ont
     infligé des dégâts, à qui ;
   - les sortes de marqueurs, les tours en plus, le plus riche adversaire,
     la seconde couleur la plus répandue, les Gobelins dévorés.
   ===================================================================== */

/* —— Ce que le tour doit retenir ———————————————————————————————————————————————— */

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'marqueur' && e.id != null) {
    const s = e.source != null ? obj(P, e.source) || P.lkis.get(e.source) : null, o = obj(P, e.id);
    /* Sans source nommée, c'est le contrôleur qui a posé (un marqueur d'entrée). */
    if (o) { const h = histoire(P); (h.poses = h.poses || []).push({id: e.id, genre: e.genre, n: e.n || 0, par: s ? s.ctrl : o.ctrl}); }
  }
  if (e.t === 'sacrifie' && P.devoration) P.devoration.push(e.lki || P.lkis.get(e.id));
})(noteHistorique);
infligeUnePart = (g => function (P, src, cible, n, combat) {
  const r = g(P, src, cible, n, combat);
  if (r > 0 && src && src.id != null && cible) { const h = histoire(P); (h.coups = h.coups || []).push({src: src.id, j: cible.j, id: cible.j == null ? cible.id : null, n: r, combat: !!combat}); }
  return r;
})(infligeUnePart);
const presentOuParti = (P, id) => obj(P, id) || P.lkis.get(id) || null;
/* Les coups du tour dont la source et la victime répondent aux filtres. */
function coupsDuTour(P, deQui, aQui, env) {
  const juge = (o, f) => !!o && forgeValideObjet(P, o, f, env.src, env.ctrl, env);
  return (histoire(P).coups || []).filter(c => juge(presentOuParti(P, c.src), deQui) &&
    (aQui === 'Any' || (c.j != null ? aQui.split(',').some(f => forgeValideJoueur(P, c.j, f, env.ctrl, env)) : juge(presentOuParti(P, c.id), aQui))));
}

/* Le mana d'un entretien cumulatif se compte par couleur (Balduvian Fallen). */
paieMana = (g => function (P, j, cout, x, pour) {
  if (!P.cumulEn || (pour && !pour.cumul)) return g(P, j, cout, x, pour);
  const q = {cumul: true}, r = g(P, j, cout, x, q);
  if (r) P.cumulMana = q.depense || {};
  return r;
})(paieMana);
OPS.devore = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), l = P.devoration = [];
  try { yield* g(P, op, ctx); } finally { P.devoration = null; }
  if (s && !s.lki) s.devoresL = l.filter(Boolean);
})(OPS.devore);
demarreTourEnPlus = (g => function (P, entree) {
  const J = P.joueurs[P.actif];
  J.toursEnPlusPris = (J.toursEnPlusPris || 0) + 1;
  return g(P, entree);
})(demarreTourEnPlus);

/* Ce qu'un sort devra savoir de l'instant où il a été lancé, compté avant que rien ne change. Une expression qui parle
   des cibles n'a pas encore de réponse : elle se comptera à la résolution. */
const AU_LANCEMENT = /LastStateBattlefieldWithFallback ([^$|/]+)(?=$|[/|])/;
function comptesAuLancement(P, s) {
  const op = s.def.sort && s.def.sort.ops[0], sv = op && op.face && op.face.svars, r = {};
  for (const v of Object.values(sv || {})) {
    const m = AU_LANCEMENT.exec(v);
    if (m && !/Target/.test(m[1])) r[m[1].trim()] = compteChamp(P, m[1].trim(), {src: s, ctrl: s.ctrl, ctx: {cibles: [], memo: [], memoJ: []}, op: {}});
  }
  return r;
}
const compteChamp = (P, f, env) => objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, f, env.src, env.ctrl, env)).length;

/* —— Les comptes ———————————————————————————————————————————————————————————————— */

const PLUSIEURS_ZONES = /^Valid((?:Battlefield|Graveyard|Hand|Library|Exile|Command)(?:,(?:Battlefield|Graveyard|Hand|Library|Exile|Command))+) ([^$]+)(?:\$(\w+))?$/;
const VRAI_OU_FAUX = {
  Landfall: (P, env) => exprEtendue(P, 'Count', 'Landfall', env) > 0,
  Revolt: (P, env) => !!(histoire(P).revolte || {})[env.ctrl],
  Night: P => P.jourNuit === 'nuit',
  wasCastFromYourHandByYou: (P, env) => !!env.src && forgeValideObjet(P, env.src, 'Card.wasCastFromYourHandByYou', env.src, env.ctrl, env, true)
};
/* `undefined` : ce n'est pas d'ici. */
function compteK(P, q, env) {
  const {src, ctrl} = env, J = P.joueurs[ctrl];
  let m;
  if ((m = /^(\w+)\.[^.]+\.[^.]+$/.exec(q)) && Object.hasOwn(VRAI_OU_FAUX, m[1])) return siSinon(P, q, VRAI_OU_FAUX[m[1]](P, env), env);
  if ((m = PLUSIEURS_ZONES.exec(q)))
    return agregeForge(P, m[1].split(',').flatMap(z => objetsZone(P, ZONES_FORGE[z])).filter(o => forgeValideObjet(P, o, m[2], src, ctrl, env)), m[3]);
  if ((m = /^CastTotalManaSpent (\w+)$/.exec(q))) return (((src && src.lance && src.lance.manaDe) || (src && src.manaDe) || {})[m[1].toLowerCase()]) || 0;
  if ((m = /^LastStateBattlefieldWithFallback ([^$]+)$/.exec(q))) {
    const c = src && src.lanceeEn && src.lanceeEn.comptes;
    return c && c[m[1].trim()] != null ? c[m[1].trim()] : compteChamp(P, m[1], env);
  }
  if ((m = /^CountersAddedThisTurn (\w+) (You|Player) (.+)$/.exec(q))) {
    const genre = m[1] === 'Any' ? null : genreMarqueur(m[1]);
    return (histoire(P).poses || []).filter(x => (!genre || x.genre === genre) && (m[2] === 'Player' || x.par === ctrl) &&
      forgeValideObjet(P, presentOuParti(P, x.id), m[3], src, ctrl, env)).reduce((s, x) => s + x.n, 0);
  }
  if ((m = /^NumDamageThisTurn (\S+) (\S+)$/.exec(q)) && m[1] !== 'Card') return new Set(coupsDuTour(P, m[1], m[2], env).map(c => c.src)).size;
  if ((m = /^NonCombatDamageThisTurn (\S+) (\S+)$/.exec(q))) return coupsDuTour(P, m[1], m[2], env).filter(c => !c.combat).reduce((s, c) => s + c.n, 0);
  if ((m = /^DifferentCounterKinds_(.+)$/.exec(q)) && m[1] !== 'Card.Self')
    return new Set(objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, m[1], src, ctrl, env)).flatMap(o => Object.keys(o.marq).filter(k => o.marq[k] > 0))).size;
  if ((m = /^SecondMostProminentColor (.+)$/.exec(q))) {
    const l = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, m[1], src, ctrl, env));
    return ['W', 'U', 'B', 'R', 'G'].map(c => l.filter(o => car(P, o).couleurs.includes(c)).length).sort((a, b) => b - a)[1];
  }
  if ((m = /^TriggeredPayingMana\.([WUBRG](?:\.[WUBRG])*)$/.exec(q))) return m[1].split('.').reduce((s, c) => s + ((((env.ctx || {}).evt || {}).mana || {})[c] || 0), 0);
  if ((m = /^ManaPool:(\w+)$/.exec(q)) && LETTRE_COULEUR[majuscule(m[1])]) return J.pool[LETTRE_COULEUR[majuscule(m[1])]] || 0;
  if ((m = /^Devoured Card\.(\w+)$/.exec(q))) return ((src && (presentOuParti(P, src.id) || src).devoresL) || []).filter(o => o.sousTypes.includes(m[1].toLowerCase()) || o.changelin).length;
  if ((m = /^ValidCommand Effect\.YouCtrl\+named(.+)$/.exec(q)) && m[1] !== 'ApproachingSuns') return effetsNommes(P, ctrl, m[1]).length;
  switch (q) {
    case 'CardCounters.ALL': return src ? Object.values(src.marq || {}).reduce((a, b) => a + b, 0) : 0;
    case 'ImprintedSize': return empreinteDe(P, env.ctx, src).length;
    case 'OppGreatestLifeTotal': return Math.max(0, ...adversaires(P, ctrl).map(j => P.joueurs[j].vie));
    case 'YourExtraTurns': return J.toursEnPlusPris || 0;
    case 'ColorsColorIdentity': return identiteJoueur(P, ctrl).length;
    case 'TriggeredCardManaCost': return caracForge(P, objetEvt(P, env.ctx || {}), 'CardManaCost');
    case 'CardPower/Minus.Count$CardBasePower': return src ? caracForge(P, src, 'CardPower') - caracForge(P, src, 'CardBasePower') : 0;
    case 'CommanderCastFromCommandZone': { const o = P.coutDe || src; return o ? P.joueurs[o.prop != null ? o.prop : ctrl].taxe[o.cid] || 0 : 0; }
  }
  return undefined;
}
exprEtendue = (g => function (P, tete, q, env) {
  const n = tete === 'Count' ? compteK(P, q, env) : undefined;
  return n !== undefined ? n : g(P, tete, q, env);
})(exprEtendue);

/* « For each time it's been cast from the command zone » (Myth Unbound) : le compte porte sur le sort dont on calcule le coût. */
coutsForge = (g => function (P, j, o, ...r) {
  const avant = P.coutDe;
  P.coutDe = o;
  try {
    const [plus, moins] = g(P, j, o, ...r);
    /* « {1} less for each of the chosen colors it is » (Seal of the Guildpact). */
    const sceaux = statiquesMode(P, 'ReduceCost').filter(({src, s}) => s.t.Relative === 'True' && src.ctrl === j && s.face.svars[s.t.Amount] === 'Count$HasNumChosenColors.OriginalHost');
    return [plus, moins + sceaux.reduce((n, {src}) => n + (choixDe(P, src).couleurs || []).filter(c => o.def.couleurs.includes(c)).length, 0)];
  } finally { P.coutDe = avant; }
})(coutsForge);

/* —— Des effets qu'on compte et qu'on retire ———————————————————————————————————— */

/* `Coolness Badge` (Rainbow Dash), `Wandering Effect` (Yidaro) : l'effet ne fait rien, son nombre seul importe. */
const effetsNommes = (P, j, nom) => (P.effets || []).filter(e => e.ctrl === j && e.nom === nom);
FORGE_API.ChangeZoneAll.gen = (g => function* (P, t, env) {
  const m = t.Origin === 'Command' && /^Effect\.YouCtrl\+named(.+)$/.exec(t.ChangeType || '');
  if (!m) return yield* g(P, t, env);
  effetsNommes(P, env.ctrl, m[1]).forEach(e => finEffet(P, e));
})(FORGE_API.ChangeZoneAll.gen);

/* —— Un X que la carte fixe elle-même —————————————————————————————————————————— */

/* « Pay half your life, rounded up » (Murderous Betrayal), « pay 3 life for each velocity counter » (Tornado) : le script l'écrit
   `PayLife<X>` et donne X à part. Ce X ne se choisit pas ; le prix devient un nombre avant qu'on juge s'il est payable. */
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k);
  if (!r || r.genre !== 'activee' || !r.cout || !aCoutX(r.cout) || (r.cout.mana && r.cout.mana.x)) return r;
  const op = r.effet && r.effet.ops && r.effet.ops[0], v = op && op.face && op.face.svars && op.face.svars.X;
  if (!v || !/^(Count|PlayerCount\w*)\$/.test(v) || /xPaid|ChosenNumber/.test(v)) return r;
  return {...r, cout: coutResolu(r.cout, Math.max(0, forgeNombre(P, 'X', {face: op.face, src: o, ctrl: j, ctx: {cibles: [], memo: [], memoJ: []}, op})), o)};
})(capaciteReduite);

/* —— Le total de plusieurs cartes ————————————————————————————————————————————— */

/* « X is the total power of the exiled cards » (Stitcher Geralf), « the total mana value of the targets » : Forge additionne sur toutes
   les cartes désignées ; on ne lisait que la première. */
exprEtendue = (g => function (P, tete, q, env) {
  if (/^(Remembered|Targeted|ParentTargeted)$/.test(tete) && /^Card(Power|Toughness|ManaCost)$/.test(q) && env.ctx) {
    const l = (tete === 'Remembered' ? (env.ctx.memo || []).map(id => passeOuPresent(P, id)) : ciblesForge(P, env, tete === 'ParentTargeted')).filter(o => o && o.j == null);
    if (l.length > 1) return l.reduce((s, o) => s + (caracForge(P, o, q) || 0), 0);
  }
  return g(P, tete, q, env);
})(exprEtendue);
