/* =====================================================================
   js/forge/regles/forgeRemplFaces.js — Ce qui se fait au moment où une face apparaît

   Lot F348. « As ~ is turned face up, put four +1/+1 counters on it » (Bubble Smuggler), « as this
   permanent transforms into ~, attach it to a player » (Curse of Leeches) : des remplacements, non des
   déclencheurs. Personne n'y répond, et l'effet s'applique avant toute vérification de l'état — une aura
   qui se retourne aurait sinon le temps de partir au cimetière, faute d'être attachée.

   `transforme()` et `retourneFace()` ne sont pas des générateurs, alors que ces effets posent des
   questions : la chaîne attend donc dans `P.suitesRemp` (js/forge/regles/forgeRemplacementsC.js), qu'on
   vide avant les actions d'état.

   Deux cartes interdisent l'évènement au lieu de l'accompagner (Karlov Watchdog, Unable to Scream).
   ===================================================================== */

const EVENEMENTS_FACE = {TurnFaceUp: 'retourne', Transform: 'transforme'};

formeRemplacementC = (g => function (face, r) {
  if (!EVENEMENTS_FACE[r.Event]) return g(face, r);
  if (r.Event === 'TurnFaceUp' && r.Layer === 'CantHappen' && r.ValidCard && !r.ReplaceWith) return 'resteCachee';
  if (r.ValidCard !== 'Card.Self' || !r.ReplaceWith || r.Optional) return null;
  const e = effetForge(face, forgeSousCapacite(face, r.ReplaceWith), JETONS_COURANTS);
  if (!e || e.cibles.length || e.modes) return null;
  infoRemp(face, r.ReplaceWith, {suite: e});
  return 'face';
})(formeRemplacementC);

/* La face vient d'apparaître : ce qu'elle porte pour ce moment-là se met en attente. */
function suitesDeFace(P, o, quand) {
  (o.def.remplacements || []).filter(r => r.forme === 'face' && EVENEMENTS_FACE[r.t.Event] === quand).forEach(r => {
    suiteRemplacement(P, infoRemp(r.face, r.t.ReplaceWith).suite.ops, ctxRemplacement(o, null, null, 0));
  });
}

transforme = (g => function (P, o) {
  const avant = o && o.def;
  g(P, o);
  if (o && o.def !== avant && !sansCapacites(o)) suitesDeFace(P, o, 'transforme');
})(transforme);

/* « Permanents your opponents control can't be turned face up during your turn. » */
function resteCachee(P, o) {
  return remplacementsEnJeu(P).some(({src, r}) => {
    if (r.forme !== 'resteCachee') return false;
    const env = envRemplacement(src, r);
    return forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, env, true) && conditionForge(P, r.t, env);
  });
}

retourneFace = (g => function (P, o) {
  if (!o.faceCachee || resteCachee(P, o)) return;
  g(P, o);
  suitesDeFace(P, o, 'retourne');
})(retourneFace);

retournable = (g => function (P, j, o) { return !!g(P, j, o) && !resteCachee(P, o); })(retournable);

/* Se retourner soi-même est une action spéciale : la suite n'a pas de résolution pour l'emporter. */
retourne = (g => function* (P, j, a) {
  const r = yield* g(P, j, a);
  if (P.suitesRemp && P.suitesRemp.length) yield* joueSuitesRemplacement(P);
  return r;
})(retourne);

forgeSait('repl', 'TurnFaceUp', 'Transform');
forgeSait('param', ...['ActiveZones', 'ReplaceWith', 'ValidCard', 'Layer', 'ReplacementResult', 'PlayerTurn'].flatMap(p => ['TurnFaceUp.' + p, 'Transform.' + p]));
