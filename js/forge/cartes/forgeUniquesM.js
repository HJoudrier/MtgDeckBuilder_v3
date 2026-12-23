/* =====================================================================
   js/forge/cartes/forgeUniquesM.js — Lot F225 et suivants : des pièces isolées

   - « Destroy all creatures that were blocked by that creature this turn »
     (Glyph of Doom, Ride Down, Triton Tactics), « that blocked or were
     blocked by it » (Venomous Breath, Gaze of the Gorgon) : les filtres
     `blockedByRemembered` et `blockedRemembered` lisent les blocages du
     tour (`histoire(P).blocs`, js/forge/cartes/forgeInstantsE.js) contre les créatures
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
     (js/forge/regles/forgeDeclencheurs.js `forgeDeclenche()`) : le joueur qui contrôle la
     créature retenue (`controlsCreature.IsRemembered_GE1`, Trench Behemoth)
     se reconnaît au début de son combat.
   - Lot F231 : des expressions — le sort lancé par la folie
     (`Count$Madness.A.B`), le domaine d'un autre joueur
     (`TriggeredPlayer$DomainPlayer`), la force de la carte choisie, les
     blessures reçues ce tour par le joueur visé.
   - Lot F232 : retenir ce qu'on dégage (Breaking Wave), des marqueurs sur
     les cartes exilées (`ValidZone$ Exile`, Dust of Moments), se sacrifier
     soi-même (`ValidCard$ Card.Self`), manifester des cartes désignées puis
     mélanger (Ghastly Conscription, Jeskai Infiltrator).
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
   piétinement (js/jeu/jeuCombat.js). L'évènement est celui d'un vrai blocage. */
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
    if (!t.Color || t.IgnoreGeneric !== 'True' || src.id === o.id || (t.Type && t.Type !== 'Spell') || t.ValidTarget || t.Cost || /IsTargeting/.test(t.ValidSpell || '')) continue;
    if ((t.Activator === 'You' && j !== src.ctrl) || (t.Activator === 'Opponent' && j === src.ctrl)) continue;
    if (t.ValidCard && !forgeValideDef(o.def, t.ValidCard, src.ctrl, j, o.id, P, src, zoneDeLancement(o), envCout(src, s))) continue;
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

/* —— Des paramètres isolés ———————————————————————————————————————————— */

FORGE_API.UntapAll.gen = (g => function* (P, t, env) {
  if (t.RememberUntapped !== 'True') return yield* g(P, t, env);
  const engages = objetsZone(P, 'champ').filter(o => o.engage);
  yield* g(P, t, env);
  engages.filter(o => !o.engage).forEach(o => retiensForge(env.ctx, o.id));
})(FORGE_API.UntapAll.gen);
forgeSait('param', 'UntapAll.RememberUntapped');

/* Les cartes d'une zone autre que le champ (`ValidZone$ Exile`) : leurs marqueurs
   de temps changent sans passer par les remplacements des permanents. */
function objetsDeZoneForge(P, t, env) {
  const zones = String(t.ValidZone || '').split(',').map(z => ZONES_FORGE[z.trim()]).filter(Boolean);
  return [].concat(...zones.map(z => objetsZone(P, z))).filter(o => forgeValideObjet(P, o, t.ValidCards || 'Card', env.src, env.ctrl, env));
}
FORGE_API.PutCounterAll.gen = (g => function* (P, t, env) {
  if (!t.ValidZone || t.ValidZone === 'Battlefield') return yield* g(P, t, env);
  const genre = genreMarqueur(t.CounterType), n = forgeNombre(P, t.CounterNum || 1, env);
  objetsDeZoneForge(P, t, env).forEach(o => {
    if (genre === 'time' && o.suspendu) o.temps = (o.temps || 0) + n; else o.marq[genre] = (o.marq[genre] || 0) + n;
    P.ver++;
  });
})(FORGE_API.PutCounterAll.gen);
FORGE_API.RemoveCounterAll.gen = (g => function* (P, t, env) {
  if (!t.ValidZone || t.ValidZone === 'Battlefield') return yield* g(P, t, env);
  const genre = genreMarqueur(t.CounterType), n = forgeNombre(P, t.CounterNum || 1, env);
  const avant = tempsEnExil(P);
  objetsDeZoneForge(P, t, env).forEach(o => {
    /* Le dernier marqueur de temps ôté d'une carte suspendue : on la lance, comme à l'entretien (js/jeu/jeuVariantes.js). */
    if (genre === 'time' && o.suspendu) {
      if (!o.temps) return;
      o.temps = Math.max(0, o.temps - n); P.ver++;
      if (!o.temps) P.enAttente.push({src: o.id, ctrl: o.prop, cap: CAP_SUSPENSION, evt: {t: 'etape', etape: P.etape, actif: P.actif}});
    } else if (o.marq[genre]) { o.marq[genre] = Math.max(0, o.marq[genre] - n); P.ver++; }
  });
  emetTempsRetires(P, avant, env.ctrl);
})(FORGE_API.RemoveCounterAll.gen);
forgeSait('param', 'PutCounterAll.ValidZone');

FORGE_API.Sacrifice.gen = (g => function* (P, t, env) {
  return yield* g(P, t.ValidCard === 'Card.Self' && !t.SacValid ? {...t, SacValid: 'Self'} : t, env);
})(FORGE_API.Sacrifice.gen);
forgeSait('param', 'Sacrifice.ValidCard');
forgeValeurs('Sacrifice.ValidCard', ['Card.Self']);

/* Manifester les cartes désignées (exilées face cachée, retenues), puis mélanger. */
FORGE_API.Manifest.gen = (g => function* (P, t, env) {
  if (t.Defined) {
    for (const o of forgeDefinis(P, t.Defined, env).filter(x => x && x.j == null && !x.lki && x.zone !== 'champ')) {
      const n = yield* manifeste(P, env.ctrl, o.id);
      if (n != null && t.RememberManifested === 'True') retiensForge(env.ctx, n);
    }
  } else yield* g(P, t, env);
  if (t.Shuffle === 'True') melangeHasard(P.rng, P.joueurs[env.ctrl].bibliotheque);
})(FORGE_API.Manifest.gen);
forgeSait('param', 'Manifest.Shuffle', 'Manifest.Defined', 'Pump.OptionQuestion');
