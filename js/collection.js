/* =====================================================================
   js/collection.js — La section Collection

   Ce que la collection retient une fois les filtres passés, la phrase qui dit
   ce que chacun écarte, et la grille paginée qui la montre.
   ===================================================================== */

const PAGE = 200;

/* Une carte tient dans une sélection de couleurs, selon le mode voulu. Sorti
   de `colorOK()` pour que la restriction d'un deck, qui porte sa propre
   sélection, emprunte la même règle plutôt que d'en écrire une seconde. */
function couleursOK(card, sel, mode) {
  const id = card && card.identity ? card.identity : [];
  if (id.length === 0) {
    if (sel.has('C')) return true;
    if (mode === 'identity' && ['W','U','B','R','G'].every(c => sel.has(c))) return true;
    return false;
  }
  if (mode === 'identity') return id.every(c => sel.has(c));
  if (mode === 'atleast') return id.some(c => sel.has(c));
  return id.length === [...sel].filter(c => c !== 'C').length && id.every(c => sel.has(c));
}

function colorOK(card) {
  return couleursOK(card, S.colors, S.colorMode);
}

/* Un exemplaire de plus ou de moins dans la collection. Le deck a les siens
   — `addToDeck`, `removeFromDeck` (js/deck.js) — et le champ de recherche d'une
   section a besoin des deux gestes de ce côté-ci : ajouter la carte qu'on
   vient de trouver, ou revenir sur un ajout de trop. Le dernier exemplaire
   retire la carte plutôt que de la laisser à zéro : une carte possédée à zéro
   n'est pas une carte de la collection. */
function ajoutCollection(nom) {
  const c = find(nom);
  if (!c) return;
  ajouteACollection(nom, 1);
  recalculerAvecProgression(t('collection.ajoutee', {nom}));
}

function retraitCollection(nom) {
  if (!(S.collection.get(nom) || 0)) return;
  retireDeCollection(nom, 1);
  recalculerAvecProgression(t('collection.retiree', {nom}));
}

function collectionCards() {
  const out = [];
  S.collection.forEach((q, n) => {
    const c = find(n);
    if (c && q > 0) out.push({card:c, qty:q});
  });
  return out;
}

function filtered() {
  const list = collectionCards().filter(e => carteRetenue(e.card));
  const f = fmt();
  list.forEach(e => e.usable = Math.min(e.qty, f.maxCopies));
  /* Les comparateurs vivent maintenant dans `TRIS` (js/groupes.js), partagés
     avec le deck et les suggestions. Le tri par score demande une notation de
     la collection : elle n'a lieu qu'ici, quand ce tri est choisi, et se
     mémorise sous l'empreinte des suggestions. */
  const tri = S.tris.collection;
  if (tri === 'score') notesCollection(list);
  return list.sort((TRIS[tri] || TRIS.cmc).cmp);
}

/* Ce qui écarte des cartes de la collection affichée, cause par cause, dans
   l'ordre où les critères s'appliquent. Les couleurs cochées et la légalité du
   format en écartent autant que les champs de la fenêtre, mais ne figuraient
   nulle part : la ligne annonçait « aucun filtre » devant une collection
   visiblement amputée, et l'on cherchait un filtre resté en place. */
function causesCollection() {
  const out = {couleurs:0, legalite:0, filtres:0, restriction:0, retenues:0};
  collectionCards().forEach(e => {
    const c = e.card;
    if (!colorOK(c)) out.couleurs++;
    else if (!legaliteOK(c)) out.legalite++;
    else if (!roleOK(c) || !filtreOK(c)) out.filtres++;
    else if (!restrictionOK(c)) out.restriction++;
    else out.retenues++;
  });
  return out;
}

/* La phrase qui les nomme, chacune avec le geste qui la lève. */
function ligneCausesCollection() {
  const st = causesCollection();
  const causes = [];
  if (st.couleurs) causes.push(esc(t('collection.parCouleurs', {n: st.couleurs, nom: nomCombinaisonCouleurs(S.colors)})));
  if (st.legalite) causes.push(esc(t('collection.parLegalite', {n: st.legalite, format: fmt().label})));
  if (st.filtres) causes.push(esc(filtresActifs().length ? t('collection.parFiltresListe', {n: st.filtres, liste: texteFiltresActifs(', ')}) : t('collection.parFiltres', {n: st.filtres})));
  if (st.restriction) causes.push(esc(t('collection.parRestrictions', {n: st.restriction, nom: deckCourant().nom, liste: texteRestrictionsActives(', ')})));
  return causes.length ? t('collection.ecartees', {liste: causes.join(', ')}) : t('collection.rienEcarte');
}

