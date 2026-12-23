/* =====================================================================
   js/forge/cartes/forgeUniquesP.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesO.js

   Lot F240 :
   - la taxe d'attaque qui n'est pas du mana (`CantAttackUnless` avec
     `Sac<1/Land>`, `Return<1/Enchantment>`) : Exalted Dragon, Leviathan,
     Floodtide Serpent, Flooded Woodlands, Reclamation. Chaque attaquant
     taxé la paie à la déclaration, ou reste à terre ;
   - « cards in graveyards can't be the targets of spells or abilities »
     (Ground Seal, Silent Gravestone) : `CantTarget` avec `AffectedZone`.

   Lot F241 :
   - « can't attack alone » et « doesn't untap » accordés par une statique
     (Sightless Brawler, Pipsqueak, Stunning Strike), dans js/forge/regles/forgeStatiques.js ;
   - la créature non-jeton qui entre sans avoir été lancée part en exil
     (Containment Priest, Mistcaller).

   Lot F242 :
   - la réduction d'une famille de capacités (Exhaust, mise sous tension,
     vantardise), et celle du dash (js/forge/regles/forgeReductionVariante.js) ;
   - l'animation qui dure tant que la source reste engagée (Blackstaff of
     Waterdeep), ou jusqu'au prochain entretien.

   Lot F243 :
   - la permission de tout joueur (Aluren), qui n'ouvre aucune zone, et le
     flash qu'elle porte hors de sa phase principale ;
   - le sort lancé avec kicker, ou pour son coût de warp (Verazol, Cantor).

   Lot F244 : « after blockers are declared » (Aleatory, Curtain of Light),
   et les destinations exclues d'un changement de zone (Mathas, Hallow).
   ===================================================================== */

/* —— La taxe d'attaque en permanents ————————————————————————————————— */

const TAXE_ATTAQUE_PERMANENTS = /^(Sac|Return|tapXType)<\d+\/[^>]+>$/;
/* Le coût lisible d'une taxe en permanents, ou rien. */
function taxeEnPermanents(t) {
  if (!TAXE_ATTAQUE_PERMANENTS.test(String(t.Cost || '').trim())) return null;
  const c = coutForge(t.Cost);
  return c && c.cout && !(c.cout.mana && c.cout.mana.total) ? c.cout : null;
}

statiqueTenable = (g => function (t) {
  if (t.Mode === 'CantAttackUnless' && taxeEnPermanents(t)) return g({...t, Cost: '1'});
  return g(t);
})(statiqueTenable);

/* Les coûts en permanents qui frappent cet attaquant. */
function taxesPermanentsDe(P, o, def) {
  const l = [];
  for (const x of statiquesMode(P, 'CantAttackUnless')) {
    const t = x.s.t, c = taxeEnPermanents(t), env = envStatique(x.src, x.s);
    if (c && objetOuRien(P, o, t.ValidCard, x.src, env) && defenseurVise(P, def, t.Target, x.src, env) && conditionForge(P, t, env)) l.push(c);
  }
  return l;
}

paieTaxesAttaque = (g => function* (P, j, choisis) {
  yield* g(P, j, choisis);
  for (const [id, def] of [...choisis]) {
    const o = obj(P, id);
    for (const c of o ? taxesPermanentsDe(P, o, def) : []) {
      if (!choisis.has(id)) break;
      if (!coutAutrePossible(P, j, o, c)) { choisis.delete(id); break; }
      const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.coutAttaque', {carte: nomObj(P, id)}), source: id, extra: {taxeAttaque: 1}});
      if (r !== 1) { choisis.delete(id); break; }
      yield* paieAutre(P, j, o, c);
    }
  }
  /* Un attaquant sacrifié pour payer la taxe d'un autre n'attaque plus. */
  for (const id of [...choisis.keys()]) if (!obj(P, id) || obj(P, id).zone !== 'champ') choisis.delete(id);
})(paieTaxesAttaque);

/* —— Ce qui ne peut être ciblé hors du champ ————————————————————————— */

