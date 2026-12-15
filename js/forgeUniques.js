/* =====================================================================
   js/forgeUniques.js — Lot F198 : ce qu'une seule carte demandait

   - Threshold sur un déclencheur d'étape (De-Evolve) ;
   - un bouclier qui n'arrête que les dégâts de combat (Decorated Griffin) ;
   - les adversaires attaqués par le contrôleur de la carte du déclencheur
     (Militant Angel) ; les joueurs qui contrôlent exactement X créatures
     (Gor Muldrak) ; ceux dont la vie est sous une quantité (Great Unclean
     One) ; ceux qui ont engagé un terrain pour du mana ce tour
     (Desolation) ; avoir subi des dégâts de combat depuis son dernier tour
     (Invasion of Fiora) ;
   - la loyauté imprimée (Fluros), une carte défaussée ce tour (Ghost of
     Ramirez DePietro), la carte de la cible du déclencheur (Goblin
     Artisans), sans flanquement (Knight of Valor) ;
   - un lot de dégâts dont l'une des parts vaut exactement N (Matoc) ;
   - des paramètres que le moteur tenait déjà sans les déclarer : `OneOff$`
     de trois modes, `OpponentTurn$` d'une capacité de mana (Lavinia).
   ===================================================================== */

conditionForge = (g => function (P, t, env) {
  if (t.Threshold === 'True' && t.Mode === 'Phase' && P.joueurs[env.ctrl].cimetiere.length < 7) return false;
  return g(P, t, env);
})(conditionForge);

/* —— Le bouclier de combat ——————————————————————————————————————————— */

FORGE_API.PreventDamage.gen = (g => function* (P, t, env) {
  if (t.CombatDamage !== 'True') return yield* g(P, t, env);
  const n = t.Amount === 'All' ? Infinity : forgeNombre(P, t.Amount || 1, env);
  const l = env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env);
  l.forEach(x => {
    const p = x.j != null ? P.joueurs[x.j] : x;
    if (!p.prevCombat || p.prevCombat.tour !== P.tour) p.prevCombat = {tour: P.tour, n: 0};
    p.prevCombat.n += n;
  });
})(FORGE_API.PreventDamage.gen);
degatsApresPrevention = (g => function (P, src, cible, n, combat) {
  const p = cible && (cible.j != null ? P.joueurs[cible.j] : cible);
  if (combat && p && p.prevCombat && p.prevCombat.tour === P.tour && p.prevCombat.n > 0) { const k = Math.min(p.prevCombat.n, n); p.prevCombat.n -= k; n -= k; }
  return n > 0 ? g(P, src, cible, n, combat) : 0;
})(degatsApresPrevention);

/* —— La mémoire du tour ——————————————————————————————————————————————— */

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'engage' && e.mana) { const o = obj(P, e.id); if (o && estType(o, 'land')) (histoire(P).terresMana = histoire(P).terresMana || {})[o.ctrl] = true; }
})(noteHistorique);

/* La carte se souvient du tour où elle a été défaussée, de zone en zone. */
defausseCarte = (g => function (P, id, j) {
  const o = obj(P, id), k = o && P.cartes[o.cid];
  if (k) k.defausseTour = P.tour;
  return g(P, id, j);
})(defausseCarte);

