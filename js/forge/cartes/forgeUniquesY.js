/* =====================================================================
   js/forge/cartes/forgeUniquesY.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesX.js

   Lot F291 : le sort qui vous vise, exilé de la pile (Shell of the Last
   Kappa) ; le propriétaire de l'attaquant (Nihiloor) ; le contrôleur de la
   cause d'une défausse (Psychic Purge) ; la vie d'un joueur au début du
   tour (Sengir, the Dark Baron) ; deux cibles de mêmes couleurs (Dead
   Ringers) ; la créature exilée en coût, jugée (Soul Exchange) ; la
   malédiction d'un autre nom (Curse of Misfortunes) ; le partenaire lié
   par l'âme (Flowering Lumberknot) ; la carte défaussée qui se déclenche
   elle-même (Metrognome, Psychic Purge).

   Lot F292 : une destruction sans régénération pour une partie seulement
   (Catastrophe) ; la loyauté de la cible du parent (Compel Brutality) ; la
   cible du parent qui attaque (Battlefield Improvisation) ; deux attaquants
   vers deux joueurs (Canal Courier) ; le permanent déphasé qui ne revient
   pas (Disciple of Caelus Nin) ; la créature sans nom (Pompous Gadabout) ;
   les terrains au cimetière du contrôleur visé (Roiling Terrain) ; les
   dégâts hors combat reçus ce tour (Grisly Sigil) ; la créature qui n'a
   jamais infligé de dégâts de combat (Ruric Thar).
   ===================================================================== */

/* —— Le sort qui vous vise ———————————————————————————————————————————————— */

/* Shell of the Last Kappa : « exile target instant or sorcery spell that
   targets you ». Le filtre du sort visé est déjà lu sur tout emplacement
   (`visant`, js/forge/regles/forgeEffetsI.js) ; seul l'emploi sur ChangeZone manquait. */
forgeSait('param', 'ChangeZone.TargetValidTargeting');

/* —— Des joueurs de l'évènement ——————————————————————————————————————————— */

/* Nihiloor : « that player loses 2 life » — le propriétaire de la créature
   qui attaque. Psychic Purge : le contrôleur du sort ou de la capacité qui
   a fait défausser, que js/forge/lecture/forgeChoixD.js note sur l'évènement. */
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
   mot-clé imprimé, lu comme les autres (js/forge/motsCles/forgeAvecMots.js). */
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

/* —— Sans régénération, pour une partie ————————————————————————————————— */

/* Catastrophe : « destroy all lands … creatures destroyed this way can't be
   regenerated » (`NoRegenValid$ Creature`) — un terrain animé ne se
   régénère pas, un terrain ordinaire le peut. */
FORGE_API.DestroyAll.gen = (g => function* (P, t, env) {
  if (!t.NoRegenValid) return yield* g(P, t, env);
  const avant = P.sansRegenSi;
  P.sansRegenSi = o => forgeValideObjet(P, o, t.NoRegenValid, env.src, env.ctrl, env);
  try { yield* g(P, t, env); } finally { P.sansRegenSi = avant; }
})(FORGE_API.DestroyAll.gen);
detruitObjet = (g => function (P, o, sansRegen) {
  return g(P, o, sansRegen || (!!P.sansRegenSi && !!o && P.sansRegenSi(o)));
})(detruitObjet);
forgeSait('param', 'DestroyAll.NoRegenValid');

/* —— La cible du parent ——————————————————————————————————————————————————— */

/* Compel Brutality : « deals damage equal to its loyalty » — les marqueurs
   de la cible du parent, comme ceux de la cible (js/forge/cartes/forgeUniquesX.js). */
exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'ParentTargeted' && /^CardCounters\.(\w+)$/.exec(q);
  if (!m) return g(P, tete, q, env);
  const o = cibleForge(P, env, true);
  if (!o || o.j != null) return 0;
  if (m[1] === 'ALL') return Object.values(o.marq || {}).reduce((s, n) => s + (+n || 0), 0);
  return (o.marq || {})[m[1] === 'LOYALTY' ? 'loyaute' : m[1].toLowerCase()] || 0;
})(exprEtendue);
forgeSait('expr', 'ParentTargeted$CardCounters');

/* Battlefield Improvisation : « if that creature is attacking, you may
   attach any number of Equipment » (`ParentTarget.attacking`). */
forgeDefinis = (g => function (P, val, env) {
  if (val !== 'ParentTarget.attacking') return g(P, val, env);
  return forgeDefinis(P, 'ParentTarget', env).filter(o => o && o.j == null && forgeValideObjet(P, o, 'Card.attacking', env.src, env.ctrl, env));
})(forgeDefinis);
forgeSait('defini', 'ParentTarget.attacking');

/* « Attach all Equipment » (Vulshok Battlemaster), « you may attach any
   number of Equipment » (Battlefield Improvisation, Heavenly Blademaster) :
   `Object$ Valid …` désigne un ensemble, dont on ne prenait que le premier.
   Chacun doit pouvoir tenir sur l'hôte : un équipement sur une créature,
   une aura sur ce qu'elle enchante. Un hôte joueur reste refusé. */
