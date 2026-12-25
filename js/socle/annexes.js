/* =====================================================================
   js/socle/annexes.js — La réserve et l'étude

   Deux listes à côté du deck, aux mêmes gestes que lui : elles ne comptent ni
   dans la taille, ni dans la légalité, ni dans la courbe, ni dans les rôles,
   ni dans les achats. `ANNEXES` (js/socle/etat.js) dit ce que chacune est ; ce qui
   suit ne connaît que leur clé.
   ===================================================================== */

function annexeListe(cle) {
  return S[cle] instanceof Map ? S[cle] : new Map();
}

/* Les mêmes entrées que `deckEntries()`, dans le même ordre : type, coût,
   nom. Les deux listes s'affichent comme le deck, il leur faut son tri. */
function annexeEntries(cle) {
  const out = [];
  annexeListe(cle).forEach((q, n) => {
    const c = find(n);
    if (c && q > 0) out.push({card:c, qty:q});
  });
  return out.sort((a, b) => TYPE_ORDER.indexOf(mainType(a.card)) - TYPE_ORDER.indexOf(mainType(b.card)) || a.card.cmc - b.card.cmc || a.card.name.localeCompare(b.card.name));
}

function annexeSize(cle) {
  let n = 0;
  annexeListe(cle).forEach(q => n += q);
  return n;
}

/* Où vit cette carte hors du deck : la clé de la liste, ou rien. Une seule
   réponse suffit : l'étude exclut la réserve. */
function annexeDe(nom) {
  return CLES_ANNEXES.find(k => annexeListe(k).has(nom)) || null;
}

/* Reste-t-il un exemplaire possédé que ni le deck ni la réserve n'ont pris, et
   que la limite du format laisse poser ? S'il y en a un, on l'ajoute ; sinon
   le geste déplace un de ceux qui sont déjà posés. */
function exemplaireLibre(card) {
  const poses = (S.deck.get(card.name) || 0) + (S.sideboard.get(card.name) || 0);
  return poses < maxExemplaires(card) && poses < (S.collection.get(card.name) || 0);
}

/* Combien d'exemplaires d'une liste lue ailleurs tiennent en réserve à côté de
   ceux du deck. La réserve seule n'est pas bornée ici : une liste fautive entre
   telle quelle, et `legality()` le dit. */
function placeEnReserve(card, n, dejaPoses, f) {
  return dejaPoses ? Math.max(0, Math.min(n, maxExemplaires(card, f) - dejaPoses)) : n;
}

/* Passer une carte d'une liste à une autre. Entre le deck et la réserve,
   qu'elle peut partager, un exemplaire à la fois ; vers l'étude ou depuis elle,
   tous d'un coup : on hésite sur une carte, non sur un exemplaire. Vers le
   deck, le format borne malgré tout les copies — le reste attend là où il
   était. Rend le nombre d'exemplaires déplacés. */
function deplacerCarte(nom, source, cible) {
  const c = find(nom); if (!c || source === cible) return 0;
  const de = source === 'deck' ? S.deck : annexeListe(source);
  const vers = cible === 'deck' ? S.deck : annexeListe(cible);
  const dispo = de.get(nom) || 0;
  if (!dispo) return 0;
  let n = source === 'considering' || cible === 'considering' ? dispo : 1;
  if (cible === 'deck') {
    const max = maxExemplaires(c);
    n = Math.min(n, Math.max(0, max - (S.deck.get(nom) || 0)));
    if (n <= 0) { toast(t('annexes.limite', {nom, n: max})); return 0; }
  }
  vers.set(nom, (vers.get(nom) || 0) + n);
  if (dispo > n) de.set(nom, dispo - n); else de.delete(nom);
  /* Le commandant part avec sa carte : le deck n'en a plus. */
  if (S.commander === nom && !S.deck.has(nom)) S.commander = null;
  return n;
}

/* Poser une carte dans une liste annexe, d'où qu'elle vienne : du deck, de
   l'autre liste, ou de nulle part — la collection, la recherche, une
   suggestion. Une quantité dite est voulue telle quelle : elle ne prend au deck
   que ce que la limite du format interdit d'ajouter. Sans quantité, c'est un
   bouton : l'exemplaire vient de la collection s'il en reste un, du deck sinon. */
function versAnnexe(nom, cle, qty) {
  const c = find(nom); if (!c || !ANNEXES[cle]) return;
  const l = annexeListe(cle), lieu = ANNEXES[cle].article;
  const demande = Math.max(1, qty || 1);
  const duDeck = S.deck.has(nom), autre = annexeDe(nom);
  let poses = 0;

  if (cle === 'considering') poses = deplacerCarte(nom, 'deck', cle) + deplacerCarte(nom, 'sideboard', cle);
  else if (autre === 'considering') poses = deplacerCarte(nom, autre, cle);
  while (poses < demande) {
    const auDeck = S.deck.get(nom) || 0;
    const prendre = auDeck && (qty ? auDeck + (l.get(nom) || 0) >= maxExemplaires(c) : !exemplaireLibre(c));
    if (prendre) deplacerCarte(nom, 'deck', cle); else l.set(nom, (l.get(nom) || 0) + 1);
    poses++;
  }

  recalculerAvecProgression(t('annexes.placee', {nom, lieu}));
  const n = l.get(nom) || 0;
  if (S.deck.has(nom)) toast(t('annexes.partagee', {nom, deck: S.deck.get(nom), n, lieu}));
  else toast(t(duDeck ? 'annexes.quitteDeck' : autre && autre !== cle ? 'annexes.deplacee' : 'annexes.dans', {nom, lieu, n}));
}

/* Un exemplaire retiré d'une liste annexe ; le dernier retire la carte. */
function retirerAnnexe(nom, cle) {
  const l = annexeListe(cle), cur = l.get(nom) || 0;
  if (cur <= 1) l.delete(nom); else l.set(nom, cur - 1);
  recalculerAvecProgression(t('annexes.retiree', {nom, lieu: ANNEXES[cle].article}));
}

function viderAnnexe(cle) {
  annexeListe(cle).clear();
  recalculerAvecProgression(t('annexes.videeReprise', {titre: ANNEXES[cle].titre}));
  toast(t('annexes.videe', {titre: ANNEXES[cle].titre}));
}

/* Le tag que portent, partout ailleurs, les cartes garées dans une annexe :
   sans lui, on reproposerait sans fin une carte déjà mise de côté. */
function tagAnnexe(card) {
  const cle = card ? annexeDe(card.name) : null;
  if (!cle) return '';
  const n = annexeListe(cle).get(card.name);
  return `<span class="tag" style="border-color:var(--annexe);color:var(--annexe-txt)" title="${esc(ANNEXES[cle].aide)}">${esc(ANNEXES[cle].titre.toLowerCase())}${n > 1 ? ` ×${n}` : ''}</span>`;
}
