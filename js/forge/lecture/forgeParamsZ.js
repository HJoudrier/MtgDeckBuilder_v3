/* =====================================================================
   js/forge/lecture/forgeParamsZ.js — Lot F197 : des paramètres isolés

   Une carte, un paramètre qui lui manquait :
   - le bloqué qui doit être une créature (Cave Tiger) ; Adamant posé sur le
     déclencheur d'entrée, de n'importe quelle couleur (Clockwork Servant) ;
     le rang du sort lancé ce tour (Codespell Cleric : « the second spell ») ;
   - la première création de jetons du tour (Akim) ; une réduction de coût
     limitée à une étape (Closing Statement) ; la seconde présence comptée
     chez un joueur (Barren Glory) ;
   - un combat dont la victime est exilée au lieu de mourir (Faunsbane
     Troll, Mawloc) ; le type de la carte gardée par `Dig` (Chrome Courier) ;
     les marqueurs déplacés, retenus en nombre (Black Panther) ;
   - les joueurs que des Pirates ont blessés (Breeches) ; ceux qui nous ont
     attaqués à leur dernier tour (Avenge) ; la carte du déclencheur si elle
     est d'un type (Aunt May : `TriggeredCardLKICopy.Spider`) ; les joueurs
     qui contrôlent un permanent d'un nom (Bonder's Ornament).
   ===================================================================== */

FORGE_MODES.AttackerBlockedByCreature = (j => (P, t, e, s, env) => j(P, t, e, s, env) && valideOuRien(P, obj(P, e.id), t.ValidBlocked, s, env))(FORGE_MODES.AttackerBlockedByCreature);

/* Le tour de chaque joueur, gardé jusqu'au suivant : « their last turn ». */
histoire = (g => function (P) {
  const avant = P.hist, h = g(P);
  if (h !== avant) {
    h.actif = P.actif;
    if (avant && avant.actif != null) (P.tourDe = P.tourDe || {})[avant.actif] = avant;
  }
  return h;
})(histoire);

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'entre' && e.jeton) plusUn(histoire(P).nbJetons = histoire(P).nbJetons || {}, e.ctrl, 1);
})(noteHistorique);

/* « For the first time each turn » : toutes les créations de jetons du tour sont dans ce lot-ci. */
FORGE_MODES.TokenCreatedOnce = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.OnlyFirst) return true;
  const dansLot = (P._evtsLot || [e]).filter(x => x.t === 'entre' && x.jeton && x.ctrl === e.ctrl).length;
  return ((histoire(P).nbJetons || {})[e.ctrl] || 0) <= dansLot;
})(FORGE_MODES.TokenCreatedOnce);

/* Les statiques qui ne valent qu'à une étape (Closing Statement, Final Word Phantom, Hand to Hand). */
const MODES_PAR_ETAPE = new Set(['ReduceCost', 'CastWithFlash', 'CantBeActivated']);

conditionForge = (g => function (P, t, env) {
  let m;
  if (t.Adamant && t.Mode === 'ChangesZone') {
    const o = objetEvt(P, env.ctx || {}) || env.src, d = manaDepenseDe(o) || {}, k = COULEURS_FORGE_LETTRE[t.Adamant];
    if (!(k ? (d[k] || 0) >= 3 : ['W', 'U', 'B', 'R', 'G'].some(c => (d[c] || 0) >= 3))) return false;
  }
  if (t.ConditionYouCastThisTurn && (m = /^(GE|LE|GT|LT|EQ|NE)(\d+)$/.exec(t.ConditionYouCastThisTurn)) &&
    !compareForge((P.joueurs[env.ctrl].sortsTour || []).length, m[1], +m[2])) return false;
  /* « During your end step » : l'étape, et le tour de qui contrôle la réduction. */
  if (t.Phases && MODES_PAR_ETAPE.has(t.Mode) && (!dansPhases(P, t.Phases) || (/^(You|True)$/.test(t.PlayerTurn || '') && P.actif !== env.ctrl) ||
    (t.PlayerTurn === 'Opponent' && P.actif === env.ctrl))) return false;
  return g(P, t, env);
})(conditionForge);

etendEffet('Fight', ['ReplaceDyingDefined'], null, function* (P, t, env) {
  if (!t.ReplaceDyingDefined) return;
  forgeDefinis(P, t.ReplaceDyingDefined, env).filter(o => o && o.j == null && o.zone === 'champ').forEach(o => { o.exilSiMeurt = P.tour; });
});
etendEffet('Dig', ['ChangeType'], (P, t) => t.ChangeType && !t.ChangeValid ? {...t, ChangeValid: t.ChangeType} : t, null);

/* Le nombre de marqueurs que la source a perdus, pour « gain life equal to the number moved ». */
FORGE_API.MoveCounter.gen = (g => function* (P, t, env) {
  if (t.RememberAmount !== 'True' || !t.Source) return yield* g(P, t, env);
  const src = forgeDefinis(P, t.Source, env)[0], somme = () => src && src.marq ? Object.values(src.marq).reduce((s, n) => s + (n || 0), 0) : 0;
  const avant = somme();
  yield* g(P, t, env);
  env.ctx.nombre = avant - somme();
})(FORGE_API.MoveCounter.gen);

definisEtendus = (g => function (P, v, env) {
  let m;
  /* Les joueurs blessés dans le lot de dégâts qui a déclenché. */
  if (v === 'TriggeredTargets') {
    const l = lotDe(env), e = (env.ctx || {}).evt || {};
    return l && l.joueurs.length ? l.joueurs.map(j => ({j})) : e.joueur != null ? [{j: e.joueur}] : [];
  }
  /* Un nom avec une espace, que la désignation générale des joueurs écarte (js/forge/lecture/forgeDefiniC.js). */
  if (/^Player\.controlsPermanent\.named/.test(v)) return vivants(P).filter(J => forgeValideJoueur(P, J.i, v, env.ctrl, env)).map(J => ({j: J.i}));
  if ((m = /^(TriggeredCard(?:LKICopy)?)\.(\w+)$/.exec(v))) return forgeDefinis(P, m[1], env).filter(o => o && o.j == null && forgeValideObjet(P, o, m[2], env.src, env.ctrl, env));
  return g(P, v, env);
})(definisEtendus);

/* « Each player who controls a permanent named… » : tout permanent, quel que soit son type. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const m = /^controlsPermanent\.named(.+)$/.exec(p);
  return m ? champDe(P, j).some(o => o.def.nom === m[1].replace(/_/g, ' ')) : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

aProprieteJoueur = (g => function (P, j, prop, env) {
  if (prop === 'attackedYouTheirLastTurn') { const h = (P.tourDe || {})[j]; return !!h && ((h.attaques || {})[j] || []).includes(env.ctrl); }
  return g(P, j, prop, env);
})(aProprieteJoueur);

forgeSait('param', 'AttackerBlockedByCreature.ValidBlocked', 'ChangesZone.Adamant', 'ChangesZone.ConditionYouCastThisTurn', 'TokenCreatedOnce.OnlyFirst',
  'ReduceCost.Phases', 'CastWithFlash.Phases', 'CantBeActivated.Phases', 'Phase.PresentPlayer2', 'MoveCounter.RememberAmount');
forgeSait('defini', 'TriggeredTargets', 'TriggeredCardLKICopy.Spider', "Player.controlsPermanent.namedBonder's Ornament", "Player.controlsPermanent.namedBonder's");
forgeSait('expr', 'PlayerCountPlayers$HasPropertyattackedYouTheirLastTurn');
