/* =====================================================================
   js/forgeUniquesO.js — D'autres tournures rares, suite de js/forgeUniquesN.js

   Lot F236 :
   - la surcharge (`Overload`, js/forgeMotsClesE.js) ne se refuse plus pour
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
  return g(P, o, s, ctrl) || (!!o && o.j == null && statiquesPropresDuSort(P, s, 'CantTarget').some(({x, env}) =>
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

/* Dust of Moments : les marqueurs de temps des cartes suspendues (js/forgeUniquesM.js) — le retrait se lit désormais. */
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
