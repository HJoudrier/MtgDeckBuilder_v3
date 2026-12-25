/* =====================================================================
   js/decks/groupes.js — Grouper et trier les listes de cartes

   Les sections qui montrent des cartes — la collection, le deck, le catalogue,
   les recommandations d'EDHREC — rangeaient chacune à sa façon, sans que rien
   ne se règle. Ce fichier leur donne un vocabulaire commun : une table de
   regroupements, une table de tris, et de quoi les appliquer à n'importe
   quelle liste d'entrées.

   Une « entrée » est ce que les sections manipulent déjà : un objet portant
   `.card`, et selon la section `.qty`, `.score` ou `.edhrec`. Rien d'autre
   n'est supposé.
   ===================================================================== */

/* ---------------------------------------------------------------------
   Les sous-types, lus sur la ligne de type après le tiret cadratin, face
   par face : « Legendary Creature — Human Wizard » en rend deux, et une
   carte recto-verso rend ceux de ses deux faces. `card.sousTypes` existe
   déjà (js/cartes/cartes.js) mais ne coupe qu'au premier tiret et ramasse le
   « // » des cartes à deux faces : il sert à l'analyse, pas à l'affichage.
   --------------------------------------------------------------------- */
function sousTypesCarte(card) {
  const vus = [];
  String((card && card.type) || '').split(' // ').forEach(face => {
    const i = face.indexOf('—');
    if (i < 0) return;
    face.slice(i + 1).split(/\s+/).forEach(mot => {
      const m = mot.trim();
      if (m && vus.indexOf(m) < 0) vus.push(m);
    });
  });
  return vus;
}

/* La couleur d'une carte, ramenée aux sept cases qu'on lit d'un coup d'œil :
   les cinq couleurs, le multicolore, l'incolore. L'identité fait foi — c'est
   elle qui commande en Commander, et c'est elle que les filtres emploient. */
const COULEUR_LABEL = {};
['W', 'U', 'B', 'R', 'G', 'M', 'C'].forEach(k => Object.defineProperty(COULEUR_LABEL, k, {get: () => t('couleurs.' + k), enumerable: true}));
const COULEUR_ORDRE = ['W', 'U', 'B', 'R', 'G', 'M', 'C'];

/* Le seau de coût, celui de la courbe de mana : au-delà de sept, tout
   ensemble — une carte à onze et une carte à huit se rangent côte à côte. */
function seauCmc(card) {
  const n = Math.max(0, Math.round((card && card.cmc) || 0));
  return String(Math.min(n, 7));
}

const SANS = '—';   // la clé des cartes qu'un regroupement ne sait pas ranger

/* ---------------------------------------------------------------------
   Les regroupements. Chacun dit trois choses : sous quelles clés une carte
   se range (`cles`), comment une clé s'affiche (`libelle`), et dans quel
   ordre les groupes se suivent (`rang`, à défaut l'ordre alphabétique des
   libellés).

   `multiple` marque ceux où une carte compte dans plusieurs groupes — les
   sous-types et les rôles : la somme des groupes dépasse alors le nombre de
   cartes, et les sections l'annoncent plutôt que de laisser compter faux.
   --------------------------------------------------------------------- */
const GROUPES = {
  aucun: {
    get label() { return t('groupes.mode.aucun'); },
    plat: true,
    cles: () => [''],
    libelle: () => ''
  },
  type: {
    get label() { return t('groupes.mode.type'); },
    cles: c => [mainType(c)],
    libelle: id => nomType(id),
    rang: id => TYPE_ORDER.indexOf(id)
  },
  sousType: {
    get label() { return t('groupes.mode.sousType'); },
    multiple: true,
    cles: c => { const s = sousTypesCarte(c); return s.length ? s : [SANS]; },
    libelle: id => id === SANS ? t('groupes.sansSousType') : id,
    rang: id => id === SANS ? 1 : 0
  },
  couleur: {
    get label() { return t('groupes.mode.couleur'); },
    cles: c => {
      const id = (c && c.identity) || [];
      if (!id.length) return ['C'];
      return [id.length > 1 ? 'M' : id[0]];
    },
    libelle: id => COULEUR_LABEL[id] || id,
    rang: id => COULEUR_ORDRE.indexOf(id)
  },
  cmc: {
    get label() { return t('groupes.mode.cmc'); },
    cles: c => [seauCmc(c)],
    libelle: id => id === '7' ? t('groupes.cout7') : t('groupes.cout', {n: id}),
    rang: id => parseInt(id, 10)
  },
  role: {
    get label() { return t('groupes.mode.role'); },
    multiple: true,
    cles: c => { const r = [...((c && c.cats) || [])]; return r.length ? r : [SANS]; },
    libelle: id => id === SANS ? t('groupes.sansRole') : (CATLABEL[id] || id),
    rang: id => id === SANS ? 99 : Object.keys(CATLABEL).indexOf(id)
  },
  set: {
    get label() { return t('groupes.mode.set'); },
    cles: c => [c && c.set ? String(c.set).toUpperCase() : SANS],
    /* Le nom complet de l'édition n'est connu que si Scryfall l'a rapporté ;
       la première carte du groupe qui le porte le donne pour tout le groupe. */
    libelle: (id, entrees) => {
      if (id === SANS) return t('groupes.editionInconnue');
      const nomme = (entrees || []).find(e => e.card.setName);
      return nomme ? `${nomme.card.setName} (${id})` : id;
    },
    rang: id => id === SANS ? 1 : 0
  },
  /* Les sections d'un cube : ses couleurs, ses cartes multicolores, ses
     incolores, ses terrains. Un deck ou une collection n'en a pas, d'où
     `listes`, qui dit les seules à qui la fenêtre le propose. */
  section: {
    get label() { return t('groupes.mode.section'); },
    listes: ['cubes'],
    cles: c => [sectionCube(c)],
    libelle: id => nomSectionCube(id),
    rang: id => CUBE_SECTIONS.indexOf(id)
  }
};

