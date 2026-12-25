/* =====================================================================
   js/cartes/catalogue.js — Tenir le catalogue à jour

   Au lancement, on regarde d'abord ce que l'appareil garde — archive
   IndexedDB, puis fichier posé à côté de la page. Sans rien, l'archive
   Scryfall est téléchargée aussitôt. Avec une archive plus vieille que celle
   que Scryfall publie, une fenêtre le signale et propose la mise à jour ;
   « Plus tard » retient la version refusée dans `S.majIgnoree`.
   ===================================================================== */

async function chargerCatalogueLocal() {
  if (typeof fetch !== 'function') return false;
  for (const nom of FICHIERS_LOCAUX) {
    try {
      const r = await fetch(nom);
      if (!r.ok) continue;
      await lireCatalogueFichier(r, nom);
      return true;
    } catch(err) {}
  }
  return false;
}

async function verifierMajCatalogue() {
  if (typeof fetch !== 'function') return null;
  try {
    const r = await fetch('https://api.scryfall.com/bulk-data/oracle-cards');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    CAT.majDispo = j.updated_at || null;
    CAT.uri = j.jsonl_download_uri || j.download_uri || '';
    CAT.taille = j.compressed_size || 0;
    CAT.tailleBrute = j.size || 0;
    renderSuggestions();
    return j;
  } catch(err) { return null; }
}

function catalogueObsolete() {
  if (!CAT.majDispo) return false;
  if (!CAT.maj) return CAT.etat === 'ok';
  return new Date(CAT.majDispo) > new Date(CAT.maj);
}

