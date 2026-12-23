/* =====================================================================
   js/forge/lecture/forgeCiblesContexte.js — Choisir une cible en sachant pourquoi

   Lot F343. Un filtre de cible peut dépendre d'un compte (« creature with
   power less than or equal to the number of creatures you control »,
   Beguiler of Wills : `powerLEX`) ou de ce qui a déclenché la capacité
   (« target creature that player controls », Blind Zealot : `ControlledBy
   TriggeredTarget`). Les candidats se jugeaient sans rien savoir de l'un ni
   de l'autre : le seuil valait zéro, le joueur personne, et cent vingt
   cartes dites complètes ne trouvaient jamais de cible.
   L'emplacement garde donc les variables de son script, et la partie, le
   temps d'un choix, ce qui a déclenché la capacité (`P.ctxCibles`). Le même
   contexte sert à revérifier les cibles à la résolution.
   ===================================================================== */

const FILTRE_LIE = /DamageThis\w+By(?:Source| Self)|EnchantedBy|(?:ControlledBy|OwnedBy|OpponentOf|ProtectedBy|attacking|[sS]haresNameWith|SharesCMCWith) \S|Triggered|Remembered|Spawner>/;

/* Ce filtre a-t-il besoin du contexte ? X payé se lit déjà sur le sort (`xAnnonce`). */
function filtreLie(valid, face) {
  if (FILTRE_LIE.test(valid)) return true;
  if (/(?:LE|GE|EQ|LT|GT|NE)Count\$/.test(valid)) return true;
  return [...valid.matchAll(/(?:power|toughness|cmc)(?:LE|GE|EQ|LT|GT|NE)([A-Za-z]\w*)/g)].some(m => { const v = ((face || {}).svars || {})[m[1]]; return v != null && !/xPaid/.test(v); });
}
emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  return r && r.desc && r.desc.forge && filtreLie(r.desc.forge, face) ? {...r, faceFiltre: face} : r;
})(emplacementForge);

/* Le contexte d'un déclencheur ou d'un élément de pile. */
const contexteCible = t => ({evt: t.evt || {}, memo: t.memo || [], memoJ: t.memoJ || [], nombre: t.nombre || 0, spawner: t.spawner || null, x: t.x || 0});
function* avecContexteCible(P, ctx, suite) {
  const avant = P.ctxCibles;
  P.ctxCibles = ctx;
  try { return yield* suite; } finally { P.ctxCibles = avant; }
}
prepareDeclencheur = (g => function* (P, t) { return yield* avecContexteCible(P, contexteCible(t), g(P, t)); })(prepareDeclencheur);
resoudre = (g => function* (P, item) { return yield* avecContexteCible(P, contexteCible(item), g(P, item)); })(resoudre);
/* Un sort lancé pendant une résolution ne sait rien de ce qui s'y passe. */
prepareEffets = (g => function* (P, j, src, effet, couleurs, extra) {
  const suite = g(P, j, src, effet, couleurs, extra);
  return yield* extra && extra.declencheur ? suite : avecContexteCible(P, null, suite);
})(prepareEffets);

/* Juger avec les variables du script : `correspondObjet()` et `joueurCorrespond()` (js/jeu/jeuCibles.js) lisent `P.envCibles`. */
function jugeEnContexte(P, slot, src, ctrl, juge) {
  if (!slot.faceFiltre) return juge();
  const avant = P.envCibles;
  P.envCibles = {face: slot.faceFiltre, ctx: {cibles: [], memo: [], memoJ: [], evt: {}, x: (src && src.xAnnonce) || 0, ...(P.ctxCibles || {})}, src, ctrl, op: {}};
  try { return juge(); } finally { P.envCibles = avant; }
}
ciblesLegales = (g => function (P, slot, src, ctrl, ...r) { return jugeEnContexte(P, slot, src, ctrl, () => g(P, slot, src, ctrl, ...r)); })(ciblesLegales);
cibleEncoreLegale = (g => function (P, cand, slot, src, ctrl, ...r) { return jugeEnContexte(P, slot, src, ctrl, () => g(P, cand, slot, src, ctrl, ...r)); })(cibleEncoreLegale);

/* —— Le joueur attaqué ——————————————————————————————————————————————————— */

/* « Attacks a player who has more life than you » (Namor), « who controls eight or more lands » (`controlsLand_GE8`). */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'hasMoreLifeThanYou') return ctrl != null && P.joueurs[j].vie > P.joueurs[ctrl].vie;
  const m = /^controls(\w+)_(GE|LE|EQ|GT|LT)(\d+)$/.exec(p);
  if (m) return compareForge(champDe(P, j).filter(o => forgeValideObjet(P, o, m[1], env && env.src, ctrl, env)).length, m[2], +m[3]);
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
forgeSait('filtre', 'hasMoreLifeThanYou', 'controlsLand_GE8');

/* « A battle you protect » (Kazuul, Tyrant of the Cliffs). */
proprieteDesignee = (g => function (P, o, p, ...r) {
  return p === 'ProtectedBy You' ? !!P && estType(o, 'battle') && o.zone === 'champ' && protecteurDeBataille(P, o) === r[2] : g(P, o, p, ...r);
})(proprieteDesignee);
forgeSait('filtre', 'ProtectedBy You');
