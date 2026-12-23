/* =====================================================================
   js/forge/cartes/forgeDerniersA.js — Lot F361 : ce qu'une seule carte demandait encore, I

   Les dernières cartes que le moteur ne jouait pas entières butent chacune
   sur un paramètre qui ne sert qu'à elle. Elles sont réunies ici par ce
   que le paramètre touche :
   - des permanents qui changent en arrivant, ou que l'on copie, camoufle
     et rend face cachée (Arbiter of the Ideal, Zndrsplt's Judgment, Become
     Anonymous, Death in Heaven) ;
   - ce qu'un joueur autre que celui qui lance décide (Game of Chaos,
     Mogg Assassin, Crashing Boars, Merseine) ;
   - des coûts qui montent (Loreseeker's Stone, Mavinda) ;
   - des dégâts et des marqueurs dont la suite dépend (Serpentine Spike,
     Soulfire Eruption, Ill-Timed Explosion, Orcish Catapult).
   ===================================================================== */

/* —— Ce qui arrive sur le champ ————————————————————————————————————— */

/* « That permanent is an enchantment in addition to its other types » (Arbiter of the Ideal). */
etendEffet('Dig', ['StaticEffect'], null, animeRevenus);

/* « Each friend creates a token that's a copy of a creature they control » (Zndrsplt's Judgment) : c'est lui qui choisit le modèle. */
FORGE_API.CopyPermanent.gen = (g => function* (P, t, env) {
  const j = t.Chooser ? forgeDefinis(P, t.Chooser, env).map(x => joueurDe(x)).find(x => x != null) : null;
  yield* g(P, t, j == null ? env : {...env, ctrl: j});
})(FORGE_API.CopyPermanent.gen);
forgeSait('param', 'CopyPermanent.Chooser');

/* « Creatures played by your opponents enter tapped » (Uphill Battle) : jouée, donc venue de la pile ; `entreeEngageeParAutre()`
   (js/forge/regles/forgeRemplacements.js) le juge. */
const CAUSE_JOUEE_ADVERSE = 'LandAbility.OppCtrl,Spell.wasCast+Permanent+CastSa Spell.OppCtrl';
forgeValeurs('Moved.ValidCause', (avant => v => avant.includes(v) || v === CAUSE_JOUEE_ADVERSE)(FORGE_VALEURS['Moved.ValidCause']));

/* Camoufler plusieurs cartes : elles entrent engagées (Become Anonymous), et dans un ordre que personne ne suit. */
FORGE_API.Cloak.gen = (g => function* (P, t, env) {
  if (t.Shuffle !== 'True' && t.Tapped !== 'True') return yield* g(P, t, env);
  const avant = new Set(P.champ);
  if (t.Shuffle === 'True') melangeHasard(P.rng, env.ctx.memo);
  yield* g(P, t, env);
  if (t.Tapped === 'True') P.champ.filter(id => !avant.has(id)).forEach(id => { obj(P, id).engage = true; P.ver++; });
})(FORGE_API.Cloak.gen);
forgeSait('param', 'Cloak.Shuffle', 'Cloak.Tapped', 'TargetOnly.Origin');

/* « Return all creature cards exiled with ~ face down. They're 2/2 Cyberman artifact creatures » (Death in Heaven). */
FORGE_API.ChangeZoneAll.gen = (g => function* (P, t, env) {
  if (t.FaceDown !== 'True' || t.Destination !== 'Battlefield') return yield* g(P, t, env);
  const zones = String(t.Origin || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]).filter(Boolean);
  for (const o of zones.flatMap(z => objetsZone(P, z)).filter(x => forgeValideObjet(P, x, t.ChangeType || 'Card', env.src, env.ctrl, env))) {
    const n = yield* metEnJeu(P, o.id, t.GainControl === 'True' ? env.ctrl : o.prop, {faceCachee: true}), no = n != null && obj(P, n);
    if (no && no.faceCachee) metFaceCachee(P, no, forgeNombre(P, t.FaceDownPower || 2, env), forgeNombre(P, t.FaceDownToughness || 2, env), t.FaceDownSetType);
  }
})(FORGE_API.ChangeZoneAll.gen);
forgeSait('param', 'ChangeZoneAll.FaceDown', 'ChangeZoneAll.FaceDownPower', 'ChangeZoneAll.FaceDownToughness', 'ChangeZoneAll.FaceDownSetType', 'ChangeZoneAll.OptionQuestion');

/* —— Un autre décide ————————————————————————————————————————————————— */

