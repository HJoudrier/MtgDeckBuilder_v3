/* =====================================================================
   js/fenVersions.js — La fenêtre des versions synchronisées

   Deux écrans dans la même fenêtre : la **liste** des révisions que Dropbox
   garde du fichier, avec leur date et leur poids, puis l'**aperçu** de l'une
   d'elles — ce qu'elle contient, placé en face de ce que cet appareil porte
   maintenant. Rien n'agit avant le bouton « Restaurer cette version » du
   second : choisir une ligne ne fait que lire.
   ===================================================================== */

/* Une date qu'on lit d'un coup d'œil : « samedi 28 novembre 2026 à 14:03 ».
   Dropbox donne l'instant de l'écriture, que le fuseau de cet appareil traduit. */
function nuageVersionDate(quand) {
  if (!quand) return t('collection.dateInconnue');
  const d = new Date(quand);
  return t('vers.dateA', {date: d.toLocaleDateString(localeAffichage(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}),
    heure: d.toLocaleTimeString(localeAffichage(), {hour: '2-digit', minute: '2-digit'})});
}

function nuageVersionsEtat() {
  if (!NUAGE_VERS.msg) return '';
  const mal = NUAGE_VERS.etat === 'erreur';
  return `<div class="${mal ? 'warnbox' : 'small muted'}">${esc(NUAGE_VERS.msg)}</div>
    ${NUAGE_VERS.detail ? `<div class="nuage-detail">${esc(NUAGE_VERS.detail)}</div>` : ''}`;
}

/* Une ligne : la date, le poids, et ce qui la distingue — la plus récente est
   celle que l'autre appareil lira, celle de notre dernier accord est celle
   qu'on a soi-même vue passer. */
function nuageVersionLigne(v, i) {
  const marques = [];
  if (i === 0) marques.push(t('vers.actuelle'));
  if (v.rev === NUAGE.rev && i !== 0) marques.push(t('vers.dernierAccord'));
  return `<div class="row" style="gap:10px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)">
    <div>
      <div>${esc(nuageVersionDate(v.date))}</div>
      <div class="small muted">${esc(nuagePoids(v.taille))}${marques.length ? ' · ' + esc(marques.join(' · ')) : ''}</div>
    </div>
    ${i === 0 ? '' : `<button type="button" class="btn sm" data-act="nuageVersionVoir" data-rev="${esc(v.rev)}"
      ${NUAGE.enCours ? 'disabled' : ''}>${t('vers.voir')}</button>`}
  </div>`;
}

function nuageVersionsListe() {
  const l = NUAGE_VERS.liste;
  const lignes = l.length
    ? l.map(nuageVersionLigne).join('')
    : (NUAGE_VERS.etat === 'ok' ? `<div class="small muted">${t('vers.aucune')}</div>` : '');
  return `<div class="small muted">${t('vers.aide')}</div>
    ${NUAGE_VERS.note ? `<div class="warnbox">${esc(NUAGE_VERS.note)}</div>` : ''}
    ${NUAGE_VERS.alerte ? `<div class="warnbox">${esc(NUAGE_VERS.alerte)}</div>` : ''}
    ${nuageVersionsEtat()}
    <div style="margin-top:8px">${lignes}</div>`;
}

/* Les nombres d'une version face à ceux d'ici. Un écart saute ainsi aux yeux
   avant le clic : trois cents cartes de moins n'ont pas besoin d'un commentaire. */
function nuageVersionComparaison(ap) {
  const a = nuageResume(ap.paquet), ici = nuageResume(nuagePaquet(NUAGE.appareil));
  const nb = n => n.toLocaleString(localeAffichage());
  const decks = a.decks.length
    ? a.decks.slice(0, 12).map(d => `<div class="puce">${esc(d.nom)} <span class="muted">— ${t('commun.nCartes', {n: d.cartes})}</span></div>`).join('')
      + (a.decks.length > 12 ? `<div class="small muted">…${t('commun.etAutres', {n: a.decks.length - 12})}</div>` : '')
    : `<div class="small muted">${t('vers.aucunDeck')}</div>`;
  return `<div class="small">${t('vers.ecritePar', {nom: esc(a.par || t('vers.appareilInconnu'))})}
      · ${esc(nuagePoids(ap.octets))}</div>
    <div style="margin-top:8px"><b>${t('stats.collection')}</b> : ${t('wl.differentes', {n: a.cartes})}, ${t('acq.nEx', {n: a.exemplaires})}
      <span class="muted">— ${t('vers.iciMaintenant', {a: nb(ici.cartes), b: nb(ici.exemplaires)})}</span></div>
    <div style="margin-top:6px"><b>${t('vers.decks')}</b> : ${a.decks.length}
      <span class="muted">— ${t('vers.iciDecks', {n: ici.decks.length})}</span></div>
    ${decks}
    <div class="warnbox">${t('vers.restaurerAide')}</div>`;
}

function nuageVersionsApercu() {
  const ap = NUAGE_VERS.apercu;
  return `<div class="small muted">${t('vers.versionDu')}</div>
    <h4 style="margin:0 0 6px;font-family:var(--display)">${esc(nuageVersionDate(ap.date))}</h4>
    ${nuageVersionComparaison(ap)}
    ${nuageVersionsEtat()}`;
}

function corpsVersions() {
  const lecture = NUAGE_VERS.etat === 'marche' && !NUAGE_VERS.apercu && !NUAGE_VERS.liste.length;
  return `<div id="blocVersions">${NUAGE_VERS.apercu ? nuageVersionsApercu()
    : lecture ? nuageVersionsEtat() : nuageVersionsListe()}</div>`;
}

function piedVersions() {
  const ap = NUAGE_VERS.apercu;
  const occupe = NUAGE_VERS.etat === 'marche' || NUAGE.enCours;
  if (ap) return `<button type="button" class="btn" data-act="nuageVersionsRetour" ${occupe ? 'disabled' : ''}>${t('vers.retourListe')}</button>
    <button type="button" class="btn pri" data-act="nuageVersionRestaurer" data-rev="${esc(ap.rev)}"
      ${occupe ? 'disabled' : ''}>${t('vers.restaurer')}</button>`;
  return `<button type="button" class="btn" data-act="nuageVersionsParametres">${t('vers.retourParametres')}</button>
    <button type="button" class="btn" data-act="nuageVersionsActualiser" ${occupe ? 'disabled' : ''}>${t('vers.actualiser')}</button>`;
}

/* Réécrit la fenêtre sur place si c'est bien elle qui est ouverte : une
   lecture qui aboutit après qu'on a fermé la fenêtre, ou ouvert une autre,
   n'a rien à repeindre. */
function majFenetreVersions() {
  const corps = document.getElementById('dlgBody');
  if (!corps || !document.getElementById('blocVersions')) return;
  const y = corps.scrollTop;
  corps.innerHTML = corpsVersions();
  corps.scrollTop = y;
  const pied = document.getElementById('dlgFoot');
  if (pied) pied.innerHTML = piedVersions();
}

function openVersionsModal() {
  NUAGE_VERS.apercu = null;
  NUAGE_VERS.note = '';
  NUAGE_VERS.alerte = '';
  NUAGE_VERS.liste = [];
  NUAGE_VERS.etat = 'marche';
  NUAGE_VERS.msg = t('vers.lectureHisto');
  openDialog(t('vers.titre'), corpsVersions(), piedVersions(), true);
  nuageVersionsCharge();
}
