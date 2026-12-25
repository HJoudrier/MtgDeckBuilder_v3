/* =====================================================================
   js/socle/app.js — L'aiguillage et le démarrage

   Un seul écouteur par geste, posé ici et nulle part ailleurs : le clic passe
   par les maillons `gestes*`, dans l'ordre, jusqu'à ce que l'un dise
   l'avoir traité. Le reste — la frappe, les sélecteurs, le clavier, la
   fermeture d'une fenêtre — tient dans les écouteurs qui suivent.
   ===================================================================== */

document.addEventListener('click', ev => {
  if (clicAvale() || bloqueAvale()) return;
  const b = ev.target.closest('button, [data-act], [data-node], [data-node2], [data-card], [data-onglet], [data-gsrc], [data-cmode], [data-color], [data-col], [data-restrcoul], [data-restrrole]');
  if (!b) return;

  const act = b.dataset.act;
  [gestesDeckConfig, gestesDecks, gestesTrouves, gestesCube, gestesStats, gestesAcquisition, gestesVue, gestesReglages, gestesDeck, gestesDonnees, gestesNuage,
    gestesSimulation, gestesAnalyse, gestesTable, gestesForge, gestesGraphe].some(g => g(act, b));
});

/* L'appui long sur une carte de la table l'ouvre en grand, et le clic qui
   le termine est avalé (js/table/tableLoupe.js) ; une carte de la main poussée
   vers le haut est jouée (js/table/tableLever.js). Le défilement ne remonte pas :
   il s'écoute à la capture. */
document.addEventListener('pointerdown', appuiDebut);
document.addEventListener('pointermove', appuiBouge, {passive: true});
document.addEventListener('pointerup', appuiFin);
document.addEventListener('pointercancel', appuiAnnule);
document.addEventListener('pointerdown', glisseDebut);
document.addEventListener('pointermove', glisseBouge, {passive: true});
document.addEventListener('pointerup', glisseFin);
document.addEventListener('pointercancel', glisseFin);
/* Et une créature glissée sur l'attaquant qu'elle bloque (js/table/tableBloque.js). */
document.addEventListener('pointerdown', bloqueDebut);
document.addEventListener('pointermove', bloqueBouge, {passive: true});
document.addEventListener('pointerup', bloqueFin);
document.addEventListener('pointercancel', bloqueFin);
/* Une créature tirée vers l'adversaire qu'elle attaque (js/table/tableAttaque.js). */
document.addEventListener('pointerdown', attaqueDebut);
document.addEventListener('pointermove', attaqueBouge, {passive: true});
document.addEventListener('pointerup', attaqueFin);
document.addEventListener('pointercancel', attaqueFin);
/* Et la pile qu'on fait défiler d'un glissé vertical (js/table/tablePile.js). */
document.addEventListener('pointerdown', pileDebut);
document.addEventListener('pointermove', pileBouge, {passive: true});
document.addEventListener('pointerup', pileFin);
document.addEventListener('pointercancel', pileFin);
/* Et la ligne de front qu'on descend sur son champ (js/table/tableDecale.js). */
document.addEventListener('pointerdown', decaleDebut);
document.addEventListener('pointermove', decaleBouge, {passive: true});
document.addEventListener('pointerup', decaleFin);
document.addEventListener('pointercancel', decaleFin);
document.addEventListener('contextmenu', ev => { if (loupeContextuelle(ev)) ev.preventDefault(); });
document.addEventListener('scroll', defileTable, {capture: true, passive: true});

/* Aperçu flottant : suit la souris sur les noms de cartes. */
document.addEventListener('mouseover', ev => {
  const ref = ev.target.closest('[data-card-name], .cardref, [data-name]');
  const nom = ref && (ref.dataset.cardName || (ref.classList.contains('cardref') && ref.textContent) || (ref.dataset.act === 'fiche' && ref.dataset.name));
  if (nom) montrerApercu(nom, ev.clientX, ev.clientY);
});

document.addEventListener('mousemove', ev => {
  if (apercuEl && apercuEl.style.display === 'block') placerApercu(ev.clientX, ev.clientY);
});

document.addEventListener('mouseout', ev => {
  const ref = ev.target.closest('[data-card-name], .cardref, [data-name]');
  if (ref) cacherApercu();
});

