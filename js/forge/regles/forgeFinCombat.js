/* =====================================================================
   js/forge/regles/forgeFinCombat.js — « Exile the token at end of combat »

   Lot F147. `CopyPermanent | TokenTapped$ True | TokenAttacking$ True |
   AtEOT$ ExileCombat` (Altair Ibn-La'Ahad, Flamerush Rider, Feldon, les
   Soulbonds…) : le jeton copié part à la fin du combat, non à l'étape de
   fin. Il porte `finEtape = 'exilCombat'`, que l'étape de fin de combat
   (js/jeu/jeuTour.js `finCombat()`) lui fait payer.
   ===================================================================== */

const sansExileCombat = t => (t.AtEOT === 'ExileCombat' ? {...t, AtEOT: undefined} : t);

FORGE_API.CopyPermanent.prepare = (p => function (t, op) { return !p || p.call(this, sansExileCombat(t), op); })(FORGE_API.CopyPermanent.prepare);
FORGE_API.CopyPermanent.gen = (g => function* (P, t, env) {
  if (t.AtEOT !== 'ExileCombat') return yield* g(P, t, env);
  const avant = new Set(P.champ);
  yield* g(P, sansExileCombat(t), env);
  P.champ.filter(id => !avant.has(id)).forEach(id => { obj(P, id).finEtape = 'exilCombat'; });
})(FORGE_API.CopyPermanent.gen);

/* À la fin du combat, ce qui ne durait que jusque-là est exilé. */
finCombat = (g => function (P) {
  const r = g(P);
  P.champ.filter(id => obj(P, id).finEtape === 'exilCombat').forEach(id => deplace(P, id, 'exil'));
  return r;
})(finCombat);
