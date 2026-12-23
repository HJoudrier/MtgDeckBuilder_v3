/* =====================================================================
   js/simulation/simSeries.js — Les courbes d'un lot : chaque mesure, tour après tour

   Un graphique par mesure (js/jeu/jeuSeries.js), une courbe par deck de la
   table : la moyenne sur les parties qui ont atteint ce tour, et autour
   d'elle la bande d'un écart-type. En abscisse, le tour du joueur — son
   premier, son deuxième… — et non le tour de la table, pour que deux
   joueurs se comparent à nombre de tours égal.

   Plus les tours avancent, moins il reste de parties : celles qui durent
   sont les parties lentes, et leurs moyennes ne sont plus celles de tout
   le lot. Une courbe s'arrête donc au dernier tour que cinq parties au
   moins — et un dixième de celles qui ont commencé — ont atteint ; le
   nombre de parties de chaque point se lit dans l'infobulle.
   Le dessin est du SVG écrit à la main, l'infobulle un `<title>` natif :
   aucun écouteur, aucune bibliothèque.
   ===================================================================== */

const SERIE_MIN_PARTIES = 5;
const SERIE_MIN_PART = 0.1;

/* Les mesures, rangées en groupes qui se lisent ensemble. */
const SERIE_GROUPES = [
  ['table', ['creatures', 'puissance', 'terrains']],
  ['mana', ['manaDispo', 'manaDepense', 'sorts']],
  ['combat', ['degats', 'degatsCreat', 'recus']],
  ['ressources', ['main', 'vie']]
];

/* Un deck se reconnaît à sa couleur ET à son tracé : le deck testé est plein et épais, les autres pointillés. */
const SERIE_TRACES = ['', '7 4', '2 4', '9 4 2 4', '5 3 1 3', '12 4'];

/* Les points d'une courbe : du premier tour jusqu'à celui où l'échantillon devient trop mince. */
function pointsSerie(tours) {
  const debut = tours.length ? tours[0][0] : 0, pts = [];
  for (let i = 0; i < tours.length; i++) {
    const [n, moy, sd] = tours[i];
    if (n < SERIE_MIN_PARTIES || n < debut * SERIE_MIN_PART) break;
    pts.push({tour: i + 1, n, moy, sd});
  }
  return pts;
}

/* Une échelle aux graduations rondes, qui contient [min, max]. */
function echelleSerie(min, max) {
  const etendue = max - min || 1, brut = etendue / 4, mag = Math.pow(10, Math.floor(Math.log10(brut)));
  const f = brut / mag, pas = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * mag;
  const bas = Math.floor(min / pas + 1e-9) * pas, haut = Math.ceil(max / pas - 1e-9) * pas, graduations = [];
  for (let v = bas; v <= haut + pas / 2; v += pas) graduations.push(Math.round(v * 1e6) / 1e6);
  return {bas, haut, graduations};
}

const SERIE_L = 360, SERIE_H = 200, SERIE_G = 38, SERIE_D = 10, SERIE_HAUT = 10, SERIE_BAS = 28;

