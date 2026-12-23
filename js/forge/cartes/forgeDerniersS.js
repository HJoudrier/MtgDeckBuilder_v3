/* =====================================================================
   js/forge/cartes/forgeDerniersS.js — Le tour à l'envers, le destin partagé et les visages d'emprunt

   Lot F371, suite de js/forge/cartes/forgeDerniersR.js :
   - Topsy Turvy : les phases, puis les tours, à rebours ;
   - Shared Fate : une pioche prend le dessus d'une bibliothèque adverse ;
   - Vesuvan Shapeshifter : une copie jusqu'à ce qu'il se cache ;
   - Spellweaver Volute : l'aura d'un éphémère de cimetière ;
   - Harrowing Swarm, Bamboozling Beeble, Vedalken Squirrel-Whacker ;
   - Indulge // Excess, Gut et Karlach (Specialize).
   ===================================================================== */

FORGE_REECRITURES.push(
  [/^SVar:DBChooseOpp:DB\$ ChoosePlayer \| Defined\$ ReplacedPlayer \|.*OpponentOf ReplacedPlayer\b.*$/m, 'SVar:DBChooseOpp:DB$$ DestinPartage'],
  /* Vesuvan Shapeshifter : la même copie, en entrant ou en se retournant. */
  [/^SVar:DBCopy:DB\$ Clone \| Choices\$ Creature\.Other \| AddTriggers\$ VesShapeUpkeepTrig\b.*$/m,
    'SVar:DBCopy:DB$$ Clone | Choices$$ Creature.Other | AddTriggers$$ VesShapeUpkeepTrig\nSVar:DBCopyUp:DB$$ VisageEmprunte | Choices$$ Creature.Other | AddTriggers$$ VesShapeUpkeepTrig\nK:Visage emprunte'],
  [/^R:Event\$ TurnFaceUp \| ValidCard\$ Card\.Self \| Optional\$ True \| ReplaceWith\$ DBCopy\b/m, 'R:Event$$ TurnFaceUp | ValidCard$$ Card.Self | ReplaceWith$$ DBCopyUp'],
  [/^SVar:DBAnimate:DB\$ AnimateAll \| ValidCards\$ Creature\.faceDown\+YouCtrl \| Zone\$ Battlefield \| staticAbilities\$ ReduceCost\b.*$/m, 'SVar:DBAnimate:DB$$ MeuteCachee'],
  [/^A:AB\$ Effect \| Cost\$ 1 T \| ValidTgts\$ Player \| (?:TgtPrompt\$ [^|]*\| )?ReplacementEffects\$ RigRoll\b.*$/m, 'A:AB$$ PipeLesDes | Cost$$ 1 T | ValidTgts$$ Player'],
  [/^R:Event\$ RollDice \|.*ReplaceWith\$ SwapRoll\b.*$/m, 'K:Echange de des'],
  [/^(A:SP\$ Effect) \| CounterType\$ P1P1 \| CounterNum\$ 3 \| (Triggers\$ TriggerAttacks) \| AddSVar\$ AE/m, '$1 | $2'],
  /* Gut : la carte se choisit parmi celles qu'elle a exilées, et la copie part à la fin du tour. */
  [/DB\$ CopyPermanent \| Choices\$ Card \| Defined\$ ExiledWith \|(.*)AtEOTTrig\$ You_Sacrifice/g, 'DB$$ CopyPermanent | Defined$$ UneExilee |$1AtEOTTrig$$ Sacrifice'],
  /* Karlach : la même capacité, aussi du cimetière. */
  [/^K:Specialize:6:Rage Beyond Death:.*AdditionalActivationZone\$ Graveyard$/m, 'K:Specialize:6\nK:Specialize:6:Rage Beyond Death::ActivationZone$$ Graveyard'],
  [/^(SVar:TrigReturn:DB\$ ChangeZone \| Origin\$ Graveyard \| Destination\$ Battlefield \| Defined\$ TriggeredCard) \| SubAbility\$ DBEffect$/gm,
    '$1 | RememberChanged$$ True | SubAbility$$ DBPerp\nSVar:DBPerp:DB$$ Animate | Defined$$ Remembered | staticAbilities$$ StSansBloc | Duration$$ Perpetual | SubAbility$$ DBOubli\nSVar:StSansBloc:Mode$$ CantBlock | ValidCard$$ Card.Self\nSVar:DBOubli:DB$$ Cleanup | ClearRemembered$$ True'],
  /* « From any zone » : la carte s'est spécialisée au cimetière, et ses autres déclencheurs l'y entendent aussi. */
  [/^(T:Mode\$ Specializes \| ValidCard\$ Card\.Self \|) (Execute\$ Trig(?:Token|Seek|Draw|Pump)\b)/gm, '$1 TriggerZones$$ Battlefield,Graveyard | $2'],
  [/^(SVar:MayPlay:Mode\$ Continuous \| Affected\$ Card\.IsRemembered\+nonLand \|) MayPlayWithoutManaCost\$ True \| AffectedZone\$ Hand/m, '$1 MayPlay$$ True | MayPlayWithoutManaCost$$ True | AffectedZone$$ Hand']
);
const DRAPEAUX_S = {'Visage emprunte': 'visageEmprunte', 'Echange de des': 'echangeDes'};
motCleForge = (g => function (def, k, face, jetons) {
  if (!DRAPEAUX_S[k]) return g(def, k, face, jetons);
  def.params[DRAPEAUX_S[k]] = true;
  return true;
})(motCleForge);
forgeSait('kw', ...Object.keys(DRAPEAUX_S));

