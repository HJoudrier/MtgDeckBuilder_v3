/* =====================================================================
   js/forge/regles/forgeCauseEntree.js — Ce qui a causé une entrée, et « pas avec cette capacité »
   ===================================================================== */

/* —— « Si ce n'est pas avec cette capacité » : Kodama of the East Tree ————————————

   Le Kodama met en jeu un permanent depuis la main ; ce permanent, en entrant, ne doit pas déclencher
   le Kodama une seconde fois. Chaque déplacement vers le champ est donc marqué de la source de
   l'effet qui l'a causé, tant que cet effet s'exécute : un objet est recréé à chaque changement de
   zone, la marque ne survit pas à un nouveau passage. */

FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  const avant = P.causeEntree;
  P.causeEntree = env.src && env.src.id != null ? env.src.id : null;
  try { yield* g(P, t, env); } finally { P.causeEntree = avant; }
})(FORGE_API.ChangeZone.gen);

deplace = (g => function (P, id, vers, opts) {
  const n = g.call(this, P, id, vers, opts);
  if (n != null && vers === 'champ' && P.causeEntree != null) { const o = obj(P, n); if (o) o.parCapacite = P.causeEntree; }
  return n;
})(deplace);

FORGE_MODES.ChangesZone = (juge => function (P, t, e, s, env) {
  if (!juge(P, t, e, s, env)) return false;
  if (t.NotThisAbility === 'True') {
    const entrant = objetZone(P, e) || obj(P, e.id);
    if (entrant && entrant.parCapacite != null && s && entrant.parCapacite === s.id) return false;
  }
  return true;
})(FORGE_MODES.ChangesZone);
forgeSait('param', 'ChangesZone.NotThisAbility');
