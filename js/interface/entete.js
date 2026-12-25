/* =====================================================================
   js/interface/entete.js — L'en-tête et les onglets

   Le bandeau du haut : la barre de mana et le nom de la combinaison, le format,
   le budget, les puces des filtres en vigueur ; au coin haut-droit, les boutons
   « Affichage » et « Filtres », puis l'engrenage des paramètres. Puis les onglets
   — les neuf vues, rangées en cinq espaces par js/socle/espaces.js —, qui ne
   redessinent rien en changeant : les sections sont déjà peintes, on masque
   et on démasque, chacune retrouvant son défilement.
   ===================================================================== */

/* Les dessins de l'entête, tracés sur place (js/interface/icones.js). */
const FILTRE_ICONE = icone('sliders-horizontal');
const AFFICHAGE_ICONE = icone('layout-grid');
const PARAM_ICONE = icone('settings');

/* ---------------------------------------------------------------------
   Le bouton « Affichage », au coin haut-droit avec celui des filtres.

   Il vivait dans la barre de chaque page — cinq boutons identiques pour un même
   réglage, chacun poussant les actions de sa section vers la droite. Il n'y en
   a plus qu'un, voisin des filtres parce qu'ils font la paire : l'un choisit ce
   qu'on voit, l'autre comment on le voit. Il règle la liste de l'onglet ouvert,
   que `ONGLETS` nomme (js/socle/etat.js) ; sur un téléphone, son libellé s'efface et il ne
   reste que la grille dessinée, faute de place au coin.
   --------------------------------------------------------------------- */
function listeDeLOngletCourant() {
  return (ONGLETS[S.onglet] || ONGLETS[CLES_ONGLETS[0]]).liste;
}

function majBoutonAffichage() {
  const lucarne = document.getElementById('headAffichage');
  if (!lucarne) return;
  const liste = listeDeLOngletCourant();
  /* Un onglet peut ne montrer aucune des listes de cartes — la simulation.
     Le bouton disparaît alors, plutôt que de régler une liste qu'on ne voit
     pas. La page « Decks » règle sa liste d'achats ; ses vignettes de deck ne
     se règlent pas. */
  if (!liste) { lucarne.innerHTML = ''; return; }
  lucarne.innerHTML = `<button type="button" class="btn sm head-filtre head-affichage" data-act="affichage" data-liste="${liste}"
    title="${esc(LISTES_AFFICHAGE[liste].titre)} : ${esc(resumeAffichage(liste))}">
    ${AFFICHAGE_ICONE} <span class="head-affichage-t">${t('entete.affichage')}</span>
  </button>`;
}

/* La hauteur de l'entête, publiée pour le CSS : les sections s'en servent
   comme marge de défilement et s'arrêtent sous elle plutôt que derrière. Elle
   se relève après coup — les pastilles et les puces de filtres s'enroulent sur
   autant de lignes qu'il leur en faut, si bien qu'une mesure prise avant
   l'écriture donnerait la hauteur d'avant. */
function majHauteurEntete() {
  const entete = document.getElementById('topHeader');
  if (entete) document.documentElement.style.setProperty('--h-entete', entete.offsetHeight + 'px');
}

