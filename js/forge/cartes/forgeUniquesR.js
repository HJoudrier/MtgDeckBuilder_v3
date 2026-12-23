/* =====================================================================
   js/forge/cartes/forgeUniquesR.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesQ.js

   Lot F254 :
   - les Defilers : « as an additional cost to cast green permanent spells,
     you may pay 2 life. Those spells cost {G} less » — une façon de lancer
     de plus, accordée depuis le champ ;
   - exiler un sort de la pile en guise de coût (Nivmagus Elemental,
     Dragon's Approach).

   Lot F255 : les coûts « unless » qui ne se payaient jamais — quantité tirée
   d'une SVar, coût de mana de la carte, faire piocher un joueur, poser un
   marqueur — et la couverture qui refuse désormais ceux qu'on ne lit pas.

   Lot F256 : ce qui ne peut pas s'attacher (`CantAttach`).

   Lot F257 : le bloqueur retiré du combat rend non bloqués les attaquants
   qu'il était seul à bloquer (Imprison, Ydwen Efreet).

   Lot F258 : la boucle « pour chaque type de carte » (Atraxa, Grand Unifier).

   Lot F259 : des cibles qui partagent un type de carte (Daring Thief).

   Lot F260 : un effet qui dort jusqu'au prochain tour de chaque adversaire
   (Azor, the Lawbringer).
   ===================================================================== */

/* —— Les Defilers ——————————————————————————————————————————————————————— */

/* La statique d'un permanent (`Activator$ You | ReduceColor$ G`) et non
   celle du sort lui-même : le coût facultatif de base ne la voit pas. Elle
   ne retire qu'un symbole de la couleur — jamais du générique —, d'où rien
   à offrir à un sort qui n'en porte pas. */
const profaneTenable = t => t.Activator === 'You' && /^[WUBRG]$/.test(t.ReduceColor || '') && t.ValidSA === 'Spell' && /^PayLife<\d+>$/.test(t.Cost || '') && !!t.ValidCard;
statiqueTenable = (g => function (t) { return t.Mode === 'OptionalCost' && t.Activator ? profaneTenable(t) : g(t); })(statiqueTenable);
forgeSait('param', 'OptionalCost.Activator', 'OptionalCost.ReduceColor');
variantesOptionnelles = (g => function (P, j, o, depuis, essaie) {
  const siennes = o.def.statiques.filter(s => !(s.s === 'forge' && s.t.Activator));
  g(P, j, siennes.length === o.def.statiques.length ? o : {...o, def: {...o.def, statiques: siennes}}, depuis, essaie);
  for (const x of statiquesMode(P, 'OptionalCost')) {
    const t = x.s.t, env = envStatique(x.src, x.s);
    if (!t.Activator || x.src.ctrl !== j || !objetOuRien(P, o, t.ValidCard, x.src, env) || !conditionForge(P, t, env)) continue;
    const base = coutSort(P, j, o, depuis);
    if (!((base.couleurs || {})[t.ReduceColor] > 0)) continue;
    essaie('profane', moinsMana(base, {couleurs: {[t.ReduceColor]: 1}, generique: 0}), fusionAutres(o.def.coutSup, autresCout(coutForge(t.Cost).cout)));
  }
})(variantesOptionnelles);

/* —— Exiler un sort de la pile, en guise de coût ——————————————————————————— */

/* `ExileFromStack<1/Spell.Instant+YouCtrl;Spell.Sorcery+YouCtrl/…>`
   (Nivmagus Elemental, Synthesis Pod) : un sort qu'on contrôle quitte la
   pile pour l'exil ; il ne se résoudra pas. Le coût garde la carte exilée
   (`coutPaye.exiles`) pour `Exiled$CardManaCost`. Le sort qui se résout
   peut s'exiler lui-même (`Card.Self`, Dragon's Approach) : il ira en exil
   au lieu du cimetière. */
