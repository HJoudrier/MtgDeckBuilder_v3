/* =====================================================================
   js/forgeRaresD.js — Lot F308 et suivants : des cartes rares, une à une

   Chaque lot ajoute ce qui manquait à quelques cartes, vérifié en partie.
   ===================================================================== */

/* —— F308 ———————————————————————————————————————————————————————————— */

/* « If they do, you may discard a card. If you do, draw a card » : le
   libellé du choix contraire (`OrString$`), que l'écran dit déjà. */
forgeSait('param', 'Draw.OrString', 'ChooseCard.OrString');


/* « Loses all abilities except mana abilities » (Town-razer Tyrant) : il
   perd tout, puis ses capacités de mana lui reviennent. */
animeForge = (g => function (P, objets, t, env) {
  if (t.RemoveNonManaAbilities !== 'True') return g(P, objets, t, env);
  g(P, objets, {...t, RemoveAllAbilities: 'True'}, env);
  objets.filter(o => o && o.anime && o.anime.length && !o.lki).forEach(o => { o.anime[o.anime.length - 1].saufMana = true; });
})(animeForge);
capacitesDe = (g => function (P, o) {
  const r = g(P, o);
  if (!o || o.zone !== 'champ' || !o.anime || !o.anime.some(a => a.saufMana)) return r;
  const mana = o.def.capacites.filter(k => k.genre === 'mana' && !r.includes(k));
  return mana.length ? mana.concat(r) : r;
})(capacitesDe);
forgeSait('param', 'Animate.RemoveNonManaAbilities');

/* —— F309 ———————————————————————————————————————————————————————————— */

/* « Until an artifact card or X cards are revealed, whichever comes first »
   (Thought Dissector) : le temps de la fouille, la bibliothèque n'a que
   ses X cartes du dessus ; le reste revient dessous, dans le même ordre. */
FORGE_API.DigUntil.gen = (g => function* (P, t, env) {
  if (t.MaxRevealed == null) return yield* g(P, t, env);
  const n = Math.max(0, forgeNombre(P, t.MaxRevealed, env));
  const bas = P.joueurs.map(J => J.bibliotheque.splice(0, Math.max(0, J.bibliotheque.length - n)));
  try { yield* g(P, t, env); } finally { P.joueurs.forEach((J, j) => J.bibliotheque.unshift(...bas[j])); }
})(FORGE_API.DigUntil.gen);
forgeSait('param', 'DigUntil.MaxRevealed');

/* « If a modular triggered ability would put one or more +1/+1 counters »
   (Zabaz) : la pose du déclencheur modulaire synthétique (js/forgeMotsClesB.js,
   `CounterNum$ ModX`) se signale, et le remplacement qui exige cette cause
   n'est en jeu que pendant elle. */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (t.CounterNum !== 'ModX') return yield* g(P, t, env);
  const avant = P.causeModulaire;
  P.causeModulaire = true;
  try { yield* g(P, t, env); } finally { P.causeModulaire = avant; }
})(FORGE_API.PutCounter.gen);
remplacementsEnJeu = (g => function (P) {
  const l = g(P);
  return P.causeModulaire ? l : l.filter(x => !(x.r && x.r.t && x.r.t.ValidCause === 'Triggered.Modular'));
})(remplacementsEnJeu);
forgeSait('param', 'AddCounter.ValidCause');
forgeValeurs('AddCounter.ValidCause', ['Triggered.Modular']);

/* « For each permanent exiled this way, its controller cloaks the top card
   of their library » (Unexplained Absence) : un camouflage par joueur
   désigné, autant de fois qu'il est désigné, chacun de sa bibliothèque. */
FORGE_API.Cloak.gen = (g => function* (P, t, env) {
  if (!t.DefinedPlayer) return yield* g(P, t, env);
  const joueurs = forgeDefinis(P, t.DefinedPlayer, env).map(x => joueurDe(x)).filter(j => j != null && !P.joueurs[j].elimine);
  for (const j of joueurs) yield* g(P, {...t, DefinedPlayer: undefined}, {...env, ctrl: j});
})(FORGE_API.Cloak.gen);
forgeSait('param', 'Cloak.DefinedPlayer');
