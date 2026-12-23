/* =====================================================================
   js/forge/cartes/forgeUniquesW.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesV.js

   Lot F284 : le contrôleur de la carte (Xantcha, Traumatic Prank) ; la
   source d'un remplacement jugée par un filtre (Shadowbane, Judgment of
   Alexander) ; la folie comme propriété (Anje Falkenrath) ; le conseil à
   l'IA de Forge sur un « unless » (`UnlessAI$`).

   Lot F285 : ce que les cartes retenues ont de différent ou de plus grand
   (Scalpelexis, Atemsis) ; la copie d'un sort de permanent pressée et
   sacrifiée (Nalfeshnee, Mizzix, Spider-Verse) ; la nouvelle cible d'un
   sort détourné, restreinte (Reflecting Mirror, Silver Wyvern).

   Lot F286 : chroma des cartes retenues (Phosphorescent Feast) ; partager
   un type parmi ceux qu'on nomme (Legerdemain) ; « another target »
   appliqué (`TargetUnique$`) ; la taxe d'un nombre choisi (War Tax) ; le
   flash d'un type de sort (Blur of Heroism) ; le sort qui vise ce qu'on dit,
   détourné (Muck Drubb, Rebound).

   Lot F287 (début) : contrecarré dessus ou dessous (Hinder) ; les couleurs
   de la créature sacrifiée (Bound) ; les sorts lancés depuis votre dernier
   tour (Concert Kaboomist). La suite du lot : js/forge/cartes/forgeUniquesX.js.
   ===================================================================== */

/* —— Le contrôleur de la carte ———————————————————————————————————————————— */

/* Xantcha : « Xantcha's controller loses 2 life » quand un autre joueur
   active la capacité ; Traumatic Prank : la capacité perpétuelle frappe qui
   contrôle la créature. `CardController` est le contrôleur de l'hôte, pas
   celui de la capacité. */
forgeDefinis = (g => function (P, val, env) {
  if (val !== 'CardController') return g(P, val, env);
  const s = env.src && (obj(P, env.src.id) || env.src);
  return s && s.ctrl != null ? [{j: s.ctrl}] : [];
})(forgeDefinis);
forgeSait('defini', 'CardController');

/* —— La source d'un remplacement, jugée ——————————————————————————————————— */

/* Shadowbane : « if that source is black, you gain that much life »
   (`ReplacedSource$Valid Card.BlackSource`) : 1 si la source du dommage
   remplacé passe le filtre. */
exprEtendue = (g => function (P, tete, q, env) {
  const k = tete === 'ReplacedSource' && /^Valid ([^$]+)$/.exec(q);
  if (!k) return g(P, tete, q, env);
  return forgeDefinis(P, 'ReplacedSource', env).filter(o => o && o.j == null && forgeValideObjet(P, o, k[1], env.src, env.ctrl, env)).length;
})(exprEtendue);
forgeSait('expr', 'ReplacedSource$Valid');

/* —— La folie, les conseils à l'IA ———————————————————————————————————————— */

/* Anje Falkenrath : « whenever you discard a card, if it has madness ». */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  return p === 'withMadness' ? !!(o.def && o.def.folie) : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'withMadness');

/* `UnlessAI$ Never` dit à l'IA de Forge de ne pas payer : notre automate en
   décide seul (js/bots/iaChoix.js `iaOui()`), le paramètre ne change rien au jeu. */
FORGE_COMMUNS.add('UnlessAI');
forgeSait('param', 'UnlessAI');

/* —— Ce que les cartes retenues ont de différent ————————————————————————— */

/* Scalpelexis : « if two or more of those cards have the same name, repeat
   this process » (`Remembered$DifferentCardNames` contre le nombre
   retenu) ; Atemsis : « cards with at least six different mana values »
   (`Remembered$DifferentCardManaCost`). Le même agrégat que les comptes de
   `Count$Valid …$…`. */
