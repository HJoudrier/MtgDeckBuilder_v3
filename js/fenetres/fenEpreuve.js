/* =====================================================================
   js/fenetres/fenEpreuve.js — Préparer l'épreuve d'un cube

   Combien de drafts, de bots, de parties par duel, et à quel niveau. Le total de
   parties se met à jour avec les choix : c'est lui qui dit si l'on attend une
   minute ou une heure. Les choix restent d'une fois sur l'autre le temps de la
   séance ; rien n'agit avant le bouton.
   ===================================================================== */

const EPREUVE_CHOIX = {drafts: 5, joueurs: 8, parties: 2, niveau: 'rapide'};
const EPREUVE_DRAFTS = [1, 3, 5, 10, 20, 50], EPREUVE_PARTIES = [1, 2, 4, 6, 10, 20];

const totalEpreuve = () => t('epreuve.fen.total', {n: partiesEpreuve(EPREUVE_CHOIX)});

function ouvreFenEpreuve(cle) {
  const c = S.cubes[cle], max = draftJoueursMax(c.cartes.length), x = EPREUVE_CHOIX;
  if (max < 2) return;
  x.joueurs = Math.min(x.joueurs, max);
  const champ = (k, libelle, options, aide) => `<div class="field"><label class="lab" for="epr_${k}">${libelle}</label>
      <select id="epr_${k}" data-epr="${k}">${genOptions(String(x[k]), options)}</select>${aide ? `<div class="small muted">${aide}</div>` : ''}</div>`;
  openDialog(t('epreuve.fen.titre', {nom: c.nom}), `<p class="small muted">${t('epreuve.fen.aide')}</p>
    ${champ('drafts', t('epreuve.fen.drafts'), EPREUVE_DRAFTS.map(n => [String(n), String(n)]), t('epreuve.fen.draftsAide'))}
    ${champ('joueurs', t('epreuve.fen.joueurs'), Array.from({length: max - 1}, (_, i) => [String(i + 2), String(i + 2)]))}
    ${champ('parties', t('epreuve.fen.parties'), EPREUVE_PARTIES.map(n => [String(n), String(n)]), t('epreuve.fen.partiesAide'))}
    ${champ('niveau', t('epreuve.fen.niveau'), NIVEAUX_IA.map(n => [n, LIBELLES_NIVEAUX[n]]))}
    <div class="warnbox"><b id="eprTotal" role="status">${esc(totalEpreuve())}</b>${EPREUVES.par[cle] ? ' ' + t('epreuve.fen.remplace') : ''}</div>`,
  `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
   <button type="button" class="btn pri" data-act="epreuveLance" data-cube="${esc(cle)}">${t('epreuve.fen.lancer')}</button>`);
}

/* Un réglage de la fenêtre : le total suit. */
function saisieEpreuve(el) {
  const k = el.dataset.epr;
  if (!k) return false;
  EPREUVE_CHOIX[k] = k === 'niveau' ? el.value : +el.value;
  const total = document.getElementById('eprTotal');
  if (total) total.textContent = totalEpreuve();
  return true;
}