/* Les regroupements qu'une liste offre, dans l'ordre de la fenêtre « Affichage ». */
function groupesDe(section) {
  return Object.keys(GROUPES).filter(k => !GROUPES[k].listes || GROUPES[k].listes.includes(section));
}

/* ---------------------------------------------------------------------
   Les tris, appliqués à l'intérieur de chaque groupe. Le nom départage
   partout : deux cartes de même coût ou de même prix gardent ainsi un ordre
   stable d'un rendu à l'autre.
   --------------------------------------------------------------------- */
/* Le taux qu'EDHREC donne à une carte : sa part dans les decks recensés du
   commandant (`inclusion`), ou l'écart avec les autres decks de la même
   identité couleur (`synergy`). Une carte sans statistique — il y en a dans
   toute autre section que l'onglet EDHREC — prend une valeur sentinelle
   commune : elle se range en fin de groupe, et deux d'entre elles se
   départagent par le nom, comme partout ailleurs. */
const SANS_EDHREC = -999;

function tauxEdhrec(e, champ) {
  const r = e && e.edhrec;
  return r && typeof r[champ] === 'number' ? r[champ] : SANS_EDHREC;
}

const TRIS = {
  alpha: {get label() { return t('tris.alpha'); }, cmp: (a, b) => a.card.name.localeCompare(b.card.name)},
  cmc: {get label() { return t('tris.cmc'); }, cmp: (a, b) => (a.card.cmc || 0) - (b.card.cmc || 0) || a.card.name.localeCompare(b.card.name)},
  price: {get label() { return t('tris.price'); }, cmp: (a, b) => (b.card.price || 0) - (a.card.price || 0) || a.card.name.localeCompare(b.card.name)},
  /* Ce que la carte coûte à acheter, tous exemplaires manquants compris : le
     tri d'origine de la liste d'achats, qui met en tête ce qui pèse le plus.
     Il ne vaut que là, seule liste dont les entrées portent une `ligne`. */
  achat: {get label() { return t('tris.achat'); }, cmp: (a, b) => ((b.ligne && b.ligne.total) || 0) - ((a.ligne && a.ligne.total) || 0) || a.card.name.localeCompare(b.card.name, localeAffichage())},
  /* La date d'ajout la plus récente d'abord ; une carte sans date, que seule une collection saisie
     avant les dates peut porter, passe en dernier. */
  ajout: {get label() { return t('tris.ajout'); }, cmp: (a, b) => { const x = derniereDate(a.card.name), y = derniereDate(b.card.name);
    return (x && !y) ? -1 : (!x && y) ? 1 : x < y ? 1 : x > y ? -1 : a.card.name.localeCompare(b.card.name); }},
  qty: {get label() { return t('tris.qty'); }, cmp: (a, b) => (b.qty || 0) - (a.qty || 0) || a.card.name.localeCompare(b.card.name)},
  type: {get label() { return t('tris.type'); }, cmp: (a, b) => TYPE_ORDER.indexOf(mainType(a.card)) - TYPE_ORDER.indexOf(mainType(b.card))
           || (a.card.cmc || 0) - (b.card.cmc || 0) || a.card.name.localeCompare(b.card.name)},
  score: {get label() { return t('tris.score'); }, cmp: (a, b) => scoreEntree(b) - scoreEntree(a) || a.card.name.localeCompare(b.card.name)},
  inclusion: {get label() { return t('tris.inclusion'); },
    cmp: (a, b) => tauxEdhrec(b, 'inclusion') - tauxEdhrec(a, 'inclusion') || a.card.name.localeCompare(b.card.name)},
  /* Le tri d'un cube : les cartes d'une même paire de couleurs ensemble, puis
     par coût. Ses entrées portent la fiche du cube, qui sait la paire. */
  paire: {get label() { return t('tris.paire'); },
    cmp: (a, b) => (a.fiche.paire || '').localeCompare(b.fiche.paire || '') || a.fiche.tranche - b.fiche.tranche
      || nomAffiche(a.card.name).localeCompare(nomAffiche(b.card.name))},
  synergie: {get label() { return t('tris.synergie'); },
    cmp: (a, b) => tauxEdhrec(b, 'synergy') - tauxEdhrec(a, 'synergy') || a.card.name.localeCompare(b.card.name)}
};