/* Saisie dans les champs de recherche et de filtres. */
document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.dataset.archq !== undefined) {
    archRecherche = el.value;
    majListeArchetypes();
    return;
  }
  if (el.dataset.setq !== undefined) {
    setRecherche = el.value;
    majListeSets();
    return;
  }
  if (el.dataset.precons) return filtrePrecons(el);
  if (el.dataset.filtre) {
    /* La frappe va au brouillon : rien n'est appliqué avant « Appliquer ».
       Seul le décompte de la fenêtre suit, il ne coûte que la collection. */
    modifieBrouillon(() => majFiltre(el.dataset.filtre, el.value));
    majResumeFiltres();
    return;
  }
  if (el.dataset.affglisse !== undefined) {
    glisseColonnes(el);
    return;
  }
  /* Les fenêtres du mode de jeu lisent la frappe sans rien ranger avant le bouton. */
  if (el.dataset.comportement !== undefined) return majApercuComportement();
  /* Un objectif de rôle, dans sa fenêtre : la frappe va au brouillon, et rien
     n'est appliqué avant le bouton. La fenêtre n'est pas réécrite — elle
     emporterait le champ qu'on est en train de remplir. */
  if (el.dataset.roleCible) {
    modifieBrouillon(() => reglerCible(el.dataset.roleCible, el.value));
    return;
  }
  /* Le champ de recherche d'une section : seules ses propositions sont
     réécrites, la section entière volerait le curseur qu'on est en train de
     remplir. */
  if (el.dataset.rech) {
    saisieRecherche(el.dataset.rech, el.value);
    return;
  }
  if (el.dataset.recherche) {
    majResultats(el.dataset.recherche);
    return;
  }
  if (el.dataset.cst || el.dataset.cust) {
    const k = el.dataset.cst || el.dataset.cust;
    modifieBrouillon(() => {
      S.custom[k] = el.type === 'checkbox' ? el.checked : (el.type === 'number' ? (parseInt(el.value, 10) || 0) : el.value);
    });
    /* Seul le résumé bouge : réécrire la fenêtre volerait le curseur du
       champ qu'on est en train de régler. */
    if (brouillon) { majResumeFormat(); return; }
    renderAll();
    majResumeFormat();
    return;
  }
  if (el.dataset.clim || el.dataset.lim) {
    const c = el.dataset.clim || el.dataset.lim;
    const s = el.dataset.k || el.dataset.side;
    modifieBrouillon(() => { S.custom.colorLimits[c][s] = parseInt(el.value, 10) || 0; });
    if (brouillon) return;
    renderE();
    return;
  }
  if (el.dataset.cand !== undefined) {
    /* Le plafond des candidats : il ne borne que le catalogue local, jamais
       le chargement paginé par l'API (`S.exploreMax`). */
    modifieBrouillon(() => { S.candidatsMax = Math.max(100, parseInt(el.value, 10) || 0); });
    /* Réécrire la fenêtre volerait le curseur du champ qu'on règle. */
    if (brouillon) return;
    invaliderCandidats();
    refreshSuggestions();
    return;
  }
  /* Les deux fenêtres d'achat : celle du budget, celle d'un deck. Leur saisie
     vit avec elles, comme celle de la synchronisation. */
  if (saisieCube(el)) return;
  if (saisieBudget(el)) return;
  if (saisieDeck(el)) return;
  if (el.dataset.sim) return reglageSimulation(el);
  if (el.dataset.tsalon) return reglageSalon(el);
  if (el.dataset.arret) return caseArret(el);
});

