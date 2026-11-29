/* =====================================================================
   js/anaVuePalier.js — Le bloc du palier : l'échelle, les critères, les combos

   L'échelle des cinq paliers d'abord, le palier estimé allumé ; puis chaque
   critère avec ce qu'il compte et le plancher qu'il impose, pour que le
   verdict se lise comme une addition et non comme un oracle. Hors du
   Commander, les paliers n'ont pas de sens et le bloc le dit en une ligne.
   ===================================================================== */

function anaEchellePaliers(P) {
  return `<div class="ana-echelle" role="list">${[1, 2, 3, 4, 5].map(i => {
    const actif = i === P.palier || (i === 1 && P.palier === 2 && !P.raisons.length) || (i === 5 && P.competitif);
    return `<div class="ana-palier${actif ? ' actif' : ''}" role="listitem" title="${esc(PALIERS[i].aide)}">
      <b>${i}</b><span>${PALIERS[i].nom}</span>${anaNomAnglais(i, '')}</div>`;
  }).join('')}</div>`;
}

/* Le nom que Wizards publie, sous le nom français ; en anglais, il le répète. */
function anaNomAnglais(i, autour) {
  if (langue() !== 'fr') return '';
  const nom = autour ? `(${PALIERS[i].anglais})` : PALIERS[i].anglais;
  return `${autour}<span class="muted">${nom}</span>`;
}

function anaLignePlancher(c) {
  if (c.plancher === null) return `<span class="muted">${t('palier.inconnu')}</span>`;
  const col = c.plancher >= 4 ? 'var(--bad)' : (c.plancher === 3 ? 'var(--warn)' : 'var(--ok)');
  return `<span class="ana-badge" style="--ana-verdict:${col}">${c.plancher <= 2 ? '1–2' : c.plancher}</span>`;
}

function anaPalierVue(P) {
  if (!fmt().commander) {
    return `<div class="small muted">${t('palier.horsCommander')}</div>`;
  }
  const raison = P.raisons.length
    ? t('palier.imposePar', {liste: P.raisons.map(c => `${c.label.toLowerCase()} (${c.n})`).join(', ')})
    : t('palier.aucunCritere');
  const lignes = P.crit.map(c => `<tr>
      <td>${esc(c.label)}<div class="small muted">${esc(c.regle)}</div></td>
      <td class="mono">${c.inconnu ? '?' : c.n}</td>
      <td>${anaLignePlancher(c)}</td>
      <td class="ana-cartes">${c.inconnu ? `<span class="muted">${t('palier.nonChargee')}</span>`
        : (c.cle === 'combos' ? (c.combos.length ? c.combos.map(x => `${anaNom(x.a)} + ${anaNom(x.b)} <span class="muted">— ${esc(t('combo.' + x.effet))}, ${x.cout} mana</span>`).join('<br>') : `<span class="muted">${t('palier.aucunReconnu')}</span>`)
          : anaNoms(c.cartes, 8))}</td>
    </tr>`).join('');
  return `${anaEchellePaliers(P)}
    <div class="ana-verdict">
      <div><b>${t('palier.n', {n: P.palier === 2 && !P.raisons.length ? t('palier.unOuDeux') : P.palier})}</b> — ${PALIERS[P.palier].nom}
        ${anaNomAnglais(P.palier, ' ')}</div>
      <div class="small">${esc(PALIERS[P.palier].aide)} ${esc(raison)}</div>
      ${P.competitif ? `<div class="small" style="margin-top:4px"><b>${t('palier.profil5')}</b>${esc(t('palier.profil5Aide', {liste: P.signaux.join(', ')}))}</div>`
        : (P.signaux.length ? `<div class="small muted" style="margin-top:4px">${esc(t('palier.signaux', {liste: P.signaux.join(', ')}))}</div>` : '')}
    </div>
    <div class="scroll"><table class="tbl ana-tbl">
      <thead><tr><th>${t('palier.critere')}</th><th>${t('palier.nombre')}</th><th>${t('palier.palier')}</th><th>${t('ana.cartes')}</th></tr></thead>
      <tbody>${lignes}</tbody>
    </table></div>
    <div class="ana-deux">
      <div><h4 class="ana-h4">${t('palier.manaRapide')} <span class="muted small">${t('palier.zeroOuUn')}</span></h4><div class="small">${anaNoms(P.rapides, 10)}</div></div>
      <div><h4 class="ana-h4">${t('palier.sortsGratuits')}</h4><div class="small">${anaNoms(P.gratuits, 10)}</div></div>
    </div>
    <div class="small muted" style="margin-top:8px">${t('palier.note', {n: COMBOS_DEUX_CARTES.length})}</div>`;
}
