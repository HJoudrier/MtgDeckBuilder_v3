/* =====================================================================
   js/decks/deck.js — Ce qu'il y a dans le deck, et les gestes qui l'y mettent

   `S.deck` associe un nom à un nombre d'exemplaires ; tout ce qui raisonne par
   carte passe par `deckEntries()`, car deux clés peuvent viser la même carte —
   un import l'a nommée autrement, et `find()` la rattrape. Monter une carte
   qu'on ne possède pas l'inscrit aux achats plutôt que de la refuser.
   ===================================================================== */

function deckEntries() {
  const out = [];
  S.deck.forEach((q, n) => {
    const c = find(n);
    if (c && q > 0) out.push({card:c, qty:q});
  });
  return out.sort((a, b) => TYPE_ORDER.indexOf(mainType(a.card)) - TYPE_ORDER.indexOf(mainType(b.card)) || a.card.cmc - b.card.cmc || a.card.name.localeCompare(b.card.name));
}

/* L'empreinte du deck, dont l'empreinte des suggestions se sert pour savoir si
   la notation vaut encore. */
function deckSignature() {
  return S.deckActif + '||' + deckEntries().map(e => e.card.name + '×' + e.qty).sort().join('|')
       + '||' + (S.commander || '');
}

/* Les cartes du deck, une fois chacune. Deux clés de `S.deck` peuvent viser la
   même carte — un import l'a nommée autrement et `find()` la rattrape, avant
   que `mergeInto()` ne fusionne les deux entrées. Tout ce qui raisonne par
   carte, et non par exemplaire, passe par ici : sans quoi la même carte se
   compte deux fois, dans la courbe comme dans les branchements. */
function cartesDuDeck() {
  return [...new Map(deckEntries().map(e => [e.card.name, e.card])).values()];
}

function deckSize() {
  let n = 0;
  S.deck.forEach(q => n += q);
  return n;
}

function availableFor(card) {
  return (S.collection.get(card.name) || 0) - (S.deck.get(card.name) || 0);
}

/* Un exemplaire de plus au deck. `source` nomme la liste annexe dont on le
   remonte ; sans elle, une carte en réserve n'y est prise que s'il n'en reste
   pas d'autre, et une carte à l'étude quitte toujours l'étude. */
function addToDeck(name, source) {
  const c = find(name); if (!c) return;
  const f = fmt();
  const annexe = source || annexeDe(name);
  if (annexe && (source || annexe === 'considering' || !exemplaireLibre(c))) {
    const n = deplacerCarte(name, annexe, 'deck');
    if (!n) return;
    if (f.commander && !S.commander && peutCommander(c)) S.commander = name;
    deckChange(t('deck.ajoutee', {nom: name}));
    const reste = annexeListe(annexe).get(name) || 0, lieu = ANNEXES[annexe].article;
    toast(reste ? t('annexes.partagee', {nom: name, deck: S.deck.get(name), n: reste, lieu}) : t('deck.quitteAnnexe', {nom: name, n, lieu}));
    return;
  }
  const cur = S.deck.get(name) || 0;
  const max = maxExemplaires(c, f);
  if (cur >= max) { toast(t('deck.limite', {nom: name, n: max})); return; }
  const aPayer = availableFor(c) <= 0;
  S.deck.set(name, cur + 1);
  if (aPayer) {
    const prix = cmEstimate(c);
    toast(t(prix ? 'deck.horsCollectionPrix' : 'deck.horsCollection', {nom: name, prix: prix ? eur(prix) : ''}));
  }
  if (f.commander && !S.commander && peutCommander(c)) S.commander = name;
  deckChange(t('deck.ajoutee', {nom: name}));
}

function deckAdd(card, qty, opts) {
  opts = opts || {};
  const max = maxExemplaires(card);
  /* Une carte qui entre au deck n'est plus à l'étude. */
  S.considering.delete(card.name);
  let n = 0, achetees = 0;
  for (let i = 0; i < qty; i++) {
    const cur = S.deck.get(card.name) || 0;
    if (!opts.force && cur >= max) break;
    if (availableFor(card) <= 0) {
      if (opts.completer) ajouteACollection(card.name, 1);
      else achetees++;
    }
    S.deck.set(card.name, cur + 1);
    n++;
  }
  /* Le deck l'emporte sur la réserve : elle rend ce qui dépasse la limite. */
  const enReserve = S.sideboard.get(card.name) || 0, trop = (S.deck.get(card.name) || 0) + enReserve - max;
  if (enReserve && trop > 0) {
    if (trop >= enReserve) S.sideboard.delete(card.name); else S.sideboard.set(card.name, enReserve - trop);
  }
  deckAdd.dernierAchat = achetees;
  return n;
}

function removeFromDeck(name) {
  const cur = S.deck.get(name) || 0;
  if (cur <= 1) {
    S.deck.delete(name);
    if (S.commander === name) S.commander = null;
  } else S.deck.set(name, cur - 1);
  deckChange(t('deck.retiree', {nom: name}));
}

function buyCard(name) {
  if (S.budget.total <= 0 || S.budget.perCard <= 0) {
    toast(t('deck.budgetZero'));
    return;
  }
  const c = find(name);
  const o = bestOffer(c);
  if (!o) { toast(t('deck.aucuneOffre')); return; }
  if (spent() + o.price > S.budget.total) { toast(t('deck.budgetAtteint')); return; }
  deckAdd(c, 1, {force:true});
  deckChange(t('deck.ajoutee', {nom: name}));
  toast(t('deck.ajouteeAchat', {nom: name, prix: eur(o.price), etat: o.condition, langue: o.lang}));
}
