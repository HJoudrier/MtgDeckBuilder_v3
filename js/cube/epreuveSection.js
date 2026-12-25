/* =====================================================================
   js/cube/epreuveSection.js — L'épreuve d'un cube à l'écran

   Pendant qu'elle se joue, son avancement ; ensuite, ce qu'elle dit du cube :
   les couleurs, les paires, les cartes, puis chaque draft et ses decks. Un écart
   ne se dit que s'il dépasse sa marge : le reste est du hasard, et s'écrit ainsi.
   ===================================================================== */

/* Combien de cartes on montre à chaque bout du classement, et parmi les délaissées. */
const EPREUVE_CARTES = 10, EPREUVE_DELAISSEES = 24;

const texteProgresEpreuve = () => {
  const ecoule = (Date.now() - EPREUVE.debut) / 1000, reste = EPREUVE.fait >= 10 ? ecoule / EPREUVE.fait * (EPREUVE.total - EPREUVE.fait) : null;
  return [EPREUVE.etat === 'joue' ? '' : t(EPREUVE.message), t('epreuve.progres', {fait: EPREUVE.fait, total: EPREUVE.total}),
    reste == null ? '' : reste < 60 ? t('epreuve.resteMoins') : t('epreuve.reste', {n: Math.round(reste / 60)})].filter(Boolean).join(' · ');
};

/* L'avancement s'écrit sur place : repeindre la page à chaque partie ferait clignoter tout le reste. */
function majProgresEpreuve() {
  const barre = document.getElementById('epreuveBarre'), texte = document.getElementById('epreuveTexte');
  if (barre) barre.value = EPREUVE.total ? EPREUVE.fait / EPREUVE.total : 0;
  if (texte) texte.textContent = texteProgresEpreuve();
}

const progresEpreuveHTML = () => `<div class="sim-bloc"><p id="epreuveTexte">${esc(texteProgresEpreuve())}</p>
    <progress id="epreuveBarre" class="epreuve-barre" max="1" value="${EPREUVE.total ? EPREUVE.fait / EPREUVE.total : 0}" aria-label="${esc(t('epreuve.avancement'))}"></progress>
    <p class="small muted">${t('epreuve.pendant')}</p>
    <button type="button" class="btn" data-act="epreuveArrete">${t('simSec.arreter')}</button></div>`;

/* L'épreuve qui se joue, rappelée en tête de la liste et des cubes. */
function rappelEpreuveHTML() {
  if (!epreuveEnCours()) return '';
  return `<div class="cube-rappel"><span>${esc(t('epreuve.rappel', {nom: EPREUVE.nom}))}</span>
    <button type="button" class="btn sm" data-act="epreuveVoir" data-cube="${esc(EPREUVE.cle)}">${t('epreuve.suivre')}</button></div>`;
}

const tauxEpreuveHTML = x => x.taux == null ? '—' : `${pctAna(x.taux)}${x.bas == null ? '' : ` <small class="muted">${esc(t('epreuve.marge', {bas: Math.round(x.bas * 100), haut: pctAna(x.haut)}))}</small>`}`;

/* Le tableau d'un découpage des decks : par couleur, ou par paire. */
function tableGroupesEpreuve(titre, lignes, nom) {
  return `<div class="cube-defile"><table class="cube-table"><caption class="sr-seul">${esc(titre)}</caption>
    <thead><tr><th scope="col">${esc(titre)}</th><th scope="col">${t('epreuve.col.decks')}</th><th scope="col">${t('epreuve.col.parties')}</th>
      <th scope="col">${t('epreuve.col.victoires')}</th><th scope="col">${t('epreuve.col.verdict')}</th></tr></thead>
    <tbody>${lignes.map(x => `<tr><th scope="row"><span aria-hidden="true">${x.couleurs.map(c => symIcon(c)).join('')}</span> ${esc(nom(x))}</th>
      <td>${x.decks}</td><td>${x.n}</td><td>${tauxEpreuveHTML(x)}</td><td class="epreuve-${x.verdict}">${esc(t(x.decks ? 'epreuve.verdict.' + x.verdict : 'epreuve.verdict.jamais'))}</td></tr>`).join('')}</tbody></table></div>`;
}

