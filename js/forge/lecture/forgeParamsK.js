/* =====================================================================
   js/forge/lecture/forgeParamsK.js — Lot F182 : la condition jugée sur la carte qui
   déclenche, et les dégâts qu'elle a reçus ce tour

   `CheckOnTriggeredCard$ X GE4` (les Zubera) : la SVar se compte avec
   pour source la carte de l'évènement, non celle qui écoute — c'est la
   même pour « when this dies », pas pour Tunnel Ignus qui écoute les
   terrains d'un autre. `Count$TotalDamageReceivedThisTurn` lit le relevé
   des dégâts du tour (js/forge/regles/forgeDegatsTour.js), que l'instantané garde
   désormais : la créature morte de ses blessures les porte encore.
   ===================================================================== */

conditionForge = (g => function (P, t, env) {
  if (!g(P, t, env)) return false;
  if (!t.CheckOnTriggeredCard) return true;
  const m = /^(\S+)\s+(\S+)$/.exec(t.CheckOnTriggeredCard), e = (env.ctx || {}).evt;
  if (!m || !e) return false;
  const carte = e.lki || (e.id != null ? obj(P, e.id) || P.lkis.get(e.id) : null);
  if (!carte) return false;
  return seuilForge(P, forgeNombre(P, m[1], {...env, src: carte}), m[2], env);
})(conditionForge);

instantane = (g => function (P, o) {
  const r = g(P, o);
  if (o.degatsPar) r.degatsPar = o.degatsPar;
  return r;
})(instantane);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'TotalDamageReceivedThisTurn') {
    const t = env.src && env.src.degatsPar;
    return t && t.tour === P.tour ? Object.values(t.par).reduce((s, n) => s + n, 0) : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('param', 'ChangesZone.CheckOnTriggeredCard');
forgeSait('expr', 'Count$TotalDamageReceivedThisTurn');