/* —— Topsy Turvy ————————————————————————————————————————————————————————— */

/* Les phases s'inversent, pas les étapes de chacune. */
const PHASES_A_REBOURS = ['fin', 'nettoyage', 'principale2', 'debutCombat', 'attaquants', 'bloqueurs', 'initiative', 'degats', 'finCombat', 'principale1', 'degagement', 'entretien', 'pioche'];
forgeStatique('PhaseReversed', ['ValidPlayer'], () => {});
forgeStatique('TurnReversed', ['ValidPlayer'], () => {});
suiteDuTour = (g => function* (P) {
  if (P.iEtape === 0 && statiquesMode(P, 'PhaseReversed').length) P.fileEtapes = PHASES_A_REBOURS.slice();
  yield* g(P);
})(suiteDuTour);
suivantVivant = (g => function (P, i) {
  if (P.nb < 3 || !P.champ || !statiquesMode(P, 'TurnReversed').some(({src, s}) => conditionForge(P, s.t, envStatique(src, s)))) return g(P, i);
  let j = i;
  do j = (j + P.nb - 1) % P.nb; while (P.joueurs[j].elimine && j !== i);
  return j;
})(suivantVivant);

/* —— Shared Fate ————————————————————————————————————————————————————————— */

forgeEffet('DestinPartage', [], function* (P, t, env) {
  const j = env.ctx.evt && env.ctx.evt.remJoueur;
  if (j == null || !env.src) return;
  const l = adversaires(P, j).filter(k => P.joueurs[k].bibliotheque.length);
  if (!l.length) return;
  const k = l[yield* choisitUn(P, j, l.map(x => P.joueurs[x].nom), msg('q.queAdversaire'), 0, env.src.id)], B = P.joueurs[k].bibliotheque;
  const n = deplace(P, B[B.length - 1], 'exil'), c = P.cartes[env.src.cid];
  if (n == null || !c) return;
  obj(P, n).exilePar = j;
  (c.exilees = c.exilees || []).push(n);
  P.ver++;
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
statiqueTenable = (g => function (t) { return g(t.MayPlay && t.MayPlayPlayer === 'Exiler' ? {...t, MayPlayPlayer: 'CardOwner'} : t); })(statiqueTenable);
joueurDuPermis = (g => function (P, x, o, j) { return x.s.t.MayPlayPlayer === 'Exiler' ? o.exilePar === j : g(P, x, o, j); })(joueurDuPermis);

/* —— Vesuvan Shapeshifter ———————————————————————————————————————————————— */

forgeEffet('VisageEmprunte', ['Choices', 'AddTriggers'], function* (P, t, env) {
  if (!objetsZone(P, 'champ').some(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env))) return;
  if ((yield question(P, env.ctrl, 'oui', ['non', 'oui'], {texte: msg('qv.copier'), source: env.ctx.source})) === 1) yield* FORGE_API.Clone.gen(P, {...t, DB: 'Clone'}, env);
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
/* « Until ~ is turned face down » : dessous, c'est la carte qui se cache, pas ce qu'elle imitait. */
metFaceCachee = (g => function (P, o, ...r) {
  const vraie = P.cartes[o.cid].def;
  if (vraie.params.visageEmprunte && o.def !== vraie) { o.def = vraie; o.copie = false; }
  return g(P, o, ...r);
})(metFaceCachee);

/* —— Spellweaver Volute —————————————————————————————————————————————————— */

FORGE_API.Attach.gen = (g => function* (P, t, env) {
  if (t.ChoiceZone !== 'Graveyard') return yield* g(P, t, env);
  const s = env.src && obj(P, env.src.id);
  if (!s || s.zone !== 'champ') return;
  const ids = objetsZone(P, 'cimetiere').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  const [h] = yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.choisirCarte'), 'cartes', 1);
  if (h != null) { s.att = h; P.ver++; }
})(FORGE_API.Attach.gen);
forgeSait('param', 'Attach.ChoiceZone');

/* —— Harrowing Swarm ————————————————————————————————————————————————————— */

forgeEffet('MeuteCachee', [], function* (P, t, env) {
  const l = champDe(P, env.ctrl).filter(o => o.faceCachee && estCreature(o));
  animeForge(P, l, {Duration: 'Permanent'}, env);
  l.forEach(o => { o.retourneMoins = (o.retourneMoins || 0) + 2; });
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: (t, op) => accordeAnimation({Triggers: 'TurnedFaceUp'}, op)});

/* —— Les dés pipés ——————————————————————————————————————————————————————— */

/* Des jets faits d'avance, que le lancer suivant reprend tels quels : le hasard a déjà parlé, il ne reste qu'à en écarter un. */
const JETS_FAITS = new WeakMap();
entierHasard = (g => function (st, n) {
  const l = JETS_FAITS.get(st);
  return l && l.length ? l.shift() - 1 : g(st, n);
})(entierHasard);
forgeEffet('PipeLesDes', [], function* (P, t, env) {
  ciblesForge(P, env, false).filter(c => c && c.j != null).forEach(c => { const J = P.joueurs[c.j]; (J.pipes = (J.pipes || []).filter(x => x.tour === P.tour)).push({tour: P.tour, par: env.ctrl}); });
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
FORGE_API.RollDice.gen = (g => function* (P, t, env) {
  const J = P.joueurs[env.ctrl], pipe = (J.pipes || []).find(x => x.tour === P.tour), n = pipe ? forgeNombre(P, t.Amount || 1, env) : 0;
  if (n < 1) return yield* g(P, t, env);
  J.pipes.splice(J.pipes.indexOf(pipe), 1);
  const faces = forgeNombre(P, t.Sides || 6, env), jets = Array.from({length: n + 1}, () => 1 + entierHasard(P.rng, faces));
  jets.splice(yield* choisitUn(P, pipe.par, jets.map(String), msg('q.ecarterJet', {jo: J.nom}), jets.indexOf(pipe.par === env.ctrl ? Math.min(...jets) : Math.max(...jets)), env.ctx.source), 1);
  JETS_FAITS.set(P.rng, jets);
  try { return yield* g(P, t, env); } finally { JETS_FAITS.delete(P.rng); }
})(FORGE_API.RollDice.gen);

/* « You may exchange one result with this creature's base power or base toughness » : ce que le dé prend, la créature le reçoit. */
modifieJet = (g => function* (P, j, total, faces) {
  let r = yield* g(P, j, total, faces);
  if (faces !== 6) return r;
  /* La créature lance deux dés en entrant : elle n'a encore rien à échanger. */
  for (const o of champDe(P, j).filter(x => x.def.params && x.def.params.echangeDes && (x.anime || []).length)) {
    const base = [...o.anime].reverse(), f = (base.find(a => a.force != null) || {}).force, e = (base.find(a => a.endurance != null) || {}).endurance;
    if (f == null || e == null) continue;
    const k = yield* choisitUn(P, j, [msg('qv.rienFaire'), msg('qv.echangerForce', {n: f}), msg('qv.echangerEndurance', {n: e})], msg('q.echangerJet', {carte: o.def.nom, n: r}), 0, o.id);
    if (!k) continue;
    animeForge(P, [o], {[k === 1 ? 'Power' : 'Toughness']: String(r), Duration: 'Permanent'}, {src: o, ctrl: j, op: {}, ctx: {cibles: [], memo: [], memoJ: []}});
    r = k === 1 ? f : e;
  }
  return r;
})(modifieJet);

/* —— Excess, Gut ————————————————————————————————————————————————————————— */

/* « For each creature you controlled that dealt combat damage to a player this turn » : chacune compte une fois, partie ou non. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'Count' || q !== 'NumCombatDamageThisTurn Creature.YouCtrl Player') return g(P, tete, q, env);
  return new Set(Object.values(histoire(P).degatsCombatPar || {}).flat().filter(id => { const o = passeOuPresent(P, id); return o && o.ctrl === env.ctrl; })).size;
})(exprEtendue);
forgeSait('expr', 'Count$NumCombatDamageThisTurn');

etendEffet('Fight', ['ReplaceDyingExiledWith'], null, function* (P, t, env) {
  if (t.ReplaceDyingExiledWith !== 'True' || !env.src) return;
  forgeDefinis(P, t.ReplaceDyingDefined, env).filter(o => o && o.j == null && o.zone === 'champ').forEach(o => { o.exileAvec = env.src.cid; });
});
FORGE_API.CopyPermanent.gen = (g => function* (P, t, env) {
  if (t.Defined !== 'UneExilee') return yield* g(P, t, env);
  const ids = forgeDefinis(P, 'ExiledWith', env).filter(o => o.def.types.includes('creature')).map(o => o.id);
  const [m] = yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.copier'), 'cartes', 1);
  if (m != null) yield* g(P, {...t, Defined: 'Remembered'}, {...env, ctx: {...env.ctx, memo: [m], memoJ: []}});
})(FORGE_API.CopyPermanent.gen);
forgeSait('defini', 'UneExilee');
