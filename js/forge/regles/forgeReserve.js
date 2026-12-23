/* =====================================================================
   js/forge/regles/forgeReserve.js — La réserve : les cartes hors de la partie

   Lot F369. « A card you own from outside the game » (Burning Wish, Karn,
   Fae of Wishes, Learn…) : la réserve du deck, apportée avec le siège
   (`siegeDeck()`, js/simulation/simPreparation.js). Le moteur la tenait pour
   vide : ces cartes se lançaient et ne faisaient rien. C'est une zone comme
   une autre pour les effets — `ZONES_FORGE.Sideboard` —, mais elle n'est pas
   dans `ZONES_JOUEUR` : rien de ce qui parcourt les zones du jeu ne la voit,
   et une partie recommencée (Karn Liberated) la retrouve telle quelle.
   ===================================================================== */

ZONES_FORGE.Sideboard = 'reserve';

nouvellePartie = (g => function (cfg) {
  const P = g(cfg);
  cfg.sieges.forEach((s, i) => {
    P.joueurs[i].reserve = [];
    (s.reserve || []).forEach(({def, n}) => {
      for (let k = 0; k < n; k++) P.joueurs[i].reserve.push(creeObjet(P, nouvelleCarte(P, def, i), i, 'reserve').id);
    });
  });
  return P;
})(nouvellePartie);

/* —— Jouer depuis la réserve ——————————————————————————————————————————— */

/* « You may play a card you own from outside the game this turn » (Wish) : la permission se lit comme celle d'une autre zone. */
statiqueTenable = (g => function (t) {
  return g(t.MayPlay === 'True' && /Sideboard/.test(t.AffectedZone || '') ? {...t, AffectedZone: String(t.AffectedZone).replace('Sideboard', 'Graveyard')} : t);
})(statiqueTenable);

cartesPermises = (g => function (P, j) {
  const r = g(P, j), R = P.joueurs[j].reserve || [];
  if (!R.length || !statiquesPermis(P).some(x => /Sideboard/.test(x.s.t.AffectedZone || ''))) return r;
  R.forEach(id => {
    const o = obj(P, id), x = o && permisDeJouer(P, j, o);
    if (x) r.push({o, depuis: 'reserve', x});
  });
  return r;
})(cartesPermises);

/* —— La compter ————————————————————————————————————————————————————— */

/* « Each other card named ~ you have with you outside the game » (Cardboard Carapace) : la sienne seulement, quel que soit le filtre. */
exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'Count' && /^ValidSideboard (.+)$/.exec(q);
  if (!m) return g(P, tete, q, env);
  return (P.joueurs[env.ctrl].reserve || []).filter(id => forgeValideObjet(P, obj(P, id), m[1], env.src, env.ctrl, env)).length;
})(exprEtendue);
forgeSait('expr', 'Count$ValidSideboard');

/* —— Apprendre ————————————————————————————————————————————————————— */

/* « Reveal a Lesson card you own from outside the game and put it into your hand, or discard a card to draw a card » : sans leçon en
   réserve, il ne reste que la seconde moitié (js/forge/regles/forgeEffetsH.js). */
FORGE_API.Learn.gen = (g => function* (P, t, env) {
  const J = P.joueurs[env.ctrl], lecons = (J.reserve || []).filter(id => (obj(P, id).def.sousTypes || []).includes('lesson'));
  if (!lecons.length) return yield* g(P, t, env);
  const r = yield* choisitUn(P, env.ctrl, [msg('qv.prendreLecon'), msg('qv.defausserPiocher'), msg('qv.rienFaire')], msg('q.apprendre'), 0, env.ctx.source);
  if (r === 0) {
    const pris = yield* choisitCartes(P, env.ctrl, lecons, 1, msg('qv.prendreLecon'), 'cartes', 1);
    noteRevelation(P, pris);
    pris.forEach(id => deplace(P, id, 'main'));
  } else if (r === 1 && J.main.length) {
    const ch = yield* choisitCartes(P, env.ctrl, J.main.slice(), 1, msg('qv.defausser'), 'defausse');
    if (!ch.length) return;
    defausseCarte(P, ch[0], env.ctrl);
    yield* pioche(P, env.ctrl, 1);
  }
})(FORGE_API.Learn.gen);
