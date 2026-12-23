/* =====================================================================
   js/table/tableBilan.js — Le bilan d'une partie finie

   Comment la partie a basculé : la vie de chacun tour après tour, les
   moments qui l'ont fait tourner, ce que chaque joueur a infligé, lancé et
   payé. Tout se lit dans la vue (`v.bilan`, js/jeu/jeuBilan.js) : l'invité a
   le même bilan que l'hôte. La fenêtre s'ouvre d'un bouton, pas d'elle-même :
   on veut d'abord voir le dernier coup porter.

   Une courbe se reconnaît à sa couleur ET à son tracé, comme celles d'un lot
   (js/simulation/simSeries.js), et ses valeurs s'écrivent en tableau dessous :
   un doigt ne survole rien.
   ===================================================================== */

const BILAN_CHUTES = 3, BILAN_BALAYAGES = 2;

function ouvreBilan(oui) {
  TABLE.bilan = oui;
  renduTable();
}

/* Les joueurs dans l'ordre de lecture : soi d'abord, puis l'ordre du tour. */
const ordreBilan = v => v.joueurs.map((_, k) => v.joueurs[(v.moi + k) % v.joueurs.length]);

/* La vie d'un joueur, du départ au tour où il quitte la partie. Une vie sous
   zéro se montre à zéro : au-delà, elle ne dit plus rien. */
function vieBilan(b, j) {
  const pts = [{t: 0, vie: b.joueurs[j].depart}];
  for (const p of b.points) {
    pts.push({t: p.t, vie: Math.max(0, p.vie[j])});
    if (b.joueurs[j].elim != null && p.t >= b.joueurs[j].elim) break;
  }
  return pts;
}

/* Les moments qui ont fait tourner la partie : chaque joueur éliminé, les
   plus grosses pertes de vie d'un seul tour, les tours où la table a perdu
   le plus de créatures. Les créatures d'un joueur qui sort ne comptent pas :
   elles partent avec lui. */
function tournantsBilan(v) {
  const b = v.bilan, elims = [], chutes = [], balayages = [];
  b.joueurs.forEach((x, j) => { if (x.elim != null) elims.push({t: x.elim, j, genre: 'elim'}); });
  b.points.forEach((p, k) => {
    const av = k ? b.points[k - 1] : {vie: b.joueurs.map(x => x.depart), crea: b.joueurs.map(() => 0)};
    let mortes = 0;
    b.joueurs.forEach((x, j) => {
      if (x.elim != null && p.t >= x.elim) return;
      const n = av.vie[j] - p.vie[j];
      if (n >= Math.max(5, x.depart * .2)) chutes.push({t: p.t, j, n, genre: 'chute'});
      mortes += Math.max(0, av.crea[j] - p.crea[j]);
    });
    if (mortes >= 4) balayages.push({t: p.t, n: mortes, genre: 'balayage'});
  });
  const plus = (l, n) => l.sort((x, y) => y.n - x.n).slice(0, n);
  return [...elims, ...plus(chutes, BILAN_CHUTES), ...plus(balayages, BILAN_BALAYAGES)].sort((x, y) => x.t - y.t);
}

function tournantHTML(m, v) {
  const p = v.bilan.points.find(x => x.t === m.t), J = m.j != null ? v.joueurs[m.j] : null;
  const p2 = {n: m.n, nom: J ? J.nom : '', raison: J ? CAUSES[J.raison] || t('raison.' + J.raison) : ''};
  return `<li><b>${esc(t('phase.tour', {n: m.t}))}</b>${p ? ` <small class="muted">${esc(t('bilan.auTourDe', {nom: v.joueurs[p.a].nom}))}</small>` : ''} — ${esc(t('bilan.' + m.genre, p2))}</li>`;
}

const BIL_L = 640, BIL_H = 260, BIL_G = 48, BIL_D = 14, BIL_HAUT = 12, BIL_BAS = 52;

