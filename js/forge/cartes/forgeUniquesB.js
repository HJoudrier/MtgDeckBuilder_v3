/* =====================================================================
   js/forge/cartes/forgeUniquesB.js — Lot F199 : ce qu'une seule carte demandait, II

   - Des conditions que le moteur juge déjà pour tout déclencheur
     (js/forge/regles/forgeDeclencheursE.js, js/forge/regles/forgeEffetsL.js) et qu'il ne déclarait
     que pour quelques modes : Threshold, Hellbent, Metalcraft, la
     bénédiction de la cité, `OpponentTurn$` (que `Drawn` lit désormais),
     une seconde présence ;
   - le défenseur empoisonné (Septic Rats) ; un sort lancé sans mana de
     couleur (Void Mirror) ; la première surveillance du tour (Whispering
     Snitch) ;
   - le contrôleur de la source, le joueur qui attaque, celui qui contrôle
     le permanent enchanté, ceux qui n'ont pas la vitesse maximale, ceux qui
     contrôlent une carte retenue ;
   - une créature exploitée (Silumgar Scavenger), les régénérations du tour
     (Spiny Starfish) ; « CARDNAME can't block » accordé pour le tour ;
   - dégager exactement N permanents ; revenir du déphasage engagé
     (Oubliette).
   ===================================================================== */

CACHES_DU_TOUR["cardname can't block."] = {nePeutBloquer: true};

FORGE_MODES.Attacks = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (t.DefendingPlayerPoisoned !== 'True') return true;
  const d = e.defenseur ? defenseurDe(P, e.defenseur) : null;
  return d != null && (P.joueurs[d].poison || 0) > 0;
})(FORGE_MODES.Attacks);

FORGE_MODES.SpellCast = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (t.NoColoredMana !== 'True') return true;
  const m = manaDepenseDe(obj(P, e.id)) || {};
  return !['W', 'U', 'B', 'R', 'G'].some(c => (m[c] || 0) > 0);
})(FORGE_MODES.SpellCast);

/* « Whenever you draw a card during an opponent's turn » : `SpellCast` seul lisait ce paramètre. */
FORGE_MODES.Drawn = (j => (P, t, e, s, env) => j(P, t, e, s, env) && (t.OpponentTurn !== 'True' || P.actif !== s.ctrl))(FORGE_MODES.Drawn);

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'exploite' && e.lki && P.cartes[e.lki.cid]) P.cartes[e.lki.cid].exploiteTour = P.tour;
})(noteHistorique);
/* Le compte des surveillances du tour est tenu par js/forge/lecture/forgeExprJoueurs.js. */
FORGE_MODES.Surveil = (j => (P, t, e, s, env) => j(P, t, e, s, env) && (t.FirstTime !== 'True' || ((histoire(P).surveils || {})[e.joueur] || 0) === 1))(FORGE_MODES.Surveil);

/* Une régénération se compte sur le permanent, pour le tour. */
detruitObjet = (g => function (P, o, sansRegen) {
  const avant = o && o.zone === 'champ' ? o.regen || 0 : 0, r = g(P, o, sansRegen);
  if (!r && avant > (o.regen || 0)) { if (!o.regenTour || o.regenTour.tour !== P.tour) o.regenTour = {tour: P.tour, n: 0}; o.regenTour.n++; }
  return r;
})(detruitObjet);

