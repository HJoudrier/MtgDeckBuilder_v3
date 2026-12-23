/* =====================================================================
   js/jeu/jeuSeries.js — Chaque joueur, à la fin de son tour

   Une simulation veut savoir comment une partie se déroule, pas seulement
   qui la gagne : combien de créatures, de mana, de dégâts, tour après tour.
   Le mana que le moteur « produit » ne l'est qu'au moment de payer : il égale
   toujours le mana dépensé, et ne dit rien. Ce qu'on relève à la place est la
   capacité de production — ce que les sources du joueur auraient pu donner —,
   à comparer à ce qu'il a dépensé.
   À la fin du tour d'un joueur, le moteur relève une ligne de mesures, dans
   l'ordre de `MESURES_SERIE`. Deux sortes : un état (créatures, terrains,
   vie : ce qu'il y a à cet instant) et un flux (dégâts, mana : ce qui s'est
   passé depuis la fin de son tour précédent, donc aussi pendant les tours
   des autres — un éclair lancé chez l'adversaire compte). Le dernier tour,
   que la partie interrompt, est relevé tel quel : sans lui, la dernière
   attaque, la plus lourde, ne serait comptée nulle part.
   Rien n'est relevé hors simulation (`P.serie` vaut `null`).
   ===================================================================== */

/* Les états lus sur le champ, puis les flux lus dans `J.stats`. */
const ETATS_SERIE = ['creatures', 'puissance', 'terrains', 'manaDispo', 'main', 'vie'];
const FLUX_SERIE = ['degats', 'degatsCreat', 'recus', 'manaDepense', 'sorts'];
const MESURES_SERIE = [...ETATS_SERIE, ...FLUX_SERIE];

/* Ce que les sources d'un joueur donneraient, toutes dégagées : en fin de tour la plupart sont engagées, et ne
   diraient rien. Les engagements sont rendus tels quels. */
function capaciteDeMana(P, j) {
  const engages = champDe(P, j).filter(o => o.engage);
  engages.forEach(o => { o.engage = false; });
  try { return manaDispo(P, j); } finally { engages.forEach(o => { o.engage = true; }); }
}

function noteSerie(P) {
  if (!P.serie) return;
  const j = P.actif, J = P.joueurs[j], base = P.serie.base[j];
  const champ = champDe(P, j), creatures = champ.filter(estCreature);
  const ligne = [creatures.length, creatures.reduce((s, o) => s + Math.max(0, car(P, o).force), 0),
    champ.filter(o => estType(o, 'land')).length, capaciteDeMana(P, j), J.main.length, J.vie];
  FLUX_SERIE.forEach(k => { ligne.push((J.stats[k] || 0) - (base[k] || 0)); base[k] = J.stats[k] || 0; });
  P.serie.pts[j].push(ligne);
}
