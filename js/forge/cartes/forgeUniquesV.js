/* =====================================================================
   js/forge/cartes/forgeUniquesV.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesU.js

   Lot F280 : la carte défaussée par un adversaire qui entre en jeu à la
   place (Loxodon Smiter, Dodecapod) ; payer avant l'étape pour échapper à
   un effet (Nafs Asp, Quenchable Fire).

   Lot F281 : jouer la carte exilée jusqu'à son prochain entretien (Elkin
   Bottle) ; ce qu'un permanent exile par remplacement lui reste lié, et le
   coût « a card exiled with ~ » le cherche dans l'exil de chacun (Void Maw,
   Shelob, Jester's Scepter).

   Lot F282 : des filtres à argument qu'une désignation lit (la couleur la
   plus répandue, deux cartes retenues qui partagent une couleur ou un type,
   attaquer une bataille…) ; « can't cast spells with the same name as a
   nontoken permanent ».

   Lot F283 : sauter les phases principales du tour (Fatespinner) ; ôter un
   marqueur de n'importe quelle sorte d'une créature choisie (Mister Hyde).
   ===================================================================== */

/* —— Défaussée par un adversaire, mise en jeu ————————————————————————————— */

/* Loxodon Smiter, Obstinate Baloth, Dodecapod : « if a spell or ability an
   opponent controls causes you to discard ~, put it onto the battlefield
   instead ». La défausse reste une défausse pour ceux qui l'écoutent. Le
   moteur défausse sans pouvoir s'arrêter : l'entrée se mène d'une traite,
   et une question qu'elle poserait (un autre permanent qui demande quelque
   chose à l'entrée) prend sa réponse par défaut — simplification annoncée. */
formeRemplacement = (g => function (face, r) {
  const b = g(face, r);
  if (b || r.Event !== 'Moved' || r.ActiveZones !== 'Hand' || r.ValidCard !== 'Card.Self' || r.Discard !== 'True' || r.ValidCause !== 'SpellAbility.OppCtrl' || r.EffectOnly !== 'True' || r.Optional) return b;
  const w = r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  return w && forgeApi(w) === 'ChangeZone' && w.Defined === 'ReplacedCard' && w.Origin === 'Hand' && w.Destination === 'Battlefield' && !w.SubAbility && !w.Tapped &&
    (!w.WithCountersType || /^\d+$/.test(w.WithCountersAmount || '1')) ? 'defausseChamp' : b;
})(formeRemplacement);
defausseCarte = (g => function (P, id, j) {
  const o = obj(P, id), x = o && o.zone === 'main' && P.causeCtrl != null && P.causeCtrl !== j && (o.def.remplacements || []).find(r => r.forme === 'defausseChamp');
  if (!x) return g(P, id, j);
  const w = forgeSousCapacite(x.face, x.t.ReplaceWith), marqueurs = w.WithCountersType ? {[genreMarqueur(w.WithCountersType)]: +(w.WithCountersAmount || 1)} : undefined;
  const it = metEnJeu(P, id, j, {marqueurs});
  let r = it.next();
  for (let k = 0; k < 20 && !r.done; k++) r = it.next(r.value && r.value.defaut != null ? r.value.defaut : 0);
  jn(P, 'jn.defausseEnJeu', {jo: P.joueurs[j].nom, carte: o.def.nom});
  emet(P, {t: 'defausse', joueur: j});
  return r.done ? r.value : null;
})(defausseCarte);
forgeSait('param', 'Moved.ValidCause');

/* —— Payer avant l'étape pour échapper à l'effet ——————————————————————————— */

/* Nafs Asp, Glass Asp, Quenchable Fire : un effet qui frappera « at the
   beginning of their next draw step unless they pay {1} before that step ».
   Le paiement est une capacité de l'effet (`Abilities$ PayUp`, qui l'exile) ;
   le moteur le propose au dernier moment, quand le déclencheur se résout.
   Ce n'est pareil que si le payeur n'a rien dégagé entre-temps : avant la
   pioche, il a eu son entretien ; à l'entretien d'un autre joueur, ses
   terrains n'ont pas bougé. Le payeur qui se dégage juste avant (Sabertooth
   Cobra, à son propre entretien) est refusé. */
