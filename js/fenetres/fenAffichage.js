/* =====================================================================
   js/fenetres/fenAffichage.js — Fenêtre « Affichage » d'une liste de cartes

   Vue, nombre de colonnes, groupement et tri : les réglages de mise en page
   tenaient dans la barre de chaque section, en quatre ou cinq contrôles posés
   entre les boutons d'action. Les barres débordaient, et chaque geste
   repeignait aussitôt des centaines de vignettes. Une même fenêtre les
   rassemble désormais, en colonne, pour les six listes de l'atelier
   (`LISTES_AFFICHAGE`, js/socle/etat.js) : le bouton « Affichage » de la barre l'ouvre sur
   la liste qui le porte, et rien n'agit avant « Appliquer ».

   « Appliquer partout » verse le même réglage dans les six listes — on range
   tout l'atelier de la même façon d'un seul geste, au lieu d'ouvrir six fois
   la même fenêtre.
   ===================================================================== */

/* La liste que la fenêtre ouverte règle. Il n'y en a qu'une à la fois, la
   fenêtre étant modale — comme le brouillon qu'elle tient. */
let sectionAffichage = 'collection';

/* Les nombres de colonnes qu'on impose, « auto » mis à part : c'est la case
   à cocher qui porte ce choix-là, et le curseur ne parcourt que les autres. */
const COLONNES_IMPOSEES = COLONNES.filter(n => n > 0);

/* La position du curseur quand « Auto » est cochée : l'état ne retient alors
   aucun nombre, et le curseur doit tout de même se poser quelque part —
   là où on l'avait laissé, sans quoi décocher « Auto » ramènerait toujours au
   même nombre. */
let positionColonnes = 4;

function indexColonnes(n) {
  const i = COLONNES_IMPOSEES.indexOf(n);
  return i >= 0 ? i + 1 : positionColonnes;
}

/* La phrase qui dit, dans l'infobulle du bouton comme dans la fenêtre, ce qui
   est en vigueur pour une liste : le réglage n'est plus visible dans la
   barre, il doit se lire quelque part. */
function resumeAffichage(section) {
  const n = colonnesDe(section);
  const g = GROUPES[S.groupes[section]] || GROUPES.aucun;
  const tri = TRIS[S.tris[section]] || TRIS.cmc;
  const cols = n ? t('aff.nColonnes', {n}) : t('aff.colonnesAuto');
  const vue = vueDe(section) === 'grid' ? t('aff.grilleCols', {cols}) : t('aff.liste');
  return `${vue} · ${g.plat ? t('aff.sansGroupe') : t('aff.groupePar', {nom: g.label.toLowerCase()})} · ${t('aff.triePar', {nom: tri.label.toLowerCase()})}`;
}

function corpsAffichage() {
  const section = sectionAffichage;
  const liste = LISTES_AFFICHAGE[section];
  return avecBrouillon(() => {
    const n = colonnesDe(section);
    const auto = n === 0;
    const pos = indexColonnes(n);
    const grille = vueDe(section) === 'grid';
    const tris = TRIS_SECTION[section] || Object.keys(TRIS);
    /* Les deux dispositions sur une seule ligne : c'est un choix entre deux,
       et les empiler laissait croire à deux réglages séparés. */
    return `<div class="field">
      <label class="lab">${t('aff.disposition')}</label>
      <div class="choix-ligne">
        <label class="choix"><input type="radio" name="affVue" value="list" data-aff="vue" ${vueDe(section) === 'list' ? 'checked' : ''}> ${t('aff.Liste')}</label>
        <label class="choix"><input type="radio" name="affVue" value="grid" data-aff="vue" ${vueDe(section) === 'grid' ? 'checked' : ''}> ${t('aff.Grille')}</label>
      </div>
      <div class="small muted">${t('aff.listeAide')}</div>
    </div>
    <div class="field">
      <label class="lab">${t('aff.nbColonnes')}</label>
      <label class="choix"><input type="checkbox" id="affAuto" data-aff="auto" ${auto ? 'checked' : ''}> ${t('aff.auto')}</label>
      <input type="range" id="affColonnes" data-affglisse min="1" max="${COLONNES_IMPOSEES.length}" step="1"
        value="${pos}" aria-label="${t('aff.parLigne')}" aria-describedby="affColonnesVal">
      <div class="small muted" id="affColonnesVal">${auto
        ? t('aff.autantQue')
        : t('aff.nParLigne', {n: COLONNES_IMPOSEES[pos - 1]})}</div>
      ${grille ? '' : `<div class="small muted">${t('aff.listeUne')}</div>`}
    </div>
    <div class="field">
      <label class="lab" for="affGroupe">${t('aff.grouperPar')}</label>
      <select id="affGroupe" data-aff="groupe">
        ${groupesDe(section).map(k =>
          `<option value="${k}" ${S.groupes[section] === k ? 'selected' : ''}>${esc(GROUPES[k].label)}</option>`).join('')}
      </select>
    </div>
    <div class="field">
      <label class="lab" for="affTri">${t('aff.trierPar')}</label>
      <select id="affTri" data-aff="tri">
        ${tris.map(k =>
          `<option value="${k}" ${S.tris[section] === k ? 'selected' : ''}>${esc(TRIS[k].label)}</option>`).join('')}
      </select>
      <div class="small muted">${t('aff.ordreAide')}</div>
    </div>
    <div class="small muted">${esc(t('aff.enVigueur', {liste: liste.libelle, resume: resumeAffichage(section)}))}</div>
    <div class="small muted">${esc(t('aff.partoutAide', {listes: CLES_AFFICHAGE.map(c => LISTES_AFFICHAGE[c].libelle).join(', ')}))}</div>`;
  });
}