/* « Then that player may have you flip again » (Game of Chaos) : le perdant du dernier jet dit si l'on recommence. */
FORGE_API.Repeat.gen = (g => function* (P, t, env) {
  if (!t.RepeatOptionalDecider) return yield* g(P, t, env);
  for (let k = 0; k < 20 && !P.fin; k++) {
    if (k) {
      const j = forgeDefinis(P, t.RepeatOptionalDecider, env).map(x => joueurDe(x)).find(x => x != null);
      if (j == null || (yield* choisitUn(P, j, [msg('qv.arreter'), msg('qv.recommencer')], msg('q.recommencer'), 0, env.ctx.source)) !== 1) return;
    }
    yield* joueSous(P, env, t.RepeatSubAbility);
  }
})(FORGE_API.Repeat.gen);
forgeSait('param', 'Repeat.RepeatOptionalDecider');

/* « … and target creature of that player's choice » (Mogg Assassin) : le contrôleur de la cible déjà prise. */
adversaireChoisisseur = (g => function* (P, j, src, sl, extra, choix) {
  if (!sl || sl.choisisseur !== 'ParentTargetedController') return yield* g(P, j, src, sl, extra, choix);
  const x = [].concat(...(choix || [])).map(c => typeof c === 'number' ? obj(P, c) : c).filter(Boolean).pop();
  return x ? (x.j != null ? x.j : x.ctrl) : j;
})(adversaireChoisisseur);
forgeValeurs('TargetOnly.TargetingPlayer', ['Player.Opponent', 'Opponent', ...CHOISISSEURS_DESIGNES, 'ParentTargetedController']);

/* « Defending player chooses an untapped creature they control. That creature blocks ~ » (Crashing Boars). */
FORGE_API.MustBlock.gen = (g => function* (P, t, env) {
  if (!t.Choices) return yield* g(P, t, env);
  const j = forgeDefinis(P, t.Chooser || 'You', env).map(x => joueurDe(x)).find(x => x != null);
  if (j == null) return;
  const ids = objetsZone(P, 'champ').filter(o => o.ctrl === j && forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  const [id] = yield* choisitCartes(P, j, ids, 1, msg('qv.choisir'), 'cartes', 1);
  if (id != null) obj(P, id).bloqueForce = {tour: P.tour, attaquant: env.src && !env.src.lki ? env.src.id : null};
})(FORGE_API.MustBlock.gen);
forgeSait('param', 'MustBlock.Choices', 'MustBlock.Chooser');

/* « Choose the chosen card's controller » (Dawnbreak Reclaimer) : une désignation, là où l'on attend un filtre de joueur. */
forgeValideJoueur = (g => function (P, j, v, ctrl, env) {
  return v === 'ChosenCardController' ? forgeDefinis(P, v, env).some(x => x.j === j) : g(P, j, v, ctrl, env);
})(forgeValideJoueur);
forgeSait('filtre', 'ChosenCardController');

/* « You choose a nonland card name from among them » (Alhammarret) : un nom parmi les cartes désignées, non parmi toutes celles de la partie. */
FORGE_API.NameCard.gen = (g => function* (P, t, env) {
  if (!t.ChooseFromDefinedCards) return yield* g(P, t, env);
  const j = joueursForge(P, t, env)[0];
  const noms = [...new Set(forgeDefinis(P, t.ChooseFromDefinedCards, env).filter(o => o && o.j == null &&
    forgeValideObjet(P, o, t.ValidCards || 'Card', env.src, env.ctrl, env)).map(o => o.def.nom))];
  if (j == null || !noms.length) return;
  const i = yield* choisitUn(P, j, noms, msg('q.nommerCarte'), 0, env.ctx.source);
  choixDe(P, env.src).nom = noms[i];
  jn(P, 'jn.nomme', {jo: P.joueurs[j].nom, nom: noms[i]});
})(FORGE_API.NameCard.gen);
forgeSait('param', 'NameCard.ChooseFromDefinedCards');

/* « Exchange control of ~ and that spell » (Perplexing Chimera) : chacun reçoit ce que l'autre avait, ou rien ne bouge. */
FORGE_API.ControlSpell.prepare = (p => function (t, op) { return t.Mode === 'Exchange' || p.call(this, t, op); })(FORGE_API.ControlSpell.prepare);
FORGE_API.ControlSpell.gen = (g => function* (P, t, env) {
  if (t.Mode !== 'Exchange') return yield* g(P, t, env);
  const moi = env.src && obj(P, env.src.id), o = objetsForge(P, t, env, 'Targeted').find(x => x && x.zone === 'pile'), it = o && P.pile.find(x => x.id === o.id);
  if (!it || !moi || moi.zone !== 'champ' || moi.ctrl === it.ctrl) return;
  const autre = it.ctrl;
  it.ctrl = o.ctrl = moi.ctrl;
  moi.ctrl = autre; moi.pret = false;
  P.ver++;
  jn(P, 'jn.prendControle', {jo: P.joueurs[it.ctrl].nom, carte: o.def.nom});
  if (t.Remember === 'True') [moi, o].forEach(x => retiensForge(env.ctx, x.id));
})(FORGE_API.ControlSpell.gen);
forgeSait('param', 'ControlSpell.Remember');

/* —— Des coûts qui montent ——————————————————————————————————————————— */

/* « This ability costs {1} more to activate for each card in your hand » (Loreseeker's Stone). */
const COUT_ENCHANTEE = 'Mana<0\\EnchantedCost>';
capaciteForge = (g => function (def, face, t, jetons) {
  const n = def.capacites.length, ok = g(def, face, t.Cost === COUT_ENCHANTEE ? {...t, Cost: '0'} : t, jetons);
  /* « Pay enchanted creature's mana cost » (Merseine) : un coût qui se lit sur la créature au moment de payer. */
  if (ok && t.Cost === COUT_ENCHANTEE && def.capacites.length === n + 1) def.capacites[n].coutEnchantee = true;
  if (ok && t.RaiseCost && def.capacites.length === n + 1) Object.assign(def.capacites[n], {rencherit: t.RaiseCost, faceCout: face});
  return ok;
})(capaciteForge);
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k), h = k.coutEnchantee && obj(P, o.att);
  if (h && h.def.cout) return {...r, cout: {...r.cout, mana: {...h.def.cout}}};
  if (!k.rencherit || !r.cout || !r.cout.mana) return r;
  const n = forgeNombre(P, k.rencherit, {face: k.faceCout, ctx: {cibles: [], memo: [], memoJ: [], x: 0}, src: o, ctrl: j, op: {}});
  const m = r.cout.mana;
  return n > 0 ? {...r, cout: {...r.cout, mana: {...m, generique: m.generique + n, total: m.total + n}}} : r;
})(capaciteReduite);
forgeSait('param', 'Draw.RaiseCost');

