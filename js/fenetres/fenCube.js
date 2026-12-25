/* =====================================================================
   js/fenetres/fenCube.js — Les fenêtres du cube

   Créer un cube ou le refaire, y ajouter des cartes, l'exporter, le supprimer,
   et préparer un draft. Comme celle du générateur de deck, la fenêtre de création
   garde ses choix pour elle (`CUBE_CHOIX`) : elle ne règle aucun champ de `S`, et
   rien n'agit avant son bouton.
   ===================================================================== */

const CUBE_CHOIX = {cle: '', genre: 'draft', sobre: true, couleurs: CUBE_CINQ, equilibre: false, nom: '', taille: 360, source: 'collection', raretes: '', budget: '', oublie: false};
/* Les raretés offertes : un cube de communes est un genre à part entière. */
const CUBE_RARETES = ['', 'c', 'cu'];
let CUBE_EN_COURS = false;

function corpsCube() {
  const x = CUBE_CHOIX, sansArchive = catalogueAbsent(), c = S.cubes[x.cle];
  const cubelet = estCubelet(x), n = vivierCollection(x).length;
  const choix = (cle, options) => `<select id="cub_${cle}" data-cub="${cle}">${genOptions(String(x[cle]), options)}</select>`;
  return `${c ? '' : `<div class="field"><label class="lab" for="cub_genre">${t('cube.fen.genre')}</label>
      ${choix('genre', [['draft', t('cube.fen.genreDraft')], ['cubelet', t('cubelet.nom')]])}
      <div class="small muted">${t(cubelet ? 'cubelet.aide' : 'cube.fen.genreAide')}</div></div>`}
    <div class="field"><label class="lab" for="cub_nom">${t('cube.fen.nom')}</label>
      <input id="cub_nom" type="text" data-cub="nom" maxlength="80" autocomplete="off" value="${esc(x.nom)}" placeholder="${t(cubelet ? 'cubelet.nomDefaut' : 'cube.nomDefaut')}" style="width:100%"></div>
    ${choixCouleursHTML(x)}
    ${cubelet && couleursCube(x).length > 1 ? `<div class="field"><label class="row small gap-2"><input type="checkbox" data-cub="equilibre"${x.equilibre ? ' checked' : ''}> ${t('cubelet.equilibre')}</label>
      <div class="small muted">${t('cubelet.equilibreAide')}</div></div>` : ''}
    ${cubelet ? `<div class="field"><label class="row small gap-2"><input type="checkbox" data-cub="sobre"${x.sobre ? ' checked' : ''}> ${t('cubelet.sobre')}</label>
      <div class="small muted">${t('cubelet.sobreAide')}</div></div>`
    : `<div class="field"><label class="lab" for="cub_taille">${t('cube.fen.taille')}</label>
      ${choix('taille', CUBE_TAILLES.map(k => [String(k), t('cube.fen.tailleOption', {n: k, joueurs: draftJoueursMax(k)})]))}</div>`}
    <div class="field"><label class="lab" for="cub_source">${t('cube.fen.source')}</label>
      ${choix('source', [['collection', t('cube.fen.sourceCollection')], ...(sansArchive ? [] : [['tout', t('cube.fen.sourceTout')]])])}
      <div class="small muted">${sansArchive ? t('cube.fen.sansArchive') : t(x.source === 'tout' ? 'cube.fen.toutAide' : 'cube.fen.collectionAide')}</div></div>
    <div class="field"><label class="lab" for="cub_raretes">${t('cube.fen.raretes')}</label>
      ${choix('raretes', CUBE_RARETES.map(k => [k, t('cube.rarete.' + (k || 'toutes'))]))}</div>
    ${x.source === 'tout' ? `<div class="field"><label class="lab" for="cub_budget">${t('cube.fen.budget')}</label>
      <input id="cub_budget" type="number" min="0" step="10" data-cub="budget" value="${esc(x.budget)}" placeholder="${t('cube.fen.sansLimite')}">
      <div class="small muted">${t('cube.fen.budgetAide')}</div></div>` : ''}
    ${c && c.exclues.length ? `<label class="row small gap-2"><input type="checkbox" data-cub="oublie"${x.oublie ? ' checked' : ''}> ${t('cube.fen.oublie', {n: c.exclues.length})}</label>` : ''}
    <div class="warnbox">${t('cube.fen.offre', {n})}${c ? ' ' + t('cube.fen.garde', {n: c.verrous.length}) : ''}</div>`;
}