COUTS_B.ExileFromStack = (c, n, p) => n === 1 && !!p[1] &&
  (p[1] === 'Card.Self' ? (c.exilePileSoi = true) : !/Self/.test(p[1]) && !!(c.exilePile = {n, valides: p[1].split(';')}));
CHAMPS_COUTS_B.push('exilePile', 'exilePileSoi');
forgeSait('cout', 'ExileFromStack');
const sortsExilables = (P, j, o, c) => P.pile.filter(it => it.sort && it.ctrl === j && obj(P, it.id) && it.id !== o.id &&
  c.exilePile.valides.some(v => forgeValideObjet(P, obj(P, it.id), v, o, j, null, true))).map(it => it.id);
coutAutrePossibleB = (g => function (P, j, o, c) {
  return (!c.exilePile || sortsExilables(P, j, o, c).length >= c.exilePile.n) && (!c.exilePileSoi || o.zone === 'pile') && g(P, j, o, c);
})(coutAutrePossibleB);
paieAutreB = (g => function* (P, j, o, c) {
  if (c.exilePileSoi && o.zone === 'pile') o.exilApres = true;
  if (c.exilePile) {
    const pris = yield* choisitCartes(P, j, sortsExilables(P, j, o, c), c.exilePile.n, msg('qv.exilerPile'), undefined, c.exilePile.n);
    for (const id of pris) {
      retireDeLaPile(P, id);
      const n = deplace(P, id, 'exil');
      P.coutPaye = {...(P.coutPaye || {}), exiles: [...((P.coutPaye || {}).exiles || []), n]};
    }
  }
  yield* g(P, j, o, c);
})(paieAutreB);

/* —— Les coûts « unless » qui se lisaient mal ——————————————————————————— */

/* `PayLife<Y>`, `DamageYou<X>`, `Discard<Y/Card>`, `PayEnergy<N>` : la
   quantité est une SVar, calculée au moment de payer. `DefinedCost_Self`
   (Pendrell Flux, Essence Leak) : le coût de mana de la carte qui porte la
   capacité. Sans cela le coût restait illisible, donc jamais payé. */
const QUANTITE_NOMMEE = /<([A-Z]\w*)\b/g;
/* `Draw<1/Player.Activator>` (Shakedown Heavy, Academy Loremaster, Kuroki) :
   payer, c'est faire piocher ce joueur-là — le contrôleur de la capacité,
   le joueur du déclencheur ou le joueur visé. */
const PIOCHE_DE = /\s*Draw<(\d+)\/Player\.(Activator|TriggeredPlayer|TriggeredTarget|targetedBy)>/;
const PIOCHEUR = {Activator: 'You', TriggeredPlayer: 'TriggeredPlayer', TriggeredTarget: 'TriggeredTarget', targetedBy: 'Targeted'};
/* `AddCounter<1/M1M1/Creature.YouCtrl/…>` (Tourach's Chant) : le payeur
   pose le marqueur sur une créature à lui ; `…/CARDNAME>` (Cheering Crowd) :
   sur la carte même. Sur la créature visée (Sanctuary Wall), non. */
const MARQUEUR_UNLESS = /^AddCounter<(\d+)\/(\w+)\/(CARDNAME|Creature\.YouCtrl)(?:\/[^>]*)?>$/;
coutUnless = (g => function (P, v, env) {
  const s = String(v || '').trim(), d = PIOCHE_DE.exec(s), k = MARQUEUR_UNLESS.exec(s);
  if (k) return {cout: {mana: coutManaVide(), marqueurPaye: {n: +k[1], genre: genreMarqueur(k[2]), soi: k[3] === 'CARDNAME'}}};
  if (d) {
    const reste = s.replace(PIOCHE_DE, '').trim(), c = reste ? coutUnless(P, reste, env) : {cout: {mana: coutManaVide()}};
    const j = forgeDefinis(P, PIOCHEUR[d[2]], env).map(x => joueurDe(x)).find(x => x != null);
    return c && j != null ? {...c, cout: {...c.cout, piocheDe: {j, n: +d[1]}}} : null;
  }
  if (s === 'DefinedCost_Self') {
    const src = env.src && (env.src.lki ? env.src : obj(P, env.src.id) || env.src);
    return src && src.def && src.def.cout ? {cout: {mana: src.def.cout}} : null;
  }
  const c = g(P, v, env);
  if (c || !QUANTITE_NOMMEE.test(s)) return c;
  const n = s.replace(QUANTITE_NOMMEE, (m, nom) => nom === 'X' || (env.face && env.face.svars[nom] != null) ? '<' + Math.max(0, forgeNombre(P, nom, env)) : m);
  return n !== s ? g(P, n, env) : null;
})(coutUnless);

