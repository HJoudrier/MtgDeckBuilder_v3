/* =====================================================================
   js/forge/cartes/forgeDerniersL.js — Ce qu'une seule carte demandait encore, X

   Lot F368, ce qu'on détourne et ce qu'on devine :
   - une cible rechoisie au hasard (Grip of Chaos, Chef's Kiss) ou par un
     autre que celui qui résout (Psychic Battle, Sudden Substitution) ;
   - un sort dont une capacité s'active sur la pile (Lightning Storm) ;
   - un nombre tenu secret qu'un autre devine (The Toymaker's Trap,
     Expert-Level Safe), et ce que ces devinettes coûtent (The Celestial
     Toymaker) ;
   - une enchère à deux (Mages' Contest), de la vie payée tour à tour
     (Plague of Vermin), des totaux de vie redistribués (Reverse the Sands).
   ===================================================================== */

FORGE_REECRITURES.push(
  /* Plague of Vermin : la ronde des paiements tient en un effet, et la suite se joue pour chacun. */
  [/^A:SP\$ Repeat \| RepeatSubAbility\$ DBResetCheck \|[^\n]*?(\| SpellDescription[^\n]*)?$/m, 'A:SP$$ RondeDeVie | PaieSubAbility$$ DBToken $1'],
  [/^(SVar:DBToken:DB\$ Token \| TokenAmount\$ )LifePaidAmount/m, '$1Count$$ChosenNumber'],
  /* Psychic Battle ne s'entend pas elle-même : la cause est la source de ce qui vise. */
  [/^(T:Mode\$ BecomesTargetOnce \| )ValidCause(\$ Card\.!namedPsychic Battle)/m, '$1ValidSource$2']
);

/* —— Des cibles qui changent ————————————————————————————————————————————— */

/* L'élément de pile dont parle l'évènement : un sort lancé ou copié, une capacité activée ou déclenchée, ce qui vient de viser. */
function elementEntendu(P, e) {
  const capa = id => [...P.pile].reverse().find(x => x.capacite && x.source === id);
  if (e.t === 'capaciteDeclenchee') return P.pile.find(x => x.id === e.pile);
  if (e.t === 'copieSort') return P.pile.find(x => x.id === e.copie);
  if (e.t === 'cible') return e.sort ? P.pile.find(x => x.sort && x.id === e.source) : capa(e.source);
  return e.t === 'lance' ? P.pile.find(x => x.id === e.id) : e.t === 'active' ? capa(e.id) : null;
}
elementsVises = (g => function (P, t, env) {
  if (env.op.slot == null && /^Triggered(SpellAbility|SourceSA)$/.test(t.Defined || '')) return [elementEntendu(P, (env.ctx && env.ctx.evt) || {})].filter(Boolean);
  /* La copie d'un sort n'est pas un objet : ce que l'effet vient de copier se retient à part (Chef's Kiss). */
  if (t.Defined === 'Remembered' && env.ctx.copiesFaites) return [...g(P, t, env), ...P.pile.filter(it => env.ctx.copiesFaites.includes(it.id))];
  if (t.Defined === 'SourceFirstSpell') return P.pile.filter(it => it.sort && env.src && it.id === env.src.id);
  return g(P, t, env);
})(elementsVises);
forgeSait('defini', 'SourceFirstSpell');

FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  const n = P.pile.length;
  yield* g(P, t, env);
  if (t.RememberCopies === 'True') env.ctx.copiesFaites = P.pile.slice(n).map(it => it.id);
})(FORGE_API.CopySpellAbility.gen);

/* « Reselect its target at random » : parmi toutes les cibles légales, l'ancienne comprise. */
function retireAuSort(P, item, restriction) {
  const so = item.sort ? obj(P, item.id) : obj(P, item.source) || item.lki, avant = P.restrictionCible;
  if (!so) return;
  P.restrictionCible = restriction;
  try {
    for (const ef of item.effets || []) (ef.slots || []).forEach((sl, i) => {
      if ((ef.cibles[i] || []).length !== 1) return;
      const l = ciblesLegales(P, sl, so, item.ctrl, (so.def && so.def.couleurs) || []).filter(c => c !== item.id);
      if (!l.length) return;
      const c = l[entierHasard(P.rng, l.length)];
      if (memeCible(c, ef.cibles[i][0])) return;
      ef.cibles[i] = [c]; P.ver++;
      jn(P, 'jn.changeCible', {quoi: item.sort ? so.def.nom : msg('jn.laCapaciteDe', {carte: item.nom}), cible: libelleRef(P, c)});
    });
  } finally { P.restrictionCible = avant; }
}
FORGE_API.ChangeTargets.gen = (g => function* (P, t, env) {
  if (t.RandomTarget === 'True') {
    const r = t.RandomTargetRestriction ? {valid: t.RandomTargetRestriction, env} : null;
    return elementsVises(P, t, env).forEach(it => retireAuSort(P, it, r));
  }
  if (!t.Chooser) return yield* g(P, t, env);
  const j = forgeDefinis(P, t.Chooser, env).map(x => joueurDe(x)).find(x => x != null);
  if (j != null) yield* g(P, t, {...env, ctrl: j});
})(FORGE_API.ChangeTargets.gen);
forgeSait('param', 'ChangeTargets.RandomTarget', 'ChangeTargets.RandomTargetRestriction', 'ChangeTargets.Chooser', 'ControlSpell.TargetValidTargeting');