/* La fenêtre d'un cube neuf, ou celle qui refait le cube `cle`. */
function ouvreFenCube(cle) {
  const c = S.cubes[cle];
  Object.assign(CUBE_CHOIX, c ? {cle, genre: c.genre, sobre: c.sobre, couleurs: c.couleurs, equilibre: c.equilibre, nom: c.nom, taille: c.taille, source: c.source, raretes: c.raretes, budget: c.budget || '', oublie: false}
    : {cle: '', genre: 'draft', sobre: true, couleurs: CUBE_CINQ, equilibre: false, nom: '', taille: 360, source: S.collection.size || catalogueAbsent() ? 'collection' : 'tout', raretes: '', budget: '', oublie: false});
  if (catalogueAbsent()) CUBE_CHOIX.source = 'collection';
  openDialog(t(c ? 'cube.fen.refaireTitre' : 'cube.nouveau'), corpsCube(),
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn pri" id="cubeLance" data-act="cubeLance">${t(c ? 'cube.refaireOui' : 'cube.creer')}</button>
     ${zoneProgression()}`);
}

/* Un champ de la fenêtre. Seuls les sélecteurs et les cases la réécrivent : la frappe y perdrait son curseur. */
function saisieCube(el) {
  const k = el.dataset.cub;
  if (!k) return false;
  if (CUBE_EN_COURS) return true;
  if (k === 'couleurs') basculeCouleurCube(CUBE_CHOIX, el.value, el.checked);
  else CUBE_CHOIX[k] = el.type === 'checkbox' ? el.checked : k === 'taille' ? +el.value : el.value;
  const corps = document.getElementById('dlgBody');
  if ((el.tagName === 'SELECT' || ['sobre', 'couleurs', 'equilibre'].includes(k)) && corps) {
    corps.innerHTML = corpsCube();
    const neuf = el.id ? document.getElementById(el.id) : corps.querySelector(`[data-cub="${k}"]`);
    if (neuf) neuf.focus();
  }
  return true;
}

/* Un travail long lancé d'une fenêtre : un seul à la fois, son bouton figé, un échec dit. */
async function travailCube(f) {
  if (CUBE_EN_COURS) return;
  CUBE_EN_COURS = true;
  document.querySelectorAll('#cubeLance, #bodyS [data-act^="cube"]').forEach(b => { b.disabled = true; });
  try { await f(); } catch (err) { console.error(err); toast(t('cube.echec')); } finally {
    CUBE_EN_COURS = false;
    renderS();
    const b = document.getElementById('cubeLance');
    if (b) b.disabled = false;
  }
}

/* Créer ou refaire. Un cube où pas une carte n'entre n'est pas créé. */
function lanceCube() {
  return travailCube(async () => {
    const x = CUBE_CHOIX, budget = x.source === 'tout' ? Math.max(0, parseFloat(String(x.budget).replace(',', '.')) || 0) : 0;
    const reglages = {genre: x.genre, sobre: x.sobre, couleurs: x.couleurs, equilibre: x.equilibre, taille: estCubelet(x) ? CUBELET_TAILLE : x.taille, source: x.source, raretes: x.raretes, budget};
    const progres = (txt, fait, total) => majProgression(txt, fait, total);
    let c = S.cubes[x.cle], cle = x.cle;
    if (c) {
      const nom = x.nom.trim();
      if (nom && nom !== c.nom) { c.nom = ''; c.nom = nomCubeLibre(nom); }
      Object.assign(c, reglages);
      if (x.oublie) c.exclues = [];
      await refaitCube(c, progres);
    } else {
      const r = await composeCube({...reglages, graine: Date.now() >>> 0}, progres);
      if (!r.noms.length) { toast(t('cube.vide')); return; }
      cle = creerCube({...reglages, nom: x.nom.trim() || (estCubelet(x) ? t('cubelet.nomDefaut') : ''), cartes: r.noms});
      c = S.cubes[cle];
    }
    closeDialog();
    vueCube('cube', cle);
    toast(t(c.cartes.length < c.taille ? 'cube.faitCourt' : 'cube.fait', {nom: c.nom, n: c.cartes.length, taille: c.taille}));
  });
}

/* Ajouter des cartes par leur nom, une liste collée comprise. */
function ouvreAjoutCube() {
  openDialog(t('cube.ajouter'), `<p class="small muted">${t('cube.ajoutAide')}</p>
     <label class="sr-seul" for="cubeNoms">${t('cube.ajouter')}</label>
     <textarea id="cubeNoms" style="height:220px" placeholder="Lightning Bolt&#10;1 Counterspell"></textarea>`,
  `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
   <button type="button" class="btn pri" data-act="cubeAjouteOui">${t('commun.ajouter')}</button>`);
}

/* Verser la liste collée. Les noms qu'on n'a pas su lire restent dans le champ, pour être corrigés. */
function verseAjoutCube(c) {
  const champ = document.getElementById('cubeNoms');
  if (!champ) return;
  const r = ajouteAuCube(c, parseMtgoList(champ.value).map(x => x.name));
  renderS();
  if (r.inconnus.length) champ.value = r.inconnus.join('\n'); else closeDialog();
  toast([t('cube.ajoutees', {n: r.ajoutees}), r.deja ? t('cube.deja', {n: r.deja}) : '', r.inconnus.length ? t('cube.nonLues', {n: r.inconnus.length}) : ''].filter(Boolean).join(' '));
}

/* La liste du cube, ou ce qu'il en reste à acheter : une carte par ligne, que les sites de cubes et Cardmarket relisent. */
function texteExportCube(c, manquantes) {
  return c.cartes.filter(n => !manquantes || quantiteCollection(n) <= 0).map(n => '1 ' + n).join('\n');
}

function ouvreExportCube(c, manquantes) {
  const n = c.cartes.filter(x => quantiteCollection(x) <= 0).length, bouton = (v, cle, k) =>
    `<button type="button" data-act="cubeExporte" data-quoi="${v}" aria-pressed="${!!manquantes === (v === 'achats')}">${t(cle, {n: k})}</button>`;
  openDialog(t('cube.exportTitre', {nom: c.nom}), `<div class="seg">${bouton('tout', 'cube.exportTout', c.cartes.length)}${bouton('achats', 'cube.exportAchats', n)}</div>
     <textarea id="cubeTexte" readonly aria-label="${esc(t('cube.exportTitre', {nom: c.nom}))}" class="mt-2" style="height:260px">${esc(texteExportCube(c, manquantes))}</textarea>`,
  `<button type="button" class="btn" data-act="cubeCopie">${t('export.copier')}</button>
   <button type="button" class="btn pri" data-act="cubeTelecharge">${t('export.telecharger')}</button>
   <button type="button" class="btn" data-act="closeDialog">${t('commun.fermer')}</button>`);
}

function telechargeCube(c) {
  const champ = document.getElementById('cubeTexte'), a = document.createElement('a');
  if (!champ) return;
  a.href = URL.createObjectURL(new Blob([champ.value], {type: 'text/plain;charset=utf-8'}));
  a.download = `cube-${c.nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'liste'}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function ouvreSuppressionCube(c) {
  openDialog(t('cube.supprimeTitre', {nom: c.nom}), `<p>${t('cube.supprimeAide')}</p>`,
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn danger" data-act="cubeSupprimeOui">${t('commun.supprimer')}</button>`);
}

/* Combien s'assoient au draft. Un draft en cours serait remplacé : la fenêtre le dit. */
function ouvrePrepareDraft(cle) {
  const c = S.cubes[cle], max = draftJoueursMax(c.cartes.length);
  if (max < 2) return;
  const options = Array.from({length: max - 1}, (_, i) => [String(i + 2), t('draft.nJoueurs', {n: i + 2, bots: i + 1})]);
  openDialog(t('draft.prepare', {nom: c.nom}), `<div class="field"><label class="lab" for="draftJoueurs">${t('draft.joueurs')}</label>
      <select id="draftJoueurs">${genOptions(String(max), options)}</select>
      <div class="small muted">${t('draft.joueursAide', {boosters: DRAFT_BOOSTERS, cartes: DRAFT_CARTES})}</div></div>
    ${S.draft && !S.draft.fini ? `<div class="warnbox">${t('draft.remplace', {nom: esc(S.draft.nom)})}</div>` : ''}`,
  `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
   <button type="button" class="btn pri" data-act="draftCommence" data-cube="${esc(cle)}">${t('draft.commencer')}</button>`);
}

function ouvreAbandonDraft() {
  openDialog(t('draft.abandonner'), `<p>${t('draft.abandonAide')}</p>`,
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn danger" data-act="draftTermine">${t('draft.abandonner')}</button>`);
}
