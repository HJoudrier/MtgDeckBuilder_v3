/* =====================================================================
   js/cube/cubeSynergie.js — Les liens entre les cartes d'un cube

   Le graphe des capacités (js/graphe/) dit ce qu'une carte produit et ce qu'une
   autre attend. Une carte vaut mieux dans un cube qui la nourrit, et une carte
   que rien n'y nourrit y vaut moins : la composition en tient compte, carte après
   carte (js/cube/cubeGenere.js).

   Un lien ne compte que si les deux cartes peuvent se jouer ensemble : à deux
   couleurs, dans un cube qu'on drafte ; toujours, dans un cubelet, où toute carte
   est un terrain de n'importe quelle couleur. Et il se compte en part, non en
   nombre : dix cartes qui donnent des points de vie font un thème parmi cent, un
   accident parmi cinq cents.
   ===================================================================== */

/* Ce que les liens pèsent au plus face à la valeur d'une carte. Assez pour départager deux bonnes cartes, trop peu pour en faire entrer une mauvaise. */
const CUBE_SYN_POIDS = 2.2;
/* La part du cube qui suffit à nourrir une capacité. */
const CUBE_SYN_ASSEZ = 0.08;
/* Au-delà du quart des cartes, une capacité cesse de choisir ses partenaires ; à la moitié, elle ne dit plus rien : « quand
   vous lancez un sort » n'est pas une synergie. Une centaine de cartes suffit à en juger. */
const CUBE_SYN_LARGE = 0.25, CUBE_SYN_ECHANTILLON = 150;
/* Tant que le cube est presque vide, deux liens ne prouvent rien. */
const CUBE_SYN_ELAN = 15;

/* Deux cartes, se jouent-elles dans le même deck ? */
const compatiblesCube = (a, b, cubelet) => cubelet || new Set([...a, ...b]).size <= 2;

/* Les capacités qui se relient : comme partout, celles de la carte pour elle-même, et ce qu'elle guette chez l'adversaire (js/graphe/synergies.js). */
const produitsDe = card => ((card.an && card.an.produces) || []).filter(p => p.scope === 'self');
const attentesDe = card => ((card.an && card.an.triggers) || []).filter(x => x.scope === 'self' || x.q.portee === 'adversaire');

/* De quoi juger une attente : 1 si peu de cartes la nourrissent, 0 si n'importe laquelle le fait. */
function precisionAttente(sorts) {
  const pas = Math.max(1, Math.floor(sorts.length / CUBE_SYN_ECHANTILLON)), temoins = sorts.filter((_, i) => i % pas === 0).map(f => produitsDe(f.card).map(p => ({p, c: feedsDe(p)})));
  return x => {
    const part = temoins.filter(l => l.some(o => o.c.includes(x.c) && compat(o.p, x) > 0)).length / Math.max(1, temoins.length);
    return Math.max(0, Math.min(1, 2 - part / CUBE_SYN_LARGE));
  };
}

/* Ce qu'une carte attend, chaque attente avec ce qu'elle vaut, sans celles que tout nourrit. */
const attentesPrecises = (L, f) => attentesDe(f.card).map(x => ({f, x, w: L.precision(x)})).filter(o => o.w > 0);

/* L'index des liens d'un ensemble de cartes : pour chaque concept, qui le produit et qui l'attend. Comparer chaque
   carte à chaque autre prendrait vingt secondes sur un cube de 540. `fiches` : celles de `ficheCube()`, sans les terrains. */
function indexLiensCube(fiches, cubelet) {
  const L = {cubelet, produit: new Map(), attend: new Map(), siennes: new Map(), par: new Map(), couleurs: new Map()};
  const pousse = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  const sorts = fiches.filter(f => f.card && f.section !== 'terrains');
  L.precision = precisionAttente(sorts);
  sorts.forEach(f => {
    L.par.set(f, new Map());
    produitsDe(f.card).forEach(p => feedsDe(p).forEach(k => pousse(L.produit, k, {f, p})));
    L.siennes.set(f, attentesPrecises(L, f));
    L.siennes.get(f).forEach(o => pousse(L.attend, o.x.c, o));
  });
  return L;
}

/* Une carte entre dans le cube : ses liens avec toutes les autres, posées ou candidates, s'ajoutent aux leurs. Une carte gardée
   d'avance n'est pas une candidate : ce qu'elle attend se juge alors sur place. */
