/* =====================================================================
   js/forge/regles/forgePhasesEnPlus.js — Une phase de plus, et ce qui s'y passe

   Lot F120.
   - **`AddPhase | ExtraPhaseDelayedTrigger$ … | ExtraPhaseDelayedTriggerExecute$ …`**
     (Moraug : « at the beginning of that combat, untap all creatures you
     control » ; Bumi : seules les créatures-terrains attaquent à ce combat) :
     la phase de plus porte son déclencheur retardé. Comme le combat de plus
     s'insère juste après la phase en cours, le prochain début de combat est
     le sien : le déclencheur se range parmi les retardés ordinaires du tour
     (js/forge/regles/forgeEffetsD.js `DelayedTrigger`), et ne se pose que si la phase a
     bien été ajoutée (`ConditionPhases$`) ;
   - **`Count$CardNumAttacksThisTurn`** : combien de fois cette créature a
     attaqué ce tour (Moraug : +1/+0 par attaque).
   ===================================================================== */

forgeSait('param', 'AddPhase.ExtraPhaseDelayedTrigger', 'AddPhase.ExtraPhaseDelayedTriggerExecute');
forgeSait('expr', 'Count$CardNumAttacksThisTurn');

FORGE_API.AddPhase.prepare = (p => function (t, op) {
  if (!t.ExtraPhaseDelayedTrigger) return !p || p.call(this, t, op);
  const d = op.face.svars[t.ExtraPhaseDelayedTrigger], x = t.ExtraPhaseDelayedTriggerExecute;
  if (!d || !x || (p && !p.call(this, {...t, ExtraPhaseDelayedTrigger: undefined}, op))) return false;
  const table = forgeTable(d);
  if (!FORGE_MODES[table.Mode] || !phaseConnue(table)) return false;
  op.declPhase = table;
  op.effetPhase = effetForge(op.face, forgeSousCapacite(op.face, x), op.jetons);
  return !!op.effetPhase;
})(FORGE_API.AddPhase.prepare);

FORGE_API.AddPhase.gen = (g => function* (P, t, env) {
  const avant = P.fileEtapes ? P.fileEtapes.length : 0;
  yield* g(P, t, env);
  if (!t.ExtraPhaseDelayedTrigger || !env.op.declPhase || !P.fileEtapes || P.fileEtapes.length === avant) return;
  const src = env.src, d = env.op.declPhase;
  durees(P).retardes.push({t: {...d, ThisTurn: 'True'}, face: env.op.face, effet: env.op.effetPhase, src: src ? src.id : null, lki: src && src.lki ? src : null,
    ctrl: env.ctrl, memo: [], memoJ: [], ceTour: true, apresTour: null, nom: src ? src.def.nom : '?', texte: texteForge(env.op.face, d),
    spawner: {evt: env.ctx.evt, sacrifies: [], memo: []}});
})(FORGE_API.AddPhase.gen);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'CardNumAttacksThisTurn') { const o = env.src; return o && o.attaquesTour && o.attaquesTour.tour === P.tour ? o.attaquesTour.n : 0; }
  return g(P, tete, q, env);
})(exprEtendue);
