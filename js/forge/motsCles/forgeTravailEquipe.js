/* =====================================================================
   js/forge/motsCles/forgeTravailEquipe.js — Teamwork N

   Lot F165. « As an additional cost to cast this spell, you may tap any number
   of creatures you control with total power N or more » (Beast Mode, Heroic
   Teamwork, Team Tactics…). Un coût facultatif : une façon de plus de lancer
   le sort, payée comme l'équipage d'un véhicule (js/jeu/jeuFaces.js), et que
   l'effet reconnaît par `Card.Self+Teamwork` — la variante lancée.
   ===================================================================== */

forgeSait('kw', 'Teamwork');
forgeSait('filtre', 'Teamwork');

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Teamwork:(\d+)$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  def.travailEquipe = +m[1];
  return true;
})(motCleForge);

variantesEtendues = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  const n = o.def.travailEquipe;
  if (n && depuis === 'main') essaie('teamwork', coutSort(P, j, o, depuis), fusionAutres(o.def.coutSup, {equipage: n}));
})(variantesEtendues);

proprieteDesignee = (g => function (P, o, p, ...r) { return p === 'Teamwork' ? o.varianteLance === 'teamwork' : g(P, o, p, ...r); })(proprieteDesignee);

/* « If this spell was cast using teamwork » : le sort n'est plus sur la pile quand il se résout, la variante lancée se lit sur lui. */
conditionForge = (g => function (P, t, env) {
  if (t.ConditionZone !== 'Stack' || t.ConditionPresent !== 'Card.Self+Teamwork') return g(P, t, env);
  if (!(env.src && env.src.varianteLance === 'teamwork')) return false;
  const {ConditionZone, ConditionPresent, ConditionCompare, ...reste} = t;
  return g(P, reste, env);
})(conditionForge);

/* `Count$Teamwork.1.0` : le premier nombre si lancé en équipe, le second sinon (Cruel Alliance). */
forgeSait('expr', 'Count$Teamwork');
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'Count' || !/^Teamwork\.[^.]+\.[^.]+$/.test(q)) return g(P, tete, q, env);
  return siAlors(P, q, !!(env.src && env.src.varianteLance === 'teamwork'), env);
})(exprEtendue);