/* La couverture : un coût « unless » qu'on ne sait pas lire rend la carte
   incomplète (Tourach's Chant, Kuroki) ; il passait inaperçu, n'étant qu'une
   suite de mots-clés de coût connus. */
const unlessLisible = s => /^\w+$/.test(s) || MARQUEUR_UNLESS.test(s) || PIOCHE_DE.test(s) && (!s.replace(PIOCHE_DE, '').trim() || unlessLisible(s.replace(PIOCHE_DE, '').trim())) ||
  !!coutForge(s.replace(QUANTITE_NOMMEE, '<1'));
CHAMPS_COUTS_B.push('piocheDe', 'marqueurPaye');
const porteursMarqueur = (P, j, o, m) => m.soi ? (o && o.zone === 'champ' ? [o.id] : []) : champDe(P, j).filter(estCreature).map(x => x.id);
coutAutrePossibleB = (g => function (P, j, o, c) {
  return (!c.marqueurPaye || porteursMarqueur(P, j, o, c.marqueurPaye).length > 0) && g(P, j, o, c);
})(coutAutrePossibleB);
paieAutreB = (g => function* (P, j, o, c) {
  if (c.piocheDe) yield* pioche(P, c.piocheDe.j, c.piocheDe.n);
  const m = c.marqueurPaye;
  if (m) {
    const l = porteursMarqueur(P, j, o, m);
    const pris = m.soi ? l : yield* choisitCartes(P, j, l, 1, msg('qv.poserMarqueur'), undefined, 1);
    pris.forEach(id => poseMarqueurs(P, obj(P, id), m.genre, m.n, o));
  }
  yield* g(P, j, o, c);
})(paieAutreB);
elementsTable = (g => function (face, t, genre, out, vus) {
  if (t.UnlessCost && !unlessLisible(String(t.UnlessCost).trim())) out.add('cout:UnlessCost ' + t.UnlessCost);
  return g(face, t, genre, out, vus);
})(elementsTable);

/* —— Ce qui ne peut pas s'attacher ————————————————————————————————————————— */

/* `CantAttach` : Gate Smasher ne s'attache qu'à une créature d'endurance 3
   ou plus, Goblin Brawler ne peut pas être équipé, Anti-Magic Aura ferme sa
   créature aux autres Auras. L'Aura ou l'équipement ne peut pas viser cet
   hôte ; s'il y est déjà, l'Aura va au cimetière, l'équipement se détache. */
forgeStatique('CantAttach', ['ValidCard', 'Target'], () => {});
const attachInterdit = (P, a, h) => !!statiqueQui(P, 'CantAttach', (t, src, env) =>
  objetOuRien(P, a, t.ValidCard, src, env) && objetOuRien(P, h, t.Target, src, env) &&
  /* « Can't be enchanted » laisse les auras déjà posées (Guardian Beast). */
  (!t.ValidCardToTarget || (a.att !== h.id && objetOuRien(P, a, t.ValidCardToTarget.replace('.!Attached', ''), src, env))));
