/* =====================================================================
   js/forge/cartes/forgeRaresL.js — À l'abri d'un joueur, X annoncé avec un sacrifice

   Lot F336 :
   - la protection contre un joueur (Eon Frolicker, Courageous Resolve,
     Cliffside Rescuer), pour un permanent comme pour un joueur ;
   - un sort dont X se lit dans ce qu'on sacrifie ou renvoie (Nahiri's
     Sacrifice, Infernal Harvest) ;
   - les capacités prêtées une fois par tour (Mairsil) ;
   - un nom choisi par chaque joueur (Conundrum Sphinx) ;
   - l'échange d'Auras (Arcanum Wings) ;
   - des comptes : modes choisis (Riku), meilleur dé (Farideh), types notés
     (Volo), blessures en trop, toxique d'une carte choisie.
   ===================================================================== */

/* —— La protection contre un joueur ————————————————————————————————————————————— */

const MOT_PROT_JOUEUR = /Protection:Player\.(OpponentOf )?PlayerUID_ChosenPlayerUID:[^&]*&?\s*/i;
/* Contre qui, au moment où l'effet se résout ; `null` si le texte ne parle pas d'un joueur. */
function protegeDeQui(P, t, env) {
  const m = MOT_PROT_JOUEUR.exec(t.KW || '');
  if (!m) return null;
  const l = forgeDefinis(P, t.DefinedKW || 'You', env).map(x => joueurDe(x)).filter(j => j != null);
  return m[1] ? [...new Set(l.flatMap(j => adversaires(P, j)))] : l;
}
/* Une modification d'objet, dont la durée se lève avec les autres. */
pompeForge = (g => function (P, objets, t, env) {
  const de = protegeDeQui(P, t, env);
  if (!de) return g(P, objets, t, env);
  const fin = finForge(t, env) || {fin: 'tour'};
  objets.filter(o => o && o.zone === 'champ' && !o.lki).forEach(o => { o.mods.push({f: 0, e: 0, mots: MOT.PROTECTION, protDe: de, ...fin}); P.ver++; });
  const KW = t.KW.replace(MOT_PROT_JOUEUR, '').trim();
  if (KW || t.NumAtt || t.NumDef) g(P, objets, {...t, KW: KW || undefined, DefinedKW: undefined}, env);
})(pompeForge);
protegeFiltre = (g => function (P, o, src) {
  return g(P, o, src) || (!!src && src.j == null && !!o.mods && o.mods.some(m => m.protDe && m.protDe.includes(src.ctrl)));
})(protegeFiltre);

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  const de = protegeDeQui(P, t, env);
  if (de) joueursPompe(P, t, env).forEach(j => {
    const fd = finForge(t, env) || {fin: 'tour'};
    (P.joueurs[j].protDe = P.joueurs[j].protDe || []).push({de, par: env.ctrl, tour: P.tour, fin: fd.fin === 'prochainTour' ? 'prochain' : 'tour'});
  });
  yield* g(P, t, env);
})(FORGE_API.Pump.gen);
const joueurProtegeContre = (P, j, ctrl) => (P.joueurs[j].protDe || []).some(p => p.de.includes(ctrl));
debutDuTour = (g => function (P) {
  g(P);
  P.joueurs.forEach(J => { if (J.protDe) J.protDe = J.protDe.filter(p => p.fin === 'tour' ? P.tour === p.tour : !(p.par === P.actif && P.tour > p.tour)); });
})(debutDuTour);
ciblesLegales = (g => function (P, slot, src, ctrl, couleurs) {
  return g(P, slot, src, ctrl, couleurs).filter(c => !(c && typeof c === 'object' && c.j != null && joueurProtegeContre(P, c.j, ctrl)));
})(ciblesLegales);
cibleEncoreLegale = (g => function (P, cand, slot, src, ctrl, couleurs) {
  return !(cand && typeof cand === 'object' && cand.j != null && joueurProtegeContre(P, cand.j, ctrl)) && g(P, cand, slot, src, ctrl, couleurs);
})(cibleEncoreLegale);
degatsApresPrevention = (g => function (P, src, cible, n, combat) {
  return cible && cible.j != null && src && joueurProtegeContre(P, cible.j, src.ctrl) ? 0 : g(P, src, cible, n, combat);
})(degatsApresPrevention);
forgeSait('kwval', 'protection:player.playeruid_chosenplayeruid:chosenplayername', 'protection:player.opponentof playeruid_chosenplayeruid:all opponents of chosenplayername');

