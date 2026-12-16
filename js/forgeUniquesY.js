/* =====================================================================
   js/forgeUniquesY.js — D'autres tournures rares, suite de js/forgeUniquesX.js

   Lot F291 : le sort qui vous vise, exilé de la pile (Shell of the Last
   Kappa) ; le propriétaire de l'attaquant (Nihiloor) ; le contrôleur de la
   cause d'une défausse (Psychic Purge) ; la vie d'un joueur au début du
   tour (Sengir, the Dark Baron) ; deux cibles de mêmes couleurs (Dead
   Ringers) ; la créature exilée en coût, jugée (Soul Exchange) ; la
   malédiction d'un autre nom (Curse of Misfortunes) ; le partenaire lié
   par l'âme (Flowering Lumberknot).
   ===================================================================== */

/* —— Le sort qui vous vise ———————————————————————————————————————————————— */

/* Shell of the Last Kappa : « exile target instant or sorcery spell that
   targets you ». Le filtre du sort visé est déjà lu sur tout emplacement
   (`visant`, js/forgeEffetsI.js) ; seul l'emploi sur ChangeZone manquait. */
forgeSait('param', 'ChangeZone.TargetValidTargeting');

/* —— Des joueurs de l'évènement ——————————————————————————————————————————— */

/* Nihiloor : « that player loses 2 life » — le propriétaire de la créature
   qui attaque. Psychic Purge : le contrôleur du sort ou de la capacité qui
   a fait défausser, que js/forgeChoixD.js note sur l'évènement. */
forgeDefinis = (g => function (P, val, env) {
  if (val === 'TriggeredAttackerOwner') {
    const o = objetEvt(P, env.ctx || {});
    return o && o.prop != null ? [{j: o.prop}] : [];
  }
  if (val === 'TriggeredCauseController') {
    const e = env.ctx && env.ctx.evt;
    return e && e.causeCtrl != null ? [{j: e.causeCtrl}] : [];
  }
  return g(P, val, env);
})(forgeDefinis);
forgeSait('defini', 'TriggeredAttackerOwner', 'TriggeredCauseController');

/* —— La vie au début du tour ——————————————————————————————————————————————— */

/* Sengir, the Dark Baron : « that player's life total as the turn began ».
   Le relevé se fait là où `tour()` note déjà le tour qui s'achève : rien ne
   se passe entre ce point et le début du tour suivant. */
noteSortsDuTour = (g => function (P) {
  P.vieDebutTour = P.joueurs.map(J => J.vie);
  return g(P);
})(noteSortsDuTour);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'TriggeredPlayer' || q !== 'LifeStartedThisTurnWith') return g(P, tete, q, env);
  const j = forgeDefinis(P, 'TriggeredPlayer', env).map(x => x && x.j).find(x => x != null);
  if (j == null) return 0;
  const v = (P.vieDebutTour || [])[j];
  return Math.max(0, v != null ? v : P.joueurs[j].vie);
})(exprEtendue);
forgeSait('expr', 'TriggeredPlayer$LifeStartedThisTurnWith');

/* —— Les cibles de mêmes couleurs ———————————————————————————————————————— */

/* Dead Ringers : « unless either one is a color the other isn't ». Les
   couleurs se lisent au moment où le sort se résout ; une cible partie
   n'empêche rien, la condition voisine compte déjà les présentes. */
conditionForge = (g => function (P, t, env) {
  if (!t.ConditionNoDifferentColors) return g(P, t, env);
  const l = forgeDefinis(P, t.ConditionNoDifferentColors, env).filter(o => o && o.j == null && o.zone === 'champ');
  const cle = o => [...car(P, o).couleurs].sort().join('');
  if (l.some(o => cle(o) !== cle(l[0]))) return false;
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Destroy.ConditionNoDifferentColors');

/* —— La carte exilée en coût, jugée ——————————————————————————————————————— */

/* Soul Exchange : « if the exiled creature was a Thrull » — combien des
   cartes exilées pour payer passent le filtre. */
exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'Exiled' && /^Valid (.+)$/.exec(q);
  if (!m) return g(P, tete, q, env);
  const cp = (env.ctx || {}).coutPaye || (env.src && env.src.lance && env.src.lance.coutPaye) || {};
  return objetsDeIds(P, cp.exiles || []).filter(o => forgeValideObjet(P, o, m[1], env.src, env.ctrl, env)).length;
})(exprEtendue);
forgeSait('expr', 'Exiled$Valid');

/* —— La malédiction d'un autre nom ——————————————————————————————————————— */

/* Curse of Misfortunes : une malédiction qui ne porte le nom d'aucune de
   celles attachées au joueur enchanté par la source, elle comprise. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'NameNotEnchantingEnchantedPlayer') return g(P, o, p, c, src, ctrl, env);
  const s = src && (obj(P, src.id) || src);
  if (!s || s.attJoueur == null) return true;
  return !objetsZone(P, 'champ').some(x => x.attJoueur === s.attJoueur && car(P, x).sousTypes.includes('curse') && x.def.nom === o.def.nom);
})(proprieteDesignee);
forgeSait('filtre', 'NameNotEnchantingEnchantedPlayer');

/* —— Le lien d'âme imprimé ——————————————————————————————————————————————— */

/* Flowering Lumberknot : « paired with a creature with soulbond » — le
   mot-clé imprimé, lu comme les autres (js/forgeAvecMots.js). */
MOTS_FILTRE.Soulbond = 'Soulbond';
forgeSait('filtre', 'withSoulbond');

/* —— La carte défaussée qui se déclenche elle-même ———————————————————————— */

/* Metrognome, Psychic Purge : « when a spell or ability an opponent
   controls causes you to discard ~ ». La carte n'est plus en main quand
   l'évènement se lit : elle écoute de là où elle arrive (le cimetière, ou
   l'exil pour la folie), et seule sa propre défausse la déclenche — d'où
   la carte nommée sur l'évènement, que `defausseCarte()` ne posait pas. */
defausseCarte = (g => function (P, id, j) {
  const n = g(P, id, j), e = P.evts[P.evts.length - 1];
  if (n != null && e && e.t === 'defausse' && e.id == null) e.id = n;
  return n;
})(defausseCarte);

declencheurForge = (g => function (def, face, t, jetons) {
  const soi = t.Mode === 'Discarded' && t.ValidCard === 'Card.Self' && !t.TriggerZones;
  return g(def, face, soi ? {...t, TriggerZones: 'Graveyard,Exile', DefausseSoi: 'True'} : t, jetons);
})(declencheurForge);

FORGE_MODES.Discarded = (juge => function (P, t, e, s, env) {
  if (t.DefausseSoi === 'True' && (e.id == null || e.id !== s.id)) return false;
  return juge(P, t, e, s, env);
})(FORGE_MODES.Discarded);
forgeSait('param', 'Discarded.DefausseSoi');
