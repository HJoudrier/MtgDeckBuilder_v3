/* =====================================================================
   js/forge/regles/forgeHistoire.js — Storied et l'histoire durable

   Lot F153. `K:Storied` (les Nains de la Terre du Milieu) : un joueur qui
   contrôle trois artefacts, légendaires ou Sagas, dont un permanent à
   histoire, a une « enduring story » pour le reste de la partie. Les
   cartes la lisent par `Condition$ EnduringStory`. L'histoire se juge au
   moment où on la lit, et reste acquise ensuite : elle ne se perd pas
   quand les permanents partent. Limite : un joueur qui la remplit sans
   que personne la lise avant que les permanents partent la perd.
   ===================================================================== */

forgeSait('kw', 'Storied');

motCleForge = (g => function (def, k, face, jetons) {
  if (k.trim() !== 'Storied') return g(def, k, face, jetons);
  def.params.histoire = true;
  return true;
})(motCleForge);

function histoireDe(P, j) {
  const J = P.joueurs[j];
  if (J.histoireDurable) return true;
  const mien = champDe(P, j), n = mien.filter(o => estType(o, 'artifact') || o.def.supers.includes('legendary') || (o.def.sousTypes || []).includes('saga')).length;
  if (n >= 3 && mien.some(o => o.def.params && o.def.params.histoire)) J.histoireDurable = true;
  return !!J.histoireDurable;
}

FORGE_CONDITIONS.EnduringStory = (P, env) => histoireDe(P, env.ctrl);