/* —— Un X que le coût fixe ————————————————————————————————————————————————————— */

/* « Sacrifice an artifact or creature with mana value X », « return X Swamps » : X n'est pas du mana, et les cibles en dépendent. Une façon de
   lancer par valeur payable, comme pour un coût alternatif qui annonce X (js/forge/cartes/forgeInstantsE.js) ; la façon ordinaire disparaît. */
capaciteForge = (g => function (def, face, t, jetons) {
  const m = t.SP && t.DividedAsYouChoose === 'X' && /xPaid/.test(face.svars.X || '') && /^([^<]*?)\s*((?:Sac|Return)<(?:1\/[^>]*cmcEQX[^>]*|X\/[^>]*)>)$/.exec(t.Cost || '');
  if (!m) return !(t.AB && t.Announce === 'X' && /cmcEQX/.test(t.Cost || '')) && g(def, face, t, jetons);
  if (!g(def, face, {...t, Cost: m[1], Announce: undefined}, jetons)) return false;
  def.coutAnnonce = m[2];
  def.coutsAuChoix = [];
  def.sort.cibles.forEach(sl => { sl.auPlusX = true; });
  return true;
})(capaciteForge);
variantesEtendues = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  const c0 = o.def.coutAnnonce;
  if (!c0) return;
  const valeurs = /^Return/.test(c0) ? champDe(P, j).map((_, i) => i + 1) : [...new Set(champDe(P, j).map(mvDe))].filter(n => n > 0).sort((a, b) => a - b);
  for (const n of valeurs) {
    const c = coutForge(c0.replace(/cmcEQX/g, 'cmcEQ' + n).replace('<X/', '<' + n + '/'));
    if (c) essaie('altX' + n, coutSort(P, j, o, depuis), fusionAutres(o.def.coutSup, autresCout(c.cout)));
  }
})(variantesEtendues);
/* Chaque cible reçoit au moins une blessure (règle 601.2d) : pas plus de cibles que de blessures. */
choisitCibles = (g => function* (P, j, src, slots, couleurs, extra) {
  const m = src && slots.some(sl => sl.auPlusX) && /^altX(\d+)$/.exec(src.varianteLance || '');
  return yield* g(P, j, src, m ? slots.map(sl => ({...sl, maxExpr: null, max: +m[1]})) : slots, couleurs, extra);
})(choisitCibles);
forgeSait('param', 'DealDamage.Announce');
forgeValeurs('DealDamage.Announce', ['Exiled', 'X']);

/* —— Prêtées une fois par tour ————————————————————————————————————————————————— */

/* Mairsil, the Pretender : la même capacité, bornée à une activation par tour ; la copie est unique, sans quoi la limite ne se retrouverait pas. */
capacitesAccordees = (g => function (P, o) {
  const r = g(P, o);
  if (!r.length || !statiquesMode(P, 'Continuous').some(x => x.s.t.GainsAbilitiesLimitPerTurn === '1' && viseForge(P, x.src, x.s, o))) return r;
  return r.map(k => k.genre !== 'activee' && k.genre !== 'mana' ? k : k.bornee || (k.bornee = {...k, unefois: true}));
})(capacitesAccordees);
forgeSait('param', 'Continuous.GainsAbilitiesLimitPerTurn');

/* —— Chacun nomme une carte ———————————————————————————————————————————————————— */