/* « That spell costs {8} more to cast if it doesn't target a creature you control » (Mavinda). */
reductionParCibles = (g => function (P, j, o, effets) {
  let n = g(P, j, o, effets);
  const cibles = [].concat(...effets.map(ef => [].concat(...ef.cibles))).map(c => typeof c === 'number' ? obj(P, c) : c).filter(Boolean);
  for (const {src, s} of statiquesEnJeu(P)) {
    const t = s.t;
    if (s.s !== 'forge' || t.Mode !== 'RaiseCost' || t.UnlessValidTarget !== 'True' || (t.Activator === 'You' && j !== src.ctrl)) continue;
    const env = envCout(src, s);
    if (t.ValidCard && !forgeValideObjet(P, o, t.ValidCard, src, src.ctrl, env)) continue;
    if (!cibles.some(c => c.j == null && forgeValideObjet(P, c, t.ValidTarget, src, src.ctrl, env, true))) n -= forgeNombre(P, t.Amount || 1, env);
  }
  return n;
})(reductionParCibles);
forgeSait('param', 'RaiseCost.UnlessValidTarget');

/* —— Des dégâts, et ce qui les suit ————————————————————————————————— */

/* « If a creature dealt damage this way would die this turn, exile it instead » (Serpentine Spike) : les trois cibles de la chaîne. */
FORGE_API.DamageResolve.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.RememberDamaged !== 'True') return;
  const l = ciblesDeLaChaine(P, env).filter(o => o.j == null && o.zone === 'champ' && o.bless > 0);
  l.forEach(o => { retiensForge(env.ctx, o.id); if (t.ReplaceDyingDefined === 'Remembered') o.exilSiMeurt = P.tour; });
})(FORGE_API.DamageResolve.gen);
forgeSait('param', 'DamageResolve.RememberDamaged', 'DamageResolve.ReplaceDyingDefined');

/* « For each of them, exile the top card of your library » (Soulfire Eruption) : la boucle prend aussi les permanents visés. */
FORGE_API.RepeatEach.gen = (g => function* (P, t, env) {
  const l = t.RepeatTargeted === 'True' ? ciblesForge(P, env, false) : [];
  if (!l.some(x => x.j == null)) return yield* g(P, t, env);
  const {memo, memoJ} = env.ctx;
  try {
    for (const x of l) {
      env.ctx.memo = x.j == null ? [x.id] : []; env.ctx.memoJ = x.j != null ? [x.j] : [];
      yield* joueSous(P, env, t.RepeatSubAbility);
      if (P.fin) return;
    }
  } finally { Object.assign(env.ctx, {memo, memoJ}); }
})(FORGE_API.RepeatEach.gen);
etendEffet('Dig', ['ImprintRevealed'], (P, t) => t.ImprintRevealed === 'True' ? {...t, Imprint: 'True'} : t, null);

