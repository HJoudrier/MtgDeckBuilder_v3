/* =====================================================================
   js/forgeUniquesT.js — D'autres tournures rares, suite de js/forgeUniquesS.js

   Lot F270 : des propriétés de joueur que le moteur jugeait déjà, mais que
   la couverture ne connaissait que nommément (`lifeGE7`,
   `controlsCreature.White_GE1`) ; la force de la source d'un évènement, les
   marqueurs de la carte retenue, « if it isn't your main phase » ; le
   permanent que son propriétaire ne contrôle pas (Bronze Bombshell).
   ===================================================================== */

/* —— Ce qui se lisait déjà ———————————————————————————————————————————————— */

/* js/forgeDefiniC.js lit `life<cmp>N` et `controls<Type>.<filtre>_<cmp>N` par
   motif ; la couverture inscrit chaque forme écrite par un script. */
forgeSait('filtre', 'lifeGE7', 'controlsCreature.White_GE1');
forgeSait('defini', 'Player.controlsCreature.MultiColor');

/* —— Des expressions ———————————————————————————————————————————————————— */

/* `TriggeredSource$CardPower` (Cephalid Constable : la créature qui a infligé
   les blessures), `Remembered$CardCounters.RUST` (Corrosion, dans la boucle sur
   chaque artefact), `Count$InOwnMainPhase.<oui>.<non>` (Dose of Dawnglow). */
exprEtendue = (g => function (P, tete, q, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || {};
  let m;
  if (tete === 'TriggeredSource' && /^Card(Power|Toughness|ManaCost)$/.test(q)) {
    const o = evt.source != null ? obj(P, suit(P, evt.source)) || P.lkis.get(evt.source) : null;
    return caracForge(P, o, q);
  }
  if (tete === 'Remembered' && /^CardCounters\.\w+$/.test(q)) return caracEtendue(P, passeOuPresent(P, (ctx.memo || [])[0]), q, env);
  if (tete === 'Count' && (m = /^InOwnMainPhase\.(\d+)\.(\d+)$/.exec(q))) return P.actif === env.ctrl && /^principale/.test(P.etape || '') ? +m[1] : +m[2];
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'TriggeredSource$CardPower', 'Remembered$CardCounters', 'Count$InOwnMainPhase');

/* —— Le permanent que son propriétaire ne contrôle pas —————————————————— */

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  return p === 'OwnerDoesntControl' ? o.zone === 'champ' && o.prop !== o.ctrl : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'OwnerDoesntControl');
