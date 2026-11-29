/* =====================================================================
   js/fenSauvegarde.js — Les sections « Sauvegarde » et « Catalogue » des paramètres

   Ce que l'appareil garde, ce qu'il a coûté d'octets, et les gestes qui
   agissent au clic : enregistrer, exporter, restaurer un fichier, télécharger
   ou effacer l'archive. Rien ici n'attend « Appliquer » — différer « effacer
   l'archive » derrière un bouton de validation serait déroutant.
   ===================================================================== */

function corpsSauvegarde() {
  const etat = {
    ok: () => t('sauv.ok'),
    partiel: () => esc(t('sauv.partiel', {raison: saveError || t('sauv.espaceLimite')})),
    plein: () => esc(t('sauv.plein', {raison: saveError || t('sauv.espaceSature')})),
    off: () => t('sauv.off'),
    desactive: () => t('sauv.desactive'),
    corrompu: () => t('sauv.corrompu')
  }[saveState];

  const taille = (() => {
    try {
      const v = localStorage.getItem(STORE_KEY);
      return v ? t('commun.ko', {n: Math.round(v.length/1024)}) : t('sauv.aucuneDonnee');
    } catch(e) { return '—'; }
  })();

  return `<div id="blocSauvegarde"></div>
    <div class="small">${etat ? etat() : ''}</div>
    <div class="small muted">${t('sauv.local')}
      ${saveState==='desactive'?'':`<br>${t('sauv.espace', {taille})}`}</div>
    <label class="row small" style="gap:8px;margin-top:4px">
      <input type="checkbox" id="saveSwitch" ${saveState==='desactive'?'':'checked'} ${storageOK?'':'disabled'}>
      ${t('sauv.switch')}
    </label>
    <div class="small muted">${t('sauv.switchAide')}</div>
    <div class="row" style="gap:6px;margin-top:6px">
      <button type="button" class="btn sm" data-act="saveNow">${t('sauv.maintenant')}</button>
      <button type="button" class="btn sm" data-act="saveExport">${t('sauv.exporter')}</button>
      <label class="btn sm" for="saveFile" style="margin:0;cursor:pointer">${t('sauv.restaurer')}</label>
      <input id="saveFile" type="file" accept="application/json,.json" class="fichier-cache">
      <button type="button" class="btn sm danger" data-act="saveWipe">${t('gdon.effacerTitre')}</button>
    </div>`;
}

