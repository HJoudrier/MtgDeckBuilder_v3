/* =====================================================================
   js/socle/formats.js — Les formats de jeu, et ce que chacun impose

   Un format est une ligne de `FORMATS`. Tout le reste de l'atelier lit ses
   champs par `fmt()` et ne nomme un format que là où une règle n'appartient qu'à
   lui : en ajouter un, c'est ajouter une ligne, son nom dans les deux
   dictionnaires, et rien d'autre.

   Les listes de cartes bannies ou restreintes ne sont pas recopiées ici, où
   elles vieilliraient en silence : Scryfall les publie carte par carte, et
   l'archive les garde (`codeLegalite()`).
   ===================================================================== */

/* `exact` : la taille est un compte juste, et non un minimum.
   `reserve` : ce que la réserve peut porter ; absent, elle n'est qu'une liste d'attente.
   `chef` : qui peut commander (`peutCommander()`, js/cartes/cartes.js).
   `degatsCmd` : les blessures d'un même commandant qui font perdre ; zéro, la règle n'existe pas.
   `paliers` : les paliers et les « Game Changers » de Wizards, qui ne valent que pour le Commander.
   `legal` : la lettre du format dans `codeLegalite()` ; `scry` : son nom chez Scryfall. Limité et
   Personnalisé n'imposent aucune légalité : les deux y sont vides. */
const FORMATS = {
  edh: {famille:'commander', size:100, exact:true, commander:true, chef:'legende', maxCopies:1, lands:36, vie:40, degatsCmd:21, paliers:true, legal:'c', scry:'commander'},
  duel: {famille:'commander', size:100, exact:true, commander:true, chef:'legende', maxCopies:1, lands:36, vie:20, degatsCmd:0, legal:'d', scry:'duel'},
  pdh: {famille:'commander', size:100, exact:true, commander:true, chef:'peuCommune', maxCopies:1, lands:36, vie:30, degatsCmd:16, legal:'q', scry:'paupercommander'},
  predh: {famille:'commander', size:100, exact:true, commander:true, chef:'legende', maxCopies:1, lands:36, vie:40, degatsCmd:21, legal:'e', scry:'predh'},
  brawl: {famille:'commander', size:100, exact:true, commander:true, chef:'brawl', maxCopies:1, lands:36, vie:25, degatsCmd:0, legal:'b', scry:'brawl'},
  standardbrawl: {famille:'commander', size:60, exact:true, commander:true, chef:'brawl', maxCopies:1, lands:24, vie:25, degatsCmd:0, legal:'t', scry:'standardbrawl'},
  standard: {famille:'construit', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'s', scry:'standard'},
  pioneer: {famille:'construit', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'p', scry:'pioneer'},
  modern: {famille:'construit', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'m', scry:'modern'},
  legacy: {famille:'construit', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'l', scry:'legacy'},
  vintage: {famille:'construit', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'v', scry:'vintage'},
  pauper: {famille:'construit', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'u', scry:'pauper'},
  premodern: {famille:'construit', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'r', scry:'premodern'},
  historic: {famille:'arena', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'h', scry:'historic'},
  timeless: {famille:'arena', size:60, commander:false, maxCopies:4, lands:24, reserve:15, vie:20, legal:'x', scry:'timeless'},
  limite: {famille:'libre', size:40, commander:false, maxCopies:99, lands:17, vie:20, legal:'', scry:''},
  perso: {famille:'libre', size:100, exact:true, commander:false, maxCopies:1, lands:36, vie:20, degatsCmd:21, legal:'', scry:''}
};
Object.keys(FORMATS).forEach(k => Object.defineProperty(FORMATS[k], 'label', {get: () => t('formats.' + k), enumerable: true}));

const FAMILLES_FORMATS = ['commander', 'construit', 'arena', 'libre'];

/* Le format en vigueur : celui du deck ouvert, ou les réglages du format personnalisé. */
function fmt() {
  if (S.format !== 'perso') return FORMATS[S.format];
  return {...FORMATS.perso, size: S.custom.deckSize, maxCopies: S.custom.maxCopies, commander: S.custom.commander,
    chef: 'legende', paliers: S.custom.commander, lands: Math.round(S.custom.deckSize * 0.36)};
}

