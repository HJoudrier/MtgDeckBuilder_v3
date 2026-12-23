/* =====================================================================
   js/forge/regles/forgeJourNuit.js — Lot F220 : le jour et la nuit, par effet

   « It becomes day », « it becomes night », « if it's night, it becomes
   day ; otherwise, it becomes night » (`DayTime`, `Value$ Day|Night|Switch`),
   « whenever day becomes night or night becomes day » (`DayTimeChanges`),
   « if it's neither day nor night, it becomes day as ~ enters » (un
   remplacement `Moved` à `DayTime$ Neither`), « it can't become night »
   (`CantChangeDayTime`).

   Le passage de rien au jour n'est pas un changement (règle 726.2) : il ne
   déclenche rien. Le changement du début de tour (js/jeu/jeuFacesB.js) passe par
   la même porte, pour que la statique qui l'interdit et le déclencheur le
   voient aussi.
   ===================================================================== */

/* Le seul endroit où le jour et la nuit changent : la statique qui
   l'interdit est consultée, les faces s'accordent, et un vrai changement
   émet son évènement. */
function changeJourNuit(P, v) {
  const avant = P.jourNuit || null;
  if (v === avant) return false;
  const nom = v === 'nuit' ? 'Night' : 'Day';
  if (statiquesMode(P, 'CantChangeDayTime').some(x => (x.s.t.NewTime || nom) === nom && conditionForge(P, x.s.t, envStatique(x.src, x.s)))) return false;
  P.jourNuit = v;
  jn(P, v === 'nuit' ? 'jn.nuit' : 'jn.jour');
  accordeJourNuit(P);
  if (avant) emet(P, {t: 'jourNuit', de: avant, vers: v});
  return true;
}

jourNuitDebut = function (P) {
  const d = P.sortsDernierTour;
  if (!P.jourNuit || !d) return;
  if (P.jourNuit === 'jour' && d.actif === 0) changeJourNuit(P, 'nuit');
  else if (P.jourNuit === 'nuit' && d.actif >= 2) changeJourNuit(P, 'jour');
};

/* Le permanent qui fait le jour en entrant s'il n'y avait ni jour ni nuit. */
jourNuitEntree = (g => function (P, o) {
  if (o && o.def.params && o.def.params.jourEntree && !P.jourNuit) P.jourNuit = 'jour';
  return g(P, o);
})(jourNuitEntree);

forgeEffet('DayTime', ['Value'], function* (P, t) {
  const v = t.Value === 'Night' ? 'nuit' : t.Value === 'Day' ? 'jour' : (P.jourNuit === 'nuit' ? 'jour' : 'nuit');
  changeJourNuit(P, v);
}, (t, op) => { op.op = 'forge'; }, {prepare: t => /^(Day|Night|Switch)$/.test(t.Value || '')});

forgeMode('DayTimeChanges', [], (P, t, e) => e.t === 'jourNuit');
forgeStatique('CantChangeDayTime', ['NewTime'], () => {});

entreeSoiForge = (g => function (def, face, r) {
  if (g(def, face, r)) return true;
  if (r.Event !== 'Moved' || r.DayTime !== 'Neither' || r.Destination !== 'Battlefield' || r.ValidCard !== 'Card.Self' || r.Origin) return false;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  if (!w || forgeApi(w) !== 'DayTime' || w.Value !== 'Day' || w.SubAbility) return false;
  (def.params = def.params || {}).jourEntree = true;
  return true;
})(entreeSoiForge);
forgeSait('param', 'Moved.DayTime');
