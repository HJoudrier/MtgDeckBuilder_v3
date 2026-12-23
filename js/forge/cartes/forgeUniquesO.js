/* =====================================================================
   js/forge/cartes/forgeUniquesO.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesN.js

   Lot F236 :
   - la surcharge (`Overload`, js/forge/motsCles/forgeMotsClesE.js) ne se refuse plus pour
     un texte de pile : `{c:Targeted}` y nomme la cible pour l'affichage, et
     ne dit rien de l'effet. Le contre surchargé (Counterflux) vise chaque
     sort de la pile qui répond au filtre (`ValidStack`), et non le champ.
   ===================================================================== */

/* —— La surcharge ———————————————————————————————————————————————————— */

/* Une capacité sans ses textes d'affichage ; le contre d'un sort, pour chaque sort qui répond. */
function sansTextesDePile(t) {
  const u = {...t};
  delete u.StackDescription; delete u.SpellDescription;
  if (u.SP === 'Counter' && u.TargetType === 'Spell' && u.ValidTgts) {
    u.Defined = 'ValidStack ' + u.ValidTgts;
    delete u.ValidTgts; delete u.TargetType; delete u.TgtPrompt;
  }
  return u;
}

surchargeForge = (g => function (def, face, jetons, cout) {
  const svars = {};
  for (const [k, v] of Object.entries(face.svars)) svars[k] = /^DB\$/.test(v) ? texteTable(sansTextesDePile(forgeTable(v))) : v;
  return g(def, {...face, a: face.a.map(t => t.SP ? sansTextesDePile(t) : t), svars}, jetons, cout);
})(surchargeForge);

/* —— Les statiques du sort lui-même, sur la pile ——————————————————————— */

/* `EffectZone$ Stack` (Banefire, Demonfire, Dream Leash) : la statique vaut tant que le sort se lance ou se résout. Le sort ne
   s'interdit qu'à lui-même : `Spell.Self` désigne celui qui la porte, d'où qu'on le juge. */
function statiquesPropresDuSort(P, s, mode) {
  if (!s || s.j != null || !s.def || s.zone === 'champ') return [];
  return (s.def.statiques || []).filter(x => x.s === 'forge' && x.t.Mode === mode && x.t.EffectZone === 'Stack').map(x => ({x, env: avecXDuSort(P, s, envStatique(s, x))}))
    .filter(({x, env}) => conditionForge(P, x.t, env));
}

/* « If X is 5 or more » : le X payé se lit sur la pile, que l'environnement d'une statique ou d'un remplacement ne porte pas. */
function avecXDuSort(P, s, env) {
  const it = P.pile.find(i => i.id === s.id), x = (it && it.x) || s.x || 0;
  return x ? {...env, ctx: {...env.ctx, x}} : env;
}

/* Le sort incontrecarrable à condition (`CheckSVar$`) ne l'est que si elle tient. */
incontrecarrable = (g => function (P, o) {
  const rs = o && o.def && o.def.remplacements;
  if (!rs || !rs.some(r => r.forme === 'contre' && r.t.CheckSVar)) return g(P, o);
  const tenus = rs.filter(r => !(r.forme === 'contre' && r.t.CheckSVar) || conditionForge(P, r.t, avecXDuSort(P, o, envRemplacement(o, r))));
  return g(P, Object.assign(Object.create(Object.getPrototypeOf(o)), o, {def: {...o.def, remplacements: tenus}}));
})(incontrecarrable);
const SOI_LE_SORT = /^(Spell|Card)\.Self$/;

preventionInterdite = (g => function (P, s, combat) {
  return g(P, s, combat) || statiquesPropresDuSort(P, s, 'CantPreventDamage').some(({x}) =>
    (x.t.IsCombat !== 'True' || combat) && (!x.t.ValidSource || SOI_LE_SORT.test(x.t.ValidSource)));
})(preventionInterdite);

cibleInterdite = (g => function (P, o, s, ctrl) {
  return g(P, o, s, ctrl) || (!!o && o.j == null && o.zone === 'champ' && statiquesPropresDuSort(P, s, 'CantTarget').some(({x, env}) =>
    (!x.t.ValidSource || SOI_LE_SORT.test(x.t.ValidSource)) && objetOuRien(P, o, x.t.ValidTarget, s, env)));
})(cibleInterdite);
/* Ces statiques ne se lisent que pour le sort qui les porte : la zone de la pile ne vaut qu'à cette condition. */
statiqueTenable = (g => function (t) {
  if (t.EffectZone === 'Stack' && /^(CantPreventDamage|CantTarget)$/.test(t.Mode)) return SOI_LE_SORT.test(t.ValidSource || '') && g({...t, EffectZone: undefined});
  return g(t);
})(statiqueTenable);
forgeSait('param', 'CantPreventDamage.EffectZone', 'CantTarget.EffectZone');

/* « Sacrifice it » : le libellé du refus, que l'écran dit déjà. */
forgeSait('param', 'Sacrifice.OrString');

/* —— F237 : devenir neigeux, ne plus l'être ——————————————————————————— */

