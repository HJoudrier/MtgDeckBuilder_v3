/* =====================================================================
   js/forge/motsCles/forgeEpique.js — Epic

   Lot F166. « For the rest of the game, you can't cast spells. At the
   beginning of each of your upkeeps, copy this spell except for its epic
   ability » (Endless Swarm, Enduring Ideal, Eternal Dominion, Neverending
   Torment, Undying Flames). Le sort qui se résout inscrit sa carte au
   joueur : dès lors plus aucun sort ne se lance, et chaque entretien en
   remet une copie sur la pile, avec de nouvelles cibles choisies alors. La
   copie ne porte pas le mot-clé, elle n'en inscrit donc pas une seconde.
   ===================================================================== */

forgeSait('kw', 'Epic');

motCleForge = (g => function (def, k, face, jetons) {
  if (k !== 'Epic') return g(def, k, face, jetons);
  if (!def.sort) return false;
  def.epique = true;
  return true;
})(motCleForge);

/* Le sort épique qui vient de se résoudre : l'identité de sa carte reste inscrite au joueur. */
resoudre = (g => function* (P, item) {
  const o = item.sort && !item.copie && item.def && item.def.epique ? obj(P, item.id) : null;
  const cid = o ? o.cid : null, j = item.ctrl;
  yield* g(P, item);
  if (cid != null) (P.joueurs[j].epiques = P.joueurs[j].epiques || []).push(cid);
})(resoudre);

/* Plus aucun sort, tant que le joueur porte une épopée. */
sortInterdit = (g => function (P, j, o, depuis, d) { return (P.joueurs[j].epiques || []).length > 0 || g(P, j, o, depuis, d); })(sortInterdit);

/* À l'entretien : une copie de chaque épopée, sans son mot-clé. */
rebondsEntretien = (g => function* (P) {
  yield* g(P);
  const j = P.actif;
  for (const cid of P.joueurs[j].epiques || []) {
    const src = P.joueurs.map(J => J.cimetiere.concat(J.exil)).flat().map(id => obj(P, id)).find(x => x && x.cid === cid), d = P.cartes[cid].def;
    if (!src) continue;
    const effets = yield* prepareEffets(P, j, src, d.sort, d.couleurs);
    if (!effets) continue;
    P.pile.push({id: P.prochainId++, capacite: true, copie: true, source: src.id, lki: instantane(P, src), ctrl: j, effets, x: 0, nom: d.nom});
    jn(P, 'jn.copie', {jo: P.joueurs[j].nom, carte: d.nom});
  }
})(rebondsEntretien);
