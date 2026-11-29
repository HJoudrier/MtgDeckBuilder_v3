/* =====================================================================
   js/gestesDonnees.js — Les gestes qui touchent aux données

   La sauvegarde locale, l'archive du catalogue, EDHREC, l'import et la
   complétion de la collection : tout ce qui écrit sur l'appareil ou va
   chercher dehors.
   ===================================================================== */

function gestesDonnees(act, b) {
  if (act === 'saveNow') {
    save();
    toast(saveState === 'ok' ? t('gdon.enregistrees') : (saveError || t('gdon.enregistre')));
    return true;
  }

  if (act === 'saveExport') {
    const txt = JSON.stringify(snapshot(), null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], {type:'application/json'}));
    a.download = 'atelier-mtg-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    return true;
  }

  if (act === 'saveWipe') {
    openDialog(t('gdon.effacerTitre'),
      `<p class="small">${t('gdon.effacerAide')}</p>
       ${nuageConnecte() ? `<div class="warnbox">${t('gdon.effacerNuage')}</div>` : ''}`,
      `<button class="btn" value="cancel" onclick="closeDialog()">${t('commun.annuler')}</button><button class="btn danger" id="okWipeLocal" value="ok">${t('gdon.effacerDef')}</button>`);
    const okWipeLocal = document.getElementById('okWipeLocal');
    if (okWipeLocal) okWipeLocal.onclick = () => {
      /* Avant tout le reste : un effacement local ne doit pas voyager. */
      if (nuageConnecte()) nuageDeconnecte();
      try { localStorage.removeItem(STORE_KEY); } catch(e) {}
      idbVider();
      idbOublier(IDB_NUAGE_BASE);
      videCollection();
      S.enCours.clear();
      S.deck.clear();
      CLES_ANNEXES.forEach(cle => annexeListe(cle).clear());
      S.commander = null;
      saveState = storageOK ? 'ok' : 'off';
      saveError = '';
      closeDialog();
      renderAll();
      toast('Données locales effacées.');
    };
    return true;
  }

  if (act === 'catalogueTelecharger') {
    telechargerCatalogue();
    return true;
  }

  /* Bouton unique de la fenêtre de sauvegarde : il teste la version publiée
     et ne retélécharge l'archive que si elle manque ou si elle a vieilli. */
  if (act === 'catalogueMaj') {
    majCatalogue();
    return true;
  }

  /* Fenêtre proposée au démarrage quand les données ont pu changer. */
  if (act === 'majMaintenant') {
    closeDialog();
    telechargerCatalogue();
    return true;
  }

  if (act === 'majPlusTard') {
    S.majIgnoree = CAT.majDispo;
    scheduleSave();
    closeDialog();
    toast(t('gdon.majReportee'));
    return true;
  }

  if (act === 'catalogueEffacer') {
    idbVider().then(() => {
      CAT.etat = '';
      CAT.cartes = [];
      CAT.octets = 0;
      CAT.date = null;
      invaliderCandidats();
      recalculerAvecProgression(t('gdon.archiveEffaceeReprise'));
      rafraichirFenetreSauvegarde();
      toast(t('gdon.archiveEffacee'));
    });
    return true;
  }

  if (act === 'edhrec') {
    loadEdhrec(b.dataset.force === '1');
    return true;
  }

  if (act === 'catalogueSuite') {
    chargerCatalogue();
    return true;
  }

  if (act === 'addCard') {
    openAdd(b.dataset.cible || 'collection');
    return true;
  }

  if (act === 'import') {
    openImport(b.dataset.cible || 'collection');
    return true;
  }

  if (act === 'enrich') {
    enrichAllUnknown();
    return true;
  }

  if (act === 'supprCollection') {
    openSupprCarteModal(b.dataset.name);
    return true;
  }

  if (act === 'wipe') {
    openWipeModal();
    return true;
  }

  if (act === 'clearDeck') {
    openDialog(t('gdon.viderDeck'),
      `<p class="small">${t('gdon.viderDeckAide')}</p>`,
      `<button class="btn" value="cancel" onclick="closeDialog()">${t('commun.annuler')}</button><button class="btn danger" id="okClear" value="ok">${t('commun.vider')}</button>`);
    const okClear = document.getElementById('okClear');
    if (okClear) okClear.onclick = () => {
      S.deck.clear();
      S.commander = null;
      closeDialog();
      recalculerAvecProgression(t('gdon.listeVidee'));
      toast(t('gdon.deckVide'));
    };
    return true;
  }

  /* Le même geste pour les deux listes : le bouton porte celle qu'il sort. */
  if (act === 'exporter' || act === 'exportDeck') {
    exportModal(b.dataset.cible || 'deck');
    return true;
  }
  return false;
}
