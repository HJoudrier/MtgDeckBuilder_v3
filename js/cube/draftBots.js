/* =====================================================================
   js/cube/draftBots.js — Ce qu'un bot prend dans un booster

   Au premier booster, un bot prend la meilleure carte. Prise après prise, ses
   couleurs pèsent davantage : celles des bonnes cartes qu'il a déjà. Passé la
   moitié du draft il n'en sort presque plus — un bot qui change de couleurs à
   la trentième prise finit sans deck.
   ===================================================================== */

/* Le poids de chaque couleur dans les cartes déjà prises, et les deux premières. */
function couleursBot(fiches) {
  const poids = {W: 0, U: 0, B: 0, R: 0, G: 0};
  fiches.forEach(f => { if (f.section !== 'terrains') f.couleurs.forEach(c => { poids[c] += (1 + f.valeur) / f.couleurs.length; }); });
  const ordre = CUBE_COULEURS.slice().sort((a, b) => poids[b] - poids[a]);
  return {poids, max: poids[ordre[0]], deux: ordre.slice(0, 2).filter(c => poids[c] > 0)};
}

/* Ce qu'une carte vaut pour un bot, selon ce qu'il a déjà. */
function noteBot(f, C, n, creatures) {
  const engage = Math.min(1, n / 14), dedans = f.couleurs.every(c => C.deux.includes(c));
  if (f.section === 'terrains') return f.couleurs.length < 2 ? 0.5 : dedans || f.couleurs.length > 2 ? 1 + 4 * engage : 1;
  /* La moins servie des couleurs d'une carte décide : une bicolore demande les deux. */
  const accord = !f.couleurs.length ? 0.6 : C.max > 0 ? Math.min(...f.couleurs.map(c => C.poids[c] / C.max)) : 0.5;
  let note = f.valeur + 6 * engage * accord - (f.couleurs.length > 1 ? 1.5 * (1 - engage) : 0);
  if (n >= 20 && !dedans) note -= 6;
  if (C.deux.length === 2 && f.archetypes.includes(pairePour(C.deux[0], C.deux[1]))) note += 1.5 * engage;
  /* Quinze créatures font un deck : on s'inquiète quand elles manquent. */
  if (f.creature && creatures < n * 0.33) note += 1.2;
  return note;
}

/* La fiche d'une carte par son nom. Une carte que l'appareil ne connaît pas — un cube venu d'un autre — se lit comme une incolore quelconque. */
function ficheDraft(nom) {
  const card = carteCube(nom);
  return card && !card.unknown ? ficheCube(card)
    : {nom, card: null, section: 'C', couleurs: [], paire: null, tranche: 2, creature: false, reponse: false, archetypes: [], valeur: 1, prix: 0};
}

/* La carte qu'un bot prend dans `booster`. Un rien de hasard semé départage
   les cartes voisines, pour que deux bots aux mêmes couleurs ne jouent pas pareil. */
function choixBot(booster, choix, graine) {
  const pris = choix.map(ficheDraft), C = couleursBot(pris), creatures = pris.filter(f => f.creature).length, st = etatHasard(graine);
  let mieux = booster[0], note = -Infinity;
  booster.forEach(nom => {
    const n = noteBot(ficheDraft(nom), C, pris.length, creatures) + tireHasard(st) * 1.2;
    if (n > note) { note = n; mieux = nom; }
  });
  return mieux;
}