function renderB() {
  renderTop();
  const list = filtered();
  const total = collectionCards().reduce((n, e) => n + e.qty, 0);
  const shown = list.reduce((n, e) => n + e.qty, 0);
  const unk = collectionCards().filter(e => e.card.unknown).length;
  /* La page se remplit groupe par groupe, dans l'ordre où ils s'affichent :
     couper dans une liste seulement triée sèmerait quelques cartes dans
     chaque groupe au lieu de remplir les premiers. */
  const mode = S.groupes.collection;
  const groupes = groupeCartes(list, mode, S.tris.collection);
  const totalGroupes = groupes.reduce((n, g) => n + g.total, 0);
  let place = S.limitB;
  const pageGroupes = [];
  groupes.forEach(g => {
    /* Une catégorie repliée ne coûte aucune place : ses cartes ne sont pas
       rendues, les catégories ouvertes en profitent, et elle garde son
       en-tête — replier la première fait donc apparaître les suivantes. */
    if (groupePlie('collection', mode, g.id)) { pageGroupes.push({...g, entrees:[]}); return; }
    if (place <= 0) return;
    const part = g.entrees.slice(0, place);
    place -= part.length;
    pageGroupes.push({...g, entrees:part});
  });
  const page = pageGroupes.reduce((acc, g) => acc.concat(g.entrees), []);
  const rest = totalGroupes - page.length;
  const actifs = filtresActifs();

  const bodyEl = document.getElementById('bodyB');
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="row" style="margin-bottom:10px">
        <button class="btn" data-act="import">${t('commun.importer')}</button>
        <button class="btn" data-act="exporter" data-cible="collection">${t('commun.exporter')}</button>
        <button class="btn danger" data-act="wipe">${t('commun.vider')}</button>
      </div>
      ${champRecherche('collection')}
      <div class="small muted" style="margin-bottom:8px">${t('collection.retenues', {n: list.length, total: collectionCards().length})} · ${t('collection.exemplaires', {n: shown, total})} · ${ligneCausesCollection()}${rest>0?` · ${t('collection.affichees', {n: page.length})}`:''}${noteMultiple(mode)}</div>
      ${unk ? `<div class="warnbox">${t('collection.inconnues', {n: unk})}
        <button class="btn sm" data-act="enrich" style="margin-left:6px">${t('collection.completer', {n: unk})}</button></div>` : ''}
      ${pageGroupes.length ? rendGroupes('collection', pageGroupes, mode, ents => vueDe('collection') === 'grid'
        ? `${ouvreGrille('collection', 'grid')}${ents.map(e => cardTile(e, 'collection')).join('')}</div>`
        : `<div class="list">${ents.map(e => cardRow(e, 'collection')).join('')}</div>`)
        : (total === 0
          ? `<div class="empty">${t('collection.vide')}</div>`
          : `<div class="empty">${t(actifs.length ? 'collection.aucuneFiltres' : 'collection.aucuneCouleurs')}</div>`)}
      ${rest > 0 ? `<div style="text-align:center;margin-top:10px"><button class="btn" data-act="moreB">${t('collection.plus', {n: Math.min(PAGE, rest), reste: rest})}</button></div>` : ''}`;
  }

  restaureRecherche('collection');

  const hintEl = document.getElementById('hintB');
  if (hintEl) hintEl.textContent = `${shown}/${total} ex.`;
  setTimeout(() => queueScryfall(page.map(e => e.card)), 0);
}

/* —— Supprimer une carte de la collection ———————————————————————————— */

/* Le bouton, sur la ligne comme sur la vignette. Il retire la carte entière,
   tous exemplaires : le « − » du champ de recherche retire un exemplaire. */
function boutonSupprCollection(nom) {
  return `<button class="btn sm danger" data-act="supprCollection" data-name="${esc(nom)}" title="${t('collection.supprimer')}">✕</button>`;
}

/* La date d'ajout, en une ligne ; le détail, une date par ligne, est dans l'infobulle. */
function ligneDatesAjout(nom, enLigne) {
  const r = resumeDates(nom), detail = detailDates(nom).join('\n');
  if (!r && !enLigne) return `<div class="small muted dateajout" title="${esc(detail)}">${t('collection.ajoutInconnu')}</div>`;
  if (!r) return `<span class="mono small muted" title="${esc(detail)}">${t('collection.dateInconnue')}</span>`;
  return enLigne
    ? `<span class="mono small muted" title="${esc(detail)}">${esc(t('collection.ajouteeCourt', {date: r}))}</span>`
    : `<div class="small muted dateajout" title="${esc(detail)}">${esc(t('collection.ajouteeLe', {date: r}))}</div>`;
}

/* Confirmer avant de retirer : la carte emporte ses exemplaires et ses dates. */
function openSupprCarteModal(nom) {
  const q = S.collection.get(nom) || 0;
  if (!q) return;
  const auDeck = S.deck.get(nom) || 0;
  const dates = detailDates(nom);
  openDialog(t('collection.supprimer'),
    `<p class="small"><b>${esc(nom)}</b> : ${t('collection.supprRetires', {n: q})}</p>
     ${nbDates(nom) ? `<p class="small muted">${t('collection.supprDates')} ${dates.map(esc).join(' · ')}.</p>` : ''}
     ${auDeck ? `<p class="small muted">${t('collection.supprAuDeck', {n: auDeck})}</p>` : ''}`,
    `<button class="btn" value="cancel">${t('commun.annuler')}</button>
     <button class="btn danger" id="confirmSuppr" value="ok">${t('collection.supprCarte')}</button>`);
  const ok = document.getElementById('confirmSuppr');
  if (ok) ok.onclick = () => {
    supprimeDeCollection(nom);
    closeDialog();
    recalculerAvecProgression(t('collection.supprimeeReprise', {nom}));
    toast(t('collection.supprimee', {nom}));
  };
}
