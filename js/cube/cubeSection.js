/* =====================================================================
   js/cube/cubeSection.js — La page « Cubes » : la liste, puis un cube ouvert

   Un seul sous-onglet, quatre vues : les cubes, un cube, le draft en cours
   (js/cube/draftSection.js) et l'épreuve d'un cube (js/cube/epreuveSection.js). `S.cubeVue` dit laquelle ; elle se sauvegarde,
   pour qu'un rechargement au milieu d'un draft y ramène.

   La page ne se peint que sous les yeux : dresser le portrait de cinq cents
   cartes à chaque `renderAll()` serait payé par ceux qui n'ont pas de cube.
   ===================================================================== */

const nomSectionCube = s => t('cube.section.' + s);

/* Changer de vue, et revenir en haut : une autre vue est une autre lecture. */
function vueCube(page, cle) {
  S.cubeVue = {page, cle: cle || S.cubeVue.cle || ''};
  scheduleSave();
  if (S.onglet !== 'cubes') activerOnglet('cubes'); else renderS();
  if (typeof window !== 'undefined') window.scrollTo({top: 0, behavior: 'auto'});
}

/* Le draft laissé en route, rappelé en tête de la liste et du cube. */
function rappelDraftHTML() {
  const d = S.draft;
  if (!d) return '';
  return `<div class="cube-rappel" role="status"><span>${esc(d.fini ? t('draft.rappelFini', {nom: d.nom})
    : t('draft.rappel', {nom: d.nom, booster: d.manche + 1, prise: priseDraft()}))}</span>
    <button type="button" class="btn sm pri" data-act="draftReprend">${t(d.fini ? 'draft.voirDecks' : 'draft.reprendre')}</button></div>`;
}

/* La carte qui illustre un cube : la première qu'on ait mise de côté, sinon la première tout court. */
const illuCube = c => c.verrous[0] || c.cartes[0] || '';

function vignetteCube(cle) {
  const c = S.cubes[cle], n = c.cartes.length, a = c.cartes.filter(x => quantiteCollection(x) > 0).length;
  return `<article class="trouve" aria-label="${esc(c.nom)}">
    <div class="trouve-illu" data-illu="${esc(illuCube(c))}" aria-hidden="true"></div>
    <div class="trouve-corps"><h4>${esc(c.nom)}</h4>
      <div class="small muted">${estCubelet(c) ? t('cubelet.nom') + ' · ' : ''}${t('cube.surTaille', {n, taille: c.taille})}</div>
      <div class="small muted">${t('cube.possedees', {n: a, total: n})}</div></div>
    <div class="trouve-gestes"><button type="button" class="btn sm pri" data-act="cubeOuvre" data-cube="${esc(cle)}">${t('cube.ouvrir')}</button>
      ${estCubelet(c) ? jouerCubeletHTML(cle, n) : `<button type="button" class="btn sm" data-act="draftPrepare" data-cube="${esc(cle)}"${draftJoueursMax(n) < 2 ? ' disabled' : ''}>${t('draft.lancer')}</button>`}</div>
  </article>`;
}

function listeCubesHTML() {
  const l = clesCubes();
  return `${rappelDraftHTML()}${rappelEpreuveHTML()}<div class="cube-tete"><p class="small muted">${t('cube.aide')}</p>
      <button type="button" class="btn pri" data-act="cubeNouveau">${t('cube.nouveau')}</button></div>
    ${l.length ? `<div class="trouves-grille">${l.map(vignetteCube).join('')}</div>` : `<div class="empty">${t('cube.aucun')}</div>`}`;
}

