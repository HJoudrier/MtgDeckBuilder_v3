/* =====================================================================
   js/forge/lecture/forgeChoixD.js — Choisir un type ou des couleurs, avec ses exclusions

   Lot F124.
   - `ChooseType | Type$ Creature | InvalidTypes$ Wall` : un type de créature
     autre que ceux-là (Arachne, Imagecrafter) ; `Type$ Card` : un type de
     carte, hors `InvalidTypes$ Instant,Sorcery,Kindred` ;
   - `ChooseColor | OrColors$ True` : une couleur ou plusieurs (Dream Coat,
     Prismatic Lace) — le joueur en prend autant qu'il veut ; l'animation
     « becomes the chosen color » les lit toutes.
   ===================================================================== */

const TYPES_DE_CARTE_CHOISIS = ['artifact', 'battle', 'creature', 'enchantment', 'instant', 'kindred', 'land', 'planeswalker', 'sorcery'];

FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  if (!t.InvalidTypes) return yield* g(P, t, env);
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  const exclus = t.InvalidTypes.split(',').map(x => x.trim().toLowerCase());
  let options, texte;
  if (t.Type === 'Card') { options = TYPES_DE_CARTE_CHOISIS.filter(x => !exclus.includes(x)); texte = msg('q.choisirType'); }
  else { options = [...typesFrequents(P, j), 'human'].filter((x, i, l) => !exclus.includes(x) && l.indexOf(x) === i).slice(0, 12); texte = msg('q.typeCreature'); }
  const i = yield* choisitUn(P, j, options.map(majuscule), texte, 0, env.ctx.source);
  choixDe(P, env.src).type = options[i];
})(FORGE_API.ChooseType.gen);
FORGE_API.ChooseType.prepare = (p => function (t, op) {
  return t.InvalidTypes ? /^(Creature|Card)$/.test(t.Type) : (!p || p.call(this, t, op));
})(FORGE_API.ChooseType.prepare);
forgeSait('param', 'ChooseType.InvalidTypes');

FORGE_API.ChooseColor.gen = (g => function* (P, t, env) {
  if (t.OrColors !== 'True') return yield* g(P, t, env);
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  const choisies = [];
  while (choisies.length < 5) {
    const dispo = ['W', 'U', 'B', 'R', 'G'].filter(c => !choisies.includes(c));
    const i = yield* choisitUn(P, j, [...dispo.map(c => NOMS_COULEURS[c]), ...(choisies.length ? [msg('qv.aucuneDePlus')] : [])], msg('q.choisirCouleur'), 0, env.ctx.source);
    if (i >= dispo.length) break;
    choisies.push(dispo[i]);
  }
  const c = choixDe(P, env.src); c.couleurs = choisies; c.couleur = choisies[0];
})(FORGE_API.ChooseColor.gen);
forgeSait('param', 'ChooseColor.OrColors');

/* Devenir de la couleur choisie : toutes les couleurs retenues, non la première seule. */
FORGE_API.Animate.gen = (g => function* (P, t, env) {
  const c = t.Colors === 'ChosenColor' && env.src ? choixDe(P, env.src) : null;
  if (!c || !c.couleurs || c.couleurs.length < 2) return yield* g(P, t, env);
  yield* g(P, {...t, Colors: c.couleurs.map(k => NOM_COULEUR_FORGE[k]).join(' ')}, env);
})(FORGE_API.Animate.gen);

/* —— Des dégâts qu'aucune prévention n'arrête ———————————————————————— */

FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.NoPrevention !== 'True') return yield* g(P, t, env);
  const avant = P.sansPrevention;
  P.sansPrevention = true;
  try { yield* g(P, t, env); } finally { P.sansPrevention = avant; }
})(FORGE_API.DealDamage.gen);
preventionInterdite = (g => function (P, s, combat) { return !!P.sansPrevention || g(P, s, combat); })(preventionInterdite);
forgeSait('param', 'DealDamage.NoPrevention');

/* —— La cause d'une défausse ————————————————————————————————————————— */

/* « Whenever you discard CARDNAME due to an opponent's spell or ability » : l'évènement de défausse retient qui contrôlait ce qui se résolvait. */
resoudre = (g => function* (P, item) {
  const avant = P.causeRes;
  P.causeRes = {ctrl: item.ctrl};
  try { return yield* g(P, item); } finally { P.causeRes = avant; }
})(resoudre);
emet = (g => function (P, e) {
  if (e.t === 'defausse' && e.causeCtrl === undefined) e.causeCtrl = P.causeRes ? P.causeRes.ctrl : null;
  return g(P, e);
})(emet);
FORGE_MODES.Discarded = (juge => function (P, t, e, s, env) {
  if (!juge(P, t, e, s, env)) return false;
  if (!t.ValidCause) return true;
  const m = /^(?:SpellAbility|Card|Spell|Activated)(?:\.(OppCtrl|YouCtrl))?$/.exec(t.ValidCause);
  if (!m || e.causeCtrl == null) return false;
  return !m[1] || (m[1] === 'OppCtrl' ? e.causeCtrl !== s.ctrl : e.causeCtrl === s.ctrl);
})(FORGE_MODES.Discarded);
forgeSait('param', 'Discarded.ValidCause');
