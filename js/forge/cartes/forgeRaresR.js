/* =====================================================================
   js/forge/cartes/forgeRaresR.js — Ce qu'on aurait reçu, changé en autre chose

   Lot F346.
   - la vie : Archon of Coronation (« as long as you're the monarch, damage
     doesn't cause you to lose life »), Enduring Angel (se transformer au
     lieu de tomber à zéro), Wolverine, Fierce Fighter (guérir avant le coup) ;
   - les jetons : Jinnie Fay (des chats ou des chiens à la place), Crafty
     Cutpurse (ceux des adversaires entrent sous notre contrôle) ;
   - l'arrivée : Displaced Dinosaurs ;
   - les mots accordés au rabais : Aminatou, Veil Piercer (miracle), Edgin,
     Larcenous Lutenist (présage) ; au sort sur la pile : Judith ;
   - les cibles : `Spell.singleTarget` (Captured by the Consulate), les
     conditions de `ChangeTargets` (Meddle, Quicksilver Dragon, Emissary of
     Grudges), l'échange des bloqueurs de deux attaquants (General Jarkeld) ;
   - `Duration$ UntilTargetedUntaps` d'un effet (Braided Net), le dé de
     chacun (Chaos Dragon), la main du début de tour (Mindstorm Crown).
   ===================================================================== */

/* —— La vie ————————————————————————————————————————————————————————————————— */

formeRemplacementC = (g => function (face, r) {
  const w = r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  if (r.Event === 'LifeReduced' && r.Monarch === 'True' && r.Layer === 'CantHappen' && r.IsDamage === 'True') return 'vieMonarque';
  if (r.Event === 'LifeReduced' && r.Result === 'LE0' && w && w.DB === 'SetState' && w.Mode === 'Transform' && w.Defined === 'Self') {
    const s = forgeSousCapacite(face, w.SubAbility);
    return s && s.DB === 'SetLife' && /^\d+$/.test(s.LifeAmount || '') ? (infoRemp(face, r.ReplaceWith, {vie: +s.LifeAmount}), 'vieTransforme') : null;
  }
  if (r.Event === 'DamageDone' && w && w.DB === 'HealDamage' && w.Defined === 'ReplacedTarget' && !w.SubAbility && r.ReplacementResult === 'Updated') return 'guerit';
  if (r.Event === 'CreateToken' && w && w.DB === 'ReplaceToken' && w.Type === 'ReplaceController' && w.NewController === 'You' && !w.SubAbility) return 'jetonsVoles';
  if (r.Event === 'CreateToken' && r.Optional === 'True' && w && w.DB === 'GenericChoice') {
    const defs = String(w.Choices || '').split(',').map(n => forgeSousCapacite(face, n.trim())).map(x => x && x.Type === 'ReplaceToken' && !x.Amount && !x.SubAbility ? JETONS_COURANTS[x.TokenScript] : null);
    return defs.length && defs.every(Boolean) ? (infoRemp(face, r.ReplaceWith, {defs}), 'jetonsAuChoix') : null;
  }
  if (r.Event === 'Moved' && r.Destination === 'Battlefield' && r.ValidCard && !/\bSelf\b/.test(r.ValidCard) && w && w.DB === 'Clone' && w.Defined === 'ReplacedCard' && w.CloneTarget === 'ReplacedCard' && w.AddTypes && !w.SubAbility)
    return infoRemp(face, r.ReplaceWith, {f: w.SetPower, e: w.SetToughness, types: w.AddTypes.replace(/\s*&\s*/g, ',')}), 'entreAnime';
  return g(face, r);
})(formeRemplacementC);

/* Se transformer sauve ; ne pas le pouvoir ne sauve de rien, et la vie perdue
   l'est vraiment. Le nombre rendu amène le total à ce que la carte dit. */
vieReduite = (g => function (P, j, n, degats) {
  if (n > 0 && degats && remplacementsPour(P, 'vieMonarque', j).some(x => P.monarque === x.src.ctrl)) return 0;
  const k = g(P, j, n, degats), J = P.joueurs[j];
  if (k <= 0 || J.vie - k > 0) return k;
  for (const x of remplacementsPour(P, 'vieTransforme', j)) {
    const o = obj(P, x.src.id), avant = o && o.def;
    if (!o || o.zone !== 'champ') continue;
    transforme(P, o);
    if (o.def !== avant) return J.vie - infoRemp(x.r.face, x.r.t.ReplaceWith).vie;
  }
  return k;
})(vieReduite);
forgeSait('param', 'LifeReduced.Monarch', 'LifeReduced.Layer');

