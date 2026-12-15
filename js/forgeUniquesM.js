/* =====================================================================
   js/forgeUniquesM.js — Lot F225 et suivants : des pièces isolées

   - « Destroy all creatures that were blocked by that creature this turn »
     (Glyph of Doom, Ride Down, Triton Tactics), « that blocked or were
     blocked by it » (Venomous Breath, Gaze of the Gorgon) : les filtres
     `blockedByRemembered` et `blockedRemembered` lisent les blocages du
     tour (`histoire(P).blocs`, js/forgeInstantsE.js) contre les créatures
     retenues.
   - Sauter une étape « this turn » (`Duration$ EndOfTurn`, `NextThisTurn` :
     Elfhame Sanctuary, Moment of Silence), ou tous les combats du prochain
     tour du joueur (`Start$ FromNext`, False Peace) : le saut porte son tour
     d'expiration, ou le tour après lequel il commence à valoir.
   - Lot F228 : « target attacking creature becomes blocked » (Choking Vines,
     Fog Patch) ; `Count$LastStateGraveyardWithFallback` (Aether Burst) ;
     « Cleric spells you cast cost {W}{B} less », qui ne réduit que le mana de
     couleur (`IgnoreGeneric$`, Edgewalker, Morophon).
   - Lot F229 : un effet juge ses déclencheurs avec ce qu'il a retenu
     (js/forgeDeclencheurs.js `forgeDeclenche()`) : le joueur qui contrôle la
     créature retenue (`controlsCreature.IsRemembered_GE1`, Trench Behemoth)
     se reconnaît au début de son combat.
   - Lot F231 : des expressions — le sort lancé par la folie
     (`Count$Madness.A.B`), le domaine d'un autre joueur
     (`TriggeredPlayer$DomainPlayer`), la force de la carte choisie, les
     blessures reçues ce tour par le joueur visé.
   ===================================================================== */

/* Une créature retenue, même si elle a changé d'identifiant depuis. */
function estRetenue(P, env, id) {
  const memo = (env && env.ctx && env.ctx.memo) || [];
  return memo.some(x => x === id || suit(P, x) === id || suit(P, id) === x);
}

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'blockedByRemembered' || p === 'blockedRemembered') {
    if (!P) return false;
    const blocs = histoire(P).blocs || [];
    return p === 'blockedByRemembered' ? blocs.some(b => b.att === o.id && estRetenue(P, env, b.blq))
      : blocs.some(b => b.blq === o.id && estRetenue(P, env, b.att));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'blockedByRemembered', 'blockedRemembered');

/* —— Sauter une étape, pour un temps ———————————————————————————————————— */

FORGE_API.SkipPhase.gen = (g => function* (P, t, env) {
  if (!t.Duration) return yield* g(P, t, env);
  const e = ETAPES_SAUTEES[t.Step || t.Phase], borne = t.Start === 'FromNext' ? {apres: P.tour} : {finTour: P.tour};
  for (const j of joueursForge(P, t, env)) (P.sauts = P.sauts || []).push({j, e, ...borne});
})(FORGE_API.SkipPhase.gen);
FORGE_API.SkipPhase.prepare = (p => function (t, op) {
  if (!t.Duration && !t.Start) return p(t, op);
  const ok = (!t.Start && /^(EndOfTurn|NextThisTurn)$/.test(t.Duration)) || (t.Start === 'FromNext' && t.Duration === 'UntilTheEndOfTargetedNextTurn');
  return ok && !!ETAPES_SAUTEES[t.Step || t.Phase];
})(FORGE_API.SkipPhase.prepare);
forgeSait('param', 'SkipPhase.Duration', 'SkipPhase.Start');

/* Un saut expiré s'oublie ; un saut qui ne vaut qu'au prochain tour du joueur
   reste à l'écart tant que ce tour n'est pas venu. */
etapeSautee = (g => function (P, e) {
  if (!P.sauts || !P.sauts.length) return g(P, e);
  P.sauts = P.sauts.filter(s => s.finTour == null || s.finTour >= P.tour);
  const attente = P.sauts.filter(s => s.apres != null && s.apres >= P.tour);
  if (!attente.length) return g(P, e);
  P.sauts = P.sauts.filter(s => !attente.includes(s));
  try { return g(P, e); } finally { P.sauts.push(...attente); }
})(etapeSautee);

