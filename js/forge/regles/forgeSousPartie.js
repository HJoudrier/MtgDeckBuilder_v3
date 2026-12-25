/* =====================================================================
   js/forge/regles/forgeSousPartie.js — Une partie dans la partie

   Lot F373. « Players play a Magic subgame, using their libraries as their decks » (Shahrazad,
   Enter the Dungeon, The Countdown Is at One). L'état de la partie est mis de côté, et le même
   objet `P` reçoit celui d'une partie neuve : les agents, l'écran et la reprise, qui tiennent `P`,
   n'ont rien à savoir. La petite partie finie, tout revient en place, et les bibliothèques se
   mélangent (règle 723).

   Ce que les deux parties ont en commun : le hasard, le journal, la consigne des réponses, et les
   compteurs d'identifiants — un numéro d'objet resservi tromperait les caches et l'écran.

   Simplification : une carte de la grande partie ne se va pas chercher depuis la petite.
   ===================================================================== */

const COMMUN_AUX_PARTIES = ['graine', 'rng', 'journal', 'reponses', 'nq', 'prochainId', 'ver', 'ts', 'montre', 'montreCombat', 'plafondTours'];
/* Remplace tout l'état de `P` par `etat`, sauf ce que les deux parties partagent. */
function changeEtatPartie(P, etat) {
  const commun = {};
  for (const k of COMMUN_AUX_PARTIES) if (k in P) commun[k] = P[k];
  for (const k of Object.keys(P)) delete P[k];
  Object.assign(P, etat, commun);
  P.ver++;
}
/* Les sièges de la petite partie : chacun y joue sa bibliothèque, et son commandant s'il est dans la zone de commandement. */
function siegesDeSousPartie(P, vie) {
  return P.joueurs.map(J => ({nom: J.nom, format: J.format, seuilCmd: J.seuilCmd, vie: vie || J.vieDepart, manuel: J.manuel, reglable: J.reglable,
    cartes: J.elimine ? [] : J.bibliotheque.map(id => ({def: P.cartes[obj(P, id).cid].def, n: 1})),
    commandants: J.elimine ? [] : J.commandement.map(id => P.cartes[obj(P, id).cid]).filter(k => k.cmd).map(k => k.def)}));
}
/* Joue la petite partie jusqu'au bout. Rend le siège du vainqueur, ou `null` si elle est nulle. */
function* joueSousPartie(P, vie) {
  const enLice = vivants(P).map(J => J.i), grande = {...P};
  const petite = nouvellePartie({graine: P.graine, sieges: siegesDeSousPartie(P, vie), premier: enLice[entierHasard(P.rng, enLice.length)]});
  /* Ses objets sont renumérotés à la suite des autres. */
  const decale = P.prochainId;
  petite.objets = new Map([...petite.objets.values()].map(o => { o.id += decale; return [o.id, o]; }));
  petite.joueurs.forEach(J => {
    ZONES_JOUEUR.forEach(z => { J[z] = J[z].map(id => id + decale); });
    if (!enLice.includes(J.i)) { J.elimine = true; J.raison = P.joueurs[J.i].raison; }
  });
  petite.unefois = new Set();
  P.prochainId += petite.prochainId;
  jn(P, 'jn.sousPartie');
  changeEtatPartie(P, petite);
  yield* partie(P);
  const gagnant = P.fin && !P.fin.nulle ? P.fin.gagnant : null;
  changeEtatPartie(P, grande);
  P.joueurs.forEach(J => melangeHasard(P.rng, J.bibliotheque));
  jn(P, 'jn.finSousPartie');
  return gagnant;
}

forgeEffet('Subgame', ['RememberPlayers', 'StartingLife'], function* (P, t, env) {
  const g = yield* joueSousPartie(P, +t.StartingLife || 0);
  vivants(P).filter(J => (J.i === g) === (t.RememberPlayers === 'Win')).forEach(J => retiensForge(env.ctx, {j: J.i}));
}, (t, op) => { op.op = 'forge'; op.hostile = true; }, {prepare: t => /^(Win|NotWin)$/.test(t.RememberPlayers || '')});
