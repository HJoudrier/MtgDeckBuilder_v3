/* =====================================================================
   js/table/tableRendu.js — La table, peinte depuis une vue

   La même peinture sert l'hôte et l'invité : elle ne lit qu'une vue
   (js/jeu/jeuVue.js) et une question, jamais l'état de la partie. De haut en
   bas : l'étape, les adversaires (disposés selon js/table/tableDispositions.js),
   la ligne de front — la pile et le bouton de tour (js/table/tableFront.js) —,
   son propre champ, sa main, et les questions qui ne tiennent pas dans un
   bouton. Pensé d'abord pour un téléphone tenu en portrait.

   Exception assumée à « `renderAll()` est l'unique porte du repeint » : la
   table se repeint à chaque message de la partie, des dizaines de fois par
   minute. Elle ne réécrit donc que les régions qui ont changé : un bouton
   qu'on touche pendant qu'un adversaire joue n'est pas remplacé sous le
   doigt — le clic se perdrait —, et une rangée qu'on a fait défiler garde
   sa place.
   ===================================================================== */

/* Ce qui a été peint : la charpente, et le HTML de chaque région. */
const REPEINT = {charpente: '', html: {}};

/* La charpente de la partie : des régions vides, et les boutons qui ne
   changent jamais. */
function charpentePartie() {
  return `<div class="tr-haut"><div class="tr" data-region="etape"></div>
      <div class="tr" data-region="annule"></div>
      <button type="button" class="tr-btn" data-act="tJournal">${t('table.journalCourt')}</button>
      <button type="button" class="tr-btn" data-act="tMenu" aria-label="${t('table.menu')}">☰</button></div>
    <div class="tr" data-region="alertes"></div>
    <div class="tr-plateau" data-defile="plateau"><div class="tr" data-region="adv"></div></div>
    <div class="tr" data-region="question"></div>
    <div class="tr" data-region="front"></div>
    <div class="tr" data-region="moi"></div>
    <div class="tr" data-region="main"></div>
    <div class="tr" data-region="fin"></div>
    <svg class="tf tf-combat" aria-hidden="true"></svg>
    <svg class="tf tf-or" aria-hidden="true"></svg>
    <div class="tmv" aria-hidden="true"></div>
    <div class="tr" data-region="couche"></div>`;
}

/* La position de chaque rangée qui défile, avant un repeint. */
function releveDefile(el) {
  const m = new Map();
  el.querySelectorAll('[data-defile]').forEach(x => m.set(x.dataset.defile, [x.scrollLeft, x.scrollTop]));
  return m;
}

function restaureDefile(el, m) {
  el.querySelectorAll('[data-defile]').forEach(x => {
    const p = m.get(x.dataset.defile);
    if (p) { x.scrollLeft = p[0]; x.scrollTop = p[1]; }
  });
}

/* Peindre les régions qui ont changé, et elles seules. */
function peinsRegions(el, regions, charpente) {
  const neuve = REPEINT.charpente !== charpente;
  if (neuve) {
    el.innerHTML = charpente;
    REPEINT.charpente = charpente;
    REPEINT.html = {};
  }
  for (const [k, h] of Object.entries(regions)) {
    if (REPEINT.html[k] === h) continue;
    const z = el.querySelector(`[data-region="${k}"]`);
    if (!z) continue;
    const defile = releveDefile(z);
    z.innerHTML = h;
    z.hidden = !h;
    restaureDefile(z, defile);
    REPEINT.html[k] = h;
  }
  return neuve;
}

/* Les dernières lignes du journal, qui disent ce que les autres ont fait. */
function journalTableLignes() { return TABLE.role === 'hote' ? journalTable() : (TABLE.journal || []); }

/* La dernière, lue au centre de la ligne de front (js/table/tableFront.js) : un
   toucher ouvre le journal entier. */
