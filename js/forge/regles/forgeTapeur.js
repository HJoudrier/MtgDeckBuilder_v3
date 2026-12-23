/* =====================================================================
   js/forge/regles/forgeTapeur.js — « whenever you tap an untapped creature an opponent controls »

   Lot F176. `Taps | ValidPlayer$ You` (Icewrought Sentry, Sharae of Numbing
   Depths, Solitary Sanctuary) : le déclencheur juge le joueur qui engage, non
   celui qui contrôle la créature engagée. L'évènement d'engagement
   (js/jeu/jeuGestes.js) ne porte que le contrôleur de l'objet ; les effets
   Tap, TapAll et TapOrUntap notent donc qui les joue pendant leur exécution, et
   l'évènement reçoit ce joueur à sa naissance. Hors de ces effets (un coût,
   l'engagement d'un attaquant), celui qui engage est le contrôleur.
   ===================================================================== */

engageObjet = (g => function (P, o, pourMana, attaque) {
  const dejaEngage = !o || o.engage;
  g(P, o, pourMana, attaque);
  const e = P.evts[P.evts.length - 1];
  if (!dejaEngage && e && e.t === 'engage' && e.id === o.id && e.tapeur == null) e.tapeur = P.tapeur != null ? P.tapeur : o.ctrl;
})(engageObjet);

for (const api of ['Tap', 'TapAll', 'TapOrUntap']) {
  FORGE_API[api].gen = (g => function* (P, t, env) {
    const avant = P.tapeur;
    P.tapeur = env.ctrl;
    try { yield* g(P, t, env); } finally { P.tapeur = avant; }
  })(FORGE_API[api].gen);
}

forgeMode('Taps', ['ValidCard', 'Attacker', 'ValidPlayer'], (base => (P, t, e, s, env) => base(P, t, e, s, env) &&
  (!t.ValidPlayer || joueurOuRien(P, e.tapeur != null ? e.tapeur : e.ctrl, t.ValidPlayer, s, env)))(FORGE_MODES.Taps));
