/* =====================================================================
   js/simulation/simulation.js — Un lot de parties, par tranches

   Le lot se joue dans la page — un Worker ne se lance pas depuis
   `file://` —, par tranches de vingt-cinq millisecondes : le pilote rend la
   main au milieu d'une partie quand son budget est épuisé
   (`avance()`, js/jeu/jeuPilote.js), et la page se repeint entre deux. La main
   est rendue par un `MessageChannel` et non par `setTimeout` : un onglet en
   arrière-plan ralentit les minuteries enchaînées à une par seconde, pas
   les messages.

   Les places tournent d'une partie à l'autre, si bien que chaque deck
   commence autant de fois ; la graine de la partie g ne dépend que de la
   graine du lot et de g, si bien que deux decks testés sur la même table
   affrontent les mêmes mélanges — des comparaisons appariées.
   ===================================================================== */

const MOTEUR_V = 'm1-c' + COMPILO_V + '-ia' + IA_V;
const SIM = {etat: '', fait: 0, total: 0, arret: false, debut: 0, message: ''};

function rendMain() {
  return new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => ok(); c.port2.postMessage(0); });
}

/* Les bornes des réglages d'un lot. Un lot de cent mille parties se joue
   par tranches comme les autres et s'arrête d'un bouton ; les tours, eux,
   ne sont qu'un plafond — une partie s'arrête d'elle-même bien avant. */
const SIM_PARTIES_MAX = 99999;
const SIM_TOURS_MAX = 999;
const SIM_ADVERSAIRES_MAX = 5;

/* La configuration du lot, bornée et complétée. Le deck testé est le deck
   en cours : la simulation vit sous « Construire », à côté de l'analyse, et
   juge le deck qu'on y bâtit. Les adversaires s'ajoutent un à un ; un
   adversaire dont le deck a disparu est simplement oublié. */
function configSimulation() {
  const c = S.simulation;
  const deck = S.deckActif;
  const sieges = (c.sieges || []).filter(sourceExiste).slice(0, SIM_ADVERSAIRES_MAX);
  return {deck, nbJoueurs: sieges.length + 1, sieges, parties: Math.max(1, Math.min(SIM_PARTIES_MAX, +c.parties || 100)),
    graine: (+c.graine || 1) >>> 0, plafond: Math.max(5, Math.min(SIM_TOURS_MAX, +c.plafond || 25)),
    niveau: NIVEAUX_IA.includes(c.niveauIA) ? c.niveauIA : NIVEAUX_IA[0]};
}

/* Ce qui empêche de lancer, en une phrase, ou rien. */
function obstacleSimulation(cfg) {
  if (!S.decks[cfg.deck] || !S.decks[cfg.deck].deck.size) return t('simu.deckVide');
  if (!cfg.sieges.length) return t('simu.aucunAdversaire');
  if (cfg.sieges.some(sourceVide)) return t('simu.siegeVide');
  return '';
}

/* La table d'une partie : le deck assis à chaque siège. */
function placesPartie(N, g) {
  const rot = g % N;
  return Array.from({length: N}, (_, k) => (k + rot) % N);
}

function graineDePartie(graine, g) { return brasse(graine, g + 1); }

function majProgressionSim() {
  const b = document.getElementById('simBarre'), el = document.getElementById('simTexte');
  const part = SIM.total ? SIM.fait / SIM.total : 0;
  if (b) b.style.width = Math.round(part * 100) + '%';
  if (el) el.textContent = SIM.etat === 'prepare' ? t(SIM.message)
    : t('simu.progres', {fait: SIM.fait, total: SIM.total, pct: pctAna(part), s: Math.round((Date.now() - SIM.debut) / 1000)});
}

/* Lancer un lot. Une erreur de préparation ne doit pas laisser la section
   figée sur « préparation » : elle est dite, et la table rendue. */
async function lanceSimulation() {
  if (SIM.etat === 'encours' || SIM.etat === 'prepare') return;
  if (epreuveEnCours()) { toast(t('epreuve.occupe')); return; }
  try { await joueLot(); } catch (e) {
    SIM.etat = 'erreur';
    signalerTravail('secK', false);
    toast(t('simu.echec', {erreur: e && e.message ? e.message : String(e)}));
    renderK();
  }
}