document.addEventListener('change', ev => {
  const el = ev.target;
  /* Un champ numérique de la simulation, quitté : la valeur bornée reparaît —
     on ne repeint pas pendant la frappe, qui perdrait le curseur. */
  if (el.dataset.sim && el.type === 'number') { renderK(); return; }
  /* La section « Synchronisation » : ses champs agissent sur place. */
  if (gestesNuageChange(el)) return;
  /* Les sélecteurs de la fenêtre du générateur de deck. */
  if (gestesStatsChange(el)) return;
  /* Et ceux de la fenêtre d'un cube. */
  if (saisieCube(el)) return;
  if (saisieEpreuve(el)) return;
  /* Les sélecteurs et les cases de la fenêtre d'un deck : ils ne lèvent pas
     d'évènement `input` sur tous les navigateurs. */
  if (saisieDeck(el)) return;
  if (el.dataset.act === 'catNumeriques') {
    modifieBrouillon(() => { S.catalogueNumeriques = !!el.checked; });
    apresReglage(t('reglage.numeriques'));
    return;
  }
  /* Le thème : il agit au clic, et rien n'est à repeindre — les deux palettes
     vivent dans la feuille de style, le navigateur recalcule les couleurs. */
  if (el.dataset.act === 'modeSombre') {
    basculeTheme(el.checked);
    return;
  }
  /* La langue agit au clic, comme le thème : tout se repeint dans l'autre (js/socle/langue.js). */
  if (el.dataset.act === 'langue') {
    changeLangue(el.value);
    return;
  }
  /* La surcouche traduite des cartes : même chose, au clic (js/cartes/cartesFr.js). */
  if (el.dataset.act === 'surcouche') {
    basculeSurcouche('atelier', !!el.checked);
    return;
  }
  if (el.dataset.act === 'toggleRarete') {
    modifieBrouillon(() => basculerRarete(el.dataset.rarete || ''));
    apresReglage(t('reglage.rarete'));
    return;
  }
  if (el.dataset.act === 'filtreLegal') {
    modifieBrouillon(() => { S.filtreLegal = !!el.checked; });
    apresReglage(t('reglage.legalite'));
    return;
  }
  /* La fenêtre « Affichage » d'une liste : ses réglages vont au brouillon, et
     seule la fenêtre se redessine — la liste attend « Appliquer ». C'est le
     seul chemin par lequel une vue, un nombre de colonnes, un groupement ou un
     tri se règle : les menus posés dans les barres agissaient au premier geste
     et repeignaient des centaines de vignettes à chaque essai. */
  if (el.dataset.aff) {
    reglageAffichage(el.dataset.aff, el);
    return;
  }
  if (el.dataset.act === 'format') {
    modifieBrouillon(() => {
      S.format = el.value;
      if (S.format === 'perso') S.custom.commander = fmt().commander;
    });
    apresReglage(t('reglage.format'));
    return;
  }
  if (el.dataset.act === 'chooseCmd') {
    if (el.value) {
      S.commander = el.value;
      renderAll();
      toast(t('reglage.cmdDesigne', {nom: el.value}));
    }
    return;
  }
});

// Fermeture au clic sur l'arrière-plan (backdrop)
const dlgEl = document.getElementById('dlg');
if (dlgEl) {
  /* Une fenêtre de filtres fermée autrement que par « Appliquer » revient
     à l'état d'avant son ouverture, quel qu'ait été le geste. */
  dlgEl.addEventListener('close', () => {
    fermetureBrouillon();
    /* Le toast a pu être glissé dans la fenêtre pour passer au-dessus
       d'elle : refermée, elle l'emporterait hors de vue. */
    const t = document.getElementById('toast');
    if (t && t.parentElement === dlgEl) document.body.appendChild(t);
  });
  dlgEl.addEventListener('click', ev => {
    if (ev.target === dlgEl) {
      const rect = dlgEl.getBoundingClientRect();
      const clickInside = (
        rect.top <= ev.clientY && ev.clientY <= rect.top + rect.height &&
        rect.left <= ev.clientX && ev.clientX <= rect.left + rect.width
      );
      if (!clickInside) {
        closeDialog();
      }
    }
  });
}

/* La molette au-dessus du compteur d'une proposition : elle fait défiler les
   exemplaires plutôt que la page. Le seul endroit où l'atelier retienne la
   molette, et il le dit dans l'infobulle du compteur. */
document.addEventListener('wheel', ev => {
  const el = ev.target.closest && ev.target.closest('[data-molette]');
  if (!el) return;
  ev.preventDefault();
  molletteRecherche(el, ev.deltaY);
}, {passive:false});

/* L'entête s'enroule autrement selon la largeur : sa hauteur est relevée à
   nouveau, sans rien redessiner, pour que les sections gardent la bonne marge
   de défilement. */
window.addEventListener('resize', majHauteurEntete);
window.addEventListener('resize', planifieFleches);

