/* =====================================================================
   js/cube/draft.js — Le draft : les boosters, et leur passage de main en main

   Trois boosters de quinze cartes par joueur, tirés du cube sans remise. Chacun
   prend une carte, passe le reste à son voisin — vers la gauche, puis vers la
   droite, puis vers la gauche —, jusqu'à la dernière. On est au siège 0, les
   autres sont des bots (js/cube/draftBots.js).

   Il n'y a qu'un draft à la fois, `S.draft`, sauvegardé à chaque prise : on le
   reprend après un rechargement là où on l'avait laissé. Il ne porte que des
   noms, et rien n'y dépend du hasard une fois les boosters ouverts : les bots
   sèment le leur sur la graine et la prise en cours.
   ===================================================================== */

const DRAFT_BOOSTERS = 3;
const DRAFT_CARTES = 15;
const DRAFT_JOUEURS_MAX = 8;

/* Combien de joueurs un cube peut asseoir. */
const draftJoueursMax = n => Math.min(DRAFT_JOUEURS_MAX, Math.floor(n / (DRAFT_BOOSTERS * DRAFT_CARTES)));

/* Un draft remis d'aplomb à la lecture d'une sauvegarde, ou `null` s'il ne se reprend pas. */
function draftPropre(d) {
  const noms = l => Array.isArray(l) && l.every(n => typeof n === 'string');
  if (!d || !Array.isArray(d.sieges) || d.sieges.length < 2 || !Array.isArray(d.boosters)) return null;
  if (!d.sieges.every(s => s && noms(s.choix)) || !d.boosters.every(m => Array.isArray(m) && m.length === d.sieges.length && m.every(noms))) return null;
  if (!d.fini && !(d.boosters[d.manche] && d.boosters[d.manche][0].length)) return null;
  return {...d, ajoutes: d.ajoutes && typeof d.ajoutes === 'object' ? d.ajoutes : {}};
}

/* Les boosters d'un draft : ceux de chaque manche, un par joueur, tirés du cube sans remise. */
function boostersDraft(noms, joueurs, graine) {
  const cartes = melangeHasard(etatHasard(graine), [...noms]);
  return Array.from({length: DRAFT_BOOSTERS}, () => Array.from({length: joueurs}, () => cartes.splice(0, DRAFT_CARTES)));
}

/* Ouvrir un draft sur le cube `cle`, pour `joueurs` sièges. `false` si le cube n'y suffit pas. */
function ouvreDraft(cle, joueurs, graine) {
  const c = S.cubes[cle];
  if (!c || joueurs < 2 || joueurs > draftJoueursMax(c.cartes.length)) return false;
  const g = (graine == null ? Date.now() : graine) >>> 0;
  S.draft = {cube: cle, nom: c.nom, graine: g, manche: 0, boosters: boostersDraft(c.cartes, joueurs, g), fini: false, ajoutes: {},
    sieges: Array.from({length: joueurs}, () => ({choix: []}))};
  scheduleSave();
  return true;
}

/* Le booster qu'on a en main. */
const boosterDraft = () => S.draft && !S.draft.fini ? S.draft.boosters[S.draft.manche][0] : [];

/* Le rang de la prise en cours dans le booster, à partir de un. */
const priseDraft = () => DRAFT_CARTES - boosterDraft().length + 1;

/* Un tour : on prend `nom`, chaque bot prend la sienne, les boosters passent. Sans `nom`, le siège 0 est un bot comme les autres (js/cube/epreuve.js). */
function tourDraft(d, nom) {
  const mains = d.boosters[d.manche];
  mains.forEach((b, i) => {
    const choix = i === 0 && nom ? nom : choixBot(b, d.sieges[i].choix, brasse(d.graine, i * 1000 + d.sieges[i].choix.length));
    b.splice(b.indexOf(choix), 1);
    d.sieges[i].choix.push(choix);
  });
  /* La deuxième manche passe dans l'autre sens. */
  if (d.manche === 1) mains.push(mains.shift()); else mains.unshift(mains.pop());
  if (!mains[0].length) {
    d.manche++;
    if (d.manche >= DRAFT_BOOSTERS) { d.fini = true; d.boosters = []; }
  }
}

/* Prendre une carte du booster. La dernière d'un booster ne se choisit pas : elle vient avec l'avant-dernière. */
function prendDraft(nom) {
  const d = S.draft;
  if (!d || d.fini || !boosterDraft().includes(nom)) return false;
  tourDraft(d, nom);
  if (boosterDraft().length === 1) tourDraft(d, boosterDraft()[0]);
  scheduleSave();
  return true;
}
