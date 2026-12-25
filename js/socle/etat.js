/* =====================================================================
   js/socle/etat.js — État global de l'application & utilitaires
   ===================================================================== */

/* `legal` : la lettre que `codeLegalite()` emploie pour ce format, et le nom
   que Scryfall lui donne dans ses recherches. Limité et Personnalisé
   n'imposent aucune légalité — leur `legal` est vide. */
const FORMATS = {
  edh: {get label() { return t('formats.edh'); }, size:100, commander:true,  maxCopies:1,  lands:36, legal:'c', scry:'commander'},
  standard: {get label() { return t('formats.standard'); }, size:60,  commander:false, maxCopies:4,  lands:24, legal:'s', scry:'standard'},
  limite: {get label() { return t('formats.limite'); }, size:40,  commander:false, maxCopies:99, lands:17, legal:'',  scry:''},
  perso: {get label() { return t('formats.perso'); }, size:100, commander:false, maxCopies:1,  lands:36, legal:'',  scry:''}
};

/* Les deux listes annexes de la section Deck : la réserve — le sideboard —
   et les cartes à l'étude — le considering des sites de decks. Elles tiennent
   les cartes qu'on garde à côté sans les jouer, et le deck, la réserve et
   l'étude s'excluent : une carte vit dans l'une des trois, jamais dans deux à
   la fois, si bien que l'y poser l'en retire ailleurs. Rien de ce qu'elles
   portent ne compte dans la taille du deck, sa légalité, sa courbe, ses rôles
   ni ses achats : ce sont des listes d'attente, pas le deck. */
const ANNEXES = {
  sideboard: {
    get titre() { return t('annexes.sideboard.titre'); }, anglais: 'sideboard', get article() { return t('annexes.sideboard.article'); },
    get poser() { return t('annexes.sideboard.poser'); }, get retirer() { return t('annexes.sideboard.retirer'); },
    get aide() { return t('annexes.sideboard.aide'); }, get vide() { return t('annexes.sideboard.vide'); }
  },
  considering: {
    get titre() { return t('annexes.considering.titre'); }, anglais: 'considering', get article() { return t('annexes.considering.article'); },
    get poser() { return t('annexes.considering.poser'); }, get retirer() { return t('annexes.considering.retirer'); },
    get aide() { return t('annexes.considering.aide'); }, get vide() { return t('annexes.considering.vide'); }
  }
};
const CLES_ANNEXES = Object.keys(ANNEXES);

/* Les onglets de l'atelier, dans l'ordre où ils paraissent sous
   l'entête. Chacun nomme les sections qu'il porte : c'est la seule table qui
   les répartisse, et tout le reste — la barre, le passage d'un onglet à
   l'autre, le signal d'un travail de fond — s'y réfère.

   Les propositions occupaient un seul onglet, où trois lectures d'une même
   notation se suivaient sans se distinguer : ce qui se branche sur les nœuds
   isolés du graphe, ce que les decks recensés par EDHREC recommandent, et le
   reste du catalogue. Chacune a désormais sa page — on lit le graphe sans
   dérouler trois mille vignettes, et l'on revient aux recommandations
   d'EDHREC sans les chercher. */
/* `liste` : la liste de cartes que l'onglet montre, celle que règle le bouton
   « Affichage » de l'entête (`LISTES_AFFICHAGE` plus bas). Le catalogue garde
   la clé `suggestions`, comme partout où son rangement est en jeu.

   L'onglet « Decks » ne montre que des vignettes de deck, qui ne se règlent
   ni en colonnes ni en groupes : `liste` y est nul, et le bouton s'efface.
   Il vient en tête parce qu'il répond à la première des questions : sur quel
   deck travaille-t-on. La liste d'achats, une liste de cartes comme les autres,
   a sa propre page « Wishlist » : c'est elle que règle le bouton « Affichage »
   — la liste ou la grille, les colonnes, le groupement, le tri. Les onglets
   « Simulation » — le deck en cours joué contre des adversaires, des centaines
   de fois — et « Jouer » — la page d'une nouvelle partie, le salon de la
   table — n'en montrent aucune : `liste` y est nul aussi. */