async function majPrix(force) {
  if (typeof fetch !== 'function') return;
  if (!force && S.prixMaj && Date.now() - S.prixMaj < 20 * 3600e3) return;
  const noms = [...new Set([...S.collection.keys(), ...S.deck.keys(),
    ...CLES_ANNEXES.flatMap(cle => [...annexeListe(cle).keys()])])].filter(n => find(n));
  if (!noms.length) return;
  let maj = 0;
  for (let i = 0; i < noms.length; i += 75) {
    const lot = noms.slice(i, i + 75);
    try {
      const r = await fetch('https://api.scryfall.com/cards/collection', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({identifiers: lot.map(n => ({name:n}))})
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      (j.data || []).forEach(sc => {
        const c = scryTarget(sc, null);
        if (!c) return;
        const eurVal = parseFloat((sc.prices && (sc.prices.eur || sc.prices.eur_foil)) || 0) || 0;
        if (eurVal && c.price !== eurVal) { c.price = eurVal; maj++; }
        if (sc.purchase_uris && sc.purchase_uris.cardmarket) c.cmUrl = sc.purchase_uris.cardmarket;
      });
    } catch(err) { return; }
    await new Promise(r2 => setTimeout(r2, 110));
  }
  S.prixMaj = Date.now();
  renderAll();
  if (maj) toast(t('cat.prixMaj', {n: maj}));
}

async function telechargerCatalogue() {
  if (typeof fetch !== 'function') { toast(t('cat.impossible')); return false; }
  /* Un chargement est déjà en cours : on montre sa boîte plutôt que d'en
     lancer un second, qui se disputerait `CAT.cartes` avec le premier. */
  if (CAT.suivi) {
    if (typeof ouvrirBoiteCatalogue === 'function') ouvrirBoiteCatalogue();
    return false;
  }
  CAT.etat = 'chargement'; CAT.source = 'réseau'; CAT.detail = ''; renderSuggestions();
  try {
    const info = await verifierMajCatalogue();
    const adresse = (info && (info.jsonl_download_uri || info.download_uri)) || CAT.uri;
    if (!adresse) throw new Error(t('cat.adresseInconnue'));
    CAT.ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    const suivi = nouveauSuivi('réseau', CAT.taille, CAT.tailleBrute);
    CAT.suivi = suivi;
    if (typeof ouvrirBoiteCatalogue === 'function') ouvrirBoiteCatalogue();
    const rep = await fetch(adresse, CAT.ctrl ? {signal:CAT.ctrl.signal} : undefined);
    if (!rep.ok) throw new Error('HTTP ' + rep.status);
    /* Scryfall annonce la taille compressée, mais l'en-tête de la réponse
       fait foi quand elle est là. */
    const annonce = parseInt(rep.headers.get('content-length') || '0', 10);
    if (annonce > 0) suivi.totalRecu = annonce;
    CAT.maj = (info && info.updated_at) || null;
    await lireCatalogueFichier(rep, adresse, suivi);
    S.majIgnoree = null;
    if (typeof fermerBoiteCatalogue === 'function') fermerBoiteCatalogue();
    rafraichirFenetreSauvegarde();
    return true;
  } catch(err) {
    /* Une interruption voulue n'est pas une panne : l'archive déjà en place
       n'a pas été touchée, `CAT.cartes` n'étant remplacé qu'en fin de lecture. */
    if (err.abandon || err.name === 'AbortError' || (CAT.suivi && CAT.suivi.abandon)) {
      CAT.etat = CAT.cartes.length ? 'ok' : '';
      CAT.detail = '';
      if (typeof fermerBoiteCatalogue === 'function') fermerBoiteCatalogue();
      renderSuggestions();
      rafraichirFenetreSauvegarde();
      toast(t('cat.interrompu'));
      return false;
    }
    if (typeof fermerBoiteCatalogue === 'function') fermerBoiteCatalogue();
    const bloque = (err instanceof TypeError) || /Failed to fetch|NetworkError|Load failed/i.test(err.message || '');
    CAT.etat = bloque ? 'hors-ligne' : 'erreur';
    CAT.detail = bloque
      ? t('cat.bloque')
      : t('cat.echecTelechargement', {erreur: err.message||t('cat.erreurInconnue')});
    renderSuggestions();
    rafraichirFenetreSauvegarde();
    toast(bloque ? t('cat.directRefuse') : t('cat.echec', {erreur: err.message||t('cat.erreurInconnue')}));
    return false;
  } finally {
    CAT.ctrl = null;
  }
}

/* Interrompt le chargement en cours : le drapeau arrête la boucle de lecture,
   l'`AbortController` coupe le téléchargement lui-même. */
function interrompreCatalogue() {
  if (CAT.suivi) CAT.suivi.abandon = true;
  if (CAT.ctrl) { try { CAT.ctrl.abort(); } catch(e) {} }
}

async function chargerCatalogueComplet(force) {
  if (CAT.etat === 'chargement' || typeof fetch !== 'function') return;
  CAT.etat = 'chargement'; CAT.source = 'cache'; renderSuggestions();
  try {
    if (!force) {
      const memo = await idbLire('cartes').catch(() => null);
      if (memo && memo.v >= 1 && memo.v <= 5 && Array.isArray(memo.cartes) && memo.cartes.length && Array.isArray(memo.cartes[0])) {
        CAT.cartes = memo.cartes;
        CAT.maj = memo.maj;
        CAT.etat = 'ok';
        CAT.source = 'cache';
        CAT.octets = memo.octets || tailleEstimee(CAT.cartes);
        CAT.date = memo.date || null;
        CAT.partiel = !!memo.partiel;
        CAT.impressions = memo.impressions || 0;
        appliqueCatalogueAuxCartes();
        if (memo.v < 2) CAT.detail = t('cat.ancienneVisuels');
        else if (memo.v < 3) CAT.detail = t('cat.ancienneSets');
        else if (memo.v < 4) CAT.detail = t('cat.ancienneNumeriques');
        else if (memo.v < 5) CAT.detail = t('cat.ancienneFormats');
        invaliderCandidats();
        recalculerAvecProgression(t('cat.relue', {n: CAT.cartes.length}));
        return;
      }
    }
    CAT.etat = ''; renderSuggestions();
    if (!force && await chargerCatalogueLocal()) return;
  } catch(err) {
    CAT.etat = (err instanceof TypeError) ? 'hors-ligne' : 'erreur';
    renderSuggestions();
    return;
  }
  /* Rien sur cet appareil : l'archive est téléchargée et extraite sans
     fichier intermédiaire, comme le fait le bouton « Mettre à jour ». */
  await telechargerCatalogue();
}

/* Enchaînement du démarrage : on regarde d'abord ce que cet appareil garde
   déjà des cartes existantes, puis ce que Scryfall publie.
     — rien d'archivé          → téléchargement immédiat, sans rien demander ;
     — archive datée           → fenêtre modale qui propose la mise à jour.
   « Plus tard » retient la version refusée pour ne pas reposer la question
   avant que Scryfall n'en publie une autre. */
async function demarrerCatalogue() {
  if (!autoCatalogue()) { verifierMajCatalogue(); return; }
  await chargerCatalogueComplet();
  await verifierMajCatalogue();
  if (catalogueAbsent()) return;
  /* Ne pas proposer par-dessus un chargement en cours : la fenêtre prendrait
     la place de la boîte de progression. */
  if (CAT.suivi) return;
  if (catalogueObsolete() && S.majIgnoree !== CAT.majDispo) proposerMajCatalogue();
}

/* Fenêtre signalant que les données des cartes ont pu changer. */
function proposerMajCatalogue() {
  const publiee = CAT.majDispo ? new Date(CAT.majDispo).toLocaleDateString(localeAffichage()) : '';
  const locale = CAT.maj ? new Date(CAT.maj).toLocaleDateString(localeAffichage()) : '';
  const poids = CAT.taille ? ` (${t('commun.mo', {n: Math.round(CAT.taille/1048576)})})` : '';
  openDialog(t('cat.majTitre'),
    `<p class="small">${esc(locale ? t('cat.majDates', {locale, publiee}) : t('cat.majSansDate', {publiee}))}
       ${t('cat.majChange')}</p>
     <p class="small muted">${t('cat.majAide', {poids})}</p>`,
    `<button type="button" class="btn" data-act="majPlusTard">${t('cat.plusTard')}</button>
     <button type="button" class="btn pri" data-act="majMaintenant">${t('cat.mettreAJour')}</button>`);
}

/* Bouton « Mettre à jour » de la fenêtre de sauvegarde, et de la fenêtre
   ci-dessus : on teste la version publiée, et l'archive n'est retéléchargée
   que si elle manque ou si elle a vieilli. Les prix suivent dans la foulée. */
async function majCatalogue() {
  if (typeof fetch !== 'function') { toast(t('cat.majImpossible')); return; }
  if (CAT.etat === 'chargement') { toast(t('cat.dejaEnCours')); return; }
  toast(t('cat.verification'));
  const info = await verifierMajCatalogue();
  if (!info && catalogueAbsent()) {
    toast(t('cat.pasRepondu'));
    rafraichirFenetreSauvegarde();
    return;
  }
  if (catalogueAbsent() || catalogueObsolete() || archiveSansFormats()) {
    await telechargerCatalogue();
    return;
  }
  S.majIgnoree = null;
  toast(t('cat.dejaAJour'));
  await majPrix(true);
  renderAll();
  rafraichirFenetreSauvegarde();
}
