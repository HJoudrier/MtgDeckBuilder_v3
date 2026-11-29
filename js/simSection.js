/* =====================================================================
   js/simSection.js — La section « Simulation »

   La table — le deck testé, le nombre de joueurs, le deck de chaque
   siège, le nombre de parties —, la couverture de la table, la progression d'un lot, puis ses résultats
   (js/simResultats.js). `renderK()` passe à chaque `renderAll()`, la page
   fût-elle cachée : il ne fait que peindre, et ne compile la couverture que
   sous les yeux, gardée sous une signature.
   ===================================================================== */

let COUV_TABLE = {cle: null, val: null};

/* La couverture des decks de la table, recalculée seulement quand un deck,
   un autre deck de la table, un comportement ou les sources de cartes ont changé. */
function couvertureTable(cfg) {
  const cle = [cfg.deck, signatureDeck(cfg.deck), ...cfg.sieges.map(k => k + signatureSource(k)),
    signatureComportements(), CAT.date, CAT.cartes.length, SIM_CARTES.size, typeof FORGE !== 'undefined' ? FORGE.textes.size : 0].join('|');
  if (COUV_TABLE.cle === cle) return COUV_TABLE.val;
  const val = [];
  if (S.decks[cfg.deck]) val.push({nom: S.decks[cfg.deck].nom, teste: true, c: siegeDeck(cfg.deck).couverture});
  cfg.sieges.filter(Boolean).forEach(k => val.push({nom: nomDeSiege(k), c: siegeSource(k).couverture}));
  COUV_TABLE = {cle, val};
  return val;
}

/* Le nom d'un niveau de jeu, avec ce qu'il coûte en temps. */
const LIBELLES_NIVEAUX = tableTraduite(['rapide', 'moyen', 'fort'], 'simSec.niveau.');

function optionsHTML(paires, choisi) {
  return paires.map(([v, l]) => `<option value="${esc(v)}"${v === choisi ? ' selected' : ''}>${esc(l)}</option>`).join('');
}

/* La table : les réglages d'un lot. */
function tableHTML(cfg) {
  const decks = clesDecks().map(k => [k, S.decks[k].nom + ' · ' + (FORMATS[S.decks[k].format] || {}).label]);
  const advs = optionsSiege();
  const enCours = SIM.etat === 'encours' || SIM.etat === 'prepare';
  return `<div class="sim-bloc">
    <h3>${t('simSec.table')}</h3>
    <label class="sim-champ">${t('simSec.deckTeste')} <select data-sim="deck">${optionsHTML(decks, cfg.deck)}</select></label>
    <label class="sim-champ">${t('simSec.joueurs')} <select data-sim="nbJoueurs">${optionsHTML([2, 3, 4, 5, 6].map(n => [String(n), String(n)]), String(cfg.nbJoueurs))}</select></label>
    ${cfg.sieges.map((k, i) => `<label class="sim-champ">${t('simSec.siege', {n: i + 2})}
      <select data-sim="siege" data-i="${i}">${optionsHTML(advs, k)}</select></label>`).join('')}
    <div class="row">
      <label class="sim-champ court">${t('simRes.partiesCourt')} <input type="number" min="1" max="2000" data-sim="parties" value="${cfg.parties}"></label>
      <label class="sim-champ court" title="${t('simSec.graineAide')}">${t('simSec.graine')} <input type="number" min="1" data-sim="graine" value="${cfg.graine}"></label>
      <label class="sim-champ court" title="${t('simSec.toursMaxAide')}">${t('simSec.toursMax')} <input type="number" min="5" max="60" data-sim="plafond" value="${cfg.plafond}"></label>
      <label class="sim-champ" title="${t('simSec.iaAide')}">${t('simSec.ia')}
        <select data-sim="niveauIA">${optionsHTML(NIVEAUX_IA.map(n => [n, LIBELLES_NIVEAUX[n]]), cfg.niveau)}</select></label>
    </div>
    <div class="row sim-lancer">
      ${enCours ? `<button type="button" class="btn danger" data-act="simArreter">${t('simSec.arreter')}</button>`
        : `<button type="button" class="btn pri" data-act="simLancer">${t('simSec.lancer', {n: cfg.parties})}</button>`}
      <span class="small muted">${t('simSec.lancerAide')}</span>
      <span class="row" style="margin-left:auto"><button type="button" class="btn" data-act="tOuvrirSalon" title="${t('simSec.jouerAide')}">${t('simSec.jouer')}</button>
        <button type="button" class="btn" data-act="tRejoindre" title="${t('simSec.rejoindreAide')}">${t('simSec.rejoindre')}</button>
        ${typeof TABLE_SAUVEE !== 'undefined' && TABLE_SAUVEE ? `<button type="button" class="btn pri" data-act="tReprendre"
          title="${esc(t('simSec.reprendreAide', {date: new Date(TABLE_SAUVEE.date).toLocaleString(localeAffichage())}))}">${t('simSec.reprendre')}</button>` : ''}</span>
    </div>
    <div class="sim-progres" ${enCours ? '' : 'hidden'}>
      <div class="small muted" id="simTexte"></div>
      <div class="track"><div class="fill" id="simBarre" style="width:0%;background:var(--brass)"></div></div>
    </div>
  </div>`;
}