ciblable = (g => function (P, o, ctrl, couleurs, src) {
  if (src && o.zone === 'champ' && (src.def.aura || src.def.equipe) && attachInterdit(P, src, o)) return false;
  return g(P, o, ctrl, couleurs, src);
})(ciblable);
auraOrpheline = (g => function (P, o) {
  const h = o.att != null ? obj(P, o.att) : null;
  return (!!h && h.zone === 'champ' && attachInterdit(P, o, h)) || g(P, o);
})(auraOrpheline);
appliqueSBA = (g => function (P) {
  let change = false;
  for (const id of P.champ) {
    const o = obj(P, id), h = o.att != null && !o.def.aura ? obj(P, o.att) : null;
    if (h && attachInterdit(P, o, h)) { o.att = null; P.ver++; change = true; jn(P, 'jn.detache', {carte: o.def.nom}); }
  }
  return g(P) || change;
})(appliqueSBA);

/* —— Le bloqueur retiré du combat ——————————————————————————————————————————— */

/* `UnblockCreaturesBlockedOnlyBy$ Self` (Ydwen Efreet, Imprison) : les
   attaquants que seul ce bloqueur bloquait redeviennent non bloqués, et
   frappent le joueur défenseur ; d'ordinaire un attaquant reste bloqué
   même si son bloqueur quitte le combat (règle 509.1h). */
FORGE_API.RemoveFromCombat.gen = (g => function* (P, t, env) {
  if (!t.UnblockCreaturesBlockedOnlyBy || !P.combat) return yield* g(P, t, env);
  const ids = forgeDefinis(P, t.UnblockCreaturesBlockedOnlyBy, env).map(o => o && o.id).filter(id => id != null);
  const seuls = [...P.combat.bloquesPar].filter(([, l]) => l.length && l.every(b => ids.includes(b))).map(([a]) => a);
  yield* g(P, t, env);
  seuls.forEach(a => { if (!(P.combat.bloquesPar.get(a) || []).length) { P.combat.bloque.delete(a); P.ver++; } });
})(FORGE_API.RemoveFromCombat.gen);
forgeSait('param', 'RemoveFromCombat.UnblockCreaturesBlockedOnlyBy');

/* —— « Pour chaque type de carte » —————————————————————————————————————— */

/* Atraxa, Grand Unifier, Portent of Calamity : la boucle passe sur les types
   de carte présents parmi les cartes désignées (`ValidLibrary Card.IsImprinted`),
   chacun posé le temps d'un tour comme type choisi de la carte, que la
   sous-capacité relit (`Card.ChosenType`). Le choix d'avant est rendu ensuite,
   pour qu'une carte qui avait nommé un type le retrouve. */
const TYPES_DE_BOUCLE = /^Valid(Library|Graveyard|Hand|Exile|Battlefield) (.+)$/;
FORGE_API.RepeatEach.gen = (g => function* (P, t, env) {
  const m = t.RepeatTypesFrom && TYPES_DE_BOUCLE.exec(t.RepeatTypesFrom);
  if (!m) return yield* g(P, t, env);
  const cartes = objetsZone(P, ZONES_FORGE[m[1]]).filter(o => forgeValideObjet(P, o, m[2], env.src, env.ctrl, env));
  const types = TYPES_DE_CARTE_CHOISIS.filter(k => cartes.some(o => (caracsJugees(P, o, false).types || []).includes(k)));
  const ch = choixDe(P, env.src), avant = ch.type;
  try {
    for (const k of types) {
      ch.type = k;
      yield* joueSous(P, env, t.RepeatSubAbility);
      if (P.fin) return;
    }
  } finally { if (avant === undefined) delete ch.type; else ch.type = avant; }
})(FORGE_API.RepeatEach.gen);
FORGE_API.RepeatEach.prepare = (p => function (t, op) {
  return t.RepeatTypesFrom ? TYPES_DE_BOUCLE.test(t.RepeatTypesFrom) && sousEffets(op, [t.RepeatSubAbility]) : p.call(this, t, op);
})(FORGE_API.RepeatEach.prepare);
forgeSait('param', 'RepeatEach.RepeatTypesFrom');

/* —— Des cibles qui partagent un type de carte ————————————————————————————— */

