/* =====================================================================
   js/socle/espaces.js — Les cinq espaces de l'atelier

   Neuf onglets à plat ne tenaient pas dans une barre : sur un téléphone,
   quatre restaient cachés derrière un défilement que rien ne signalait. Ils
   se rangent désormais en cinq espaces — Collection, Decks, Construire,
   Suggestions, Jouer —, et un espace qui porte plusieurs vues les montre en
   sous-onglets sous l'entête.

   Les vues restent la seule vérité : `S.onglet` en nomme une,
   `activerOnglet()` (js/interface/entete.js) l'ouvre, la sauvegarde la retient. Un
   espace n'est qu'un regroupement de vues, déduit de celle qui est ouverte :
   rien de neuf ne se sauvegarde, et une sauvegarde d'hier s'ouvre telle
   quelle.

   La simulation — le deck en cours contre des adversaires, des centaines de
   fois — se range sous « Construire », à côté de l'analyse : c'est un outil
   pour juger le deck qu'on bâtit. « Jouer » ne porte plus que la nouvelle
   partie, où l'on s'assoit soi-même à la table.

   « Jouer » n'a qu'une vue. « Decks » en a cinq : « Mes decks » et « Externes »
   — un deck qu'on bascule de l'une à l'autre quitte l'écran, et le message qui
   suit le geste dit où il est allé —, puis deux listes où en trouver,
   « Préconstruits » et « EDHREC », enfin les cubes, qu'on drafte (js/cube/).
   ===================================================================== */

const ESPACES = {
  collection:  {icone:'library',   vues:['collection', 'statistiques', 'wishlist']},
  decks:       {icone:'layers',    vues:['decks', 'externes', 'precons', 'cedh', 'cubes']},
  construire:  {icone:'hammer',    vues:['deck', 'analyse', 'simulation']},
  suggestions: {icone:'lightbulb', vues:['graphe', 'edhrec', 'catalogue']},
  jouer:       {icone:'swords',    vues:['jouer']}
};
const CLES_ESPACES = Object.keys(ESPACES);

/* La dernière vue ouverte dans chaque espace : revenir à « Suggestions »
   rouvre EDHREC si c'est là qu'on l'avait quitté. Comme le défilement de
   chaque page (`POS_ONGLETS`), c'est le fil d'une lecture et non un réglage :
   rien n'en est conservé d'une séance à l'autre. */
const DERNIERE_VUE = {};

/* L'espace qui porte une vue. */
function espaceDe(cle) {
  return CLES_ESPACES.find(e => ESPACES[e].vues.includes(cle)) || CLES_ESPACES[0];
}

/* Ouvrir un espace, c'est ouvrir sa dernière vue, ou la première. */
function activerEspace(e) {
  const esp = ESPACES[e];
  if (!esp) return;
  const vue = esp.vues.includes(DERNIERE_VUE[e]) ? DERNIERE_VUE[e] : esp.vues[0];
  activerOnglet(vue);
}

/* La barre des espaces et la rangée des sous-onglets suivent la vue ouverte.
   Comme la barre des onglets, rien ne se réécrit : des attributs changent, et
   le focus reste sur le bouton qu'on vient de presser. */
function renderEspaces() {
  const courant = espaceDe(S.onglet);
  DERNIERE_VUE[courant] = S.onglet;
  document.querySelectorAll('#espaces [data-espace]').forEach(b => {
    if (b.dataset.espace === courant) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const vues = ESPACES[courant].vues;
  document.querySelectorAll('#onglets [data-onglet]').forEach(b => {
    b.hidden = !vues.includes(b.dataset.onglet);
  });
  /* Un espace d'une seule vue n'a pas de sous-onglets : la rangée disparaît,
     et l'entête regagne sa hauteur. */
  const barre = document.getElementById('onglets');
  if (barre) barre.hidden = vues.length < 2;
  majPointsEspaces();
  poseIcones();
  /* La rangée des sous-onglets paraît ou disparaît : la hauteur de l'entête,
     dont les sections tiennent compte en défilant, change avec elle. */
  if (typeof majHauteurEntete === 'function') majHauteurEntete();
}

/* Le point d'un espace : une de ses vues travaille ou a vieilli pendant qu'on
   regarde ailleurs. Il reprend les deux points que `signalerTravail()`
   (js/socle/rendu.js) et `marqueOngletsPerimes()` (js/socle/differe.js) posent sur les
   sous-onglets — lesquels sont cachés quand on est dans un autre espace. */
function majPointsEspaces() {
  const courant = espaceDe(S.onglet);
  document.querySelectorAll('#espaces [data-espace]').forEach(b => {
    const e = b.dataset.espace;
    const sous = ESPACES[e].vues.map(v => document.querySelector(`#onglets [data-onglet="${v}"]`)).filter(Boolean);
    const ailleurs = e !== courant;
    b.classList.toggle('travaille', ailleurs && sous.some(s => s.classList.contains('travaille')));
    b.classList.toggle('perime', ailleurs && !b.classList.contains('travaille') && sous.some(s => s.classList.contains('perime')));
  });
}

/* Sur un téléphone, les décomptes de l'entête — le deck, les couleurs, le
   format, le budget, les filtres — se replient derrière un bouton : déplié,
   l'entête mangeait un quart de l'écran avant la première carte. Le pli
   n'est pas un réglage : il ne se sauvegarde pas, et l'entête s'ouvre replié. */
function basculeResumeEntete() {
  const entete = document.getElementById('topHeader');
  const bouton = document.getElementById('btnResume');
  if (!entete || !bouton) return;
  const ouvert = !entete.classList.contains('resume-ouvert');
  entete.classList.toggle('resume-ouvert', ouvert);
  bouton.setAttribute('aria-expanded', String(ouvert));
  majHauteurEntete();
}