const nomCouleursEpreuve = l => l.map(c => t('couleurs.' + c)).join(', ');
const nomPaireEpreuve = x => CUBE_ARCHETYPES[x.cle] ? t('cube.arch.' + CUBE_ARCHETYPES[x.cle].id) : nomCouleursEpreuve(x.couleurs);

const boutonCarteEpreuve = (E, nom) => `<button type="button" class="cube-nom" data-act="fiche" data-name="${esc(nom)}">${esc(nomAffiche(nom))}</button>${
  E.incompletes[nom] ? ` <span class="sim-etat ${E.incompletes[nom]}" title="${esc(t('epreuve.incompleteInfo'))}">${t('epreuve.incomplete')}</span>` : ''}`;

function tableCartesEpreuve(E, titre, l) {
  return `<div class="cube-defile"><table class="cube-table"><caption>${esc(titre)}</caption>
    <thead><tr><th scope="col">${t('epreuve.col.carte')}</th><th scope="col">${t('epreuve.col.victoires')}</th><th scope="col">${t('epreuve.col.mains')}</th><th scope="col">${t('epreuve.col.prise')}</th></tr></thead>
    <tbody>${l.map(c => `<tr><th scope="row">${boutonCarteEpreuve(E, c.nom)}</th><td>${pctAna(c.taux)}</td><td>${c.n}</td><td>${nombreAna(c.rang, 1)}</td></tr>`).join('')}</tbody></table></div>`;
}

function cartesEpreuveHTML(E) {
  const l = cartesEpreuve(E), k = Math.min(EPREUVE_CARTES, Math.floor(l.length / 2)), seules = delaisseesEpreuve(E);
  return `<h4>${t('epreuve.cartes')}</h4>
    ${k ? `<p class="small muted">${t('epreuve.cartesAide', {n: EPREUVE_MAINS_MIN})}</p>
      <div class="epreuve-cote">${tableCartesEpreuve(E, t('epreuve.meilleures'), l.slice(0, k))}${tableCartesEpreuve(E, t('epreuve.pires'), l.slice(-k).reverse())}</div>`
    : `<p class="small muted">${t('epreuve.cartesPeu', {n: EPREUVE_MAINS_MIN})}</p>`}
    ${E.drafts.length < 3 ? `<p class="small muted">${t('epreuve.delaisseesPeu')}</p>` : seules.length ? `<h4>${t('epreuve.delaissees', {n: seules.length})}</h4><p class="small muted">${t('epreuve.delaisseesAide')}</p>
      <ul class="epreuve-delaissees">${seules.slice(0, EPREUVE_DELAISSEES).map(c => `<li><button type="button" class="cube-nom" data-act="fiche" data-name="${esc(c.nom)}">${esc(nomAffiche(c.nom))}</button><small class="muted">${t('epreuve.priseMoyenne', {n: nombreAna(c.rang, 1)})}</small></li>`).join('')}</ul>` : ''}`;
}

/* Un draft : ses decks, du plus victorieux au moins, chacun ouvert d'un bouton. */
function draftEpreuveHTML(cle, E, d, k) {
  const l = d.decks.map((x, i) => ({x, i, s: scoreDeckEpreuve(d, i)})).sort((a, b) => b.s.v - a.s.v || a.s.d - b.s.d);
  return `<details class="sim-bloc"${E.drafts.length === 1 ? ' open' : ''}><summary>${t('epreuve.draftN', {n: k + 1})} <span class="small muted">${esc(t('epreuve.vainqueur', {nom: t('draft.bot', {n: l[0].i + 1}), score: `${l[0].s.v}–${l[0].s.d}`}))}</span></summary>
    <div class="sim-liste">${l.map(({x, i, s}) => `<div class="sim-ligne"><span aria-hidden="true">${x.couleurs.map(c => symIcon(c)).join('')}</span>
      <span>${t('draft.bot', {n: i + 1})} <small class="muted">${esc(nomPaireEpreuve({cle: x.couleurs.length === 2 ? pairePour(...x.couleurs) : '', couleurs: x.couleurs}))}</small></span>
      <span class="mono small" title="${esc(t('epreuve.scoreInfo'))}">${s.v}–${s.d}${s.nul ? `–${s.nul}` : ''}</span>
      <span class="sim-gestes"><button type="button" class="btn sm" data-act="voirTrouve" data-id="${esc(idDeckEpreuve(cle, E, k, i))}" aria-label="${esc(t('epreuve.voirDeck', {n: i + 1}))}">${t('trouve.voir')}</button></span></div>`).join('')}</div></details>`;
}