/* Une statique de zone ne parle que des cartes de cette zone : sur le champ, elle n'interdit rien. */
statiqueTenable = (g => function (t) {
  if (t.Mode === 'CantTarget' && t.AffectedZone) return zonesCibleInterdite(t).every(z => z) && g({...t, AffectedZone: undefined});
  return g(t);
})(statiqueTenable);
forgeSait('param', 'CantTarget.AffectedZone');
/* Les zones où une statique `CantTarget` protège : le champ si elle n'en dit rien (Tomik en nomme deux). */
function zonesCibleInterdite(t) { return t.AffectedZone ? String(t.AffectedZone).split(',').map(z => ZONES_FORGE[z.trim()]) : ['champ']; }

/* —— Entrer sans avoir été lancée ——————————————————————————————————— */

/* « If a nontoken creature would enter and it wasn't cast, exile it instead » (Containment Priest, Mistcaller). Le jeton
   naît sans passer par l'entrée commune (`metEnJeu()`) : seul un filtre qui les écarte (`!token`) se lit. */
formeRemplacement = (g => function (face, r) {
  const f = g(face, r);
  if (f || r.Event !== 'Moved' || r.Destination !== 'Battlefield' || r.Origin || !/!token/.test(r.ValidCard || '') || /\bSelf\b/.test(r.ValidCard)) return f;
  if (r.ActiveZones && r.ActiveZones !== 'Battlefield') return f;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'ChangeZone' && w.Defined === 'ReplacedCard' && w.Destination === 'Exile' && (!w.Origin || w.Origin === 'All') && !w.SubAbility ? 'entreeExilee' : f;
})(formeRemplacement);

metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id);
  const x = o && remplacementsEnJeu(P).find(({src, r}) => r.forme === 'entreeExilee' && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true));
  if (!x) return yield* g(P, id, ctrl, opts);
  deplace(P, id, 'exil');
  jn(P, 'jn.exile', {carte: o.def.nom});
  return null;
})(metEnJeu);

/* —— F242 : la réduction d'une famille de capacités —————————————————— */

/* « Exhaust abilities of other permanents you control cost {2} less » (Boom Scholar), et de même les capacités de mise
   sous tension (Hulk) et de vantardise (Dragonkin Berserker) : la famille se lit sur la capacité elle-même. */
const FAMILLES_CAPACITE = ['Exhaust', 'PowerUp', 'Boast'];
const familleDe = (k, nom) => !!(k && k.effet && k.effet.ops[0] && k.effet.ops[0].t && k.effet.ops[0].t[nom] === 'True');
const FAMILLE_VISEE = new RegExp('^Activated\\.(' + FAMILLES_CAPACITE.join('|') + ')$');

capacitesLisibles = (g => function (t) {
  return FAMILLE_VISEE.test(t.ValidSpell || '') && /^(ReduceCost|RaiseCost)$/.test(t.Mode) && !t.Cost && !t.ValidTarget ? true : g(t);
})(capacitesLisibles);

viseCapacite = (g => function (P, t, src, j, o, k) {
  const m = FAMILLE_VISEE.exec(t.ValidSpell || '');
  if (!m) return g(P, t, src, j, o, k);
  return familleDe(k, m[1]) && g(P, {...t, ValidSpell: 'Activated'}, src, j, o, k);
})(viseCapacite);

/* —— Animer tant que la source reste engagée ——————————————————————— */

/* « Becomes a 4/4 artifact creature for as long as The Blackstaff of Waterdeep remains tapped » (Hedge Whisperer aussi) :
   l'animation tombe quand l'hôte se dégage ou quitte le champ. « Until your next upkeep » (Xenic Poltergeist) se lit
   comme le prochain tour : rien ne se joue pendant le dégagement qui les sépare. */
finAnimation = (g => function (t) {
  return t.Duration === 'UntilUntaps' ? 'hoteDegage' : t.Duration === 'UntilYourNextUpkeep' ? 'prochainTour' : g(t);
})(finAnimation);
for (const api of ['Animate', 'AnimateAll']) FORGE_API[api].prepare = (p => (t, op) =>
  p(/^(UntilUntaps|UntilYourNextUpkeep)$/.test(t.Duration || '') ? {...t, Duration: 'Permanent'} : t, op))(FORGE_API[api].prepare);
degageObjet = (g => function (P, o) {
  const avait = !!o && o.engage;
  g(P, o);
  if (avait && !o.engage) leveDureesObjets(P, a => a.fin === 'hoteDegage' && a.hote === o.id);
})(degageObjet);
hotePart = (g => function (P, id) {
  g(P, id);
  leveDureesObjets(P, a => a.fin === 'hoteDegage' && a.hote === id);
})(hotePart);

