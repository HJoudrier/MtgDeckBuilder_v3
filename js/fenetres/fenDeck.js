/* =====================================================================
   js/fenetres/fenDeck.js — Fenêtre « Configuration du deck »

   Le nom, l'avancement, le format, le budget, et les restrictions — ce filtre
   que le deck porte et qu'on ne peut pas retirer depuis ses puces.

   Une fenêtre à « Appliquer », comme les filtres et les objectifs : le
   brouillon échange `S.decks` entier, si bien que tout ce qui lit le deck
   ouvert — `deckCourant()`, `restrictionsDuDeck()`, `S.budget` — montre déjà
   ce que le bouton donnerait, sans que rien n'ait pris.

   Les sets et les archétypes n'y figurent pas : leurs menus cherchent dans des
   listes chargées à la demande, et les rapatrier ici doublerait la fenêtre des
   filtres pour un critère qu'on ne fige pas sur un deck. Le prédicat les
   accepte pourtant (`js/decks/restrictions.js`), afin qu'un dossier venu d'ailleurs
   qui en porterait soit honoré.
   ===================================================================== */

/* Le deck que la fenêtre règle. Ouverte depuis une vignette, elle porte sa
   clé ; ouverte depuis une puce de restriction, c'est le deck ouvert. */
let deckEnConfig = null;

function dossierEnConfig() {
  return S.decks[deckEnConfig] || deckCourant();
}

function champDeck(cle, label, aide, attrs) {
  return `<div class="field">
    <label class="lab" for="dk_${cle}">${esc(label)}</label>
    <input id="dk_${cle}" data-deckchamp="${cle}" ${attrs} autocomplete="off">
    ${aide ? `<div class="small muted">${aide}</div>` : ''}
  </div>`;
}

/* L'illustration du deck : une carte à choisir parmi les siennes, ou le défaut — qui est dit, avec la carte qu'il désigne —,
   et l'aperçu de ce que le choix donne. */
function champIllustration(d) {
  const choix = carteDuDeck(d, d.illustration) ? d.illustration : '';
  const defaut = illustrationParDefaut(d);
  const montre = choix || defaut;
  return `<div class="field">
    <label class="lab" for="dk_illustration">${t('fdeck.illustration')}</label>
    <div class="deck-choix-illu">
      <span class="deck-apercu" id="dk_apercu" data-illu="${esc(montre || '')}" role="img" aria-label="${esc(t('fdeck.illustrationApercu'))}"></span>
      <select id="dk_illustration" data-deckchamp="illustration">
        <option value="" ${choix ? '' : 'selected'}>${esc(defaut ? t('fdeck.illustrationDefaut', {nom: nomAffiche(defaut)}) : t('fdeck.illustrationAucune'))}</option>
        ${cartesIllustrables(d).map(n => `<option value="${esc(n)}" ${n === choix ? 'selected' : ''}>${esc(nomAffiche(n))}</option>`).join('')}
      </select>
    </div>
    <div class="small muted">${t('fdeck.illustrationAide')}</div>
  </div>`;
}

function ligneRestriction(kMin, kMax, label, aide, pas) {
  const r = dossierEnConfig().restrictions;
  const champ = (cle, place) => `<input type="number" inputmode="decimal" step="${pas}" min="0"
      id="r_${cle}" data-restr="${cle}" value="${esc(r[cle])}" placeholder="${place}" aria-label="${esc(label)} ${place}">`;
  return `<div class="filtre-ligne">
    <span class="filtre-nom" title="${esc(aide)}">${esc(label)}</span>
    <label class="lab" for="r_${kMin}">${t('commun.min')}</label>${champ(kMin, t('commun.min'))}
    <label class="lab" for="r_${kMax}">${t('commun.max')}</label>${champ(kMax, t('commun.max'))}
  </div>`;
}