function blocCatalogue() {
  const dispo = (typeof indexedDB !== 'undefined');
  const taille = CAT.octets ? t('commun.mo', {n: formatNombre(CAT.octets/1048576, {maximumFractionDigits: 1})}) : '—';
  const maj = CAT.maj ? new Date(CAT.maj).toLocaleDateString(localeAffichage()) : t('sauv.inconnue');
  const vue = CAT.date ? new Date(CAT.date).toLocaleDateString(localeAffichage()) : '—';
  const etat = {
    '': () => t('sauv.jamais'),
    chargement: () => t('sauv.enCours', {source: CAT.source||''}),
    ok: () => t(CAT.partiel ? 'sauv.archiveesPartiel' : 'sauv.archivees', {n: CAT.cartes.length}),
    'hors-ligne': () => t('sauv.horsLigne'),
    erreur: () => t('sauv.echec')
  }[CAT.etat];

  return `<div class="bloc" id="blocCatalogue" style="border-top:1px solid var(--line);padding-top:9px;margin-top:4px">
    <h4 style="margin:0 0 6px;font-family:var(--display);font-size:14px">${t('sauv.gestion')}</h4>
    <div class="small">${dispo
      ? t('sauv.idb')
      : t('sauv.idbIndispo')}</div>
    <div class="scroll" style="margin-top:6px"><table class="tbl">
      <tbody>
        <tr><td>${t('sauv.etat')}</td><td>${esc(etat ? etat() : CAT.etat)}</td></tr>
        ${CAT.detail ? `<tr><td>${t('sauv.detail')}</td><td>${esc(CAT.detail)}</td></tr>` : ''}
        <tr><td>${t('sauv.source')}</td><td>${esc({cache: t('sauv.srcCache'), réseau: t('sauv.srcReseau'), recherche: t('sauv.srcRecherche')}[CAT.source] || '—')}</td></tr>
        <tr><td>${t('sauv.taille')}</td><td>${taille}${CAT.impressions && CAT.impressions > CAT.cartes.length
          ? ` <span class="muted">${t('sauv.impressions', {n: CAT.impressions})}</span>` : ''}</td></tr>
        <tr><td>${t('sauv.donneesDu')}</td><td>${esc(maj)}</td></tr>
        <tr><td>${t('sauv.dispo')}</td><td>${CAT.majDispo
          ? esc(new Date(CAT.majDispo).toLocaleDateString(localeAffichage())) + (catalogueObsolete() ? ' — ' + t('sauv.plusRecente') : ' — ' + t('sauv.aJour'))
          : t('sauv.nonVerifiee')}</td></tr>
        <tr><td>${t('sauv.dernier')}</td><td>${esc(vue)}</td></tr>
        <tr><td>${t('sauv.prixLe')}</td><td>${S.prixMaj ? esc(new Date(S.prixMaj).toLocaleDateString(localeAffichage())) : t('sauv.jamaisPrix')}</td></tr>
      </tbody></table></div>
    <label class="row small" style="gap:8px;margin-top:6px">
      <input type="checkbox" id="catSwitch" ${S.catalogueActif?'checked':''} ${dispo?'':'disabled'}>
      ${t('sauv.archiver')}
    </label>
    <div class="small muted">${CAT.taille ? t('sauv.environ', {n: Math.round(CAT.taille/1048576)}) : t('sauv.unTelechargement')} ${t('sauv.uneFois')}</div>
    <div class="small muted" style="margin-top:6px">${t('sauv.majAide')}</div>
    <div class="row" style="gap:6px;margin-top:6px">
      <label class="btn sm" for="catFile" style="margin:0;cursor:pointer">${t('sauv.chargerArchive')}</label>
      <input id="catFile" type="file" accept=".gz,.json,.jsonl,application/json,application/gzip" class="fichier-cache">
      <button type="button" class="btn sm" data-act="catalogueTelecharger" ${dispo&&S.catalogueActif?'':'disabled'}>${t('sauv.telechargerExtraire')}</button>
      <button type="button" class="btn sm pri" data-act="catalogueMaj">${t('cat.mettreAJour')}</button>
      <button type="button" class="btn sm danger" data-act="catalogueEffacer" ${dispo?'':'disabled'}>${t('sauv.effacerArchive')}</button>
    </div>
    ${(!CAT.etat || catalogueObsolete()) ? `<div class="warnbox" style="margin:8px 0">
      ${CAT.etat ? esc(t('sauv.dateArchive', {maj, dispo: CAT.majDispo ? new Date(CAT.majDispo).toLocaleDateString(localeAffichage()) : ''}))
                : t('sauv.aucuneArchive')}
      ${CAT.uri ? `<div class="row" style="gap:6px;margin-top:6px">
        <a class="btn sm pri" href="${esc(CAT.uri)}" download target="_blank" rel="noopener">${t('sauv.telechargerOracle')}${CAT.taille ? ` — ${t('commun.mo', {n: Math.round(CAT.taille/1048576)})}` : ''}</a>
        <span class="small muted">${t('sauv.compressee')}${CAT.tailleBrute ? ', ' + t('sauv.decompressee', {n: Math.round(CAT.tailleBrute/1048576)}) : ''} — ${t('sauv.telleQuelle')}</span></div>`
        : `<div class="small muted" style="margin-top:4px">${t('sauv.adresseNonVerifiee')}</div>`}
    </div>` : ''}
    <div class="small muted" style="margin-top:4px">${t('sauv.fichierLocal', {noms: esc(FICHIERS_LOCAUX.slice(0,4).join(', '))})}</div>
  </div>`;
}