const attachable = (P, s, h) => s.id !== h.id && (s.def.aura ? correspondBase(P, h, s.def.aura, s, s.ctrl)
  : s.def.sousTypes.includes('equipment') && estCreature(h));
FORGE_API.Attach.gen = (g => function* (P, t, env) {
  const m = !t.Choices && /^Valid (.+)$/.exec(t.Object || '');
  if (!m) return yield* g(P, t, env);
  const h = (env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env))[0];
  if (!h || h.j != null || h.lki || h.zone !== 'champ') return;
  const cands = objetsZone(P, 'champ').filter(o => !o.lki && forgeValideObjet(P, o, m[1], env.src, env.ctrl, env) && attachable(P, o, h)).map(o => o.id);
  if (!cands.length) return;
  const pris = t.Optional === 'True' ? yield* choisitCartes(P, env.ctrl, cands, cands.length, msg('qv.attacher'), undefined, 0) : cands;
  pris.forEach(id => { obj(P, id).att = h.id; obj(P, id).attJoueur = null; });
  P.ver++;
})(FORGE_API.Attach.gen);

/* —— Deux attaquants vers deux joueurs ——————————————————————————————————— */

/* Canal Courier : « whenever ~ and another creature attack different
   players ». Le joueur défenseur d'une attaque contre un planeswalker ou
   une bataille est son contrôleur (`joueurAttaque()`, js/forge/motsCles/forgeMotsClesD.js). */
FORGE_MODES.Attacks = (juge => function (P, t, e, s, env) {
  if (!juge(P, t, e, s, env)) return false;
  if (t.AttackDifferentPlayers !== 'True') return true;
  const moi = joueurAttaque(P, e);
  return !!P.combat && [...P.combat.attaquants].some(([id, d]) => id !== e.id && joueurAttaque(P, {defenseur: d}) !== moi);
})(FORGE_MODES.Attacks);
forgeSait('param', 'Attacks.AttackDifferentPlayers');

/* —— Le déphasé qui ne revient pas ————————————————————————————————————————— */

/* Disciple of Caelus Nin : « permanents can't phase in » — une statique du
   champ, que le retour au dégagement consulte. Celle d'un effet (The
   Phasing of Zhalfir) marque déjà ses entrées (js/forge/cartes/forgeEnchantementsG.js). */
FORGE_STATIQUES.CantPhaseIn = () => {};
const estDephase = (P, o) => (P.horsPhase || []).some(x => x.id === o.id);
phasesEntrent = (g => function (P) {
  const interdits = statiquesEnJeu(P).filter(x => x.s.s === 'forge' && x.s.t.Mode === 'CantPhaseIn' && P.champ.includes(x.src.id));
  if (!interdits.length || !P.horsPhase) return g(P);
  const retenus = P.horsPhase.filter(x => { const o = obj(P, x.id);
    return o && interdits.some(({src, s}) => forgeValideObjet(P, o, s.t.ValidCard || 'Card', src, src.ctrl, {})); });
  P.horsPhase = P.horsPhase.filter(x => !retenus.includes(x));
  try { g(P); } finally { P.horsPhase = [...(P.horsPhase || []), ...retenus]; }
})(phasesEntrent);

/* —— Des propriétés d'objet ——————————————————————————————————————————————— */

/* Pompous Gadabout : une créature face cachée n'a pas de nom. Grisly
   Sigil : les dégâts hors combat reçus ce tour. Ruric Thar : la créature
   qui n'a encore infligé aucun dégât de combat — la marque tient à l'objet,
   qu'un changement de zone renouvelle. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if ((e.t === 'degatsObjet' || e.t === 'degatsJoueur') && e.n > 0) {
    if (e.combat) { const s = obj(P, e.source); if (s) s.degatsCombatInfliges = true; }
    else if (e.t === 'degatsObjet') (histoire(P).degatsHorsCombatRecus = histoire(P).degatsHorsCombatRecus || new Set()).add(e.id);
  }
})(noteHistorique);
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  switch (p) {
    case 'phasedOutPermanent': return !!P && estDephase(P, o);
    case 'noName': return !!o.faceCachee || !o.def.nom;
    case 'wasDealtNonCombatDamageThisTurn': return !!P && (histoire(P).degatsHorsCombatRecus || new Set()).has(o.id);
    case 'dealtCombatDamagetoAny': return !!o.degatsCombatInfliges;
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'phasedOutPermanent', 'noName', 'wasDealtNonCombatDamageThisTurn', 'dealtCombatDamagetoAny');

/* —— Les terrains au cimetière du contrôleur visé ——————————————————————— */

/* Roiling Terrain : « equal to the number of land cards in that player's
   graveyard », le terrain détruit compris. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'TargetedController' || q !== 'LandsInGraveyard') return g(P, tete, q, env);
  const j = forgeDefinis(P, 'TargetedController', env).map(x => x && x.j).find(x => x != null);
  return j == null ? 0 : P.joueurs[j].cimetiere.filter(id => obj(P, id) && obj(P, id).def.types.includes('land')).length;
})(exprEtendue);
forgeSait('expr', 'TargetedController$LandsInGraveyard');
