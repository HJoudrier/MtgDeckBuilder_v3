/* =====================================================================
   js/collection/genDeck.js — Le générateur de deck : les cartes à jouer

   Monter un deck avec ce qu'on possède, sans rien réécrire de la notation
   que l'atelier fait déjà pour ses suggestions : le deck neuf devient le deck
   ouvert, et `noteCarte()` (js/suggestions/notation.js) juge chaque carte de la
   collection contre ce qu'il contient — liens de synergie, rôles manquants,
   courbe de mana. On ajoute les meilleures par petits lots et on recommence
   à noter : une carte posée change le prix de celles qui restent, et c'est
   ce qui fait un deck et non un classement.

   L'archétype visé n'entre pas dans `noteCarte()` : il pèse ici, en bonus,
   sur les cartes que le thème EDHREC compte. Les terrains viennent après,
   une fois les couleurs connues (js/collection/genTerrains.js).

   Le deck neuf est installé comme deck ouvert sans passer par
   `activerDeck()` : celui-ci lance un recalcul complet des suggestions, qu'il
   serait absurde de payer sur un deck vide puis de refaire à la fin. Le
   recalcul se fait une fois, à la fin ; au moindre échec, le deck d'avant est
   rendu et le brouillon de deck jeté.
   ===================================================================== */

const GEN_LOT = 8;          // cartes ajoutées entre deux notations
const GEN_GARDE = 600;      // cartes gardées après la première notation
const GEN_COPIES = 4;       // exemplaires d'une même carte, au plus
const GEN_BONUS_ARCH = 8;   // points qu'ajoute l'appartenance à l'archétype visé

/* Laisser respirer l'écran : la notation d'une grande collection dure des
   secondes, et la barre de progression doit pouvoir se peindre. */
function genAttente() {
  return new Promise(res => setTimeout(res, 0));
}

function genNote(en, X) {
  const n = noteCarte(en.p, X);
  return n ? n.score + (en.e.arch ? GEN_BONUS_ARCH : 0) : null;
}

/* La première notation, sur toute la collection jouable : seules les mieux
   classées sont gardées pour les lots suivants, ce qui borne le coût d'un
   deck sur une collection de plusieurs milliers de cartes. */
async function genPremierTri(entrees, progres) {
  const X = contexteEvaluation();
  const notes = [];
  for (let i = 0; i < entrees.length; i++) {
    const s = genNote(entrees[i], X);
    if (s !== null) notes.push([entrees[i], s]);
    if (i % 300 === 299) { progres(i + 1, entrees.length); await genAttente(); }
  }
  return notes.sort((a, b) => b[1] - a[1]).slice(0, GEN_GARDE).map(([en]) => en);
}

/* Le deck, carte par carte. Rend le nombre d'exemplaires posés. */
async function genSorts(entrees, visees, f, progres) {
  /* `noteCarte()` attend une proposition {card, source} : la collection est la source. */
  const propositions = entrees.map(e => ({e, p: {card: e.card, source: 'collection'}}));
  let pool = await genPremierTri(propositions, (i, n) => progres(t('gen.notation'), i, n));
  let posees = 0;
  while (posees < visees && pool.length) {
    const X = contexteEvaluation();
    const classes = pool.map(en => [en, genNote(en, X)]).filter(([, s]) => s !== null).sort((a, b) => b[1] - a[1]);
    if (!classes.length) break;
    let lot = 0;
    for (const [en] of classes) {
      if (lot >= GEN_LOT || posees >= visees) break;
      const n = deckAdd(en.e.card, Math.min(visees - posees, GEN_COPIES, maxExemplaires(en.e.card, f), en.e.qty));
      lot += n; posees += n;
    }
    pool = classes.map(([en]) => en).filter(en =>
      (S.deck.get(en.e.card.name) || 0) < Math.min(GEN_COPIES, maxExemplaires(en.e.card, f), en.e.qty));
    progres(t('gen.composition'), posees, visees);
    await genAttente();
  }
  return posees;
}

/* Ce que le générateur a fait, en chiffres : de quoi le dire dans un message. */
function genBilan(cle, f) {
  const cnt = deckCounts(), tgt = targets();
  const sous = Object.keys(tgt).filter(r => r !== 'terrains' && cnt[r] < tgt[r]);
  return {cle, nom: S.decks[cle].nom, taille: deckSize(), manque: Math.max(0, f.size - deckSize()), sousCible: sous};
}

/* `choix` : {format, archetype, commandant} — `archetype` et `commandant`
   vides disent « au mieux ». Rend un bilan, ou {erreur} quand la collection
   ne permet pas de monter ce deck. Rien n'est créé avant que tout soit sûr. */
async function genererDeck(choix, progres) {
  const f = FORMATS[choix.format];
  if (!f) return {erreur: 'format'};
  const archetype = choix.archetype || '';
  let cmd = null;
  if (f.commander) {
    cmd = choix.commandant ? find(choix.commandant) : (genCommandants(f, archetype, 1)[0] || {}).card;
    if (!cmd) return {erreur: 'sansCommandant'};
  }
  let cartes = genCartes(f, archetype);
  const masque = cmd ? genMasque(cmd.identity) : genCouleurs(cartes);
  cartes = genDansIdentite(cartes, masque).filter(e => e.card !== cmd);
  if (!cartes.length) return {erreur: 'collectionVide'};

  const avant = S.deckActif;
  const theme = archetype ? libelleArchetype(archetype) : (cmd ? nomAffiche(cmd.name) : genLettres(masque).map(c => t('couleurs.' + c)).join('/'));
  const cle = creerDeck(t('gen.nomDeck', {theme}), {format: choix.format, commander: cmd ? cmd.name : null});
  try {
    S.deckActif = cle;
    if (cmd) { deckAdd(cmd, 1); S.commander = cmd.name; }
    const cibleTerrains = targets().terrains;
    const visees = f.size - cibleTerrains - (cmd ? 1 : 0);
    await genSorts(cartes.filter(e => !e.card.isLand), Math.max(0, visees), f, progres);
    progres(t('gen.terrains'), 0, 1);
    genTerrains(cartes.filter(e => e.card.isLand), masque, f, cibleTerrains);
  } catch (err) {
    S.deckActif = avant;
    delete S.decks[cle];
    throw err;
  }
  const bilan = genBilan(cle, f);
  invaliderCandidats();
  invaliderAchats();
  if (typeof degeleSuggestions === 'function') degeleSuggestions();
  return bilan;
}
