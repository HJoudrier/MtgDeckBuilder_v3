/* =====================================================================
   js/forge/cartes/forgeDerniersE.js — Ce qu'une animation donne et reprend

   Lot F364. Une animation donnait des capacités, des déclencheurs et des
   statiques ; ces cartes lui demandent davantage :
   - un remplacement porté par l'objet, pour un tour ou pour toujours
     (Elemental Expressionist, Ethereal Grasp, Brittle Blast, Conductive
     Current) ;
   - une capacité qui s'accorde elle-même (Snarlfang Vermin) ;
   - une durée qui finit avec le prochain tour de son auteur (Stilt-Man) ;
   - une capacité qui se retire en se résolvant (Great Fang Chroniclers) ;
   - un bonus sans fin qui se calcule : l'excès de dégâts (Ravenous
     Pursuit), la force doublée (Mephidross Slime) ;
   - la face de départ qui revient (Lukamina).
   ===================================================================== */

/* —— Un remplacement porté par l'objet —————————————————————————————— */

/* Le drapeau évite de parcourir le champ à chaque question tant qu'aucune carte de la partie n'accorde rien. */
const REMPL_PORTES = {vus: false};
FORGE_API.Animate.prepare = (p => function (t, op) { return prepareRemplPorte(p, this, t, op); })(FORGE_API.Animate.prepare);
FORGE_API.AnimateAll.prepare = (p => function (t, op) { return prepareRemplPorte(p, this, t, op, true); })(FORGE_API.AnimateAll.prepare);
/* `neuve` : la lecture d'avant ignore le remplacement au lieu de le tenir ; sa réponse ne vaut rien. */
function prepareRemplPorte(p, soi, t, op, neuve) {
  if (!t.Replacements || !op || !op.face) return !p || p.call(soi, t, op);
  if (!neuve && (!p || p.call(soi, t, op))) return true;
  /* Les lectures d'avant ont pu laisser leurs essais manqués sur l'opération : ils primeraient à l'exécution. */
  delete op.entreesDues; delete op.remplPoses;
  const l = String(t.Replacements).split(',').map(n => n.trim()).filter(Boolean).map(n => op.face.svars[n] && forgeTable(op.face.svars[n]))
    .map(r => r && {forme: formeRemplacement(op.face, {...r, ActiveZones: undefined}), t: r, face: op.face});
  if (!l.length || l.some(x => !x || !/^(untap|exil|quantite|prevention)$/.test(x.forme || ''))) return false;
  if (p && !p.call(soi, {...t, Replacements: undefined}, op)) return false;
  op.remplPortes = l;
  REMPL_PORTES.vus = true;
  return true;
}
for (const api of ['Animate', 'AnimateAll'])
  FORGE_API[api].gen = (g => function* (P, t, env) { yield* g(P, env.op.remplPortes ? {...t, Replacements: undefined} : t, env); })(FORGE_API[api].gen);
forgeSait('param', 'AnimateAll.Replacements');

animeForge = (g => function (P, objets, t, env) {
  const op = env.op || {};
  /* La capacité qui s'accorde elle-même se compile quand elle sert, un étage à la fois. */
  if (op.accordeTard && !op.accorde) accordeAnimation(t, op);
  g(P, objets, t, env);
  if (op.remplPortes) objets.filter(o => o && o.j == null && !o.lki && o.anime && o.anime.length).forEach(o => { o.anime[o.anime.length - 1].remplacements = op.remplPortes; P.ver++; });
})(animeForge);
accordeAnimation = (g => function (t, op) {
  const cle = [op.face && op.face.nom, t.Abilities, t.Triggers, t.staticAbilities].join('|');
  if (ACCORDS_EN_COURS.has(cle)) { op.accordeTard = true; return true; }
  return g(t, op);
})(accordeAnimation);

const remplacementsPortes = o => (o.anime || []).flatMap(a => a.remplacements || []);
/* Hors du champ, seul le sort qui se résout ou qui attend sur la pile agit : « if this spell would deal damage ». */
remplacementsEnJeu = (g => function (P) {
  const r = g(P);
  if (!REMPL_PORTES.vus) return r;
  const plus = [];
  for (const id of new Set([...P.champ, ...P.pile.map(x => x.id), ...(P.itemRes ? [P.itemRes.id] : [])])) {
    const o = obj(P, id);
    if (o && o.anime) remplacementsPortes(o).forEach(x => plus.push({src: o, r: x}));
  }
  return plus.length ? r.concat(plus) : r;
})(remplacementsEnJeu);
deplace = (g => function (P, id, vers, opts) {
  const o = REMPL_PORTES.vus ? obj(P, id) : null;
  if (o && o.zone === 'champ' && !/^(exil|cimetiere|champ)$/.test(vers) && remplacementsPortes(o).some(r => r.forme === 'exil' && r.t.ExcludeDestination === 'Exile')) vers = 'exil';
  return g(P, id, vers, opts);
})(deplace);

/* —— Jusqu'à la fin de votre prochain tour ——————————————————————————— */

