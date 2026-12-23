/* =====================================================================
   js/forge/regles/forgeBlocMultiple.js — Un bloqueur qui arrête plusieurs attaquants

   Lot F109 : Brave the Sands (`Continuous | CanBlockAmount$ 1`, « can block
   an additional creature each combat »). Dans le moteur, `cb.bloqueurs`
   range un bloqueur contre un seul attaquant : les attaquants de plus se
   rangent à part dans `cb.blocsSup` (bloqueur → attaquants), et
   `cb.bloquesPar` — ce que lisent la menace, le piétinement, les
   déclencheurs — les connaît tous. À l'étape des dégâts le bloqueur
   répartit sa force : le létal à chacun dans l'ordre, le reste au dernier.
   ===================================================================== */

forgeSait('param', 'Continuous.CanBlockAmount', 'Continuous.CanBlockAny');

/* Combien d'attaquants de plus ce bloqueur peut arrêter. */
function blocsSupDe(P, b) {
  let n = 0;
  for (const {src, s} of statiquesEnJeu(P))
    if (s.s === 'forge' && /Continuous/.test(s.t.Mode) && (s.t.CanBlockAmount || s.t.CanBlockAny) && viseForge(P, src, s, b)) n += s.t.CanBlockAny === 'True' ? 99 : +s.t.CanBlockAmount || 0;
  return n;
}

/* Un deuxième blocage de `b`, contre un attaquant qu'il n'arrête pas déjà. */
function blocSupplementaire(P, cb, b, a) {
  const sup = cb.blocsSup.get(b) || [];
  return cb.bloqueurs.get(b) !== a && !sup.includes(a) && sup.length < blocsSupDe(P, obj(P, b));
}

/* Un bloqueur ne bloque plus cet attaquant ; il garde les autres. */
function retireBloc(cb, b, a) {
  const sup = cb.blocsSup.get(b) || [];
  if (cb.bloqueurs.get(b) === a) { if (sup.length) cb.bloqueurs.set(b, sup.shift()); else cb.bloqueurs.delete(b); }
  else cb.blocsSup.set(b, sup.filter(x => x !== a));
}

/* Les attaquants, encore sur le champ, que ce bloqueur arrête. */
function attaquantsBloques(P, b) {
  return [P.combat.bloqueurs.get(b.id), ...(P.combat.blocsSup.get(b.id) || [])].map(id => obj(P, id)).filter(x => x && x.zone === 'champ');
}

/* Les coups d'un bloqueur : un seul attaquant, ou sa force répartie comme
   son contrôleur le décide ; faute de choix, de quoi tuer chaque attaquant
   dans l'ordre, le reste au dernier. */
function* repartitionBloqueur(P, b, a, force) {
  const cibles = attaquantsBloques(P, b);
  if (cibles.length < 2) return cibles.length ? [[b, cibles[0], force]] : [];
  let reste = force;
  const auto = cibles.map((x, i) => {
    const n = i === cibles.length - 1 ? reste : Math.min(reste, Math.max(1, enduranceLetale(P, x) - x.bless));
    reste -= n;
    return n;
  });
  const parts = cibles.map((x, i) => ({nom: x.def.nom, defaut: auto[i]}));
  const vals = yield* repartitDegats(P, b.ctrl, b.def.nom, force, parts);
  return cibles.map((x, i) => [b, x, vals[i]]).filter(c => c[2] > 0);
}