const AGREGAT_RETENU = /^(Different|Greatest|Least)Card\w+$/;
exprEtendue = (g => function (P, tete, q, env) {
  const c = tete === 'Remembered' && /^ChromaSource\.(\w+)$/.exec(q);
  if (tete !== 'Remembered' || !(AGREGAT_RETENU.test(q) || (c && LETTRE_COULEUR[c[1]]))) return g(P, tete, q, env);
  const l = ((env.ctx || {}).memo || []).map(id => passeOuPresent(P, id)).filter(o => o && o.j == null);
  /* Chroma (Phosphorescent Feast, Sanity Grinding) : les symboles de la couleur dans les coûts des cartes révélées. */
  return c ? l.reduce((s, o) => s + chromaDe(o, LETTRE_COULEUR[c[1]]), 0) : agregeForge(P, l, q);
})(exprEtendue);
forgeSait('expr', 'Remembered$DifferentCardNames', 'Remembered$DifferentCardManaCost', 'Remembered$GreatestCardManaCost', 'Remembered$GreatestCardPower', 'Remembered$GreatestCardToughness', 'Remembered$ChromaSource');

/* —— La copie d'un sort de permanent, pressée ——————————————————————————— */

/* Nalfeshnee, Mizzix, Spider-Verse : « if it's a permanent spell, the copy
   gains haste [and is sacrificed at the beginning of the end step] ». Forge
   retient la copie (`RememberNewCard$`) pour l'animer ensuite ; chez nous la
   copie d'un sort de permanent n'est pas une carte sur la pile mais un jeton
   promis (js/forge/cartes/forgeInstantsC.js `copieJeton`). On reconnaît donc l'animation
   qui suit et on la donne au jeton à son arrivée ; l'animation de Forge,
   faute de carte retenue, ne fait plus rien. Toute autre suite est refusée. */
function copieRetenue(t, face) {
  const a = t.SubAbility && forgeSousCapacite(face, t.SubAbility);
  if (!a || a.DB !== 'Animate' || a.Defined !== 'Remembered' || !(a.ConditionDefined ? a.ConditionDefined === 'Remembered' && a.ConditionPresent === 'Permanent' : /^Creature\b/.test(t.ValidTgts || ''))
    || a.Keywords !== 'Haste' || a.Duration !== 'Permanent') return null;
  let sac = false;
  if (a.Triggers) {
    const d = face.svars[a.Triggers] && forgeTable(face.svars[a.Triggers]), e = d && d.Execute && face.svars[d.Execute] && forgeTable(face.svars[d.Execute]);
    if (!d || d.Mode !== 'Phase' || d.Phase !== 'End of Turn' || d.ValidPlayer || !e || e.DB !== 'Sacrifice' || e.Defined || e.SubAbility) return null;
    sac = true;
  }
  const fin = a.SubAbility && forgeSousCapacite(face, a.SubAbility);
  if (a.SubAbility && !(fin && fin.DB === 'Cleanup' && fin.ClearRemembered === 'True' && !fin.SubAbility)) return null;
  return {sac};
}
FORGE_API.CopySpellAbility.prepare = (p => function (t, op) {
  if (t.RememberNewCard !== 'True') return p ? p.call(this, t, op) : true;
  const r = copieRetenue(t, op.face);
  if (!r) return false;
  op.retenue = r;
  return p ? p.call(this, {...t, RememberNewCard: undefined}, op) : true;
})(FORGE_API.CopySpellAbility.prepare);
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  if (!env.op.retenue) return yield* g(P, t, env);
  const avant = P.copieRetenue;
  P.copieRetenue = env.op.retenue;
  try { yield* g(P, t, env); } finally { P.copieRetenue = avant; }
})(FORGE_API.CopySpellAbility.gen);
copieSort = (g => function* (P, j, o, it, nouvelles) {
  const n = P.pile.length;
  yield* g(P, j, o, it, nouvelles);
  if (!P.copieRetenue) return;
  P.pile.slice(n).forEach(x => (x.effets || []).forEach(ef => ef.ops.forEach(op => { if (op.op === 'copieJeton') op.retenue = P.copieRetenue; })));
})(copieSort);
OPS.copieJeton = (g => function* (P, op, ctx) {
  const n = P.champ.length;
  yield* g(P, op, ctx);
  if (!op.retenue || P.champ.length <= n) return;
  const o = obj(P, P.champ[P.champ.length - 1]);
  o.anime = [...(o.anime || []), {fin: 'jamais', mots: MOT.CELERITE}];
  if (op.retenue.sac) o.finEtape = 'sacrifice';
  P.ver++;
})(OPS.copieJeton);
forgeSait('param', 'CopySpellAbility.RememberNewCard');

