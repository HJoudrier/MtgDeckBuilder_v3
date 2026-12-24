/* =====================================================================
   js/table/gestesTable.js — Les gestes de la table interactive

   Le salon, la partie, les arrêts : branchés sur l'aiguillage unique de
   js/socle/app.js, comme tous les gestes de l'atelier.
   ===================================================================== */

function gestesTable(act, b) {
  const i = b && b.dataset.i != null ? +b.dataset.i : null;
  switch (act) {
    case 'tOuvrirSalon': ouvreSalon(); return true;
    case 'tAjoutIA': ajouteSiegeIA(); return true;
    case 'tSupprSiege': retireSiege(i); return true;
    case 'tCommencer': commenceDepuisSalon(); return true;
    case 'tQuitter': quitteTable(); return true;
    case 'tCarte': TABLE.loupe = null; clicCarte(+b.dataset.id); return true;
    case 'tJoueur': clicJoueur(+b.dataset.j); return true;
    case 'tAction': TABLE.loupe = null; repondsTable(i); return true;
    case 'tUn': repondsTable(i); return true;
    case 'tChoix': { const q = TABLE.question; if (q) basculeChoix(q, selDe(q), i); return true; }
    case 'tValider': valideTable(); return true;
    case 'tPasserTour': passeTour(); return true;
    case 'tGrise': return true;
    case 'tAnnuler': annuleTable(); return true;
    case 'tDecale': basculeDecale(); return true;
    case 'tSuite': if (TABLE.suite) TABLE.suite(); return true;
    case 'tTour': faitTour(); return true;
    case 'tPileCarte': touchePile(i, +b.dataset.id); return true;
    case 'tPileCran': regardePile(i); return true;
    case 'tPileSommet': regardePile(0); return true;
    case 'tReposer': reposeCarte(); return true;
    case 'tSurcouche': basculeSurcouche('table', b.dataset.d === '1'); return true;
    case 'tEffet': basculeEffet(b.dataset.d); return true;
    case 'tDef': if (TABLE.question) { selDe(TABLE.question).def = i; renduTable(); } return true;
    case 'tAttTous': attaqueTous(); return true;
    case 'tAttAucun': if (TABLE.question) { selDe(TABLE.question).paires.clear(); renduTable(); } return true;
    case 'tRetirePaire': if (TABLE.question) { selDe(TABLE.question).paires.delete(i); TABLE.loupe = null; renduTable(); } return true;
    case 'tBloque': if (TABLE.question && TABLE.question.q === 'bloqueurs') posePaire(TABLE.question, i, +b.dataset.a); return true;
    case 'tFermeLoupe': TABLE.loupe = null; renduTable(); return true;
    case 'tFaceLoupe': TABLE.loupeDos = TABLE.loupeDos === TABLE.loupe ? null : TABLE.loupe; renduTable(); return true;
    case 'tPanneau': ouvrePanneau(+b.dataset.j); return true;
    case 'tBilan': ouvreBilan(true); return true;
    case 'tBilanTour': regleTourBilan(i); return true;
    case 'tBilanChiffres': TABLE.bilanChiffres = !TABLE.bilanChiffres; renduTable(); return true;
    case 'tFermeBilan': ouvreBilan(false); return true;
    case 'tEtapes': ouvrePanneau('etapes'); return true;
    case 'tFermePanneau': ouvrePanneau(null); return true;
    case 'tZone': TABLE.panneau = null; TABLE.zone = {j: +b.dataset.j, z: b.dataset.z}; renduTable(); return true;
    case 'tFermeZone': TABLE.zone = null; renduTable(); return true;
    case 'tMenu': TABLE.menu = true; renduTable(); return true;
    case 'tFermeMenu': TABLE.menu = null; renduTable(); return true;
    case 'tQuitterDemande': TABLE.menu = 'quitter'; renduTable(); return true;
    case 'tDisposition': choisitDisposition(b.dataset.d); return true;
    case 'tVitesse': if (VITESSES[b.dataset.d]) { S.table.vitesse = b.dataset.d; scheduleSave(); renduTable(); } return true;
    case 'tLiens': if (LIENS_TABLE.includes(b.dataset.d)) { S.table.liens = b.dataset.d; scheduleSave(); renduTable(); } return true;
    case 'tMana': choisitPaiementMana(b.dataset.d === '1'); return true;
    case 'tPage': montrePage(i); return true;
    case 'tDeplie': TABLE.deplie = TABLE.deplie === +b.dataset.j ? null : +b.dataset.j; renduTable(); return true;
    case 'tJournal': ouvreJournalTable(); return true;
    case 'tArrets': TABLE.menu = null; TABLE.panneau = null; renduTable(); ouvreArrets(); return true;
    case 'tArretsDefaut': arretsDefaut(); return true;
    case 'tAppliquerArrets': appliqueArrets(); return true;
    case 'tAjoutInvite': ajouteInvite(); return true;
    case 'tRelier': relieCode(b.dataset.cle); return true;
    case 'tReprise': repriseInvite(b.dataset.cle); return true;
    case 'tConfier': confieInvite(b.dataset.cle); return true;
    case 'tRejoindre': ouvreRejoindre(null); return true;
    case 'tPret': pret(); return true;
    case 'tLienOffre': lienOffreColle(); return true;
    case 'tReprendre': reprendTable(); return true;
  }
  return false;
}

/* Une disposition choisie au menu : retenue pour les parties suivantes. */
function choisitDisposition(d) {
  if (!DISPOSITIONS[d]) return;
  S.table.disposition = d;
  TABLE.menu = null;
  scheduleSave();
  renduTable();
}

/* Mon siège paie-t-il son mana à la main ? La partie en cours le dit ; à défaut, le réglage. */
function manuelMoi() {
  const m = TABLE.vue && TABLE.vue.joueurs[TABLE.vue.moi];
  return m ? !!m.manuel : !!S.table.paiementManuel;
}

/* Le paiement du mana choisi au menu : retenu pour les parties suivantes, et appliqué à
   celle-ci si la priorité est à nous — le réglage est une réponse du moteur
   (js/jeu/jeuManaManuel.js), qu'on ne peut donner qu'à cette question. */
function choisitPaiementMana(manuel) {
  S.table.paiementManuel = manuel;
  scheduleSave();
  const q = TABLE.question;
  const i = q && q.q === 'priorite' ? q.options.findIndex(a => a.k === 'reglage' && a.manuel === manuel) : -1;
  TABLE.menu = null;
  if (i >= 0) repondsTable(i); else renduTable();
}

/* « Passer jusqu'à mon tour », sur l'hôte comme depuis un invité. */
function passeTour() {
  if (TABLE.menu) { TABLE.menu = null; renduTable(); }
  if (TABLE.role === 'hote') passeJusquaMonTour(TABLE.moi);
  else if (typeof envoiePasseTour === 'function') envoiePasseTour();
}

/* Le journal de la partie en cours, en grand. */
function ouvreJournalTable() {
  const lignes = journalTableLignes();
  openDialog(t('table.journal'), `<div class="sim-journal">${lignes.map(l => estLigneTour(l)
    ? `<div class="sim-journal-titre">${esc(t(l.txt))}</div>`
    : `<div class="small"><span class="muted mono">${esc(NOMS_ETAPES[l.e] || l.e || '')}</span> ${esc(t(l.txt))}</div>`).join('')}</div>`, null, true);
  const j = document.querySelector('#dlgBody .sim-journal');
  if (j) j.scrollTop = j.scrollHeight;
}
