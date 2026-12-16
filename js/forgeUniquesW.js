/* =====================================================================
   js/forgeUniquesW.js — D'autres tournures rares, suite de js/forgeUniquesV.js

   Lot F284 : le contrôleur de la carte (Xantcha, Traumatic Prank) ; la
   source d'un remplacement jugée par un filtre (Shadowbane, Judgment of
   Alexander) ; la folie comme propriété (Anje Falkenrath) ; le conseil à
   l'IA de Forge sur un « unless » (`UnlessAI$`).

   Lot F285 : ce que les cartes retenues ont de différent ou de plus grand
   (Scalpelexis, Atemsis) ; la copie d'un sort de permanent pressée et
   sacrifiée (Nalfeshnee, Mizzix, Spider-Verse) ; la nouvelle cible d'un
   sort détourné, restreinte (Reflecting Mirror, Silver Wyvern).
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
   décide seul (js/iaChoix.js `iaOui()`), le paramètre ne change rien au jeu. */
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
  if (tete !== 'Remembered' || !AGREGAT_RETENU.test(q)) return g(P, tete, q, env);
  const l = ((env.ctx || {}).memo || []).map(id => passeOuPresent(P, id)).filter(o => o && o.j == null);
  return agregeForge(P, l, q);
})(exprEtendue);
forgeSait('expr', 'Remembered$DifferentCardNames', 'Remembered$DifferentCardManaCost', 'Remembered$GreatestCardManaCost', 'Remembered$GreatestCardPower', 'Remembered$GreatestCardToughness');

/* —— La copie d'un sort de permanent, pressée ——————————————————————————— */

/* Nalfeshnee, Mizzix, Spider-Verse : « if it's a permanent spell, the copy
   gains haste [and is sacrificed at the beginning of the end step] ». Forge
   retient la copie (`RememberNewCard$`) pour l'animer ensuite ; chez nous la
   copie d'un sort de permanent n'est pas une carte sur la pile mais un jeton
   promis (js/forgeInstantsC.js `copieJeton`). On reconnaît donc l'animation
   qui suit et on la donne au jeton à son arrivée ; l'animation de Forge,
   faute de carte retenue, ne fait plus rien. Toute autre suite est refusée. */
function copieRetenue(t, face) {
  const a = t.SubAbility && forgeSousCapacite(face, t.SubAbility);
  if (!a || a.DB !== 'Animate' || a.Defined !== 'Remembered' || a.ConditionDefined !== 'Remembered' || a.ConditionPresent !== 'Permanent'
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
