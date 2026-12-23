/* =====================================================================
   js/forge/regles/forgeCouleursTout.js — `Colors$ All` : les cinq couleurs
   ===================================================================== */

/* —— « Becomes all colors » : Tam, Mindful First-Year ————————————————————————————

   Forge écrit `Colors$ All` pour les cinq couleurs d'un coup ; la lecture des mots de couleur,
   plus bas, ne connaît que leurs noms. */

couleursMots = (g => function (txt) {
  return /(^|[\s,&])All($|[\s,&])/.test(String(txt || '')) ? ['W', 'U', 'B', 'R', 'G'] : g(txt);
})(couleursMots);
