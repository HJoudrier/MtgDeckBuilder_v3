/* =====================================================================
   js/forge/lecture/forgeExprI.js — Des expressions que le tour et le coût ont rempli

   Lot F130.
   - `Count$TotalDamageDoneByThisTurn` : tous les dégâts que cette source
     a infligés ce tour, aux joueurs comme aux objets (Corrupt, Brightflame :
     « you gain life equal to the damage dealt this way »). Le total se tient
     dans l'historique du tour, par source ;
   - `PlayerCountPlayers$AttackersDeclared` : combien de joueurs ont déclaré
     des attaquants ce tour (Charging Cinderhorn) ;
   - `Discarded$CardManaCost`, `Exiled$CardPower` : la carte que le coût
     vient de défausser ou d'exiler (Mercurial Chemister, Corpse Lunge) ;
   - `Targeted$CardCounters.ALL` et `.LOYALTY` : tous les marqueurs de la
     cible, ou sa loyauté (Drain Life, Dismantle).
   ===================================================================== */

noteHistorique = (g => function (P, e) {
  g(P, e);
  const h = histoire(P);
  if ((e.t === 'degatsJoueur' || e.t === 'degatsObjet') && e.source != null) plusUn(h.degatsDe = h.degatsDe || {}, e.source, e.n || 0);
  if (e.t === 'attaquants') (h.attaquantsDeclares = h.attaquantsDeclares || new Set()).add(e.joueur);
})(noteHistorique);

exprEtendue = (g => function (P, tete, q, env) {
  const ctx = env.ctx || {};
  if (tete === 'Count' && q === 'TotalDamageDoneByThisTurn') return env.src ? (histoire(P).degatsDe || {})[env.src.id] || 0 : 0;
  if (tete === 'PlayerCountPlayers' && q === 'AttackersDeclared') return (histoire(P).attaquantsDeclares || new Set()).size;
  if ((tete === 'Discarded' || tete === 'Exiled') && /^Card(ManaCost|Power|Toughness)$/.test(q)) {
    const cp = ctx.coutPaye || (env.src && env.src.lance && env.src.lance.coutPaye) || {};
    return objetsDeIds(P, (tete === 'Discarded' ? cp.defausses : cp.exiles) || []).reduce((s, o) => s + caracForge(P, o, q), 0);
  }
  if (tete === 'Targeted' && /^CardCounters\.(ALL|LOYALTY)$/.test(q)) {
    const o = cibleForge(P, env, false);
    if (!o || o.j != null) return 0;
    return q.endsWith('ALL') ? Object.values(o.marq || {}).reduce((s, n) => s + (+n || 0), 0) : (o.marq || {}).loyaute || 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$TotalDamageDoneByThisTurn', 'PlayerCountPlayers$AttackersDeclared', 'Discarded$CardManaCost', 'Exiled$CardPower',
  'Targeted$CardCounters');