// Clavier : Échap ferme la modale et l'aperçu
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    cacherApercu();
    closeDialog();
  }
  /* Entrée dans un champ de filtre vaut « Appliquer » : la saisie ne
     s'appliquant plus d'elle-même, il faut un geste au clavier. */
  if (ev.key === 'Enter' && ev.target && ev.target.dataset && ev.target.dataset.filtre) {
    ev.preventDefault();
    appliquerFiltres();
  }
  /* Le nom de la copie d'un deck : Entrée vaut « Dupliquer ». */
  if (ev.key === 'Enter' && ev.target && ev.target.dataset && ev.target.dataset.dupnom) {
    ev.preventDefault();
    const oui = document.getElementById('dupOui');
    if (oui) oui.click();
  }
  /* Et de même dans la fenêtre « Budget », dont les deux champs chiffrés
     attendent aussi « Appliquer ». */
  if (ev.key === 'Enter' && ev.target && ev.target.dataset && ev.target.dataset.bud) {
    ev.preventDefault();
    appliquerBudget();
  }
  /* Les flèches, une fiche ouverte : la carte précédente, la suivante — les
     mêmes que les deux boutons de son entête. Un champ de saisie garde ses
     flèches, et la barre d'onglets les siennes : la fiche est modale, elle
     n'a pas le focus en même temps qu'eux. */
  const dlgFiche = document.getElementById('dlg');
  if (dlgFiche && dlgFiche.open && dlgFiche.querySelector('.fiche[data-fiche]')
      && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')
      && !(ev.target && ev.target.closest && ev.target.closest('input, textarea, select'))) {
    ev.preventDefault();
    ficheVoisine(ev.key === 'ArrowLeft' ? -1 : 1);
    return;
  }

  /* La barre d'onglets au clavier, selon le motif « tablist » : les flèches
     parcourent les onglets, Origine et Fin vont aux extrémités, et la page
     suit le focus. La tabulation, elle, n'entre qu'une fois dans la barre. */
  const ongletFocus = ev.target && ev.target.closest && ev.target.closest('#onglets [data-onglet]');
  if (ongletFocus && ['ArrowLeft','ArrowRight','Home','End'].includes(ev.key)) {
    ev.preventDefault();
    const boutons = [...document.querySelectorAll('#onglets [data-onglet]')].filter(b => !b.hidden);
    const i = boutons.indexOf(ongletFocus);
    const j = ev.key === 'Home' ? 0
      : ev.key === 'End' ? boutons.length - 1
      : (i + (ev.key === 'ArrowRight' ? 1 : -1) + boutons.length) % boutons.length;
    activerOnglet(boutons[j].dataset.onglet);
    boutons[j].focus();
  }
});

/* =====================================================================
   DÉMARRAGE DE L'APPLICATION
   ===================================================================== */
function demarrer() {
  initBuiltin();
  if (!storageOK) saveState = 'off';
  else if (localStorage.getItem(STORE_OFF) === '1') saveState = 'desactive';
  else {
    const s = chargerSauvegarde();
    if (s) restore(s);
  }
  /* Le thème d'abord : le petit script de `index.html` a déjà peint la page du
     bon côté, mais la sauvegarde peut porter un autre choix que sa clé. */
  reprendTheme();
  appliqueLangueStatique();
  renderAll();
  loadSymbology();
  reprendreArchetypesEdhrec().then(trouve => {
    if (trouve) renderAll();
    if (archetypesARevoir()) chargerArchetypesEdhrec();
  });
  /* Les sets déjà connus reviennent du cache : un set coché avant le
     rechargement filtre de nouveau sans attendre Scryfall. */
  reprendreSets().then(trouve => { if (trouve) renderAll(); });
  /* Les Game Changers du Commander : la liste revient du cache, et n'est
     redemandée à Scryfall qu'une fois la semaine passée. */
  reprendreGameChangers().then(trouve => {
    if (trouve) renderAll();
    if (gameChangersARevoir()) chargerGameChangers();
  });
  demarrerCatalogue();
  /* Le retour de connexion que l'adresse peut porter, puis un tirage de fond. */
  nuageDemarrer();
  demarreForge();
  /* Les visuels de ses decks, gardés sur l'appareil, une fois l'atelier au calme (js/interface/visuelsLocaux.js). */
  planifieVisuelsDecks(8000);
  if (!rejoindreDepuisAdresse()) chercheTableSauvee();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', demarrer);
} else {
  demarrer();
}