function filHTML() {
  const l = journalTableLignes().filter(x => !estLigneTour(x)).slice(-1)[0];
  return l ? `<button type="button" class="tfr-fil" data-act="tJournal" title="${t('table.ouvrirJournal')}">${esc(t(l.txt))}</button>` : '';
}

/* Le menu de la table : la disposition, les arrêts, quitter. */
function menuHTML() {
  if (!TABLE.menu) return '';
  const d = dispositionTable();
  if (TABLE.menu === 'quitter') return `<div class="tl-voile" data-act="tFermeMenu"></div>
    <div class="tm" role="dialog"><b>${t('menu.quitterQ')}</b>
      <div class="small muted">${TABLE.role === 'hote' ? t('menu.pasReprise') : t('menu.confie')}</div>
      <div class="row"><button type="button" class="btn" data-act="tFermeMenu">${t('front.continuer')}</button>
        <button type="button" class="btn pri" data-act="tQuitter">${t('menu.quitter')}</button></div></div>`;
  return `<div class="tl-voile" data-act="tFermeMenu"></div>
    <div class="tm" role="dialog"><div class="row"><b>${t('menu.disposition')}</b>
      <button type="button" class="btn sm ml-auto" data-act="tFermeMenu">✕</button></div>
      ${Object.entries(DISPOSITIONS).map(([k, x]) => `<button type="button" class="tm-disp" data-act="tDisposition" data-d="${k}" aria-pressed="${k === d}">
        <b>${esc(x.nom)}</b><span class="small muted">${esc(x.desc)}</span></button>`).join('')}
      <div class="row"><b>${t('menu.vitesse')}</b></div>
      <div class="row tm-vitesse">${Object.entries(VITESSES).map(([k, x]) => `<button type="button" class="btn sm" data-act="tVitesse" data-d="${k}"
        aria-pressed="${k === (VITESSES[S.table.vitesse] ? S.table.vitesse : 'normale')}">${esc(x.nom)}</button>`).join('')}</div>
      <div class="row"><b>${t('menu.paiement')}</b></div>
      <div class="row tm-vitesse">${[[false, t('menu.automatique')], [true, t('menu.aLaMain')]].map(([k, nom]) => `<button type="button" class="btn sm" data-act="tMana" data-d="${k ? 1 : 0}"
        aria-pressed="${k === manuelMoi()}">${nom}</button>`).join('')}</div>
      <div class="small muted">${t('menu.aLaMainAide')}</div>
      <div class="row"><b>${t('menu.effets')}</b></div>
      <div class="row tm-vitesse">${EFFETS_TABLE.map(([k, nom]) => `<button type="button" class="btn sm" data-act="tEffet" data-d="${k}"
        aria-pressed="${!!S.table[k]}">${nom}</button>`).join('')}</div>
      <div class="row"><b>${t('menu.liens')}</b></div>
      <div class="row tm-vitesse">${LIENS_TABLE.map(k => `<button type="button" class="btn sm" data-act="tLiens" data-d="${k}"
        aria-pressed="${k === styleLiens()}">${t('menu.liens.' + k)}</button>`).join('')}</div>
      <div class="small muted">${t('menu.liensAide')}</div>
      ${langue() !== 'fr' ? '' : `<div class="row"><b>${t('menu.surcouche')}</b></div>
      <div class="row tm-vitesse">${[[true, t('menu.surcoucheTraduites')], [false, t('menu.surcoucheOriginales')]].map(([k, nom]) => `<button type="button" class="btn sm" data-act="tSurcouche" data-d="${k ? 1 : 0}"
        aria-pressed="${k === surcoucheActive('table')}">${nom}</button>`).join('')}</div>
      <div class="small muted">${t('menu.surcoucheAide')}</div>`}
      <div class="row"><button type="button" class="btn" data-act="tArrets">${t('menu.arrets')}</button>
        <button type="button" class="btn" data-act="tPasserTour">${t('menu.passerTour')}</button>
        <button type="button" class="btn" data-act="tQuitterDemande">${t('menu.quitterTable')}</button></div></div>`;
}