function rachatEffet(t, face) {
  const subs = String(t.Abilities || '').split(',').map(x => x.trim()).filter(Boolean), trs = String(t.Triggers || '').split(',').map(x => x.trim()).filter(Boolean);
  const a = subs.length === 1 && face.svars[subs[0]] && forgeTable(face.svars[subs[0]]);
  if (!a || a.ST !== 'ChangeZone' || a.Defined !== 'Self' || a.Origin !== 'Command' || a.Destination !== 'Exile' || a.ActivationZone !== 'Command' || a.SubAbility) return null;
  if (!/^Player\.IsRemembered(OrController)?$/.test(a.Activator || '') || !/^[0-9WUBRGC ]+$/.test(a.Cost || '')) return null;
  const d = trs.length === 1 && face.svars[trs[0]] && forgeTable(face.svars[trs[0]]);
  if (!d || d.Mode !== 'Phase' || d.OneOff !== 'True' || !((d.Phase === 'Draw' && d.ValidPlayer === 'Player.IsRemembered') || (d.Phase === 'Upkeep' && d.ValidPlayer === 'You'))) return null;
  return {cout: a.Cost, controleur: /OrController$/.test(a.Activator)};
}
FORGE_API.Effect.prepare = (p => function (t, op) {
  if (!t.Abilities && t.OneOff !== 'True') return p.call(this, t, op);
  const r = rachatEffet(t, op.face);
  if (!r) return t.OneOff === 'True' ? false : p.call(this, t, op);
  op.rachat = r;
  return p.call(this, {...t, Abilities: undefined, OneOff: undefined}, op);
})(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!env.op.rachat) return yield* g(P, t, env);
  const n = (P.effets || []).length;
  yield* g(P, {...t, Abilities: undefined}, env);
  if ((P.effets || []).length > n) P.effets[P.effets.length - 1].rachat = env.op.rachat;
})(FORGE_API.Effect.gen);
forgeSait('param', 'Effect.OneOff');

collecteDeclencheurs = (g => function (P) {
  const n = P.enAttente.length;
  g(P);
  for (const it of P.enAttente.slice(n)) {
    const e = it.lki && it.lki.zone === 'effet' && it.lki.rachat;
    if (!e || !it.cap.effet || !it.cap.effet.ops.length) continue;
    const ops = it.cap.effet.ops;
    it.cap = {...it.cap, effet: {...it.cap.effet, ops: [{op: 'rachatEffet', hostile: ops.some(opHostile), rachat: e, suite: ops, memo: it.lki.memo, memoJ: it.lki.memoJ}]}};
  }
})(collecteDeclencheurs);

OPS.rachatEffet = function* (P, op, ctx) {
  const o = (op.memo || []).map(id => obj(P, id)).find(Boolean);
  const j = (op.memoJ || [])[0] != null ? op.memoJ[0] : op.rachat.controleur && o ? o.ctrl : null;
  const cout = coutComplet(manaSeul(op.rachat.cout)).mana;
  if (j != null && !P.joueurs[j].elimine && planPaiement(P, j, cout, 0)) {
    const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.payer', {cout: cout.sym.join('')}), source: ctx.source});
    if (r === 1 && paieMana(P, j, cout, 0)) return jn(P, 'jn.paieEchappe', {jo: P.joueurs[j].nom, cout: cout.sym.join('')});
  }
  yield* executeOps(P, op.suite, ctx);
};

/* —— Jouer la carte exilée jusqu'à son prochain entretien ———————————————— */

/* Elkin Bottle, Grinning Totem : « until the beginning of your next upkeep,
   you may play that card ». Lu comme le prochain tour, ainsi que Xenic
   Poltergeist (js/forge/cartes/forgeUniquesP.js) : rien ne se joue pendant le dégagement
   qui les sépare. Seul un effet qui ne fait que permettre de jouer s'y
   prête ; un « doesn't untap » finirait trop tôt. */
const jusquEntretien = (t, face) => t.Duration === 'UntilYourNextUpkeep' && !t.ReplacementEffects && !t.Triggers && !!t.StaticAbilities &&
  String(t.StaticAbilities).split(',').every(n => { const s = face.svars[n.trim()] && forgeTable(face.svars[n.trim()]); return !!s && s.Mode === 'Continuous' && s.MayPlay === 'True' && !s.AddKeyword && !s.AddPower; });
FORGE_API.Effect.prepare = (p => function (t, op) {
  if (!jusquEntretien(t, op.face)) return p.call(this, t, op);
  op.jusquEntretien = true;
  return p.call(this, {...t, Duration: 'UntilYourNextTurn'}, op);
})(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  return yield* g(P, env.op.jusquEntretien ? {...t, Duration: 'UntilYourNextTurn'} : t, env);
})(FORGE_API.Effect.gen);

