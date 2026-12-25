/* =====================================================================
   js/cube/cubePlan.js — Ce qu'un cube doit contenir

   Un cube est une réserve de cartes, une de chaque, où l'on ouvre des boosters
   pour les drafter. Il ne vaut que par son équilibre : si le bleu est deux fois
   plus fourni que le vert, tout le monde joue bleu. Le plan dit donc combien de
   cartes chaque section reçoit — les cinq couleurs à égalité stricte, les dix
   paires de même —, quelle courbe elle vise et quel archétype chaque paire de
   couleurs porte.

   Rien ici ne connaît la collection ni l'archive : des nombres et des
   prédicats, que `js/cube/cubeGenere.js` remplit.
   ===================================================================== */

const CUBE_TAILLES = [180, 360, 540];
const CUBE_COULEURS = ['W', 'U', 'B', 'R', 'G'];
const CUBE_SECTIONS = [...CUBE_COULEURS, 'multi', 'C', 'terrains'];
const CUBE_PAIRES = ['WU', 'UB', 'BR', 'RG', 'WG', 'WB', 'UR', 'BG', 'WR', 'UG'];

/* La part de chaque coût, terrains mis à part : 0-1, 2, 3, 4, 5, 6 et plus. Un
   draft se joue plus bas qu'une partie de Commander. */
const CUBE_COURBE = [0.16, 0.26, 0.23, 0.17, 0.11, 0.07];
/* La part de créatures et de réponses que chaque section vise. */
const CUBE_CREATURES = {W: 0.58, U: 0.44, B: 0.5, R: 0.5, G: 0.62, multi: 0.55, C: 0.35};
const CUBE_REPONSES = {W: 0.18, U: 0.18, B: 0.24, R: 0.26, G: 0.12, multi: 0.2, C: 0.1};
/* La part d'une couleur que chacune de ses quatre paires réclame. Une même
   carte en sert souvent deux : les parts se recouvrent. */
const CUBE_SOUTIEN = 0.2;

/* Le nombre de cartes de chaque section. Ce qui ne se divise pas par cinq va
   aux incolores, que toutes les couleurs jouent. */
function planCube(taille, genre) {
  /* Un cubelet n'a pas de terrain, et une carte par paire suffit : on y pioche, on n'y drafte rien. */
  if (genre === 'cubelet') return {multi: 10, terrains: 0, C: 15, ...Object.fromEntries(CUBE_COULEURS.map(c => [c, 15]))};
  const multi = 10 * Math.max(1, Math.round(taille / 90));
  const dixieme = Math.round(taille / 10);
  const couleur = Math.floor((taille - multi - 2 * dixieme) / 5);
  const plan = {multi, terrains: dixieme, C: taille - multi - dixieme - 5 * couleur};
  CUBE_COULEURS.forEach(c => { plan[c] = couleur; });
  return plan;
}

/* Les rappels entre parenthèses expliquent un mot-clé : les lire ferait passer
   toute carte à lien de vie pour une carte de plus, et le vol pour ses bloqueurs. */
const cubeTexte = card => String((card && card.text) || '').toLowerCase().replace(/\([^)]*\)/g, ' ');

/* L'archétype de chaque paire : ce qu'on y vise en draftant, et les cartes qui
   le servent. Un seul par paire, tiré de ce que ces couleurs font le mieux. */
const CUBE_ARCHETYPES = {
  WU: {id: 'vol', sert: (c, x) => c.isCreature && /\bflying\b/.test(x)},
  UB: {id: 'cimetiere', sert: (c, x) => /\bgraveyard\b|\bmills?\b|\bsurveil\b|\bflashback\b/.test(x)},
  BR: {id: 'sacrifice', sert: c => c.cats.has('sacrifice')},
  RG: {id: 'puissance', sert: (c, x) => (c.isCreature && c.force >= 4) || /\btrample\b|\bfights?\b|power 4 or greater/.test(x)},
  WG: {id: 'jetons', sert: c => c.cats.has('jetons')},
  WB: {id: 'vie', sert: (c, x) => /\blifelink\b|\bgains? (?:\d+|x|that much) life\b|\bloses? (?:\d+|x|that much) life\b|whenever you gain life/.test(x)},
  UR: {id: 'sorts', sert: (c, x) => c.typesSort.includes('instant') || c.typesSort.includes('sorcery') || /instant (?:or|and) sorcery|noncreature spell|\bprowess\b/.test(x)},
  BG: {id: 'marqueurs', sert: (c, x) => /\+1\/\+1 counter|\bproliferate\b/.test(x)},
  WR: {id: 'agression', sert: (c, x) => (c.isCreature && c.cmc <= 2 && c.force >= 2) || /\bhaste\b|\bequip\b|whenever [^.]*\battacks?\b|first strike|double strike/.test(x)},
  UG: {id: 'rampe', sert: c => !c.isLand && (c.cats.has('ramp') || c.cats.has('pioche'))}
};

/* La paire de deux couleurs, sous le nom qu'elle porte dans `CUBE_PAIRES`. */
function pairePour(a, b) {
  return CUBE_PAIRES.find(p => p.includes(a) && p.includes(b) && a !== b) || null;
}

/* La section où une carte se range : son identité plutôt que son coût, car un
   artefact qui ne sert qu'au rouge n'est pas une carte pour tous. */
function sectionCube(card) {
  if (card.isLand) return 'terrains';
  const id = (card.identity || []).filter(c => CUBE_COULEURS.includes(c));
  return !id.length ? 'C' : id.length === 1 ? id[0] : 'multi';
}

/* Les couleurs qu'un terrain donne. Un terrain qui va en chercher un autre ne
   produit rien lui-même : ce sont les types nommés par son texte qui comptent. */
function couleursTerrainCube(card) {
  const prod = String(manaProduitDe(card) || '').split('').filter(c => CUBE_COULEURS.includes(c));
  if (prod.length) return prod;
  const x = cubeTexte(card);
  if (!/search your library/.test(x)) return [];
  if (/basic land/.test(x)) return [...CUBE_COULEURS];
  return Object.keys(TERRAINS_MANA).filter(k => x.includes(k)).map(k => TERRAINS_MANA[k]);
}

/* Le rang d'un coût dans la courbe. */
const trancheCube = cmc => Math.max(0, Math.min(5, Math.floor(cmc || 0) - 1));
