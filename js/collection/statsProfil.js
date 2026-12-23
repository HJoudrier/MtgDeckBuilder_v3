/* =====================================================================
   js/collection/statsProfil.js — Le profil de la collection

   Ce que la collection contient, rangé par thème : les archétypes que
   les thèmes EDHREC chargés y reconnaissent, les rôles, les tribus, les
   mots-clés. Un calcul pur, sans DOM — la page
   `js/collection/statsSection.js` le met en forme, le générateur de deck
   (`js/collection/genDeck.js`) y choisit l'archétype à viser.

   Rien n'est sauvegardé : le profil se recalcule depuis `S.collection`, et
   le dernier calcul est gardé tant que ni la collection ni les thèmes
   chargés n'ont bougé. Les libellés ne s'y trouvent pas — seulement des
   clés —, pour qu'un changement de langue n'oblige pas à le refaire.
   ===================================================================== */

let PROFIL_MEMO = {cle: '', val: null};

/* Un terrain de base n'indique aucun archétype : il serait en tête de tous. */
function estTerrainDeBase(card) {
  return /^Basic (?:Snow )?Land/i.test(card.type || '');
}

/* Ce qui rend le dernier profil caduc : la collection, les thèmes chargés
   et la date de leur dernière mise à jour. */
function cleProfil() {
  const themes = Object.keys(ARCH_BASE.themes).length;
  return [empreinteCollection(), ARCH_BASE.maj || 0, themes, ARCH_BASE.index.size].join('|');
}

function compteur(map, cle, nom, qty) {
  let e = map.get(cle);
  if (!e) { e = {cle, cartes: 0, ex: 0, noms: []}; map.set(cle, e); }
  e.cartes++;
  e.ex += qty;
  e.noms.push(nom);
}

/* Du plus représenté au moins représenté ; à égalité, l'ordre alphabétique
   rend le classement stable d'un calcul à l'autre. */
function ordreProfil(map) {
  return [...map.values()].sort((a, b) => b.cartes - a.cartes || b.ex - a.ex || String(a.cle).localeCompare(String(b.cle)));
}

function profilCollection() {
  const cle = cleProfil();
  if (PROFIL_MEMO.cle === cle && PROFIL_MEMO.val) return PROFIL_MEMO.val;

  const archetypes = new Map(), roles = new Map(), tribus = new Map(), mots = new Map();
  let total = 0, diff = 0, valeur = 0;

  collectionCards().forEach(({card, qty}) => {
    if (card.isToken) return;
    total += qty; diff++; valeur += (card.price || 0) * qty;

    if (estTerrainDeBase(card)) return;
    (card.cats ? [...card.cats] : []).forEach(r => compteur(roles, r, card.name, qty));
    if (card.isCreature) sousTypesCarte(card).forEach(s => compteur(tribus, s, card.name, qty));
    motsClesDe(card).forEach(m => compteur(mots, m, card.name, qty));
    archetypesCarte(card).forEach(s => compteur(archetypes, s, card.name, qty));
  });

  const val = {
    total, diff, valeur,
    archetypes: ordreProfil(archetypes).map(e => {
      const th = ARCH_BASE.themes[e.cle];
      /* Part du thème que la collection couvre : cartes possédées sur cartes
         publiées par EDHREC. Sans taille connue, aucune part n'est avancée. */
      return {...e, taille: th && th.n ? th.n : 0, part: th && th.n ? e.cartes / th.n : null};
    }),
    roles: ordreProfil(roles),
    tribus: ordreProfil(tribus),
    motsCles: ordreProfil(mots)
  };
  PROFIL_MEMO = {cle, val};
  return val;
}

/* L'état des thèmes EDHREC, tel que la page doit le dire : rien de chargé,
   un chargement en lot en cours, ou un profil exploitable. `tous` est le
   nombre de thèmes publiés, `charges` ceux dont les cartes sont connues. */
function etatThemesStats() {
  const tous = (ARCH_BASE.liste || []).length;
  const charges = Object.keys(ARCH_BASE.themes).filter(s => !ARCH_BASE.themes[s].erreur).length;
  const enErreur = Object.keys(ARCH_BASE.themes).filter(s => ARCH_BASE.themes[s].erreur).length;
  let etat = 'vide';
  if (STATS_LOT.actif || ARCH_BASE.etat === 'chargement') etat = 'chargement';
  else if (charges > 0) etat = 'pret';
  else if (ARCH_BASE.etat === 'erreur') etat = 'erreur';
  return {etat, tous, charges, enErreur, fait: STATS_LOT.fait, total: STATS_LOT.total};
}

/* Les archétypes qu'un générateur peut viser : ceux que la collection
   représente assez pour monter un deck, du mieux couvert au moins couvert. */
function archetypesViables(minCartes) {
  return profilCollection().archetypes.filter(a => a.cartes >= (minCartes || 12));
}
