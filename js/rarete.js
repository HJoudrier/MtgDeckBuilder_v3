/* =====================================================================
   js/rarete.js — La rareté d'une carte, et son filtre

   Scryfall dit la rareté en toutes lettres (`common`, `uncommon`, `rare`,
   `mythic`) ; l'atelier n'en garde que l'initiale, ce qui épargne trente mille
   chaînes à l'archive et à la sauvegarde. Les raretés qu'aucune case ne
   couvre — `special`, `bonus` — ne se gardent pas : la carte reste sans
   rareté connue, comme une carte que Scryfall n'a pas encore décrite.
   ===================================================================== */

/* Les quatre cases de la fenêtre « Filtres », dans l'ordre des raretés. */
const RARETES = [['c', 'Commune'], ['u', 'Unco'], ['r', 'Rare'], ['m', 'Mythique']];

/* L'initiale d'une rareté de Scryfall, ou rien. */
function codeRarete(brut) {
  const c = String(brut || '').charAt(0).toLowerCase();
  return RARETES.some(([k]) => k === c) ? c : '';
}

/* Les raretés cochées, conservées comme les rôles : une chaîne séparée par des
   virgules, que `FILTRES_VIDE` connaît. */
function raretesFiltre(crit) {
  const f = crit || S.filtres;
  return String((f && f.raretes) || '').split(',').filter(Boolean);
}

function basculerRarete(code) {
  const sel = new Set(raretesFiltre());
  if (sel.has(code)) sel.delete(code); else sel.add(code);
  /* Dans l'ordre des cases, pas dans celui des clics : la puce de l'en-tête
     dit toujours « Commune, Rare » et jamais « Rare, Commune ». */
  S.filtres.raretes = RARETES.map(([k]) => k).filter(k => sel.has(k)).join(',');
}

function libelleRarete(code) {
  const r = RARETES.find(([k]) => k === code);
  return r ? r[1] : code;
}

/* Une archive tirée avant cette colonne ne dit la rareté d'aucune carte :
   la fenêtre le signale, plutôt que de laisser un filtre vider la liste sans
   un mot. */
function archiveSansRarete() {
  return CAT.etat === 'ok' && CAT.cartes.length > 0 && CAT.cartes[0].length <= CH.RARETE;
}
