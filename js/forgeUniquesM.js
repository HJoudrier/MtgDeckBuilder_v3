/* =====================================================================
   js/forgeUniquesM.js — Lot F225 et suivants : des pièces isolées

   - « Destroy all creatures that were blocked by that creature this turn »
     (Glyph of Doom, Ride Down, Triton Tactics), « that blocked or were
     blocked by it » (Venomous Breath, Gaze of the Gorgon) : les filtres
     `blockedByRemembered` et `blockedRemembered` lisent les blocages du
     tour (`histoire(P).blocs`, js/forgeInstantsE.js) contre les créatures
     retenues.
   - Sauter une étape « this turn » (`Duration$ EndOfTurn`, `NextThisTurn` :
     Elfhame Sanctuary, Moment of Silence), ou tous les combats du prochain
     tour du joueur (`Start$ FromNext`, False Peace) : le saut porte son tour
     d'expiration, ou le tour après lequel il commence à valoir.
   ===================================================================== */

/* Une créature retenue, même si elle a changé d'identifiant depuis. */
function estRetenue(P, env, id) {
  const memo = (env && env.ctx && env.ctx.memo) || [];
  return memo.some(x => x === id || suit(P, x) === id || suit(P, id) === x);
}

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'blockedByRemembered' || p === 'blockedRemembered') {
    if (!P) return false;
    const blocs = histoire(P).blocs || [];
    return p === 'blockedByRemembered' ? blocs.some(b => b.att === o.id && estRetenue(P, env, b.blq))
      : blocs.some(b => b.blq === o.id && estRetenue(P, env, b.att));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'blockedByRemembered', 'blockedRemembered');

/* —— Sauter une étape, pour un temps ———————————————————————————————————— */

FORGE_API.SkipPhase.gen = (g => function* (P, t, env) {
  if (!t.Duration) return yield* g(P, t, env);
  const e = ETAPES_SAUTEES[t.Step || t.Phase], borne = t.Start === 'FromNext' ? {apres: P.tour} : {finTour: P.tour};
  for (const j of joueursForge(P, t, env)) (P.sauts = P.sauts || []).push({j, e, ...borne});
})(FORGE_API.SkipPhase.gen);
FORGE_API.SkipPhase.prepare = (p => function (t, op) {
  if (!t.Duration && !t.Start) return p(t, op);
  const ok = (!t.Start && /^(EndOfTurn|NextThisTurn)$/.test(t.Duration)) || (t.Start === 'FromNext' && t.Duration === 'UntilTheEndOfTargetedNextTurn');
  return ok && !!ETAPES_SAUTEES[t.Step || t.Phase];
})(FORGE_API.SkipPhase.prepare);
forgeSait('param', 'SkipPhase.Duration', 'SkipPhase.Start');

/* Un saut expiré s'oublie ; un saut qui ne vaut qu'au prochain tour du joueur
   reste à l'écart tant que ce tour n'est pas venu. */
etapeSautee = (g => function (P, e) {
  if (!P.sauts || !P.sauts.length) return g(P, e);
  P.sauts = P.sauts.filter(s => s.finTour == null || s.finTour >= P.tour);
  const attente = P.sauts.filter(s => s.apres != null && s.apres >= P.tour);
  if (!attente.length) return g(P, e);
  P.sauts = P.sauts.filter(s => !attente.includes(s));
  try { return g(P, e); } finally { P.sauts.push(...attente); }
})(etapeSautee);
