/* =====================================================================
   js/socle/langue.js — L'atelier en français ou en anglais

   Aucun texte visible n'est écrit dans le code : il est rangé dans un
   dictionnaire par langue — `VERSION_FR` et `VERSION_EN`, remplis par les
   fichiers de js/versions/fr et js/versions/en, découpés par zone — et le
   code le demande par sa clé : `t('onglets.decks')`. Les deux langues sont
   chargées ensemble : on en change sans recharger la page.

   Une entrée est une phrase, où `{n}` ou `{nom}` reçoivent les paramètres ;
   ou un pluriel `{un, plusieurs}`, choisi par `p.n` selon la règle de la
   langue (le français met zéro au singulier, l'anglais au pluriel) ; ou une
   fonction des paramètres, pour ce qu'une phrase ne sait pas dire.

   Le moteur n'écrit pas de phrase : il range des messages codés `{cle, p}`
   (le journal, les libellés, les questions), que `t()` traduit à
   l'affichage — chaque joueur d'une table lit sa propre langue. Un texte
   d'hier, rangé en clair, passe tel quel.

   La langue vit dans `S.langue`. Tant que rien n'est choisi, elle suit le
   navigateur ; une sauvegarde d'avant ce réglage reste en français
   (js/socle/stockage.js).
   ===================================================================== */

const VERSION_FR = {}, VERSION_EN = {};
const VERSIONS = {fr: VERSION_FR, en: VERSION_EN};
const LANGUES = {fr: 'Français', en: 'English'};

/* La langue de l'affichage : le choix, sinon celle du navigateur. */
function langue() {
  const l = typeof S !== 'undefined' && S ? S.langue : null;
  if (VERSIONS[l]) return l;
  const nav = typeof navigator !== 'undefined' ? String(navigator.language || '') : '';
  return /^fr\b/i.test(nav) ? 'fr' : 'en';
}

/* Le pluriel d'une langue : en français, zéro et un sont au singulier. */
const pluriel = (l, n) => l === 'fr' ? Math.abs(n) >= 2 : Math.abs(n) !== 1;

/* Le texte d'une clé, ou d'un message codé `{cle, p}`. Une clé que
   l'anglais ne connaît pas encore se dit en français ; une clé que personne
   ne connaît se montre telle quelle, pour qu'on la voie. Une chaîne qui
   n'est pas une clé (un journal d'hier) passe sans changer. */
function t(cle, p) {
  if (cle && typeof cle === 'object') return t(cle.cle, cle.p);
  if (cle == null) return '';
  const l = langue();
  let v = VERSIONS[l][cle];
  if (v == null) v = VERSION_FR[cle];
  if (v == null) return String(cle);
  if (typeof v === 'function') return String(v(p || {}, l));
  if (typeof v === 'object') v = pluriel(l, p && p.n != null ? +p.n : 1) ? v.plusieurs : v.un;
  return remplit(String(v), p);
}

/* Les paramètres d'une phrase : un message codé s'y traduit à son tour. */
function remplit(s, p) {
  if (!p) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => {
    const x = p[k];
    if (x == null) return m;
    if (typeof x === 'object' && x.cle) return t(x);
    return typeof x === 'number' ? formatNombre(x) : String(x);
  });
}

/* Des paires [clé, libellé] — les listes des sélecteurs — dont le libellé
   se lit dans la langue de l'affichage à chaque lecture. */
const pairesTraduites = (cles, prefixe) => cles.map(k => {
  const p = [k];
  Object.defineProperty(p, 1, {get: () => t(prefixe + k), enumerable: true});
  return p;
});

/* Une table dont chaque clé se lit dans la langue de l'affichage. */
const tableTraduite = (cles, prefixe) => {
  const o = {};
  cles.forEach(k => Object.defineProperty(o, k, {get: () => t(prefixe + k), enumerable: true}));
  return o;
};

/* Un message codé, pour le moteur : traduit plus tard, chez chacun. */
const msg = (cle, p) => p ? {cle, p} : {cle};

/* La clé d'un message codé, ou le texte tel quel : ce que le moteur compare
   pour savoir de quoi il s'agit, sans dépendre de la langue. */
const cleDe = x => x && typeof x === 'object' ? x.cle : x;

const estMessage = x => !!x && typeof x === 'object' && typeof x.cle === 'string'
  && Object.keys(x).every(k => k === 'cle' || k === 'p');

/* Une vue ou une question venue du moteur porte des messages codés : chacun
   devient un champ qui se lit dans la langue de l'affichage, à chaque
   lecture — changer de langue retraduit la table sans attendre le coup
   suivant. On ne descend jamais dans une définition de carte (`def`), qui
   appartient au moteur et que la vue ne fait que montrer du doigt. */
function lisMessages(x) {
  if (!x || typeof x !== 'object') return x;
  for (const k of Object.keys(x)) {
    if (k === 'def') continue;
    const v = x[k];
    if (estMessage(v)) Object.defineProperty(x, k, {get: () => t(v), enumerable: true, configurable: true});
    else if (v && typeof v === 'object') lisMessages(v);
  }
  return x;
}

/* Les nombres, les dates et l'ordre alphabétique suivent la langue. */
const localeAffichage = () => langue() === 'fr' ? 'fr-FR' : 'en-GB';
const formatNombre = (n, o) => Number(n).toLocaleString(localeAffichage(), o);
const formatDate = (d, o) => new Date(d).toLocaleDateString(localeAffichage(), o);
const formatHeure = (d, o) => new Date(d).toLocaleString(localeAffichage(), o);

/* Le texte fixe de la page : `data-t` pour le contenu, `data-t-title`,
   `data-t-aria` et `data-t-placeholder` pour les attributs. */
function appliqueLangueStatique() {
  document.documentElement.lang = langue();
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-t-title]').forEach(el => { el.title = t(el.dataset.tTitle); });
  document.querySelectorAll('[data-t-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.tAria)); });
  document.querySelectorAll('[data-t-placeholder]').forEach(el => { el.placeholder = t(el.dataset.tPlaceholder); });
  document.title = t('app.titre');
}

/* Changer de langue : la page fixe, l'atelier, la fenêtre ouverte et la
   table se repeignent dans la nouvelle. */
function changeLangue(l) {
  if (!VERSIONS[l] || S.langue === l) return;
  S.langue = l;
  scheduleSave();
  appliqueLangueStatique();
  if (typeof renderAll === 'function') renderAll();
  /* On change de langue depuis les Paramètres : la fenêtre se rouvre
     entière, titre et boutons compris, au même défilement. */
  const dlg = document.getElementById('dlg'), corps = document.getElementById('dlgBody');
  if (dlg && dlg.open && document.getElementById('blocCatalogue') && typeof openParametresModal === 'function') {
    const y = corps.scrollTop;
    openParametresModal();
    document.getElementById('dlgBody').scrollTop = y;
  }
  if (typeof TABLE !== 'undefined' && TABLE.ouverte && typeof renduTable === 'function') {
    if (typeof REPEINT !== 'undefined') REPEINT.charpente = '';
    renduTable();
  }
}