/* Le graphique d'une mesure. `courbes[i]` : les points du deck i. */
function graphiqueSerie(mesure, courbes, noms) {
  const toutes = courbes.flat();
  const titre = t('simSerie.m.' + mesure);
  if (!toutes.length) return `<div class="ss-vide small muted">${t('simSerie.assezDeParties')}</div>`;
  const tmax = Math.max(...toutes.map(p => p.tour));
  const ech = echelleSerie(Math.min(0, ...toutes.map(p => p.moy - p.sd)), Math.max(1e-9, ...toutes.map(p => p.moy + p.sd)));
  const x = tour => SERIE_G + (tmax > 1 ? (tour - 1) / (tmax - 1) : 0.5) * (SERIE_L - SERIE_G - SERIE_D);
  const y = v => SERIE_H - SERIE_BAS - (v - ech.bas) / (ech.haut - ech.bas) * (SERIE_H - SERIE_BAS - SERIE_HAUT);
  const f = v => Math.round(v * 10) / 10;
  const pas = tmax <= 12 ? 1 : tmax <= 30 ? 5 : tmax <= 100 ? 10 : 50;
  const reperes = [];
  for (let k = 1; k <= tmax; k++) if (k === 1 || k % pas === 0) reperes.push(k);
  const grille = ech.graduations.map(v => `<line class="ss-grille" x1="${SERIE_G}" x2="${SERIE_L - SERIE_D}" y1="${f(y(v))}" y2="${f(y(v))}"/>
    <text class="ss-axe" x="${SERIE_G - 5}" y="${f(y(v)) + 4}" text-anchor="end">${esc(nombreAna(v, ech.graduations.every(g => Number.isInteger(g)) ? 0 : 1))}</text>`).join('');
  const abscisse = reperes.map(k => `<text class="ss-axe" x="${f(x(k))}" y="${SERIE_H - SERIE_BAS + 15}" text-anchor="middle">${k}</text>`).join('');
  const bandes = courbes.map((pts, i) => {
    if (pts.length < 2) return '';
    const haut = pts.map(p => `${f(x(p.tour))},${f(y(p.moy + p.sd))}`), bas = pts.slice().reverse().map(p => `${f(x(p.tour))},${f(y(p.moy - p.sd))}`);
    return `<polygon class="ss-bande ss-s${i}" points="${haut.concat(bas).join(' ')}"/>`;
  }).join('');
  const lignes = courbes.map((pts, i) => !pts.length ? '' :
    `<polyline class="ss-ligne ss-s${i}" points="${pts.map(p => `${f(x(p.tour))},${f(y(p.moy))}`).join(' ')}"${SERIE_TRACES[i % SERIE_TRACES.length] ? ` stroke-dasharray="${SERIE_TRACES[i % SERIE_TRACES.length]}"` : ''}/>`
    + pts.map(p => `<circle class="ss-point ss-s${i}" cx="${f(x(p.tour))}" cy="${f(y(p.moy))}" r="${i ? 2 : 2.6}"/>`).join('')).join('');
  /* Une bande de survol par tour, d'un bord à l'autre de son créneau : son infobulle les nomme tous. */
  const larg = tmax > 1 ? (SERIE_L - SERIE_G - SERIE_D) / (tmax - 1) : SERIE_L - SERIE_G - SERIE_D;
  const survols = Array.from({length: tmax}, (_, k) => {
    const tour = k + 1;
    const lignesTexte = courbes.map((pts, i) => pts.find(p => p.tour === tour)).map((p, i) => p
      ? t('simSerie.survolDeck', {deck: noms[i], moy: nombreAna(p.moy, 1), sd: nombreAna(p.sd, 1), n: p.n}) : null).filter(Boolean);
    return `<rect class="ss-survol" x="${f(x(tour) - larg / 2)}" y="${SERIE_HAUT}" width="${f(larg)}" height="${SERIE_H - SERIE_BAS - SERIE_HAUT}"><title>${esc([t('simSerie.survolTour', {tour}), ...lignesTexte].join('\n'))}</title></rect>`;
  }).join('');
  return `<svg class="ss" viewBox="0 0 ${SERIE_L} ${SERIE_H}" role="img" aria-label="${esc(t('simSerie.aria', {mesure: titre}))}">
    ${grille}${abscisse}
    <text class="ss-axe" x="${(SERIE_G + SERIE_L - SERIE_D) / 2}" y="${SERIE_H - 2}" text-anchor="middle">${t('simSerie.axeX')}</text>
    ${bandes}${lignes}${survols}</svg>`;
}

/* La légende commune : un tracé et un nom par deck. */
function legendeSerie(noms) {
  return `<div class="ss-legende">${noms.map((nom, i) => `<span class="ss-leg"><svg width="30" height="10" aria-hidden="true"><line class="ss-ligne ss-s${i}" x1="1" x2="29" y1="5" y2="5"${SERIE_TRACES[i % SERIE_TRACES.length] ? ` stroke-dasharray="${SERIE_TRACES[i % SERIE_TRACES.length]}"` : ''}/></svg>${esc(nom)}</span>`).join('')}</div>`;
}

/* Le bloc des courbes d'un lot. Un lot joué avant que le moteur ne relève les tours n'en a pas. */
function seriesHTML(lot) {
  const s = lot.resume.series;
  if (!s || !s.decks) return `<div class="sim-bloc small muted">${t('simSerie.absente')}</div>`;
  const noms = [lot.deckNom, ...lot.advNoms];
  const corps = SERIE_GROUPES.map(([cle, mesures]) => `<h4>${t('simSerie.g.' + cle)}</h4><div class="ss-grille-g">${mesures.map(m => {
    const k = s.mesures.indexOf(m);
    if (k < 0) return '';
    const courbes = s.decks.map(d => pointsSerie(d[k] || []));
    return `<figure class="ss-fig"><figcaption><b>${t('simSerie.m.' + m)}</b><span class="small muted"> — ${t('simSerie.aide.' + m)}</span></figcaption>${graphiqueSerie(m, courbes, noms)}</figure>`;
  }).join('')}</div>`).join('');
  return `<details class="sim-bloc" open><summary><b>${t('simSerie.titre')}</b> <span class="small muted">— ${t('simSerie.sousTitre')}</span></summary>
    ${legendeSerie(noms)}${corps}<div class="small muted">${t('simSerie.note', {min: SERIE_MIN_PARTIES, pct: pctAna(SERIE_MIN_PART)})}</div></details>`;
}
