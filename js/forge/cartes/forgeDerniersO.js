/* =====================================================================
   js/forge/cartes/forgeDerniersO.js — Les faveurs, les seuils doubles et les mains échangées

   Lot F369 :
   - `BoonAmount$ N` : une faveur qui sert N fois (le compte vit dans
     js/jeu/jeuDeclencheurs.js) ;
   - `OrOtherConditionSVarCompare$` : « if X is 1, … if X is 4 or more, do
     all of the above » (Variable Solutions, Multiple Choice) ;
   - `Seek | DefinedCards$ Top_10_OfLibrary` (Trove Mage) : le dessus
     seulement ;
   - Juggle the Performance : sept cartes de la bibliothèque du voisin ;
   - GO TO JAIL, Impatient Iguana, Head of the Class, Lupine Harbingers.
   ===================================================================== */

forgeSait('param', 'ChangesZoneAll.BoonAmount', 'ChangesZone.BoonAmount', 'SacrificedOnce.BoonAmount');
/* Mangled Soulrager écrit `ValidCards$` là où l'évènement lit `ValidCard$`. */
FORGE_MODES.ChangesZone = (g => (P, t, e, s, env) => g(P, t.ValidCards && !t.ValidCard ? {...t, ValidCard: t.ValidCards} : t, e, s, env))(FORGE_MODES.ChangesZone);
forgeSait('param', 'ChangesZone.ValidCards');

conditionForge = (g => function (P, t, env) {
  return g(P, t, env) || (!!t.OrOtherConditionSVarCompare && g(P, {...t, ConditionSVarCompare: t.OrOtherConditionSVarCompare}, env));
})(conditionForge);

/* —— Le dessus de la bibliothèque ————————————————————————————————————————— */

const DESSUS_SEUL = /^Top_(\d+)_OfLibrary$/;
FORGE_API.Seek.gen = (g => function* (P, t, env) {
  const m = DESSUS_SEUL.exec(t.DefinedCards || '');
  if (!m) return yield* g(P, t, env);
  for (const j of joueursForge(P, t, env)) {
    const cands = melangeHasard(P.rng, P.joueurs[j].bibliotheque.slice(-m[1]).filter(id => !t.Type || forgeValideObjet(P, obj(P, id), t.Type, env.src, env.ctrl, env)));
    cands.slice(0, forgeNombre(P, t.Num || 1, env)).forEach(id => {
      const n = deplace(P, id, 'main');
      if (n != null && t.RememberFound === 'True') retiensForge(env.ctx, n);
    });
  }
})(FORGE_API.Seek.gen);
FORGE_API.Seek.prepare = (p => t => DESSUS_SEUL.test(t.DefinedCards || '') || p(t))(FORGE_API.Seek.prepare);
forgeSait('param', 'Seek.DefinedCards');
forgeSait('defini', 'Top_10_OfLibrary');

/* —— La bibliothèque du voisin ———————————————————————————————————————————— */

/* « Seven random cards from the library of the player to their right » : à qui revient chaque carte se retient, la conjuration le relit. */
FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.ChosenMap !== 'True') return yield* g(P, t, env);
  const js = joueursForge(P, t, env), n = forgeNombre(P, t.Amount || 1, env), z = ZONES_FORGE[t.ChoiceZone] || 'bibliotheque';
  env.ctx.choixParJoueur = js.map(j => {
    /* À droite : celui qui a joué juste avant. */
    let d = j;
    do d = (d + P.nb - 1) % P.nb; while (P.joueurs[d].elimine && d !== j);
    return {j, defs: melangeHasard(P.rng, P.joueurs[d][z].slice()).slice(0, n).map(id => obj(P, id).def)};
  });
})(FORGE_API.ChooseCard.gen);
FORGE_API.ChooseCard.prepare = (p => function (t, op) {
  return t.ChosenMap === 'True' ? t.ControlledByPlayer === 'Right' && t.AtRandom === 'True' : !p || p.call(this, t, op);
})(FORGE_API.ChooseCard.prepare);
FORGE_API.MakeCard.gen = (g => function* (P, t, env) {
  if (t.DefinedName !== 'ChosenMap') return yield* g(P, t, env);
  for (const {j, defs} of env.ctx.choixParJoueur || []) for (const def of defs) {
    const o = conjure(P, j, def);
    jn(P, 'jn.conjure', {jo: P.joueurs[j].nom, carte: def.nom});
    yield* placeConjuree(P, j, o, t, env);
  }
})(FORGE_API.MakeCard.gen);
forgeSait('param', 'ChooseCard.ChosenMap');

/* —— Les dés, l'ouverture ————————————————————————————————————————————————— */

