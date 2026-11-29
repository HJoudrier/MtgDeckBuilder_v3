/* =====================================================================
   js/sugEdhrec.js — La section EDHREC : ce que les decks recensés recommandent

   Le panneau du commandant est rendu à part (il ne dépend pas de la
   sélection) ; voici les cartes que les decks recensés recommandent parmi
   celles qu'on pourrait ajouter. Elle se range comme les autres — sa barre,
   son bouton « Affichage », son groupement et son tri sous la clé `edhrec` —
   et offre en plus les deux tris qui n'ont de sens qu'ici : le taux
   d'inclusion et la synergie, tels qu'EDHREC les publie.
   ===================================================================== */

function blocEdhrec(sel) {
  const f = fmt();
  const attente = bandeauAttente();
  if (!f.commander)
    return `<div class="empty">${t('edh.sansCommandant')} <button type="button" class="btn sm" data-onglet="catalogue">${t('edh.ongletCatalogue')}</button>.</div>`;

  const edhrecPicks = sel.edhrecPicks;
  if (!edhrecPicks.length) {
    if (S.edhrec && S.edhrec.status === 'ok' && (S.commander || commandantsSecondaires().length))
      return `<div class="empty">${t('edh.aucune', {budget: S.budget.total > 0 ? t('edh.maxCarte', {prix: eur(S.budget.perCard)}) : t('edh.collectionSeule')})}</div>`;
    return '';
  }

  const total = edhrecPicks.length;
  const cmdNom = (S.edhrec && S.edhrec.data && S.edhrec.data.commandant) || S.commander || '';
  const secList = (S.edhrec.secondaires || []).map(s => s.commandant);
  const budInfo = S.budget.total > 0 ? t('edh.budgetMax', {prix: eur(S.budget.perCard)}) : t('edh.collectionSeule');

  const titreEDH = cmdNom
    ? esc(t('edh.pour', {nom: cmdNom})) + (secList.length ? ' ' + t('edh.etSecondaires', {n: secList.length}) : '')
    : esc(t('edh.parSecondaires', {liste: secList.join(', ')}));

  /* Comme au catalogue, le tri « score » ne retrie rien : la liste arrive
     dans l'ordre des scores, ou dans l'ordre gelé qu'un ajout a retenu. Tout
     autre tri — les deux taux d'EDHREC d'abord — est un ordre demandé, qui
     passe donc avant le gel. */
  const mode = S.groupes.edhrec;
  const tri = S.tris.edhrec === 'score' ? null : S.tris.edhrec;
  const groupes = groupeCartes(edhrecPicks, mode, tri);
  const plat = GROUPES[mode].plat;
  visuelsGroupes('edhrec', groupes, mode);

  return `<div class="row" style="margin-bottom:10px">
      <span class="small muted">${t('sug.nRecommandations', {n: total})}${noteMultiple(mode)} · ${budInfo}</span>
    </div>
    ${attente}
    ${plat ? '' : `<div class="small muted" style="margin-bottom:8px">${titreEDH}</div>`}
    ${listesSug('edhrec', groupes, mode, titreEDH, 'var(--edh-d)')}
    ${renvoiCatalogue(t('edh.etiquette'))}`;
}
