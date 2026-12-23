/* =====================================================================
   js/interface/ficheVisuel.js — Le visuel de la fiche, et la porte de ses éditions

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
   des éditions (js/fenetres/fenEditions.js). Vert quand la carte est en collection,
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

/* La largeur d'une carte dans les grilles de l'atelier, mesurée sur celle qu'on a sous les yeux : la fiche et la
   fenêtre des éditions s'y règlent, pour que la carte ne paraisse jamais plus petite dans la fenêtre que dans
   la liste d'où l'on vient. Une page sans grille — la liste du deck — garde la dernière mesure, ou un défaut. */
let LARGEUR_GRILLE = 0;
function largeurCarteGrille() {
  const el = [...document.querySelectorAll('.grid .cimg, .sugrid .cimg')].find(e => e.offsetWidth > 0);
  /* Bornée : à une ou deux colonnes, la carte de la grille fait quatre cents pixels, et la fenêtre n'en a que faire. */
  if (el) LARGEUR_GRILLE = Math.min(320, Math.round(el.getBoundingClientRect().width));
  return LARGEUR_GRILLE || 180;
}

/* La carte de la fiche : un peu plus grande qu'une carte de la grille pour qu'elle domine, sans excès — jamais
   moins de 260 px, jamais plus de 360, et jamais moins que la grille elle-même. */
function largeurFiche() {
  const g = largeurCarteGrille();
  return Math.max(g, Math.min(360, Math.max(260, Math.round(g * 1.2))));
}
