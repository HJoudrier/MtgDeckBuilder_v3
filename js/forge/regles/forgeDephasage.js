/* =====================================================================
   js/forge/regles/forgeDephasage.js — Le phasing : hors du champ sans le quitter

   Un permanent déphasé ne quitte pas le champ (ni départ ni entrée) ; il
   attend dans `P.horsPhase`. js/forge/cartes/forgeEnchantementsG.js y ajoute les
   entrées qui restent dehors ou dépendent d'un hôte.
   ===================================================================== */

/* Le phasing : hors du champ sans le quitter — ni départ ni entrée — et
   de retour au prochain dégagement de son contrôleur. */
forgeEffet('Phases', ['AllValid'], function* (P, t, env) {
  const l = t.AllValid ? objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.AllValid, env.src, env.ctrl, env)) : objetsForge(P, t, env, 'Targeted');
  dephaseTous(P, l.filter(x => x.zone === 'champ' && !x.lki));
}, (t, op) => { op.op = 'exile'; op.a = op.slot != null ? {cible: op.slot} : {soi: 1}; op.hostile = op.slot != null; }, {prepare: t => !t.PhaseInOrOut && !t.WontPhaseInNormal});
/* Un permanent sort avec ce qui lui est attaché, sauf si une statique le retient (js/forge/regles/forgeStatiquesObjets.js). */
function dephase(P, o) {
  if (dephasageInterdit(P, o)) return;
  [o, ...P.champ.map(id => obj(P, id)).filter(a => a.att === o.id)].forEach(a => {
    retireDe(P.champ, a.id);
    P.horsPhase = P.horsPhase || [];
    if (!P.horsPhase.some(x => x.id === a.id)) P.horsPhase.push({id: a.id, ctrl: a.ctrl});
  });
  P.ver++;
  emet(P, {t: 'phaseOut', id: o.id});
}
function dephaseTous(P, l) {
  l.forEach(o => dephase(P, o));
  const ids = l.map(o => o.id).filter(id => !P.champ.includes(id));
  if (ids.length) emet(P, {t: 'phaseOutTous', ids});
}
function phasesEntrent(P) {
  if (!P.horsPhase || !P.horsPhase.length) return;
  /* Un permanent revient une fois, et seulement s'il n'est pas déjà là. */
  P.horsPhase.filter(x => x.ctrl === P.actif).forEach(x => { if (obj(P, x.id) && !P.champ.includes(x.id)) P.champ.push(x.id); });
  P.horsPhase = P.horsPhase.filter(x => x.ctrl !== P.actif);
  P.ver++;
}
