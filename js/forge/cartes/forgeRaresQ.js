/* =====================================================================
   js/forge/cartes/forgeRaresQ.js — Ce qui vient d'arriver, et quelques gestes rares

   Lot F345.
   - des évènements que le moteur ne disait pas : la manifestation d'effroi
     (Paranormal Analyst), le duel (Neyith of the Dire Hunt), les indices
     collectés (Evidence Examiner), l'entraînement (Savior of Ollenbock),
     les dégâts prévenus (Selfless Squire) ;
   - `TriggeredCounterMap$` : « one of each of those kinds of counters »
     (Aragorn, Company Leader, Bold Plagiarist, Captain Marvel) ;
   - `IsSingleTarget$`, `TargetsValid$` d'un sort ou d'une capacité (Bill
     Potts) et la cause d'une défausse groupée (Pure Intentions) ;
   - `Block` : une créature déclarée bloqueuse après coup (Balduvian
     Warlord, False Orders, Noble Ox) ;
   - `RevealChosen` : révéler ce qu'on avait choisi en secret (Guardian
     Archon, A Killer Among Us) ;
   - des nombres et des mises (Menacing Ogre, Goblin Game, Illicit Auction).
   ===================================================================== */

/* —— Des évènements de plus —————————————————————————————————————————————————— */

forgeMode('ManifestDread', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'effroi' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));
forgeMode('CollectEvidence', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'indices' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));
forgeMode('FightOnce', ['ValidCard'], (P, t, e, s, env) => e.t === 'duel' && e.ids.some(id => valideOuRien(P, passeOuPresent(P, id), t.ValidCard, s, env)));
forgeMode('Trains', ['ValidCard'], (P, t, e, s, env) => e.t === 'entraine' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));
forgeMode('DamagePreventedOnce', ['ValidTarget'], (P, t, e, s, env) => e.t === 'previent' && joueurOuRien(P, e.joueur, t.ValidTarget, s, env));
/* Les cartes qu'un évènement nomme lui-même : celles que l'effroi a mises au cimetière. */
definisEtendus = (g => function (P, v, env) {
  const e = env && env.ctx && env.ctx.evt;
  return v === 'TriggeredCards' && e && e.t === 'effroi' ? objetsDeIds(P, e.ids) : g(P, v, env);
})(definisEtendus);

forgeSait('param', 'PutCounter.Training');
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.Training === 'True' && env.src && env.src.zone === 'champ') emet(P, {t: 'entraine', id: env.src.id});
})(FORGE_API.PutCounter.gen);

/* Ce qu'un dégât perd en route a été prévenu ; ce qu'on détourne est encore compté chez un autre. */
infligeDegats = (g => function (P, src, cible, n, ...r) {
  const fait = g(P, src, cible, n, ...r);
  if (cible && cible.j != null && src && n > (fait || 0) && !P.joueurs[cible.j].elimine) emet(P, {t: 'previent', joueur: cible.j, n: n - (fait || 0)});
  return fait;
})(infligeDegats);

/* —— Un marqueur de chaque sorte posée ———————————————————————————————————————— */

/* Plusieurs sortes posées ensemble font un seul déclenchement : les évènements
   suivants du même lot complètent la liste que le premier a ouverte, au lieu
   de déclencher à leur tour. */
