/* =====================================================================
   js/decks/gestesTrouves.js — Les gestes des préconstruits et du top cEDH

   Un maillon de la cascade de `js/socle/app.js`. L'identifiant d'un deck trouvé
   dit d'où il vient : `p:` et son rang dans le relevé, `c:` et son adresse chez
   EDHREC, `b:` et son siège dans le draft en cours (js/cube/draftDeck.js), `e:`
   et son siège dans l'épreuve d'un cube (js/cube/epreuveStockage.js).
   ===================================================================== */

/* Le deck qu'un identifiant désigne. Celui d'EDHREC se télécharge : le bouton
   pressé se fige pendant ce temps, pour qu'un second appui n'en demande pas deux. */
async function trouveDepuisId(id, b) {
  if (id.startsWith('p:')) return preconTrouve(+id.slice(2));
  if (id.startsWith('b:')) return S.draft ? deckTrouveDraft(+id.split(':')[2]) : null;
  if (id.startsWith('e:')) return deckTrouveEpreuve(id);
  const c = CEDH.liste.find(x => 'c:' + x.slug === id);
  if (!c) return null;
  b.disabled = true;
  b.setAttribute('aria-busy', 'true');
  const d = await deckMoyenCedh(c);
  b.disabled = false;
  b.removeAttribute('aria-busy');
  if (!d) toast(t('cedh.deckEchec', {nom: c.nom}));
  return d;
}

function gestesTrouves(act, b) {
  if (act === 'voirTrouve') {
    trouveDepuisId(b.dataset.id, b).then(d => { if (d) ouvreListeTrouve(d); });
    return true;
  }
  if (act === 'ajouteTrouve') {
    if (b.dataset.id.startsWith('b:')) { closeDialog(); if (S.draft) rangeDeckDraft(+b.dataset.id.split(':')[2]); return true; }
    trouveDepuisId(b.dataset.id, b).then(d => { if (d && !dejaAjoute(d.id)) { closeDialog(); ajouteTrouve(d); } });
    return true;
  }
  if (act === 'ouvreTrouve') {
    closeDialog();
    activerDeck(b.dataset.deck);
    activerOnglet('deck');
    return true;
  }
  if (act === 'preconsPlus') { PRECONS.limite += PRECONS_PAGE; majListePrecons(); return true; }
  if (act === 'preconsRelire') { PRECONS.etat = 'absent'; renderQ(); return true; }
  if (act === 'cedhRelire') { chargeTopCedh(true); return true; }
  return false;
}
