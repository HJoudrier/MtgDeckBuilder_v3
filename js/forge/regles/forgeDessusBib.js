/* =====================================================================
   js/forge/regles/forgeDessusBib.js — La condition « la carte du dessus de sa bibliothèque »

   Lot F119. `TopCardOfLibraryIs$ Card.Black` (Vampire Nocturnus) ou
   `TopCardOfLibraryIs$ Goblin` (Conspicuous Snoop) subordonne une statique à
   la nature de la carte du dessus de la bibliothèque de son contrôleur ; sans
   carte, la condition est fausse. Elle s'ajoute aux autres conditions par
   `conditionForge()`, d'où sa place hors du fichier des conditions.
   ===================================================================== */

forgeSait('param', 'Continuous.TopCardOfLibraryIs');

conditionForge = (g => function (P, t, env) {
  if (t.TopCardOfLibraryIs) {
    const J = P.joueurs[env.ctrl], id = J && J.bibliotheque[J.bibliotheque.length - 1];
    const o = id != null ? obj(P, id) : null;
    const filtre = /^[A-Za-z]+$/.test(t.TopCardOfLibraryIs) ? 'Card.' + t.TopCardOfLibraryIs : t.TopCardOfLibraryIs;
    if (!o || !forgeValideObjet(P, o, filtre, env.src, env.ctrl, env)) return false;
  }
  return g(P, t, env);
})(conditionForge);