/* L'équilibre : ce que chaque section contient, ce qu'elle vise, sa courbe. */
function equilibreCubeHTML(b) {
  return `<div class="cube-defile"><table class="cube-table"><caption class="sr-seul">${t(b.plan.tout ? 'cubelet.repartition' : 'cube.equilibre')}</caption>
    <thead><tr><th scope="col">${t('cube.col.section')}</th><th scope="col">${t('cube.col.cartes')}</th><th scope="col">${t('cube.col.creatures')}</th>
      ${['0–1', '2', '3', '4', '5', '6+'].map(x => `<th scope="col" title="${esc(t('cube.col.cout', {n: x}))}">${x}</th>`).join('')}</tr></thead>
    <tbody>${CUBE_SECTIONS.filter(s => (!b.plan.tout && b.plan[s]) || b.comptes.sections[s].n).map(s => {
    const x = b.comptes.sections[s], vise = b.plan.tout ? null : b.plan[s] || 0, court = vise != null && x.n < vise, terrain = s === 'terrains';
    return `<tr><th scope="row">${CUBE_COULEURS.includes(s) ? symIcon(s) + ' ' : ''}${esc(nomSectionCube(s))}</th>
      <td class="${court ? 'cube-court' : ''}">${x.n}${vise == null ? '' : ' / ' + vise}</td><td>${terrain ? '—' : x.creatures}</td>
      ${x.courbe.map(n => `<td>${terrain ? '—' : n || '·'}</td>`).join('')}</tr>`;
  }).join('')}</tbody></table></div>`;
}

function archetypesCubeHTML(c, b) {
  const paires = pairesCube(couleursCube(c));
  return estCubelet(c) || !paires.length ? '' : `<h4>${t('cube.archetypes')}</h4><ul class="cube-archetypes">${paires.map(p => `<li><span class="trouve-mana" aria-hidden="true">${p.split('').map(c => symIcon(c)).join('')}</span>
    <span><b>${esc(t('cube.arch.' + CUBE_ARCHETYPES[p].id))}</b> <small class="muted">${t('commun.nCartes', {n: b.archetypes[p]})}</small><br>
    <small class="muted">${esc(t('cube.archAide.' + CUBE_ARCHETYPES[p].id))}</small></span></li>`).join('')}</ul>`;
}

/* Une carte du cube : sa fiche, son coût, ce qu'elle coûterait, et les trois gestes. */
function carteCubeHTML(c, f) {
  const nom = esc(f.nom), verrou = c.verrous.includes(f.nom), a = quantiteCollection(f.nom) > 0, montre = nomAffiche(f.nom);
  return `<li class="${a ? 'acquise' : 'cube-manque'}"><button type="button" class="cube-nom" data-act="fiche" data-name="${nom}">${esc(montre)}</button>
    <span class="cube-cout">${f.card && f.section !== 'terrains' ? manaHTML(f.card, true) : ''}</span>
    <small>${a ? '' : f.prix > 0 ? eur(estimeAchat(f.prix)) : t('commun.prixInconnu')}</small>
    <span class="cube-gestes">
      <button type="button" class="btn sm" data-act="cubeVerrou" data-nom="${nom}" aria-pressed="${verrou}" title="${t('cube.verrouInfo')}" aria-label="${esc(t('cube.verrouDe', {nom: montre}))}">${icone('lock')}</button>
      <button type="button" class="btn sm" data-act="cubeRemplace" data-nom="${nom}" title="${t(compositionLibre(c) ? 'cubelet.remplaceInfo' : 'cube.remplaceInfo')}" aria-label="${esc(t('cube.remplaceDe', {nom: montre}))}">↻</button>
      <button type="button" class="btn sm" data-act="cubeRetire" data-nom="${nom}" title="${t('cube.retireInfo')}" aria-label="${esc(t('cube.retireDe', {nom: montre}))}">✕</button>
    </span></li>`;
}

function sectionCubeHTML(c, titre, fiches) {
  if (!fiches.length) return '';
  const tri = [...fiches].sort((a, b) => (a.paire || '').localeCompare(b.paire || '') || a.tranche - b.tranche || nomAffiche(a.nom).localeCompare(nomAffiche(b.nom)));
  return `<section class="cube-section"><h4>${esc(titre)} <small class="muted">${fiches.length}</small></h4><ul>${tri.map(f => carteCubeHTML(c, f)).join('')}</ul></section>`;
}

/* Ce qu'on fait d'un cube : le drafter et le faire tester par des bots, ou, d'un cubelet, y jouer. */
function jouerCubeHTML(c, cle) {
  const n = c.cartes.length, court = draftJoueursMax(n) < 2 ? ' disabled' : '';
  if (estCubelet(c)) return jouerCubeletHTML(cle, n, 'btn pri');
  return `<button type="button" class="btn pri" data-act="draftPrepare" data-cube="${esc(cle)}"${court}>${t('draft.lancer')}</button>
      ${EPREUVES.par[cle] ? `<button type="button" class="btn" data-act="epreuveVoir" data-cube="${esc(cle)}">${t('epreuve.voirDernier')}</button>`
    : `<button type="button" class="btn" data-act="epreuvePrepare" data-cube="${esc(cle)}"${court}>${t('epreuve.lancer')}</button>`}`;
}

