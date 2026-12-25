/* =====================================================================
   js/cube/draftDeck.js — Des cartes draftées à un deck de quarante

   Vingt-trois sorts et dix-sept terrains : la paire de couleurs qui rend les
   meilleurs vingt-trois, la courbe et les créatures d'un deck de draft, les
   terrains draftés qui servent, et des terrains de base au prorata des symboles.
   Le reste va dans la réserve, où l'on vient piocher pour ajuster.

   Les bots n'ont que ce deck-là ; le nôtre n'est qu'un point de départ.
   ===================================================================== */

const DRAFT_SORTS = 23, DRAFT_TERRAINS = 17, DRAFT_CREATURES = 15;
/* Combien de sorts de chaque coût, au mieux : 0-1, 2, 3, 4, 5, 6 et plus. */
const DRAFT_COURBE = [3, 6, 5, 4, 3, 2];

/* Les meilleurs sorts d'une liste, posés un à un selon ce qui manque encore. */
function sortsDraft(fiches) {
  const reste = fiches.slice(), pris = [], courbe = [0, 0, 0, 0, 0, 0];
  let creatures = 0;
  while (pris.length < DRAFT_SORTS && reste.length) {
    let i = 0, note = -Infinity;
    reste.forEach((f, k) => {
      const n = f.valeur + 2.5 * manqueCube(DRAFT_COURBE[f.tranche], courbe[f.tranche])
        + (f.creature ? 2.5 * manqueCube(DRAFT_CREATURES, creatures) : 0) + (f.couleurs.length > 1 ? 0.5 : 0);
      if (n > note) { note = n; i = k; }
    });
    const [f] = reste.splice(i, 1);
    pris.push(f); courbe[f.tranche]++;
    if (f.creature) creatures++;
  }
  return pris;
}

/* Les terrains de base, au prorata des symboles des sorts ; chaque couleur jouée en a au moins un. */
function basesDraft(sorts, couleurs, n) {
  const poids = {};
  couleurs.forEach(c => { poids[c] = 0.01; });
  sorts.forEach(f => { const p = f.card ? pipsCarte(f.card) : {}; couleurs.forEach(c => { poids[c] += p[c] || 0; }); });
  const total = couleurs.reduce((s, c) => s + poids[c], 0), poses = {};
  couleurs.forEach(c => { poses[c] = 0; });
  for (let i = 0; i < n; i++) {
    const c = couleurs.slice().sort((a, b) => (poids[b] / total * n - poses[b]) - (poids[a] / total * n - poses[a]))[0];
    poses[c]++;
  }
  return couleurs.filter(c => poses[c]).map(c => [GEN_BASIQUES[c], poses[c]]);
}

/* Le deck que donnent des cartes draftées : {couleurs, cartes, reserve}, en paires [nom, quantité]. */
function deckDraft(noms) {
  const fiches = noms.map(ficheDraft), sorts = fiches.filter(f => f.section !== 'terrains');
  let mieux = null;
  CUBE_PAIRES.forEach(p => {
    const pris = sortsDraft(sorts.filter(f => f.couleurs.every(c => p.includes(c))));
    const note = pris.reduce((s, f) => s + 1 + f.valeur + (f.archetypes.includes(p) ? 0.5 : 0), 0);
    if (!mieux || note > mieux.note) mieux = {p, pris, note};
  });
  /* Trop peu de cartes dans la meilleure paire : les meilleures des autres couleurs complètent, avec leurs terrains. */
  const pris = mieux.pris.slice();
  sorts.filter(f => !pris.includes(f)).sort((a, b) => a.couleurs.length - b.couleurs.length || b.valeur - a.valeur)
    .slice(0, DRAFT_SORTS - pris.length).forEach(f => pris.push(f));
  const joue = new Set(pris.flatMap(f => f.couleurs));
  const couleurs = CUBE_COULEURS.filter(c => joue.has(c));
  if (!couleurs.length) couleurs.push(...mieux.p);
  const terrains = fiches.filter(f => f.section === 'terrains' && f.couleurs.filter(c => couleurs.includes(c)).length >= 2)
    .sort((a, b) => b.valeur - a.valeur).slice(0, 6);
  const garde = new Set([...pris, ...terrains]);
  const nBases = DRAFT_SORTS + DRAFT_TERRAINS - pris.length - terrains.length;
  return {couleurs, cartes: [...garde].map(f => [f.nom, 1]).concat(basesDraft(pris, couleurs, nBases)),
    reserve: fiches.filter(f => !garde.has(f)).map(f => [f.nom, 1])};
}

/* L'identifiant du deck d'un siège parmi les decks trouvés (js/decks/decksTrouves.js) : la graine distingue deux drafts de la même séance. */
const idDeckDraft = i => `b:${S.draft.graine}:${i}`;

/* La clé déjà rangée du deck que cet identifiant désigne : le draft s'en souvient d'une séance à l'autre. */
const cleDeckDraft = id => { const m = /^b:(\d+):(\d+)$/.exec(id); return m && S.draft && S.draft.graine === +m[1] ? S.draft.ajoutes[m[2]] : null; };

const nomSiegeDraft = i => i === 0 ? t('draft.vous') : t('draft.bot', {n: i});

/* Le deck du siège `i`, sous la forme commune des decks trouvés : il se montre,
   s'ajoute et se joue comme un préconstruit. */
function deckTrouveDraft(i) {
  const d = S.draft, x = deckDraft(d.sieges[i].choix);
  const phare = x.cartes.map(([n]) => ficheDraft(n)).filter(f => f.section !== 'terrains').sort((a, b) => b.valeur - a.valeur)[0];
  return {id: idDeckDraft(i), nom: `${d.nom} — ${nomSiegeDraft(i)} (${x.couleurs.join('')})`, illu: phare ? phare.nom : '',
    couleurs: x.couleurs, commandants: [], cartes: x.cartes, reserve: x.reserve};
}

/* La clé du deck d'un siège, ajouté à l'atelier s'il n'y est pas encore. Le
   draft retient la clé : après un rechargement, le bouton mène au même deck. */
function rangeDeckDraft(i) {
  const d = S.draft;
  if (!S.decks[d.ajoutes[i]]) d.ajoutes[i] = ajouteTrouve(deckTrouveDraft(i));
  return d.ajoutes[i];
}