infligeDegats = (g => function (P, src, cible, n, ...r) {
  if (n > 0 && cible && cible.j == null && cible.bless > 0 && remplacementsEnJeu(P).some(({src: h, r: x}) => x.forme === 'guerit' && forgeValideObjet(P, cible, x.t.ValidTarget, h, h.ctrl, envRemplacement(h, x)))) cible.bless = 0;
  return g(P, src, cible, n, ...r);
})(infligeDegats);
forgeSait('param', 'DamageDone.ReplacementResult');

/* —— Les jetons ————————————————————————————————————————————————————————————— */

forgeSait('param', 'ReplaceToken.NewController');
creeJetonsForge = (g => function* (P, defs, n, qui, engage, env, retenir) {
  const voleurs = remplacementsEnJeu(P).filter(x => x.r.forme === 'jetonsVoles');
  if (voleurs.length) qui = qui.map(j => { const x = voleurs.find(y => y.src.ctrl !== j); return x ? x.src.ctrl : j; });
  const choix = P._jetonsChoisis ? [] : remplacementsEnJeu(P).filter(x => x.r.forme === 'jetonsAuChoix');
  if (!choix.length) return yield* g(P, defs, n, qui, engage, env, retenir);
  P._jetonsChoisis = true;
  try {
    for (const j of qui) {
      const x = choix.find(y => !y.r.t.ValidPlayer || forgeValideJoueur(P, j, y.r.t.ValidPlayer, y.src.ctrl, envRemplacement(y.src, y.r)));
      const autres = x ? infoRemp(x.r.face, x.r.t.ReplaceWith).defs : [];
      const i = x ? yield* choisitUn(P, j, [msg('qv.jetonsPrevus'), ...autres.map(d => `${d.nom} ${d.force}/${d.endurance}`)], msg('q.jetonsAuChoix'), 0, x.src.id) : 0;
      if (i > 0) yield* g(P, [autres[i - 1]], n * defs.length, [j], engage, env, retenir); else yield* g(P, defs, n, [j], engage, env, retenir);
    }
  } finally { P._jetonsChoisis = false; }
})(creeJetonsForge);

/* —— Entrer autrement ———————————————————————————————————————————————————————— */

/* « As a historic permanent you control enters, it becomes a 7/7 Dinosaur creature in addition to its other types » :
   posé avant que quiconque ne juge l'arrivée, si bien qu'un déclencheur « whenever a creature enters » la voit. */
emet = (g => function (P, e) {
  const o = e.t === 'entre' ? obj(P, e.id) : null;
  if (o && o.zone === 'champ') for (const {src, r} of remplacementsEnJeu(P)) {
    if (r.forme !== 'entreAnime' || src.id === o.id || !forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r))) continue;
    const i = infoRemp(r.face, r.t.ReplaceWith), env = {face: r.face, src: o, ctrl: o.ctrl, op: {}, ctx: {cibles: [], memo: [], memoJ: [], source: o.id}};
    for (const _ of FORGE_API.Animate.gen(P, {DB: 'Animate', Defined: 'Self', Power: i.f, Toughness: i.e, Types: i.types, Duration: 'Permanent'}, env)) break;
  }
  return g(P, e);
})(emet);

/* —— Les mots accordés ———————————————————————————————————————————————————————— */

/* Un coût écrit à la Forge, son mana générique baissé de n : jamais sous zéro. */
function coutRabattu(cout, n) {
  const l = String(cout).split(' ').filter(Boolean), i = l.findIndex(x => /^\d+$/.test(x));
  if (i >= 0) { const k = Math.max(0, +l[i] - n); if (k || l.length === 1) l[i] = String(k); else l.splice(i, 1); }
  return l.join(' ') || '0';
}
motNormalise = (g => function (k, cout) {
  if (k === 'Foretell') return 'Foretell:' + coutRabattu(cout, 2);
  const m = /^Miracle:ManaCost:(\d+)$/.exec(k);
  return m ? 'Miracle:' + coutRabattu(cout, +m[1]) : g(k, cout);
})(motNormalise);
/* La carte tout juste piochée n'a pas encore reçu le miracle qu'on lui accorde : la passe hors du champ se fait d'abord. */
miracle = (g => function* (P, j, id) { couchesHorsChamp(P); yield* g(P, j, id); })(miracle);
/* Un présage accordé en main vaut encore en exil : la carte y garde son coût. */
presage = (g => function* (P, j, a) {
  const d = (obj(P, a.id) || {def: {}}).def, avant = new Set(P.joueurs[j].exil), r = yield* g(P, j, a);
  P.joueurs[j].exil.filter(id => !avant.has(id)).map(id => obj(P, id)).filter(o => o && o.presageTour != null && !o.def.presage && d.presage)
    .forEach(o => { o.def = {...o.def, presage: d.presage}; delete o.def._eph; P.ver++; });
  return r;
})(presage);

