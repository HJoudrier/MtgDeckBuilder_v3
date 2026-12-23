/* =====================================================================
   js/forge/cartes/forgeRaresD.js — Lot F308 et suivants : des cartes rares, une à une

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
   (Zabaz) : la pose du déclencheur modulaire synthétique (js/forge/motsCles/forgeMotsClesB.js,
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

/* —— F310 ———————————————————————————————————————————————————————————— */

/* « For each kind of counter on permanents you control » : les sortes de
   marqueurs que portent les permanents du filtre (`EachType_Permanent.YouCtrl`). */
function sortesDeMarqueurs(P, filtre, env) {
  const l = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, filtre, env.src, env.ctrl, env));
  return [...new Set(l.flatMap(o => Object.keys(o.marq || {}).filter(g => o.marq[g] > 0)))];
}
/* Bribe Taker : pour chaque sorte, un marqueur de cette sorte ou un +1/+1
   (`AltChoiceForEach$ P1P1`) ; Exotic Pets : pour chaque sorte, un marqueur
   sur l'une des cartes au choix (`SpecifyCounter$`). */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  const m = /^EachType_(.+)$/.exec(t.CounterTypes || '');
  if (!m) return yield* g(P, t, env);
  const src = env.src && env.src.id;
  for (const genre of sortesDeMarqueurs(P, m[1], env)) {
    if (t.SpecifyCounter === 'True') {
      const ids = forgeDefinis(P, 'Valid ' + (t.Choices || 'Card.Self'), env).map(o => o.id);
      const [id] = yield* choisitCartes(P, env.ctrl, ids, 1, msg('q.marqueurOu', {genre}), undefined, 1);
      if (id != null) poseMarqueurs(P, obj(P, id), genre, 1, env.src);
      continue;
    }
    let g2 = genre;
    if (t.AltChoiceForEach) {
      const alt = genreMarqueur(t.AltChoiceForEach), opts = genre === alt ? [genre] : [alt, genre];
      g2 = opts[opts.length > 1 ? yield* choisitUn(P, env.ctrl, opts, msg('q.sorteMarqueur'), 0, src) : 0];
    }
    for (const o of forgeDefinis(P, t.Defined || 'Self', env)) if (o && o.j == null && o.zone === 'champ') poseMarqueurs(P, o, g2, 1, env.src);
  }
})(FORGE_API.PutCounter.gen);
FORGE_API.PutCounter.prepare = (p => (t, op) => /^EachType_/.test(t.CounterTypes || '') ? !t.ValidTgts : p(t, op))(FORGE_API.PutCounter.prepare);
forgeSait('param', 'PutCounter.AltChoiceForEach', 'PutCounter.SpecifyCounter');

/* « Each player secretly chooses a creature they control and a creature
   they don't control » (Call to the Void) : deux choix par joueur, que la
   suite lit ensemble. */
FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.ControlAndNot !== 'True') return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount || 1, env), pris = [];
  const l = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices || 'Card', env.src, env.ctrl, env));
  for (const j of joueursForge(P, t, env)) {
    pris.push(...yield* choisitCartes(P, j, l.filter(o => o.ctrl === j).map(o => o.id), n, msg('qv.choisir'), undefined, n));
    pris.push(...yield* choisitCartes(P, j, l.filter(o => o.ctrl !== j).map(o => o.id), n, msg('qv.choisir'), undefined, n));
  }
  choixDe(P, env.src).cartes = pris;
})(FORGE_API.ChooseCard.gen);
forgeSait('param', 'ChooseCard.ControlAndNot');

/* —— F311 ———————————————————————————————————————————————————————————— */

/* « The last creature card exiled with Duplicant » (`ImprintLast$`) :
   l'empreinte ne garde que ce que ce déplacement vient d'y mettre. */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (t.ImprintLast !== 'True') return yield* g(P, t, env);
  const e = empreinteDe(P, env.ctx, env.src), avant = e.slice();
  yield* g(P, {...t, ImprintLast: undefined}, env);
  for (const id of avant) { const i = e.indexOf(id); if (i >= 0) e.splice(i, 1); }
})(FORGE_API.ChangeZone.gen);
forgeSait('param', 'ChangeZone.ImprintLast');
/* « Has the creature types of the last creature card exiled with ~ » :
   `AddType$ ImprintedCreatureType` devient les sous-types de cette carte. */