FORGE_MODES.CounterPlayerAddedAll = (g => function (P, t, e, s, env) {
  if (e.t !== 'marqueur') return false;
  const w = forgeSousCapacite(env.face, t.Execute) || {};
  if (t.ValidObjectToSource) {
    const cause = obj(P, e.source), o = obj(P, e.id);
    if (!cause || !o || !forgeValideObjet(P, o, t.ValidObjectToSource, cause, cause.ctrl, env)) return false;
  }
  if (w.TriggeredCounterMap !== 'True') return g(P, t, e, s, env);
  const cle = 'CM|' + s.id + '|' + t.Execute, l = P._lot && P.cartesMarqueurs && P.cartesMarqueurs.lot === P._lot ? P.cartesMarqueurs : (P.cartesMarqueurs = {lot: P._lot, par: {}});
  const juge = g(P, t, e, s, env), cause = obj(P, e.source);
  if (juge) { l.par[cle] = {[e.genre]: e.n}; e.parSource = {...(e.parSource || {}), [s.id]: l.par[cle]}; return true; }
  /* Refusé parce que déjà vu dans ce lot, et non parce que l'objet ne répond pas. */
  if (l.par[cle] && (!t.ValidSource || (cause && joueurOuRien(P, cause.ctrl, t.ValidSource, s, env))) && valideOuRien(P, obj(P, e.id), t.ValidObject, s, env))
    l.par[cle][e.genre] = (l.par[cle][e.genre] || 0) + e.n;
  return false;
})(FORGE_MODES.CounterPlayerAddedAll);
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (t.TriggeredCounterMap !== 'True') return yield* g(P, t, env);
  const e = (env.ctx || {}).evt || {}, m = (e.parSource || {})[(env.src || {}).id] || (e.genre ? {[e.genre]: e.n} : {});
  const l = env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env);
  for (const o of l) if (o && o.j == null && o.zone === 'champ' && !o.lki) for (const k in m) poseMarqueurs(P, o, k, t.CounterMapValues ? forgeNombre(P, t.CounterMapValues, env) : m[k], env.src);
})(FORGE_API.PutCounter.gen);
FORGE_API.PutCounter.prepare = (p => function (t, op) { return t.TriggeredCounterMap === 'True' || !p || p.call(this, t, op); })(FORGE_API.PutCounter.prepare);
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'TriggeredObject' || !/^Valid /.test(q)) return g(P, tete, q, env);
  const e = (env.ctx || {}).evt || {}, o = e.id != null ? passeOuPresent(P, e.id) : null;
  return o && forgeValideObjet(P, o, q.slice(6), env.src, env.ctrl, env) ? 1 : 0;
})(exprEtendue);
forgeSait('expr', 'TriggeredObject$Valid');
forgeSait('param', 'PutCounter.TriggeredCounterMap', 'PutCounter.CounterMapValues', 'CounterPlayerAddedAll.ValidObjectToSource');

/* —— Un sort, une capacité, à une seule cible ————————————————————————————————— */

/* Les cibles de ce qu'on vient de lancer ou d'activer, sans doublon. */
function ciblesUniques(P, e) {
  const it = e.t === 'lance' ? P.pile.find(x => x.id === e.id) : [...P.pile].reverse().find(x => x.capacite && x.source === e.id && !x.copie);
  const vus = new Map();
  for (const ef of it ? it.effets : []) for (const c of ef.cibles.flat()) {
    const o = typeof c === 'object' ? c : obj(P, c);
    if (o) vus.set(o.j != null && o.id == null ? 'j' + o.j : o.id, o);
  }
  return [...vus.values()];
}
FORGE_MODES.SpellAbilityCast = (g => function (P, t, e, s, env) {
  if (t.IsSingleTarget !== 'True') return g(P, t, e, s, env);
  if ((e.t !== 'lance' && e.t !== 'active') || !g(P, {...t, ValidSA: String(t.ValidSA).replace(/\.YouCtrl/g, '')}, e, s, env)) return false;
  const l = ciblesUniques(P, e);
  return l.length === 1 && (!t.TargetsValid || (l[0].id != null && forgeValideObjet(P, l[0], t.TargetsValid, s, s.ctrl, env)));
})(FORGE_MODES.SpellAbilityCast);
forgeSait('param', 'SpellAbilityCast.IsSingleTarget', 'SpellAbilityCast.TargetsValid');

FORGE_MODES.DiscardedAll = (g => function (P, t, e, s, env) {
  if (t.ValidCause && (e.causeCtrl == null || !/^SpellAbility\.(OppCtrl|YouCtrl)$/.test(t.ValidCause) || (e.causeCtrl === s.ctrl) !== /YouCtrl/.test(t.ValidCause))) return false;
  return g(P, t, e, s, env);
})(FORGE_MODES.DiscardedAll);
forgeSait('param', 'DiscardedAll.ValidCause');

/* —— Bloquer après la déclaration ———————————————————————————————————————————— */

/* La créature bloque, même si l'attaquant n'était pas bloqué : « reselect ». Elle
   doit en être capable ; un attaquant frais bloqué l'est pour de bon. */