/* Les tris proposés par chaque section : la quantité n'a pas de sens pour une
   suggestion, qui n'est encore nulle part, et les deux taux d'EDHREC n'en ont
   que là où toute carte en porte — l'onglet EDHREC. Ils y viennent en tête :
   c'est pour eux qu'on ouvre cette page. */
const TRIS_SECTION = {
  collection: ['cmc', 'alpha', 'price', 'type', 'qty', 'ajout', 'score'],
  deck:       ['type', 'cmc', 'alpha', 'price', 'qty', 'score'],
  graphe:     ['score', 'cmc', 'alpha', 'price', 'type'],
  suggestions:['score', 'cmc', 'alpha', 'price', 'type'],
  edhrec:     ['inclusion', 'synergie', 'score', 'cmc', 'alpha', 'price', 'type'],
  achats:     ['achat', 'alpha', 'price', 'cmc', 'type', 'qty'],
  cubes:      ['paire', 'cmc', 'alpha', 'price', 'type']
};

/* ---------------------------------------------------------------------
   Le score d'une entrée, là où il se trouve : porté par la suggestion
   elle-même, relevé par la notation du deck (`NOTES_DECK`, js/decks/deckSection.js), ou
   calculé pour la collection par `notesCollection()` ci-dessous. Une carte
   sans note vaut zéro : elle se range en fin de groupe, non au milieu.
   --------------------------------------------------------------------- */
function scoreEntree(e) {
  if (typeof e.score === 'number') return e.score;
  const nom = e.card.name;
  const dansDeck = (typeof NOTES_DECK !== 'undefined') && NOTES_DECK.get(nom);
  if (dansDeck) return dansDeck.score;
  const dansColl = NOTES_COLLECTION.notes && NOTES_COLLECTION.notes.get(nom);
  return dansColl ? dansColl.score : 0;
}

/* ---------------------------------------------------------------------
   Les notes de la collection. Le deck note ses cent cartes à chaque rendu
   sans qu'on le sente ; la collection en compte des milliers, et les noter
   à chaque rendu se paierait à chaque clic. Elles ne sont donc calculées
   qu'à la demande — quand le tri par score est choisi — et mémorisées sous
   l'empreinte des suggestions : ce qui périme leur sélection périme ces
   notes, et rien d'autre ne les refait.
   --------------------------------------------------------------------- */
const NOTES_COLLECTION = {sig:null, notes:null};

function notesCollectionAJour() {
  return !!NOTES_COLLECTION.notes && NOTES_COLLECTION.sig === signatureSuggestions();
}

function notesCollection(entrees) {
  if (notesCollectionAJour()) return NOTES_COLLECTION.notes;
  const X = contexteEvaluation();
  const notes = new Map();
  entrees.forEach(e => {
    const n = noteCarte({card:e.card, source:'collection'}, X);
    if (n) notes.set(e.card.name, n);
  });
  NOTES_COLLECTION.sig = signatureSuggestions();
  NOTES_COLLECTION.notes = notes;
  return notes;
}

/* ---------------------------------------------------------------------
   Le geste central : ranger une liste d'entrées en groupes ordonnés, chacun
   trié. Rend `[{id, libelle, entrees, total}]` ; `total` est le nombre
   d'entrées du groupe avant toute pagination, que les sections lui
   appliquent ensuite.
   --------------------------------------------------------------------- */
/* `triId` valant `null`, l'ordre reçu est gardé tel quel : c'est ce dont les
   suggestions ont besoin pour leur ordre gelé, qui n'est celui d'aucun tri. */
function groupeCartes(entrees, modeId, triId) {
  const mode = GROUPES[modeId] || GROUPES.aucun;
  const cmp = triId === null ? null : (TRIS[triId] || TRIS.alpha).cmp;
  const par = new Map();
  entrees.forEach(e => {
    mode.cles(e.card).forEach(id => {
      const cle = String(id);
      if (!par.has(cle)) par.set(cle, []);
      par.get(cle).push(e);
    });
  });
  const groupes = [...par.entries()].map(([id, items]) => {
    if (cmp) items.sort(cmp);
    return {id, libelle: mode.libelle(id, items), entrees: items, total: items.length};
  });
  groupes.sort((a, b) => {
    const r = mode.rang ? (mode.rang(a.id) - mode.rang(b.id)) : 0;
    return r || a.libelle.localeCompare(b.libelle);
  });
  return groupes;
}