/* « Becomes snow », « isn't snow » (Thermal Flux) : un supertype animé va aux supertypes, non aux sous-types où
   l'animation rangeait tout ce qui n'est pas un type de carte — `Permanent.Snow` ne l'y voyait pas. */
const SUPERS_ANIMES = /^(Snow|Legendary|Basic|World)$/;
const supersDe = s => String(s || '').split(/\s*[,&]\s*/).filter(x => SUPERS_ANIMES.test(x));
const sansSupersAnimes = s => String(s || '').split(/\s*[,&]\s*/).filter(x => x && !SUPERS_ANIMES.test(x)).join(',') || undefined;

animeForge = (g => function (P, objets, t, env) {
  const ajout = supersDe(t.Types), retrait = supersDe(t.RemoveTypes);
  if ((!ajout.length && !retrait.length) || t.Duration === 'Perpetual') return g(P, objets, t, env);
  const avant = new Map(objets.filter(o => o && o.j == null).map(o => [o, (o.anime || []).length]));
  const r = g(P, objets, {...t, Types: ajout.length ? sansSupersAnimes(t.Types) : t.Types, RemoveTypes: retrait.length ? sansSupersAnimes(t.RemoveTypes) : t.RemoveTypes}, env);
  for (const [o, n] of avant) {
    if (!o.anime || o.anime.length <= n) continue;
    const a = o.anime[o.anime.length - 1];
    if (ajout.length) a.ajouteSuper = ajout.map(x => x.toLowerCase());
    if (retrait.length) a.retireSuper = (a.retireSuper || []).concat(retrait.map(x => x.toLowerCase()));
  }
  P.ver++;
  return r;
})(animeForge);

/* Les supertypes ajoutés, puis ôtés, dans l'ordre des animations : la dernière l'emporte. */
car = (g => function (P, o) {
  const c = g(P, o);
  if (!c || !o || !o.anime || !o.anime.some(a => a.ajouteSuper)) return c;
  let s = c.supers.slice();
  o.anime.forEach(a => {
    (a.ajouteSuper || []).forEach(x => { if (!s.includes(x)) s.push(x); });
    if (a.retireSuper) s = s.filter(x => !a.retireSuper.includes(x));
  });
  c.supers = s;
  return c;
})(car);

FORGE_API.Animate.prepare = (p => function (t, op) {
  return p.call(this, supersDe(t.RemoveTypes).length ? {...t, RemoveTypes: sansSupersAnimes(t.RemoveTypes)} : t, op);
})(FORGE_API.Animate.prepare);

/* —— F237 : retirer des marqueurs en exil, défausser au choix de qui regarde —— */

/* Dust of Moments : les marqueurs de temps des cartes suspendues (js/forge/cartes/forgeUniquesM.js) — le retrait se lit désormais. */
FORGE_API.RemoveCounterAll.prepare = (p => function (t, op) {
  return t.ValidZone && t.ValidZone !== 'Battlefield' ? !t.AllCounters && !t.AllCounterTypes && /^(Exile|Graveyard|Hand)(,(Exile|Graveyard|Hand))*$/.test(t.ValidZone)
    : p.call(this, t, op);
})(FORGE_API.RemoveCounterAll.prepare);

/* « Target opponent reveals their hand. You may choose a … card from it » (Extract the Truth) : le choix est à qui regarde, et il peut n'en prendre aucune. */
const defausseRegardeeFacultative = t => t.Mode === 'RevealYouChoose' && t.Optional === 'True' && !t.UnlessType && t.RememberDiscardingPlayers !== 'True' && !t.RevealNumber;
FORGE_API.Discard.gen = (g => function* (P, t, env) {
  if (!defausseRegardeeFacultative(t)) return yield* g(P, t, env);
  const n = forgeNombre(P, t.NumCards || 1, env);
  for (const j of joueursForge(P, t, env)) {
    const main = P.joueurs[j].main.filter(id => !t.DiscardValid || forgeValideObjet(P, obj(P, id), t.DiscardValid, env.src, env.ctrl, env));
    const ids = yield* choisitCartes(P, env.ctrl, main, n, msg('qv.faireDefausser'), 'defausse', 0);
    ids.forEach(id => { const nid = defausseCarte(P, id, j); if (t.RememberDiscarded === 'True') retiensForge(env.ctx, nid); });
  }
})(FORGE_API.Discard.gen);
FORGE_API.Discard.prepare = (p => function (t, op) {
  return p.call(this, defausseRegardeeFacultative(t) ? {...t, Optional: undefined} : t, op);
})(FORGE_API.Discard.prepare);

/* —— F238 : attaquer un joueur désigné ———————————————————————————————— */

/* « Attacks you each combat if able » (Alluring Siren), « attacks the chosen player » (Ruhan), « attack enchanted creature's
   controller » (Public Enemy) : la statique force l'attaque (`doitAttaquer()`), et le défenseur se lit comme pour l'incitation. */
const ATTAQUE_DESIGNEE = /^(You|ChosenPlayer|RememberedPlayer|EnchantedController|Player\.IsRemembered|Remembered\.!Active)$/;

