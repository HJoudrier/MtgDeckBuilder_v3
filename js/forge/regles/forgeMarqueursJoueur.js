/* =====================================================================
   js/forge/regles/forgeMarqueursJoueur.js — « Whenever you get one or more {E} »

   Lot F151. Les marqueurs d'un joueur (énergie, poison) ne portent pas sur
   un permanent : `PutCounter` émet pour eux `marqueurJoueur`
   (js/forge/regles/forgeEffetsB.js), que `CounterAdded` et `CounterAddedOnce | ValidPlayer$`
   écoutent (Aether Revolt, Brotherhood Scribe, Fabrication Module…).
   La quantité gagnée se lit comme celle d'un marqueur ordinaire.
   ===================================================================== */

for (const mode of ['CounterAdded', 'CounterAddedOnce']) {
  const avant = FORGE_MODES[mode];
  forgeMode(mode, ['ValidPlayer'], (P, t, e, s, env) => {
    if (e.t !== 'marqueurJoueur') return !t.ValidPlayer && avant(P, t, e, s, env);
    if (!t.ValidPlayer || (t.CounterType && genreMarqueur(t.CounterType) !== e.genre) || !joueurOuRien(P, e.joueur, t.ValidPlayer, s, env)) return false;
    return !t.CounterAmount || seuilForge(P, e.n, t.CounterAmount, env);
  });
}
