/* =====================================================================
   js/decks/topCedh.js — Le sous-onglet « EDHREC » de l'espace Decks

   Les cent commandants les plus joués en cEDH, dans l'ordre d'EDHREC. Le site
   ne classe pas des decks mais des commandants, et publie pour chacun un deck
   moyen, tiré des listes de ses joueurs : c'est ce deck qu'on ouvre ici.

   Le classement se garde une semaine sur l'appareil, et celui d'hier reste
   affiché quand le réseau manque. Un deck moyen, lui, ne se demande qu'au
   moment où on le regarde.
   ===================================================================== */

const CEDH_CLE_IDB = 'top-cedh';
const CEDH_FRAICHEUR = 7 * 24 * 3600e3;
const CEDH = {etat: 'absent', date: 0, liste: [], decks: new Map()};

/* Le classement, réduit à ce que la page montre. */
function lisTopCedh(j) {
  const l = ((((j || {}).container || {}).json_dict || {}).cardlists || [])[0];
  return ((l && l.cardviews) || []).filter(c => c.name && c.url).slice(0, 100).map((c, i) => ({
    rang: c.rank || i + 1, nom: c.name, commandants: Array.isArray(c.names) && c.names.length ? c.names : [c.name],
    slug: String(c.url).split('/').filter(Boolean).pop(), decks: c.num_decks || 0}));
}

/* Le classement gardé d'abord, puis le réseau s'il a vieilli ou si on le
   demande. */
async function chargeTopCedh(force) {
  if (CEDH.etat === 'enCours') return;
  CEDH.etat = 'enCours';
  renderR();
  if (!CEDH.liste.length) {
    const garde = await idbLire(CEDH_CLE_IDB).catch(() => null);
    if (garde && Array.isArray(garde.liste)) Object.assign(CEDH, {liste: garde.liste, date: garde.date || 0});
  }
  if (force || !CEDH.liste.length || Date.now() - CEDH.date > CEDH_FRAICHEUR) {
    try {
      const r = await fetch(ARCH_HOTE + 'commanders/cedh.json');
      const liste = r.ok ? lisTopCedh(await r.json()) : [];
      if (!liste.length) throw new Error('HTTP ' + r.status);
      Object.assign(CEDH, {liste, date: Date.now()});
      CEDH.decks.clear();
      idbEcrire(CEDH_CLE_IDB, {liste, date: CEDH.date}).catch(() => {});
      CEDH.etat = 'charge';
    } catch (e) { CEDH.etat = 'echec'; }
  } else CEDH.etat = 'charge';
  renderR();
}

/* Le deck moyen d'un commandant, sous la forme commune
   (js/decks/decksTrouves.js) ; `null` si EDHREC ne répond pas. */
async function deckMoyenCedh(c) {
  if (CEDH.decks.has(c.slug)) return CEDH.decks.get(c.slug);
  try {
    const r = await fetch(`${ARCH_HOTE}average-decks/${encodeURIComponent(c.slug)}/cedh.json`);
    const d = r.ok ? (await r.json()).deck : null;
    if (!d || !d.cards || Array.isArray(d.cards)) return null;
    const types = new Map(), cartes = [];
    Object.entries(d.cards).forEach(([type, l]) => (l || []).forEach(([nom, q]) => { types.set(nom, type); cartes.push([nom, q || 1]); }));
    const commandants = (Array.isArray(d.commander) && d.commander.length ? d.commander : c.commandants).map(n => [n, 1]);
    const deck = {id: 'c:' + c.slug, nom: t('cedh.nomDeck', {nom: c.nom.replace(' // ', ' + ')}), illu: commandants[0][0],
      commandants, cartes, reserve: [], types};
    /* EDHREC compte parfois des terrains de base sans dire lesquels : on
       signale la place vide plutôt que de la remplir au jugé. */
    const vides = FORMATS.edh.size - tailleTrouve(deck);
    deck.aide = t('cedh.moyen', {n: formatNombre(c.decks)}) + (vides > 0 ? ' ' + t('cedh.incomplet', {n: vides}) : '');
    if (cartes.length) CEDH.decks.set(c.slug, deck);
    return cartes.length ? deck : null;
  } catch (e) { return null; }
}

function vignetteCedh(c) {
  return vignetteTrouve({id: 'c:' + c.slug, nom: c.commandants.map(nomAffiche).join(' + '), illu: c.commandants[0], rang: c.rang,
    couleurs: couleursTrouve(c.commandants), lignes: [t('cedh.recenses', {n: formatNombre(c.decks)})]});
}

/* La section, peinte seulement sous les yeux, comme les préconstruits. */
function renderR() {
  const corps = document.getElementById('bodyR'), indice = document.getElementById('hintR');
  if (!corps || S.onglet !== 'cedh') return;
  if (CEDH.etat === 'absent') { chargeTopCedh(); return; }
  if (indice) indice.textContent = CEDH.liste.length ? t('cedh.titre', {n: CEDH.liste.length}) : '';
  const attente = CEDH.etat === 'enCours';
  const relire = `<button type="button" class="btn sm" data-act="cedhRelire"${attente ? ' disabled' : ''}>${t(CEDH.etat === 'echec' ? 'trouve.reessayer' : 'cedh.relire')}</button>`;
  if (!CEDH.liste.length) {
    corps.innerHTML = attente ? `<div class="empty" role="status">${t('trouve.chargement')}</div>` : `<div class="empty" role="alert">${t('cedh.echec')} ${relire}</div>`;
    return;
  }
  corps.innerHTML = `<p class="small muted">${t('cedh.aide')}</p>
    <div class="row mb-3">${relire}<span class="small muted">${CEDH.etat === 'echec' ? t('cedh.ancien') + ' ' : ''}${t('cedh.relevele', {date: new Date(CEDH.date).toLocaleDateString(localeAffichage())})}</span></div>
    <div class="trouves-grille">${CEDH.liste.map(vignetteCedh).join('')}</div>`;
  majIllustrations(corps);
}
