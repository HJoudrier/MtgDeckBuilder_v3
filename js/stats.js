/* =====================================================================
   js/stats.js — Statistiques, répartitions & courbes de mana
   ===================================================================== */

function statsOf(list) {
  const st = {ex:0, diff:list.length, byColor:{W:0,U:0,B:0,R:0,G:0,C:0}, byType:{}, matrix:{}, cmc:{}, value:0};
  TYPE_ORDER.forEach(t => {
    st.byType[t] = 0;
    st.matrix[t] = {W:0, U:0, B:0, R:0, G:0, C:0};
  });
  list.forEach(e => {
    const c = e.card, q = e.qty, t = mainType(c);
    st.ex += q;
    st.value += q * c.price;
    st.byType[t] += q;
    const ids = c.identity.length ? c.identity : ['C'];
    ids.forEach(col => {
      st.byColor[col] += q;
      st.matrix[t][col] += q;
    });
    const k = Math.min(c.cmc, 9);
    if (!c.isLand) { st.cmc[k] = (st.cmc[k] || 0) + q; }
  });
  return st;
}

/* La courbe de mana d'une liste : combien d'exemplaires à chaque coût, la
   quantité répartie entre les couleurs de l'identité. Les terrains en sont
   exclus — une courbe parle des sorts qu'on lance.

   Cette fonction était écrite deux fois à l'identique, ici et dans la section
   Deck, à un détail près : l'arrondi ne figurait que du côté de la collection,
   si bien qu'une bicolore faisait afficher « 2.3333333333333335 » sous une
   barre du deck. Une seule copie, et l'arrondi vaut pour les deux. */
function repartitionCmc(entries) {
  const out = {};
  entries.forEach(e => {
    if (e.card.isLand) return;
    const k = Math.min(e.card.cmc, 9);
    out[k] = out[k] || {W:0, U:0, B:0, R:0, G:0, C:0};
    const ids = e.card.identity.length ? e.card.identity : ['C'];
    ids.forEach(col => out[k][col] += e.qty / ids.length);
  });
  Object.values(out).forEach(o => Object.keys(o).forEach(k => o[k] = Math.round(o[k] * 10) / 10));
  return out;
}

/* Le total d'une barre. Arrondir chaque couleur ne suffit pas : `0,3 + 0,3 +
   0,3` ne fait pas `0,9` en virgule flottante, et la barre annonçait
   « 0.8999999999999999 ». C'est la somme qu'il faut arrondir, au moment où
   elle s'écrit. */
function totalBarre(v) {
  const t = typeof v === 'number' ? v : Object.values(v).reduce((a, b) => a + b, 0);
  return Math.round(t * 10) / 10;
}

function histogram(dataByCmc, colorSplit) {
  const max = Math.max(1, ...Object.values(dataByCmc).map(totalBarre));
  const bars = [];
  for (let i = 0; i <= 9; i++) {
    const v = dataByCmc[i] || 0;
    const tot = totalBarre(v);
    const h = Math.round(tot / max * 118);
    let segs = '';
    if (colorSplit && typeof v === 'object') {
      Object.entries(v).forEach(([col, n]) => {
        if (n > 0) segs += `<div class="bseg" style="height:${Math.max(2, Math.round(n/max*118))}px;background:var(--${col})"></div>`;
      });
    } else {
      segs = `<div class="bseg" style="height:${Math.max(tot ? 2 : 0, h)}px;background:linear-gradient(180deg,var(--brass),var(--brass-d))"></div>`;
    }
    bars.push(`<div class="bar"><div class="n">${tot ? nombreMana(tot) : ''}</div>${segs}</div>`);
  }
  return `<div class="bars">${bars.join('')}</div>
    <div class="blabels">${[0,1,2,3,4,5,6,7,8,'9+'].map(i => `<div>${i}</div>`).join('')}</div>`;
}

function renderC() {
  const all = statsOf(collectionCards()), fl = statsOf(filtered());
  const f = fmt();
  const usable = filtered().reduce((n, e) => n + Math.min(e.qty, f.maxCopies), 0);
  const cmcSplit = repartitionCmc(filtered());

  const bodyEl = document.getElementById('bodyC');
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="statgrid">
        <div class="stat"><div class="v">${all.ex}</div><div class="k">${t('stats.exTotal')}</div></div>
        <div class="stat"><div class="v">${fl.ex}</div><div class="k">${t('stats.exFiltres')}</div></div>
        <div class="stat"><div class="v">${fl.diff}</div><div class="k">${t('stats.differentes')}</div></div>
        <div class="stat"><div class="v">${usable}</div><div class="k">${t('stats.jouables', {max: f.maxCopies>=99?'∞':f.maxCopies})}</div></div>
        <div class="stat"><div class="v">${eur(fl.value)}</div><div class="k">${t('stats.valeurFiltree')}</div></div>
      </div>
      <h3 style="margin:14px 0 6px;font-size:15px">${t('stats.parCouleur')}</h3>
      <div class="statgrid">
        ${['W','U','B','R','G','C'].map(c => `<div class="stat"><div class="v" style="color:var(--${c}-txt)">${fl.byColor[c]}</div><div class="k">${symIcon(c,'sm')} ${t('stats.auTotal', {n: all.byColor[c]})}</div></div>`).join('')}
      </div>
      <h3 style="margin:14px 0 6px;font-size:15px">${t('stats.typesCouleurs')}</h3>
      <div class="scroll"><table class="tbl">
        <thead><tr><th>${t('stats.type')}</th>${['W','U','B','R','G','C'].map(c => `<th>${symIcon(c,'sm')}</th>`).join('')}<th>${t('stats.total')}</th><th>${t('stats.collection')}</th></tr></thead>
        <tbody>${TYPE_ORDER.filter(ty => all.byType[ty] > 0).map(ty => `<tr><td>${nomType(ty)}</td>
          ${['W','U','B','R','G','C'].map(c => `<td class="${fl.matrix[ty][c]?'':'muted'}">${fl.matrix[ty][c]||'·'}</td>`).join('')}
          <td><b>${fl.byType[ty]}</b></td><td class="muted">${all.byType[ty]}</td></tr>`).join('')}</tbody>
      </table></div>
      <h3 style="margin:14px 0 6px;font-size:15px">${t('stats.courbe')}</h3>
      ${histogram(cmcSplit, true)}
      <div class="small muted" style="margin-top:6px">${t('stats.courbeAide')}</div>`;
  }

  const hintEl = document.getElementById('hintC');
  if (hintEl) hintEl.textContent = `${t('commun.nCartes', {n: fl.diff})} · ${eur(fl.value)}`;
}