/* La vie de chacun, tour après tour ; une croix où un joueur sort. */
function courbeVieHTML(v, joueurs) {
  const b = v.bilan, courbes = joueurs.map(J => vieBilan(b, J.i));
  const tmax = Math.max(1, ...courbes.flat().map(p => p.t)), ech = echelleSerie(0, Math.max(1, ...courbes.flat().map(p => p.vie)));
  const f = x => Math.round(x * 10) / 10;
  const x = k => f(BIL_G + k / tmax * (BIL_L - BIL_G - BIL_D)), y = n => f(BIL_H - BIL_BAS - n / ech.haut * (BIL_H - BIL_BAS - BIL_HAUT));
  const pas = Math.max(1, Math.ceil(tmax / 10));
  const grille = ech.graduations.map(n => `<line class="ss-grille" x1="${BIL_G}" x2="${BIL_L - BIL_D}" y1="${y(n)}" y2="${y(n)}"/><text class="ss-axe" x="${BIL_G - 6}" y="${y(n) + 5}" text-anchor="end">${esc(formatNombre(n))}</text>`).join('');
  const abscisse = Array.from({length: Math.floor(tmax / pas) + 1}, (_, k) => k * pas).map(k => `<text class="ss-axe" x="${x(k)}" y="${BIL_H - BIL_BAS + 21}" text-anchor="middle">${k}</text>`).join('');
  const lignes = courbes.map((pts, i) => {
    const d = pts[pts.length - 1], tr = SERIE_TRACES[i % SERIE_TRACES.length], e = 5;
    return `<polyline class="ss-ligne ss-s${i}" points="${pts.map(p => x(p.t) + ',' + y(p.vie)).join(' ')}"${tr ? ` stroke-dasharray="${tr}"` : ''}/>${b.joueurs[joueurs[i].i].elim != null
      ? `<path class="ss-ligne ss-s${i}" d="M${x(d.t) - e} ${y(d.vie) - e}l${2 * e} ${2 * e}m0 ${-2 * e}l${-2 * e} ${2 * e}"/>` : ''}`;
  }).join('');
  return `<svg class="ss tbi-courbe" viewBox="0 0 ${BIL_L} ${BIL_H}" role="img" aria-label="${esc(t('bilan.vieAria'))}">${grille}${abscisse}
    <text class="ss-axe" x="${(BIL_G + BIL_L - BIL_D) / 2}" y="${BIL_H - 6}" text-anchor="middle">${esc(t('bilan.axe'))}</text>${lignes}</svg>`;
}

/* Les mêmes valeurs en tableau, un tour par ligne. */
function tableVieHTML(v, joueurs) {
  const pts = joueurs.map(J => new Map(vieBilan(v.bilan, J.i).map(p => [p.t, p.vie])));
  return `<details><summary class="small">${t('bilan.chiffres')}</summary><div class="scroll"><table class="tbl"><thead><tr><th>${t('bilan.tour')}</th>${joueurs.map(J => `<th>${esc(J.nom)}</th>`).join('')}</tr></thead>
    <tbody>${[0, ...v.bilan.points.map(p => p.t)].map(k => `<tr><td>${k || t('bilan.depart')}</td>${pts.map(m => `<td class="mono">${m.has(k) ? formatNombre(m.get(k)) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}

/* Une ligne par joueur : ce qu'il a infligé, reçu, lancé et payé. */
function joueursBilanHTML(v, joueurs) {
  return `<div class="scroll"><table class="tbl"><thead><tr><th>${t('bilan.joueur')}</th><th>${t('bilan.infliges')}</th><th>${t('bilan.recus')}</th><th>${t('bilan.sorts')}</th><th>${t('bilan.mana')}</th></tr></thead>
    <tbody>${joueurs.map(J => {
      const x = v.bilan.joueurs[J.i];
      return `<tr><td>${v.fin.gagnant === J.i ? '♛ ' : ''}${esc(J.nom)}</td><td class="mono">${x.degats}</td><td class="mono">${x.recus}</td><td class="mono">${x.sorts}</td>
        <td class="mono">${x.manaDepense} / ${x.manaDispo}${x.manaDispo ? ` <small class="muted">${pctAna(x.manaDepense / x.manaDispo)}</small>` : ''}</td></tr>`;
    }).join('')}</tbody></table></div>`;
}

function bilanHTML(v) {
  if (!TABLE.bilan || !v || !v.fin || !v.bilan) return '';
  const joueurs = ordreBilan(v), moments = tournantsBilan(v), fortes = joueurs.filter(J => v.bilan.joueurs[J.i].carte);
  return `<div class="tl-voile" data-act="tFermeBilan"></div>
    <div class="tm tbi" role="dialog" aria-label="${t('bilan.titre')}"><div class="row"><b>${t('bilan.titre')}</b>
      <button type="button" class="btn sm ml-auto" data-act="tFermeBilan" aria-label="${t('commun.fermer')}">✕</button></div>
      <div class="small">${esc(resultatFin(v))} ${t('bilan.duree', {n: v.tour})}</div>
      <h4>${t('bilan.vie')}</h4>${legendeSerie(joueurs.map(J => J.nom))}${courbeVieHTML(v, joueurs)}${tableVieHTML(v, joueurs)}
      ${moments.length ? `<h4>${t('bilan.tournants')}</h4><ul class="tbi-tournants">${moments.map(m => tournantHTML(m, v)).join('')}</ul>` : ''}
      <h4>${t('bilan.joueurs')}</h4>${joueursBilanHTML(v, joueurs)}<div class="small muted">${t('bilan.manaAide')}</div>
      ${fortes.length ? `<h4>${t('bilan.cartes')}</h4><ul class="tbi-tournants">${fortes.map(J => { const c = v.bilan.joueurs[J.i].carte;
        return `<li>${esc(J.nom)} — <b>${esc(nomAffiche(c.nom))}</b>, ${esc(t('bilan.blessures', {n: c.n}))}</li>`; }).join('')}</ul>` : ''}</div>`;
}
