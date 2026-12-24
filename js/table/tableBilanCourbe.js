/* =====================================================================
   js/table/tableBilanCourbe.js — La courbe de vie du bilan

   Le même dessin, rétréci pour un téléphone, n'avait plus que le quart de
   sa surface. Il existe donc en deux formats, un haut et étroit, un large ;
   la feuille de style (css/tableBilan.css) montre celui qui convient, et le
   texte y garde sa taille.

   Rien ne se survole au doigt : toucher un tour le choisit, les flèches
   passent au voisin, et la légende, au-dessus, donne la vie de chacun à ce
   tour. Les tournants portent sur la courbe le numéro qu'ils ont dans la
   liste.
   ===================================================================== */

const FORMATS_COURBE = {
  etroite: {l: 360, h: 330, g: 30, d: 12, haut: 48, bas: 42, traits: 7},
  large: {l: 720, h: 360, g: 36, d: 16, haut: 48, bas: 42, traits: 12}
};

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

/* Le tour que la légende détaille : celui qu'on a touché, ou le dernier. */
function tourBilan(v) {
  const max = v.bilan.points[v.bilan.points.length - 1].t;
  return TABLE.bilanTour == null ? max : Math.max(0, Math.min(max, TABLE.bilanTour));
}

/* Les numéros des tournants, au-dessus de la courbe. Deux tournants voisins
   se placent sur deux étages, sans quoi leurs pastilles se couvriraient. */
function etagesTournants(moments, x) {
  const fins = [];
  return moments.map((m, i) => {
    const cx = x(m.t);
    let e = fins.findIndex(f => cx - f >= 20);
    if (e < 0) e = fins.length < 2 ? fins.length : fins.indexOf(Math.min(...fins));
    fins[e] = cx;
    return {t: m.t, n: i + 1, x: cx, y: 12 + e * 20};
  });
}

/* La courbe de vie, dans un de ses deux formats ; une croix où un joueur sort. */
function courbeVieHTML(v, joueurs, moments, format) {
  const F = FORMATS_COURBE[format], b = v.bilan, courbes = joueurs.map(J => vieBilan(b, J.i)), tous = courbes.flat();
  const tmax = Math.max(1, ...tous.map(p => p.t)), ech = echelleSerie(0, Math.max(1, ...tous.map(p => p.vie))), choisi = tourBilan(v);
  const f = n => Math.round(n * 10) / 10, sol = F.h - F.bas, large = F.l - F.g - F.d;
  const x = k => f(F.g + k / tmax * large), y = n => f(sol - n / ech.haut * (sol - F.haut));
  const pas = echelleSerie(0, tmax * 4 / F.traits).graduations[1] || 1, cran = Math.max(1, Math.round(pas));
  const grille = ech.graduations.map(n => `<line class="ss-grille" x1="${F.g}" x2="${F.l - F.d}" y1="${y(n)}" y2="${y(n)}"/><text class="ss-axe" x="${F.g - 6}" y="${y(n) + 4}" text-anchor="end">${esc(formatNombre(n))}</text>`).join('');
  const abscisse = Array.from({length: Math.floor(tmax / cran) + 1}, (_, k) => k * cran).map(k => `<text class="ss-axe" x="${x(k)}" y="${sol + 17}" text-anchor="middle">${k}</text>`).join('');
  const reperes = etagesTournants(moments, x).map(m => `<line class="tbi-repere" x1="${m.x}" x2="${m.x}" y1="${m.y + 9}" y2="${sol}"/>
    <g class="tbi-num"><circle cx="${m.x}" cy="${m.y}" r="9"/><text x="${m.x}" y="${m.y}" dy=".36em" text-anchor="middle">${m.n}</text></g>`).join('');
  const lignes = courbes.map((pts, i) => {
    const d = pts[pts.length - 1], tr = SERIE_TRACES[i % SERIE_TRACES.length], e = 5, sort = b.joueurs[joueurs[i].i].elim != null;
    return `<polyline class="ss-ligne ss-s${i}" points="${pts.map(p => x(p.t) + ',' + y(p.vie)).join(' ')}"${tr ? ` stroke-dasharray="${tr}"` : ''}/>${sort
      ? `<path class="ss-ligne ss-s${i}" d="M${f(x(d.t) - e)} ${f(y(d.vie) - e)}l${2 * e} ${2 * e}m0 ${-2 * e}l${-2 * e} ${2 * e}"/>` : ''}`;
  }).join('');
  const points = courbes.map((pts, i) => { const p = pts.find(q => q.t === choisi); return p ? `<circle class="tbi-point ss-s${i}" cx="${x(p.t)}" cy="${y(p.vie)}" r="5"/>` : ''; }).join('');
  const touches = Array.from({length: tmax + 1}, (_, k) => `<rect data-act="tBilanTour" data-i="${k}" x="${f(x(k) - large / tmax / 2)}" y="0" width="${f(large / tmax)}" height="${F.h}"/>`).join('');
  return `<svg class="ss tbi-courbe ${format}" viewBox="0 0 ${F.l} ${F.h}" role="img" aria-label="${esc(t('bilan.vieAria'))}">${grille}${abscisse}
    <text class="ss-axe" x="${F.g + large / 2}" y="${F.h - 6}" text-anchor="middle">${esc(t('bilan.axe'))}</text>${reperes}
    <line class="tbi-choisi" x1="${x(choisi)}" x2="${x(choisi)}" y1="${F.haut - 6}" y2="${sol}"/>${lignes}${points}<g class="tbi-touches">${touches}</g></svg>`;
}

