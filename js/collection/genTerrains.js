/* =====================================================================
   js/collection/genTerrains.js — Le générateur de deck : les terrains

   Les terrains se choisissent après les sorts, quand on sait quelles
   couleurs le deck demande. D'abord ceux de la collection qui produisent
   ces couleurs — au plus la moitié du total, pour ne pas bâtir une manabase
   de terrains d'utilité —, puis des terrains de base, posés un à un là où la
   couleur manque le plus au regard des symboles de mana du deck.

   Les terrains de base sont réputés possédés : on n'en demande jamais l'achat,
   et ceux qui manquent à la collection y sont ajoutés (`opts.completer` de
   `deckAdd()`).
   ===================================================================== */

const GEN_BASIQUES = {W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest'};

/* La part de chaque couleur dans ce que le deck demande : les symboles de
   mana des sorts déjà posés. Sans symbole coloré — un deck de sorts
   incolores —, les couleurs de l'identité se partagent à égalité. */
function genPoidsCouleurs(lettres) {
  const pips = bilanMana().pips;
  const brut = {};
  lettres.forEach(c => { brut[c] = pips[c] || 0; });
  const somme = lettres.reduce((s, c) => s + brut[c], 0);
  const poids = {};
  lettres.forEach(c => { poids[c] = somme > 0 ? brut[c] / somme : 1 / lettres.length; });
  return poids;
}

/* Ce qu'un terrain non basique vaut ici : la part des couleurs voulues qu'il
   produit. Un terrain sans mana utile n'est jamais pris. */
function genValeurTerrain(card, poids) {
  const prod = String(manaProduitDe(card) || '').split('');
  const v = prod.reduce((s, c) => s + (poids[c] || 0), 0);
  return v > 0 ? v : (prod.includes('C') ? 0.1 : 0);
}

function genTerrains(terrains, masque, f, cible) {
  const lettres = genLettres(masque);
  const poids = genPoidsCouleurs(lettres.length ? lettres : ['C']);
  const sources = {};
  Object.keys(poids).forEach(c => { sources[c] = 0; });
  let poses = 0;

  const maxNon = Math.floor(cible / 2);
  const copies = f.maxCopies > 1 ? 2 : 1;
  terrains
    .map(e => ({e, v: genValeurTerrain(e.card, poids)}))
    .filter(x => x.v > 0)
    .sort((a, b) => b.v - a.v || a.e.card.name.localeCompare(b.e.card.name))
    .forEach(({e}) => {
      if (poses >= maxNon) return;
      const n = deckAdd(e.card, Math.min(copies, e.qty, maxNon - poses));
      poses += n;
      if (n) String(manaProduitDe(e.card) || '').split('').forEach(c => { if (c in sources) sources[c] += n; });
    });

  /* Un deck incolore n'a pas de terrain de base à poser : seuls des Wastes
     pourraient l'être, et seulement s'ils sont connus. */
  if (!lettres.length) {
    const w = find('Wastes');
    if (w && poses < cible) deckAdd(w, cible - poses, {force: true, completer: true});
    return;
  }
  while (poses < cible) {
    /* La couleur la plus en retard sur sa part des terrains. */
    const c = lettres.slice().sort((a, b) =>
      (poids[b] * cible - sources[b]) - (poids[a] * cible - sources[a]) || (poids[b] - poids[a]))[0];
    const carte = find(GEN_BASIQUES[c]);
    if (!carte) break;
    deckAdd(carte, 1, {force: true, completer: true});
    sources[c]++; poses++;
  }
}