/* La fenêtre des paramètres reste ouverte pendant qu'une archive se charge :
   son contenu est réécrit sur place quand l'état du catalogue a bougé. Le
   repère est un marqueur explicite — le bloc du catalogue, qui n'existe que
   là. */
function rafraichirFenetreSauvegarde() {
  if (typeof majFenetreParametres === 'function') majFenetreParametres();
}

/* L'interrupteur de la sauvegarde, dans la section « Sauvegarde locale » de
   la fenêtre des paramètres : cocher réactive et réécrit tout, décocher
   efface sur-le-champ ce que cet appareil gardait. La section est ensuite
   réécrite pour dire le nouvel état. */
function brancherSauvegarde() {
  const sw = document.getElementById('saveSwitch');
  if (!sw) return;
  sw.addEventListener('change', ev => {
    if (ev.target.checked) {
      try { localStorage.removeItem(STORE_OFF); } catch(e) {}
      saveState = 'ok';
      save();
      toast('Sauvegarde réactivée : vos données sont enregistrées sur cet appareil.');
    } else {
      try { localStorage.removeItem(STORE_KEY); localStorage.setItem(STORE_OFF, '1'); } catch(e) {}
      idbVider();
      saveState = 'desactive';
      dernierEtatSignale = 'desactive';
      toast(t('sauv.desactiveeToast'));
    }
    renderTop();
    if (typeof majFenetreParametres === 'function') majFenetreParametres();
  });
}

function brancherCatalogue() {
  const cf = document.getElementById('catFile');
  if (cf) cf.addEventListener('change', async ev => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    try {
      /* Un fichier posé à la main se lit aussi longuement qu'une archive
         téléchargée : la même boîte en rend compte. Sa taille décompressée
         reste inconnue, la seconde barre affichera donc un compte seul. */
      const suivi = nouveauSuivi('fichier', f.size || 0, 0);
      CAT.suivi = suivi;
      ouvrirBoiteCatalogue();
      await lireCatalogueFichier(f, f.name, suivi);
      fermerBoiteCatalogue();
      rafraichirFenetreSauvegarde();
    } catch(err) {
      fermerBoiteCatalogue();
      if (err.abandon) { toast('Lecture de l\'archive interrompue.'); return; }
      CAT.etat = 'erreur';
      CAT.detail = t('sauv.lectureImpossible', {raison: err.message || t('sauv.formatInattendu')});
      renderSuggestions();
      toast(t('sauv.illisible', {raison: err.message || t('sauv.formatInattendu')}));
    }
  });

  const cs = document.getElementById('catSwitch');
  if (!cs) return;
  cs.addEventListener('change', ev => {
    S.catalogueActif = ev.target.checked;
    scheduleSave();
    if (S.catalogueActif) {
      toast('Archivage activé : le catalogue se charge en tâche de fond.');
      chargerCatalogueComplet();
    } else {
      toast(t('sauv.archivageDesactive'));
      idbVider().then(() => {
        CAT.etat = '';
        CAT.cartes = [];
        CAT.octets = 0;
        CAT.date = null;
        invaliderCandidats();
        renderAll();
      });
    }
    rafraichirFenetreSauvegarde();
  });
}

function brancherRestauration() {
  const sf = document.getElementById('saveFile');
  if (!sf) return;
  sf.addEventListener('change', async ev => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!restore(d)) throw new Error(t('sauv.nonReconnu'));
      renderAll();
      save();
      toast(t('sauv.restauree', {ex: collectionCards().reduce((n,e)=>n+e.qty,0), n: deckSize()}));
    } catch(err) {
      toast(t('sauv.illisible', {raison: err.message || t('sauv.formatInvalide')}));
    }
  });
}