/* —— La nouvelle cible, restreinte ————————————————————————————————————— */

/* Reflecting Mirror : « the new target must be a player » ; Silver Wyvern :
   « the new target must be a creature » (`TargetRestriction$`). Les
   candidats restent ceux que le sort détourné peut viser, puis passent le
   filtre ; si aucun ne le passe, la cible ne change pas. */
FORGE_API.ChangeTargets.gen = (g => function* (P, t, env) {
  if (!t.TargetRestriction) return yield* g(P, t, env);
  const avant = P.restrictionCible;
  P.restrictionCible = {valid: t.TargetRestriction, env};
  try { yield* g(P, t, env); } finally { P.restrictionCible = avant; }
})(FORGE_API.ChangeTargets.gen);
ciblesLegales = (g => function (P, ...r) {
  const l = g(P, ...r), x = P && P.restrictionCible;
  if (!x) return l;
  return l.filter(c => c && typeof c === 'object' ? c.j != null && forgeValideJoueur(P, c.j, x.valid, x.env.ctrl, x.env)
    : forgeValideObjet(P, obj(P, c), x.valid, x.env.src, x.env.ctrl, x.env));
})(ciblesLegales);
forgeSait('param', 'ChangeTargets.TargetRestriction');

/* —— Partager un type, parmi ceux que l'on nomme ———————————————————————— */

/* Legerdemain, Gauntlets of Chaos : « another target permanent that shares
   one of those types » — l'artefact, la créature ou le terrain, pas
   n'importe quel type de carte (`TargetsWithSharedTypes$`). Le filtre de
   js/forge/cartes/forgeUniquesR.js garde un type commun ; celui-ci exige qu'il soit de la
   liste. */
emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  return t.TargetsWithSharedTypes && r ? {...r, typesNommes: String(t.TargetsWithSharedTypes).split(',').map(x => x.trim().toLowerCase())} : r;
})(emplacementForge);
candidatsDuControleur = (g => function (P, sl, cands, src, j, extra, choix) {
  const l = g(P, sl, cands, src, j, extra, choix);
  if (!sl.typesNommes || sl.typePartage !== 'ParentTarget') return l;
  const refs = (choix[choix.length - 1] || []).filter(c => typeof c === 'number').map(id => obj(P, id)).filter(o => o && o.j == null);
  const types = new Set(refs.flatMap(o => typesCarteDe(P, o)).filter(k => sl.typesNommes.includes(k)));
  return l.filter(c => typeof c === 'number' && typesCarteDe(P, obj(P, c)).some(k => types.has(k)));
})(candidatsDuControleur);
forgeSait('param', 'ExchangeControl.TargetsWithSharedTypes');

/* —— Une autre cible ——————————————————————————————————————————————————— */

/* « Another target permanent » (`TargetUnique$ True`, Legerdemain, Fling
   the Gauntlet…) : ce qu'un emplacement précédent de la même capacité a déjà
   visé n'est plus candidat. Le paramètre passait pour commun sans rien
   faire ; échanger un permanent avec lui-même ne fait rien. */
emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  return t.TargetUnique === 'True' && r ? {...r, unique: true} : r;
})(emplacementForge);
candidatsDuControleur = (g => function (P, sl, cands, src, j, extra, choix) {
  const l = g(P, sl, cands, src, j, extra, choix);
  if (!sl.unique) return l;
  const pris = [].concat(...(choix || []));
  return l.filter(c => !pris.some(x => memeCible(x, c)));
})(candidatsDuControleur);

/* —— La taxe d'un nombre choisi —————————————————————————————————————————— */

/* War Tax, War Cadence : « pays {X} for each attacking [blocking] creature »,
   X payé à l'activation et retenu par l'effet (`SetChosenNumber$ X`), la
   taxe lisant `XChosen` (`Count$ChosenNumber`). Une taxe en mana comme une
   autre, dont le montant se lit à l'attaque ; le moteur la calcule déjà par
   `forgeNombre()`. */
