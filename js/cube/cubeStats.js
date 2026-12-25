/* =====================================================================
   js/cube/cubeStats.js — Les statistiques d'un cube, sur sa page

   Le tableau d'équilibre dit si chaque section a son compte ; les
   statistiques regardent le cube d'un bloc : à quelle vitesse il se joue, de
   quoi il est fait, ce qu'il vaut. Les tuiles, les barres et les colonnes
   sont celles de l'onglet Analyse (js/analyse/anaGraphiques.js).

   Elles portent sur les seules cartes que l'atelier connaît : une carte sans
   fiche n'a ni coût, ni type, ni prix à verser dans une moyenne.
   ===================================================================== */

/* Les entrées les plus nombreuses d'un compte, à égalité dans l'ordre des noms. */
function premiersCube(compte, max) {
  return [...compte.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))).slice(0, max);
}

/* Les chiffres d'un cube, tirés de son bilan (`bilanCube()`, js/cube/cubes.js).
   `sorts` écarte les terrains : ils n'ont pas de coût, et les compter à zéro
   ferait passer pour rapide un cube qui a seulement beaucoup de terrains. */
function statsCube(b) {
  const fiches = CUBE_SECTIONS.flatMap(s => b.sections[s]), sorts = fiches.filter(f => f.section !== 'terrains');
  const chiffrees = fiches.filter(f => f.prix > 0);
  const x = {n: fiches.length, sorts: sorts.length, chiffrees,
    cmcMoyen: sorts.reduce((a, f) => a + (f.card.cmc || 0), 0) / sorts.length,
    cmcMedian: medianePonderee(sorts.map(f => [f.card.cmc || 0, 1])),
    creatures: sorts.filter(f => f.creature).length, reponses: sorts.filter(f => f.reponse).length,
    multicolores: sorts.filter(f => f.couleurs.length > 1).length,
    valeur: chiffrees.reduce((a, f) => a + f.prix, 0), prixMedian: medianePonderee(chiffrees.map(f => [f.prix, 1])),
    possedees: fiches.filter(f => quantiteCollection(f.nom) > 0).length,
    courbe: Array.from({length: 8}, () => ({creatures: 0, autres: 0})),
    types: {}, couleurs: {}, raretes: {}, sansRarete: 0, motsCles: new Map(), tribus: new Map()};
  CUBE_COULEURS.forEach(k => { x.couleurs[k] = {cartes: 0, symboles: 0}; });
  const plus = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  fiches.forEach(f => {
    const ty = mainType(f.card), r = rareteCube(f.card);
    x.types[ty] = x.types[ty] || {n: 0, cmc: 0};
    x.types[ty].n++;
    x.types[ty].cmc += f.card.cmc || 0;
    if (r) x.raretes[r] = (x.raretes[r] || 0) + 1; else x.sansRarete++;
  });
  sorts.forEach(f => {
    x.courbe[Math.min(7, Math.max(0, Math.round(f.card.cmc || 0)))][f.creature ? 'creatures' : 'autres']++;
    const pips = pipsCarte(f.card);
    CUBE_COULEURS.forEach(k => { x.couleurs[k].symboles += pips[k] || 0; });
    f.couleurs.forEach(k => { x.couleurs[k].cartes++; });
    if (!f.creature) return;
    motsClesDe(f.card).forEach(k => plus(x.motsCles, k));
    sousTypesCarte(f.card).forEach(k => plus(x.tribus, k));
  });
  return x;
}

function tuilesStatsCube(x) {
  const part = n => pctAna(x.sorts ? n / x.sorts : NaN);
  return `<div class="statgrid ana-mini">
    ${anaTuile(nombreAna(x.cmcMoyen), t('ana.coutMoyen'), {sous: t('cubeStats.median', {v: nombreAna(x.cmcMedian, x.cmcMedian % 1 ? 1 : 0)})})}
    ${anaTuile(part(x.creatures), t('ana.creatures'), {sous: t('commun.nCartes', {n: x.creatures})})}
    ${anaTuile(part(x.reponses), t('cubeStats.reponses'), {sous: t('commun.nCartes', {n: x.reponses}), titre: t('cubeStats.reponsesInfo')})}
    ${anaTuile(part(x.multicolores), t('cubeStats.multicolores'), {sous: t('commun.nCartes', {n: x.multicolores})})}
    ${anaTuile(pctAna(x.possedees / x.n), t('cubeStats.possedees'), {sous: t('cubeStats.sur', {n: x.possedees, total: x.n})})}
    ${x.chiffrees.length ? anaTuile(eur(x.valeur), t('commun.valeur'), {sous: t('cubeStats.prixMedian', {prix: eur(x.prixMedian)}), titre: t('cubeStats.valeurInfo')}) : ''}
  </div>`;
}

/* La courbe, coupée entre les créatures et le reste. Deux teintes éloignées
   en clarté comme en couleur : on les distingue sans voir les couleurs. */