/* —— F243 : la permission de tout joueur ———————————————————————————— */

/* « Any player may cast creature spells with mana value 3 or less without paying their mana cost » (Aluren) : chacun pour
   ses propres cartes. `MayPlayDontGrantZonePermissions$` dit que la permission n'ouvre aucune zone : elle ne vaut que là
   d'où l'on lance déjà, la main et la zone de commandement. */
joueurDuPermis = (g => function (P, x, o, j) {
  return x.s.t.MayPlayPlayer === 'Player' ? o.prop === j : g(P, x, o, j);
})(joueurDuPermis);
statiquesPermis = (g => function (P) {
  return g(P).map(x => x.s.t.MayPlayDontGrantZonePermissions !== 'True' ? x
    : {...x, s: {...x.s, t: {...x.s.t, AffectedZone: String(x.s.t.AffectedZone || '').split(',').filter(z => /^(Hand|Command)$/.test(z.trim())).join(',')}}});
})(statiquesPermis);
statiqueTenable = (g => function (t) {
  return g(t.MayPlay && t.MayPlayPlayer === 'Player' ? {...t, MayPlayPlayer: 'CardOwner'} : t);
})(statiqueTenable);
/* Hors de sa phase principale, la main n'est regardée que si un flash est possible : la permission qui le porte en est un. */
flashPossible = (g => function (P, j) {
  return g(P, j) || (statiquesPermis(P).some(x => x.s.t.MayPlayWithFlash === 'True') &&
    P.joueurs[j].main.some(id => { const px = permisDeJouer(P, j, obj(P, id)); return !!px && px.s.t.MayPlayWithFlash === 'True'; }));
})(flashPossible);

/* « Whenever you cast a kicked spell » (Verazol), « when you cast a spell for its warp cost » (Cantor of the Refrain) :
   la façon de lancer reste sur le sort (`varianteLance`, js/jeu/jeuActions.js). */
const SA_VARIANTES = {'Spell.Kicked': 'kicker', 'Spell.Warp': 'warp'};
saLisible = (g => function (v) { return !!SA_VARIANTES[v] || g(v); })(saLisible);
saValide = (g => function (P, v, e, s, env) {
  if (!SA_VARIANTES[v]) return g(P, v, e, s, env);
  const o = obj(P, e.id);
  return !!o && (o.varianteLance === SA_VARIANTES[v] || (v === 'Spell.Kicked' && !!o.kicked));
})(saValide);

/* —— F244 : après les bloqueurs, et les zones exclues ———————————————— */

/* « Cast this spell only during the declare blockers step, after blockers are declared » : le moteur ne donne la priorité
   dans cette étape qu'une fois les bloqueurs déclarés (js/jeu/jeuTour.js) ; la fenêtre `ActivationPhases$` suffit. */
FORGE_COMMUNS.add('ActivationAfterBlockers');
forgeSait('param', 'ActivationAfterBlockers');

/* « Leaves the battlefield for anywhere but the graveyard » (Mathas, Hallow) : `ExcludedDestinations$`. */
FORGE_MODES.ChangesZone = (j => (P, t, e, s, env) => j(P, t, e, s, env) &&
  (!t.ExcludedDestinations || !(e.t === 'zone' ? t.ExcludedDestinations.split(',').some(z => ZONES_FORGE[z.trim()] === e.vers)
    : t.ExcludedDestinations.split(',').some(z => z.trim() === 'Battlefield'))))(FORGE_MODES.ChangesZone);
forgeSait('param', 'ChangesZone.ExcludedDestinations');

/* —— F245 : finir la phase de combat ———————————————————————————————— */

/* « Cast only during combat » : `ConditionPhases$ BeginCombat->EndCombat`, une plage comme celles d'`ActivationPhases$`. */
conditionForge = (g => function (P, t, env) {
  if (!t.ConditionPhases || !/->/.test(t.ConditionPhases)) return g(P, t, env);
  return dansPhases(P, t.ConditionPhases) && g(P, {...t, ConditionPhases: undefined}, env);
})(conditionForge);

/* « End the combat phase » (Mandate of Peace, Merciful Mandate) : attaquants et bloqueurs quittent le combat, tout ce
   qui est sur la pile part en exil, ce sort compris, et les étapes de combat qui restent n'ont pas lieu. */