const ONGLETS = {
  decks: {get label() { return t('ongletsNom.decks'); }, sections:['secI'], liste:null},
  externes: {get label() { return t('ongletsNom.externes'); }, sections:['secM'], liste:null},
  precons: {get label() { return t('ongletsNom.precons'); }, sections:['secQ'], liste:null},
  cedh: {get label() { return t('ongletsNom.cedh'); }, sections:['secR'], liste:null},
  cubes: {get label() { return t('ongletsNom.cubes'); }, sections:['secS'], liste:null},
  wishlist: {get label() { return t('ongletsNom.wishlist'); }, sections:['secL','secJ'], liste:'achats'},
  collection: {get label() { return t('ongletsNom.collection'); }, sections:['secB'], liste:'collection'},
  statistiques: {get label() { return t('ongletsNom.statistiques'); }, sections:['secA','secC'], liste:null},
  deck: {get label() { return t('ongletsNom.deck'); }, sections:['secE'],        liste:'deck'},
  analyse: {get label() { return t('ongletsNom.analyse'); }, sections:['secN'],        liste:null},
  graphe: {get label() { return t('ongletsNom.graphe'); }, sections:['secD','secG'], liste:'graphe'},
  edhrec: {get label() { return t('ongletsNom.edhrec'); }, sections:['secH'],        liste:'edhrec'},
  catalogue: {get label() { return t('ongletsNom.catalogue'); }, sections:['secF'],        liste:'suggestions'},
  simulation: {get label() { return t('ongletsNom.simulation'); }, sections:['secK'],        liste:null},
  jouer: {get label() { return t('ongletsNom.jouer'); }, sections:['secP'],        liste:null}
};
const CLES_ONGLETS = Object.keys(ONGLETS);

/* L'onglet unique d'hier, tel qu'une sauvegarde le nomme encore : elle
   rouvrait sinon la collection, et l'on perdait la page qu'on regardait en
   quittant l'atelier. */
const ONGLETS_ANCIENS = {suggestions: 'graphe'};

/* Les trois sections que la notation alimente, dans l'ordre des onglets. Un
   recalcul les concerne toutes les trois à la fois : elles partagent la même
   sélection notée, et c'est cette table que le liseré de progression et le
   rendu des propositions parcourent. */
const SECTIONS_SUGGESTIONS = ['secG', 'secH', 'secF'];

/* L'onglet qui porte une section, pour les gestes qui traversent l'atelier —
   la fiche d'une carte qui renvoie au graphe, par exemple. */
function ongletDeSection(id) {
  return CLES_ONGLETS.find(cle => ONGLETS[cle].sections.includes(id)) || CLES_ONGLETS[0];
}

/* Les nombres de colonnes offerts par les grilles, zéro valant « autant que la
   largeur en permet ». Au-delà de huit, les cartes d'une grille tiendraient
   sur une vignette de timbre. */
const COLONNES = [0, 1, 2, 3, 4, 5, 6, 8];

/* Les six listes de cartes de l'atelier, et ce que chacune sait montrer. La
   fenêtre « Affichage » (`js/fenetres/fenAffichage.js`) s'ouvre sur celle de l'onglet
   ouvert — `ONGLETS` ci-dessus dit laquelle —,
   et les quatre réglages — vue, colonnes, groupement, tri — valent pour les
   six. C'est cette table que « Appliquer partout » parcourt.

   `titre` nomme sa fenêtre, `libelle` la liste dans une phrase ; le catalogue
   garde la clé `suggestions`, comme partout où son rangement est en jeu. Les
   listes annexes du deck — la réserve, l'étude — suivent le deck, dont elles
   partagent le réglage. */