function courbeStatsCube(x) {
  return `<h4 class="ana-h4">${t('cubeStats.courbe')}</h4>
    <div class="ana-legende small"><span><i style="background:var(--brass-d)"></i>${t('ana.creatures')}</span><span><i style="background:var(--edh)"></i>${t('ana.autresSorts')}</span></div>
    ${anaColonnes(x.courbe.map((k, i) => ({label: i === 7 ? '7+' : String(i), v: k.creatures + k.autres,
    titre: t('ana.colonne', {cout: i === 7 ? t('ana.septPlus') : i, cre: k.creatures, autre: k.autres}),
    segments: [{v: k.creatures, couleur: 'var(--brass-d)'}, {v: k.autres, couleur: 'var(--edh)'}]})))}`;
}

/* Un groupe de barres sous son titre, à l'échelle de la plus longue ; rien si
   tout y est vide. `lignes` : {label, v, texte, titre, couleur}. */
function barresStatsCube(titre, lignes, note) {
  const vues = lignes.filter(l => l.v > 0), max = Math.max(1, ...vues.map(l => l.v));
  return vues.length ? `<div><h4 class="ana-h4">${titre}</h4><div class="ana-barres">${vues.map(l => anaBarre(l.label, l.v, max, l)).join('')}</div>${note || ''}</div>` : '';
}

const pucesStatsCube = (titre, l) => l.length ? `<div><h4 class="ana-h4">${titre}</h4><div class="ana-puces">${l.map(([nom, n]) => `<span class="pill">${esc(nom)} <b>${n}</b></span>`).join('')}</div></div>` : '';

function statsCubeHTML(b) {
  const x = statsCube(b);
  if (!x.n) return '';
  const part = n => `${n} · ${pctAna(n / x.n)}`, nomKw = new Map(MOTS_CLES_ANALYSE);
  const cheres = [...x.chiffrees].sort((p, q) => q.prix - p.prix).slice(0, 8);
  const blocs = [
    barresStatsCube(t('ana.types'), TYPE_ORDER.filter(ty => x.types[ty]).map(ty => ({label: esc(nomType(ty)), v: x.types[ty].n,
      texte: part(x.types[ty].n) + (ty === 'Terrain' ? '' : ' · ' + t('ana.cout', {n: nombreAna(x.types[ty].cmc / x.types[ty].n, 1)}))}))),
    barresStatsCube(t('cubeStats.couleurs'), CUBE_COULEURS.map(k => ({label: `${symIcon(k, 'sm')} ${esc(t('couleurs.' + k))}`, v: x.couleurs[k].cartes, couleur: `var(--${k})`,
      texte: t('cubeStats.couleur', {n: x.couleurs[k].cartes, s: nombreAna(x.couleurs[k].symboles, 0)})})), `<p class="small muted">${t('cubeStats.couleursAide')}</p>`),
    barresStatsCube(t('cubeStats.raretes'), ['c', 'u', 'r', 'm'].map(r => ({label: t('rarete.' + r), v: x.raretes[r] || 0, texte: part(x.raretes[r] || 0)})),
      x.sansRarete ? `<p class="small muted">${t('cubeStats.sansRarete', {n: x.sansRarete})}</p>` : ''),
    barresStatsCube(t('ana.parTranche'), TRANCHES_PRIX.map(([de, a, cle]) => ({label: t('ana.tranche.' + cle), v: x.chiffrees.filter(f => f.prix >= de && f.prix < a).length})),
      x.n > x.chiffrees.length ? `<p class="small muted">${t('ana.sansPrix', {n: x.n - x.chiffrees.length})}</p>` : ''),
    cheres.length ? `<div><h4 class="ana-h4">${t('ana.plusCheres')}</h4><ul class="cube-cheres">${cheres.map(f => `<li><button type="button" class="cube-nom" data-act="fiche" data-name="${esc(f.nom)}">${esc(nomAffiche(f.nom))}</button><span class="mono small">${eur(f.prix)}</span></li>`).join('')}</ul></div>` : '',
    `<div>${pucesStatsCube(t('cubeStats.motsCles'), premiersCube(x.motsCles, 10).map(([k, n]) => [nomKw.get(k) || k, n]))}
      ${pucesStatsCube(t('ana.typesCreatures'), premiersCube(x.tribus, 12))}</div>`
  ];
  /* L'enveloppe repliable des catégories : son pli se retient tout seul, et
     qui ne veut que ses cartes n'a plus les graphiques entre elles et lui. */
  return `<div class="cube-stats">${enveloppeGroupe('cubes', 'stats', {id: 'stats'}, t('cubeStats.titre'), '',
    `${tuilesStatsCube(x)}${x.sorts ? courbeStatsCube(x) : ''}<div class="cube-stats-blocs">${blocs.join('')}</div>`)}</div>`;
}
