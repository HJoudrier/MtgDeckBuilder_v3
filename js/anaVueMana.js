/* =====================================================================
   js/anaVueMana.js — Couleurs, mains de départ, mise en place

   Trois blocs qui parlent du hasard. Les couleurs : ce que le deck demande,
   ce qu'il sert, et la carte qui risque le plus de rester en main faute de sa
   couleur. Les mains de départ : la loi exacte des terrains en sept cartes et
   des rôles qu'on veut y voir. La mise en place : quelques milliers de
   parties jouées seul, pour dire à quel tour le deck dispose de son mana.
   ===================================================================== */

const ROLES_EN_MAIN = ['ramp', 'pioche', 'interaction', 'tuteurs', 'wipe', 'protection'];

/* Les mains, en loi exacte : la distribution des terrains, la part gardable,
   ce que les mulligans y ajoutent, la chance de poser un terrain par tour et
   celle de voir chaque rôle tôt. */
function analyseMains(lib) {
  const N = lib.length;
  if (N < 7) return null;
  const L = lib.filter(c => c.isLand).length;
  const bornes = fmt().commander ? [2, 5] : [2, 4];
  const dist = Array.from({length:8}, (_, k) => hyperP(N, L, 7, k));
  const gardable = dist.slice(bornes[0], bornes[1] + 1).reduce((a, b) => a + b, 0);
  const poses = Array.from({length:7}, (_, i) => hyperAuMoins(N, L, Math.min(N, cartesVuesAuTour(i + 1)), i + 1));
  const roles = ROLES_EN_MAIN.map(r => {
    const K = lib.filter(c => !c.isLand && c.cats.has(r)).length;
    const p = n => hyperAuMoins(N, K, Math.min(N, n), 1);
    return {r, K, main:p(7), t3:p(cartesVuesAuTour(3)), t5:p(cartesVuesAuTour(5))};
  });
  return {N, L, bornes, dist, gardable, attendus: 7 * L / N, poses, roles,
    peu: dist[0] + dist[1], trop: dist.slice(bornes[1] + 1).reduce((a, b) => a + b, 0)};
}

/* Une ligne par couleur : ce qu'elle demande, ce qu'elle a, la carte la plus
   exigeante et la chance de la lancer au tour de son coût. */
function lignesCouleurs(A) {
  const b = bilanMana();
  const N = A.lib.length;
  return 'WUBRG'.split('').filter(c => b.pips[c] > 0).map(c => {
    const exigeantes = A.jugees.filter(x => (pipsPleins(x)[c] || 0) > 0)
      .sort((x, y) => (pipsPleins(y)[c] - pipsPleins(x)[c]) || (x.cmc - y.cmc));
    const pire = exigeantes[0];
    const pips = pire ? pipsPleins(pire)[c] : 0;
    const tour = pire ? Math.max(1, pire.cmc) : 1;
    const conseil = pire ? sourcesRecommandees(N, A.lib.filter(x => x.isLand).length, pips, tour) : 0;
    const sources = b.sources[c].terrains + b.sources[c].accelerateurs;
    return {c, pips:b.pips[c], sources, pire, pipsPire:pips, tour, conseil,
      aTemps: pire ? A.sim.aTemps.get(pire.name) : null};
  });
}