/* —— Devenir bloqué ———————————————————————————————————————————————————— */

/* Un attaquant bloqué sans bloqueur : il ne frappe personne, sauf
   piétinement (js/jeuCombat.js). L'évènement est celui d'un vrai blocage. */
forgeEffet('BecomesBlocked', [], function* (P, t, env) {
  const cb = P.combat;
  if (!cb) return;
  for (const o of objetsForge(P, t, env, 'Targeted')) {
    if (!o || o.j != null || !cb.attaquants.has(o.id) || cb.bloque.has(o.id)) continue;
    cb.bloque.add(o.id); P.ver++;
    emet(P, {t: 'estBloque', id: o.id, defenseur: cb.attaquants.get(o.id)});
  }
}, (t, op) => { op.op = 'forge'; op.hostile = true; });

/* « The number of cards named Aether Burst in all graveyards as you cast
   it » : le cimetière d'à présent, que la résolution suit de près. */
exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'Count' && /^LastStateGraveyardWithFallback (.+)$/.exec(q);
  if (m) return forgeExpression(P, 'Count$ValidGraveyard ' + m[1], env, 1);
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$LastStateGraveyardWithFallback');

/* Une réduction de mana de couleur posée par un permanent : chaque symbole
   ôte un symbole de cette couleur du coût ; `IgnoreGeneric$` interdit d'en
   reporter le reste sur le générique. */
coutSort = (g => function (P, j, o, depuis, imprime) {
  let c = g(P, j, o, depuis, imprime);
  for (const {src, s} of statiquesMode(P, 'ReduceCost')) {
    const t = s.t;
    if (!t.Color || t.IgnoreGeneric !== 'True' || src.id === o.id || (t.Type && t.Type !== 'Spell') || t.ValidTarget || t.Cost) continue;
    if ((t.Activator === 'You' && j !== src.ctrl) || (t.Activator === 'Opponent' && j === src.ctrl)) continue;
    if (t.ValidCard && !forgeValideDef(o.def, t.ValidCard, src.ctrl, j, o.id, P, src)) continue;
    const env = envCout(src, s);
    if (!conditionForge(P, t, env)) continue;
    const fois = forgeNombre(P, t.Amount || 1, env), couleurs = {};
    String(t.Color).split(/\s+/).forEach(k => { if (/^[WUBRG]$/.test(k)) couleurs[k] = (couleurs[k] || 0) + fois; });
    Object.keys(couleurs).forEach(k => { couleurs[k] = Math.min(couleurs[k], (c.couleurs || {})[k] || 0); });
    c = moinsMana(c, {generique: 0, couleurs});
  }
  return c;
})(coutSort);
forgeSait('param', 'ReduceCost.IgnoreGeneric');

forgeSait('filtre', 'controlsCreature.IsRemembered_GE1');

/* —— Des expressions ———————————————————————————————————————————————— */

/* Les types de terrain de base parmi les terrains d'un joueur. */
function domaineDe(P, j) {
  return ['plains', 'island', 'swamp', 'mountain', 'forest'].filter(t => champDe(P, j).some(o => estType(o, 'land') && car(P, o).sousTypes.includes(t))).length;
}

exprEtendue = (g => function (P, tete, q, env) {
  let m;
  /* « If you cast this spell for its madness cost » : la variante de lancement que la résolution porte. */
  if (tete === 'Count' && (m = /^Madness\.([^.]+)\.(.+)$/.exec(q))) {
    const folie = !!env.ctx && env.ctx.variante === 'folie';
    return forgeNombre(P, folie ? m[1] : m[2], env);
  }
  if ((tete === 'TriggeredPlayer' || tete === 'TargetedPlayer') && (q === 'DomainPlayer' || q === 'DamageThisTurn')) {
    const j = forgeDefinis(P, tete, env).map(x => joueurDe(x)).find(x => x != null);
    if (j == null) return 0;
    return q === 'DomainPlayer' ? domaineDe(P, j) : (histoire(P).degatsRecus || {})[j] || 0;
  }
  if (tete === 'ChosenCard' && q === 'CardPower') return caracForge(P, obj(P, (cartesChoisies(P, env) || [])[0]), 'CardPower');
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$Madness', 'TriggeredPlayer$DomainPlayer', 'TargetedPlayer$DamageThisTurn', 'ChosenCard$CardPower');
