/* =====================================================================
   js/decks/gestesDecks.js — Les gestes des decks

   Créer, ouvrir, configurer, dupliquer, supprimer — les deux derniers après une fenêtre qui demande confirmation ; et, dans la liste
   d'achats, exporter les wants de tous les decks à la fois.

   Un maillon de la cascade de `js/socle/app.js`, comme les autres : il rend `true`
   s'il a traité le geste.
   ===================================================================== */

function gestesDecks(act, b) {
  /* La pastille de l'en-tête mène au sous-onglet où se range le deck ouvert. */
  if (act === 'ongletDecks') { activerOnglet(S.decks[S.deckActif] && S.decks[S.deckActif].externe ? 'externes' : 'decks'); return true; }

  if (act === 'nouveauDeck') {
    /* Un deck neuf hérite du format de celui qu'on quitte : on en monte
       rarement un de cent cartes après un de soixante, et le contraire se
       règle d'un menu dans sa configuration. */
    const cle = creerDeck('Deck', {format: S.format});
    activerDeck(cle);
    openDeckModal(cle);
    toast(t('gdecks.cree', {nom: S.decks[cle].nom}));
    return true;
  }

  /* Un deck externe : le même geste qu'un deck neuf, rangé dans l'autre section. */
  if (act === 'nouveauDeckExterne') {
    const cle = creerDeck('Deck externe', {format: S.format, externe: true});
    activerDeck(cle);
    openDeckModal(cle);
    toast(t('gdecks.creeExterne', {nom: S.decks[cle].nom}));
    return true;
  }

  /* Passer un deck de l'une des deux sections à l'autre. */
  if (act === 'basculeExterne') {
    const d = S.decks[b.dataset.deck];
    if (!d) return true;
    d.externe = !d.externe; d.maj = Date.now();
    invaliderAchats();
    scheduleSave();
    renderAll();
    toast(t(d.externe ? 'gdecks.devenuExterne' : 'gdecks.devenuMien', {nom: d.nom}));
    return true;
  }

  if (act === 'activerDeck') {
    const cle = b.dataset.deck;
    if (activerDeck(cle)) toast(t('gdecks.travaille', {nom: S.decks[cle].nom}));
    return true;
  }

  if (act === 'configDeck') { openDeckModal(b.dataset.deck); return true; }
  if (act === 'appliquerDeck') { appliquerDeck(); return true; }

  if (act === 'reinitRestrictions') {
    modifieBrouillon(() => reinitRestrictions());
    apresReglage(t('gdecks.restrictionsLevees'));
    majResumeDeck();
    return true;
  }

  /* Dupliquer demande d'abord le nom de la copie : on repart d'un deck pour
     le faire diverger, et deux decks du même nom se confondraient partout. */
  if (act === 'dupliquerDeck') {
    const cle = b.dataset.deck;
    const d = S.decks[cle];
    if (!d) return true;
    const defaut = nomDeckLibre(t('gdecks.copieDe', {nom: d.nom}));
    openDialog(t('gdecks.dupliquerTitre', {nom: d.nom}),
      `<p>${t('gdecks.dupliquerAide', {n: bilanDeck(cle).cartes})}</p>
       <div class="field"><label class="lab" for="dupNom">${t('gdecks.nomCopie')}</label>
         <input id="dupNom" type="text" value="${esc(defaut)}" maxlength="80" autocomplete="off" data-dupnom="${esc(cle)}" style="width:100%"></div>`,
      `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
       <button type="button" class="btn pri" id="dupOui" data-act="dupliquerDeckOui" data-deck="${esc(cle)}">${t('decks.dupliquer')}</button>`);
    const champ = document.getElementById('dupNom');
    if (champ) { champ.focus(); champ.select(); }
    return true;
  }

  if (act === 'dupliquerDeckOui') {
    const cle = b.dataset.deck;
    const champ = document.getElementById('dupNom');
    const source = S.decks[cle];
    if (!source) { closeDialog(); return true; }
    const copie = dupliquerDeck(cle, champ ? champ.value : '');
    closeDialog();
    if (!copie) return true;
    renderAll();
    toast(t('gdecks.duplique', {nom: S.decks[copie].nom, source: source.nom}));
    scheduleSave();
    return true;
  }

  /* Supprimer un deck emporte sa liste, sa réserve, son étude et ses
     réglages ; la collection, elle, n'y est pour rien. La fenêtre dit ce
     qu'on perd avant de le perdre. */
  if (act === 'supprimerDeck') {
    const cle = b.dataset.deck;
    const d = S.decks[cle];
    if (!d) return true;
    const bl = bilanDeck(cle);
    openDialog(t('gdecks.supprimerTitre', {nom: d.nom}),
      `<p>${t(bl.annexes ? 'gdecks.emporteAnnexes' : 'gdecks.emporte', {n: bl.cartes, annexes: bl.annexes})}</p>
       <p class="small muted">${t('gdecks.supprimerAide')}</p>`,
      `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
       <button type="button" class="btn danger" data-act="supprimerDeckOui" data-deck="${esc(cle)}">${t('decks.supprimerInfo')}</button>`);
    return true;
  }

  if (act === 'supprimerDeckOui') {
    const cle = b.dataset.deck;
    const nom = S.decks[cle] ? S.decks[cle].nom : '';
    if (supprimerDeck(cle)) {
      closeDialog();
      recalculerAvecProgression(t('gdecks.supprimeReprise', {nom, courant: deckCourant().nom}));
      renderAll();
      toast(t('gdecks.supprime', {nom}));
    }
    return true;
  }

  if (act === 'wantsTout') { openWantsModal(true); return true; }

  return false;
}