FORGE_API.NameCard.prepare = (p => (t, op) => t.Defined === 'Player' || p(t, op))(FORGE_API.NameCard.prepare);
FORGE_API.NameCard.gen = (g => function* (P, t, env) {
  if (t.Defined !== 'Player') return yield* g(P, t, env);
  const c = choixDe(P, env.src), noms = c.nomsDe = {};
  for (const J of vivants(P)) { delete c.nom; yield* g(P, {...t, Defined: 'You'}, {...env, ctrl: J.i}); noms[J.i] = c.nom; }
})(FORGE_API.NameCard.gen);
propObjet = (g => function (P, o, c, p, src, ctrl, env) {
  if (p !== 'NamedByRememberedPlayer') return g(P, o, c, p, src, ctrl, env);
  const n = P && src && choixDe(P, src).nomsDe, j = env && env.ctx && (env.ctx.memoJ || [])[0];
  return !!n && j != null && n[j] === o.def.nom;
})(propObjet);
forgeSait('filtre', 'NamedByRememberedPlayer');

/* —— L'échange d'Auras ————————————————————————————————————————————————————————— */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Aura swap:(.+)$/.exec(k);
  return m ? capaciteForge(def, face, {AB: 'AuraSwap', Cost: m[1], SpellDescription: 'Aura swap'}, jetons) : g(def, k, face, jetons);
})(motCleForge);
/* L'échange se fait en entier ou pas du tout : l'Aura de la main doit pouvoir enchanter ce que celle-ci enchante. */
forgeEffet('AuraSwap', [], function* (P, t, env) {
  const a = env.src, h = a && !a.lki && a.zone === 'champ' && a.att != null ? obj(P, a.att) : null;
  if (!h || a.ctrl !== env.ctrl || a.prop !== env.ctrl) return;
  const l = P.joueurs[env.ctrl].main.filter(id => { const o = obj(P, id); return o.def.aura && correspond(P, h, o.def.aura, o, env.ctrl); });
  const [id] = yield* choisitCartes(P, env.ctrl, l, 1, msg('qv.mettreEnJeu'), 'cartes', 0);
  if (id == null) return;
  deplace(P, a.id, 'main');
  yield* metEnJeu(P, id, env.ctrl, {attache: h.id});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
forgeSait('kw', 'Aura swap');

/* —— Se remettre sous sa bibliothèque, pour payer ———————————————————————————————— */

COUTS_B.PutCardToLibFromBattlefield = (c, n, p) => n === 1 && p[1] === '-1' && p[2] === 'CARDNAME' && (c.sousBib = true);
CHAMPS_COUTS_B.push('sousBib');
coutAutrePossibleB = (g => function (P, j, o, c) { return (!c.sousBib || o.zone === 'champ') && g(P, j, o, c); })(coutAutrePossibleB);
paieAutreB = (g => function* (P, j, o, c) { const r = yield* g(P, j, o, c); if (c.sousBib) deplace(P, o.id, 'dessous'); return r; })(paieAutreB);
forgeSait('cout', 'PutCardToLibFromBattlefield', 'ScentOfBrineX');

/* —— Noter un type de créature du sort —————————————————————————————————————————— */

FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  if (!t.TypesFromDefined) return yield* g(P, t, env);
  const c = choixDe(P, env.src), notes = c.notes = c.notes || [];
  const l = [...new Set(forgeDefinis(P, t.TypesFromDefined, env).filter(o => o && o.j == null).flatMap(o => caracsDe(P, o).sousTypes || []))].filter(s => !SOUSTYPES_NON_CREATURE.has(s) && !notes.includes(s));
  if (!l.length) return;
  const i = yield* choisitUn(P, env.ctrl, l.map(majuscule), msg('q.noterType'), 0, env.ctx.source);
  c.type = l[i]; notes.push(l[i]);
  jn(P, 'jn.typeNote', {carte: env.src.def.nom, type: majuscule(l[i])});
})(FORGE_API.ChooseType.gen);
FORGE_API.ChooseType.prepare = (p => function (t, op) { return t.TypesFromDefined ? t.Note === 'True' && t.Type === 'Creature' : !p || p.call(this, t, op); })(FORGE_API.ChooseType.prepare);
forgeSait('param', 'ChooseType.TypesFromDefined');

/* —— Un sort à modes ——————————————————————————————————————————————————————————— */

const estSortModal = (P, e) => { const o = obj(P, e.id), d = o && o.def; return !!(d && d.sort && d.sort.modes); };
saLisible = (g => function (v) { return v === 'Spell.Modal' || g(v); })(saLisible);
saValide = (g => function (P, v, e, s, env) { return v === 'Spell.Modal' ? estSortModal(P, e) : g(P, v, e, s, env); })(saValide);