/* Le badge d'un taux de couverture. */
function badgeCouverture(taux, titre) {
  const niveau = taux >= 0.85 ? 'bonne' : taux >= 0.65 ? 'moyenne' : 'faible';
  return `<span class="sim-badge ${niveau}" title="${esc(titre || t('simSec.badge'))}">${pctAna(taux)}</span>`;
}

/* Ce que le moteur comprend des decks de la table. */
function couvertureHTML(cfg) {
  const cv = couvertureTable(cfg);
  if (!cv.length) return '';
  return `<div class="sim-bloc">
    <h3>${t('simSec.comprend')}</h3>
    <div class="small muted" style="margin-bottom:6px">${t('simSec.comprendAide')}</div>
    ${cv.map(x => `<details class="sim-couv"${x.teste ? ' open' : ''}>
      <summary><b>${esc(x.nom)}</b> ${badgeCouverture(x.c.taux)}
        <span class="small muted">${t('simSec.bilan', {c: x.c.complete, p: x.c.partielle, i: x.c.injouable})}${x.c.manquantes.length ? ' · ' + t('simSec.inconnues', {n: x.c.manquantes.length}) : ''}${x.c.forge ? ' · ' + t('simSec.forge', {n: x.c.forge}) : ''}</span></summary>
      ${x.c.archiveSansJeu ? `<div class="small">${t('simSec.archive')}</div>` : ''}
      ${x.c.cartes.length ? `<div class="sim-liste">${x.c.cartes.slice(0, 60).map(c => `<div class="sim-ligne">
        <span class="sim-etat ${c.etat}">${t('couv.' + c.etat)}</span> ${esc(c.nom)}${c.n > 1 ? ` ×${c.n}` : ''}${c.manuel ? ` <span class="small muted">${t('simSec.mainLibre')}</span>` : ''}
        ${c.source === 'forge' ? `<span class="small muted" title="${esc((c.manque || []).join(', '))}">Forge${c.manque && c.manque.length ? ' — ' + esc(t('simSec.manque', {liste: c.manque.slice(0, 2).map(e => e.split(':')[1]).join(', ')})) : ''}</span>` : ''}
        <span class="sim-gestes"><button type="button" class="btn sm" data-act="simComportement" data-carte="${esc(c.nom)}">${t('simSec.decrire')}</button></span>
      </div>`).join('')}</div>` : `<div class="small muted">${t('simSec.toutCompris')}</div>`}
    </details>`).join('')}
  </div>`;
}

function renderK() {
  const corps = document.getElementById('bodyK'), indice = document.getElementById('hintK');
  if (!corps) return;
  const cfg = configSimulation();
  if (indice) indice.textContent = SIM_RES.lots.length ? t('simSec.lots', {n: SIM_RES.lots.length}) : t('simSec.indice');
  if (S.onglet !== 'simulation') return;
  if (!SIM_RES.charge) { chargeResultats().then(() => { if (S.onglet === 'simulation') renderK(); }); }
  if (!simCartesChargees) { chargeSimCartes().then(() => { if (S.onglet === 'simulation') renderK(); }); }
  corps.innerHTML = `<div class="sim-grille">${tableHTML(cfg)}</div>
    ${couvertureCollectionHTML()}
    ${couvertureHTML(cfg)}
    <div id="simManques">${manquesHTML()}</div>
    <div id="simResultats">${resultatsHTML(cfg)}</div>`;
  if (SIM.etat === 'encours' || SIM.etat === 'prepare') majProgressionSim();
}
