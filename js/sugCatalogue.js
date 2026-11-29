/* =====================================================================
   js/sugCatalogue.js — La section du catalogue : tout le classement

   Tout ce que la notation a retenu, groupé et paginé selon sa fenêtre
   d'affichage. Les deux listes courtes des autres onglets en sont des
   extraits — rien n'est retiré d'ici.
   ===================================================================== */

function listeSuggestions(sel) {
  const sug = sel.sug;
  /* Le tri par score ne retrie rien : la liste arrive déjà dans l'ordre des
     scores, ou dans l'ordre gelé que le geste précédent a retenu — la retrier
     ferait sauter les vignettes que ce gel tient justement en place. Tout
     autre tri est un ordre demandé, qui passe donc avant le gel. */
  const mode = S.groupes.suggestions;
  const tri = S.tris.suggestions === 'score' ? null : S.tris.suggestions;
  const groupes = groupeCartes(sug, mode, tri);
  visuelsGroupes('suggestions', groupes, mode);

  return `
    <div class="row" style="margin-bottom:10px">
      <span class="small muted">${t('sug.nPistes', {n: sug.length})}${noteMultiple(mode)}</span>
    </div>
    ${bandeauAttente()}
    ${bandeauReclassement()}
    ${sug.length ? listesSug('suggestions', groupes, mode, t('sug.toutes'))
      : `<div class="empty">${t('sug.aucune')}</div>`}
    <div class="small muted">${t('sug.scoreAide')}
      <br>${t('sug.renvoiA')} <button type="button" class="btn sm" data-onglet="graphe">${t('sug.ongletGraphe')}</button>,
      ${t('sug.renvoiB')} <button type="button" class="btn sm" data-onglet="edhrec">${t('sug.ongletEdhrec')}</button> ${t('sug.renvoiC')}
      <br>${t('sug.budgetAide')}</div>`;
}