function poseBloc(P, b, a) {
  const cb = P.combat;
  if (!cb || !b || !a || !cb.attaquants.has(a.id) || b.zone !== 'champ' || !peutBloquer(P, b, a)) return false;
  if (cb.bloqueurs.has(b.id)) { if (!blocSupplementaire(P, cb, b.id, a.id)) return false; (cb.blocsSup.get(b.id) || cb.blocsSup.set(b.id, []).get(b.id)).push(a.id); }
  else { cb.bloqueurs.set(b.id, a.id); emet(P, {t: 'bloque', id: b.id}); }
  if (!cb.bloquesPar.has(a.id)) cb.bloquesPar.set(a.id, []);
  cb.bloquesPar.get(a.id).push(b.id);
  if (!cb.bloque.has(a.id)) { cb.bloque.add(a.id); emet(P, {t: 'estBloque', id: a.id, defenseur: cb.attaquants.get(a.id)}); }
  emet(P, {t: 'bloquePar', id: a.id, bloqueur: b.id});
  P.ver++;
  return true;
}
forgeEffet('Block', ['DefinedAttacker', 'DefinedBlocker'], function* (P, t, env) {
  const atts = forgeDefinis(P, t.DefinedAttacker, env).filter(o => o && o.j == null), blqs = forgeDefinis(P, t.DefinedBlocker, env).filter(o => o && o.j == null);
  for (const b of blqs) for (const a of atts) poseBloc(P, b, a);
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* —— Révéler un choix secret ————————————————————————————————————————————————— */

/* Le secret ne regarde que l'écran ; le coût, lui, se paie toujours, puisque le choix est fait depuis l'entrée. */
COUTS_B.RevealChosen = () => true;
forgeSait('cout', 'RevealChosen');
forgeSait('param', 'ChooseType.Secretly', 'ChoosePlayer.Secretly');

/* —— Des nombres en secret, des mises ————————————————————————————————————————— */

/* « Each player who chose the highest number… if you are one of those players » (Menacing Ogre) : les meneurs restent en mémoire. */
FORGE_API.ChooseNumber.gen = (g => function* (P, t, env) {
  if (t.ChooseNumberSubAbility) return yield* nombresSubis(P, t, env);
  yield* g(P, t, env);
  if (t.RememberHighest === 'True') env.ctx.memoJ.push(...(env.ctx.hauts || []).filter(j => !env.ctx.memoJ.includes(j)));
})(FORGE_API.ChooseNumber.gen);
/* Goblin Game : chacun subit son nombre, puis celui qui a dit le plus petit subit davantage. */
function* nombresSubis(P, t, env) {
  const min = forgeNombre(P, t.Min || 0, env), joueurs = joueursForge(P, t, env), nombres = {}, avant = env.ctx.memoJ;
  for (const j of joueurs) nombres[j] = min + (yield* choisitUn(P, j, Array.from({length: 20}, (_, k) => String(min + k)), msg('q.nombreSecret'), Math.min(3, Math.max(0, P.joueurs[j].vie - 2)), env.ctx.source));
  jn(P, 'jn.nombres', {liste: joueurs.map(j => `${P.joueurs[j].nom} ${nombres[j]}`).join(', ')});
  const bas = Math.min(...joueurs.map(j => nombres[j]));
  try {
    for (const j of joueurs) { env.ctx.memoJ = [j]; choixDe(P, env.src).nombre = nombres[j]; yield* joueSous(P, env, t.ChooseNumberSubAbility); }
    for (const j of t.Lowest ? joueurs.filter(x => nombres[x] === bas) : []) { env.ctx.memoJ = [j]; yield* joueSous(P, env, t.Lowest); }
  } finally { env.ctx.memoJ = avant; }
}
FORGE_API.ChooseNumber.prepare = (p => function (t, op) {
  return t.ChooseNumberSubAbility ? sousEffets(op, [t.ChooseNumberSubAbility, t.Lowest]) : !p || p.call(this, t, op);
})(FORGE_API.ChooseNumber.prepare);
forgeSait('param', 'ChooseNumber.RememberHighest', 'ChooseNumber.ChooseNumberSubAbility', 'ChooseNumber.Lowest');

/* Illicit Auction : on part de zéro, chacun à son tour peut surenchérir ; le dernier mieux-disant perd sa mise et prend l'objet. */
forgeEffet('BidLife', ['BidSubAbility'], function* (P, t, env) {
  let mise = P.miseOuverte || 0, tenant = env.ctrl, j = suivantVivant(P, env.ctrl);
  while (j !== tenant && mise < 40) {
    const options = [msg('qv.passeMise'), ...Array.from({length: 20}, (_, k) => String(mise + 1 + k))];
    const i = yield* choisitUn(P, j, options, msg('q.miseVie', {n: mise}), mise < 5 && P.joueurs[j].vie > mise + 8 ? 1 : 0, env.ctx.source);
    if (i > 0) { mise += i; tenant = j; jn(P, 'jn.mise', {jo: P.joueurs[j].nom, n: mise}); }
    j = suivantVivant(P, j);
  }
  const avant = env.ctx.memoJ;
  env.ctx.memoJ = [tenant]; choixDe(P, env.src).nombre = mise;
  try { yield* joueSous(P, env, t.BidSubAbility); } finally { env.ctx.memoJ = avant; }
}, (t, op) => { op.op = 'forge'; op.hostile = true; }, {prepare: (t, op) => sousEffets(op, [t.BidSubAbility])});
