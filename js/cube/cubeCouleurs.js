/* =====================================================================
   js/cube/cubeCouleurs.js — Les couleurs qu'un cube emploie

   Un cube n'a pas toujours cinq couleurs : à deux joueurs, trois se draftent
   mieux ; un cube d'une seule couleur est un genre à lui seul. Les couleurs se
   gardent collées (« WUB »), dans l'ordre du jeu, et jamais vides : un cube
   d'incolores seuls n'offrirait rien à choisir.

   Un cubelet, lui, peut se passer de les équilibrer (`compositionLibre()`) :
   toute carte y devient un terrain de n'importe quelle couleur, si bien qu'aucune
   n'est plus dure à jouer qu'une autre.
   ===================================================================== */

const CUBE_CINQ = CUBE_COULEURS.join('');

/* Les couleurs d'un réglage, remises en ordre ; les cinq s'il n'en dit rien. */
function couleursCube(o) {
  const l = CUBE_COULEURS.filter(c => String((o && o.couleurs) || '').includes(c));
  return l.length ? l : CUBE_COULEURS.slice();
}

/* Les paires que ces couleurs forment. */
const pairesCube = couleurs => CUBE_PAIRES.filter(p => p.split('').every(c => couleurs.includes(c)));

/* Un cubelet dont on prend les meilleures cartes, sans compter les couleurs. */
const compositionLibre = o => estCubelet(o) && !o.equilibre;

/* Des couleurs, tiennent-elles dans celles du cube ? Un terrain qui les donne toutes sert partout ; un autre doit s'y tenir, et marier au moins deux couleurs. */
function dansCouleurs(liste, couleurs, terrain) {
  if (terrain && (couleurs.length < 2 || liste.length === 5)) return couleurs.length > 1;
  return liste.every(c => couleurs.includes(c));
}

/* Une carte, tient-elle dans les couleurs du cube ? */
function carteDansCouleurs(card, couleurs) {
  if (couleurs.length === 5) return true;
  return dansCouleurs(card.isLand ? couleursTerrainCube(card) : (card.identity || []).filter(c => CUBE_COULEURS.includes(c)), couleurs, card.isLand);
}

/* —— La fenêtre et la page ———————————————————————————————————————— */

/* Les cinq cases de la fenêtre. La dernière cochée ne se décoche pas. */
function choixCouleursHTML(o) {
  const l = couleursCube(o);
  return `<fieldset class="field cube-couleurs"><legend class="lab">${t('cube.fen.couleurs')}</legend>
      <div>${CUBE_COULEURS.map(c => `<label><input type="checkbox" id="cub_coul_${c}" data-cub="couleurs" value="${c}"${l.includes(c) ? ' checked' : ''}${l.length === 1 && l.includes(c) ? ' disabled' : ''}> ${symIcon(c)} ${esc(t('couleurs.' + c))}</label>`).join('')}</div>
      <div class="small muted">${t('cube.fen.couleursAide')}</div></fieldset>`;
}

/* Cocher ou décocher une couleur. */
function basculeCouleurCube(o, c, mise) {
  const l = couleursCube(o).filter(x => x !== c || mise);
  o.couleurs = CUBE_COULEURS.filter(x => l.includes(x) || (mise && x === c)).join('') || o.couleurs;
}

/* Les couleurs d'un cube, dites sur sa page quand il ne les a pas toutes. */
function pilluleCouleursCube(c) {
  const l = couleursCube(c);
  return l.length === 5 ? '' : `<span class="pill" title="${esc(l.map(x => t('couleurs.' + x)).join(', '))}"><span class="trouve-mana" aria-hidden="true">${l.map(x => symIcon(x)).join('')}</span><span class="sr-seul">${esc(l.map(x => t('couleurs.' + x)).join(', '))}</span></span>`;
}