/* « Rolls two six-sided dice. If they roll doubles… » (GO TO JAIL) : la variable porte l'écart, nul sur un double. */
FORGE_API.RollDice.gen = (g => function* (P, t, env) {
  if (t.UseDifferenceBetweenRolls !== 'True') return yield* g(P, t, env);
  const faces = forgeNombre(P, t.Sides || 6, env);
  for (const j of joueursForge(P, t, env)) {
    const a = 1 + entierHasard(P.rng, faces), b = 1 + entierHasard(P.rng, faces);
    jn(P, 'jn.lanceDes', {jo: P.joueurs[j].nom, n: 2, jets: a + ', ' + b});
    if (t.ResultSVar) varsDe(env.ctx)[t.ResultSVar] = Math.abs(a - b);
    emet(P, {t: 'de', joueur: j, n: a + b, faces, nb: 2, max: Math.max(a, b)});
  }
})(FORGE_API.RollDice.gen);
forgeSait('param', 'RollDice.UseDifferenceBetweenRolls');

/* « If you're not the starting player, you may reveal this from your opening hand. If you do, you're the starting player » (Impatient Iguana) : les mains de départ
   se jouent avant le premier tour, il suffit de changer à qui il revient. */
etendEffet('Reveal', ['BecomeStartingPlayer'], null, function* (P, t, env) {
  if (t.BecomeStartingPlayer !== 'True' || P.tour > 0) return;
  P.premier = P.actif = env.ctrl;
  P.ver++;
});

/* —— Un nombre noté —————————————————————————————————————————————————————— */

/* « X is the number of turns you've begun since it was foretold » (Lupine Harbingers) : le compte noté suit la carte, qui change d'objet en revenant. */
FORGE_API.Bookkeeping.gen = (g => function* (P, t, env) {
  if (!t.NoteNumber) return yield* g(P, t, env);
  const k = env.src && P.cartes[env.src.cid];
  if (k) k.nombreNote = forgeNombre(P, t.NoteNumber, env);
})(FORGE_API.Bookkeeping.gen);
FORGE_API.Bookkeeping.prepare = (p => (t, op) => !!t.NoteNumber || !p || p(t, op))(FORGE_API.Bookkeeping.prepare);
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Count' && q === 'NotedNumber' ? (env.src && (P.cartes[env.src.cid] || {}).nombreNote) || 0 : g(P, tete, q, env);
})(exprEtendue);
forgeSait('param', 'Bookkeeping.NoteNumber');
forgeSait('expr', 'Count$NotedNumber', 'PlayerCountOpponents$HasPropertyNotedForIntelligence', 'PlayerCountPropertyYou$HasPropertyNotedForBattleBolas',
  'PlayerCountPropertyYou$HasPropertyNotedForBattleUgin');
forgeSait('filtre', 'NotedForHighest');

/* —— Du mana de couleur en moins pour qui vise ————————————————————————————— */

/* « The first spell you cast during each of your turns that targets a creature costs {W}{B} less » (Head of the Class) : on ne sait ce que le sort vise
   qu'une fois ses cibles prises, et un sort qui en a visé une ce tour a déjà pris la réduction. */
const VISE_CREATURE = 'Spell.IsTargeting Valid Creature';
const viseUneCreature = (P, effets) => effets.some(ef => (ef.cibles || []).some(l => (l || []).some(c => { const o = typeof c === 'number' ? obj(P, c) : c && c.id != null ? obj(P, c.id) : null; return !!o && o.zone === 'champ' && estCreature(o); })));
coutColoreVise = (g => function (P, j, o, effets, cout) {
  let c = g(P, j, o, effets, cout);
  for (const {src, s} of statiquesMode(P, 'ReduceCost')) {
    const t = s.t;
    if (t.ValidSpell !== VISE_CREATURE || !t.Color || src.ctrl !== j || P.joueurs[j].viseCreatureTour === P.tour || !viseUneCreature(P, effets) || !conditionForge(P, t, envCout(src, s))) continue;
    const couleurs = {};
    String(t.Color).split(/\s+/).forEach(k => { if (/^[WUBRG]$/.test(k)) couleurs[k] = Math.min(((c.couleurs || {})[k] || 0), (couleurs[k] || 0) + 1); });
    c = moinsMana(c, {generique: 0, couleurs});
  }
  return c;
})(coutColoreVise);
lanceSort = (g => function* (P, j, a) {
  const n = P.pile.length, r = yield* g(P, j, a), it = r && P.pile[n];
  if (it && viseUneCreature(P, it.effets || [])) P.joueurs[j].viseCreatureTour = P.tour;
  return r;
})(lanceSort);
statiqueTenable = (g => function (t) {
  return (t.Mode === 'ReduceCost' && t.ValidSpell === VISE_CREATURE && t.IgnoreGeneric === 'True' && !!t.Color) || g(t);
})(statiqueTenable);

/* « Manifest your hand » (The Battle of Dragon Brothers) : les cartes désignées, comme le dessus d'une bibliothèque adverse. */
FORGE_API.Manifest.prepare = (p => function (t, op) {
  return (t.Defined === 'ValidHand Card.YouOwn' && !t.Choices) || !p || p.call(this, t, op);
})(FORGE_API.Manifest.prepare);