/* Le sort sur la pile reçoit deathtouch et lifelink (Judith) : ses dégâts les lisent parmi ses caractéristiques. */
const pompePile = t => t.PumpZone === 'Stack' && !t.NumAtt && !t.NumDef && String(t.KW || '').split('&').every(k => /^(Deathtouch|Lifelink)$/.test(k.trim()));
FORGE_API.Pump.prepare = (p => function (t, op) { return pompePile(t) || !p || p.call(this, t, op); })(FORGE_API.Pump.prepare);
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (!pompePile(t)) return yield* g(P, t, env);
  const m = (/Deathtouch/.test(t.KW) ? MOT.CONTACT : 0) | (/Lifelink/.test(t.KW) ? MOT.LIEN : 0);
  objetsForge(P, t, env).filter(o => o && o.zone === 'pile').forEach(o => { o.motsPile = (o.motsPile || 0) | m; P.ver++; });
})(FORGE_API.Pump.gen);
caracsJugees = (g => function (P, o, base) {
  const c = g(P, o, base);
  return !o.lki && o.zone === 'pile' && o.motsPile ? {...c, mots: c.mots | o.motsPile} : c;
})(caracsJugees);

/* —— Viser ——————————————————————————————————————————————————————————————————— */

saLisible = (g => function (v) { return v === 'Spell.singleTarget' || g(v); })(saLisible);
saValide = (g => function (P, v, e, s, env) { return v === 'Spell.singleTarget' ? ciblesUniques(P, {t: 'lance', id: e.id}).length === 1 : g(P, v, e, s, env); })(saValide);

/* « If target spell has only one target and that target is a creature » : la condition se juge à la résolution, et sans elle rien ne change. */
FORGE_API.ChangeTargets.gen = (g => function* (P, t, env) {
  if (t.ConditionTargetsSingleTarget || t.ConditionTargetValidTargeting) {
    const ok = elementsVises(P, t, env).every(it => {
      const l = [...new Map(it.effets.flatMap(ef => ef.cibles.flat()).map(c => [typeof c === 'object' ? 'j' + c.j : c, typeof c === 'object' ? c : obj(P, c)])).values()].filter(Boolean);
      if (t.ConditionTargetsSingleTarget === 'True' && l.length !== 1) return false;
      return !t.ConditionTargetValidTargeting || l.some(c => t.ConditionTargetValidTargeting.split(',').some(v => /^(You|Player|Opponent)\b/.test(v)
        ? c.j != null && c.id == null && forgeValideJoueur(P, c.j, v, env.ctrl, env) : c.id != null && forgeValideObjet(P, c, v, env.src, env.ctrl, env)));
    });
    if (!ok) return;
  }
  yield* g(P, t, env);
})(FORGE_API.ChangeTargets.gen);
forgeSait('param', 'ChangeTargets.ConditionTargetsSingleTarget', 'ChangeTargets.ConditionTargetValidTargeting', 'TargetOnly.TargetsAtRandom', 'ExchangeControl.TargetsAtRandom', 'GenericChoice.Guess');

