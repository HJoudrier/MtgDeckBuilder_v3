/* =====================================================================
   js/ficheVisuel.js — Le visuel de la fiche, et la porte de ses éditions

   Trois états : le visuel est là, il se cherche encore — une carte vide à ses
   proportions et son icône de chargement —, ou il n'y en a pas, auquel cas le
   panneau de texte prend sa place. Dessous, un bouton qui dit combien on en
   possède et ouvre la grille des éditions.
   ===================================================================== */

/* Carte rendue en texte, à la place du visuel : coût, type, force et
   endurance, coût converti et texte oracle. Sert quand l'image est
   absente, désactivée, ou qu'elle n'a pas pu se charger. */
function ficheTexteHTML(card) {
  const pt = (card.force != null && card.endurance != null) ? `${card.force}/${card.endurance}` : '';
  return `<div class="visuwrap">
      <div class="carte-texte">
        <div class="ct-h">
          <span class="ct-nom"${titreNomAnglais(card.name)}>${esc(nomAffiche(card.name))}</span>
          <span class="costs">${manaHTML(card, true)}</span>
        </div>
        <div class="ct-type small">${esc(typeAffiche(card.name, card.type))}${card.cmc ? ` · ${t('commun.cmc')} ${card.cmc}` : ''}</div>
        <div class="ct-texte">${esc((texteAffiche(card.name, card.text) || t('visuel.texteIndispo')).replace(/ \/\/ /g, '\n'))}</div>
        ${pt ? `<div class="ct-pt mono">${pt}</div>` : ''}
      </div>
    </div>`;
}

/* Le visuel n'a pas pu se charger : le texte prend sa place. */
/* La fiche ouverte se reconstruit quand Scryfall a répondu — ou renoncé —
   sans quoi l'attente affichée resterait à tourner pour rien. */
function rafraichirFiche() {
  const dlg = document.getElementById('dlg');
  const el = dlg && dlg.open && dlg.querySelector('.fiche[data-fiche]');
  if (el) openCardModal(el.getAttribute('data-fiche'));
}

/* Carte vide et son icône de chargement, le temps que le visuel arrive. */
function visuelAttenteHTML() {
  return `<div class="visuwrap">
    <div class="visu-attente" role="status" aria-label="${t('visuel.chargement')}">
      <span class="spin" aria-hidden="true"></span>
    </div>
  </div>`;
}

function ficheImageKO(img) {
  const wrap = img && img.closest('.visuwrap');
  const c = img && find(img.getAttribute('data-name') || '');
  if (wrap && c) wrap.outerHTML = ficheTexteHTML(c);
}

/* Sous le visuel : combien d'exemplaires on possède, et la porte de la fenêtre
   des éditions (js/fenEditions.js). Vert quand la carte est en collection,
   rouge quand elle n'y est pas ; le texte le dit aussi, la couleur n'est pas
   seule à porter le sens. */
function blocVersions(card) {
  if (!card || card.unknown) return '';
  const n = quantiteCollection(card.name);
  return `<div class="vers">
    <button type="button" class="vers-voir ${n ? 'ok' : 'ko'}" data-act="ouvrirEditions" data-name="${esc(card.name)}">
      <b>${n ? t('edit.nCollection', {n}) : t('edit.horsCollection')}</b> — ${t('edit.voirToutes')}
    </button>
  </div>`;
}