statiqueTenable = (g => function (t) {
  return /^Cant(Attack|Block)Unless$/.test(t.Mode) && t.Cost === 'XChosen' ? g({...t, Cost: 'X'}) : g(t);
})(statiqueTenable);
forgeSait('cout', 'XChosen');

/* —— Le sort d'un type, avec flash ——————————————————————————————————————— */

/* Blur of Heroism : « you may cast Hero spells as though they had flash »
   (`ValidSA$ Spell.Hero`), que js/forge/regles/forgeCoutsC.js `flashAccorde()` juge sur
   le type du sort. Un mot-clé à la place du type (`Spell.Teamwork`) est une
   façon de lancer, que le moteur ne relie pas au flash : refusé. */
flashLisible = (g => function (v) {
  const m = /^Spell\.([A-Z][a-z]+)$/.exec(v || '');
  return g(v) || (!!m && !FORGE_SAIT.kw.has(m[1]) && !/^XCost/.test(m[1]));
})(flashLisible);

/* Muck Drubb, Rebound : « target spell that targets only a single creature
   [a player] » — le filtre du sort visé, que js/forge/regles/forgeEffetsI.js applique à
   tout emplacement qui le porte (`visant`). */
forgeSait('param', 'ChangeTargets.TargetValidTargeting');

/* —— Contrecarré, dessus ou dessous ——————————————————————————————————————— */

/* Hinder : « put that card on the top or bottom of its owner's library »
   (`DestinationChoice$ BottomOfLibrary,TopOfLibrary`). Celui qui contrecarre
   choisit ; le contre range la carte dessus, puis on la glisse dessous. */
FORGE_API.Counter.gen = (g => function* (P, t, env) {
  if (t.DestinationChoice !== 'BottomOfLibrary,TopOfLibrary' && t.DestinationChoice !== 'TopOfLibrary,BottomOfLibrary') return yield* g(P, t, env);
  const vises = objetsForge(P, t, env, 'Targeted').filter(o => o.zone === 'pile' && !incontrecarrable(P, o)).map(o => [o.cid, o.prop]);
  const dessous = vises.length && (yield* choisitUn(P, env.ctrl, [msg('qv.mettreDessus'), msg('qv.mettreDessous')], msg('q.dessousPlutot'), 1, env.src && env.src.id)) === 1;
  yield* g(P, {...t, Destination: 'Library', DestinationChoice: undefined}, env);
  if (!dessous) return;
  for (const [cid, prop] of vises) {
    const B = P.joueurs[prop].bibliotheque, k = B.length - 1;
    if (k >= 0 && obj(P, B[k]).cid === cid) { B.unshift(B.pop()); P.ver++; }
  }
})(FORGE_API.Counter.gen);
forgeSait('param', 'Counter.DestinationChoice');

/* Bound : « X is the number of colors that creature was » — la créature
   sacrifiée, retenue telle qu'elle était (js/forge/lecture/forgeExprB.js). */
forgeSait('expr', 'RememberedLKI$CardNumColors');

/* —— Les sorts lancés depuis votre dernier tour —————————————————————————— */

/* Concert Kaboomist : « the number of noncreature spells you've cast since
   the beginning of your last turn » (`Count$CastSinceBeginningOfYourLastTurn_<filtre>`).
   Les sorts du tour se vident à chaque tour (`sortsTour`) ; l'histoire du
   tour, gardée jusqu'au suivant de chaque joueur (js/forge/lecture/forgeParamsZ.js), les
   retient donc aussi. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'lance' && e.def) (histoire(P).lances = histoire(P).lances || []).push({def: e.def, j: e.joueur, id: e.id, depuis: e.depuis});
})(noteHistorique);
exprEtendue = (g => function (P, tete, q, env) {
  const k = tete === 'Count' && /^CastSinceBeginningOfYourLastTurn_(.+)$/.exec(q);
  if (!k) return g(P, tete, q, env);
  return toursDepuis(P, env.ctrl).reduce((s, h) => s + (h.lances || []).filter(x => forgeValideDef(x.def, k[1], env.ctrl, x.j, null)).length, 0);
})(exprEtendue);
forgeSait('expr', 'Count$CastSinceBeginningOfYourLastTurn');
