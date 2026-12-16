/* =====================================================================
   js/forgeUniquesW.js — D'autres tournures rares, suite de js/forgeUniquesV.js

   Lot F284 : le contrôleur de la carte (Xantcha, Traumatic Prank) ; la
   source d'un remplacement jugée par un filtre (Shadowbane, Judgment of
   Alexander) ; la folie comme propriété (Anje Falkenrath) ; le conseil à
   l'IA de Forge sur un « unless » (`UnlessAI$`).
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