/* « You may discard two cards. When you do, … the greatest mana value among those cards » (Ill-Timed Explosion). */
paieUnlessForge = (g => function* (P, t, env) {
  if (t.RememberDiscarded !== 'True') return yield* g(P, t, env);
  const main = P.joueurs[env.ctrl].main.slice(), paye = yield* g(P, t, env);
  if (paye) main.filter(id => !P.joueurs[env.ctrl].main.includes(id)).forEach(id => retiensForge(env.ctx, suit(P, id)));
  return paye;
})(paieUnlessForge);
exprEtendue = (g => function (P, tete, q, env) { return g(P, tete === 'TriggerRemembered' ? 'Remembered' : tete, q, env); })(exprEtendue);
forgeSait('param', 'ImmediateTrigger.RememberDiscarded');
forgeSait('expr', 'TriggerRemembered$GreatestCardManaCost');

/* « Randomly distribute X -0/-1 counters among a random number of random target creatures » (Orcish Catapult). */
emplacementForge = (g => function (t, face) {
  const sl = g(t, face);
  if (sl && t.RandomNumTargets === 'True') Object.assign(sl, {nombreAuHasard: true, xCibles: true, maxExpr: 'X', maxFace: face});
  return sl;
})(emplacementForge);
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (t.DividedRandomly !== 'True') return yield* g(P, t, env);
  const l = ciblesForge(P, env, false).filter(o => o.j == null && o.zone === 'champ' && !o.lki);
  if (!l.length) return;
  const parts = l.map(() => 1);
  for (let k = forgeNombre(P, t.CounterNum || 1, env) - l.length; k > 0; k--) parts[entierHasard(P.rng, l.length)]++;
  l.forEach((o, i) => poseMarqueurs(P, o, genreMarqueur(t.CounterType), parts[i], env.src));
})(FORGE_API.PutCounter.gen);
forgeSait('param', 'PutCounter.TargetsAtRandom', 'PutCounter.RandomNumTargets', 'PutCounter.DividedRandomly');

/* —— Attaquer si possible, rester déphasé ———————————————————————————— */

/* « That creature attacks this turn if able » (Norritt) : la statique écrite pour la cible lui est prêtée jusqu'à la fin du tour. */
FORGE_API.TargetOnly.prepare = (p => function (t, op) { return (!t.staticAbilities || accordeAnimation(t, op)) && (!p || p.call(this, t, op)); })(FORGE_API.TargetOnly.prepare);
FORGE_API.TargetOnly.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.staticAbilities) animeForge(P, ciblesForge(P, env, false), {staticAbilities: t.staticAbilities}, env);
})(FORGE_API.TargetOnly.gen);
forgeSait('param', 'TargetOnly.staticAbilities');

/* « Until the end of your next turn, they can't phase in » (Teferi, Timeless Voyager) : le terme se compte en tours de son auteur ;
   passé ce terme, l'entrée redevient ordinaire et revient au dégagement suivant de son contrôleur. */
FORGE_API.Phases.gen = (g => function* (P, t, env) {
  if (t.RememberValids !== 'True') return yield* g(P, t, env);
  yield* g(P, {...t, RememberValids: undefined, RememberAffected: 'True'}, env);
})(FORGE_API.Phases.gen);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.Duration !== 'UntilTheEndOfYourNextTurn' || phaseSelonHote(t, env.face || {}) !== 'untap') return;
  (P.horsPhase || []).filter(e => env.ctx.memo.includes(e.id)).forEach(e => { e.hote = null; e.jusqua = {j: env.ctrl, tours: P.joueurs[env.ctrl].tours + 1}; });
})(FORGE_API.Effect.gen);
phasesEntrent = (g => function (P) {
  (P.horsPhase || []).forEach(e => {
    const s = e.jusqua && P.joueurs[e.jusqua.j];
    if (s && (s.elimine || s.tours > e.jusqua.tours || (s.tours === e.jusqua.tours && P.actif !== e.jusqua.j))) { e.fixe = false; e.jusqua = null; }
  });
  g(P);
})(phasesEntrent);
forgeSait('param', 'Phases.RememberValids');
