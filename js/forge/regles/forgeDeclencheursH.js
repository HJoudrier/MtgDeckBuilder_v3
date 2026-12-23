/* =====================================================================
   js/forge/regles/forgeDeclencheursH.js — Les déclencheurs, VIII

   Lot F116.
   - **`GiveGift`** (Jolly Gerbils) : un cadeau promis et donné émet
     l'évènement `cadeau` ;
   - **`Discover`** (Curator of Sun's Creation) : découvrir émet `decouvre`
     avec la valeur, que `TriggerCount$Amount` relit ;
   - les joueurs que désigne un déclencheur : **`TriggeredCardOpponent`**
     (les adversaires de qui a lancé le sort, Heartwood Storyteller),
     **`TriggeredSourcesController`** (qui contrôle les sources du lot,
     Nelly Borca), **`NonTriggeredCardOwner`** (tous sauf le propriétaire,
     Oft-Nabbed Goat) ;
   - **`DungeonsCompleted$Valid`** (Acererak) : les donjons du moteur sont
     un seul donjon générique ; « avoir fini Tomb of Annihilation » se lit
     donc comme « avoir fini un donjon » ;
   - **`Count$FinishedEndOfTurnsThisTurn`** (Y'shtola Rhul) : les étapes de
     fin déjà passées dans la file du tour.
   ===================================================================== */

donneCadeau = (g => function* (P, d, id, ctx) {
  yield* g(P, d, id, ctx);
  if (ctx.promis != null) emet(P, {t: 'cadeau', joueur: ctx.ctrl, promis: ctx.promis});
})(donneCadeau);
forgeMode('GiveGift', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'cadeau' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));

FORGE_API.Discover.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  emet(P, {t: 'decouvre', joueur: env.ctrl, n: forgeNombre(P, t.Num || 0, env)});
})(FORGE_API.Discover.gen);
forgeMode('Discover', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'decouvre' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));

definisEtendus = (g => function (P, v, env) {
  const e = (env.ctx && env.ctx.evt) || {};
  switch (v) {
    case 'TriggeredCardOpponent': return e.joueur != null ? adversaires(P, e.joueur).map(j => ({j})) : [];
    case 'TriggeredSourcesController': {
      const l = lotDe(env);
      return l ? [...new Set(l.sources.map(id => passeOuPresent(P, id)).filter(o => o && o.j == null).map(o => o.ctrl))].map(j => ({j})) : [];
    }
    case 'NonTriggeredCardOwner': {
      const c = objetEvt(P, env.ctx);
      return c ? vivants(P).filter(J => J.i !== c.prop).map(J => ({j: J.i})) : [];
    }
  }
  return g(P, v, env);
})(definisEtendus);
forgeSait('defini', 'TriggeredCardOpponent', 'TriggeredSourcesController', 'NonTriggeredCardOwner');

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'DungeonsCompleted' && /^Valid /.test(q)) return Math.min(1, P.joueurs[env.ctrl].donjonsFinis || 0);
  if (tete === 'Count' && q === 'FinishedEndOfTurnsThisTurn') return (P.fileEtapes || []).slice(0, P.iEtape).filter(x => x === 'fin').length;
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'DungeonsCompleted$Valid', 'Count$FinishedEndOfTurnsThisTurn');

/* Une étape de fin de plus, sans second nettoyage : `ExtraPhase$ End of Turn`, après l'étape de fin en cours. */
PHASES_FORGE['End of Turn'] = ['fin'];
ETAPES_FORGE['End of Turn'] = 'fin';

/* —— Un chapitre qui se résout ———————————————————————————————————————— */

/* Narci, Tom Bombadil : le dernier chapitre d'une saga se résout. La capacité sur la pile porte l'évènement `chapitre` ; une fois résolue, on le dit, avec la définition de la saga (sa valeur de mana). */
resoudre = (g => function* (P, item) {
  const n = item && item.capacite && item.evt && item.evt.t === 'chapitre' ? item.evt.n : 0;
  yield* g(P, item);
  const s = n ? obj(P, item.source) || P.lkis.get(item.source) : null;
  if (s && s.def.chapitres && n === s.def.chapitres.length) emet(P, {t: 'chapitreResolu', id: item.source, ctrl: s.ctrl, def: s.def});
})(resoudre);
forgeMode('AbilityResolves', ['ValidSource', 'ValidSpellAbility'], (P, t, e, s, env) => e.t === 'chapitreResolu' &&
  /LastChapter/.test(t.ValidSpellAbility || '') && valideOuRien(P, obj(P, e.id) || P.lkis.get(e.id), t.ValidSource, s, env));