finForge = (g => function (t, env) { return t.Duration === 'UntilTheEndOfYourNextTurn' ? {fin: 'finProchainTour', par: env.ctrl} : g(t, env); })(finForge);
/* Le nettoyage du tour où l'effet est posé ne compte pas : la première fin de tour de l'auteur, plus tard, le lève. */
animeForge = (g => function (P, objets, t, env) {
  g(P, objets, t, env);
  if (t.Duration === 'UntilTheEndOfYourNextTurn') objets.forEach(o => { const a = o && o.anime && o.anime[o.anime.length - 1]; if (a) a.poseAu = P.tour; });
})(animeForge);
finDuTour = (g => function (P) {
  g(P);
  leveDureesObjets(P, m => m.fin === 'finProchainTour' && m.par === P.actif && (m.poseAu == null || m.poseAu < P.tour));
})(finDuTour);

/* —— Une capacité qui se retire ————————————————————————————————————— */

/* « Then this creature loses this ability » : l'opération qui se résout est celle de la capacité, qui la porte. */
const seRetire = t => t.RemoveThisAbility === 'True' && !t.RevertCost && !t.RemoveEnchantmentTypes && (t.Defined || 'Self') === 'Self' && t.Duration === 'Permanent';
FORGE_API.Animate.prepare = (p => function (t, op) { return p.call(this, seRetire(t) ? {...t, RemoveThisAbility: undefined} : t, op); })(FORGE_API.Animate.prepare);
FORGE_API.Animate.gen = (g => function* (P, t, env) {
  if (!seRetire(t)) return yield* g(P, t, env);
  const o = env.src && !env.src.lki ? obj(P, env.src.id) : null;
  if (o && o.zone === 'champ') { (o.opsPerdues = o.opsPerdues || []).push(env.op); P.ver++; }
})(FORGE_API.Animate.gen);
activationInterdite = (g => function (P, j, o, k) {
  return (!!o.opsPerdues && !!k.effet && (k.effet.ops || []).some(x => o.opsPerdues.includes(x))) || g(P, j, o, k);
})(activationInterdite);
forgeSait('param', 'Animate.RemoveThisAbility');

/* —— Un bonus sans fin qui se calcule ——————————————————————————————— */

/* Doubler pour toujours : la force d'un objet hors du champ est celle qui est imprimée, avec ce que la carte a déjà gagné. */
const BONUS_CALCULE = /^(Double|[+]Excess)$/;
FORGE_API.Pump.prepare = (p => function (t, op) {
  if (t.Duration !== 'Perpetual' || (!BONUS_CALCULE.test(t.NumAtt || '') && !BONUS_CALCULE.test(t.NumDef || ''))) return p.call(this, t, op);
  return p.call(this, {...t, NumAtt: '1', NumDef: '1'}, op);
})(FORGE_API.Pump.prepare);
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'Perpetual' || t.NumAtt !== 'Double') return yield* g(P, t, env);
  const zones = String(t.PumpZone || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]);
  /* La carte morte est retenue par son instantané : c'est elle, là où elle est arrivée, qui double. */
  const l = [...new Set(objetsForge(P, t, env, 'Targeted').filter(o => o && o.j == null).map(o => o.lki || !obj(P, o.id) ? obj(P, suit(P, o.id)) : o))];
  for (const o of l.filter(x => x && zones.includes(x.zone))) {
    const k = P.cartes[o.cid], b = k.perpetuel || {f: 0, e: 0};
    k.perpetuel = {f: b.f * 2 + (+o.def.force || 0), e: b.e * 2 + (+o.def.endurance || 0)};
    o.perpetuel = k.perpetuel; P.ver++;
  }
})(FORGE_API.Pump.gen);

/* —— Redevenir ce qu'on était ——————————————————————————————————————— */

/* « Unspecialize » : la carte reprend sa face de départ, là où elle est. */
FORGE_API.Specialize.gen = (g => function* (P, t, env) {
  const o = env.src && obj(P, env.src.id), k = o && P.cartes[o.cid], avant = k && k.def;
  yield* g(P, t, env);
  if (k && k.def !== avant && !k.defAvantSpec) k.defAvantSpec = avant;
})(FORGE_API.Specialize.gen);
FORGE_API.SetState.prepare = (p => (t, op) => t.Mode === 'Unspecialize' || p(t, op))(FORGE_API.SetState.prepare);
FORGE_API.SetState.gen = (g => function* (P, t, env) {
  if (t.Mode !== 'Unspecialize') return yield* g(P, t, env);
  for (const x of forgeDefinis(P, t.Defined || 'Self', env).filter(y => y && y.j == null)) {
    const o = x.lki || !obj(P, x.id) ? obj(P, suit(P, x.id)) : x, k = o && P.cartes[o.cid];
    if (!k || !k.defAvantSpec) continue;
    k.def = k.defAvantSpec; k.defAvantSpec = null;
    if (!o.faceCachee) o.def = k.def;
    if (t.RememberChanged === 'True') retiensForge(env.ctx, o.id);
    P.ver++;
  }
})(FORGE_API.SetState.gen);
forgeValeurs('SetState.Mode', (g => v => v === 'Unspecialize' || (typeof g === 'function' ? g(v) : Array.isArray(g) ? g.includes(v) : g instanceof Set ? g.has(v) : true))(FORGE_VALEURS['SetState.Mode']));
forgeSait('param', 'SetState.RememberChanged');