/* Comment la partie s'est finie, en une phrase. */
function resultatFin(v) {
  const f = v.fin;
  return f.nulle ? t('jn.nulle', {raison: msg('raison.' + f.raison)}) : f.gagnant === v.moi ? t('fin.gagne') : t('fin.gagneNom', {nom: v.joueurs[f.gagnant].nom});
}

function finHTML(v) {
  if (!v || !v.fin) return '';
  return `<div class="tb-fin"><b>${esc(resultatFin(v))}</b> ${v.bilan ? `<button type="button" class="btn sm pri" data-act="tBilan">${t('bilan.bouton')}</button>` : ''}
    <button type="button" class="btn sm" data-act="tJournal">${t('table.journalCourt')}</button>
    <button type="button" class="btn sm" data-act="tQuitter">${t('menu.quitterTable')}</button></div>`;
}

function regionsPartie(v) {
  const question = questionHTML(TABLE.question, v);
  return {etape: etapeHTML(v), annule: annulerHTML(),
    alertes: (typeof alertesInvitesHTML === 'function' ? alertesInvitesHTML() : '') + (TABLE.liaisonPerdue ? perteHoteHTML() : ''),
    adv: adversairesTableHTML(v), front: frontHTML(v), moi: moiHTML(v), main: mainHTML(v),
    question: question ? `<div class="tq a-vous">${question}</div>` : '',
    fin: finHTML(v), couche: loupeHTML(v) || zoneHTML(v) || panneauHTML(v) || bilanHTML(v) || menuHTML()};
}

/* Peindre la table, si elle est ouverte. */
function renduTable() {
  const el = document.getElementById('table');
  if (!el) return;
  el.hidden = !TABLE.ouverte;
  document.body.classList.toggle('table-ouverte', TABLE.ouverte);
  document.body.classList.toggle('table-bloquer', !!(TABLE.ouverte && TABLE.question && TABLE.question.q === 'bloqueurs'));
  document.body.classList.toggle('table-attaquer', !!(TABLE.ouverte && TABLE.question && TABLE.question.q === 'attaquants'));
  const pleine = html => { el.className = 'table'; el.innerHTML = html; REPEINT.charpente = ''; TABLE.vuePeinte = null; posePile(null); };
  /* Hors partie, la table est fermée, et le salon vit dans la page « Jouer » :
     ce qui le change — un invité qui répond — la repeint. */
  if (!TABLE.ouverte) { pleine(''); if (typeof renderP === 'function') renderP(); return; }
  if (TABLE.phase === 'rejoindre' && typeof rejoindreHTML === 'function') return pleine(rejoindreHTML());
  const v = TABLE.vue;
  if (!v) return pleine(`<div class="tb-attente">${t('table.preparation')}</div>`);
  el.className = 'table en-partie disp-' + dispositionTable() + (v.joueurs.length > 2 ? ' multi' : '') + (cibleSurTable(v) ? ' en-ciblage' : '');
  suisActif(v);
  /* Les cartes sont mesurées avant le repeint, pour voyager après ; le
     tunnel de la pile reprend sa place, et les flèches se tracent avant le
     départ, aux places d'arrivée. */
  const avant = releveTuiles(el), prec = TABLE.vuePeinte;
  const neuve = peinsRegions(el, regionsPartie(v), charpentePartie());
  /* Les coups se lisent d'une vue à l'autre, et se jouent sur la table
     neuve (js/table/tableCoups.js). */
  const coups = neuve ? null : planCoups(prec, v);
  appliquePage();
  appliqueDecale(el);
  posePile(v);
  recacheCoups(el);
  traceFleches();
  if (!neuve) rejoueTrajets(el, avant, prec, v, coups);
  ressens(prec, v, coups);
  joueCoups(coups, avant);
  TABLE.vuePeinte = v;
}
