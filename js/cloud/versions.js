/* =====================================================================
   js/cloud/versions.js — Les éditions d'une même carte

   Une carte a souvent dix illustrations. La fenêtre des éditions
   (js/fenetres/fenEditions.js) les montre en grille et permet d'en retenir une, qui
   devient son visage partout dans l'atelier : celles qu'on possède, relevées
   à l'import, et toutes celles que Scryfall connaît.
   ===================================================================== */

function aDeuxFaces(card) {
  return !!(card && card.imgB);
}

function autreFace(card) {
  if (!aDeuxFaces(card)) return '';
  return RETOURNEES.has(card.name) ? (card.imgN || card.img || '') : (card.imgB || '');
}

function faceVisible(card, grand) {
  if (!card) return '';
  const verso = RETOURNEES.has(card.name) && card.imgB;
  if (verso) return (grand && card.imgBL) ? card.imgBL : card.imgB;
  if (grand && card.imgL) return card.imgL;
  return card.imgN || card.img || '';
}

/* Le visuel se cherche encore : rien à montrer pour l'instant, mais un
   aller-retour est en vol. La fiche affiche alors une carte vide et son
   icône de chargement, plutôt que de retomber sur le panneau de texte —
   qui, lui, dit « pas de visuel », ce qui serait prématuré. */
function visuelEnRecherche(card, v) {
  if (!card) return false;
  if (card.editionsEtat === 'chargement') return true;
  if (card.visuelsEnCours) return true;
  if (v) {
    const cle = cleVersion(v);
    if ((card.visuels || {})[cle] || v.imgN || v.img) return false;
    if (cle !== cleImpression(card.set, card.num)) return false;
  }
  return !!card.imgEnCours;
}

/* Retenir une édition : son illustration devient celle de la carte partout —
   vignettes de la collection, aperçu au survol, deck. L'édition de référence,
   le prix et le lien d'achat ne suivent que si cette édition est possédée :
   choisir une illustration ne doit pas laisser croire qu'on possède
   l'impression, ni fausser le budget. */
function choisirVersion(nom, cle, depuisGrille) {
  const card = find(nom); if (!card || !cle) return;
  const v = editionsDeCarte(card).find(x => cleVersion(x) === cle);
  const u = (v && (v.imgN || v.img)) ? v : (card.visuels || {})[cle];
  if (!v || !u || u.ko) return;
  const possede = possedeVersion(card, cle) > 0;
  card.impressionChoisie = cle;
  card.imgImpression = cle;
  if (u.img) card.img = u.img;
  if (u.imgN) card.imgN = u.imgN;
  if (u.imgL) card.imgL = u.imgL;
  if (u.artist) card.artist = u.artist;
  card.imgB = u.imgB || '';
  card.imgBL = u.imgBL || '';
  if (possede) {
    card.set = v.set;
    card.num = v.num;
    card.setImporte = true;
    card.impressionKO = false;
    card.setName = u.setName || '';
    if (u.price) card.price = u.price;
    if (u.cmUrl) card.cmUrl = u.cmUrl;
  }
  RETOURNEES.delete(card.name);
  if (typeof scheduleSave === 'function') scheduleSave();
  renderAll();
  /* Depuis la grille, la fenêtre reste ouverte : seul son halo bouge. */
  if (depuisGrille) majHaloEditions(card); else openCardModal(card.name);
  toast(t(possede ? 'edit.retenue' : 'edit.retenueHors', {ed: `${v.set}${v.num ? ' n°' + v.num : ''}`}));
}