function renderTop() {
  const topStats = document.getElementById('topStats');
  if (!topStats) { majHauteurEntete(); return; }

  const f = fmt();

  const sp = spent();
  const left = S.budget.total - sp;

  const gName = nomCombinaisonCouleurs(S.colors);

  const manaBarHTML = `
    <div class="head-colors" title="${t('entete.filtreCouleur')}">
      <div class="head-mana-bar">
        ${COLS.map(([c, title]) => `
          <button type="button" class="mana-btn sm" data-color="${c}" aria-pressed="${S.colors.has(c)}" title="${title}">
            ${symBg(c)}
          </button>`).join('')}
      </div>
      <button type="button" class="pill head-combo" data-act="filtres" title="${esc(t('entete.combinaison', {nom: gName}))}">
        <b>${esc(gName)}</b>
      </button>
    </div>
  `;

  /* Sur quel deck travaille-t-on : la question précède celle des couleurs et
     celle du format, et la pastille la précède donc. Elle mène à la page
     « Decks », où l'on change de deck, où l'on en crée, et où se lit la liste
     d'achats de tous. */
  const nbDecks = clesDecks().length;
  const deckActifPillHTML = `
    <button type="button" class="pill head-deck" id="pillDeckActif" data-act="ongletDecks"
      title="${esc(t(nbDecks > 1 ? 'entete.deckActifPlusieurs' : 'entete.deckActif', {nom: deckCourant().nom, n: nbDecks}))}">${t('entete.deck')} <b>${esc(deckCourant().nom)}</b>${nbDecks > 1 ? ` <span class="filtre-n">${nbDecks}</span>` : ''}</button>
  `;

  /* Le format seul. La taille du deck et sa conformité vivaient ici aussi ;
     l'onglet Deck les dit mieux — son indice porte le décompte, et son encadré
     énumère ce qu'il reste à corriger au lieu d'un seul glyphe. */
  const deckPillHTML = `
    <button type="button" class="pill head-format" id="pillDeck" data-act="formatDialog" title="${esc(t('entete.formatInfo', {nom: f.label}))}">${t('entete.format')} <b>${esc(f.label)}</b></button>
  `;

  const actifs = filtresActifs();
  const filtreBtnHTML = `
    <button type="button" class="btn sm head-filtre ${actifs.length ? 'actif' : ''}" data-act="filtres"
      title="${esc(actifs.length ? t('entete.filtresActifs', {liste: texteFiltresActifs()}) : t('entete.ajouterFiltre'))}">
      ${FILTRE_ICONE} ${t('entete.filtres')}${actifs.length ? ` <span class="filtre-n">${actifs.length}</span>` : ''}
    </button>
  `;

  /* Tous les filtres en vigueur restent lisibles et retirables dans l'en-tête,
     un par un. Un bouton « Tout effacer » les suivait : il doublait le
     « Réinitialiser » de la fenêtre des filtres, et sa place variait au gré des
     puces — on visait la croix d'un filtre, on effaçait les cinq autres. */
  /* Les restrictions du deck se lisent ici comme les filtres, et ne s'y
     effacent pas : elles portent un cadenas au lieu d'une croix et mènent à la
     configuration du deck. C'est structurel — `restrictionsActives()` ne rend
     aucune clé à effacer, là où `filtresActifs()` en rend. */
  const restrictions = restrictionsActives();
  const chips = [
    ...restrictions.map(a => `<span class="filtre-chip verrou" title="${esc(t('entete.restriction', {nom: deckCourant().nom, texte: a.texte}))}">
      <button type="button" class="chip-txt" data-act="configDeck">${esc(a.texte)}</button>
      <span class="chip-cadenas" aria-hidden="true">${icone('lock')}</span>
    </span>`),
    ...actifs.map(a => `<span class="filtre-chip" title="${esc(a.texte)}">
      <button type="button" class="chip-txt" data-act="filtres">${esc(a.texte)}</button>
      <button type="button" class="chip-x" data-act="dropFiltre" data-cles="${esc(a.cles.join(','))}" title="${t('entete.retirerFiltre')}" aria-label="${esc(t('entete.retirerFiltreNom', {texte: a.texte}))}">${icone('x')}</button>
    </span>`)
  ];
  const filtreChipsHTML = chips.length ? `
    <div class="head-filtres" role="group" aria-label="${t('entete.filtresEnVigueur')}">
      ${chips.join('')}
    </div>` : '';

  /* Le budget se règle dans sa fenêtre, et cette pastille en est la porte :
     elle reste donc affichée même à zéro, sans quoi un budget une fois remis
     à zéro ne serait plus jamais atteignable. */
  const budgetPillHTML = `
    <button type="button" class="pill${S.budget.total > 0 && sp > S.budget.total ? ' depasse' : ''}" id="pillBudget" data-act="budgetDialog" style="cursor:pointer" title="${S.budget.total > 0
        ? esc(t(sp > S.budget.total ? 'entete.budgetDepasse' : 'entete.budgetReste', {nom: deckCourant().nom, engage: eur(sp), total: eur(S.budget.total), trop: eur(sp - S.budget.total), reste: eur(left)}))
        : esc(t('entete.sansBudget', {nom: deckCourant().nom}))}">${t('entete.budget')} <b>${S.budget.total > 0 ? `${eur(sp)} / ${eur(S.budget.total)}` : '—'}</b></button>
  `;

  /* Deux pastilles disaient ici ce que la collection retenait et ce que le
     catalogue contenait. Les sections le disent déjà, et mieux : la phrase de
     causes de la collection énumère ce qui écarte chaque carte, et
     `ligneCatalogue()` compte les candidates avec le motif des écartées. Les
     retirer épargne, à chaque rendu de l'entête, un filtrage complet de la
     collection et un parcours de tout le catalogue — et l'entête se rend deux
     fois par repeint, `renderB()` le redemandant après `renderAll()`. */
  /* L'ordre des pastilles suit celui des questions : quelles couleurs, quel
     format — c'est lui qui commande la légalité et la taille du deck —, puis
     les filtres en vigueur et le budget. Le format venait après les puces de
     filtres, dont le nombre change : il se déplaçait d'un rendu à l'autre. */
  topStats.innerHTML = `
    ${deckActifPillHTML}
    ${manaBarHTML}
    ${deckPillHTML}
    ${filtreChipsHTML}
    ${budgetPillHTML}
  `;

  /* L'engrenage et le bouton des filtres partagent le coin haut-droit : tous
     deux règlent la vue, non ce qu'elle montre. L'engrenage vit dans la page et
     son dessin n'y est posé qu'une fois ; le bouton des filtres, lui, porte un
     compte et une infobulle qui changent, d'où sa lucarne réécrite ici. */
  const param = document.getElementById('btnParametres');
  if (param && !param.firstChild) param.innerHTML = PARAM_ICONE;
  const lucarne = document.getElementById('headFiltre');
  if (lucarne) lucarne.innerHTML = filtreBtnHTML;
  /* Le bouton du résumé, sur un téléphone : il nomme le deck ouvert, les
     décomptes repliés derrière lui (js/socle/espaces.js). */
  const resume = document.getElementById('resumeDeck');
  if (resume) resume.innerHTML = `${t('entete.deck')} <b>${esc(deckCourant().nom)}</b>`;
  majBoutonAffichage();

  majHauteurEntete();
}