async function joueLot() {
  const cfg = configSimulation();
  const obstacle = obstacleSimulation(cfg);
  if (obstacle) { toast(obstacle); return; }
  Object.assign(SIM, {etat: 'prepare', fait: 0, total: 0, arret: false, debut: Date.now(), message: msg('simu.preparation')});
  renderK();
  await chargeSimCartes();
  const manquants = nomsManquants(cfg);
  if (manquants.length) {
    SIM.message = msg('simu.scryfall', {n: manquants.length});
    majProgressionSim();
    await chercheFichesScryfall(manquants);
  }
  const sieges = [siegeDeck(cfg.deck), ...cfg.sieges.map(siegeSource)];
  const N = sieges.length, total = Math.ceil(cfg.parties / N) * N;
  Object.assign(SIM, {etat: 'encours', total, debut: Date.now()});
  renderK();
  signalerTravail('secK', true, t('simu.enCours'));
  const recs = [], serie = nouvelleSerie(N), horloge = () => performance.now();
  let g = 0, h = null, agents = null, places = null;
  while (g < total && !SIM.arret) {
    if (!h) {
      places = placesPartie(N, g);
      const graine = graineDePartie(cfg.graine, g);
      h = creePartie({graine, premier: 0, plafondTours: cfg.plafond, series: true, sieges: places.map(t => sieges[t])});
      agents = places.map((_, k) => agentNiveau(cfg.niveau, graine, k));
    }
    const r = avance(h, agents, 25, horloge);
    if (r === 'finie' || r === 'erreur') {
      recs.push(mesuresPartie(h.P, places, g));
      cumuleSerie(serie, h.P, places);
      h = null; g++; SIM.fait = g;
      majProgressionSim();
    }
    await rendMain();
  }
  terminerLot(cfg, sieges, recs, serie);
}

/* Ranger le lot qui vient de finir, ou d'être arrêté. */
function terminerLot(cfg, sieges, recs, serie) {
  signalerTravail('secK', false);
  const arrete = SIM.arret;
  SIM.etat = arrete ? 'arrete' : 'fini';
  if (recs.length) {
    const terrains = sieges[0].cartes.filter(c => c.def.types.includes('land')).map(c => c.def.nom);
    const lot = {id: 'l-' + Date.now().toString(36), date: Date.now(), moteur: MOTEUR_V,
      deck: cfg.deck, deckNom: S.decks[cfg.deck].nom, sigDeck: signatureDeck(cfg.deck),
      adversaires: cfg.sieges.slice(), advNoms: cfg.sieges.map(nomDeSiege),
      sigAdv: cfg.sieges.map(signatureSource), sigComp: signatureComportements(),
      nbJoueurs: sieges.length, graine: cfg.graine, plafond: cfg.plafond, niveau: cfg.niveau, arrete,
      couvertures: sieges.map(s => ({taux: s.couverture.taux, injouable: s.couverture.injouable, manquantes: s.manquantes.length})),
      fiabilite: fiabilite(sieges.map(s => s.couverture)),
      resume: {...agrege(recs, sieges.length, terrains), series: resumeSerie(serie)},
      parties: recs.map(r => [r.g, r.pos, r.res, r.gagnant, r.rondes])};
    ajouteLot(lot);
    toast(t('simu.fini', {n: recs.length, pct: pctAna(lot.resume.taux)}));
  }
  renderK();
}

function arreteSimulation() { if (SIM.etat === 'encours') SIM.arret = true; }

/* Rejouer une partie d'un lot, journal ouvert. `null` si le lot est
   périmé : la même graine ne rejouerait plus la même partie. */
function rejouePartie(lot, k) {
  if (lotPerime(lot)) return null;
  const [g] = lot.parties[k];
  const sieges = [siegeDeck(lot.deck), ...lot.adversaires.map(siegeSource)];
  const N = sieges.length, places = placesPartie(N, g), graine = graineDePartie(lot.graine, g);
  const P = joueJusquauBout({graine, premier: 0, plafondTours: lot.plafond, journal: true,
    sieges: places.map(t => sieges[t])}, places.map((_, s) => agentNiveau(lot.niveau || NIVEAUX_IA[0], graine, s)));
  return {P, places, noms: sieges.map(s => s.nom)};
}