function compteLiensCube(L, f) {
  if (!f.card || f.section === 'terrains') return;
  const cle = f.couleurs.join(''), touches = new Map();
  L.couleurs.set(cle, (L.couleurs.get(cle) || 0) + 1);
  const lie = (g, famille, k) => {
    if (k <= 0 || g.nom === f.nom) return;
    if (!touches.has(g)) touches.set(g, compatiblesCube(f.couleurs, g.couleurs, L.cubelet) ? new Map() : null);
    const m = touches.get(g);
    if (m && !(m.get(famille) >= k)) m.set(famille, k);
  };
  produitsDe(f.card).forEach(p => feedsDe(p).forEach(c => (L.attend.get(c) || []).forEach(o => lie(o.f, c + '|recoit', compat(p, o.x) * o.w))));
  (L.siennes.get(f) || attentesPrecises(L, f)).forEach(({x, w}) => (L.produit.get(x.c) || []).forEach(o => lie(o.f, x.c + '|donne', compat(o.p, x) * w)));
  touches.forEach((m, g) => { if (m) m.forEach((k, famille) => L.par.get(g).set(famille, (L.par.get(g).get(famille) || 0) + k)); });
}

/* Combien de cartes du cube peuvent se jouer avec celle-ci. */
function voisinesCube(L, f) {
  let n = 0;
  L.couleurs.forEach((k, cle) => { if (compatiblesCube(f.couleurs, cle.split(''), L.cubelet)) n += k; });
  return n;
}

/* Ce que les liens d'une carte ajoutent à sa valeur. La meilleure famille fait le poids, les deux suivantes le nuancent :
   une carte bavarde, reliée un peu à tout, ne passe pas devant celle qui tient un thème. */
function noteLiensCube(L, f, voisines) {
  const m = L.par.get(f);
  if (!m || !m.size) return 0;
  const total = voisines + CUBE_SYN_ELAN;
  let a = 0, b = 0, c = 0;
  m.forEach(s => {
    const v = Math.min(1, s / total / CUBE_SYN_ASSEZ);
    if (v > a) { c = b; b = a; a = v; } else if (v > b) { c = b; b = v; } else if (v > c) c = v;
  });
  return CUBE_SYN_POIDS * (a + 0.5 * b + 0.25 * c) / 1.75;
}

/* —— Sur la page ———————————————————————————————————————————————— */

/* Sous trois partenaires, une carte ne tient à rien dans le cube. */
const CUBE_PARTENAIRES = 3, CUBE_THEMES = 8;

/* Les thèmes d'un cube : pour chaque concept, combien de cartes le fournissent et combien en profitent, les plus suivis
   d'abord ; et combien de cartes ont assez de partenaires. */
function bilanLiensCube(c) {
  const sorts = c.cartes.map(carteCube).filter(card => card && !card.unknown && !card.isLand).map(ficheCube);
  const L = indexLiensCube(sorts, estCubelet(c)), themes = new Map();
  sorts.forEach(f => compteLiensCube(L, f));
  let reliees = 0;
  sorts.forEach(f => {
    const m = L.par.get(f);
    if ([...m.values()].some(n => n >= CUBE_PARTENAIRES)) reliees++;
    m.forEach((n, famille) => {
      const [concept, sens] = famille.split('|');
      if (!themes.has(concept)) themes.set(concept, {concept, donne: 0, recoit: 0, poids: 0});
      const x = themes.get(concept);
      x[sens]++;
      if (sens === 'recoit') x.poids += n;
    });
  });
  return {n: sorts.length, reliees, themes: [...themes.values()].filter(x => x.recoit > 1).sort((a, b) => b.poids - a.poids).slice(0, CUBE_THEMES)};
}

function liensCubeHTML(c) {
  const b = bilanLiensCube(c);
  if (!b.themes.length) return '';
  return `<h4>${t('cube.liens')}</h4><p class="small muted">${t('cube.liensAide', {n: b.reliees, total: b.n, min: CUBE_PARTENAIRES})}</p>
    <ul class="cube-archetypes">${b.themes.map(x => `<li><span><b>${esc(NODE[x.concept] ? NODE[x.concept].label : x.concept)}</b><br>
      <small class="muted">${esc(t('cube.liensDonne', {n: x.donne}))} · ${esc(t('cube.liensRecoit', {n: x.recoit}))}</small></span></li>`).join('')}</ul>`;
}
