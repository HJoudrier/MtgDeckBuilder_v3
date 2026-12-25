/* =====================================================================
   js/cube/cubelet.js — Le cubelet : un cube qui se joue sans draft

   Imaginé chez LoadingReadyRun : cent cartes, une de chaque, aucun terrain, et
   tout le monde pioche dans le même paquet. Il se range parmi les cubes — il se
   compose, se verrouille et s'exporte comme eux —, mais on ne le drafte pas : on
   s'assoit et l'on joue (js/jeu/jeuCommun.js).

   Il tient dans une boîte à deck, et c'est son intérêt. Une carte qui réclame
   des jetons ou des marqueurs oblige à emporter autre chose : on les écarte, sauf
   si l'on demande le contraire.
   ===================================================================== */

const CUBELET_TAILLE = 100;
const CUBELET_VIES = [20, 10];
const CUBELET_JOUEURS = 4;

const estCubelet = c => !!c && c.genre === 'cubelet';

/* Ce qui ne sert à rien quand le paquet n'a pas un terrain et qu'il est à tous : chercher un terrain, punir les
   terrains non-base — ils le sont tous —, et refaire la partie. */
const CUBELET_HORS_TEXTE = /search (?:your|their|his or her) library for [^.]*\b(?:lands?|plains|islands?|swamps?|mountains?|forests?)\b|\bland cards?\b|\bnonbasic lands?\b|\bsubgame\b|restart the game/i;
/* Les rappels entre parenthèses comptent ici : c'est là qu'un mot-clé avoue son jeton ou son marqueur. */
const CUBELET_MATERIEL = /\btokens?\b|\bcounters\b|[+-]\d\/[+-]\d counter|\bcounter (?:on|from|onto)\b|\{E\}|\bproliferate\b|\bget (?:an|two|x) emblem\b/i;

/* Une carte admise dans un cubelet. `sobre` : sans rien d'autre à poser sur la table, au verso non plus — une
   carte qui se retourne en planeswalker réclame ses marqueurs. */
function cubeletAdmet(type, texte, sobre) {
  const tf = String(type || '').split(' // ')[0], x = String(texte || '');
  return cubeAdmet(type, texte) && !/\bland\b/i.test(tf) && !CUBELET_HORS_TEXTE.test(x)
    && !(sobre && (/\bplaneswalker\b|\bsaga\b|\bbattle\b|\bclass\b/i.test(type) || CUBELET_MATERIEL.test(x)));
}

/* Ce qu'un cube admet, selon son genre. */
const admissionCube = o => estCubelet(o) ? (type, texte) => cubeletAdmet(type, texte, o.sobre !== false) : cubeAdmet;

/* —— Sa page ———————————————————————————————————————————————————— */

/* Le bouton qui remplace le draft et son test. */
const jouerCubeletHTML = (cle, n, classe = 'btn sm') => `<button type="button" class="${classe}" data-act="cubeletJoue" data-cube="${esc(cle)}"${n < CUBELET_TAILLE / 2 ? ' disabled' : ''}>${t('cubelet.jouer')}</button>`;

/* Les règles, dites sur la page : elles ne sont écrites dans aucun livret. */
function reglesCubeletHTML() {
  return `<h4>${t('cubelet.regles')}</h4><ul class="cubelet-regles">${['paquet', 'debut', 'terrain', 'zones', 'fin'].map(k => `<li>${t('cubelet.regle.' + k)}</li>`).join('')}</ul>`;
}

/* —— À la table —————————————————————————————————————————————————— */

/* Le cubelet installé dans le salon, ou `null` : la table joue alors des decks. */
function cubeletDuSalon() {
  const c = S.cubes[S.table.cubelet];
  return estCubelet(c) && c.cartes.length ? c : null;
}

/* Combien de sièges la table offre en plus du sien. */
const siegesEnPlusMax = () => cubeletDuSalon() ? CUBELET_JOUEURS - 1 : 5;

const vieCubelet = () => CUBELET_VIES.includes(+S.table.cubeletVie) ? +S.table.cubeletVie : CUBELET_VIES[0];

/* Installer un cubelet à la table. Les sièges de la dernière partie restent, à concurrence de quatre joueurs. */
function joueCubelet(cle) {
  if (!estCubelet(S.cubes[cle])) return;
  S.table.cubelet = cle;
  S.table.sieges.splice(CUBELET_JOUEURS - 1).forEach(s => { if (s.mode === 'distant') oublieDistant(s.cle); });
  scheduleSave();
  activerOnglet('jouer');
  renderP();
}

/* Rendre la table aux decks. */
function quitteCubelet() {
  S.table.cubelet = '';
  scheduleSave();
  renderP();
}

const listeCubelet = c => c.cartes.map(n => [n, 1]);

/* Le siège qui apporte le paquet commun, et ce que le moteur en comprend. */
const siegeCubelet = c => siegeDepuisListe(c.nom, 'perso', listeCubelet(c), []);

/* Les fiches du paquet, qu'une partie rangée garde pour se rejouer sans le cube. */
const fichesCubelet = c => fichesDeListe(c.nom, 'perso', listeCubelet(c), []);

/* Un siège automatique n'apporte rien. */
const fichesSansCarte = () => ({nom: '', format: 'perso', cartes: [], commandants: [], reserve: [], comportements: {}, manquantes: []});

/* La place du deck, au salon : le cubelet, les points de vie, et la sortie. */
function salonCubeletHTML(c) {
  return `<div class="cubelet-salon"><div><b>${esc(c.nom)}</b><div class="small muted">${t('cubelet.salonAide', {n: c.cartes.length})}</div></div>
    <label class="sim-champ">${t('cubelet.vie')} <select data-tsalon="vieCubelet">${optionsHTML(CUBELET_VIES.map(n => [String(n), t('cubelet.vie.' + n)]), String(vieCubelet()))}</select></label>
    <button type="button" class="btn sm" data-act="cubeletQuitte">${t('cubelet.quitter')}</button></div>`;
}