/* « Target permanent an opponent controls that shares a card type with it » :
   l'emplacement retient la référence (`TargetsWithSharedCardType$ ParentTarget`
   ou `TriggeredCard`), et ses candidats se filtrent comme ceux d'un contrôleur
   désigné, au moment du choix, contre la cible d'avant ou la carte de l'évènement. */
emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  return t.TargetsWithSharedCardType ? {...r, typePartage: t.TargetsWithSharedCardType} : r;
})(emplacementForge);

const typesCarteDe = (P, o) => ((o.lki ? o : caracsJugees(P, o, false)).types || []);

candidatsDuControleur = (g => function (P, sl, cands, src, j, extra, choix) {
  const l = g(P, sl, cands, src, j, extra, choix);
  if (!sl.typePartage) return l;
  const refs = sl.typePartage === 'ParentTarget'
    ? (choix[choix.length - 1] || []).filter(c => typeof c === 'number').map(id => obj(P, id))
    : forgeDefinis(P, sl.typePartage, {ctx: {evt: (extra && extra.evt) || P.evtCible || {}, cibles: choix, memo: [], memoJ: []}, src, ctrl: j, op: {}});
  const types = new Set(refs.filter(o => o && o.j == null).flatMap(o => typesCarteDe(P, o)));
  return l.filter(c => typeof c === 'number' && typesCarteDe(P, obj(P, c)).some(k => types.has(k)));
})(candidatsDuControleur);
FORGE_COMMUNS.add('TargetsWithSharedCardType');
forgeSait('param', 'TargetsWithSharedCardType');

/* —— « Pendant le prochain tour de ce joueur » ————————————————————————————— */

/* Azor, the Lawbringer, Sphinx's Decree : chaque tour de boucle pose un effet
   au nom du joueur (`EffectOwner$ Remembered`), qui dort jusqu'au prochain
   tour de ce joueur et s'éteint à la fin de ce tour-là. Plutôt que de différer
   la boucle, ce qui demanderait de garder une suite dans l'état de la partie,
   l'effet est posé tout de suite avec son réveil (`attend`). Seules les
   statiques savent dormir : la boucle refuse un effet qui porterait autre chose. */
const effetEveille = (P, e) => !e.attend || (P.actif === e.attend.j && P.tour > e.attend.apres);

FORGE_API.RepeatEach.gen = (g => function* (P, t, env) {
  if (t.NextTurnForEachPlayer !== 'True') return yield* g(P, t, env);
  const avant = new Set((P.effets || []).map(e => e.id));
  const r = yield* g(P, t, env);
  (P.effets || []).filter(e => !avant.has(e.id)).forEach(e => { e.fin = 'finProchainTour'; e.attend = {j: e.ctrl, apres: P.tour}; });
  P.ver++;
  return r;
})(FORGE_API.RepeatEach.gen);
FORGE_API.RepeatEach.prepare = (p => function (t, op) {
  if (t.NextTurnForEachPlayer !== 'True') return p.call(this, t, op);
  const s = op.face && op.face.svars[t.RepeatSubAbility], u = s && forgeTable(s);
  const dort = u && forgeApi(u) === 'Effect' && u.EffectOwner === 'Remembered' && !u.Duration && !u.Triggers && !u.ReplacementEffects && !u.SubAbility;
  return !!dort && !!t.RepeatPlayers && p.call(this, t, op);
})(FORGE_API.RepeatEach.prepare);
forgeSait('param', 'RepeatEach.NextTurnForEachPlayer');

statiquesEnJeu = (g => function (P) {
  const r = g(P);
  return (P.effets || []).some(e => e.attend) ? r.filter(x => x.src.zone !== 'effet' || effetEveille(P, x.src)) : r;
})(statiquesEnJeu);

/* Le réveil change ce que les statiques valent : la version de l'état monte,
   pour que les relevés gardés en mémoire se refassent. */
debutDuTour = (g => function (P) {
  g(P);
  if ((P.effets || []).some(e => e.attend)) P.ver++;
})(debutDuTour);