function anaCouleurs(A) {
  const lignes = lignesCouleurs(A);
  const difficiles = A.jugees.map(c => ({c, p:A.sim.aTemps.get(c.name)}))
    .filter(x => typeof x.p === 'number').sort((a, b) => a.p - b.p).slice(0, 8);
  const moyenne = A.jugees.length ? A.jugees.reduce((a, c) => a + (A.sim.aTemps.get(c.name) || 0), 0) / A.jugees.length : 0;
  const T = profilTerrains();
  return `${blocMana()}
    ${lignes.length ? `<div class="scroll" style="margin-top:10px"><table class="tbl ana-tbl">
      <thead><tr><th>${t('anaMana.couleur')}</th><th>${t('anaMana.sources')}</th><th>${t('anaMana.conseillees')}</th><th>${t('anaMana.exigeante')}</th><th>${t('anaMana.aTemps')}</th></tr></thead>
      <tbody>${lignes.map(l => {
        const manque = l.conseil === null || l.sources < l.conseil;
        return `<tr><td>${symIcon(l.c, 'sm')}</td>
          <td class="mono">${l.sources}</td>
          <td class="mono" title="${t('anaMana.conseilTitre', {tour: l.tour})}">${l.conseil === null ? t('anaMana.plusQueTerrains') : l.conseil}
            <span class="ana-badge" style="--ana-verdict:${manque ? 'var(--warn)' : 'var(--ok)'}">${l.conseil === null ? t('anaMana.horsPortee') : (manque ? `−${l.conseil - l.sources}` : 'ok')}</span></td>
          <td>${l.pire ? `${anaNom(l.pire)} <span class="muted small">${esc(l.pire.cost || '')} · ${t('anaMana.tourN', {n: l.tour})}</span>` : '—'}</td>
          <td class="mono">${l.aTemps == null ? '—' : pctAna(l.aTemps)}</td></tr>`;
      }).join('')}</tbody></table></div>` : ''}
    ${difficiles.length ? `<h4 class="ana-h4">${t('anaMana.plusDures')} <span class="small muted">· ${t('anaMana.moyenneDeck', {pct: pctAna(moyenne)})}</span></h4>
      <div class="ana-barres">${difficiles.map(x => anaBarre(anaNom(x.c), x.p, 1, {texte:pctAna(x.p),
        couleur: x.p >= 0.8 ? 'var(--ok)' : (x.p >= 0.6 ? 'var(--warn)' : 'var(--bad)'),
        titre: t('anaMana.dureTitre', {nom: x.c.name, cout: x.c.cost || t('anaMana.sansCout'), tour: Math.max(1, x.c.cmc)})})).join('')}</div>` : ''}
    <h4 class="ana-h4">${t('anaMana.baseTerrains')}</h4>
    <div class="statgrid ana-mini">
      ${anaTuile(String(T.total), t('ana.terrains'))}
      ${anaTuile(String(T.bases), t('anaMana.deBase'), {sous: t('anaMana.autres', {n: T.total - T.bases})})}
      ${anaTuile(String(T.multicolores), t('anaMana.plusieursCouleurs'))}
      ${anaTuile(String(T.engages), t('anaMana.engages'), {sous: t('anaMana.saufCondition', {n: T.conditionnels})})}
      ${anaTuile(String(T.utilitaires), t('anaMana.utilitaires'), {titre:T.utiles.join(', ')})}
    </div>
    <div class="small muted" style="margin-top:6px">${t('anaMana.noteCouleurs', {n: ANA_PARTIES})}</div>`;
}