/* La capacité déclenchée d'un permanent qui vient de monter sur la pile, si rien d'autre ne l'annonçait (Grip of Chaos). */
const griffe = t => t.ValidSA === 'SpellAbility.!ManaAbility' && t.IsSingleTarget === 'True';
const uniqueCible = it => !!it && new Set(it.effets.flatMap(ef => ef.cibles.flat()).map(c => typeof c === 'object' ? 'j' + c.j : c)).size === 1;
FORGE_MODES.SpellAbilityCast = (g => (P, t, e, s, env) => griffe(t) ? /^(lance|active|capaciteDeclenchee)$/.test(e.t) && uniqueCible(elementEntendu(P, e)) : g(P, t, e, s, env))(FORGE_MODES.SpellAbilityCast);
forgeMode('SpellAbilityCopy', ['IsSingleTarget'], (P, t, e) => e.t === 'copieSort' && uniqueCible(elementEntendu(P, e)));
prepareDeclencheur = (g => function* (P, t) {
  const it = yield* g(P, t);
  if (it && (t.evt || {}).t !== 'capaciteDeclenchee' && uniqueCible(it) && P.champ.some(id => obj(P, id).def.capacites.some(k => (k.ecoutes || []).some(ec => ec.t && griffe(ec.t))))) (P.montent = P.montent || []).push(it);
  return it;
})(prepareDeclencheur);
emetCibles = (g => function (P, j, src, effets) {
  g(P, j, src, effets);
  const l = P.montent || [];
  P.montent = [];
  l.forEach(it => emet(P, {t: 'capaciteDeclenchee', pile: it.id, source: it.source, lki: it.lki || null, joueur: it.ctrl, modes: []}));
})(emetCibles);

/* Prendre un sort pour un autre que soi (Sudden Substitution). */
FORGE_API.ControlSpell.gen = (g => function* (P, t, env) {
  if (!t.NewController) return yield* g(P, t, env);
  const j = P.joueurs.map(J => J.i).find(x => forgeValideJoueur(P, x, t.NewController, env.ctrl, env));
  if (j != null) yield* g(P, t, {...env, ctrl: j});
})(FORGE_API.ControlSpell.gen);
forgeSait('param', 'ControlSpell.NewController');

/* —— Activer sur la pile (Lightning Storm) ——————————————————————————————— */

capaciteForge = (g => function (def, face, t, jetons) {
  if (t.ActivationZone !== 'Stack') return g(def, face, t, jetons);
  if (!g(def, face, {...t, ActivationZone: 'Command', Activator: undefined}, jetons)) return false;
  Object.assign(def.capacites[def.capacites.length - 1], {zone: 'pile', pourTous: t.Activator === 'Player'});
  return true;
})(capaciteForge);
const activablesPile = (P, j) => [].concat(...P.pile.filter(it => it.sort && obj(P, it.id)).map(it => {
  const o = obj(P, it.id);
  return o.def.capacites.map((k, i) => ({k, i})).filter(({k}) => k.zone === 'pile' && (k.pourTous || it.ctrl === j) &&
    coutAutrePossible(P, j, o, k.cout) && planPaiement(P, j, k.cout.mana, 0, {capacite: o, cap: k}) && !activationInterdite(P, j, o, k)).map(({i}) => ({k: 'activer', id: o.id, i}));
}));
actionsLegales = (g => function (P, j) {
  const r = g(P, j), l = secondeFendue(P) ? [] : activablesPile(P, j);
  if (l.length) r.splice(r.length - 1, 0, ...l);
  return r;
})(actionsLegales);
actionsPossibles = (g => function (P, j) { return !secondeFendue(P) && activablesPile(P, j).length ? actionsLegales(P, j) : g(P, j); })(actionsPossibles);
/* Des marqueurs sur le sort lui-même. */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if ((t.Defined || 'Self') !== 'Self' || !env.src || env.src.zone !== 'pile' || env.op.slot != null) return yield* g(P, t, env);
  poseMarqueurs(P, env.src, genreMarqueur(t.CounterType), forgeNombre(P, t.CounterNum || 1, env), env.src);
})(FORGE_API.PutCounter.gen);