/* La frappe et les cases de la fenêtre de configuration. Comme ailleurs, tout
   va au brouillon : le corps n'est réécrit que par ce qui change ce que les
   autres champs doivent montrer — une couleur, un rôle, « suivre le
   commandant » —, sans quoi le curseur du champ en cours serait emporté. */
function saisieDeck(t) {
  if (t.dataset.deckchamp) {
    const cle = t.dataset.deckchamp;
    modifieBrouillon(() => {
      const d = dossierEnConfig();
      const v = t.type === 'checkbox' ? t.checked
              : (t.type === 'number' ? (parseFloat(t.value) || 0) : t.value);
      if (cle.startsWith('budget.')) d.budget[cle.slice(7)] = v;
      else d[cle] = cle === 'illustration' ? (v || null) : v;
    });
    if (t.dataset.deckchamp === 'format' || t.type === 'checkbox') majFenetreDeck();
    else if (cle === 'illustration') {
      /* L'aperçu suit le choix sur place : réécrire la fenêtre emporterait le focus de la liste. */
      const apercu = document.getElementById('dk_apercu');
      if (apercu) { apercu.dataset.illu = t.value || illustrationParDefaut(dossierEnConfig()) || ''; majIllustrations(apercu.parentNode); }
      majResumeDeck();
    } else majResumeDeck();
    return true;
  }
  if (t.dataset.restr) {
    const cle = t.dataset.restr;
    modifieBrouillon(() => majRestriction(cle, t.type === 'checkbox' ? t.checked : t.value));
    if (t.type === 'checkbox' || cle === 'modeCouleurs') majFenetreDeck();
    else majResumeDeck();
    return true;
  }
  return false;
}

/* Les deux bascules de la fenêtre : une couleur, un rôle. Elles réécrivent le
   corps, n'ayant pas de curseur à préserver. */
function gestesDeckConfig(act, b) {
  if (b.dataset.restrcoul) {
    modifieBrouillon(() => {
      const r = restrictionsDuDeck();
      const sel = new Set(String(r.couleurs || '').split('').filter(Boolean));
      const c = b.dataset.restrcoul;
      if (sel.has(c)) sel.delete(c); else sel.add(c);
      r.couleurs = 'WUBRGC'.split('').filter(x => sel.has(x)).join('');
    });
    majFenetreDeck();
    return true;
  }
  if (b.dataset.restrrole) {
    modifieBrouillon(() => {
      const r = restrictionsDuDeck();
      const sel = new Set(rolesFiltre(r));
      const x = b.dataset.restrrole;
      if (sel.has(x)) sel.delete(x); else sel.add(x);
      r.roles = [...sel].join(',');
    });
    majFenetreDeck();
    return true;
  }
  return false;
}
