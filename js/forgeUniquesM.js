/* =====================================================================
   js/forgeUniquesM.js — Lot F225 et suivants : des pièces isolées

   - « Destroy all creatures that were blocked by that creature this turn »
     (Glyph of Doom, Ride Down, Triton Tactics), « that blocked or were
     blocked by it » (Venomous Breath, Gaze of the Gorgon) : les filtres
     `blockedByRemembered` et `blockedRemembered` lisent les blocages du
     tour (`histoire(P).blocs`, js/forgeInstantsE.js) contre les créatures
     retenues.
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