/* ---------------------------------------------------------------------
   Les onglets.

   Les cinq sections sont rendues à chaque fois, celles qu'on ne regarde pas
   comprises : une page masquée n'est pas mise en page, elle ne coûte que le
   texte qu'on y écrit, et changer d'onglet ne demande alors aucun rendu — un
   attribut, et la page est là, jamais périmée.
   --------------------------------------------------------------------- */

/* Où l'on en était dans chaque onglet. Le défilement est celui du document,
   partagé par les trois pages : sans ce relevé, revenir au deck après une
   longue collection retomberait n'importe où. Rien n'en est conservé d'une
   séance à l'autre — c'est le fil d'une lecture, pas un réglage. */
const POS_ONGLETS = {};

/* La barre ne se réécrit pas, elle change d'attributs : la réécrire
   emporterait le focus du bouton qu'on vient de presser, et les flèches
   n'auraient plus rien sous elles. */
function renderOnglets() {
  if (!ONGLETS[S.onglet]) S.onglet = CLES_ONGLETS[0];
  document.querySelectorAll('#onglets [data-onglet]').forEach(b => {
    const actif = b.dataset.onglet === S.onglet;
    b.setAttribute('aria-selected', String(actif));
    // une seule tabulation entre dans la barre ; les flèches font le reste
    b.tabIndex = actif ? 0 : -1;
    /* La page ouverte n'est plus en retard sur rien : ni le point d'un travail
       de fond, ni celui d'une liste à reprendre. */
    if (actif) { b.classList.remove('travaille', 'perime'); b.removeAttribute('title'); }
  });
  document.querySelectorAll('.page[data-page]').forEach(p => {
    p.hidden = p.dataset.page !== S.onglet;
  });
  /* Quand la barre déborde (téléphone), l'onglet ouvert est ramené au milieu :
     on ne choisit pas une page que la barre cache. */
  const barre = document.getElementById('onglets'), ouvert = barre && barre.querySelector('[aria-selected="true"]');
  if (ouvert && barre.scrollWidth > barre.clientWidth) {
    barre.scrollTo({left: Math.max(0, ouvert.offsetLeft - (barre.clientWidth - ouvert.offsetWidth) / 2), behavior: 'auto'});
  }
  /* Le bouton « Affichage » règle la liste de l'onglet ouvert : il change donc
     de cible en même temps que la page, sans que l'entête soit repeint. */
  majBoutonAffichage();
  /* Les sous-onglets de l'espace ouvert, et la barre des espaces. */
  renderEspaces();
}