/* Les bloqueurs de deux attaquants changent de vis-à-vis, tous ou aucun : « if each of those creatures could block the other attacker ». */
const echangeParAttaquants = t => t.DefinedAttacker === 'Targeted' && t.DefinedBlocker === 'Valid Creature.blockingTargeted';
FORGE_API.SwitchBlock.prepare = (p => function (t, op) { return echangeParAttaquants(t) || p.call(this, t, op); })(FORGE_API.SwitchBlock.prepare);
FORGE_API.SwitchBlock.gen = (g => function* (P, t, env) {
  if (!echangeParAttaquants(t)) return yield* g(P, t, env);
  const cb = P.combat, [a, b] = ciblesForge(P, env, false).filter(o => o && o.j == null && o.zone === 'champ');
  if (!cb || !a || !b || a.id === b.id) return;
  const de = x => (cb.bloquesPar.get(x.id) || []).slice(), la = de(a), lb = de(b);
  if (!la.every(i => peutBloquer(P, obj(P, i), b)) || !lb.every(i => peutBloquer(P, obj(P, i), a))) return;
  la.forEach(i => retireBloc(cb, i, a.id)); lb.forEach(i => retireBloc(cb, i, b.id));
  const mets = (i, x) => { if (cb.bloqueurs.has(i)) (cb.blocsSup.get(i) || cb.blocsSup.set(i, []).get(i)).push(x.id); else cb.bloqueurs.set(i, x.id); };
  la.forEach(i => mets(i, b)); lb.forEach(i => mets(i, a));
  cb.bloquesPar.set(a.id, lb); cb.bloquesPar.set(b.id, la);
  P.ver++;
  jn(P, 'jn.echangentAttaquants', {a: a.def.nom, b: b.def.nom});
})(FORGE_API.SwitchBlock.gen);

/* —— Durées, dés, mains ——————————————————————————————————————————————————————— */

/* L'effet tient à la cible, non à la source : c'est elle qui, en se dégageant ou en partant, le termine. */
FORGE_DUREES.UntilTargetedUntaps = 'hoteDegage';
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'UntilTargetedUntaps') return yield* g(P, t, env);
  const avant = new Set(P.effets), c = forgeDefinis(P, 'Targeted', env).find(x => x && x.j == null && x.zone === 'champ');
  if (!c || !c.engage) return;
  yield* g(P, t, env);
  P.effets.filter(e => !avant.has(e)).forEach(e => { e.hote = c.id; });
})(FORGE_API.Effect.gen);

FORGE_API.RollDice.gen = (g => function* (P, t, env) {
  if (t.RememberHighestPlayer !== 'True') return yield* g(P, t, env);
  const faces = forgeNombre(P, t.Sides || 6, env), r = {};
  for (const j of joueursForge(P, t, env)) {
    r[j] = yield* modifieJet(P, j, 1 + entierHasard(P.rng, faces), faces);
    jn(P, 'jn.lanceDe', {jo: P.joueurs[j].nom, n: r[j]});
    emet(P, {t: 'de', joueur: j, n: r[j], faces, nb: 1, max: r[j]});
  }
  const haut = Math.max(...Object.values(r));
  Object.keys(r).map(Number).filter(j => r[j] === haut && !env.ctx.memoJ.includes(j)).forEach(j => env.ctx.memoJ.push(j));
})(FORGE_API.RollDice.gen);
forgeSait('param', 'RollDice.RememberHighestPlayer');

degagement = (g => function (P) { P.joueurs.forEach(J => { J.mainDebutTour = J.main.length; }); return g(P); })(degagement);
definisEtendus = (g => function (P, v, env) {
  const m = /^You\.(!)?CardsInHandAtBeginningOfTurn$/.exec(v);
  if (!m) return g(P, v, env);
  const n = P.joueurs[env.ctrl].mainDebutTour || 0;
  return (n > 0) !== !!m[1] ? [{j: env.ctrl}] : [];
})(definisEtendus);
forgeSait('defini', 'You.CardsInHandAtBeginningOfTurn', 'You.!CardsInHandAtBeginningOfTurn');

/* « Cast this spell only during an opponent's turn after their upkeep step » (Reset). */
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Count' && q === 'FinishedUpkeepsThisTurn' ? Math.max(0, (P.entretiensTour || 0) - (P.etape === 'entretien' ? 1 : 0)) : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$FinishedUpkeepsThisTurn');
forgeSait('param', 'UntapAll.OpponentTurn', 'Vote.Zone', 'AbilityCast.ValidSAonCard', 'AbilityCast.deSonArtefact', 'AlterAttribute.RememberAltered');

/* « Cast this spell only if you've been attacked this step » (Defiant Stand, Deep Wood) : la condition d'une ligne de sort
   retient le lancement même ; jugée à la seule résolution, elle laissait lancer un sort qui ne ferait rien. Ce que la
   résolution retient (Suffocation) reste à elle. */
sortInterdit = (g => function (P, j, o, depuis, d) {
  const op = d && d.sort && d.sort.ops[0], t = op && op.t;
  if (t && t.SP && t.CheckSVar && op.face && !/Remembered/.test(op.face.svars[t.CheckSVar] || t.CheckSVar) &&
    !seuilForge(P, forgeNombre(P, t.CheckSVar, {face: op.face, src: o, ctrl: j, op: {}, ctx: {cibles: [], memo: [], memoJ: []}}), t.SVarCompare)) return true;
  return g(P, j, o, depuis, d);
})(sortInterdit);

