/* =====================================================================
   js/forge/regles/forgeMelange.js — Mélanger la bibliothèque après un déplacement désigné

   Lot F120. `ChangeZone | Destination$ Library | Shuffle$ True | Defined$ …`
   (Kogla and Yidaro : « shuffle this card into your library from your
   graveyard ») : la branche de recherche mélangeait déjà (js/forge/regles/forgeEffetsA.js,
   `_melange`), celle qui déplace un objet désigné laissait la carte sur le
   dessus, d'où on la repiochait aussitôt.
   ===================================================================== */

FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  const vise = t.Shuffle === 'True' && zoneForge(t.Destination) === 'bibliotheque' && (t.Defined || env.op.slot != null);
  const proprios = vise ? new Set([env.ctrl, ...objetsForge(P, t, env).filter(o => o && o.j == null).map(o => o.prop)]) : null;
  yield* g(P, t, env);
  if (proprios) proprios.forEach(j => melangeHasard(P.rng, P.joueurs[j].bibliotheque));
})(FORGE_API.ChangeZone.gen);
