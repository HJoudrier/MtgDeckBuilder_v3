/* =====================================================================
   js/simulation/simDetails.js — La durée des parties, et ce qui les décide tôt

   Une durée moyenne cache deux lots très différents : celui où tout finit
   au même tour, et celui qui se gagne vite ou se perd lentement. On montre
   donc la distribution, victoires à part — lue dans la liste des parties,
   que tous les lots gardent.

   Le taux de victoire selon les mulligans et selon les terrains du quatrième
   tour demande, lui, deux décomptes que le résumé d'un lot n'a que depuis
   peu : un lot plus ancien le dit, et se relance.
   ===================================================================== */

/* Les tranches : la borne basse de chacune, dans l'ordre. La dernière prend
   tout ce qui suit. */
const TRANCHES_MULL = [0, 1, 2], TRANCHES_T4 = [0, 3, 4, 5];

/* Combien de parties et de victoires dans chaque tranche d'une mesure. Une
   partie sans la mesure — finie avant le quatrième tour — ne compte pas. */
function parTranche(jouees, cle, bornes) {
  const out = bornes.map(() => [0, 0]);
  jouees.forEach(r => {
    if (r[cle] == null) return;
    const k = bornes.reduce((m, b, i) => r[cle] >= b ? i : m, 0);
    out[k][0]++;
    if (r.res === 'v') out[k][1]++;
  });
  return out;
}

/* Au-delà, les colonnes deviennent illisibles sur un téléphone : on groupe les tours. */
const DUREE_COLONNES = 12;

function dureeHTML(lot) {
  const parties = lot.parties.filter(p => p[2] !== 'e');
  if (!parties.length) return '';
  const tours = parties.map(p => p[4]), min = tours.reduce((a, b) => Math.min(a, b)), max = tours.reduce((a, b) => Math.max(a, b));
  const pas = Math.ceil((max - min + 1) / DUREE_COLONNES), cases = Array.from({length: Math.ceil((max - min + 1) / pas)}, () => [0, 0]);
  parties.forEach(p => { cases[Math.floor((p[4] - min) / pas)][p[2] === 'v' ? 0 : 1]++; });
  const cols = cases.map(([v, d], i) => {
    const a = min + i * pas, b = Math.min(max, a + pas - 1), label = a === b ? String(a) : `${a}–${b}`;
    return {label, v: v + d, titre: t('simDetail.colonne', {tours: label, n: v + d, v}), segments: [{v, couleur: 'var(--ok)'}, {v: d, couleur: 'var(--line2)'}]};
  });
  const mediane = gagne => { const l = parties.filter(p => (p[2] === 'v') === gagne); return l.length ? nombreAna(medianePonderee(l.map(p => [p[4], 1])), 0) : '—'; };
  return `<div><h4>${t('simDetail.duree')}</h4>
    <div class="ana-legende small"><span><i style="background:var(--ok)"></i>${t('simRes.victoires')}</span><span><i style="background:var(--line2)"></i>${t('simDetail.autres')}</span></div>
    ${anaColonnes(cols, {hauteur: 100})}
    <div class="small muted">${t('simDetail.dureeAide', {v: mediane(true), d: mediane(false)})}</div></div>`;
}

/* Une ligne par tranche : le taux, sa marge, et la moyenne du lot pour repère. */
function trancheHTML(label, [n, v], moyenneLot) {
  if (!n) return `<div class="sm-ligne sim-maigre"><span class="small">${label}</span><span></span><span class="small">${t('simDetail.aucune')}</span></div>`;
  const [bas, haut] = wilson(v, n), classe = bas > moyenneLot ? 'favorable' : haut < moyenneLot ? 'defavorable' : 'incertain';
  return `<div class="sm-ligne${n < 10 ? ' sim-maigre' : ''}"><span class="small">${label}</span>${margeSVG(v / n, bas, haut, 0, 1, moyenneLot, classe)}
    <span class="small"><b>${pct(v / n)}</b> <span class="muted">${pct(bas)}–${pct(haut)} · ${t('simDetail.parties', {n})}</span></span></div>`;
}

function selonHTML(titre, tranches, labels, r) {
  return `<div><h4>${titre}</h4>${tranches ? tranches.map((x, i) => trancheHTML(labels[i], x, r.taux)).join('')
    : `<div class="small muted">${t('simDetail.ancien')}</div>`}</div>`;
}

/* Le bloc : la durée, puis les victoires selon le départ. */
function detailsLotHTML(lot) {
  const r = lot.resume;
  if (!r.n) return '';
  return `<div class="sim-bloc"><h3>${t('simDetail.titre')}</h3><div class="sim-grille">
    ${dureeHTML(lot)}
    ${selonHTML(t('simDetail.selonMull'), r.parMull, [t('simDetail.sansMull'), t('simDetail.unMull'), t('simDetail.deuxMull')], r)}
    ${selonHTML(t('simDetail.selonT4'), r.parT4, ['0–2', '3', '4', '5+'].map(n => t('simDetail.terrains', {nb: n})), r)}
  </div>${r.parMull ? `<div class="small muted">${t('simDetail.repere', {pct: pct(r.taux)})}</div>` : ''}</div>`;
}
