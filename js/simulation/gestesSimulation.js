/* =====================================================================
   js/simulation/gestesSimulation.js — Les gestes de la section « Simulation »

   Lancer et arrêter un lot, décrire une carte à la main, voir un lot,
   revoir une partie. Branché sur l'aiguillage unique de js/socle/app.js,
   comme tous les gestes.
   ===================================================================== */

function gestesSimulation(act, b) {
  switch (act) {
    case 'simLancer': lanceSimulation(); return true;
    case 'simArreter': arreteSimulation(); return true;
    case 'simAjoutAdv': ajouteAdversaire(); return true;
    case 'simRetirerAdv': retireAdversaire(+b.dataset.i); return true;
    case 'simCollListe': COUV_COLL_OUVERTE[b.dataset.etat] = !COUV_COLL_OUVERTE[b.dataset.etat]; majCouvertureCollection(); return true;
    case 'simComportement': ouvreComportement(b.dataset.carte); return true;
    case 'simCompAppliquer': appliqueComportement(b.dataset.carte); return true;
    case 'simCompEfface': effaceComportement(b.dataset.carte); return true;
    case 'simVoirLot': SIM_RES.vu = b.dataset.lot; renderK(); return true;
    case 'simSupprLot': supprimeLot(b.dataset.lot); renderK(); return true;
    case 'simRevoir': ouvreJournal(b.dataset.lot, +b.dataset.k); return true;
  }
  return false;
}

/* Un réglage de la table : il agit sur-le-champ — rien n'est calculé avant
   « Lancer », il n'y a donc rien à différer.

   Un champ numérique ne repeint rien pendant qu'on tape : la section
   réécrite recréait le champ à chaque frappe, et l'on ne pouvait taper
   qu'un chiffre à la fois. Seul le libellé du bouton « Lancer » suit ; la
   valeur bornée reparaît quand on quitte le champ (`change`, js/socle/app.js). */
function reglageSimulation(t) {
  const c = S.simulation, cle = t.dataset.sim;
  if (cle === 'siege') {
    const i = +t.dataset.i;
    const sieges = configSimulation().sieges.slice();
    sieges[i] = t.value;
    c.sieges = sieges.filter(Boolean);
  } else if (t.type === 'checkbox') c[cle] = t.checked;
  else if (cle === 'niveauIA') c[cle] = t.value.trim();
  else if (t.type === 'number') {
    c[cle] = +t.value;
    scheduleSave();
    majBoutonLancer();
    return;
  }
  else c[cle] = +t.value;
  renderK();
  scheduleSave();
  /* Le graphe change de lecture : toutes les cartes sont relues. */
  if (cle === 'grapheForge') { relisGraphe(); majForgeUI(); }
}

/* Le libellé du bouton « Lancer », réécrit sur place. */
function majBoutonLancer() {
  const b = document.getElementById('simLancer');
  if (b) b.textContent = t('simSec.lancer', {n: configSimulation().parties});
}