function anaMains(A) {
  const M = A.mains;
  if (!M) return `<div class="empty">${t('anaMana.septCartes')}</div>`;
  const cols = M.dist.map((p, k) => ({label:String(k), v:p, texte:p >= 0.005 ? pctAna(p) : '',
    couleur: k >= M.bornes[0] && k <= M.bornes[1] ? 'var(--ok)' : 'var(--line2)',
    titre: t('anaMana.terrainsSept', {n: k, pct: pctAna(p, 1)})}));
  const poses = M.poses.map((p, i) => ({label: t('anaMana.tCourt', {n: i + 1}), v:p, texte:pctAna(p), couleur:'var(--brass-d)',
    titre: t('anaMana.auMoinsVus', {n: i + 1, pct: pctAna(p, 1)})}));
  const mull = fmt().commander
    ? anaTuile(pctAna(1 - Math.pow(1 - M.gardable, 2)), t('anaMana.avecMulligan'), {sous: t('anaMana.mulliganGratuit')})
    : anaTuile(pctAna(1 - Math.pow(1 - M.gardable, 2)), t('anaMana.avecMulligan'), {sous: t('anaMana.mainSix')});
  return `<div class="statgrid ana-mini">
      ${anaTuile(nombreAna(M.attendus, 1), t('anaMana.attendus'), {sous: t('anaMana.terrainsSur', {l: M.L, n: M.N})})}
      ${anaTuile(pctAna(M.gardable), t('ana.mainGardable'), {sous: t('anaMana.aTerrains', {a: M.bornes[0], b: M.bornes[1]})})}
      ${anaTuile(pctAna(M.peu), t('anaMana.zeroUn'), {col:'var(--bad)', sous: t('anaMana.aMulliganer')})}
      ${anaTuile(pctAna(M.trop), t('anaMana.ouPlus', {n: M.bornes[1] + 1}), {sous: t('anaMana.inondee')})}
      ${mull}
    </div>
    <h4 class="ana-h4">${t('anaMana.mainDepart')}</h4>
    <div class="ana-legende small"><span><i style="background:var(--ok)"></i>${t('ana.mainGardable')}</span><span><i style="background:var(--line2)"></i>${t('anaMana.aMulliganerMaj')}</span></div>
    ${anaColonnes(cols, {hauteur:90})}
    <h4 class="ana-h4">${t('anaMana.poser')} <span class="small muted">· ${t('anaMana.poserAide')}</span></h4>
    ${anaColonnes(poses, {hauteur:70, max:1})}
    <h4 class="ana-h4">${t('anaMana.voirRole')} <span class="small muted">· ${t('anaMana.auMoinsUne')}</span></h4>
    <div class="scroll"><table class="tbl ana-tbl">
      <thead><tr><th>${t('anaMana.role')}</th><th>${t('ana.cartes')}</th><th>${t('anaMana.enMain')}</th><th>${t('anaMana.auTour', {n: 3})}</th><th>${t('anaMana.auTour', {n: 5})}</th></tr></thead>
      <tbody>${M.roles.map(r => `<tr><td>${esc(CATLABEL[r.r] || r.r)}</td><td class="mono">${r.K}</td>
        <td class="mono">${pctAna(r.main)}</td><td class="mono">${pctAna(r.t3)}</td><td class="mono">${pctAna(r.t5)}</td></tr>`).join('')}</tbody>
    </table></div>
    <div class="small muted" style="margin-top:6px">${t('anaMana.noteMains1')}
      ${piocheSautee() ? t('anaMana.premier') : t('anaMana.multijoueur')}
      ${t('anaMana.noteMains2')}</div>
    <h4 class="ana-h4">${t('anaMana.mainEssai')}</h4>
    <div id="anaMain">${anaMainVue()}</div>`;
}

function anaMiseEnPlace(A) {
  const R = A.sim;
  if (!R.parties) return `<div class="empty">${t('anaMana.tropPeu')}</div>`;
  const tours = 8;
  const cols = Array.from({length:tours}, (_, i) => {
    const m = R.mana[i + 1] / R.parties;
    return {label: t('anaMana.tCourt', {n: i + 1}), v:m, texte:nombreAna(m, 1), couleur:'var(--brass-d)',
      titre: t('anaMana.dispo', {n: i + 1, m: nombreAna(m, 2)})};
  });
  const cmd = A.cmd;
  return `${anaColonnes(cols, {hauteur:90})}
    <div class="statgrid ana-mini">
      ${anaTuile(R.atteint4 ? nombreAna(R.tour4 / R.atteint4, 1) : '—', t('anaMana.tourDes', {n: 4}), {sous: t('anaMana.pctAuTour', {pct: pctAna(partAtteinteAuTour(R.premier4, 4, R.parties)), n: 4})})}
      ${anaTuile(R.atteint6 ? nombreAna(R.tour6 / R.atteint6, 1) : '—', t('anaMana.tourDes', {n: 6}), {sous: t('anaMana.pctAuTour', {pct: pctAna(partAtteinteAuTour(R.premier6, 6, R.parties)), n: 6})})}
      ${anaTuile(pctAna(R.rate[3] / R.parties), t('anaMana.rate3'), {sous: t('anaMana.pctAuTour', {pct: pctAna(R.rate[4] / R.parties), n: 4})})}
      ${cmd ? anaTuile(pctAna(R.cmdATemps / R.parties), t('anaMana.cmdATemps'), {sous: esc(t('anaMana.nomAuTour', {nom: cmd.name, n: Math.max(1, cmd.cmc)}))}) : ''}
    </div>
    <div class="small muted" style="margin-top:6px">${t('anaMana.noteMiseEnPlace', {n: R.parties})}</div>`;
}
