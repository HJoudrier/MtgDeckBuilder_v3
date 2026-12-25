/* =====================================================================
   js/fenetres/fenFormat.js — Fenêtre « Format »

   Ouverte depuis la pastille de l'en-tête : le format de jeu, les paliers
   Commander et la légalité. Les couleurs, elles, se règlent dans les filtres.
   ===================================================================== */

function majResumeFormat() {
  const el = document.getElementById('formatResume');
  if (el) el.textContent = avecBrouillon(() => resumeFormat());
}

function corpsFormat() {
  /* Sous le brouillon, comme la fenêtre des filtres : le panneau
     « Personnalisé » surgit dès qu'on choisit ce format, avant d'appliquer. */
  return avecBrouillon(() => `<div class="field">
      <label class="lab" for="fmtSel">${t('format.titre')}</label>
      <select id="fmtSel" data-act="format">
        ${optionsFormats(S.format)}
      </select>
      <div class="small muted" id="formatResume">${resumeFormat()}</div>
      ${noteArchiveFormats()}
    </div>
    <div class="field">
      <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--txt);cursor:${fmt().legal ? 'pointer' : 'default'};opacity:${fmt().legal ? 1 : .5}">
        <input type="checkbox" data-act="filtreLegal" ${S.filtreLegal ? 'checked' : ''} ${fmt().legal ? '' : 'disabled'}
          style="width:auto;margin:0">
        ${t('format.ecarter')}
      </label>
      <div class="small muted">${fmt().legal
        ? esc(t('format.ecarterAide', {format: fmt().label}))
        : esc(t('format.sansLegalite', {format: fmt().label}))}</div>
    </div>
    ${customPanel()}
    <div class="small muted">${t('format.aide')}</div>`);
}

/* Réécrit la fenêtre si elle est ouverte : changement de format,
   apparition ou disparition du panneau « Personnalisé ». */
function majFenetreFormat() {
  const dlg = document.getElementById('dlg');
  if (!dlg || !dlg.open) return;
  const corps = document.getElementById('dlgBody');
  if (!corps || !corps.querySelector('#fmtSel')) return;
  const y = corps.scrollTop;
  corps.innerHTML = corpsFormat();
  corps.scrollTop = y;
}

/* Une archive tirée avant ces formats laisse leurs cartes non jugées : la
   fenêtre le dit et mène à la mise à jour, plutôt que de laisser croire que
   tout y est permis. */
function noteArchiveFormats() {
  const f = fmt();
  if (!f.legal || 'cs'.includes(f.legal) || !archiveSansFormats()) return '';
  return `<div class="warnbox">${esc(t('format.archiveAncienne', {format: f.label}))}
    <button type="button" class="btn sm" data-act="catalogueMaj">${t('cat.mettreAJour')}</button></div>`;
}

function openFormatModal() {
  openDialog(t('format.titre'), corpsFormat(),
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn pri" data-act="appliquerFormat">${t('commun.appliquer')}</button>
     ${zoneProgression()}`);
  /* Après `openDialog`, qui remet le brouillon à zéro. */
  ouvreBrouillon(['format', 'custom', 'filtreLegal'], majFenetreFormat);
}