/* Le trait d'un joueur, tel que la courbe le dessine. */
const traitJoueur = i => `<svg class="tbi-trait" viewBox="0 0 28 8" aria-hidden="true"><line class="ss-ligne ss-s${i}" x1="1" x2="27" y1="4" y2="4"${SERIE_TRACES[i % SERIE_TRACES.length] ? ` stroke-dasharray="${SERIE_TRACES[i % SERIE_TRACES.length]}"` : ''}/></svg>`;

/* La légende, qui dit aussi la vie de chacun au tour choisi, et de quoi
   passer d'un tour à l'autre sans viser la courbe. */
function legendeVieHTML(v, joueurs) {
  const k = tourBilan(v), max = v.bilan.points[v.bilan.points.length - 1].t;
  const fleche = (sens, signe, lib, borne) => `<button type="button" class="btn tbi-pas" data-act="tBilanTour" data-i="${k + sens}" data-pas="${sens}"${k === borne ? ' disabled' : ''} aria-label="${t(lib)}">${signe}</button>`;
  return `<div class="tbi-tour">${fleche(-1, '‹', 'bilan.precedent', 0)}<b aria-live="polite">${k ? t('bilan.auTour', {n: k}) : t('bilan.auDepart')}</b>${fleche(1, '›', 'bilan.suivant', max)}</div>
    <ul class="tbi-legende">${joueurs.map((J, i) => {
    const pts = vieBilan(v.bilan, J.i), p = pts.find(q => q.t === k), elim = v.bilan.joueurs[J.i].elim, sorti = elim != null && k >= elim;
    return `<li class="${sorti ? 'sorti' : ''}">${traitJoueur(i)}<span class="tbi-nom">${esc(J.nom)}</span>${sorti ? `<small>${t('bilan.sortiCourt', {n: elim})}</small>` : `<b>${p ? formatNombre(p.vie) : '—'}</b>`}</li>`;
  }).join('')}</ul>`;
}

/* Choisir un tour : le repeint garde le défilement (`data-defile`), et l'on
   rend au clavier la flèche qu'il vient de presser. */
function regleTourBilan(k) {
  const el = document.activeElement, pas = el && el.dataset ? el.dataset.pas : null;
  TABLE.bilanTour = k;
  renduTable();
  const b = pas && document.querySelector(`#table .tbi [data-pas="${pas}"]`);
  if (b) b.focus({preventScroll: true});
}