function corpsDeck() {
  return avecBrouillon(() => {
    const d = dossierEnConfig();
    const r = d.restrictions;
    const f = FORMATS[d.format] || FORMATS.edh;
    const sel = couleursRestriction(r);
    const cout = coutDeck(deckEnConfig || S.deckActif);

    return `<div class="field">
      <label class="lab" for="dk_nom">${t('fdeck.nom')}</label>
      <input id="dk_nom" data-deckchamp="nom" type="text" value="${esc(d.nom)}" placeholder="${t('fdeck.nomEx')}" autocomplete="off">
      <div class="small muted">${t('fdeck.nomAide')}</div>
    </div>

    <div class="field">
      <label class="lab" for="dk_statut">${t('fdeck.statut')}</label>
      <select id="dk_statut" data-deckchamp="statut">
        ${Object.entries(DECK_STATUTS).map(([k, v]) => `<option value="${k}" ${d.statut === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
      </select>
      <div class="small muted">${esc((DECK_STATUTS[d.statut] || DECK_STATUTS.construction).aide)} ${t('fdeck.statutAide')}</div>
    </div>

    ${champIllustration(d)}

    <div class="field">
      <label class="choix">
        <input type="checkbox" data-deckchamp="externe" ${d.externe ? 'checked' : ''} style="width:auto;margin:0">
        ${t('fdeck.externe')}
      </label>
      <div class="small muted">${t('fdeck.externeAide')}</div>
    </div>

    <div class="field">
      <label class="lab" for="dk_format">${t('format.titre')}</label>
      <select id="dk_format" data-deckchamp="format">
        ${Object.entries(FORMATS).map(([k, v]) => `<option value="${k}" ${d.format === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
      </select>
      <div class="small muted">${t('commun.nCartes', {n: f.size})} · ${t('format.max', {n: f.maxCopies >= 99 ? t('format.illimite') : f.maxCopies})} · ${f.commander ? t('format.cmdObligatoire') : t('format.sansCmd')}. ${t('fdeck.formatAide')}</div>
    </div>

    <h4>${t('fdeck.budget')}</h4>
    <div class="filtres-grille">
      ${champDeck('budget.total', t('budget.plafond'),
        t('fdeck.plafondAide'),
        `type="number" min="0" step="1" value="${d.budget.total || 0}"`)}
      ${champDeck('budget.perCard', t('fdeck.prixMax'),
        t('fdeck.prixMaxAide'),
        `type="number" min="0" step="0.5" value="${d.budget.perCard || 0}"`)}
    </div>
    <div class="small muted">${t('fdeck.engage', {total: `<b>${eur(cout.total)}</b>`})}${cout.inconnues ? ' ' + t('fdeck.sansPrix', {n: cout.inconnues}) : ''}. ${t('fdeck.prefsAide')}</div>

    <div class="field">
      <label class="choix">
        <input type="checkbox" data-deckchamp="exemplairesPropres" ${d.exemplairesPropres !== false ? 'checked' : ''} style="width:auto;margin:0">
        ${t('fdeck.propres')}
      </label>
      <div class="small muted">${t('fdeck.propresAide')}</div>
    </div>

    <h4>${t('fdeck.restrictions')}</h4>
    <div class="small muted mb-2">${t('fdeck.restrictionsAide')}</div>

    <div class="field">
      <label class="lab">${t('fdeck.couleurs')}</label>
      <label class="choix mb-2">
        <input type="checkbox" data-restr="suitCommandant" ${r.suitCommandant ? 'checked' : ''} style="width:auto;margin:0">
        ${t('fdeck.suivreCmd')}
      </label>
      <div class="head-mana-bar mb-1">
        ${COLS.map(([c, title]) => `<button type="button" class="mana-btn sm" data-restrcoul="${c}"
          aria-pressed="${sel ? sel.has(c) : false}" ${r.suitCommandant ? 'disabled' : ''} title="${title}">${symBg(c)}</button>`).join('')}
      </div>
      <select data-restr="modeCouleurs" ${r.suitCommandant ? '' : ''}>
        <option value="identity" ${r.modeCouleurs === 'identity' ? 'selected' : ''}>${t('fdeck.tient')}</option>
        <option value="atleast" ${r.modeCouleurs === 'atleast' ? 'selected' : ''}>${t('fdeck.auMoins')}</option>
        <option value="exact" ${r.modeCouleurs === 'exact' ? 'selected' : ''}>${t('fdeck.exactement')}</option>
      </select>
      <div class="small muted">${sel
        ? esc(t('fdeck.enVigueur', {nom: nomCombinaisonCouleurs(sel)})) + (r.suitCommandant ? ' — ' + esc(t('fdeck.deduites', {nom: S.commander || t('fdeck.aucunCmd')})) : '') + '.'
        : t('fdeck.aucuneCouleur')}</div>
    </div>

    <div class="field">
      <label class="lab" for="r_nom">${t('fdeck.nomContient')}</label>
      <input type="text" id="r_nom" data-restr="nom" value="${esc(r.nom)}" placeholder="${t('fdeck.nomContientEx')}" autocomplete="off">
    </div>
    <div class="field">
      <label class="lab" for="r_type">${t('fdeck.typeContient')}</label>
      <input type="text" id="r_type" data-restr="type" value="${esc(r.type)}" placeholder="${t('fdeck.typeContientEx')}" autocomplete="off">
    </div>
    <div class="field">
      <label class="lab" for="r_texte">${t('fdeck.texteContient')}</label>
      <input type="text" id="r_texte" data-restr="texte" value="${esc(r.texte)}" placeholder="${t('fdeck.texteContientEx')}" autocomplete="off">
    </div>
    <div class="field">
      <label class="lab">${t('fdeck.role')}</label>
      <div class="archetypes">
        ${Object.keys(targets()).map(x => `<button type="button" class="arch-btn" data-restrrole="${esc(x)}"
          aria-pressed="${rolesFiltre(r).includes(x)}">${esc(CATLABEL[x] || x)}</button>`).join('')}
      </div>
    </div>
    <div class="filtres-grille">
      ${ligneRestriction('cmcMin', 'cmcMax', t('filtre.cmc'), t('filtre.cmcAide'), '1')}
      ${ligneRestriction('prixMin', 'prixMax', t('filtre.prix'), t('filtre.prixAide'), 'any')}
      ${ligneRestriction('forceMin', 'forceMax', t('filtre.force'), t('filtre.forceAide'), '1')}
      ${ligneRestriction('enduranceMin', 'enduranceMax', t('filtre.endurance'), t('filtre.enduranceAide'), '1')}
    </div>
    <div class="field">
      <label class="lab" for="r_artiste">${t('fdeck.illustrateur')}</label>
      <input type="text" id="r_artiste" data-restr="artiste" value="${esc(r.artiste)}" placeholder="${t('fdeck.illustrateurEx')}" autocomplete="off">
    </div>
    <div class="warnbox" id="deckResume">${resumeDeckConfig()}</div>`;
  });
}

/* Ce que « Appliquer » donnerait, en une phrase. Comme le décompte de la
   fenêtre des filtres, c'est le seul morceau que la frappe rafraîchit :
   réécrire le corps volerait le curseur du champ qu'on est en train de
   remplir. */
function resumeDeckConfig() {
  return avecBrouillon(() => {
    const d = dossierEnConfig();
    const rest = filtresActifs(d.restrictions).length + (couleursRestriction(d.restrictions) ? 1 : 0);
    return `<b>${esc(d.nom)}</b> — ${esc((FORMATS[d.format] || FORMATS.edh).label)}, `
      + (d.budget.total > 0 ? t('fdeck.resBudget', {total: eur(d.budget.total)}) : t('fdeck.resSansBudget'))
      + `, ${rest ? t('decks.nRestrictions', {n: rest}) : t('fdeck.resAucuneRestr')}`
      + `, ${d.exemplairesPropres !== false ? t('fdeck.resPropres') : t('decks.partages')}.`;
  });
}

function majResumeDeck() {
  const el = document.getElementById('deckResume');
  if (el) el.innerHTML = resumeDeckConfig();
}

/* Réécrit la fenêtre entière : cocher une couleur, un rôle ou « suivre le
   commandant » change ce que les autres champs doivent montrer. */
function majFenetreDeck() {
  const dlg = document.getElementById('dlg');
  if (!dlg || !dlg.open) return;
  const corps = document.getElementById('dlgBody');
  if (!corps || !corps.querySelector('#dk_nom')) return;
  const y = corps.scrollTop;
  corps.innerHTML = corpsDeck();
  corps.scrollTop = y;
  majIllustrations(corps);
}

async function appliquerDeck() {
  const cle = deckEnConfig || S.deckActif;
  verseBrouillon();
  /* Le nom passe par `renommerDeck()` plutôt que d'être écrit tel quel : lui
     seul écarte un doublon, et deux decks du même nom seraient indiscernables
     dans la pastille comme dans la liste d'achats. */
  if (S.decks[cle]) { renommerDeck(cle, S.decks[cle].nom); S.decks[cle].maj = Date.now(); }
  invaliderAchats();
  await filtrerAvecProgression();
  closeDialog();
}

function openDeckModal(cle) {
  deckEnConfig = S.decks[cle] ? cle : S.deckActif;
  openDialog(t('fdeck.titre', {nom: S.decks[deckEnConfig].nom}), corpsDeck(),
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn" data-act="reinitRestrictions">${t('fdeck.lever')}</button>
     <button type="button" class="btn pri" data-act="appliquerDeck">${t('commun.appliquer')}</button>
     ${zoneProgression()}`);
  /* Après `openDialog`, qui remet le brouillon à zéro. Le brouillon porte
     `decks` entier : le dossier réglé en fait partie, et rien de ce qu'on
     touche ici n'agit avant le bouton. */
  ouvreBrouillon(['decks'], majFenetreDeck);
  majIllustrations(document.getElementById('dlgBody'));
}