definisEtendus = (g => function (P, v, env) {
  let m;
  if (v === 'SourceController') return env.src ? [{j: env.src.ctrl}] : [];
  if (v === 'AttackingPlayer') return P.combat ? [{j: P.actif}] : [];
  /* `TriggeredCards.Artifact,Creature` : les cartes du déclencheur, d'un de ces types. */
  if ((m = /^TriggeredCards\.([\w,]+)$/.exec(v))) return forgeDefinis(P, 'TriggeredCards', env).filter(o => o && o.j == null && forgeValideObjet(P, o, m[1], env.src, env.ctrl, env));
  /* `AttachedTo$ Creature.sharesCreatureTypeWith …` : un filtre sur le champ, faute de désignation. */
  if (/^Creature\.sharesCreatureTypeWith /.test(v)) return objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, v, env.src, env.ctrl, env));
  if (/^Player\.(controlsPermanent\.EnchantedBy|!MaxSpeed|controlsCard\.IsRemembered)$/.test(v)) return vivants(P).filter(J => forgeValideJoueur(P, J.i, v, env.ctrl, env)).map(J => ({j: J.i}));
  return g(P, v, env);
})(definisEtendus);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const src = env && env.src;
  if (p === 'controlsPermanent.EnchantedBy') { const h = src && src.att != null ? obj(P, src.att) : null; return !!h && h.ctrl === j; }
  if (p === '!MaxSpeed') return (P.joueurs[j].vitesse || 0) < 4;
  if (p === 'controlsCard.IsRemembered') {
    const memo = new Set([...memoObjets(P, env || {}).map(x => x.id), ...((src && P.cartes[src.cid] && P.cartes[src.cid].memo) || [])]);
    return champDe(P, j).some(o => memo.has(o.id));
  }
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'exploited') return !!P && !!P.cartes[o.cid] && P.cartes[o.cid].exploiteTour === P.tour;
  if (p === 'Other.YouOwn') return !!src && o.id !== src.id && o.prop === ctrl;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'RegeneratedThisTurn') { const o = env.src && obj(P, env.src.id); return o && o.regenTour && o.regenTour.tour === P.tour ? o.regenTour.n : 0; }
  return g(P, tete, q, env);
})(exprEtendue);

/* « Untap exactly one creature you control » : un choix imposé, parmi les engagés. */
FORGE_API.Untap.gen = (g => function* (P, t, env) {
  if (t.UntapExactly !== 'True') return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount || 1, env);
  const ids = P.champ.map(id => obj(P, id)).filter(o => o.engage && forgeValideObjet(P, o, t.UntapType || 'Permanent', env.src, env.ctrl, env)).map(o => o.id);
  for (const id of yield* choisitCartes(P, env.ctrl, ids, n, msg('qv.degager'))) degageObjet(P, obj(P, id));
})(FORGE_API.Untap.gen);

/* Le permanent revient du déphasage engagé. */
FORGE_API.Phases.gen = (g => function* (P, t, env) {
  const l = t.Tapped === 'True' ? objetsForge(P, t, env).filter(o => o && o.j == null) : [];
  yield* g(P, t, env);
  l.forEach(o => { const x = obj(P, o.id); if (x && x.zone === 'champ') { x.engage = true; P.ver++; } });
})(FORGE_API.Phases.gen);

forgeSait('kwval', "cardname can't block.");
forgeSait('param', 'ChangesZone.Threshold', 'ChangesZone.Hellbent', 'Attacks.Metalcraft', 'Attacks.Blessing', 'Attacks.DefendingPlayerPoisoned', 'Always.PresentPlayer2',
  'Drawn.OpponentTurn', 'Drawn.CheckDefinedPlayer', 'Untap.OpponentTurn', 'SpellCast.NoColoredMana', 'SpellCast.EffectZone', 'Surveil.FirstTime', 'Untap.UntapExactly',
  'Phases.Tapped', 'MustAttack.AffectedZone');
forgeSait('defini', 'SourceController', 'AttackingPlayer', 'TriggeredCards.Artifact,Creature', 'Creature.sharesCreatureTypeWith', 'Player.controlsPermanent.EnchantedBy', 'Player.!MaxSpeed');
forgeSait('filtre', 'exploited', 'Other.YouOwn', 'controlsCard.IsRemembered', 'EnteredUnder', 'withFirst');
forgeSait('expr', 'Count$RegeneratedThisTurn');