const LISTES_AFFICHAGE = {
  collection: {get titre() { return t('affichage.collection.titre'); }, get libelle() { return t('affichage.collection.libelle'); }},
  deck: {get titre() { return t('affichage.deck.titre'); }, get libelle() { return t('affichage.deck.libelle'); }},
  graphe: {get titre() { return t('affichage.graphe.titre'); }, get libelle() { return t('affichage.graphe.libelle'); }},
  edhrec: {get titre() { return t('affichage.edhrec.titre'); }, get libelle() { return t('affichage.edhrec.libelle'); }},
  suggestions: {get titre() { return t('affichage.suggestions.titre'); }, get libelle() { return t('affichage.suggestions.libelle'); }},
  achats: {get titre() { return t('affichage.achats.titre'); }, get libelle() { return t('affichage.achats.libelle'); }}
};
const CLES_AFFICHAGE = Object.keys(LISTES_AFFICHAGE);

const RETOURNEES = new Set();
let apercuEl = null;
let apercuCardName = null;

const S = {
  collection: new Map(),
  /* Quand les exemplaires sont venus : nom -> [[date, n], …] (js/collection/collectionDates.js). */
  collectionDates: new Map(),
  /* Les acquisitions en cours : nom de carte -> exemplaires commandés, pas
     encore reçus. Un entre-deux de la collection et de la liste d'achats. */
  enCours: new Map(),
  /* Les decks, par clé, et celui sur lequel on travaille. Les trois listes
     d'un deck, son commandant, son format, son budget, ses restrictions et
     ses objectifs vivent dans son dossier ; `js/decks/decks.js` pose sur `S` les
     propriétés d'accès — `S.deck`, `S.commander`, `S.format`, `S.budget` —
     qui les y lisent et les y écrivent, si bien que le reste de l'atelier
     n'a pas à savoir qu'il y en a plusieurs. */
  decks: {},
  deckActif: '',
  /* Les cubes, par clé (js/cube/cubes.js). Ce qu'on regarde de leur page, et le
     draft en cours (js/cube/draft.js), se sauvegardent mais restent sur l'appareil. */
  cubes: {},
  cubeVue: {page:'liste', cle:''},
  draft: null,
  deckPlie: new Set(),       // les parties repliées de la section Deck : 'liste', 'sideboard', 'considering'
  /* Les catégories repliées des cinq listes, par clé « section|mode|groupe »
     (js/decks/groupes.js) : le pli d'un groupement ne vaut que pour lui. */
  groupesPlies: new Set(),
  colors: new Set(['W','U','B','R','G','C']),
  colorMode: 'identity',
  custom: {deckSize:100, commander:true, maxCopies:1, colorLimits:{}},
  filtres: {nom:'', type:'', sets:'', texte:'', artiste:'', raretes:'', archetypes:'', roles:'', forceMin:'', forceMax:'', enduranceMin:'', enduranceMax:'', cmcMin:'', cmcMax:'', prixMin:'', prixMax:''},
  /* Le rangement des six listes qui montrent des cartes : chacune garde
     son groupe et son tri. Les valeurs de départ reproduisent ce que les
     sections faisaient avant tout réglage — la collection triée par coût sans
     groupe, le deck et le catalogue groupés par type. Les recommandations
     d'EDHREC arrivent sans groupe et par taux d'inclusion décroissant :
     c'est l'ordre dans lequel le site lui-même les présente. */
  groupes: {collection:'aucun', deck:'type', suggestions:'type', edhrec:'aucun', graphe:'aucun', achats:'aucun'},
  tris: {collection:'cmc', deck:'type', suggestions:'score', edhrec:'inclusion', graphe:'score', achats:'achat'},
  /* Liste ou grille, par liste et non plus pour tout l'atelier : un seul
     champ obligeait la collection et le deck à la même vue, alors qu'on lit
     volontiers l'une en vignettes et l'autre en lignes. Les trois listes de
     propositions l'ont aussi : parcourir un classement de trois cents cartes
     en lignes tient dix fois plus de monde à l'écran que leurs vignettes. */
  /* La liste d'achats part en lignes : c'était sa seule forme, et un tableau
     de prix et de decks demandeurs se lit mieux ainsi qu'en vignettes. */
  vues: {collection:'grid', deck:'grid', graphe:'grid', edhrec:'grid', suggestions:'grid', achats:'list'},
  /* Le nombre de colonnes de chaque grille, chacune gardant le sien comme elle
     garde son groupement et son tri. Zéro laisse le navigateur en poser autant
     que la largeur en permet, ce qu'il a toujours fait ; une valeur choisie
     s'impose à toutes les largeurs, et c'est ainsi qu'on lit une carte par
     ligne sur un téléphone. Le catalogue est nommé « suggestions », comme
     partout où son rangement est en jeu. */
  colonnes: {collection:0, deck:0, graphe:0, edhrec:0, suggestions:0, achats:0},
  /* Le thème sombre — le dessin d'origine de l'atelier — ou le papier clair.
     `null` tant que rien n'a été choisi : le démarrage suit alors la
     préférence du système (`js/socle/theme.js`). */
  sombre: null,
  /* La langue de l'affichage, 'fr' ou 'en' (js/socle/langue.js). `null` tant que
     rien n'est choisi : l'atelier suit alors le navigateur. */
  langue: null,
  /* La surcouche traduite des cartes (js/cartes/cartesFr.js) : posée sur leur image
     originale, ou non. Le réglage de l'atelier ; une partie peut avoir le
     sien (`S.table.surcouche`). */
  surcouche: true,
  onglet: 'collection',      // l'onglet ouvert : une préférence d'affichage, conservée
  graphSource: 'collection',
  showImplicit: true,
  focusNodes: new Set(),
  /* Les préférences d'achat sur Cardmarket : elles disent comment on achète,
     non ce qu'on achète, et valent donc pour tous les decks à la fois. Le
     plafond et le prix maximum par carte, eux, sont une intention propre au
     deck et vivent dans son dossier (`S.budget`, par `js/decks/decks.js`). */
  achats: {condition:'GD', lang:'any', sellerType:'any', country:'any'},
  limitB: 200,
  limiteType: {},
  exploreEtat: '',
  exploreMax: 6000,        // plafond du chargement paginé par l'API Scryfall
  candidatsMax: 20000,     // plafond des candidats tirés du catalogue local
  catalogueNumeriques: false,  // cartes d'Alchemy, d'Arena, de MTGO : écartées par défaut
  versionsGrisees: false,      // fenêtre des éditions : les versions hors collection s'effacent
  exploreTotal: 0,
  exploreCharge: 0,
  exploreReste: false,
  catalogueActif: true,
  filtreLegal: true,
  prixMaj: null,
  majIgnoree: null,
  enriching: false,
  scryHS: false,
  edhrec: {slug:null, status:'idle', data:null, error:null, secondaires:[], secStatus:'idle', cmdSignature:null},
  /* Le mode de jeu. Les comportements écrits
     à la main sont l'intention du joueur : ils se sauvegardent et voyagent.
     La configuration d'un lot — quel deck, contre qui, combien de parties —
     est de la vue : elle se sauvegarde, mais reste sur l'appareil. */
  comportements: {},
  simulation: {sieges: [], parties: 100, graine: 1, plafond: 25, forgeAuto: true, niveauIA: 'rapide', grapheForge: true},
  /* La table interactive : la dernière table dressée (nom, deck, sièges,
     adresse publique de l'atelier) et les arrêts du joueur de cet appareil.
     De la vue, propre à l'appareil : ni l'une ni les autres ne voyagent.
     Les effets (son, vibrations, mouvements) aussi : un téléphone vibre, un
     ordinateur non. Le son est coupé au départ. */
  table: {nom: '', deck: '', sieges: [], adresse: '', disposition: 'arene', vitesse: 'normale', paiementManuel: false,
    son: false, vibre: true, mouvements: true,
    /* Les liens de la pile : `vif`, `calme` ou `trait` (js/table/tableEclairs.js). */
    liens: 'calme',
    /* `null` : la partie suit le réglage de l'atelier (`S.surcouche`). */
    surcouche: null},
  arrets: {}
};

'WUBRG'.split('').forEach(c => S.custom.colorLimits[c] = {min:0, max:99});