const tuileEpreuve = (titre, valeur, aide) => `<div class="sim-tuile"><span class="small muted">${titre}</span><b>${valeur}</b><span class="small">${aide}</span></div>`;

/* Les couleurs et leurs paires. À deux couleurs ou moins, tous les decks jouent les mêmes : il n'y a rien à comparer. */
function groupesEpreuveHTML(E) {
  if (couleursEnJeuEpreuve(E).length < 3) return '';
  return `<h4>${t('epreuve.couleurs')}</h4><p class="small muted">${t('epreuve.couleursAide')}</p>
    ${tableGroupesEpreuve(t('epreuve.col.couleur'), couleursEpreuve(E), x => nomSectionCube(x.cle))}
    <h4>${t('epreuve.paires')}</h4>${tableGroupesEpreuve(t('epreuve.col.archetype'), pairesEpreuve(E), nomPaireEpreuve)}`;
}

function bilanEpreuveHTML(cle, c, E) {
  const r = E.reglages, joue = E.parties - E.erreurs, change = cartesChangeesEpreuve(E, c), incompletes = Object.keys(E.incompletes).length;
  return `<p class="small muted">${esc(t('epreuve.resume', {drafts: E.drafts.length, joueurs: r.joueurs, parties: E.parties, date: new Date(E.date).toLocaleDateString(langue())}))}${E.arrete ? ' ' + t('epreuve.arretee') : ''}</p>
    ${change ? `<div class="warnbox">${t('epreuve.change', {n: change})}</div>` : ''}
    <div class="sim-tuiles">${tuileEpreuve(t('epreuve.duree'), joue ? nombreAna(E.rondes / joue, 1) : '—', t('epreuve.dureeAide'))}
      ${tuileEpreuve(t('epreuve.premier'), E.premier[0] ? pctAna(E.premier[1] / E.premier[0]) : '—', t('epreuve.premierAide'))}
      ${E.nulles ? tuileEpreuve(t('epreuve.nulles'), E.nulles, t('epreuve.nullesAide', {n: EPREUVE_TOURS})) : ''}
      ${E.erreurs ? tuileEpreuve(t('epreuve.erreurs'), E.erreurs, t('epreuve.erreursAide')) : ''}
      ${tuileEpreuve(t('epreuve.comprises'), E.couverture[1] ? pctAna(E.couverture[0] / E.couverture[1]) : '—', incompletes ? t('epreuve.comprisesAide', {n: incompletes}) : t('epreuve.comprisesTout'))}</div>
    ${groupesEpreuveHTML(E)}
    ${cartesEpreuveHTML(E)}
    <h4>${t('epreuve.drafts')}</h4>${E.drafts.map((d, k) => draftEpreuveHTML(cle, E, d, k)).join('')}`;
}

/* La page de l'épreuve du cube ouvert : en cours, faite, ou encore à lancer. */
function epreuveHTML(cle, c) {
  const E = EPREUVES.par[cle], ici = epreuveEnCours() && EPREUVE.cle === cle;
  return `<div class="cube-tete"><button type="button" class="btn sm" data-act="cubeOuvre" data-cube="${esc(cle)}">← ${t('epreuve.retour')}</button><h3>${esc(t('epreuve.titre', {nom: c.nom}))}</h3>
      ${ici ? '' : `<button type="button" class="btn${E ? '' : ' pri'}" data-act="epreuvePrepare" data-cube="${esc(cle)}"${draftJoueursMax(c.cartes.length) < 2 ? ' disabled' : ''}>${t(E ? 'epreuve.relancer' : 'epreuve.lancer')}</button>`}</div>
    ${ici ? progresEpreuveHTML() : E ? bilanEpreuveHTML(cle, c, E) : `<div class="empty">${t('epreuve.aucune')}</div>`}`;
}