/* Les tours joués depuis le début du dernier tour de ce joueur, celui en cours compris. */
function toursDepuis(P, j) {
  const h = histoire(P), dernier = h.actif === j ? h.tour : ((P.tourDe || {})[j] || {tour: -1}).tour;
  return [h, ...Object.values(P.tourDe || {})].filter(x => x && x.tour >= dernier);
}

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  let m;
  if (p === 'TappedLandForManaThisTurn') return !!(histoire(P).terresMana || {})[j];
  if (p === 'BeenDealtCombatDamageSinceLastTurn') return toursDepuis(P, j).some(h => ((h.degatsCombatPar || {})[j] || []).length > 0);
  /* « Controls exactly X creatures » : X se lit dans les SVars de la carte. */
  if ((m = /^controls(Creature|Artifact|Land|Enchantment)_(GE|LE|GT|LT|EQ|NE)([A-Z]\w*)$/.exec(p)) && !/^\d/.test(m[3]))
    return compareForge(compteType(P, j, m[1]), m[2], forgeNombre(P, m[3], env || {}));
  /* `lifeLTCount$YourLifeTotal` : la vie comparée à une quantité. */
  if ((m = /^life(GE|LE|GT|LT|EQ|NE)(\w+\$.+)$/.exec(p))) return compareForge(P.joueurs[j].vie, m[1], forgeNombre(P, m[2], {...(env || {}), ctrl}));
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

aProprieteJoueur = (g => function (P, j, prop, env) {
  if (/^life(GE|LE|GT|LT|EQ|NE)\w+\$/.test(prop) || prop === 'BeenDealtCombatDamageSinceLastTurn') return proprieteJoueurEtendue(P, j, prop, env.ctrl, env);
  return g(P, j, prop, env);
})(aProprieteJoueur);

definisEtendus = (g => function (P, v, env) {
  if (/^Player\.controls\w+_(GE|LE|GT|LT|EQ|NE)[A-Z]\w*$/.test(v)) return vivants(P).filter(J => forgeValideJoueur(P, J.i, v, env.ctrl, env)).map(J => ({j: J.i}));
  if (v === 'TriggeredTargetHostCard') return forgeDefinis(P, 'TriggeredTarget', env).filter(x => x && x.j == null);
  return g(P, v, env);
})(definisEtendus);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'TriggeredCardController' && q === 'OpponentsAttackedThisTurn') {
    const o = objetEvt(P, env.ctx || {}), c = o ? o.ctrl : env.ctrl;
    return new Set(((histoire(P).attaques || {})[c] || []).filter(j => j !== c)).size;
  }
  return g(P, tete, q, env);
})(exprEtendue);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if ((m = /^baseLoyalty(GE|LE|GT|LT|EQ|NE)(\w+)$/.exec(p))) return o.def.loyaute != null && compareForge(o.def.loyaute, m[1], forgeNombre(P, m[2], env || {src, ctrl}));
  if (p === 'DiscardedThisTurn') return !!P && !!P.cartes[o.cid] && P.cartes[o.cid].defausseTour === P.tour;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* « If at least one permanent or player was dealt exactly 2 of that damage » : une part du lot qui répond. */
FORGE_MODES.DamageDealtOnce = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  const m = t.AtLeastOneInstance && /^(GE|LE|GT|LT|EQ|NE)(\d+)$/.exec(t.AtLeastOneInstance);
  if (!m) return true;
  return (P._evtsLot || [e]).some(x => /^degats(Joueur|Objet)$/.test(x.t) && compareForge(x.n || 0, m[1], +m[2]) &&
    FORGE_MODES.DamageDone(P, {...t, Mode: 'DamageDone'}, x, s, {...env, ctx: {...env.ctx, evt: x}}));
})(FORGE_MODES.DamageDealtOnce);

forgeSait('param', 'Phase.Threshold', 'PreventDamage.CombatDamage', 'LandPlayed.OneOff', 'AbilityCast.OneOff', 'SpellAbilityCast.OneOff', 'Mana.OpponentTurn',
  'DamageDealtOnce.AtLeastOneInstance');
forgeSait('filtre', 'withoutFlanking', 'baseLoyaltyEQX', 'DiscardedThisTurn');
forgeSait('defini', 'Player.TappedLandForManaThisTurn', 'Player.controlsCreature_EQX', 'TriggeredTargetHostCard');
forgeSait('expr', 'TriggeredCardController$OpponentsAttackedThisTurn', 'PlayerCountOpponents$HasPropertylifeLTCount', 'PlayerCountPropertyYou$BeenDealtCombatDamageSinceLastTurn');
