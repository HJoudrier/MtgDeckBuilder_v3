/* =====================================================================
   js/forge/regles/forgeEffetsD.js — Les effets de Forge qui durent : régénération,
   effets (`Effect`), déclencheurs retardés, capacités accordées

   Suite de js/forge/regles/forgeEffetsC.js. Ce qui dure vit dans les listes de la
   partie (js/jeu/jeuDurees.js) : un effet de Forge y devient un objet sans
   carte, avec ses statiques et ses déclencheurs ; un déclencheur retardé,
   une écoute qui ne part qu'une fois. Tout ce qu'un effet ou une statique
   porte se construit avec la carte, et la carte n'est jouée que si tout se
   construit (`prepare`).
   ===================================================================== */

/* Une statique de Forge, prête pour le moteur — avec les capacités qu'elle
   accorde, construites d'avance. `null` si un mode ou une capacité
   accordée est inconnu. */
function statiqueForge(face, t, jetons) {
  if (!String(t.Mode || '').split(',').every(m => FORGE_STATIQUES[m.trim()]) || !statiqueTenable(t)) return null;
  const s = {s: 'forge', t, face, jetons};
  /* Exercer en attaquant : la capacité réflexe « when you do »
     (js/forge/regles/forgeStatiquesB.js `exertsAttaque()`). */
  if (t.Mode === 'OptionalAttackCost' && t.Trigger) {
    const r = forgeSousCapacite(face, t.Trigger), e = r && effetForge(face, r, jetons);
    if (!e) return null;
    s.reflexe = e;
  }
  if (t.AddAbility || t.AddTrigger) {
    const tmp = {capacites: [], statiques: [], params: {}, mots: 0};
    for (const n of String(t.AddAbility || '').split('&').map(x => x.trim()).filter(Boolean)) {
      const a = forgeSousCapacite(face, n);
      if (!a || !capaciteForge(tmp, face, a, jetons)) return null;
    }
    for (const n of String(t.AddTrigger || '').split('&').map(x => x.trim()).filter(Boolean)) {
      if (!face.svars[n] || !declencheurForge(tmp, face, forgeTable(face.svars[n]), jetons)) return null;
    }
    s.accorde = tmp.capacites;
  }
  /* Une statique qui accorde une statique (« creatures you control have
     'this can't be blocked…' ») : compilée ici, posée sur chaque objet
     visé par js/jeu/jeuCaracteristiques.js `statiquesEnJeu()`. */
  if (t.AddStaticAbility) {
    s.accordeStat = [];
    for (const n of String(t.AddStaticAbility).split('&').map(x => x.trim()).filter(Boolean)) {
      const g = face.svars[n] && statiqueForge(face, forgeTable(face.svars[n]), jetons);
      if (!g) return null;
      s.accordeStat.push(g);
    }
  }
  return s;
}

/* Les capacités que les statiques en jeu accordent à cet objet. */
function capacitesAccordees(P, o) {
  const r = [];
  for (const {src, s} of statiquesEnJeu(P)) {
    if (s.s === 'forge' && s.accorde && s.accorde.length && viseForge(P, src, s, o)) r.push(...s.accorde);
  }
  return r;
}

forgeSait('param', 'Continuous.AddAbility', 'Continuous.AddTrigger', 'Continuous.AddSVar');

/* La régénération : un bouclier, jusqu'au nettoyage (js/jeu/jeuDurees.js
   `detruitObjet()`). */
function regenere(P, objets) {
  objets.filter(o => o && o.j == null && o.zone === 'champ' && !o.lki).forEach(o => { o.regen = (o.regen || 0) + 1; P.ver++; });
}

forgeEffet('Regenerate', [], function* (P, t, env) { regenere(P, objetsForge(P, t, env)); },
  (t, op) => { op.op = 'regenere'; op.a = op.slot != null ? {cible: op.slot} : {soi: 1}; op.hostile = false; });
