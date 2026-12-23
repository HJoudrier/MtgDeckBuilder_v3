/* =====================================================================
   js/forge/regles/forgeDegatsTour.js — Ce que les dégâts de ce tour ont laissé derrière eux

   Lot F120. L'historique du tour (js/jeu/jeuHistorique.js) garde, pour qui le
   demande, les créatures et planeswalkers qui ont reçu plus de dégâts qu'il
   n'en fallait (« excess damage ») :
   - `Count$NumDamageThisTurn Card Creature.OppCtrl+wasDealtExcessDamageThisTurn,
     Planeswalker.OppCtrl+…` (Rith, Liberated Primeval) : combien de cibles
     d'un adversaire ont reçu des dégâts de trop. Le permanent mort sur ces
     dégâts compte encore : on lit son instantané, non sa zone.
   - `TriggeredCard$TotalDamageThisTurn Card.RememberedPlayerCtrl` (Grothama) :
     les dégâts que la carte qui part avait reçus ce tour, de sources que
     contrôle le joueur retenu.
   ===================================================================== */

forgeSait('expr', 'Count$NumDamageThisTurn', 'TriggeredCard$TotalDamageThisTurn');
forgeSait('filtre', 'wasDealtExcessDamageThisTurn');

/* Les dégâts reçus ce tour, par contrôleur de la source ; et les cibles qui ont reçu un excès. */
infligeUnePart = (g => function (P, src, cible, n, combat) {
  const o = cible && cible.j == null && cible.zone === 'champ' ? cible : null;
  const avant = o ? o.bless : 0, vie = o && estCreature(o) ? Math.max(0, car(P, o).endurance - avant) : null;
  const r = g(P, src, cible, n, combat);
  if (o && r > 0) {
    const t = o.degatsPar && o.degatsPar.tour === P.tour ? o.degatsPar : (o.degatsPar = {tour: P.tour, par: {}});
    t.par[src.ctrl] = (t.par[src.ctrl] || 0) + r;
    if (vie != null && r > vie) {
      const h = histoire(P);
      (h.exces = h.exces || []).push({...instantane(P, o), degatsPar: t, enTrop: r - vie});
    }
  }
  return r;
})(infligeUnePart);

exprEtendue = (g => function (P, tete, q, env) {
  let m;
  if (tete === 'Count' && (m = /^NumDamageThisTurn Card (.+)$/.exec(q))) {
    const alts = m[1].split(',').map(a => a.replace(/\+wasDealtExcessDamageThisTurn/, ''));
    const vus = new Set();
    return ((histoire(P).exces || []).filter(s => !vus.has(s.id) && alts.some(a => forgeValideObjet(P, s, a, env.src, env.ctrl, env)) && vus.add(s.id))).length;
  }
  if (tete === 'TriggeredCard' && (m = /^TotalDamageThisTurn Card\.RememberedPlayerCtrl$/.exec(q))) {
    const e = (env.ctx || {}).evt || {}, o = e.lki || obj(P, e.id);
    const j = (env.ctx.memoJ || [])[0];
    const t = o && (o.degatsPar || (obj(P, o.id) || {}).degatsPar);
    return t && t.tour === P.tour && j != null ? t.par[j] || 0 : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'wasDealtExcessDamageThisTurn') return (histoire(P).exces || []).some(s => s.id === o.id);
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