/* —— Compter, désigner ————————————————————————————————————————————————————————— */

const toxiqueDe = o => ((o.def && o.def.params && o.def.params.toxique) || 0) + (o.mods || []).reduce((s, m) => s + (m.toxique || 0), 0);
exprEtendue = (g => function (P, tete, q, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || {};
  if (tete === 'ReplacedCardLKI') return g(P, 'ReplacedCard', q, env);
  if (tete === 'TriggerCountMax' && q === 'Result') return evt.max != null ? evt.max : evt.n || 0;
  if (tete === 'Collected' && q === 'Amount') return forgeDefinis(P, 'Collected', env).length;
  if (tete === 'Spawner>ReplaceCount' && q === 'DamageAmount') return evt.n || 0;
  if (tete === 'ChosenCard' && q === 'TotalValue Toxic') return forgeDefinis(P, 'ChosenCard', env).filter(o => o && o.j == null).reduce((s, o) => s + toxiqueDe(o), 0);
  if (tete === 'CardTriggeredTarget' && q === 'ExcessDamageReceivedThisTurn') return (histoire(P).exces || []).filter(s => s.id === evt.id).reduce((s, x) => s + (x.enTrop || 0), 0);
  if (tete === 'Targeted' && q === 'CardNumNotedTypes') { const o = cibleForge(P, env, false); return o && o.j == null ? (choixDe(P, o).notes || []).length : 0; }
  if (tete === 'TriggeredSpellAbility' && q === 'NumTimesChoseMode') { const it = P.pile.find(x => x.id === evt.id); return it && estSortModal(P, evt) ? it.effets.length : 0; }
  const f = tete === 'Count' && /^Freerunning\.(\w+)\.(\w+)$/.exec(q);
  if (f) return forgeNombre(P, f[env.src && env.src.varianteLance === 'courseLibre' ? 1 : 2], env);
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'ReplacedCardLKI$CastTotalManaSpent', 'TriggerCountMax$Result', 'Collected$Amount', 'Spawner>ReplaceCount$DamageAmount', 'ChosenCard$TotalValue',
  'CardTriggeredTarget$ExcessDamageReceivedThisTurn', 'Targeted$CardNumNotedTypes', 'TriggeredSpellAbility$NumTimesChoseMode', 'Count$Freerunning',
  'PlayerCountDefinedTriggeredAttackedTargetAndYou$HasPropertyhasInitiative');
/* « You or a player you're attacking » (Undercellar Sweep). */
groupeJoueurs = (g => function (P, qui, env) {
  if (qui !== 'DefinedTriggeredAttackedTargetAndYou') return g(P, qui, env);
  return [...new Set([env.ctrl, ...(P.combat ? [...P.combat.attaquants.values()].map(d => d && typeof d === 'object' ? d.j : d).filter(j => j != null) : [])])];
})(groupeJoueurs);

definisEtendus = (g => function (P, v, env) {
  if (v !== 'ImprintedLKI.RememberedPlayerCtrl') return g(P, v, env);
  return g(P, 'ImprintedLKI', env).filter(o => o && (env.ctx.memoJ || []).includes(o.ctrl));
})(definisEtendus);
forgeSait('defini', 'ImprintedLKI.RememberedPlayerCtrl', 'Player.NotedForExileDraw');
forgeSait('filtre', 'NotedForExileDraw', 'withoutForetell');
refObjetFiltre = (g => function (P, ref, env) { return ref === 'RememberedLKI' ? forgeDefinis(P, 'RememberedLKI', env)[0] || null : g(P, ref, env); })(refObjetFiltre);
propObjet = (g => function (P, o, c, p, src, ctrl, env) { return p === 'withoutForetell' ? !(o.defBase || o.def).presage : g(P, o, c, p, src, ctrl, env); })(propObjet);

/* Des blessures simultanées dans Forge, une par une ici : aucune ne change la suivante. */
forgeSait('param', 'GenericChoice.DamageMap');
