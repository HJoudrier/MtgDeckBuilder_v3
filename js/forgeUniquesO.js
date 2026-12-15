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
