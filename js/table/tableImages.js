/* =====================================================================
   js/table/tableImages.js — Le visuel d'une carte, à la table

   Une table montre des dizaines de cartes à la fois, et celles d'un
   adversaire ne sont souvent nulle part dans l'atelier. On cherche le
   visuel dans l'ordre : l'image gardée sur l'appareil (js/interface/visuelsLocaux.js),
   l'adresse que l'index des faces connaît (js/interface/visuels.js) — qui sait le
   verso d'une carte double face et les jetons —, puis on la demande, par
   lots, pour la prochaine peinture. Une carte sans visuel garde son cadre
   de texte : la table se lit sans réseau.
   ===================================================================== */

const IMAGES_ATTENTE = [];
const IMAGES_DEMANDEES = new Set();
let imagesMinuterie = null;

/* L'adresse du visuel d'une carte : `normal` pour la carte entière,
   `art_crop` pour l'illustration seule. `null` tant qu'on ne la connaît
   pas : la demande part, et la table se repeindra à la réponse. */
function imageCarte(nom, version = 'normal') {
  if (!nom) return null;
  const v = version === 'art_crop' ? 'a' : 'n';
  const loc = visuelLocal(nom, v);
  if (loc) return loc;
  const cle = cleVisuel(nom);
  if (!VISUELS.index.has(cle)) facesLocales(nom);
  const e = VISUELS.index.get(cle);
  if (!e || !e.n) { if (!VISUELS.rates.has(cle)) demandeImage(nom); return null; }
  const u = version === 'normal' ? e.n : version === 'art_crop' ? artDe(e.n) : e.n.replace(/\/(small|normal|large)\//, '/' + version + '/');
  return u.replace(/'/g, '%27');
}

function demandeImage(nom) {
  const cle = cleVisuel(nom);
  if (IMAGES_DEMANDEES.has(cle)) return;
  IMAGES_DEMANDEES.add(cle);
  IMAGES_ATTENTE.push(nom);
  if (!imagesMinuterie) imagesMinuterie = setTimeout(chercheImagesTable, 150);
}

/* Les noms en attente, d'un seul coup : l'index les range face par face,
   et ce qui est trouvé se télécharge pour la prochaine fois. */
async function chercheImagesTable() {
  const noms = IMAGES_ATTENTE.splice(0);
  try { await prechargeVisuels(noms, [], true); } catch (e) { /* hors ligne : les cadres de texte restent */ }
  imagesMinuterie = IMAGES_ATTENTE.length ? setTimeout(chercheImagesTable, 150) : null;
  if (typeof renduTable === 'function') renduTable();
  /* Les illustrations des decks attendent la même image : elles se posent là où elles sont. */
  if (typeof majIllustrations === 'function') majIllustrations();
}
