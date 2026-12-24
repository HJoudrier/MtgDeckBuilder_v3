/* =====================================================================
   js/decks/precons.js — Le sous-onglet « Préconstruits »

   Les decks vendus par Wizards, extension par extension, de la plus récente
   à la plus ancienne. Le relevé (donnees/precons.js, écrit par
   outils/genPrecons.js) pèse un demi-mégaoctet : il ne se charge qu'à la
   première ouverture de la page, par une balise `<script>` — la seule façon de
   lire un fichier voisin quand l'atelier est ouvert sans serveur.

   La recherche et le type choisi sont le fil d'une lecture, non un réglage :
   rien n'en est conservé d'une séance à l'autre.
   ===================================================================== */

const PRECONS_PAGE = 30;
const PRECONS = {etat: 'absent', texte: '', type: '', limite: PRECONS_PAGE, index: []};

/* L'adresse du relevé porte le marqueur de version de la page : un relevé
   refait ne doit pas rester caché derrière un cache. */
function adressePrecons() {
  const s = document.querySelector('script[src*="?v="]');
  return 'donnees/precons.js' + (s ? s.getAttribute('src').replace(/^[^?]*/, '') : '');
}

function chargePrecons() {
  if (PRECONS.etat === 'charge' || PRECONS.etat === 'enCours') return;
  PRECONS.etat = 'enCours';
  const s = document.createElement('script');
  s.src = adressePrecons();
  s.onload = () => { PRECONS.etat = typeof DONNEES_PRECONS === 'undefined' ? 'echec' : 'charge'; if (PRECONS.etat === 'charge') indexePrecons(); renderQ(); };
  s.onerror = () => { PRECONS.etat = 'echec'; s.remove(); renderQ(); };
  document.head.appendChild(s);
}

/* Ce que la recherche lit d'un deck — son nom, son extension, ses
   commandants —, écrit une fois pour toutes. */
function indexePrecons() {
  const D = DONNEES_PRECONS;
  PRECONS.index = D.decks.map(d => loose([d[0], D.extensions[d[2]][1], ...pairesPrecon(d[5]).map(([i]) => D.noms[i])].join(' ')));
}

/* Une liste à plat du relevé, rendue en paires. */
function pairesPrecon(l) {
  const out = [];
  for (let i = 0; i < l.length; i += 2) out.push([l[i], l[i + 1]]);
  return out;
}

/* Le deck de rang `i`, sous la forme commune (js/decks/decksTrouves.js). */
function preconTrouve(i) {
  const D = DONNEES_PRECONS, d = D.decks[i], nomme = l => pairesPrecon(l).map(([n, q]) => [D.noms[n], q]);
  return {id: 'p:' + i, nom: d[0], type: D.types[d[1]], extension: D.extensions[d[2]][1], date: d[3], illu: D.noms[d[4]],
    aide: `${D.extensions[d[2]][1]} · ${D.types[d[1]]}.`, commandants: nomme(d[5]), cartes: nomme(d[6]), reserve: nomme(d[7])};
}

/* Les rangs des decks que la recherche et le type laissent passer. Chaque mot
   frappé doit s'y trouver, dans n'importe quel ordre. */
function preconsRetenus() {
  const D = DONNEES_PRECONS, mots = PRECONS.texte.split(/\s+/).map(loose).filter(Boolean);
  const type = PRECONS.type === '' ? null : +PRECONS.type, l = [];
  D.decks.forEach((d, i) => { if ((type == null || d[1] === type) && mots.every(m => PRECONS.index[i].includes(m))) l.push(i); });
  return l;
}

function vignettePrecon(i) {
  const d = preconTrouve(i), cmds = d.commandants.map(([n]) => n);
  return vignetteTrouve({id: d.id, nom: d.nom, illu: d.illu, couleurs: couleursTrouve(cmds), lignes: [
    `${esc(d.type)} · ${t('commun.nCartes', {n: tailleTrouve(d)})}`,
    cmds.length ? esc(cmds.map(nomAffiche).join(' + ')) : '',
    bilanTrouve(d)]});
}

