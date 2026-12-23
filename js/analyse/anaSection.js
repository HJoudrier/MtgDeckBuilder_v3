/* =====================================================================
   js/analyse/anaSection.js — L'onglet Analyse

   Tout ce qu'on peut dire du deck ouvert, sur une seule page : la synthèse,
   le palier, la courbe et les types, les couleurs, les mains de départ, la
   mise en place, les familles de capacités, les rôles, la synergie et le
   prix. Le **deck entier** est analysé — la liste principale, sans la réserve
   ni l'étude — et les filtres de l'en-tête n'y changent rien : masquer les
   terrains rendrait absurde chaque probabilité de main.

   Comme la page des simulations, celle-ci ne se calcule que sous les yeux :
   hors de vue, `renderN()` note seulement qu'elle a vieilli, et
   `activerOnglet()` la repeint en y arrivant. Les parties d'essai, le plus
   long, sont gardées tant que le deck ne change pas (js/analyse/anaTirages.js).
   ===================================================================== */

let ANA_PERIME = true;

const ANA_BLOCS = pairesTraduites(['synthese', 'palier', 'courbe', 'couleurs', 'mains', 'miseenplace', 'familles', 'roles', 'synergie', 'prix'], 'ana.sommaire.');

/* Le contexte de l'analyse, bâti une fois par rendu : chaque bloc y lit ce
   qu'il lui faut, et rien n'est compté deux fois. */
function contexteAnalyse() {
  const entries = deckEntries();
  const {cartes:lib, commandant:cmd} = bibliothequeAnalyse();
  const sorts = entries.filter(e => !e.card.isLand);
  const qte = sorts.reduce((a, e) => a + e.qty, 0);
  const jugees = [...new Map(lib.filter(c => !c.isLand).map(c => [c.name, c])).values()];
  if (cmd) jugees.push(cmd);
  const achats = aAcheter();
  const b = bilanMana();
  return {
    entries, lib, cmd, jugees,
    taille: deckSize(),
    terrains: entries.filter(e => e.card.isLand).reduce((a, e) => a + e.qty, 0),
    accelerateurs: b.accelerateurs,
    cmcMoyen: qte ? sorts.reduce((a, e) => a + e.card.cmc * e.qty, 0) / qte : 0,
    cmcMedian: medianePonderee(sorts.map(e => [e.card.cmc, e.qty])),
    valeur: entries.reduce((a, e) => a + (e.card.price || 0) * e.qty, 0),
    aAcheter: achats.reduce((a, l) => a + l.total, 0),
    nbAAcheter: achats.reduce((a, l) => a + l.qty, 0),
    sim: miseEnPlaceDuDeck(lib, cmd),
    mains: analyseMains(lib),
    palier: fmt().commander ? estimePalier() : null,
    syn: analyseSynergie(),
    interaction: profilInteraction()
  };
}

function anaSommaire() {
  return `<nav class="ana-sommaire" aria-label="${t('ana.sommaire')}">${ANA_BLOCS
    .filter(([id]) => id !== 'palier' || fmt().commander)
    .map(([id, lib]) => `<button type="button" class="pill" data-act="anaAller" data-cible="ana-${id}">${lib}</button>`).join('')}</nav>`;
}

function anaPage(A) {
  const f = fmt();
  return `${anaSommaire()}
    ${anaBloc('synthese', t('ana.synthese'), esc(t('ana.syntheseAide', {format: f.label})), anaSynthese(A))}
    ${f.commander ? anaBloc('palier', t('ana.palier'), t('ana.palierAide'), anaPalierVue(A.palier)) : ''}
    ${anaBloc('courbe', t('ana.courbe'), t('ana.courbeAide'), anaCourbe(A))}
    ${anaBloc('couleurs', t('ana.couleurs'), t('ana.couleursAide'), anaCouleurs(A))}
    ${anaBloc('mains', t('ana.mains'), t('ana.mainsAide'), anaMains(A))}
    ${anaBloc('miseenplace', t('ana.miseEnPlace'), t('ana.miseEnPlaceAide'), anaMiseEnPlace(A))}
    ${anaBloc('familles', t('ana.familles'), t('ana.famillesAide'), anaFamillesVue())}
    ${anaBloc('roles', t('ana.roles'), '', `${anaRolesVue()}<h4 class="ana-h4">${t('ana.motsCles')}</h4>${anaMotsClesVue()}<h4 class="ana-h4">${t('ana.interaction')}</h4>${anaInteractionVue()}`)}
    ${anaBloc('synergie', t('ana.synergie'), t('ana.synergieAide'), anaSynergieVue(A.syn))}
    ${anaBloc('prix', t('ana.prix'), t('ana.prixAide'), anaPrix(A))}`;
}

function renderN() {
  const corps = document.getElementById('bodyN'), indice = document.getElementById('hintN');
  if (!corps) return;
  const n = deckSize();
  if (indice) indice.textContent = n ? t('ana.indice', {nom: deckCourant().nom || t('ana.deckOuvert'), n}) : t('ana.deckVide');
  if (S.onglet !== 'analyse') { ANA_PERIME = true; return; }
  ANA_PERIME = false;
  if (!n) {
    corps.innerHTML = `<div class="empty">${t('ana.vide')}</div>`;
    return;
  }
  const ancre = releveAncre();
  corps.innerHTML = anaPage(contexteAnalyse());
  restaureAncre(ancre);
}

/* La page a vieilli pendant qu'on regardait ailleurs : on la repeint avant de
   la montrer, pour que le défilement retrouvé tombe sur la page finale. */
function rattraperAnalyse() {
  if (ANA_PERIME && S.onglet === 'analyse') renderN();
}

/* Le sommaire mène à un bloc ; l'entête collante ne doit pas le couvrir. */
function allerVersBlocAnalyse(id) {
  const el = document.getElementById(id);
  if (!el || typeof window === 'undefined') return;
  const entete = document.getElementById('topHeader');
  const marge = entete ? entete.getBoundingClientRect().height + 8 : 0;
  window.scrollTo({top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - marge), behavior:'smooth'});
}