/* —— Exilée par le remplacement d'un permanent ——————————————————————————— */

/* Void Maw : « if another creature would die, exile it instead », puis
   « put a card exiled with Void Maw into its owner's graveyard ». Forge lie
   à la source tout ce que ses capacités exilent, remplacement compris ;
   `deplace()` en note le nouvel identifiant (`exileAvec`). */
destinationRemplacee = (g => function (P, o, depuis, vers) {
  const r = g(P, o, depuis, vers);
  if (r !== 'exil' || vers !== 'cimetiere' || o.exileAvec != null) return r;
  const x = exilsApplicables(P, o, depuis).find(y => !(y.r.t.Optional === 'True' && o.refuseRemp));
  if (x && x.src.zone === 'champ' && x.src.id !== o.id && x.src.cid != null) o.exileAvec = x.src.cid;
  return r;
})(destinationRemplacee);

/* Jester's Scepter : « counter target spell if it has the same name as that
   card » — la carte que le coût a renvoyée au cimetière
   (`sharesNameWith MovedToGrave`), notée sur la source au paiement
   (js/jeu/jeuCoutsB.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'sharesNameWith MovedToGrave') return g(P, o, p, c, src, ctrl, env);
  const s = src && (P && obj(P, src.id) || src);
  return !!P && !!s && (s.versCimPaye || []).some(id => { const x = obj(P, id); return !!x && x.def.nom === o.def.nom; });
})(proprieteDesignee);
forgeSait('filtre', 'sharesNameWith MovedToGrave');

/* —— Des filtres à argument qu'une désignation lit ——————————————————————— */

/* La mesure lit désormais le filtre entier d'un `Targeted$Valid …` ou d'un
   `Remembered$Valid …`, argument compris (js/forge/forgeCouverture.js) : ces
   propriétés passaient sans que le moteur les connaisse, et la condition
   qui les portait ne tenait jamais. Barrin's Unmaking (« the most common
   color among all permanents »), Bazaar of Wonders, Goblin Welder,
   Grindstone et The Tale of Tamiyo (« two cards that share a color / a card
   type »), Rampaging Geoderm, Within Range. */
const COULEURS_CINQ = ['W', 'U', 'B', 'R', 'G'];
function couleursDominantes(P) {
  const n = {};
  P.champ.forEach(id => { const o = obj(P, id); (car(P, o).couleurs || []).forEach(k => { n[k] = (n[k] || 0) + 1; }); });
  const max = Math.max(0, ...COULEURS_CINQ.map(k => n[k] || 0));
  return max ? COULEURS_CINQ.filter(k => n[k] === max) : [];
}
const ctrlOuProp = x => x.zone === 'champ' ? x.ctrl : x.prop;
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (!P) return g(P, o, p, c, src, ctrl, env);
  let m;
  if (p === 'SharesColorWith MostProminentColor') { const d = couleursDominantes(P); return (c.couleurs || []).some(k => d.includes(k)); }
  if (p === 'sharesNameWith Graveyard') return P.joueurs.some(J => J.cimetiere.some(id => id !== o.id && obj(P, id).def.nom === o.def.nom));
  if (p === 'sharesNameWith NonToken') return P.champ.some(id => { const x = obj(P, id); return id !== o.id && !x.jeton && x.def.nom === o.def.nom; });
  if ((m = /^sharesControllerWith (Imprinted|Remembered)$/.exec(p))) return env ? forgeDefinis(P, m[1], env).some(x => x && x.j == null && ctrlOuProp(x) === ctrlOuProp(o)) : false;
  if ((m = /^(SharesColorWithOther|sharesCardTypeWithOther) Remembered$/.exec(p))) {
    const autres = env ? forgeDefinis(P, 'Remembered', env).filter(x => x && x.j == null && x.id !== o.id) : [];
    return m[1] === 'SharesColorWithOther' ? autres.some(x => (x.def.couleurs || []).some(k => (o.def.couleurs || []).includes(k)))
      : autres.some(x => (x.def.types || []).some(t => (o.def.types || []).includes(t)));
  }
  if (p === 'attackingBattle') { const d = P.combat && P.combat.attaquants.get(o.id), b = d && d.pw != null && obj(P, d.pw); return !!b && (b.def.types || []).includes('Battle'); }
  if (p === 'attacking RememberedPlayer') { const d = P.combat && P.combat.attaquants.get(o.id), j = joueurAttaque(P, {defenseur: d}); return j != null && !!env && (env.ctx.memoJ || []).includes(j) && !(d.pw != null); }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'SharesColorWith MostProminentColor', 'sharesNameWith Graveyard', 'sharesNameWith NonToken', 'sharesControllerWith Imprinted', 'sharesControllerWith Remembered',
  'SharesColorWithOther Remembered', 'sharesCardTypeWithOther Remembered', 'attackingBattle', 'attacking RememberedPlayer',
  ...Object.keys(LETTRE_PRODUITE).map(k => 'canProduceManaColor ' + k));