function cubeOuvertHTML(c) {
  const b = bilanCube(c), n = c.cartes.length, manque = c.taille - n;
  const inconnues = b.inconnues.map(ficheDraft);
  return `${rappelDraftHTML()}${rappelEpreuveHTML()}
    <div class="cube-tete"><button type="button" class="btn sm" data-act="cubeListe">← ${t('cube.tous')}</button><h3>${esc(c.nom)}</h3></div>
    <div class="cube-actions">
      ${jouerCubeHTML(c, S.cubeVue.cle)}
      ${manque > 0 ? `<button type="button" class="btn" data-act="cubeComplete">${t('cube.completer', {n: manque})}</button>` : ''}
      <button type="button" class="btn" data-act="cubeRefaire">${t('cube.refaire')}</button>
      <button type="button" class="btn" data-act="cubeAjoute">${t('cube.ajouter')}</button>
      <button type="button" class="btn" data-act="cubeExporte">${t('commun.exporter')}</button>
      <button type="button" class="btn danger" data-act="cubeSupprime">${t('commun.supprimer')}</button>
    </div>
    <div class="row"><span class="pill"><b>${n} / ${c.taille}</b> ${t('cube.pill.cartes')}</span>${pilluleCouleursCube(c)}
      <span class="pill"><b>${n - b.manquantes.length}</b> ${t('cube.pill.possedees')}</span>
      ${b.manquantes.length ? `<span class="pill"><b>${b.manquantes.length}</b> ${t('cube.pill.aAcheter')} · ${eur(b.cout)}${b.sansPrix ? ' ' + t('cube.pill.sansPrix', {n: b.sansPrix}) : ''}</span>` : ''}</div>
    ${manque > 0 ? `<div class="warnbox">${t(c.source !== 'collection' ? 'cube.court' : compositionLibre(c) ? 'cubelet.courtCollection' : 'cube.courtCollection', {n: manque})}</div>` : ''}
    ${estCubelet(c) ? reglesCubeletHTML() : ''}
    <h4>${t(compositionLibre(c) ? 'cubelet.repartition' : 'cube.equilibre')}</h4>${equilibreCubeHTML(b)}
    ${archetypesCubeHTML(c, b)}
    ${liensCubeHTML(c)}
    <h4>${t('trouve.cartes')}</h4>
    <div class="cube-cartes">${CUBE_SECTIONS.map(s => sectionCubeHTML(c, nomSectionCube(s), b.sections[s])).join('')}${sectionCubeHTML(c, t('cube.inconnues'), inconnues)}</div>`;
}

/* Repeindre la page, si on la regarde. */
function renderS() {
  const corps = document.getElementById('bodyS');
  if (!corps || S.onglet !== 'cubes') return;
  if (S.cubeVue.page === 'draft' && !S.draft) S.cubeVue.page = cubeOuvert() ? 'cube' : 'liste';
  if (['cube', 'epreuve'].includes(S.cubeVue.page) && !cubeOuvert()) S.cubeVue.page = 'liste';
  chargeEpreuves();
  corps.innerHTML = S.cubeVue.page === 'draft' ? draftHTML() : S.cubeVue.page === 'epreuve' ? epreuveHTML(S.cubeVue.cle, cubeOuvert()) : S.cubeVue.page === 'cube' ? cubeOuvertHTML(cubeOuvert()) : listeCubesHTML();
  const indice = document.getElementById('hintS');
  if (indice) indice.textContent = S.cubeVue.page === 'liste' && clesCubes().length ? t('cube.nCubes', {n: clesCubes().length}) : '';
  majIllustrations(corps);
}

/* Repeindre après un geste sur une ligne, et rendre le focus au bouton pressé :
   au clavier, on enchaîne les cartes sans repartir du haut. */
function repeintCube(act, nom) {
  renderS();
  const b = [...document.querySelectorAll(`#bodyS [data-act="${act}"]`)].find(x => x.dataset.nom === nom);
  if (b) b.focus({preventScroll: true});
}
