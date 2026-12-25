/* =====================================================================
   js/collection/genVivier.js — Le vivier du générateur de deck

   Les cartes que la collection met à la disposition d'un deck : légales dans
   le format voulu, dans l'identité de couleur du deck, sans jeton ni terrain
   de base. Rien ici n'écrit dans l'état — c'est ce qui permet à la fenêtre du
   générateur de classer les commandants possibles avant qu'on ait appliqué
   quoi que ce soit.

   La légalité se lit sur le format *voulu*, non sur celui du deck ouvert :
   `carteLegale()` (js/decks/retenue.js) regarde le second, et le générateur monte
   souvent un deck d'un autre format que celui qu'on quitte. Comme là-bas, une
   carte dont on ignore la légalité n'est jamais écartée.
   ===================================================================== */

const GEN_COULEURS = ['W', 'U', 'B', 'R', 'G'];

/* Les formats que le générateur sait monter : ceux dont la taille et les
   exemplaires sont fixés. Le format personnalisé dépend de réglages qu'une
   fenêtre de génération n'a pas à deviner. */
const GEN_FORMATS = Object.keys(FORMATS).filter(k => k !== 'perso');

function genLegale(card, f) {
  return statutJouable(statutLegal(card.legal, f.legal));
}

/* Les couleurs d'une carte en masque de bits : « dans l'identité du deck »
   devient un test sur des entiers, sans reparcourir des tableaux de lettres. */
function genMasque(couleurs) {
  return (couleurs || []).reduce((m, c) => {
    const i = GEN_COULEURS.indexOf(c);
    return i < 0 ? m : m | (1 << i);
  }, 0);
}

/* Les cartes jouables de la collection, avec ce qu'il faut pour les juger vite :
   exemplaires, masque d'identité, appartenance à l'archétype visé. */
function genCartes(f, archetype) {
  const out = [];
  collectionCards().forEach(({card, qty}) => {
    if (card.isToken || qty <= 0 || estTerrainDeBase(card) || !genLegale(card, f)) return;
    out.push({card, qty, masque: genMasque(card.identity),
      arch: !!archetype && archetypesCarte(card).includes(archetype)});
  });
  return out;
}

/* Les cartes de `cartes` qui tiennent dans l'identité `masque`. */
function genDansIdentite(cartes, masque) {
  return cartes.filter(e => (e.masque & ~masque) === 0);
}

/* Ce qu'un commandant ouvre : le nombre de cartes de la collection qu'il peut
   jouer, celles de l'archétype visé comptant triple, et un bonus s'il en est
   lui-même. */
function genScoreCommandant(cmd, cartes, archetype) {
  const masque = genMasque(cmd.identity);
  let score = 0, jouables = 0;
  cartes.forEach(e => {
    if (e.card === cmd || (e.masque & ~masque) !== 0) return;
    jouables++;
    score += e.arch ? 3 : 1;
  });
  if (archetype && archetypesCarte(cmd).includes(archetype)) score += 10;
  return {score, jouables};
}

/* Les commandants que la collection offre, du plus prometteur au moins. */
function genCommandants(f, archetype, max) {
  const cartes = genCartes(f, archetype);
  /* Le commandant d'un Pauper Commander n'est pas de ses communes : on le
     cherche dans toute la collection. Ailleurs, une carte restreinte est
     justement celle qui n'a pas le droit de commander. */
  const chefs = f.chef === 'peuCommune'
    ? collectionCards().filter(e => e.qty > 0 && e.card.rarete && statutLegal(e.card.legal, f.legal) !== 'bannie').map(e => ({card: e.card}))
    : cartes.filter(e => statutLegal(e.card.legal, f.legal) !== 'restreinte');
  return chefs.filter(e => peutCommander(e.card, f))
    .map(e => ({card: e.card, ...genScoreCommandant(e.card, cartes, archetype)}))
    .sort((a, b) => b.score - a.score || a.card.name.localeCompare(b.card.name))
    .slice(0, max || 8);
}

/* Hors Commander, il n'y a pas de commandant pour dicter les couleurs : on
   prend la paire — ou la couleur seule — qui rend le plus de cartes jouables,
   celles de l'archétype visé comptant triple. */
function genCouleurs(cartes) {
  let meilleur = {masque: 0, score: -1};
  for (let m = 1; m < 32; m++) {
    const bits = GEN_COULEURS.filter((_, i) => m & (1 << i)).length;
    if (bits > 2) continue;
    const score = genDansIdentite(cartes, m).reduce((s, e) => s + (e.arch ? 3 : 1), 0);
    /* À score égal, la paire : une couleur seule ne l'emporte que si elle suffit. */
    if (score > meilleur.score || (score === meilleur.score && bits > GEN_COULEURS.filter((_, i) => meilleur.masque & (1 << i)).length))
      meilleur = {masque: m, score};
  }
  return meilleur.masque;
}

function genLettres(masque) {
  return GEN_COULEURS.filter((_, i) => masque & (1 << i));
}