/* La liste seule : la frappe la réécrit sans toucher au champ qu'on remplit.
   Une extension ouvre un titre ; l'année le complète, car une même gamme
   (Secret Lair) s'étale sur des années. */
function listePreconsHTML() {
  const l = preconsRetenus(), D = DONNEES_PRECONS, vus = l.slice(0, PRECONS.limite), groupes = [];
  vus.forEach(i => {
    const d = D.decks[i], cle = d[2] + '|' + d[3].slice(0, 4), g = groupes[groupes.length - 1];
    if (g && g.cle === cle) g.l.push(i); else groupes.push({cle, titre: D.extensions[d[2]][1], an: d[3].slice(0, 4), l: [i]});
  });
  if (!l.length) return `<div class="empty">${t('precons.aucun')}</div>`;
  return groupes.map(g => `<section class="trouve-ext"><h3>${esc(g.titre)} <small class="muted">${g.an}</small></h3>
      <div class="trouves-grille">${g.l.map(vignettePrecon).join('')}</div></section>`).join('')
    + (l.length > vus.length ? `<div class="trouve-suite"><button type="button" class="btn" data-act="preconsPlus">${t('trouve.plus', {n: Math.min(PRECONS_PAGE, l.length - vus.length)})}</button>
      <span class="small muted">${t('groupes.surTotal', {n: vus.length, total: formatNombre(l.length)})}</span></div>` : '');
}

function majListePrecons() {
  const el = document.getElementById('preconsListe'), indice = document.getElementById('hintQ');
  if (!el || PRECONS.etat !== 'charge') return;
  el.innerHTML = listePreconsHTML();
  if (indice) indice.textContent = t('decks.nDecks', {n: preconsRetenus().length});
  majIllustrations(el);
}

/* La section, peinte seulement sous les yeux : trente illustrations se
   demanderaient sinon au réseau à chaque ouverture de l'atelier. */
function renderQ() {
  const corps = document.getElementById('bodyQ');
  if (!corps || S.onglet !== 'precons') return;
  if (PRECONS.etat === 'absent') chargePrecons();
  if (PRECONS.etat === 'enCours') { corps.innerHTML = `<div class="empty" role="status">${t('trouve.chargement')}</div>`; return; }
  if (PRECONS.etat === 'echec') {
    corps.innerHTML = `<div class="empty" role="alert">${t('precons.echec')} <button type="button" class="btn sm" data-act="preconsRelire">${t('trouve.reessayer')}</button></div>`;
    return;
  }
  const D = DONNEES_PRECONS, nb = D.types.map((_, k) => D.decks.filter(d => d[1] === k).length);
  const ordre = D.types.map((_, k) => k).sort((a, b) => nb[b] - nb[a]);
  corps.innerHTML = `<div class="trouve-filtres">
      <div class="field"><label class="lab" for="preconsTexte">${t('precons.chercher')}</label>
        <input id="preconsTexte" type="search" data-precons="texte" value="${esc(PRECONS.texte)}" placeholder="${t('precons.exemple')}" autocomplete="off"></div>
      <div class="field"><label class="lab" for="preconsType">${t('precons.type')}</label>
        <select id="preconsType" data-precons="type"><option value="">${t('precons.tous', {n: formatNombre(D.decks.length)})}</option>
          ${ordre.map(k => `<option value="${k}"${PRECONS.type === String(k) ? ' selected' : ''}>${esc(D.types[k])} (${nb[k]})</option>`).join('')}</select></div>
    </div><p class="small muted">${t('precons.aide')}</p><div id="preconsListe"></div>`;
  majListePrecons();
}

/* La frappe ou le type choisi : la liste repart du début. */
function filtrePrecons(el) {
  PRECONS[el.dataset.precons] = el.value;
  PRECONS.limite = PRECONS_PAGE;
  majListePrecons();
}
