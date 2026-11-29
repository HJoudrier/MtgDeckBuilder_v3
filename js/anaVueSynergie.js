/* =====================================================================
   js/anaVueSynergie.js — Le bloc de la synergie

   Le score et ses trois mesures, les axes par où passent les liens, les cartes
   qui tiennent le deck ensemble et celles qui ne parlent à personne — les
   premières à interroger quand on cherche une place —, puis, si EDHREC a été
   chargé pour le commandant, ce que les decks recensés disent des mêmes cartes.
   ===================================================================== */

function anaJauge(label, v, aide) {
  return `<div class="ana-jauge" title="${esc(aide)}">
    <div class="top"><span>${label}</span><span class="mono">${pctAna(v)}</span></div>
    <div class="track"><div class="fill" style="width:${Math.round(v * 100)}%;background:var(--brass-d)"></div></div>
  </div>`;
}

function anaSynergieVue(Y) {
  if (Y.N < 2) return `<div class="empty">${t('anaSyn.deuxSorts')}</div>`;
  const v = verdictSynergie(Y.score);
  const maxAxe = Math.max(1, ...Y.axes.map(a => a.n));
  const maxPivot = Math.max(1, ...Y.pivots.map(p => p.n));
  return `<div class="ana-score">
      <div class="ana-score-v" style="--ana-verdict:${v.col}"><b>${Y.score}</b><span>/100</span></div>
      <div class="ana-score-d">
        <div><b>${esc(v.mot)}</b> — ${t('anaSyn.resume', {paires: Y.paires, moyenne: nombreAna(Y.moyenne, 1)})}</div>
        ${anaJauge(t('anaSyn.couverture'), Y.couverture, t('anaSyn.couvertureAide'))}
        ${anaJauge(t('anaSyn.densite'), Y.densite, t('anaSyn.densiteAide'))}
        ${anaJauge(t('anaSyn.cohesion'), Y.cohesion, t('anaSyn.cohesionAide'))}
      </div>
    </div>
    <div class="ana-deux">
      <div>
        <h4 class="ana-h4">${t('anaSyn.axes')} <span class="small muted">· ${t('anaSyn.axesAide')}</span></h4>
        ${Y.axes.length ? `<div class="ana-barres">${Y.axes.map(a => anaBarre(esc(a.label), a.n, maxAxe)).join('')}</div>` : `<div class="small muted">${t('anaSyn.aucunLien')}</div>`}
      </div>
      <div>
        <h4 class="ana-h4">${t('anaSyn.pivots')} <span class="small muted">· ${t('anaSyn.pivotsAide')}</span></h4>
        ${Y.pivots.length ? `<div class="ana-barres">${Y.pivots.map(p => anaBarre(anaNom(p.card), p.n, maxPivot)).join('')}</div>` : `<div class="small muted">${t('anaSyn.aucune')}</div>`}
      </div>
    </div>
    ${Y.boucles.length ? `<div class="small" style="margin-top:8px"><b>${t('anaSyn.boucles')}</b> <span class="muted">— ${t('anaSyn.bouclesAide')}</span> ${anaNoms(Y.boucles, 10)}</div>` : ''}
    ${Y.ponts.length ? `<div class="small" style="margin-top:4px"><b>${t('anaSyn.ponts')}</b> <span class="muted">— ${t('anaSyn.pontsAide')}</span> ${anaNoms(Y.ponts, 10)}</div>` : ''}
    <h4 class="ana-h4">${t('anaSyn.isolees')} <span class="small muted">· ${t('anaSyn.isoleesAide', {n: Y.isoles.length})}</span></h4>
    <div class="small">${Y.isoles.length ? anaNoms(Y.isoles, 24) : `<span class="muted">${t('anaSyn.aucuneIsolee')}</span>`}</div>
    <div class="small muted" style="margin-top:6px">${t('anaSyn.note')}</div>
    ${anaEdhrecVue(synergieEdhrec())}`;
}

function anaEdhrecVue(E) {
  if (!E) return `<h4 class="ana-h4">${t('anaSyn.edhrec')}</h4><div class="small muted">${t('anaSyn.edhrecCharger')}</div>`;
  if (!E.trouvees.length) return `<h4 class="ana-h4">${t('anaSyn.edhrec')}</h4><div class="small muted">${t('anaSyn.edhrecAucune')}</div>`;
  const pct = x => (x >= 0 ? '+' : '−') + pctAna(Math.abs(x));
  return `<h4 class="ana-h4">${t('anaSyn.edhrec')} <span class="small muted">· ${esc(E.commandant || '')}</span></h4>
    <div class="statgrid ana-mini">
      ${anaTuile(pctAna(E.inclusion), t('anaSyn.inclusion'), {sous: t('anaSyn.reconnues')})}
      ${anaTuile(pct(E.synergie), t('anaSyn.synMoyenne'))}
      ${anaTuile(String(E.hautes.length), t('anaSyn.haute'), {sous: t('anaSyn.hauteAide')})}
      ${anaTuile(String(E.absentes.length), t('anaSyn.absentes'), {sous: t('anaSyn.originaux')})}
    </div>
    ${E.hautes.length ? `<div class="small" style="margin-top:6px"><b>${t('anaSyn.propres')}</b> ${E.hautes.slice(0, 10).map(x => `${anaNom(x.card)} <span class="muted">${pct(x.synergy)}</span>`).join(', ')}</div>` : ''}
    ${E.basses.length ? `<div class="small" style="margin-top:4px"><b>${t('anaSyn.negative')}</b> ${E.basses.slice(0, 10).map(x => `${anaNom(x.card)} <span class="muted">${pct(x.synergy)}</span>`).join(', ')}</div>` : ''}`;
}