forgeEffet('RegenerateAll', ['ValidCards'], function* (P, t, env) {
  regenere(P, objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards || 'Creature.YouCtrl', env.src, env.ctrl, env)));
}, (t, op) => { op.op = 'regenere'; op.hostile = false; });

/* Les durées qu'un effet de Forge sait tenir, dans le vocabulaire du
   moteur ; une autre rend la table injouable. */
const FORGE_DUREES = {'': 'tour', UntilEndOfTurn: 'tour', Permanent: null, UntilYourNextTurn: 'prochainTour', UntilHostLeavesPlay: 'hote', EndOfTurn: 'tour',
  /* Jusqu'à la fin de votre prochain tour (la pioche d'impulsion récente) ;
     jusqu'à la fin du combat, lu comme la fin du tour. */
  UntilTheEndOfYourNextTurn: 'finProchainTour', UntilEndOfCombat: 'tour', UntilEndOfCombatYourNextTurn: 'finProchainTour',
  /* Jusqu'à la fin du tour, ou plus tôt si l'hôte part : lu comme la fin du
     tour ; jusqu'à votre prochaine étape de fin : comme votre prochain tour. */
  UntilHostLeavesPlayOrEOT: 'tour', UntilYourNextEndStep: 'prochainTour', AsLongAsControl: 'hote', UntilLoseControlOfHost: 'hote',
  /* « For as long as this remains on the battlefield » (The Wondrous Wasp). */
  AsLongAsInPlay: 'hote'};

/* « Graveyard,Exile » : les zones que l'objet suivi ne doit pas quitter ; `null` si l'une est inconnue ou s'il n'y en a pas. */
function zonesDe(v) {
  const l = String(v || '').split(',').map(z => ZONES_FORGE[z.trim()]);
  return v && l.every(Boolean) ? l : null;
}

