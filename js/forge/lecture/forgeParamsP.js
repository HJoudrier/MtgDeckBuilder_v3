/* =====================================================================
   js/forge/lecture/forgeParamsP.js — Lot F187 : auras, dessus et dessous, joueurs désignés

   - `EnchantedBy Aura.Other` : une autre aura est attachée à la créature
     (Face of Divinity).
   - `SharesColorWith TopOfLibrary` : partage une couleur avec le dessus de
     la bibliothèque de qui contrôle la source (Crown of Convergence).
   - `enlistedThisCombat` : a enrôlé une créature ce tour (Aradesh).
   - `BottomLibrary_Creature` : la carte du dessous, si c'est une créature
     (Bank Job).
   - `NonChosenPlayer`, `DelayTriggerRememberedController` : les joueurs
     autres que celui choisi (Bitter Feud, Sower of Discord), et le
     contrôleur de ce qu'a retenu un déclencheur retardé (Basalt Golem).
   - `Count$Emerged.a.b` : lancé par émergence (Adipose Offspring).
   - `AllTargeted$Valid …` : combien de cibles répondent au filtre.
   - `TriggeredDefendingPlayer$ValidExile …` : l'exil compté du point de
     vue du joueur attaqué (Ravenloft Adventurer).
   - `Dig | FromBottom$ True | ChangeNum$ All` : tout le dessous, pris par
     le dessous (Cellar Door, The Temporal Anchor).
   - `ChooseCard | RevealTitle$` : le titre d'une révélation, sans effet.
   - `Player.TriggeredDefendingPlayer` : le joueur que la source attaque
     (Electryte, blessé par elle).
   ===================================================================== */

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if ((m = /^EnchantedBy (.+)$/.exec(p))) {
    if (!P) return false;
    return objetsZone(P, 'champ').some(x => x.att === o.id && estType(x, 'enchantment') && forgeValideObjet(P, x, m[1], src, ctrl, env));
  }
  if (p === 'SharesColorWith TopOfLibrary') {
    const j = ctrl != null ? ctrl : src && src.ctrl;
    const B = P && j != null ? P.joueurs[j].bibliotheque : [];
    const h = B.length ? obj(P, B[B.length - 1]) : null;
    return !!h && (h.def.couleurs || []).some(k => ((c && c.couleurs) || o.def.couleurs || []).includes(k));
  }
  if (p === 'enlistedThisCombat') return !!P && o.enrole === P.tour;
  if (p === 'BottomLibrary_Creature') return !!P && o.zone === 'bibliotheque' && P.joueurs[o.prop].bibliotheque[0] === o.id && (o.def.types || []).includes('creature');
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

definisEtendus = (g => function (P, v, env) {
  if (v === 'NonChosenPlayer') {
    const choisi = env.src ? choixDe(P, env.src).joueur : null;
    return vivants(P).map(J => J.i).filter(j => j !== choisi).map(j => ({j}));
  }
  if (v === 'DelayTriggerRememberedController') {
    const ctrls = ((env.ctx || {}).memo || []).map(id => passeOuPresent(P, id)).filter(Boolean).map(o => o.ctrl);
    return [...new Set(ctrls)].map(j => ({j}));
  }
  return g(P, v, env);
})(definisEtendus);

/* Un joueur, pas un objet : `NonChosenPlayer` se lit en tête d'un filtre de joueurs (`Choices$ NonChosenPlayer`). */
FORGE_TETES_JOUEUR.add('NonChosenPlayer');
forgeValideJoueur = (g => function (P, j, valid, ctrl, env) {
  if (valid === 'NonChosenPlayer') return !P.joueurs[j].elimine && !!env && !!env.src && choixDe(P, env.src).joueur !== j;
  if (valid === 'Player.TriggeredDefendingPlayer') {
    const s = env && env.src, d = s && P.combat && P.combat.attaquants.get(s.id);
    return !P.joueurs[j].elimine && !!d && defenseurDe(P, d) === j;
  }
  return g(P, j, valid, ctrl, env);
})(forgeValideJoueur);

exprEtendue = (g => function (P, tete, q, env) {
  let k;
  if (tete === 'Count' && /^Emerged\./.test(q)) return siSinon(P, q, !!env.src && /^emerge/.test(env.src.varianteLance || ''), env);
  if (tete === 'AllTargeted' && (k = /^Valid (.+)$/.exec(q)))
    return ciblesForge(P, env, false).filter(x => x && x.j == null && forgeValideObjet(P, x, k[1], env.src, env.ctrl, env)).length;
  if (tete === 'TriggeredDefendingPlayer' && /^Valid(Exile|Graveyard|Hand|Library)? /.test(q)) {
    const d = forgeDefinis(P, 'TriggeredDefendingPlayer', env).find(x => x && x.j != null);
    return d ? forgeExpression(P, 'Count$' + q, {...env, ctrl: d.j}, 1) : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

/* Par le dessous : les cartes du fond passent au-dessus le temps de la fouille. Tout est pris, rien ne revient. */
FORGE_API.Dig.gen = (g => function* (P, t, env) {
  if (t.FromBottom !== 'True') return yield* g(P, t, env);
  const qui = t.DefinedPlayer ? [...new Set(forgeDefinis(P, t.DefinedPlayer, env).map(x => joueurDe(x)).filter(j => j != null))] : joueursForge(P, t, env);
  const n = forgeNombre(P, t.DigNum || 1, env);
  for (const j of qui) {
    const B = P.joueurs[j].bibliotheque, fond = B.splice(0, Math.min(n, B.length));
    B.push(...fond.reverse());
  }
  yield* g(P, t, env);
})(FORGE_API.Dig.gen);
FORGE_API.Dig.prepare = (p => function (t, op) {
  if (t.FromBottom === 'True' && t.ChangeNum !== 'All') return false;
  return p ? p.call(this, t, op) : true;
})(FORGE_API.Dig.prepare);

forgeSait('filtre', 'NonChosenPlayer', 'TriggeredDefendingPlayer', 'EnchantedBy Aura.Other', 'SharesColorWith TopOfLibrary', 'enlistedThisCombat', 'BottomLibrary_Creature');
forgeSait('defini', 'NonChosenPlayer', 'DelayTriggerRememberedController');
forgeSait('expr', 'Count$Emerged', 'AllTargeted$Valid', 'TriggeredDefendingPlayer$ValidExile');
forgeSait('param', 'Dig.FromBottom', 'ChooseCard.RevealTitle');