/* Les options d'un choix de format, par famille ; `cles` en restreint la liste. */
function optionsFormats(valeur, cles = Object.keys(FORMATS)) {
  return FAMILLES_FORMATS.map(fam => {
    const l = cles.filter(k => FORMATS[k].famille === fam);
    return l.length ? `<optgroup label="${esc(t('famille.' + fam))}">${l.map(k =>
      `<option value="${k}"${valeur === k ? ' selected' : ''}>${esc(FORMATS[k].label)}</option>`).join('')}</optgroup>` : '';
  }).join('');
}

/* Ce qu'un format impose, en une ligne. */
function resumeFormat(f = fmt()) {
  return [t(f.exact ? 'commun.nCartes' : 'format.auMoins', {n: f.size}),
    t('format.max', {n: f.maxCopies >= 99 ? t('format.illimite') : f.maxCopies}),
    f.reserve ? t('format.reserve', {n: f.reserve}) : '',
    f.commander ? t('format.chef.' + f.chef) : t('format.sansCmd'),
    t('format.vie', {n: f.vie})].filter(Boolean).join(' · ');
}

/* La légalité que Scryfall publie, réduite aux formats de l'atelier : trois
   suites de lettres — légale, restreinte à un exemplaire, bannie — séparées par
   des barres. `undefined` dit « nous l'ignorons », ce qui n'est pas « légale
   nulle part » et ne doit jamais faire écarter une carte. */
function codeLegalite(legalities) {
  if (!legalities || typeof legalities !== 'object') return undefined;
  const parts = {legal: '', restricted: '', banned: ''};
  Object.values(FORMATS).forEach(f => { if (f.scry && legalities[f.scry] in parts) parts[legalities[f.scry]] += f.legal; });
  return `${parts.legal}|${parts.restricted}|${parts.banned}`;
}

/* Un code d'avant les barres ne parle que du Commander et du Standard. */
const codeLegalAncien = code => !String(code).includes('|');

/* Ce qu'un code dit d'un format : 'legale', 'restreinte', 'bannie', 'non', ou
   `null` quand il n'en dit rien — un code d'hier devant un format d'aujourd'hui. */
function statutLegal(code, cle) {
  if (!cle) return 'legale';
  if (typeof code !== 'string') return null;
  if (codeLegalAncien(code)) return cle !== 'c' && cle !== 's' ? null : code.includes(cle) ? 'legale' : 'non';
  const [legales, restreintes, bannies] = code.split('|');
  return legales.includes(cle) ? 'legale' : restreintes.includes(cle) ? 'restreinte' : bannies.includes(cle) ? 'bannie' : 'non';
}

/* Jouable d'après ce qu'on en sait : l'ignorance n'écarte pas. */
const statutJouable = s => s !== 'non' && s !== 'bannie';

/* L'archive de cet appareil date d'avant ces formats : elle ne sait juger que le Commander et le Standard. */
function archiveSansFormats() {
  return CAT.etat === 'ok' && CAT.cartes.length > 0 && codeLegalAncien(CAT.cartes[0][CH.LEGAL] || '');
}

/* Les cartes qui se dispensent de la limite d'exemplaires le disent elles-mêmes, comme les Nains et les Nazgûl. */
const EXEMPLAIRES_LETTRES = {one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10};

/* Combien d'exemplaires d'une carte le format admet : tous pour un terrain de
   base, un pour une carte restreinte, et ce que la carte dit quand elle le dit. */
function maxExemplaires(card, f = fmt()) {
  if (/^Basic (?:Snow )?Land/i.test(card.type || '')) return Infinity;
  if (statutLegal(card.legal, f.legal) === 'restreinte') return 1;
  const m = /a deck can have (?:any number of|up to (\w+)) cards named/i.exec(card.text || '');
  if (m) return m[1] ? Math.max(f.maxCopies, EXEMPLAIRES_LETTRES[m[1].toLowerCase()] || +m[1] || 0) : Infinity;
  return f.maxCopies;
}
