/* =====================================================================
   js/jeu/jeuCommun.js — Un seul paquet pour toute la table : le cubelet

   Au cubelet, chacun pioche dans la même bibliothèque et voit ses cartes finir
   dans le même cimetière. Les joueurs tiennent donc le même tableau, et non des
   copies : ce que l'un y prend, l'autre ne l'y trouve plus, sans une ligne de
   code dans les centaines d'effets qui lisent ces zones.

   Reste la question du propriétaire, que tout effet pose (« your graveyard »,
   « its owner's hand »). Une carte d'une zone commune est à qui agit : le moteur
   la lui donne au moment où il agit (`tientCommun()`). Une fois piochée, elle
   est à qui l'a prise, et un effet qui la renvoie la lui rend. C'est aussi
   pourquoi l'exil reste rangé par joueur : une créature exilée « until ~ leaves
   the battlefield » doit savoir chez qui revenir.

   Il n'y a pas de terrain dans le paquet : une fois par tour, n'importe quelle
   carte de la main se joue face cachée comme un terrain de toutes les couleurs.
   ===================================================================== */

const ZONES_COMMUNES = ['bibliotheque', 'cimetiere'];

/* Cette zone est-elle la même pour tous ? */
const zoneCommune = (P, z) => !!P && !!P.commun && ZONES_COMMUNES.includes(z);

/* Une carte qui n'est à personne en particulier : « a card in your graveyard »
   et « in an opponent's graveyard » la désignent aussi bien l'un que l'autre. */
const estCommune = (P, o) => !!P && !!P.commun && !o.lki && ZONES_COMMUNES.includes(o.zone);

/* Les joueurs chez qui lire une zone quand on les parcourt tous : un seul
   quand elle est commune, sinon chaque carte y compterait autant de fois qu'il
   y a de joueurs. */
function porteurs(P, z) { return zoneCommune(P, z) ? [P.joueurs[P.tenant || 0]] : P.joueurs; }

/* Les cartes communes passent à qui agit : il pioche, lance ou ressort les siennes. */
function tientCommun(P, j) {
  if (!P.commun || j == null) return;
  P.tenant = j;
  for (const z of ZONES_COMMUNES) for (const id of P.joueurs[j][z]) {
    const o = P.objets.get(id);
    if (o) { o.prop = j; o.ctrl = j; }
  }
}

/* À qui est une carte qui change de zone : à qui agit quand elle sort d'une
   zone commune, au même que devant sinon. */
function proprietaireApres(P, o, depuis) {
  if (!zoneCommune(P, depuis) || P.tenant == null) return o.prop;
  P.cartes[o.cid].prop = P.tenant;
  return P.tenant;
}

/* Le terrain qu'est n'importe quelle carte posée face cachée : non de base, les
   cinq types, un mana au choix. */
let TERRAIN_CACHE = null;
function defTerrainCache() {
  if (!TERRAIN_CACHE) TERRAIN_CACHE = definitionDe({nom: 'Terrain caché', cout: '', type: 'Land — Plains Island Swamp Mountain Forest',
    texte: '{T}: Add one mana of any color.', force: null, endurance: null, couleurs: []});
  return TERRAIN_CACHE;
}

/* Les cartes de la main que `j` peut poser en terrain. */
function terrainsCaches(P, j) {
  return P.commun ? P.joueurs[j].main.map(id => ({k: 'terrain', id, variante: 'cache'})) : [];
}

/* Les sièges d'une partie à paquet commun : le premier apporte les cartes, les
   autres viennent les mains vides, et tous partent des mêmes points de vie. */
function siegesCommuns(sieges, commun) {
  return commun ? sieges.map((s, i) => ({...s, format: 'perso', vie: commun.vie, seuilCmd: 0, commandants: [], reserve: [], cartes: i ? [] : s.cartes})) : sieges;
}
