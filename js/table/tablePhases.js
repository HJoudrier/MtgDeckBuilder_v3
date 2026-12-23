/* =====================================================================
   js/table/tablePhases.js — Où en est le tour, et qui a la main

   Le tour découpé en ses phases, de l'entretien à la fin, en points sur la
   ligne de front : celui en cours s'allonge, et l'étape s'écrit en entier
   à côté — « Déclaration des attaquants », « Attribution des blessures ».
   Le moteur a plus d'étapes que la ligne n'a de points — le dégagement
   tient dans l'entretien, le début du combat dans la déclaration des
   attaquants — mais le nom écrit est toujours celui de l'étape exacte.

   Et la priorité : le joueur que la partie attend, désigné dans la barre
   du haut et sur son cartouche.
   ===================================================================== */

/* Les points de la ligne : un nom court, et le nom complet de chaque étape
   qu'elle couvre. */
const PHASES_TOUR = [
  ['entretien', ['degagement', 'entretien']], ['pioche', ['pioche']], ['principale1', ['principale1']],
  ['attaquants', ['debutCombat', 'attaquants']], ['bloqueurs', ['bloqueurs']], ['blessures', ['initiative', 'degats', 'finCombat']],
  ['principale2', ['principale2']], ['fin', ['fin', 'nettoyage']]
].map(([k, etapes]) => ({k, get court() { return t('phase.court.' + k); }, etapes: tableTraduite(etapes, 'etape.')}));

/* L'étape du moteur → la case de la barre. Le dégagement et le nettoyage,
   où personne ne reçoit la priorité, ne retiennent pas la table. */
const PHASE_DE = {};
PHASES_TOUR.forEach(p => Object.keys(p.etapes).forEach(e => { if (e !== 'degagement' && e !== 'nettoyage') PHASE_DE[e] = p.k; }));

/* Les phases en points, pour la ligne de front (js/table/tableFront.js) : celle
   en cours s'allonge, et l'étape exacte s'écrit en entier à côté. */
function phasesPointsHTML(v) {
  const k = PHASES_TOUR.findIndex(p => p.etapes[v.etape]);
  const nom = k >= 0 ? PHASES_TOUR[k].etapes[v.etape] : (NOMS_ETAPES[v.etape] || v.etape);
  return `<span class="tfr-phases" role="img" aria-label="${esc(t('phase.aria', {nom}))}">${PHASES_TOUR.map((p, i) =>
    `<i class="${i < k ? 'passee' : i === k ? 'en-cours' : ''}" title="${esc(p.court)}"></i>`).join('')}</span><b class="tfr-etape">${esc(nom)}</b>`;
}

/* La ligne du haut : le tour, le joueur actif, et qui a la priorité. */
function etapeHTML(v) {
  const actif = v.joueurs[v.actif], nom = j => j === v.moi ? t('phase.vous') : esc(v.joueurs[j].nom);
  const sommet = v.pile.length ? v.pile[v.pile.length - 1].nom : '';
  const prio = v.resout ? `<span class="tr-prio">${sommet ? esc(t('phase.resolutionDe', {nom: sommet})) : t('phase.resolution')}</span>`
    : v.resolvant ? `<span class="tr-prio">${esc(t('phase.resolutionDe', {nom: v.resolvant.nom}))}</span>` : v.prio != null ? `<span class="tr-prio${v.prio === v.moi ? ' moi' : ''}">${t('phase.priorite', {qui: nom(v.prio)})}</span>`
    : v.attend != null && v.attend !== v.moi ? `<span class="tr-prio">${esc(t('phase.decide', {nom: v.joueurs[v.attend].nom}))}</span>` : '';
  return `<span class="tr-tour">${t('phase.tour', {n: v.tour})}</span> <span class="tr-actif">${actif.i === v.moi ? t('phase.votreTour') : esc(actif.nom)}</span> ${prio}`;
}