forgeEffet('Effect', ['StaticAbilities', 'Triggers', 'Duration', 'Name', 'Stackable', 'ForgetOnMoved', 'ExileOnMoved', 'ReplacementEffects'], function* (P, t, env) {
  const prep = env.op.effet, src = env.src;
  const memo = [], memoJ = [];
  if (t.RememberObjects) forgeDefinis(P, t.RememberObjects, env).forEach(x => { if (x.j != null) memoJ.push(x.j); else memo.push(x.id); });
  poseEffet(P, {nom: t.Name || (src ? src.def.nom : 'Effect'), ctrl: env.ctrl, cid: src ? src.cid : null,
    srcId: src ? src.id : null, hote: src ? src.id : null, fin: FORGE_DUREES[t.Duration || ''],
    statiques: prep.statiques, capacites: prep.capacites, memo, memoJ, remplacements: prep.remplacements,
    finSiQuitte: zonesDe(t.ExileOnMoved), oubliSiQuitte: zonesDe(t.ForgetOnMoved)});
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {
  prepare(t, op) {
    if (!(String(t.Duration || '') in FORGE_DUREES)) return false;
    const face = op.face, tmp = {capacites: []}, statiques = [];
    for (const n of String(t.StaticAbilities || '').split(',').map(x => x.trim()).filter(Boolean)) {
      const s = face.svars[n] && statiqueForge(face, forgeTable(face.svars[n]), op.jetons);
      if (!s) return false;
      statiques.push(s);
    }
    for (const n of String(t.Triggers || '').split(',').map(x => x.trim()).filter(Boolean)) {
      if (!face.svars[n] || !declencheurForge(tmp, face, forgeTable(face.svars[n]), op.jetons)) return false;
    }
    const remplacements = [];
    for (const n of String(t.ReplacementEffects || '').split(',').map(x => x.trim()).filter(Boolean)) {
      const r = face.svars[n] && forgeTable(face.svars[n]), forme = r && formeRemplacement(face, {...r, ActiveZones: undefined});
      if (!forme) return false;
      remplacements.push({forme, t: r, face});
    }
    if ((t.ExileOnMoved && !zonesDe(t.ExileOnMoved)) || (t.ForgetOnMoved && !zonesDe(t.ForgetOnMoved))) return false;
    op.effet = {statiques, capacites: tmp.capacites, remplacements};
    return true;
  }
});

forgeEffet('DelayedTrigger', ['Mode', 'Phase', 'ValidPlayer', 'Execute', 'ThisTurn', 'NextTurn', 'ValidCard', 'Origin', 'Destination'],
  function* (P, t, env) {
    const memo = [], memoJ = [];
    if (t.RememberObjects) forgeDefinis(P, t.RememberObjects, env).forEach(x => { if (x.j != null) memoJ.push(x.j); else memo.push(x.id); });
    const src = env.src;
    /* Les conditions de l'effet (`ConditionDefined$ Remembered`) valent pour sa pose, déjà faite : rejugées au départ, sans sa mémoire, elles le retiendraient toujours. */
    const pose = Object.fromEntries(Object.entries(t).filter(([k]) => !/^Condition[A-Z]/.test(k)));
    durees(P).retardes.push({t: pose, face: env.op.face, effet: env.op.effetRetarde, src: src ? src.id : null, lki: src && src.lki ? src : null,
      ctrl: env.ctrl, memo, memoJ, ceTour: t.ThisTurn === 'True', apresTour: t.NextTurn === 'True' ? P.tour : null,
      nom: src ? src.def.nom : '?', texte: texteForge(env.op.face, t),
      /* Ce que le déclencheur retardé lira du contexte de son créateur (`Spawner>…`, js/forge/lecture/forgeFiltresE.js). */
      spawner: {evt: env.ctx.evt, sacrifies: (env.ctx.sacrifies || []).slice(), memo: (env.ctx.memo || []).slice()}});
  }, (t, op) => { op.op = 'forge'; op.hostile = false; }, {
    prepare(t, op) {
      if (!FORGE_MODES[t.Mode] || !phaseConnue(t)) return false;
      op.effetRetarde = effetForge(op.face, forgeSousCapacite(op.face, t.Execute), op.jetons);
      return !!op.effetRetarde;
    }
  });

/* Animer : la couche propre à l'objet (js/jeu/jeuCaracteristiques.js
   `animation()`) — un terrain qui devient une créature 3/3 jusqu'à la fin
   du tour, un artefact qui devient une créature pour toujours. */
/* La fin d'une animation : jamais, au prochain tour de son auteur, avec son hôte, sinon au nettoyage. */
function finAnimation(t) {
  return {Permanent: 'jamais', UntilYourNextTurn: 'prochainTour', AsLongAsControl: 'hote', UntilHostLeavesPlay: 'hote', AsLongAsInPlay: 'hote'}[t.Duration] || 'tour';
}
function animeForge(P, objets, t, env) {
  const ty = typesForge(t.Types);
  const a = {types: ty.types, sousTypes: ty.sousTypes, mots: motsForge(t.Keywords), fin: finAnimation(t), par: env.ctrl, hote: env.src ? env.src.id : null,
    force: t.Power != null ? forgeNombre(P, t.Power, env) : null, endurance: t.Toughness != null ? forgeNombre(P, t.Toughness, env) : null,
    couleurs: t.Colors ? couleursMots(t.Colors) : null, ecrase: t.OverwriteColors === 'True', retireSousTypes: t.RemoveCreatureTypes === 'True',
    /* Ce que l'animation ôte, et ce qu'elle accorde : capacités, déclencheurs
       et statiques compilés à la construction (`op.accorde`). */
    /* « Gains all creature types » : un changelin, le temps de l'animation. */
    changelin: t.AddAllCreatureTypes === 'True',
    retireTypes: t.RemoveCardTypes === 'True', retireTerrains: t.RemoveLandTypes === 'True', perdTout: t.RemoveAllAbilities === 'True',
    retireMots: t.RemoveKeywords ? motsForge(t.RemoveKeywords) : 0, interdits: t.CantHaveKeyword ? motsForge(t.CantHaveKeyword) : 0,
    capacites: ((env.op && env.op.accorde) || {}).capacites || null, statiques: ((env.op && env.op.accorde) || {}).statiques || null};
  objets.filter(o => o && o.j == null && o.zone === 'champ' && !o.lki).forEach(o => {
    (o.anime = o.anime || []).push({...a});
    if (t.AtEOT) finEtapeForge([o], t.AtEOT, null, env.ctrl);
    P.ver++;
  });
}

/* Les capacités, déclencheurs et statiques qu'une animation accorde,
   compilés une fois ; une seule qu'on ne sait pas jouer refuse le tout.
   Les noms se séparent par « & » ou par une virgule (Terminal Velocity). */
function accordeAnimation(t, op) {
  const tmp = {capacites: [], statiques: [], params: {}, mots: 0}, noms = v => String(v || '').split(/[&,]/).map(x => x.trim()).filter(Boolean);
  for (const n of noms(t.Abilities)) { const a = forgeSousCapacite(op.face, n); if (!a || !capaciteForge(tmp, op.face, a, op.jetons)) return false; }
  for (const n of noms(t.Triggers)) { if (!op.face.svars[n] || !declencheurForge(tmp, op.face, forgeTable(op.face.svars[n]), op.jetons)) return false; }
  for (const n of noms(t.staticAbilities)) { const s = op.face.svars[n] && statiqueForge(op.face, forgeTable(op.face.svars[n]), op.jetons); if (!s) return false; tmp.statiques.push(s); }
  if (tmp.capacites.length || tmp.statiques.length) op.accorde = tmp;
  return true;
}

/* Ce qu'une animation sait tenir : une durée connue, des couleurs nommées. */
function animationTenable(t, op) {
  if (t.Duration && !/^(Permanent|UntilYourNextTurn|AsLongAsControl|UntilHostLeavesPlay|AsLongAsInPlay)$/.test(t.Duration)) return false;
  if ((t.Abilities || t.Triggers || t.staticAbilities) && !(op && accordeAnimation(t, op))) return false;
  if (t.AtEOT && !/^(Sacrifice|Exile|Hand|YourExile)$/.test(t.AtEOT)) return false;
  if (t.Colors && !couleursMots(t.Colors).length) return false;
  return true;
}

const PARAMS_ANIME = ['Power', 'Toughness', 'Types', 'Keywords', 'Colors', 'OverwriteColors', 'Duration', 'RemoveCreatureTypes', 'RemoveCardTypes',
  'RemoveLandTypes', 'RemoveAllAbilities', 'RemoveKeywords', 'CantHaveKeyword', 'Abilities', 'Triggers', 'staticAbilities', 'AtEOT', 'AddAllCreatureTypes'];

forgeEffet('Animate', PARAMS_ANIME, function* (P, t, env) { animeForge(P, objetsForge(P, t, env), t, env); },
  (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: animationTenable});
forgeEffet('AnimateAll', ['ValidCards', ...PARAMS_ANIME], function* (P, t, env) {
  animeForge(P, objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards || 'Permanent', env.src, env.ctrl, env)), t, env);
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: animationTenable});

/* Prévenir les N prochains dégâts : un bouclier jusqu'au nettoyage. */
forgeEffet('PreventDamage', ['Amount'], function* (P, t, env) {
  const n = t.Amount === 'All' ? Infinity : forgeNombre(P, t.Amount || 1, env);
  const l = env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env);
  l.forEach(x => { const p = x.j != null ? P.joueurs[x.j] : x; p.prevention = (p.prevention || 0) + n; });
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* Changer de face : se transformer, ou se retourner face visible. */
forgeEffet('SetState', ['Mode'], function* (P, t, env) {
  objetsForge(P, t, env).filter(o => o.zone === 'champ' && !o.lki).forEach(o => {
    if (t.Mode === 'Transform' || t.Mode === 'Flip') transforme(P, o); else retourneFace(P, o);
  });
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: t => /^(Transform|Flip|TurnFaceUp)$/.test(t.Mode)});
