/* =====================================================================
   js/cube/cubeCartes.js — Les cartes d'un cube, en lignes ou en vignettes

   La page d'un cube suit la fenêtre « Affichage » comme les autres listes de
   l'atelier : sa vue, ses colonnes, son groupement et son tri vivent sous la
   clé « cubes ». Sans réglage, on lit des lignes rangées par section, la
   forme qui tient un cube de cinq cents cartes sur le moins d'écrans.

   Les trois gestes — verrouiller, remplacer, retirer — sont les mêmes dans
   les deux vues : c'est `data-nom` qui les porte, et `repeintCube()`
   (js/cube/cubeSection.js) y retrouve le bouton pressé.
   ===================================================================== */

/* Les trois gestes d'une carte du cube, communs à la ligne et à la vignette. */
function gestesCarteCube(c, f) {
  const nom = esc(f.nom), montre = nomAffiche(f.nom);
  return `<span class="cube-gestes">
      <button type="button" class="btn sm" data-act="cubeVerrou" data-nom="${nom}" aria-pressed="${c.verrous.includes(f.nom)}" title="${t('cube.verrouInfo')}" aria-label="${esc(t('cube.verrouDe', {nom: montre}))}">${icone('lock')}</button>
      <button type="button" class="btn sm" data-act="cubeRemplace" data-nom="${nom}" title="${t(compositionLibre(c) ? 'cubelet.remplaceInfo' : 'cube.remplaceInfo')}" aria-label="${esc(t('cube.remplaceDe', {nom: montre}))}">↻</button>
      <button type="button" class="btn sm" data-act="cubeRetire" data-nom="${nom}" title="${t('cube.retireInfo')}" aria-label="${esc(t('cube.retireDe', {nom: montre}))}">✕</button>
    </span>`;
}

/* Ce que la carte coûterait à acheter, ou rien si on la possède. */
const prixCarteCube = f => quantiteCollection(f.nom) > 0 ? '' : f.prix > 0 ? eur(estimeAchat(f.prix)) : t('commun.prixInconnu');

function carteCubeHTML(c, f) {
  const nom = esc(f.nom);
  return `<li class="${quantiteCollection(f.nom) > 0 ? 'acquise' : 'cube-manque'}" data-card="${nom}"><button type="button" class="cube-nom" data-act="fiche" data-name="${nom}">${esc(nomAffiche(f.nom))}</button>
    <span class="cube-cout">${f.card && f.section !== 'terrains' ? manaHTML(f.card, true) : ''}</span>
    <small>${prixCarteCube(f)}</small>
    ${gestesCarteCube(c, f)}</li>`;
}

/* Le visuel d'une vignette, ou le cadre de texte qui le remplace quand
   personne n'en a l'image : le nom, le coût et le type disent encore la carte. */
function visuelCubeHTML(f) {
  const u = f.card && (f.card.imgN || f.card.img), montre = esc(nomAffiche(f.nom));
  return u ? `<img class="cimg" src="${esc(faceVisible(f.card))}" alt="${montre}" loading="lazy" decoding="async">`
    : `<span class="cname">${montre}</span>${f.card ? `<span class="costs">${f.section !== 'terrains' ? manaHTML(f.card, true) : ''}</span><small>${esc(f.card.type || '')}</small>` : ''}`;
}

/* La vignette : le liseré rouge des cartes à acheter est celui de toutes les
   grilles, et le prix sous l'image le dit en mots. */
function tuileCubeHTML(c, f) {
  const nom = esc(f.nom), a = quantiteCollection(f.nom) > 0;
  return `<div class="cardT card withimg ${a ? '' : 'achat'}" data-card="${nom}">
    <button type="button" class="cube-visuel" data-act="fiche" data-name="${nom}">${visuelCubeHTML(f)}</button>
    <div class="foot bot"><span class="mono">${a ? t('cube.possedee') : prixCarteCube(f)}</span>${gestesCarteCube(c, f)}</div>
  </div>`;
}

/* Les cartes, rangées comme la fenêtre « Affichage » le demande. Celles que
   l'atelier ne connaît pas n'ont ni couleur ni coût où se ranger : elles
   ferment la marche, sous leur propre titre, quel que soit le groupement. */
function cartesCubeHTML(c, b) {
  const grille = vueDe('cubes') === 'grid', mode = S.groupes.cubes;
  const rend = fiches => grille ? `${ouvreGrille('cubes', 'grid')}${fiches.map(f => tuileCubeHTML(c, f)).join('')}</div>`
    : `<ul>${fiches.map(f => carteCubeHTML(c, f)).join('')}</ul>`;
  const connues = CUBE_SECTIONS.flatMap(s => b.sections[s]).map(f => ({card: f.card, qty: 1, fiche: f}));
  const inconnues = b.inconnues.map(ficheDraft);
  return `<div class="cube-cartes cube-section${grille ? ' cube-grille' : ''}">
    ${connues.length ? rendGroupes('cubes', groupeCartes(connues, mode, S.tris.cubes), mode, l => rend(l.map(e => e.fiche))) : ''}
    ${inconnues.length ? `<h4>${t('cube.inconnues')} <small class="muted">${inconnues.length}</small></h4>${rend(inconnues)}` : ''}</div>`;
}

/* Demander les images qui manquent à la grille. Avec l'archive, il n'y en a
   pas ; sans elle, une carte tapée ou importée n'en a pas toujours. */
function demandeVisuelsCube() {
  const c = cubeOuvert();
  if (!c || S.cubeVue.page !== 'cube' || vueDe('cubes') !== 'grid') return;
  const sans = c.cartes.map(carteCube).filter(x => x && !x.unknown && !x.imgN && !x.img && !x.imgTried);
  if (sans.length) queueScryfall(sans);
}

/* Poser les images arrivées, vignette par vignette : repeindre la page à
   chaque lot de Scryfall ferait perdre au lecteur son bouton et sa place. */
function poseVisuelsCube() {
  document.querySelectorAll('#bodyS .cube-visuel').forEach(b => {
    if (b.querySelector('img')) return;
    const card = carteCube(b.dataset.name);
    if (card && !card.unknown && (card.imgN || card.img)) b.innerHTML = visuelCubeHTML(ficheCube(card));
  });
}