forgeEffet('EndCombatPhase', ['Optional'], function* (P, t, env) {
  if (!dansPhases(P, 'BeginCombat->EndCombat')) return;
  if (t.Optional === 'True' && (yield question(P, env.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.finirCombat'), source: env.ctx.source})) !== 1) return;
  for (const it of P.pile.splice(0)) if (it.sort && obj(P, it.id)) deplace(P, it.id, 'exil');
  if (env.src && env.src.zone === 'pile') env.src.exilApres = true;
  if (P.combat) { P.combat.attaquants.clear(); P.combat.bloqueurs.clear(); P.combat.bloquesPar.clear(); }
  P.combatFini = true; P.sansCombat = true; P.ver++;
  jn(P, 'jn.combatFini', {});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
declareAttaquants = (g => function* (P) {
  if (P.combatFini) { P.combat = null; return 0; }
  return yield* g(P);
})(declareAttaquants);
finCombat = (g => function (P) { g(P); P.combatFini = false; })(finCombat);

/* —— F246 : la carte révélée pour payer ————————————————————————————— */

/* « As an additional cost, reveal a creature card from your hand » se payait sans choix : la carte révélée compte pour la
   suite (Disaster Radius, Living Destiny : « the revealed card's mana value »). Le coût la garde (`coutPaye.reveles`). */
paieAutre = (g => function* (P, j, o, c) {
  if (c.revele && typeof c.revele.n === 'number') {
    const ids = P.joueurs[j].main.filter(id => id !== o.id && correspond(P, obj(P, id), c.revele.desc, o, j));
    const pris = yield* choisitCartes(P, j, ids, c.revele.n, msg('qv.reveler'), undefined, c.revele.n);
    P.coutPaye = {...(P.coutPaye || {}), reveles: pris};
    if (pris.length) jn(P, 'jn.revele', {jo: P.joueurs[j].nom, cartes: pris.map(id => nomObj(P, id)).join(', ')});
  }
  return yield* g(P, j, o, c);
})(paieAutre);
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'Revealed' || q !== 'CardManaCost') return g(P, tete, q, env);
  const cp = (env.ctx && env.ctx.coutPaye) || (env.src && env.src.lance && env.src.lance.coutPaye) || {};
  return (cp.reveles || []).map(id => obj(P, id)).filter(Boolean).reduce((s, x) => s + mvDe(x), 0);
})(exprEtendue);
forgeSait('expr', 'Revealed$CardManaCost');

/* —— F247 : des pièces comptées, un choix secret ———————————————————— */

/* « Flip three coins. For each flip you win, create a Goblin » (Goblin Traprunner, Yusri) : `Amount$ | RememberNumber$ Wins`.
   Les pièces se lancent toutes, puis chaque sous-capacité joue une fois avec son compte (`Wins`, `Losses`), la victoire
   gardée en mémoire (`Count$RememberedNumber`). */
FORGE_API.FlipCoin.gen = (g => function* (P, t, env) {
  if (!t.Amount || t.RememberNumber !== 'Wins') return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount, env);
  let gagnees = 0;
  for (let k = 0; k < n; k++) {
    const gagne = pieceGagnee(P, env.ctrl);
    if (gagne) gagnees++;
    emet(P, {t: 'piece', joueur: env.ctrl, gagne});
  }
  jn(P, 'jn.pieces', {n, faces: gagnees});
  Object.assign(varsDe(env.ctx), {Wins: gagnees, Losses: n - gagnees});
  env.ctx.nombre = gagnees;
  if (gagnees > 0 && t.WinSubAbility) yield* joueSous(P, env, t.WinSubAbility);
  if (n - gagnees > 0 && t.LoseSubAbility) yield* joueSous(P, env, t.LoseSubAbility);
})(FORGE_API.FlipCoin.gen);
FORGE_API.FlipCoin.prepare = (p => (t, op) => t.Amount && t.RememberNumber === 'Wins' && !t.HeadsSubAbility && !t.TailsSubAbility
  ? sousEffets(op, [t.WinSubAbility, t.LoseSubAbility]) : p(t, op))(FORGE_API.FlipCoin.prepare);
forgeSait('param', 'FlipCoin.RememberNumber');

/* « Secretly choose » : le moteur ne montre pas le choix d'un joueur à l'autre avant qu'il serve ; le secret ne change rien. */
forgeSait('param', 'ChooseCard.Secretly');
