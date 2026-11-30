/* =====================================================================
   js/decksCarrousel.js — Les illustrations des decks, en carrousel

   En tête de « Mes decks » comme d'« Externes », une rangée de diapositives :
   l'illustration de chaque deck, son nom, son format, ses cartes, et le geste
   qui y mène — travailler dessus, ou ouvrir son onglet quand c'est le deck
   ouvert. La rangée défile d'un geste du doigt ou de la molette, et ses deux
   flèches la font avancer d'un écran ; le CSS (`scroll-snap`) arrête chaque
   diapositive à la marge, sans script. Chaque vignette de la liste porte aussi
   un bandeau de la même image.

   Les images viennent après coup (js/decksIllustration.js) : une diapositive
   s'écrit d'abord sans image, et `majIllustrations()` la peint en place. La
   rangée n'est pas renvoyée au début quand la page se repeint : on lit son
   défilement avant d'écrire, on le rend après.
   ===================================================================== */

/* Le bandeau d'une vignette : l'image du deck, ou un fond neutre tant qu'il n'y en a pas. */
function bandeauDeck(cle) {
  const nom = illustrationDeck(cle);
  return `<div class="deck-bandeau" data-illu="${esc(nom || '')}" role="img" aria-label="${esc(nom ? t('car.illustration', {carte: nomAffiche(nom)}) : t('car.aucune'))}"></div>`;
}

function diapositiveDeck(cle) {
  const b = bilanDeck(cle), d = b.deck, actif = cle === S.deckActif, nom = illustrationDeck(cle);
  return `<article class="car-slide${actif ? ' actif' : ''}" aria-label="${esc(d.nom)}">
    <div class="car-illu" data-illu="${esc(nom || '')}" role="img" aria-label="${esc(nom ? t('car.illustration', {carte: nomAffiche(nom)}) : t('car.aucune'))}"></div>
    <div class="car-legende">
      <b class="car-nom">${esc(d.nom)}</b>
      <span class="small">${esc(b.format.label)} · <span class="mono">${b.cartes}/${b.format.size}</span> ${t('decks.cartes', {n: b.cartes})}${nom ? ` · ${esc(nomAffiche(nom))}` : ''}</span>
      ${actif
        ? `<button type="button" class="btn sm" data-act="ongletDeck">${t('decks.ouvrirOnglet')}</button>`
        : `<button type="button" class="btn sm pri" data-act="activerDeck" data-deck="${esc(cle)}">${t('decks.travailler')}</button>`}
    </div>
  </article>`;
}

/* Le carrousel de l'onglet : `id` nomme sa piste, que les flèches font défiler. Rien pour un onglet sans deck. */
function carrouselHTML(cles, id) {
  if (!cles.length) return '';
  return `<div class="car" role="region" aria-roledescription="${esc(t('car.nom'))}" aria-label="${esc(t('car.aria'))}">
    <button type="button" class="btn sm car-fleche gauche" data-act="carrouselDecks" data-sens="-1" data-piste="${id}" aria-label="${esc(t('car.precedent'))}">‹</button>
    <div class="car-piste" id="${id}" tabindex="0">${cles.map(diapositiveDeck).join('')}</div>
    <button type="button" class="btn sm car-fleche droite" data-act="carrouselDecks" data-sens="1" data-piste="${id}" aria-label="${esc(t('car.suivant'))}">›</button>
  </div>`;
}

/* Écrire une page de decks sans renvoyer la rangée au début. */
function ecritDecks(corps, html) {
  const avant = {};
  corps.querySelectorAll('.car-piste').forEach(p => { avant[p.id] = p.scrollLeft; });
  corps.innerHTML = html;
  corps.querySelectorAll('.car-piste').forEach(p => { if (avant[p.id]) p.scrollLeft = avant[p.id]; });
  majIllustrations(corps);
}

/* Les flèches : un écran de diapositives à la fois, sans animation pour qui l'a coupée. */
function defileCarrousel(id, sens) {
  const piste = document.getElementById(id);
  if (!piste) return;
  const calme = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  piste.scrollBy({left: sens * Math.max(160, piste.clientWidth * 0.85), behavior: calme ? 'auto' : 'smooth'});
}
