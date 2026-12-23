/* =====================================================================
   js/forge/regles/forgeMelanges.js — Lot F221 : « whenever a player shuffles their
   library »

   Le mélange se fait partout par `melangeHasard(P.rng, bibliothèque)`, sans
   la partie : l'état du hasard de chaque partie est relié à elle à sa
   création, et un mélange qui porte sur la bibliothèque d'un joueur, une
   fois la partie commencée, émet son évènement (`melange`). Ce qui se
   résolvait alors (`P.causeRes`, js/forge/lecture/forgeChoixD.js) en est la cause :
   `ShuffleFromEffect$` la demande, `ShuffleBySelfControlled$` la veut au
   joueur qui mélange.
   ===================================================================== */

const PARTIE_DU_HASARD = new WeakMap();

nouvellePartie = (g => function (cfg) {
  const P = g(cfg);
  if (P && P.rng) PARTIE_DU_HASARD.set(P.rng, P);
  return P;
})(nouvellePartie);

melangeHasard = (g => function (st, t) {
  const r = g(st, t);
  const P = PARTIE_DU_HASARD.get(st);
  if (P && P.tour > 0 && !P.fin) {
    const j = P.joueurs.findIndex(J => J.bibliotheque === t);
    if (j >= 0) emet(P, {t: 'melange', joueur: j, causeCtrl: P.causeRes ? P.causeRes.ctrl : null});
  }
  return r;
})(melangeHasard);

forgeMode('Shuffled', ['ValidPlayer', 'ShuffleFromEffect', 'ShuffleBySelfControlled'], (P, t, e, s, env) => e.t === 'melange' &&
  joueurOuRien(P, e.joueur, t.ValidPlayer, s, env) && (t.ShuffleFromEffect !== 'True' || e.causeCtrl != null) &&
  (t.ShuffleBySelfControlled !== 'True' || e.causeCtrl === e.joueur));
forgeSait('param', 'Shuffled.Static');
