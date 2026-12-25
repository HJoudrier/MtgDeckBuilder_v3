/* =====================================================================
   js/cube/epreuve.js — Mettre un cube à l'épreuve : des drafts de bots, puis des duels

   Personne ne s'assoit : à chaque siège, un bot drafte et reçoit son deck de
   quarante cartes, par les mêmes fonctions que le draft qu'on joue. Puis chaque
   deck affronte tous les autres de sa table, plusieurs fois, en commençant à son
   tour. Plusieurs drafts de suite, parce qu'un seul ne montre qu'une façon dont
   les cartes sont tombées.

   Le travail se fait dans la page, par tranches, comme un lot de simulation
   (js/simulation/simulation.js). Il ne touche ni au draft en cours, ni aux decks
   de l'atelier. Arrêté, il garde ce qui a été joué.
   ===================================================================== */

const EPREUVE = {cle: '', nom: '', etat: '', fait: 0, total: 0, arret: false, debut: 0, message: null};
const EPREUVE_TOURS = 25;

const epreuveEnCours = () => EPREUVE.etat !== '';

/* Le nombre de parties d'une épreuve : chaque paire de decks de chaque table, `parties` fois. */
const partiesEpreuve = r => r.drafts * r.parties * r.joueurs * (r.joueurs - 1) / 2;

/* Un draft où tous les sièges sont des bots. Il rend la main entre deux prises : huit bots qui lisent quinze cartes chacun se sentent. */
async function draftDeBots(cartes, joueurs, graine) {
  const d = {graine, manche: 0, fini: false, boosters: boostersDraft(cartes, joueurs, graine), sieges: Array.from({length: joueurs}, () => ({choix: []}))};
  while (!d.fini && !EPREUVE.arret) { tourDraft(d); await rendMain(); }
  return d;
}

/* Un deck prêt à jouer, et le nom que le cube donne à chacune de ses cartes : le moteur, lui, les nomme d'après leur fiche. */
function siegeEpreuve(x) {
  const noms = new Map();
  x.cartes.forEach(([n]) => { const f = ficheParNom(n); if (f) noms.set(f.nom, n); });
  const reserve = reserveDuDeck({deck: new Map(x.cartes), sideboard: new Map(x.reserve), commander: null});
  return {noms, siege: siegeDepuisListe(x.couleurs.join(''), 'limite', x.cartes, [], undefined, undefined, reserve)};
}

/* Une partie entre deux sièges, le premier de la liste commençant. `null` si l'on a arrêté en route. */
async function joueDuel(sieges, graine, niveau) {
  const h = creePartie({graine, premier: 0, plafondTours: EPREUVE_TOURS, sieges});
  const agents = sieges.map((_, k) => agentNiveau(niveau, graine, k)), horloge = () => performance.now();
  let r = 'pause';
  while (r === 'pause') {
    if (EPREUVE.arret) return null;
    r = avance(h, agents, 25, horloge);
    await rendMain();
  }
  return h.P;
}

/* Les duels d'un draft : un tour complet de la table, puis un autre. Arrêtée au
   milieu, l'épreuve a ainsi fait jouer chaque deck à peu près autant. */
async function dueleDraft(E, decks, graine) {
  const sieges = decks.map(siegeEpreuve), d = E.drafts[E.drafts.length - 1];
  sieges.forEach(s => noteCouvertureEpreuve(E, s));
  let g = 0;
  for (let tour = 0; tour < E.reglages.parties; tour++) {
    for (const duel of d.duels) {
      const [i, j] = duel, ordre = (tour + i + j) % 2 ? [j, i] : [i, j];
      const P = await joueDuel(ordre.map(k => sieges[k].siege), brasse(graine, ++g), E.reglages.niveau);
      if (!P) return;
      notePartieEpreuve(E, P, duel, ordre, ordre.map(k => sieges[k].noms));
      EPREUVE.fait++;
      majProgresEpreuve();
    }
  }
}

/* Les cartes dont ni l'atelier ni l'archive n'ont le texte se demandent d'abord : sans lui, le moteur ne les jouerait pas. */
async function prepareCartesEpreuve(c) {
  await chargeSimCartes();
  const manquants = c.cartes.filter(n => !ficheParNom(n));
  if (!manquants.length) return;
  EPREUVE.message = msg('simu.scryfall', {n: manquants.length});
  majProgresEpreuve();
  await chercheFichesScryfall(manquants);
}

async function deroulEpreuve(cle, reglages, graine) {
  const c = S.cubes[cle], cartes = c.cartes.slice(), E = epreuveNeuve(c, reglages, graine);
  await prepareCartesEpreuve(c);
  for (let k = 0; k < reglages.drafts && !EPREUVE.arret; k++) {
    const g = brasse(graine, k + 1);
    EPREUVE.etat = 'drafte';
    EPREUVE.message = msg('epreuve.drafte', {k: k + 1, n: reglages.drafts});
    majProgresEpreuve();
    const d = await draftDeBots(cartes, reglages.joueurs, g);
    if (EPREUVE.arret) break;
    const decks = d.sieges.map(s => deckDraft(s.choix));
    noteDraftEpreuve(E, d, decks);
    EPREUVE.etat = 'joue';
    await dueleDraft(E, decks, g);
  }
  E.arrete = EPREUVE.arret;
  /* Le cube a pu être supprimé pendant ce temps, et une épreuve sans partie n'apprend rien. */
  if (!E.parties || !S.cubes[cle]) return null;
  rangeEpreuve(cle, E);
  return E;
}

/* Lancer l'épreuve du cube `cle`. Une seule à la fois, et jamais en même temps qu'un lot de simulation : elles se partageraient le même temps. */
async function lanceEpreuve(cle, reglages, graine) {
  const c = S.cubes[cle];
  if (!c || c.cartes.length < reglages.joueurs * DRAFT_BOOSTERS * DRAFT_CARTES) return;
  if (epreuveEnCours() || SIM.etat === 'encours' || SIM.etat === 'prepare') { toast(t('epreuve.occupe')); return; }
  Object.assign(EPREUVE, {cle, nom: c.nom, etat: 'prepare', fait: 0, total: partiesEpreuve(reglages), arret: false, debut: Date.now(), message: msg('simu.preparation')});
  vueCube('epreuve', cle);
  signalerTravail('secS', true, t('epreuve.titre', {nom: c.nom}));
  let E = null;
  try { E = await deroulEpreuve(cle, reglages, graine == null ? Date.now() >>> 0 : graine); } catch (e) {
    console.error(e);
    toast(t('epreuve.echec'));
  } finally {
    EPREUVE.etat = '';
    signalerTravail('secS', false);
    renderS();
  }
  if (E) toast(t('epreuve.finie', {nom: c.nom, n: E.parties}));
}

function arreteEpreuve() { if (epreuveEnCours()) EPREUVE.arret = true; }
