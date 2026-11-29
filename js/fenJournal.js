/* =====================================================================
   js/fenJournal.js — Revoir une partie d'un lot

   Une partie d'un lot n'est pas gardée : elle se rejoue depuis sa graine,
   journal ouvert, et se lit tour par tour. C'est la façon de vérifier ce
   que font les joueurs automatiques — et de juger un résultat surprenant.
   ===================================================================== */

function ouvreJournal(idLot, k) {
  const lot = lotParId(idLot);
  if (!lot) return;
  const r = rejouePartie(lot, k);
  if (!r) {
    toast(t('journal.rejeuIndispo'));
    return;
  }
  const {P, places, noms} = r;
  const f = P.fin || {};
  const issue = f.erreur ? t('journal.erreur', {texte: String(f.erreur).split('\n')[0]})
    : f.nulle ? t('journal.nulle', {raison: f.raison}) : t('journal.gagne', {nom: P.joueurs[f.gagnant].nom, tour: f.tour});
  const tours = [];
  (P.journal || []).forEach(l => {
    if (!tours.length || estLigneTour(l)) tours.push([]);
    tours[tours.length - 1].push(l);
  });
  openDialog(t('journal.partie', {n: lot.parties[k][0] + 1}), `
    <div class="small" style="margin-bottom:6px">${t('journal.ordre')} ${places.map((pj, s) => `${s + 1}. <b>${esc(noms[pj])}</b>${pj === 0 ? ' ' + t('journal.teste') : ''}`).join(' · ')}</div>
    <div class="small" style="margin-bottom:8px"><b>${esc(issue)}</b> — ${P.joueurs.map(J => `${esc(J.nom)} : ${J.elimine ? esc(t('journal.elimine', {cause: CAUSES[J.raison] || J.raison})) : t('journal.pv', {n: J.vie})}`).join(' · ')}</div>
    <div class="sim-journal">${tours.map(tr => `<div class="sim-journal-tour">${tr.map(l => estLigneTour(l)
      ? `<div class="sim-journal-titre">${esc(t(l.txt))}</div>`
      : `<div class="small"><span class="muted mono">${esc(NOMS_ETAPES[l.e] || l.e || '')}</span> ${esc(t(l.txt))}</div>`).join('')}</div>`).join('')}</div>`,
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.fermer')}</button>`, true);
}

const NOMS_ETAPES = tableTraduite(['degagement', 'entretien', 'pioche', 'principale1', 'debutCombat', 'attaquants', 'bloqueurs', 'initiative',
  'degats', 'finCombat', 'principale2', 'fin', 'nettoyage'], 'etapesCourt.');

/* Une ligne du journal qui ouvre un tour : un message codé `journal.tour`,
   ou, dans une partie d'avant les langues, un texte « — Tour n : … — ». */
const estLigneTour = l => !!l && (l.txt && typeof l.txt === 'object' ? l.txt.cle === 'journal.tour' : /^— Tour/.test(l.txt || ''));
