/* =====================================================================
   js/forge/cartes/forgeUniquesL.js — Lot F213 : des dégâts d'effet tenus pour du
   combat, la créature qui blesse son propriétaire, la bataille attaquée,
   le choix du joueur qui active

   - `DealDamage | CombatDamage$ True` (Soltari Guerrillas) : les dégâts
     redirigés restent des dégâts de combat ;
   - `DamageDone | TargetRelativeToSource$ Player.CardOwner` (The Beast,
     Deathless Prince) : le joueur blessé possède la créature qui blesse ;
   - `attackedBattleThisTurn` (War Historian) : a attaqué une bataille ce
     tour ;
   - `Mana | Chooser$ You` (Radiant Lotus) : celui qui active choisit la
     couleur, même quand un autre joueur reçoit le mana — ce que le moteur
     fait déjà.
   ===================================================================== */

/* —— Des dégâts de combat hors du combat —————————————————————————————— */

/* Vrai le temps d'un `DealDamage | CombatDamage$ True` : `infligeDegats` le lit. */
let degatsDeCombatForces = false;
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.CombatDamage !== 'True') return yield* g(P, t, env);
  const avant = degatsDeCombatForces;
  degatsDeCombatForces = true;
  try { return yield* g(P, t, env); } finally { degatsDeCombatForces = avant; }
})(FORGE_API.DealDamage.gen);
infligeDegats = (g => function (P, src, cible, n, combat) { return g(P, src, cible, n, combat || degatsDeCombatForces); })(infligeDegats);
forgeSait('param', 'DealDamage.CombatDamage');

/* —— Blesser son propriétaire ————————————————————————————————————————— */

FORGE_MODES.DamageDone = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.TargetRelativeToSource) return true;
  const src = passeOuPresent(P, e.source);
  return t.TargetRelativeToSource === 'Player.CardOwner' && e.t === 'degatsJoueur' && !!src && src.prop === e.joueur;
})(FORGE_MODES.DamageDone);
forgeSait('param', 'DamageDone.TargetRelativeToSource');
forgeValeurs('DamageDone.TargetRelativeToSource', ['Player.CardOwner']);

/* —— La bataille attaquée ————————————————————————————————————————————— */

/* L'attaque se note à son émission, sur l'attaquant : le défenseur n'est plus lisible après le combat. */
emet = (g => function (P, e) {
  if (e && e.t === 'attaque' && e.defenseur && e.defenseur.pw != null) {
    const d = obj(P, e.defenseur.pw), o = obj(P, e.id);
    if (d && o && estType(d, 'battle')) o.batailleAttaqueTour = P.tour;
  }
  return g(P, e);
})(emet);
proprieteDesignee = (g => function (P, o, p, ...r) {
  if (p === 'attackedBattleThisTurn') return o.batailleAttaqueTour === P.tour;
  return g(P, o, p, ...r);
})(proprieteDesignee);
forgeSait('filtre', 'attackedBattleThisTurn');

/* —— Déjà tenu ————————————————————————————————————————————————————— */

forgeSait('param', 'Mana.Chooser');
forgeValeurs('Mana.Chooser', ['You']);
