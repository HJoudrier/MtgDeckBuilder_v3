/* =====================================================================
   js/cartes/cartesFr.js — Les cartes en français : nom, type et texte imprimés

   Les visuels restent anglais : c'est l'édition que l'atelier connaît, et
   celle que Scryfall sert partout. En français, le texte de l'impression
   française vient se poser sur la zone de texte de la carte, en surcouche,
   et les listes montrent le nom français — l'anglais reste en infobulle.

   Les traductions se demandent à Scryfall une carte à la fois (la recherche
   `lang:fr` ne se fait pas par lot), à moins de dix par seconde, pendant la
   tournée des visuels (js/interface/visuelsLocaux.js) : les decks au calme, et toute
   la table au début d'une partie. Elles se gardent en mémoire et dans
   IndexedDB, que `idbVider()` épargne (js/socle/idb.js). Une carte sans
   impression française garde son texte anglais, sans surcouche.

   Ce n'est que de l'affichage : le moteur, les recherches et les clés de
   l'atelier gardent le nom anglais.
   ===================================================================== */

const IDB_TRADUCTIONS = 'traductions-fr';
const TRADUCTIONS_FR = {index: new Map(), rates: new Set(), charge: null, sale: false, enCours: false};

function chargeTraductions() {
  if (!TRADUCTIONS_FR.charge) TRADUCTIONS_FR.charge = idbLire(IDB_TRADUCTIONS).then(d => {
    if (d && d.v === 1) d.e.forEach(([k, v]) => { if (!TRADUCTIONS_FR.index.has(k)) TRADUCTIONS_FR.index.set(k, v); });
    if (d && d.r) d.r.forEach(k => TRADUCTIONS_FR.rates.add(k));
  }).catch(() => {});
  return TRADUCTIONS_FR.charge;
}

/* Écrire au plus une fois toutes les deux secondes : une tournée en range
   des dizaines d'affilée. */
let traductionsEcriture = null;
function sauveTraductions() {
  if (!TRADUCTIONS_FR.sale || traductionsEcriture) return;
  traductionsEcriture = setTimeout(() => {
    traductionsEcriture = null;
    TRADUCTIONS_FR.sale = false;
    idbEcrire(IDB_TRADUCTIONS, {v: 1, e: [...TRADUCTIONS_FR.index], r: [...TRADUCTIONS_FR.rates]}).catch(() => {});
  }, 2000);
}

/* Une impression française, versée face par face. Le nom entier d'une
   carte à deux faces (« A // B ») mène à la première ; chaque face se
   retrouve aussi par son propre nom anglais. */
function noteTraduction(sc, nom) {
  const faces = (sc.card_faces || []).filter(f => f.printed_name);
  const lue = f => ({n: f.printed_name || '', ty: f.printed_type_line || '', tx: f.printed_text || ''});
  if (faces.length) {
    const toutes = faces.map(lue);
    TRADUCTIONS_FR.index.set(cleVisuel(nom), {...toutes[0], n: toutes.map(f => f.n).join(' // '), faces: toutes});
    (sc.card_faces || []).forEach((f, i) => { if (toutes[i]) TRADUCTIONS_FR.index.set(cleVisuel(f.name), toutes[i]); });
  } else if (sc.printed_name) TRADUCTIONS_FR.index.set(cleVisuel(nom), lue(sc));
  else return false;
  TRADUCTIONS_FR.sale = true;
  return true;
}

/* Les noms qu'on ne sait pas encore traduire, un par un. Une carte que
   Scryfall ne connaît pas en français est notée pour qu'on ne la redemande
   pas ; une panne de réseau arrête la tournée sans rien noter. */
async function resousTraductions(noms) {
  await chargeTraductions();
  const reste = [...new Set(noms.filter(Boolean))].filter(n => !TRADUCTIONS_FR.index.has(cleVisuel(n)) && !TRADUCTIONS_FR.rates.has(cleVisuel(n)));
  let n = 0;
  for (const nom of reste) {
    if (langue() !== 'fr') break;
    const recto = String(nom).split(' // ')[0];
    try {
      const r = await fetch('https://api.scryfall.com/cards/search?unique=prints&q=' + encodeURIComponent(`!"${recto}" lang:fr`));
      if (r.status === 404) TRADUCTIONS_FR.rates.add(cleVisuel(nom));
      else if (r.ok) {
        const l = (await r.json()).data || [];
        const sc = l.find(x => x.printed_name || (x.card_faces || []).some(f => f.printed_name));
        if (sc && noteTraduction(sc, nom)) n++;
        else TRADUCTIONS_FR.rates.add(cleVisuel(nom));
      } else break;
    } catch (e) { break; }
    TRADUCTIONS_FR.sale = true;
    await new Promise(ok => setTimeout(ok, 110));
  }
  sauveTraductions();
  return n;
}

/* La tournée : en français seulement, une à la fois, et l'écran repeint
   quand elle a appris quelque chose. */
async function traduitCartes(noms) {
  if (langue() !== 'fr' || TRADUCTIONS_FR.enCours) return;
  TRADUCTIONS_FR.enCours = true;
  try {
    if (await resousTraductions(noms)) repeintTraductions();
  } finally { TRADUCTIONS_FR.enCours = false; }
}