function majFenetreAffichage() {
  const dlg = document.getElementById('dlg');
  if (!dlg || !dlg.open) return;
  const corps = document.getElementById('dlgBody');
  if (!corps || !corps.querySelector('[data-aff]')) return;
  const y = corps.scrollTop;
  corps.innerHTML = corpsAffichage();
  corps.scrollTop = y;
}

/* Les quatre réglages de la fenêtre, au brouillon : rien ne bouge dans la
   liste avant « Appliquer ». */
function reglageAffichage(quoi, el) {
  const section = sectionAffichage;
  modifieBrouillon(() => {
    if (quoi === 'vue') S.vues[section] = el.value;
    else if (quoi === 'auto') S.colonnes[section] = el.checked ? 0 : COLONNES_IMPOSEES[positionColonnes - 1];
    else if (quoi === 'groupe') S.groupes[section] = el.value;
    else if (quoi === 'tri') S.tris[section] = el.value;
  });
  majFenetreAffichage();
}

/* Le curseur des colonnes décoche « Auto » du seul fait qu'on s'en serve :
   imposer un nombre, c'est cesser de s'en remettre à la largeur. La fenêtre
   n'est pas réécrite pendant le glissement — elle emporterait le curseur
   qu'on tient —, seules la case et la phrase sous elle suivent. */
function glisseColonnes(el) {
  positionColonnes = Math.min(COLONNES_IMPOSEES.length, Math.max(1, parseInt(el.value, 10) || 1));
  const n = COLONNES_IMPOSEES[positionColonnes - 1];
  modifieBrouillon(() => { S.colonnes[sectionAffichage] = n; });
  const auto = document.getElementById('affAuto');
  if (auto) auto.checked = false;
  const dit = document.getElementById('affColonnesVal');
  if (dit) dit.textContent = t('aff.nParLigne', {n});
}

/* Le réglage choisi, recopié dans les sept listes, le tri et le groupement
   là où la liste les offre — le taux d'inclusion d'EDHREC n'a pas de
   sens pour la collection, la quantité n'en a pas pour une proposition, et
   `TRIS_SECTION` (js/decks/groupes.js) le dit déjà. Une liste qui n'offre pas ce tri garde
   le sien plutôt qu'un ordre qu'elle ne saurait pas nommer. */
function verseAffichagePartout(conf) {
  CLES_AFFICHAGE.forEach(sec => {
    S.vues[sec] = conf.vue;
    S.colonnes[sec] = conf.colonnes;
    if (groupesDe(sec).includes(conf.groupe)) S.groupes[sec] = conf.groupe;
    if ((TRIS_SECTION[sec] || Object.keys(TRIS)).indexOf(conf.tri) >= 0) S.tris[sec] = conf.tri;
  });
}

/* « Appliquer » verse le réglage d'un coup. Le groupement et le tri changent
   l'ordre des cartes : la pagination de la collection repart de sa première
   page, sinon la fin d'une liste rangée autrement ne voudrait plus rien dire.
   « Appliquer partout » le pose sur les sept listes, et repeint tout. */
function appliquerAffichage(partout) {
  const section = sectionAffichage;
  const avant = `${S.groupes.collection}|${S.tris.collection}`;
  if (partout) {
    const conf = avecBrouillon(() => ({
      vue: vueDe(section), colonnes: colonnesDe(section),
      groupe: S.groupes[section], tri: S.tris[section]
    }));
    modifieBrouillon(() => verseAffichagePartout(conf));
  }
  verseBrouillon();
  if (`${S.groupes.collection}|${S.tris.collection}` !== avant) S.limitB = PAGE;
  closeDialog();
  if (partout) { renderAll(); return; }
  /* Une seule liste a changé : seule sa section est repeinte. Les trois listes
     de propositions partagent leur rendu — une même sélection notée les
     alimente —, et le deck rend ses listes annexes avec lui. */
  if (section === 'collection') renderB();
  else if (section === 'deck') renderE();
  else if (section === 'achats') renderJ();
  else if (section === 'cubes') renderS();
  else refreshSuggestions();
  scheduleSave();
}

function openAffichageModal(section) {
  sectionAffichage = LISTES_AFFICHAGE[section] ? section : 'collection';
  positionColonnes = indexColonnes(colonnesDe(sectionAffichage));
  openDialog(LISTES_AFFICHAGE[sectionAffichage].titre, corpsAffichage(),
    `<button type="button" class="btn foot-g" data-act="appliquerAffichagePartout">${t('aff.partout')}</button>
     <button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn pri" data-act="appliquerAffichage">${t('commun.appliquer')}</button>`);
  /* Après `openDialog`, qui remet le brouillon à zéro. */
  ouvreBrouillon(['vues', 'colonnes', 'groupes', 'tris'], majFenetreAffichage);
}
