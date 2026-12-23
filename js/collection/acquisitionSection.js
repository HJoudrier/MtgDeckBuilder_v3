/* =====================================================================
   js/collection/acquisitionSection.js — La section « Acquisition en cours »

   Les cartes commandées et pas encore reçues. Elles ne sont plus dans la
   liste d'achats — on les a achetées — mais pas non plus dans la collection
   — on ne les tient pas : un entre-deux, qui retombe d'un côté ou de l'autre.
   « Reçue » les verse à la collection ; « Annuler » les rend à la liste
   d'achats.

   Tant qu'elles sont en route, elles ne pèsent plus sur le budget : les
   paniers des decks (`js/collection/achats.js`) les comptent comme couvertes.
   ===================================================================== */

function ligneAcquisition(l) {
  return `<div class="lrow">
    <span class="dot" style="background:${stripeColor(l.card)}"></span>
    <button type="button" class="cname cref" data-act="fiche" data-name="${esc(l.card.name)}">${esc(l.card.name)}</button>
    <span class="mono small">×${l.qty}</span>
    <span class="mono small">${l.inconnu ? t('commun.prixInconnu') : `≈ ${eur(l.total)}`}</span>
    <button type="button" class="btn sm" data-act="recue" data-name="${esc(l.card.name)}"
      title="${esc(t('acq.recueInfo', {n: l.qty}))}">${t('acq.recue')} ✓</button>
    <button type="button" class="btn sm" data-act="annulerCommande" data-name="${esc(l.card.name)}"
      title="${t('acq.annulerInfo')}">${t('commun.annuler')}</button>
  </div>`;
}

function renderL() {
  const corps = document.getElementById('bodyL');
  const indice = document.getElementById('hintL');
  if (!corps) return;
  const lignes = acquisitionsEnCours();
  const exemplaires = lignes.reduce((n, l) => n + l.qty, 0);
  const total = lignes.reduce((t, l) => t + l.total, 0);
  if (indice) indice.textContent = lignes.length
    ? `${t('acq.nEx', {n: exemplaires})} · ${eur(total)}`
    : t('acq.aucune');

  if (!lignes.length) {
    corps.innerHTML = `<div class="small muted">${t('acq.vide')}</div>`;
    return;
  }
  corps.innerHTML = `
    <div class="small muted mb-2">
      ${t('acq.aide')}
    </div>
    <div class="list">${lignes.map(ligneAcquisition).join('')}</div>`;
}