/* Cornered Market : « players can't cast spells with the same name as a
   nontoken permanent ». `sortInterdit()` juge le filtre sans la partie ;
   celui-ci ne se lit qu'avec elle. */
sortInterdit = (g => function (P, j, o, depuis, d) {
  return g(P, j, o, depuis, d) || !!statiqueQui(P, 'CantBeCast', (t, src, env) => /sharesNameWith NonToken/.test(t.ValidCard || '') &&
    joueurStatique(P, j, t.Caster, src, env) && zoneOuRien(t.Origin, depuis) && forgeValideDef(d, t.ValidCard, src.ctrl, j, o.id, P, src, depuis));
})(sortInterdit);

/* —— Sauter les phases principales du tour ————————————————————————————————— */

/* Fatespinner : « the player skips each instance of the chosen step or
   phase this turn » — la phase principale, c'est les deux du tour. */
FORGE_API.SkipPhase.prepare = (p => function (t, op) {
  return t.Phase === 'Main' && !t.Step && t.Duration === 'EndOfTurn' && !t.Start ? true : p(t, op);
})(FORGE_API.SkipPhase.prepare);
FORGE_API.SkipPhase.gen = (g => function* (P, t, env) {
  if (t.Phase !== 'Main') return yield* g(P, t, env);
  for (const j of joueursForge(P, t, env)) (P.sauts = P.sauts || []).push({j, e: 'principale1', finTour: P.tour}, {j, e: 'principale2', finTour: P.tour});
})(FORGE_API.SkipPhase.gen);

/* —— Un marqueur de n'importe quelle sorte, sur une créature choisie ——————— */

/* Mister Hyde : « remove a counter from a creature you control. If you do,
   draw a card ». La créature d'abord, parmi celles qui portent un marqueur,
   puis la sorte si elle en porte plusieurs — l'automate ôte de préférence un
   -1/-1. `RememberRemoved$` retient un élément par marqueur ôté, que
   `Count$RememberedSize` compte. */
const marqueurSorteLibre = t => !!t.Choices && t.CounterType === 'Any' && /^\d+$/.test(t.CounterNum || '1') && !t.ChoiceOptional && !t.UpTo && !t.CounterNumShared;
FORGE_API.RemoveCounter.prepare = (p => function (t, op) { return marqueurSorteLibre(t) ? true : p.call(this, t, op); })(FORGE_API.RemoveCounter.prepare);
FORGE_API.RemoveCounter.gen = (g => function* (P, t, env) {
  if (!marqueurSorteLibre(t)) return yield* g(P, t, env);
  const sortes = o => Object.keys(o.marq || {}).filter(k => (o.marq[k] || 0) > 0);
  const ids = P.champ.map(id => obj(P, id)).filter(o => o && sortes(o).length && forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  if (!ids.length) return;
  const [id] = yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.retirerMarqueur'), undefined, 1);
  const o = id != null && obj(P, id);
  if (!o) return;
  const ss = sortes(o), pref = Math.max(0, ss.indexOf('-1/-1'));
  const genre = ss.length > 1 ? ss[yield* choisitUn(P, env.ctrl, ss, msg('q.quelMarqueur'), pref, env.ctx.source)] || ss[0] : ss[0];
  const k = Math.min(o.marq[genre] || 0, +(t.CounterNum || 1));
  o.marq[genre] -= k; P.ver++;
  if (k > 0) emet(P, {t: 'marqueurRetire', id: o.id, genre, n: k});
  if (t.RememberRemoved === 'True') for (let i = 0; i < k; i++) env.ctx.memo.push(-1 - i);
})(FORGE_API.RemoveCounter.gen);