function repeintTraductions() {
  if (typeof renderAll === 'function') renderAll();
  if (typeof renduTable === 'function' && typeof TABLE !== 'undefined' && TABLE.ouverte) { REPEINT.charpente = ''; renduTable(); }
  if (typeof rafraichirFiche === 'function') rafraichirFiche();
}

/* La traduction d'une carte, ou d'une de ses faces (`face` : 0 ou 1). */
function traductionFr(nom, face) {
  if (langue() !== 'fr' || !nom) return null;
  const tr = TRADUCTIONS_FR.index.get(cleVisuel(nom)) || TRADUCTIONS_FR.index.get(cleVisuel(String(nom).split(' // ')[0]));
  if (!tr) return null;
  return face != null && tr.faces && tr.faces[face] ? tr.faces[face] : tr;
}

/* Les noms que le moteur donne lui-même à ce qui n'est pas une carte. */
const NOMS_SPECIAUX = {'Face cachée': 'faceCachee', 'Terrain caché': 'terrainCache', 'Effect': 'effet', 'Emblème': 'embleme'};

/* Le nom à montrer : le français si on le connaît, l'anglais sinon. */
function nomAffiche(nom) {
  if (NOMS_SPECIAUX[nom]) return t('carte.' + NOMS_SPECIAUX[nom]);
  const tr = traductionFr(nom);
  return tr && tr.n ? tr.n : nom;
}

/* L'infobulle d'un nom traduit : le nom anglais, qu'on cherche ailleurs. */
const titreNomAnglais = nom => nomAffiche(nom) !== nom ? ` title="${esc(nom)}"` : '';

function typeAffiche(nom, type) {
  const tr = traductionFr(nom);
  return tr && tr.ty ? tr.ty : type;
}

function texteAffiche(nom, texte, face) {
  const tr = traductionFr(nom, face);
  return tr && tr.tx ? tr.tx.replace(/\n/g, ' // ') : texte;
}

/* La surcouche est-elle posée ? À la table, le réglage de la partie prime
   (`S.table.surcouche`), tant qu'il n'a pas été fait elle suit celui de
   l'atelier. Partout ailleurs, c'est le réglage de l'atelier. */
function surcoucheActive(ctx) {
  if (ctx === 'table' && typeof S.table.surcouche === 'boolean') return S.table.surcouche;
  return S.surcouche !== false;
}

/* Poser ou retirer la surcouche, là où l'on se trouve : la partie en cours
   à la table, l'atelier ailleurs. Le geste vient d'un bouton à côté de la
   carte, de la fenêtre des paramètres ou du menu de la table. */
function basculeSurcouche(ctx, valeur) {
  const v = typeof valeur === 'boolean' ? valeur : !surcoucheActive(ctx);
  if (ctx === 'table') S.table.surcouche = v; else S.surcouche = v;
  scheduleSave();
  if (ctx === 'table') {
    if (typeof renduTable === 'function' && TABLE.ouverte) { REPEINT.charpente = ''; renduTable(); }
  } else {
    if (typeof renderAll === 'function') renderAll();
    if (typeof rafraichirFiche === 'function') rafraichirFiche();
    if (typeof majApercu === 'function') majApercu();
    if (typeof majFenetreParametres === 'function') majFenetreParametres();
  }
}

/* La surcouche posée sur la zone de texte du visuel. Elle ne se montre
   que si le réglage la veut, et si la carte est assez grande pour qu'on la
   lise (css/table.css, par la largeur de son conteneur) : rien sur les
   vignettes. */
function surcoucheFr(nom, face, ctx) {
  const tr = surcoucheActive(ctx) ? traductionFr(nom, face) : null;
  if (!tr || !tr.tx) return '';
  return `<span class="tc-oracle-fr" lang="fr">${texteOracleHTML(tr.tx.replace(/\n/g, ' // '))}</span>`;
}

/* Le petit bouton à côté de la carte : traduite ou originale. Il n'existe
   que pour une carte qui a une traduction — sans elle, il n'y a rien à
   basculer. `aria-pressed` dit si la surcouche est posée. */
function boutonSurcouche(nom, face, ctx) {
  const tr = traductionFr(nom, face);
  if (!tr || !tr.tx) return '';
  const on = surcoucheActive(ctx);
  return `<button type="button" class="btn sm bascule-surcouche" data-act="surcoucheBascule" data-ctx="${ctx || 'atelier'}"
    aria-pressed="${on}" title="${esc(t(on ? 'surcouche.montrerOriginale' : 'surcouche.montrerTraduite'))}">${t(on ? 'surcouche.etiqTraduite' : 'surcouche.etiqOriginale')}</button>`;
}

/* Les visuels qu'on va chercher, on les traduit aussi : la tournée des
   decks et celle d'une partie passent toutes deux par là. */
prechargeVisuels = (g => async function (noms) {
  const r = await g.apply(this, arguments);
  traduitCartes(noms || []).catch(() => {});
  return r;
})(prechargeVisuels);

/* Passer au français lance la tournée sans attendre la prochaine sauvegarde. */
changeLangue = (g => function (l) {
  const r = g.apply(this, arguments);
  if (l === 'fr' && typeof nomsDesDecks === 'function') traduitCartes(nomsDesDecks()).catch(() => {});
  return r;
})(changeLangue);
