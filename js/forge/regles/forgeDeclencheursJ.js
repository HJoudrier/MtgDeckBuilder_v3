/* =====================================================================
   js/forge/regles/forgeDeclencheursJ.js — Lot F207 : des gestes qui deviennent des
   évènements

   Le moteur savait déjà faire ces gestes ; il ne le disait pas, et rien
   ne pouvait y répondre :
   - « Whenever you face a dilemma » (`FacesDilemma`) : choisir les modes
     d'un sort ou d'une capacité, et le compte du tour
     (`Count$YouFaceDilemmaThisTurn`) ;
   - « Whenever this phases in » (`PhaseIn`) : le retour au dégagement, ou
     celui qu'un effet ou le départ d'un hôte provoque ;
   - « When this becomes renowned » (`BecomeRenowned`) ;
   - « Whenever equipped creature mentors a creature » (`Mentored`) ;
   - « When this becomes plotted » (`BecomesPlotted`), depuis la main ou
     par un effet ;
   - « Whenever you seek one or more cards » (`SeekAll`), une fois par lot.
   ===================================================================== */

/* —— Le dilemme ————————————————————————————————————————————————————————— */

prepareEffets = (g => function* (P, j, src, effet, couleurs, extra) {
  const r = yield* g(P, j, src, effet, couleurs, extra);
  if (r && effet && effet.modes) emet(P, {t: 'dilemme', joueur: j, id: src ? src.id : null});
  return r;
})(prepareEffets);
forgeMode('FacesDilemma', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'dilemme' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'dilemme') { const h = histoire(P); plusUn(h.dilemmes = h.dilemmes || {}, e.joueur); }
})(noteHistorique);
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'YouFaceDilemmaThisTurn') return (histoire(P).dilemmes || {})[env.ctrl] || 0;
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$YouFaceDilemmaThisTurn');

/* —— Revenir de phase ——————————————————————————————————————————————————— */

/* Ce qui était déphasé et se retrouve au champ : chaque chemin de retour passe par l'une de ces trois portes. */
const dephases = P => new Set((P.horsPhase || []).map(x => x.id));
function emetRetoursDePhase(P, avant) {
  for (const id of avant) if (!dephases(P).has(id) && P.champ.includes(id)) emet(P, {t: 'phaseIn', id});
}
phasesEntrent = (g => function (P) { const avant = dephases(P); g(P); emetRetoursDePhase(P, avant); })(phasesEntrent);
hotePartObjets = (g => function (P, id) { const avant = dephases(P); g(P, id); emetRetoursDePhase(P, avant); })(hotePartObjets);
FORGE_API.Phases.gen = (g => function* (P, t, env) { const avant = dephases(P); yield* g(P, t, env); emetRetoursDePhase(P, avant); })(FORGE_API.Phases.gen);
forgeMode('PhaseIn', ['ValidCard'], (P, t, e, s, env) => e.t === 'phaseIn' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));

/* —— Renommée et mentor ————————————————————————————————————————————————— */

OPS.renomme = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), avant = !!(s && s.renomme);
  yield* g(P, op, ctx);
  if (s && !avant && s.renomme) emet(P, {t: 'renomme', id: s.id});
})(OPS.renomme);
forgeMode('BecomeRenowned', ['ValidCard'], (P, t, e, s, env) => e.t === 'renomme' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));

/* Le mentor choisit à la résolution : l'élève est l'attaquant dont le marqueur +1/+1 a monté. */
OPS.mentor = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), ids = P.combat ? [...P.combat.attaquants.keys()] : [];
  const avant = new Map(ids.map(id => [id, ((obj(P, id) || {}).marq || {})['+1/+1'] || 0]));
  yield* g(P, op, ctx);
  for (const [id, n] of avant) {
    const o = obj(P, id);
    if (s && o && (o.marq['+1/+1'] || 0) > n) emet(P, {t: 'mentor', source: s.id, id});
  }
})(OPS.mentor);
forgeMode('Mentored', ['ValidSource', 'ValidCard'], (P, t, e, s, env) => e.t === 'mentor' && valideOuRien(P, obj(P, e.source), t.ValidSource, s, env) &&
  valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));

/* —— Comploter ———————————————————————————————————————————————————————— */

complote = (g => function* (P, j, a) {
  const avant = new Set(P.joueurs[j].exil);
  const r = yield* g(P, j, a);
  if (r) P.joueurs[j].exil.filter(id => !avant.has(id) && obj(P, id).complotTour === P.tour).forEach(id => emet(P, {t: 'complot', id, joueur: j}));
  return r;
})(complote);
FORGE_API.AlterAttribute.gen = (g => function* (P, t, env) {
  if (t.Attributes !== 'Plotted' || t.Activate === 'False') return yield* g(P, t, env);
  const avant = new Map(objetsZone(P, 'exil').map(o => [o.id, o.complotTour]));
  yield* g(P, t, env);
  objetsZone(P, 'exil').filter(o => o.complotTour === P.tour && avant.get(o.id) !== P.tour).forEach(o => emet(P, {t: 'complot', id: o.id, joueur: o.prop}));
})(FORGE_API.AlterAttribute.gen);
forgeMode('BecomesPlotted', ['ValidCard'], (P, t, e, s, env) => e.t === 'complot' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));

/* —— Chercher ———————————————————————————————————————————————————————— */

/* Une carte cherchée, un évènement ; le déclencheur les prend en lot (`TriggeredCards`, js/forge/lecture/forgeFiltresE.js). */
FORGE_API.Seek.gen = (g => function* (P, t, env) {
  const avant = P.joueurs.map(J => new Set(J.main));
  yield* g(P, t, env);
  P.joueurs.forEach((J, j) => J.main.filter(id => !avant[j].has(id)).forEach(id => emet(P, {t: 'seek', id, joueur: j})));
})(FORGE_API.Seek.gen);
forgeMode('SeekAll', ['ValidPlayer', 'ValidCard'], (P, t, e, s, env) => e.t === 'seek' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env) &&
  valideOuRien(P, passeOuPresent(P, e.id), t.ValidCard, s, env));
MODES_PAR_LOT.add('SeekAll');