/* —— Deviner ——————————————————————————————————————————————————————————————— */

/* Une pile choisie, un nombre deviné : une fois par effet, à celui qui l'a demandé. */
function noteDevinette(P, j) { const h = histoire(P); h.devinettes = h.devinettes || {}; h.devinettes[j] = (h.devinettes[j] || 0) + 1; }
FORGE_API.TwoPiles.gen = (g => function* (P, t, env) { yield* g(P, t, env); noteDevinette(P, env.ctrl); })(FORGE_API.TwoPiles.gen);
FORGE_API.GenericChoice.gen = (g => function* (P, t, env) { yield* g(P, t, env); if (t.Guess) noteDevinette(P, env.ctrl); })(FORGE_API.GenericChoice.gen);
exprEtendue = (g => function (P, tete, q, env) {
  /* La plus chère des cartes empreintes. */
  if (tete === 'Imprinted' && q === 'GreatestCardManaCost') return forgeDefinis(P, 'Imprinted', env).reduce((n, o) => Math.max(n, o && o.def ? mvDe(o) : 0), 0);
  return tete === 'Count' && q === 'NumPiledGuessedSA' ? (histoire(P).devinettes || {})[env.ctrl] || 0 : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$NumPiledGuessedSA');

const nombreDevine = t => !!(t.Guesser || t.MatchedAbility);
FORGE_API.ChooseNumber.prepare = (p => function (t, op) {
  return nombreDevine(t) ? sousEffets(op, [t.GuessWrong, t.GuessCorrect, t.MatchedAbility, t.UnmatchedAbility].filter(Boolean)) : !p || p.call(this, t, op);
})(FORGE_API.ChooseNumber.prepare);
FORGE_API.ChooseNumber.gen = (g => function* (P, t, env) {
  if (!nombreDevine(t)) return yield* g(P, t, env);
  const min = forgeNombre(P, t.Min || 0, env), max = forgeNombre(P, t.Max || 0, env), o = env.src && obj(P, env.src.id);
  const dits = (o && t.RemoveChoices && o.nombresDits) || [], tous = Array.from({length: max - min + 1}, (_, k) => min + k), libres = tous.filter(n => !dits.includes(n));
  if (!libres.length) return;
  const demande = function* (j, l) { return l[yield* choisitUn(P, j, l.map(String), msg('q.nombreSecret'), entierHasard(P.rng, l.length), env.ctx.source)]; };
  if (t.MatchedAbility) {
    const dit = [];
    for (const j of joueursForge(P, t, env)) dit.push({j, n: yield* demande(j, tous)});
    jn(P, 'jn.nombres', {liste: dit.map(d => `${P.joueurs[d.j].nom} ${d.n}`).join(', ')});
    return yield* joueSous(P, env, dit.every(d => d.n === dit[0].n) ? t.MatchedAbility : t.UnmatchedAbility);
  }
  const n = yield* demande(env.ctrl, libres), adv = vivants(P).map(J => J.i).filter(j => forgeValideJoueur(P, j, t.Guesser, env.ctrl, env));
  if (!adv.length) return;
  const qui = adv.length > 1 ? adv[yield* choisitUn(P, env.ctrl, adv.map(j => P.joueurs[j].nom), msg('q.choisirJoueur'), 0, env.ctx.source)] : adv[0];
  const devine = yield* demande(qui, libres), avant = env.ctx.memoJ;
  jn(P, 'jn.nombres', {liste: [[env.ctrl, n], [qui, devine]].map(([j, x]) => `${P.joueurs[j].nom} ${x}`).join(', ')});
  if (o && t.RememberChosen === 'True') o.nombresDits = [...dits, n];
  choixDe(P, env.src).nombre = n;
  noteDevinette(P, env.ctrl);
  env.ctx.memoJ = [qui];
  try { yield* joueSous(P, env, devine === n ? t.GuessCorrect : t.GuessWrong); } finally { env.ctx.memoJ = avant; }
})(FORGE_API.ChooseNumber.gen);
forgeSait('param', ...['MatchedAbility', 'UnmatchedAbility', 'RemoveChoices', 'Guesser', 'GuessWrong', 'GuessCorrect', 'RememberChosen'].map(p => 'ChooseNumber.' + p));

/* —— La vie qu'on met en jeu ————————————————————————————————————————————— */

/* Mages' Contest : l'enchère n'a que deux joueurs, et on l'ouvre à un. */
FORGE_API.BidLife.gen = (g => function* (P, t, env) {
  if (!t.OtherBidder) return yield* g(P, t, env);
  const autre = forgeDefinis(P, t.OtherBidder, env).map(x => joueurDe(x)).find(x => x != null);
  let mise = forgeNombre(P, t.StartBidding || 1, env), tenant = env.ctrl, j = autre;
  while (j != null && j !== tenant && mise < 60) {
    const i = yield* choisitUn(P, j, [msg('qv.passeMise'), ...Array.from({length: 20}, (_, k) => String(mise + 1 + k))], msg('q.miseVie', {n: mise}),
      mise < 5 && P.joueurs[j].vie > mise + 8 ? 1 : 0, env.ctx.source);
    if (!i) break;
    mise += i; jn(P, 'jn.mise', {jo: P.joueurs[j].nom, n: mise});
    [tenant, j] = [j, tenant];
  }
  const avant = env.ctx.memoJ;
  env.ctx.memoJ = [tenant]; choixDe(P, env.src).nombre = mise;
  try { yield* joueSous(P, env, t.BidSubAbility); } finally { env.ctx.memoJ = avant; }
})(FORGE_API.BidLife.gen);
forgeSait('param', 'BidLife.OtherBidder');
forgeValeurs('BidLife.StartBidding', ['Any', '1']);

/* « Starting with you, each player may pay any amount of life. Repeat this process until no one pays life. » */
forgeEffet('RondeDeVie', ['PaieSubAbility'], function* (P, t, env) {
  const ordre = vivants(P).map(J => J.i), depuis = ordre.indexOf(env.ctrl), paye = {};
  ordre.unshift(...ordre.splice(depuis < 0 ? 0 : depuis));
  for (let quelquun = true, garde = 0; quelquun && garde < 40; garde++) {
    quelquun = false;
    for (const j of ordre) {
      const vie = payerVieInterdit(P, j) ? 0 : Math.max(0, P.joueurs[j].vie);
      if (!vie) continue;
      const n = yield* choisitUn(P, j, Array.from({length: Math.min(60, vie) + 1}, (_, k) => String(k)), msg('q.payerVieRats'), Math.max(0, Math.min(60, vie - 10)), env.ctx.source);
      if (!n) continue;
      payeVie(P, j, n); paye[j] = (paye[j] || 0) + n; quelquun = true;
    }
  }
  const avant = env.ctx.memoJ;
  try { for (const j of ordre) if (paye[j]) { env.ctx.memoJ = [j]; choixDe(P, env.src).nombre = paye[j]; yield* joueSous(P, env, t.PaieSubAbility); } }
  finally { env.ctx.memoJ = avant; }
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: (t, op) => sousEffets(op, [t.PaieSubAbility])});

/* Reverse the Sands : chacun reçoit l'un des totaux, un seul, au choix de qui lance. */
FORGE_API.SetLife.prepare = (p => function (t, op) { return t.Redistribute === 'True' || !p || p.call(this, t, op); })(FORGE_API.SetLife.prepare);
FORGE_API.SetLife.gen = (g => function* (P, t, env) {
  if (t.Redistribute !== 'True') return yield* g(P, t, env);
  const totaux = vivants(P).map(J => J.vie), parts = [];
  for (const j of [env.ctrl, ...vivants(P).map(J => J.i).filter(x => x !== env.ctrl)]) {
    const extreme = j === env.ctrl ? Math.max(...totaux) : Math.min(...totaux);
    const i = totaux.length > 1 ? yield* choisitUn(P, env.ctrl, totaux.map(String), msg('q.totalPour', {jo: P.joueurs[j].nom}), totaux.indexOf(extreme), env.ctx.source) : 0;
    parts.push([j, totaux.splice(i, 1)[0]]);
  }
  parts.forEach(([j, n]) => fixeVie(P, j, n));
})(FORGE_API.SetLife.gen);
forgeSait('param', 'SetLife.PlayerChoices', 'SetLife.ChoiceAmount', 'SetLife.Redistribute');