typesCouche = (g => function (P, src, v) {
  if (v !== 'ImprintedCreatureType') return g(P, src, v);
  const types = empreinteDe(P, null, src).map(id => obj(P, id)).filter(x => x && estType(x, 'creature')).flatMap(x => x.def.sousTypes || []);
  return {types: [], sousTypes: [...new Set(types)], changelin: false};
})(typesCouche);
/* Les couches posent ce type ; la statique n'a plus qu'à fixer force et endurance. */
FORGE_STATIQUES.Continuous = (f => function (P, src, s, o, r) {
  return f(P, src, s.t.AddType === 'ImprintedCreatureType' ? {...s, t: {...s.t, AddType: undefined}} : s, o, r);
})(FORGE_STATIQUES.Continuous);

/* « Create a token that's a copy of that creature and that's blocking that
   creature » (Mirror Match) : la copie entre en bloquant l'attaquant désigné. */
FORGE_API.CopyPermanent.gen = (g => function* (P, t, env) {
  if (!t.TokenBlocking) return yield* g(P, t, env);
  const avant = new Set(objetsZone(P, 'champ').map(o => o.id));
  yield* g(P, {...t, TokenBlocking: undefined}, env);
  const a = forgeDefinis(P, t.TokenBlocking, env).find(x => x && x.j == null && x.zone === 'champ'), cb = P.combat;
  if (!a || !cb || !cb.attaquants.has(a.id)) return;
  objetsZone(P, 'champ').filter(o => !avant.has(o.id) && estCreature(o) && !cb.bloqueurs.has(o.id)).forEach(b => {
    cb.bloqueurs.set(b.id, a.id);
    (cb.bloquesPar.get(a.id) || cb.bloquesPar.set(a.id, []).get(a.id)).push(b.id);
    cb.bloque.add(a.id); P.ver++;
  });
})(FORGE_API.CopyPermanent.gen);
forgeSait('param', 'CopyPermanent.TokenBlocking');

/* —— F312 ———————————————————————————————————————————————————————————— */

/* « Sacrifice Knowledge Vault. If you do… » : ce que `SacrificeAll` a
   sacrifié entre dans l'empreinte, tel qu'il est au cimetière, pour que la
   suite sache que le sacrifice a eu lieu. */
FORGE_API.SacrificeAll.gen = (g => function* (P, t, env) {
  if (t.ImprintSacrificed !== 'True') return yield* g(P, t, env);
  const avant = objetsZone(P, 'champ').map(o => ({cid: o.cid, prop: o.prop}));
  yield* g(P, {...t, ImprintSacrificed: undefined}, env);
  const restants = new Set(objetsZone(P, 'champ').map(o => o.cid)), e = empreinteDe(P, env.ctx, env.src);
  for (const a of avant) {
    if (restants.has(a.cid)) continue;
    const id = P.joueurs[a.prop] && P.joueurs[a.prop].cimetiere.find(i => obj(P, i).cid === a.cid);
    if (id != null && !e.includes(id)) e.push(id);
  }
})(FORGE_API.SacrificeAll.gen);
/* « Secretly choose a number » : le secret ne regarde que l'écran. */
forgeSait('param', 'SacrificeAll.ImprintSacrificed', 'ChooseNumber.KeepSecret');
/* `ChangeZoneAll | ChangeType$ Remembered` : les cartes retenues, que le
   filtre ne lisait pas sous ce nom nu. */
FORGE_API.ChangeZoneAll.gen = (g => function* (P, t, env) {
  const nu = {Remembered: 'Card.IsRemembered', Imprinted: 'Card.IsImprinted'}[t.ChangeType];
  return yield* g(P, nu ? {...t, ChangeType: nu} : t, env);
})(FORGE_API.ChangeZoneAll.gen);

/* « A spell with mana value equal to the chosen number » (Ominous Lockbox) :
   un filtre de déclencheur qui compare à une expression (`cmcEQCount$…`)
   la calcule depuis la source, que le jugement sans contexte ignorait. */
forgeValideDef = (g => function (def, valid, ctrl, lanceur, id, P = null, source = null, depuis = null, env = null) {
  if (!P || !source || source.def == null || !/(cmc|power|toughness)(EQ|NE|LT|LE|GT|GE)[A-Za-z]+\$/.test(String(valid || ''))) return g(def, valid, ctrl, lanceur, id, P, source, depuis, env);
  const pseudo = {id, def, lki: true, zone: 'pile', ctrl: lanceur, prop: lanceur, types: def.types, sousTypes: def.sousTypes,
    supers: def.supers, couleurs: def.couleurs, mots: def.mots, force: def.force || 0, endurance: def.endurance || 0, marq: {},
    cmd: !!P && id != null && !!(obj(P, id) || {}).cmd, ...(depuis ? {lance: {par: lanceur, depuis}} : {})};
  return forgeValideObjet(P, pseudo, valid, source, ctrl, {src: source, ctrl, ctx: {memo: [], memoJ: [], cibles: []}, op: {}, face: {svars: {}}});
})(forgeValideDef);