/* Passer d'un onglet à l'autre : rien n'est redessiné, les cinq sections
   étant toujours rendues. La page voulue est découverte, et le défilement
   retrouve celui qu'elle avait. */
function activerOnglet(cle, opts) {
  if (!ONGLETS[cle]) return;
  const change = S.onglet !== cle;
  if (change && typeof window !== 'undefined') POS_ONGLETS[S.onglet] = window.scrollY;
  S.onglet = cle;
  /* L'analyse ne se calcule que sous les yeux : vieillie, elle est repeinte
     avant d'être montrée, pour que le défilement retrouvé tombe sur la page
     finale et non sur celle d'avant. */
  if (typeof rattraperAnalyse === 'function') rattraperAnalyse();
  if (typeof rattraperStats === 'function') rattraperStats();
  renderOnglets();
  if (change) {
    if (!(opts && opts.sansDefiler) && typeof window !== 'undefined')
      window.scrollTo({top: POS_ONGLETS[cle] || 0, behavior:'auto'});
    scheduleSave();
  }
  /* La page découverte peut porter une liste de propositions laissée en
     arrière : c'est ici, et nulle part ailleurs, qu'elle est reprise — toutes
     les façons de changer d'onglet passent par cette fonction. */
  if (typeof rattraperSuggestions === 'function') rattraperSuggestions();
  /* La page des simulations ne calcule sa couverture que sous les yeux : on
     la peint en y arrivant. */
  if (cle === 'simulation' && typeof renderK === 'function') renderK();
  /* La nouvelle partie dit ce que le moteur comprend du deck choisi : elle se
     peint, elle aussi, en y arrivant. */
  if (cle === 'jouer' && typeof renderP === 'function') renderP();
  /* Les deux listes de decks à trouver ne se chargent qu'à leur ouverture. */
  if (cle === 'precons' && typeof renderQ === 'function') renderQ();
  if (cle === 'cedh' && typeof renderR === 'function') renderR();
  if (cle === 'cubes' && typeof renderS === 'function') renderS();
}

/* Aller à une section, d'où qu'on parte : l'onglet qui la porte s'ouvre, et
   le défilement s'arrête sous l'entête collante plutôt que derrière elle. */
function allerVersSection(id) {
  activerOnglet(ongletDeSection(id), {sansDefiler:true});
  const el = document.getElementById(id);
  if (!el || typeof window === 'undefined') return;
  const entete = document.getElementById('topHeader');
  const marge = entete ? entete.getBoundingClientRect().height + 8 : 0;
  const y = el.getBoundingClientRect().top + window.scrollY - marge;
  window.scrollTo({top: Math.max(0, y), behavior:'smooth'});
}

