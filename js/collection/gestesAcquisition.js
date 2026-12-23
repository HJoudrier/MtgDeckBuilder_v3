/* =====================================================================
   js/collection/gestesAcquisition.js — Les gestes de l'acquisition en cours

   Commander (une carte ou toute la liste), recevoir, annuler. Aucune ne
   touche aux decks : seuls la collection et `S.enCours` bougent, et
   `recalculerAvecProgression()` reprend ce que le budget et la possession
   changent aux suggestions.

   Un maillon de la cascade de `js/socle/app.js`, comme les autres : il rend `true`
   s'il a traité le geste.
   ===================================================================== */

/* Mettre une ligne de la liste d'achats en commande : tous les exemplaires qui
   lui manquent, une commande se passant rarement carte à moitié. */
function mettreEnCommande(l) {
  S.enCours.set(l.card.name, (S.enCours.get(l.card.name) || 0) + l.manque);
}

function gestesAcquisition(act, b) {
  if (act === 'commander') {
    const l = wishlist().find(x => x.card.name === b.dataset.name);
    if (!l) return true;
    mettreEnCommande(l);
    toast(t('acq.enCours', {nom: l.card.name, n: l.manque}));
    recalculerAvecProgression(t('acq.commandeeReprise', {nom: l.card.name}));
    return true;
  }

  if (act === 'toutCommander') {
    const lignes = wishlist().slice();
    if (!lignes.length) return true;
    const n = lignes.reduce((t, l) => t + l.manque, 0);
    lignes.forEach(mettreEnCommande);
    toast(t('acq.toutPasse', {n}));
    recalculerAvecProgression(t('acq.listeCommandee'));
    return true;
  }

  if (act === 'recue') {
    const nom = b.dataset.name, qty = S.enCours.get(nom) || 0;
    if (!qty) return true;
    S.enCours.delete(nom);
    ajouteACollection(nom, qty);
    toast(t('acq.recus', {nom, n: qty}));
    recalculerAvecProgression(t('acq.recueReprise', {nom, n: qty}));
    return true;
  }

  if (act === 'annulerCommande') {
    const nom = b.dataset.name;
    if (!S.enCours.delete(nom)) return true;
    toast(t('acq.annulee', {nom}));
    recalculerAvecProgression(t('acq.annuleeReprise', {nom}));
    return true;
  }

  return false;
}