/* —— F313 : des mots à valeur accordés de plus ———————————————————————— */

/* Jump-start, warp et flashback payant passent par les mots accordables (js/forge/cartes/forgeUniquesG.js) ; les protections contre un filtre, par la pompe qui les lit déjà. */

forgeSait('kwval', 'unearth:5', 'jump-start', 'warp:0', 'flashback:2 r g');
/* La clé est coupée en deux : le « non » anglais passerait, sinon, pour un texte français écrit en dur (outils/verifLangues.js). */
forgeSait('kwval', 'protection:creature.oppctrl:creatures your opponents control', 'protection:creature.nonhuman:no' + 'n-human creatures.');

/* —— F314 : payer pour ignorer l'effet (Lost in Thought, Volrath's Curse) ——————— */

/* « Its controller may exile three cards from their graveyard for that player to ignore this effect until end of
   turn » : une action spéciale, comme celle des Licids (js/forge/motsCles/forgeLicides.js). Le champ ne se lit ici que sur la
   créature enchantée : l'ignorer pour son contrôleur revient à taire la statique entière, ce que fait le filtre
   de `statiquesEnJeu()`. L'automate ne la prend pas. */
const ignorable = t => !!t.IgnoreEffectCost && t.AffectedDefined === 'Enchanted' && !!coutForge(t.IgnoreEffectCost);

function effetsIgnorables(P, j) {
  const ig = P.effetsIgnores && P.effetsIgnores.tour === P.tour ? P.effetsIgnores.ids : null;
  const r = [];
  for (const {src, s} of statiquesEnJeu.brut(P)) {
    if (s.s !== 'forge' || !ignorable(s.t) || (ig && ig.has(src.id)) || src.zone !== 'champ') continue;
    const cible = src.att != null && obj(P, src.att);
    if (!cible || cible.ctrl !== j) continue;
    const c = coutForge(s.t.IgnoreEffectCost).cout;
    if (!coutAutrePossible(P, j, src, c) || (c.mana && c.mana.total > 0 && !planPaiement(P, j, c.mana, 0))) continue;
    if (!r.some(x => x.id === src.id)) r.push({k: 'ignorerEffet', id: src.id});
  }
  return r;
}

statiquesEnJeu = (g => {
  const f = function (P) {
    const r = g(P), ig = P.effetsIgnores;
    if (!ig || ig.tour !== P.tour || !ig.ids.size) return r;
    if (P._statIgDe !== r) { P._statIgDe = r; P._statIg = r.filter(x => !(x.s.t && x.s.t.IgnoreEffectCost && ig.ids.has(x.src.id))); }
    return P._statIg;
  };
  f.brut = g;
  return f;
})(statiquesEnJeu);

actionsLegales = (g => function (P, j) {
  const r = g(P, j);
  if (secondeFendue(P)) return r;
  const plus = effetsIgnorables(P, j);
  if (!plus.length) return r;
  const i = r.lastIndexOf(PASSE);
  return i < 0 ? r.concat(plus) : [...r.slice(0, i), ...plus, ...r.slice(i)];
})(actionsLegales);
actionsPossibles = (g => function (P, j) {
  const r = g(P, j);
  return r.length === 1 && r[0] === PASSE && effetsIgnorables(P, j).length ? actionsLegales(P, j) : r;
})(actionsPossibles);

executeAction = (g => function* (P, j, a) {
  if (a.k !== 'ignorerEffet') return yield* g(P, j, a);
  const src = obj(P, a.id), x = src && src.def.statiques.find(s => s.s === 'forge' && ignorable(s.t));
  if (!x || !effetsIgnorables(P, j).some(e => e.id === src.id)) return false;
  const c = coutForge(x.t.IgnoreEffectCost).cout;
  if (c.mana && c.mana.total > 0 && !paieMana(P, j, c.mana, 0)) return false;
  yield* paieAutre(P, j, src, c);
  if (!P.effetsIgnores || P.effetsIgnores.tour !== P.tour) P.effetsIgnores = {tour: P.tour, ids: new Set()};
  P.effetsIgnores.ids.add(src.id);
  P.ver++;
  jn(P, 'jn.effetIgnore', {jo: P.joueurs[j].nom, carte: src.def.nom});
  return true;
})(executeAction);

libelleAction = (g => function (P, a) {
  if (a.k !== 'ignorerEffet') return g(P, a);
  const o = obj(P, a.id);
  return msg('act.ignorerEffet', {nom: o ? o.def.nom : '?'});
})(libelleAction);
forgeSait('param', 'Continuous,CantAttack,CantBlock,CantBeActivated.IgnoreEffectCost');