/* « Whenever an opponent activates an ability of an artifact they control » : celui qui active est celui qui la contrôle. */
FORGE_MODES.AbilityCast = (g => function (P, t, e, s, env) {
  if (t.deSonArtefact && e.t === 'active' && ((obj(P, e.id) || e.lki || {}).ctrl === e.joueur) !== /YouCtrl/.test(t.deSonArtefact)) return false;
  return g(P, t, e, s, env);
})(FORGE_MODES.AbilityCast);

declencheurForge = (g => function (def, face, t, jetons) {
  return g(def, face, t.Mode === 'AbilityCast' && /^Activated\.(YouCtrl|OppCtrl)$/.test(t.ValidSAonCard || '') ? {...t, ValidSAonCard: undefined, deSonArtefact: t.ValidSAonCard} : t, jetons);
})(declencheurForge);

/* Frantic Scapegoat : seul un soupçon vraiment passé à une autre lave la chèvre. */
FORGE_API.AlterAttribute.gen = (g => function* (P, t, env) {
  if (t.RememberAltered !== 'True') return yield* g(P, t, env);
  const l = forgeDefinis(P, t.Defined || 'Self', env).filter(o => o && o.j == null && o.zone === 'champ' && !o.suspect);
  yield* g(P, t, env);
  l.filter(o => o.suspect).forEach(o => retiensForge(env.ctx, o.id));
})(FORGE_API.AlterAttribute.gen);

/* —— Ne pas pouvoir attaquer celui dont on se souvient ————————————————————————— */

/* « … can't attack you or permanents you control during their next turn » : l'effet appartient à l'adversaire et se
   souvient de nous ; ses créatures ne peuvent s'en prendre ni au joueur retenu, ni à ce qu'il contrôle. */
const DEFENSEUR_RETENU = /^(Player\.IsRemembered|(Permanent|Planeswalker)\.RememberedPlayerCtrl)$/;
const viseRetenu = v => !!v && v.split(',').every(x => DEFENSEUR_RETENU.test(x.trim()));
statiqueTenable = (g => function (t) { return g(t.Mode === 'CantAttack' && viseRetenu(t.Target) ? {...t, Target: 'Player'} : t); })(statiqueTenable);
defenseurVise = (g => function (P, def, v, src, env) {
  if (!viseRetenu(v)) return g(P, def, v, src, env);
  const l = (env && env.ctx && env.ctx.memoJ) || [], w = def.j == null && obj(P, def.pw);
  return def.j != null ? /Player\.IsRemembered/.test(v) && l.includes(def.j) : !!w && /RememberedPlayerCtrl/.test(v) && l.includes(w.ctrl);
})(defenseurVise);
/* Un effet par propriétaire : chaque adversaire qui a pioché, ou reçu un jeton, s'engage pour lui-même. */
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (t.EffectOwner !== 'RememberedOwner.Opponent') return yield* g(P, t, env);
  const js = uniquesJ((env.ctx.memo || []).map(id => obj(P, id)).filter(Boolean).map(o => o.prop)).filter(x => x.j !== env.ctrl);
  for (const {j} of js) yield* g(P, {...t, EffectOwner: 'ProprietaireRetenu'}, {...env, ctx: {...env.ctx, proprietaireRetenu: j}});
})(FORGE_API.Effect.gen);
definisEtendus = (g => function (P, v, env) { return v === 'ProprietaireRetenu' ? [{j: env.ctx.proprietaireRetenu}] : g(P, v, env); })(definisEtendus);
/* L'effet change de mains, mais « you » reste celui qui le crée : sa mémoire se prend avant que son contrôleur ne change. */
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!t.EffectOwner || t.RememberObjects !== 'You') return yield* g(P, t, env);
  yield* g(P, {...t, RememberObjects: 'CreateurRetenu'}, {...env, ctx: {...env.ctx, createurRetenu: env.ctrl}});
})(FORGE_API.Effect.gen);
definisEtendus = (g => function (P, v, env) { return v === 'CreateurRetenu' ? [{j: env.ctx.createurRetenu}] : g(P, v, env); })(definisEtendus);
forgeSait('defini', 'RememberedOwner.Opponent');
