/* =====================================================================
   js/jeu/jeuBilan.js — Ce qu'une partie de la table retient d'elle-même

   La partie finie, il ne restait qu'une phrase et le journal, trop long pour
   dire comment elle a basculé. À la fin de chaque tour, le moteur relève
   donc la vie et les créatures de tous les joueurs — pas du seul joueur
   actif, comme les courbes d'un lot (js/jeu/jeuSeries.js) : c'est la table
   entière qu'on veut revoir. Le relevé ne fait que lire : il ne change ni le
   hasard ni les réponses, et une partie reprise ou annulée le refait en se
   rejouant.

   Seules les parties qui consignent leurs réponses — celles de la table — en
   tiennent un (`P.bilan`, `null` ailleurs). Il ne part dans la vue d'un
   joueur qu'une fois la partie finie, et ne porte que du public : la vie, le
   champ, les dégâts d'une carte qu'on a vue frapper.
   ===================================================================== */

function noteBilan(P) {
  if (!P.bilan) return;
  P.bilan.push({t: P.tour, a: P.actif, vie: P.joueurs.map(J => J.vie),
    crea: P.joueurs.map(J => champDe(P, J.i).filter(estCreature).length)});
}

/* La carte d'un joueur qui a infligé le plus de blessures, ses exemplaires
   et ses jetons de même nom réunis. */
function carteLaPlusForte(P, j) {
  const par = new Map();
  P.cartes.forEach(k => { if (k.prop === j && k.st.degats > 0) par.set(k.nom, (par.get(k.nom) || 0) + k.st.degats); });
  const [nom, n] = [...par].sort((a, b) => b[1] - a[1])[0] || [];
  return nom ? {nom, n} : null;
}

/* Le bilan d'une partie finie, tel qu'il part vers chaque joueur ; `null`
   si elle ne l'est pas, ou si une erreur l'a arrêtée. */
function bilanDe(P) {
  if (!P.bilan || !P.bilan.length || !P.fin || P.fin.erreur) return null;
  return {points: P.bilan, joueurs: P.joueurs.map(J => ({depart: J.vieDepart, tours: J.tours, elim: J.elimine ? J.tourElimine : null,
    degats: J.stats.degats, recus: J.stats.recus, sorts: J.stats.sorts, manaDepense: J.stats.manaDepense, manaDispo: J.stats.manaDispo,
    carte: carteLaPlusForte(P, J.i)}))};
}