statiqueTenable = (g => function (t) {
  return t.Mode === 'MustAttack' && ATTAQUE_DESIGNEE.test(t.MustAttack || '') ? g({...t, MustAttack: undefined}) : g(t);
})(statiqueTenable);

/* Le joueur qu'une statique impose à cet attaquant, ou `null`. */
function joueurImpose(P, o) {
  for (const {src, s} of statiquesMode(P, 'MustAttack')) {
    if (!ATTAQUE_DESIGNEE.test(s.t.MustAttack || '')) continue;
    const env = envStatique(src, s);
    if (!objetOuRien(P, o, s.t.ValidCreature, src, env) || !conditionForge(P, s.t, env)) continue;
    const v = /^Remembered/.test(s.t.MustAttack) ? 'Player.IsRemembered' : s.t.MustAttack;
    const j = forgeDefinis(P, v, env).map(x => joueurDe(x)).find(x => x != null && x !== o.ctrl);
    if (j != null) return j;
  }
  return null;
}

defenseurIncite = (g => function (P, o, defenseurs, def) {
  const j = statiquesMode(P, 'MustAttack').length ? joueurImpose(P, o) : null;
  const d = j != null ? defenseurs.find(x => x.j === j && attaquePermise(P, o, x) && !taxeAttaque(P, o, x)) : null;
  return d || g(P, o, defenseurs, def);
})(defenseurIncite);

/* —— F238 : ne pas se dégager au prochain dégagement ——————————————————— */

/* Exhaustion, Misstep, Mana Vapors : un effet accorde « doesn't untap during your next untap step » aux permanents d'un joueur,
   et s'exile au début de son dégagement. Le moteur tient déjà ce drapeau (`o.exerce`, js/jeu/jeuTour.js) : il se pose à la
   résolution sur chaque permanent visé. */
const KW_PAS_DE_DEGAGEMENT = "This card doesn't untap during your next untap step.";
function statiqueEngourdit(t, face) {
  const noms = String(t.StaticAbilities || '').split(',').map(x => x.trim()).filter(Boolean);
  const trig = face && face.svars[t.Triggers || ''], s = noms.length === 1 && face && face.svars[noms[0]] ? forgeTable(face.svars[noms[0]]) : null;
  if (!s || t.Duration !== 'Permanent' || t.ReplacementEffects || t.Abilities || !trig) return null;
  const tr = forgeTable(trig), ex = face.svars[tr.Execute || ''];
  if (tr.Mode !== 'Phase' || tr.Phase !== 'Untap' || tr.Static !== 'True' || !/^DB\$ ChangeZone \| Defined\$ Self \| Origin\$ Command \| Destination\$ Exile$/.test(ex || '')) return null;
  const autres = Object.keys(s).filter(k => !/^(Mode|AffectedZone|Affected|AddHiddenKeyword|Description)$/.test(k));
  return s.Mode === 'Continuous' && s.AddHiddenKeyword === KW_PAS_DE_DEGAGEMENT && s.Affected && !autres.length && (!s.AffectedZone || s.AffectedZone === 'Battlefield') ? s : null;
}

FORGE_API.Effect.prepare = (p => (t, op) => !!statiqueEngourdit(t, op && op.face) || p(t, op))(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  const s = statiqueEngourdit(t, env.face);
  if (!s) return yield* g(P, t, env);
  const ctx = {...env.ctx, memo: [], memoJ: []};
  forgeDefinis(P, t.RememberObjects || 'Targeted', env).forEach(x => retiensForge(ctx, x));
  const env2 = {...env, ctx};
  objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, s.Affected, env.src, env.ctrl, env2)).forEach(o => { o.exerce = true; });
  P.ver++;
})(FORGE_API.Effect.gen);

/* —— F239 : « can't attack unless defending player… » ——————————————————— */

/* Les conditions sur le défenseur que le moteur ne lisait pas : le poison (Chained Throatseeker), la couronne
   (Crown-Hunter Hireling), le compte de terrains (Monstrous Hound), le cimetière garni (Vantress Gargoyle). */
const DEFENSEUR_PROPRIETE_B = /^(!)?(IsPoisoned|isMonarch|hasFewerLandsInPlayThanYou|HasCardsInGraveyard_Card_GE(\d+))$/;
proprieteDefenseur = (g => function (P, d, prop, o) {
  const m = DEFENSEUR_PROPRIETE_B.exec(prop);
  if (!m) return g(P, d, prop, o);
  const J = P.joueurs[d], terrains = j => champDe(P, j).filter(x => estType(x, 'land')).length;
  const r = m[2] === 'IsPoisoned' ? (J.poison || 0) > 0 : m[2] === 'isMonarch' ? P.monarque === d
    : m[2] === 'hasFewerLandsInPlayThanYou' ? terrains(d) < terrains(o.ctrl) : J.cimetiere.length >= +m[3];
  return m[1] ? !r : r;
})(proprieteDefenseur);

statiqueTenable = (g => function (t) {
  if (t.UnlessDefender && DEFENSEUR_PROPRIETE_B.test(t.UnlessDefender)) return g({...t, UnlessDefender: 'hasFewerCreaturesInPlayThanYou'});
  return g(t);
})(statiqueTenable);
