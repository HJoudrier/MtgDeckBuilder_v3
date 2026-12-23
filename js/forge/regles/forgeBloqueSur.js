/* =====================================================================
   js/forge/regles/forgeBloqueSur.js — « Whenever ~ blocks a creature »

   Lot F124. `Blocks | ValidCard$ Card.Self | ValidBlocked$ Creature` : le
   déclencheur ne part que si ce que le bloqueur bloque répond au filtre
   (Amphibious Kavu, Goblin Cadets : « blocks a creature »).
   ===================================================================== */

FORGE_MODES.Blocks = (juge => function (P, t, e, s, env) {
  if (!juge(P, t, e, s, env)) return false;
  if (!t.ValidBlocked) return true;
  const bloques = P.combat ? [...P.combat.bloquesPar.entries()].filter(([, bs]) => bs.includes(e.id)).map(([a]) => a) : [];
  return bloques.some(a => valideOuRien(P, obj(P, a), t.ValidBlocked, s, env));
})(FORGE_MODES.Blocks);
forgeSait('param', 'Blocks.ValidBlocked');
