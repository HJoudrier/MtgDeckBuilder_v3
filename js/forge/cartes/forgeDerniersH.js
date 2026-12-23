/* =====================================================================
   js/forge/cartes/forgeDerniersH.js — Ce qu'une seule carte demandait encore, VI

   Lot F365, le reste :
   - deux joueurs qui se dirigent l'un l'autre (Cruel Entertainment), une
     enchère dont la première mise est libre (Pain's Reward), un vote dont
     les bulletins sont des créatures (Trap the Trespassers) ;
   - payer la valeur de mana du sort en points de vie (Marshland
     Bloodcaster), exiler assez de symboles noirs (Baron Helmut Zemo) ;
   - un dé dans un remplacement de blessures (Goblin Bowling Team) ;
   - des textes de script ramenés à ce que le moteur sait déjà jouer :
     Tetravus, Sabertooth Cobra, Frogkin Kidnapper, Firestorm Phoenix,
     Vodalian War Machine, Kylox's Voltstrider.
   Simplifications : Sabertooth Cobra propose de payer à chaque étape de fin
   plutôt qu'à tout moment ; la carte que Firestorm Phoenix laisse en main
   n'est pas montrée aux autres joueurs.
   ===================================================================== */

FORGE_REECRITURES.push(
  /* « Each of target two players controls the other » : deux cibles d'un seul effet valent les trois du script. */
  [/^A:SP\$ ChoosePlayer \| ValidTgts\$ Player \|[^\n]*Choices\$ ThisTargetedPlayer \|[^\n]*SubAbility\$ DBControlPlayer1[^\n]*$/m,
    'A:SP$$ ControlPlayer | ValidTgts$$ Player | TargetMin$$ 2 | TargetMax$$ 2 | Controller$$ LAutre'],
  /* Le bulletin est la créature retenue, et l'effet se joue une fois pour chacune. */
  [/SubAbility\$ DBRepeatStun([^\n]*\n)SVar:DBRepeatStun:[^\n]*\n(SVar:DBPutCounter:DB\$ PutCounter \| Defined\$ )Imprinted([^\n]*\n)(SVar:DBTap:DB\$ Tap \| Defined\$ )Imprinted/,
    'BulletinSubAbility$$ DBPutCounter$1$2Remembered$3$4Remembered'],
  [/^SVar:RollDamage:DB\$ RollDice \| ResultSVar\$ Result \| SubAbility\$ DmgPlus\n(SVar:DmgPlus:[^\n]*\n)SVar:X:ReplaceCount\$DamageAmount\/Plus\.Result/m,
    '$1SVar:X:ReplaceCount$$DamageAmount/Plus.DeLance\nSVar:DeLance:Count$$DeLance'],
  [/(ReplaceWith\$ )RollDamage\b/, '$1DmgPlus'],
  /* « Exile any number of tokens created with ~. If you do, put that many counters » : un choix, puis un compte. */
  [/^SVar:TrigPutCounters:AB\$ PutCounter \| Cost\$ Exile<X\/Creature\.IsRemembered\/Tetravite>[^\n]*$/m,
    'SVar:TrigPutCounters:DB$$ ChooseCard | Defined$$ You | Choices$$ Creature.IsRemembered | ChoiceZone$$ Battlefield | MinAmount$$ 0 | Amount$$ TETRA | SubAbility$$ TetraPose\n' +
    'SVar:TetraPose:DB$$ PutCounter | Defined$$ Self | CounterType$$ P1P1 | CounterNum$$ TETRB | SubAbility$$ TetraExil\nSVar:TetraExil:DB$$ ChangeZone | Defined$$ ChosenCard | Origin$$ Battlefield | Destination$$ Exile\n' +
    'SVar:TETRA:Count$$Valid Creature.IsRemembered\nSVar:TETRB:Count$$ChosenSize'],
  /* L'échappatoire à payer devient une question de l'effet lui-même, posée à chaque étape de fin. */
  [/Abilities\$ PayUp \| Duration\$ Permanent \| Triggers\$ PoisonTrig([^\n]*\n)SVar:PayUp:[^\n]*\n/,
    'Duration$$ Permanent | Triggers$$ PoisonTrig,PayUp$1SVar:PayUp:Mode$$ Phase | Phase$$ End of Turn | TriggerZones$$ Command | Execute$$ PayExil | TriggerDescription$$ Payer pour échapper au poison.\n' +
    'SVar:PayExil:DB$$ ChangeZone | Defined$$ Self | Origin$$ Command | Destination$$ Exile | UnlessCost$$ 2 | UnlessPayer$$ Remembered | UnlessSwitched$$ True\n'],
  /* « Its owner may pay {3} to return it » : la capacité se pose sur la carte exilée, où son propriétaire l'active. */
  [/^SVar:DBRansom:DB\$ Effect \| Duration\$ Permanent \| Abilities\$ PayUp \| RememberObjects\$ RememberedLKI \| ForgetOnMoved\$ Exile/m, 'SVar:DBRansom:DB$$ Animate | Defined$$ Remembered | Duration$$ Permanent | Abilities$$ PayUp'],
  [/^SVar:PayUp:ST\$ ChangeZone \| Cost\$ 3 \| Defined\$ Remembered \| Origin\$ Exile \| Destination\$ Hand \| Activator\$ RememberedOwner \| ActivationZone\$ Command/m,
    'SVar:PayUp:AB$$ ChangeZone | Cost$$ 3 | Defined$$ Self | Origin$$ Exile | Destination$$ Hand | ActivationZone$$ Exile'],
  /* L'interdiction de relancer tombe quand la carte quitte la main, ce que `ForgetOnMoved$` dit déjà. */
  [/Triggers\$ ComeBack \| RememberObjects\$ ReplacedCard \| Duration\$ UntilYourNextTurn \| StaticAbilities\$ CantBeCast,KWShow/,
    'RememberObjects$$ Remembered | ForgetOnMoved$$ Hand | Duration$$ UntilYourNextTurn | StaticAbilities$$ CantBeCast'],
  /* Les marqueurs se comptent sur la carte une fois exilée : on les pose après, non pendant le voyage. */
  [/\| WithCountersType\$ TIME \| WithCountersAmount\$ X \| SubAbility\$ DBAddTrigger( \| RememberChanged\$ True \| Mandatory\$ True[^\n]*)/,
    '| SubAbility$$ MarqueExil$1\nSVar:MarqueExil:DB$$ PutCounter | Defined$$ Remembered | CounterType$$ TIME | CounterNum$$ X | EnExil$$ True | SubAbility$$ DBAddTrigger'],
  /* L'effet qui remet le sort sous la bibliothèque n'a plus rien à remplacer ensuite : inutile qu'il s'exile. */
  [/^(SVar:MoveLibrary:DB\$ ChangeZone \| Defined\$ ReplacedCard \| Origin\$ Stack \| Destination\$ Library \| LibraryPosition\$ -1) \| SubAbility\$ ExileSelf/m, '$1'],
  /* Les ondins engagés pour payer se retiennent à la résolution, sur le permanent. */
  [/^T:Mode\$ AbilityCast \| ValidCard\$ Card\.Self \| Static\$ True \| Execute\$ TrigStore[^\n]*\nSVar:TrigStore:DB\$ Bookkeeping \| RememberObjects\$ TriggeredSpellAbility>TappedCards/m,
    'SVar:TrigStore:DB$$ Bookkeeping | RememberObjects$$ Tapped'],
  [/^(A:AB\$ Effect \| Cost\$ tapXType<1\/Merfolk>[^\n]*?\| StaticAbilities\$ CanAttack)/m, '$1 | SubAbility$$ TrigStore'],
  [/^(A:AB\$ Pump \| Cost\$ tapXType<1\/Merfolk>[^\n]*?\| NumDef\$ \+1)/m, '$1 | SubAbility$$ TrigStore']
);

/* —— Se diriger l'un l'autre ————————————————————————————————————————————— */

FORGE_API.ControlPlayer.prepare = (p => function (t, op) { return p.call(this, t.Controller === 'LAutre' ? {...t, Controller: undefined} : t, op); })(FORGE_API.ControlPlayer.prepare);
FORGE_API.ControlPlayer.gen = (g => function* (P, t, env) {
  if (t.Controller !== 'LAutre') return yield* g(P, t, env);
  const l = ciblesForge(P, env, false).filter(x => x && x.j != null).map(x => x.j);
  /* Une des deux cibles devenue illégale : plus personne ne dirige l'autre. */
  if (l.length !== 2) return;
  for (const [cible, par] of [[l[0], l[1]], [l[1], l[0]]]) {
    (P.controles = P.controles || []).push({cible, par, depuis: P.tour, vu: false});
    jn(P, 'jn.dirigera', {jo: P.joueurs[par].nom, autre: P.joueurs[cible].nom});
  }
})(FORGE_API.ControlPlayer.gen);
forgeSait('param', 'ControlPlayer.Controller');
forgeSait('defini', 'LAutre');

/* —— Une enchère qui s'ouvre où l'on veut —————————————————————————————————— */

FORGE_API.BidLife.gen = (g => function* (P, t, env) {
  if (t.StartBidding !== 'Any') return yield* g(P, t, env);
  const vie = P.joueurs[env.ctrl].vie;
  P.miseOuverte = yield* choisitUn(P, env.ctrl, Array.from({length: 21}, (_, k) => String(k)), msg('q.miseOuverture'), Math.max(0, Math.min(4, vie - 6)), env.ctx.source);
  try { yield* g(P, t, env); } finally { P.miseOuverte = 0; }
})(FORGE_API.BidLife.gen);
forgeSait('param', 'BidLife.StartBidding');
forgeValeurs('BidLife.StartBidding', ['Any']);

/* —— Voter pour une créature ————————————————————————————————————————————— */

FORGE_API.Vote.prepare = (p => function (t, op) { return t.BulletinSubAbility ? sousEffets(op, [t.BulletinSubAbility]) : !p || p.call(this, t, op); })(FORGE_API.Vote.prepare);
FORGE_API.Vote.gen = (g => function* (P, t, env) {
  if (!t.BulletinSubAbility) return yield* g(P, t, env);
  const voix = new Map(), ids = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.VoteCard, env.src, env.ctrl, env)).map(o => o.id);
  if (!ids.length) return;
  for (const x of forgeDefinis(P, t.Defined || 'Player', env)) {
    const j = joueurDe(x);
    if (j == null || P.joueurs[j].elimine) continue;
    /* Un adversaire préfère voir étourdie la créature d'un autre, et à défaut sa plus faible. */
    const prix = id => { const o = obj(P, id); return (o.ctrl === j ? -100 : 0) + (o.ctrl === j ? -1 : 1) * (car(P, o).force || 0); };
    const [id] = yield* choisitCartes(P, j, ids.slice().sort((a, b) => prix(b) - prix(a)), 1, msg('q.voter'), 'cartes', 1);
    if (id != null) voix.set(id, (voix.get(id) || 0) + 1);
  }
  jn(P, 'jn.vote', {liste: [...voix].map(([id, n]) => `${obj(P, id).def.nom} ${n}`).join(', ')});
  for (const [id, n] of voix) yield* executeOps(P, env.op.sous[t.BulletinSubAbility], {...env.ctx, memo: [id], vars: {...(env.ctx.vars || {}), Votes: n}});
})(FORGE_API.Vote.gen);
forgeSait('param', 'Vote.BulletinSubAbility', 'Vote.RememberVotedObjects');

/* —— Des coûts ——————————————————————————————————————————————————————————— */

/* « Pay life equal to its mana value » au lieu du coût : la valeur n'est connue qu'avec le sort, elle attend sous un nom. */
const VIE_DU_SORT = 'PayLife<ConvertedManaCost>';
alternativeLisible = (g => function (t) { return g(t.Cost === VIE_DU_SORT ? {...t, Cost: 'PayLife<1>'} : t); })(alternativeLisible);
variantesEtendues = (g => function (P, j, o, depuis, essaie) {
  const avant = mvDuCoutLu;
  mvDuCoutLu = mvDe(o);
  try { return g(P, j, o, depuis, essaie); } finally { mvDuCoutLu = avant; }
})(variantesEtendues);
let mvDuCoutLu = null;
coutForge = (g => function (txt, ...r) { return g(txt === VIE_DU_SORT && mvDuCoutLu != null ? `PayLife<${mvDuCoutLu}>` : txt, ...r); })(coutForge);

/* « Exile any number of black cards with fifteen or more black mana symbols among their mana costs ». */
const symbolesDe = (P, id, l) => obj(P, id).def.cout ? (obj(P, id).def.cout.sym || []).filter(s => s.replace(/[{}]/g, '').split('/').includes(l)).length : 0;
const candidatsSymboles = (P, j, o, c) => P.joueurs[j].cimetiere.filter(id => id !== o.id && correspond(P, obj(P, id), c.desc, o, j) && symbolesDe(P, id, c.lettre));
const totalSymboles = (P, ids, l) => ids.reduce((s, id) => s + symbolesDe(P, id, l), 0);
coutForge = (g => function (txt, ...r) {
  const m = /ExileFromGrave<1\+\/([^/>]+?)\+withTotalManaSymbols_Black_GE(\d+)(?:\/[^>]*)?>/.exec(String(txt || ''));
  if (!m) return g(txt, ...r);
  const c = g(txt.replace(m[0], '').trim() || '0', ...r);
  if (c) c.cout.exileSymboles = {n: +m[2], lettre: 'B', desc: descForge(m[1])};
  return c;
})(coutForge);
CHAMPS_COUTS_B.push('exileSymboles');
coutAutrePossible = (g => function (P, j, o, c) {
  return (!c || !c.exileSymboles || totalSymboles(P, candidatsSymboles(P, j, o, c.exileSymboles), c.exileSymboles.lettre) >= c.exileSymboles.n) && g(P, j, o, c);
})(coutAutrePossible);
paieAutre = (g => function* (P, j, o, c) {
  if (!c || !c.exileSymboles) return yield* g(P, j, o, c);
  const d = c.exileSymboles, ids = candidatsSymboles(P, j, o, d).sort((a, b) => symbolesDe(P, b, d.lettre) - symbolesDe(P, a, d.lettre));
  /* Le moins qu'il faille en prendre : les plus chargées d'abord ; un choix trop court se complète de même. */
  let k = 0;
  while (totalSymboles(P, ids.slice(0, k), d.lettre) < d.n) k++;
  const pris = yield* choisitCartes(P, j, ids, ids.length, msg('qv.exiler'), 'cartes', k);
  for (const id of ids) { if (totalSymboles(P, pris, d.lettre) >= d.n) break; if (!pris.includes(id)) pris.push(id); }
  o.exilSymboles = pris.map(id => deplace(P, id, 'exil')).filter(id => id != null);
  return yield* g(P, j, o, c);
})(paieAutre);
FORGE_API.Play.prepare = (p => function (t, op) { return p.call(this, t.CopyCard === 'True' && t.Defined === 'ExiledWith' ? {...t, Amount: undefined} : t, op); })(FORGE_API.Play.prepare);
FORGE_API.Play.gen = (g => function* (P, t, env) {
  if (t.CopyCard !== 'True' || t.Defined !== 'ExiledWith') return yield* g(P, t, env);
  const o = env.src && obj(P, env.src.id) || env.src, ids = ((o && o.exilSymboles) || []).filter(id => obj(P, id) && !estType(obj(P, id), 'land'));
  const l = yield* choisitCartes(P, env.ctrl, ids, forgeNombre(P, t.Amount || 1, env), msg('qv.choisirCarte'), 'cartes', 0);
  yield* g(P, {...t, Defined: 'Remembered', Amount: undefined, Optional: undefined}, {...env, ctx: {...env.ctx, memo: l}});
})(FORGE_API.Play.gen);
forgeSait('param', 'Play.Boast');

/* —— Et le reste ————————————————————————————————————————————————————————— */

/* « Roll a six-sided die. It deals that much damage plus the result instead ». */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'Count' || q !== 'DeLance') return g(P, tete, q, env);
  const n = 1 + entierHasard(P.rng, 6);
  jn(P, 'jn.lanceDes', {jo: P.joueurs[env.ctrl].nom, n: 1, jets: String(n)});
  emet(P, {t: 'de', joueur: env.ctrl, n, faces: 6, nb: 1, max: n});
  return n;
})(exprEtendue);
forgeSait('expr', 'Count$DeLance');

/* « Reveal target face-down permanent. If it's a creature card, you may turn it face up » (Hauntwoods Shrieker). */
FORGE_API.SetState.gen = (g => function* (P, t, env) {
  if (t.RevealFirst !== 'True') return yield* g(P, t, env);
  for (const o of objetsForge(P, t, env).filter(x => x && x.zone === 'champ' && x.faceCachee && x.vraieDef)) {
    jn(P, 'jn.revele', {jo: P.joueurs[o.ctrl].nom, cartes: o.vraieDef.nom});
    if (!o.vraieDef.types.includes(String(t.ValidNewFace || 'Creature').toLowerCase())) continue;
    if ((yield question(P, env.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.retournerFace', {carte: o.vraieDef.nom}), source: o.id})) === 1) retourneFace(P, o);
  }
})(FORGE_API.SetState.gen);
forgeSait('param', 'SetState.RevealFirst', 'SetState.ValidNewFace');
forgeValeurs('SetState.ValidNewFace', ['Creature']);

/* « A colour it doesn't already have protection from » : le hasard ne retombe pas sur ce que la carte a déjà. */
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (t.NoRepetition !== 'True') return yield* g(P, t, env);
  const o = objetsForge(P, t, env).find(x => x && x.j == null), c = choixDe(P, env.src);
  const cle = o && o.id + '@' + P.tour, dit = c.repetes && c.repetes.cle === cle ? c.repetes.mots : [];
  const l = String(t.KW).split('&').map(x => x.trim()), reste = l.filter(k => !dit.includes(k));
  if (!reste.length) return;
  const k = reste[entierHasard(P.rng, reste.length)];
  c.repetes = {cle, mots: [...dit, k]};
  yield* g(P, {...t, RandomKeyword: undefined, NoRepetition: undefined, KW: k}, env);
})(FORGE_API.Pump.gen);
forgeSait('param', 'Pump.NoRepetition', 'Animate.AddSVar', 'Play.Destination');

/* Retirer un marqueur à tous s'entend comme en retirer un à chacun : « when the last time counter is removed » attendait un évènement que l'effet taisait. */
FORGE_API.RemoveCounterAll.gen = (g => function* (P, t, env) {
  const avant = [...P.champ, ...[].concat(...P.joueurs.map(J => J.exil))].map(id => obj(P, id)).filter(o => o.marq).map(o => [o.id, {...o.marq}]);
  yield* g(P, t, env);
  for (const [id, m] of avant) {
    const o = obj(P, id);
    if (o) for (const k in m) if (m[k] > (o.marq[k] || 0)) emet(P, {t: 'marqueurRetire', id, genre: k, n: m[k] - (o.marq[k] || 0), par: env.ctrl});
  }
})(FORGE_API.RemoveCounterAll.gen);

/* « If you cast a creature this way, it gains haste » : le sort, encore sur la pile, le garde pour le permanent qu'il deviendra (Alaundo). */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  /* Le geste ordinaire ne marque que des permanents. */
  if (t.EnExil !== 'True') return yield* g(P, t, env);
  const n = forgeNombre(P, t.CounterNum, env), genre = genreMarqueur(t.CounterType);
  objetsForge(P, t, env).filter(o => o && o.zone === 'exil').forEach(o => { o.marq[genre] = (o.marq[genre] || 0) + n; P.ver++; });
})(FORGE_API.PutCounter.gen);
forgeSait('param', 'PutCounter.EnExil');
const hatePourLeSort = t => t.PumpZone === 'Stack' && t.KW === 'Haste' && t.Defined === 'Self' && !t.NumAtt && !t.NumDef;
FORGE_API.Pump.prepare = (p => function (t, op) { return hatePourLeSort(t) || !p || p.call(this, t, op); })(FORGE_API.Pump.prepare);
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (!hatePourLeSort(t)) return yield* g(P, t, env);
  const o = [...P.pile].reverse().map(it => it.sort && obj(P, it.id)).find(x => x && env.src && x.cid === env.src.cid);
  if (o) { o.hateEnArrivant = true; P.ver++; }
})(FORGE_API.Pump.gen);
deplace = (g => function (P, id, vers, ...r) {
  const o = obj(P, id), hate = o && o.zone === 'pile' && o.hateEnArrivant && vers === 'champ';
  /* Firestorm Phoenix : mourir, c'est revenir en main, et n'en plus sortir avant son prochain tour. */
  const retour = o && o.zone === 'champ' && vers === 'cimetiere' && !o.jeton && REMPL_RETOUR.vu && remplacementsEnJeu(P).find(x => x.src.id === o.id && x.r.forme === 'retourEtInterdit');
  const n = g(P, id, retour ? 'main' : vers, ...r);
  if (hate && n != null && obj(P, n)) obj(P, n).mods.push({f: 0, e: 0, mots: MOT.CELERITE, fin: 'jamais'});
  if (retour && n != null) suiteRemplacement(P, retour.r.suiteRetour.ops, {...ctxRemplacement(o, null, null, 0), memo: [n]});
  return n;
})(deplace);

const REMPL_RETOUR = {vu: false};
const suiteDuRetour = (face, r) => {
  const w = r.Event === 'Moved' && r.Origin === 'Battlefield' && r.Destination === 'Graveyard' && r.ValidCard === 'Card.Self' && r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  const s = w && w.DB === 'ChangeZone' && w.Destination === 'Hand' && w.Defined === 'ReplacedCard' && w.SubAbility && forgeSousCapacite(face, w.SubAbility);
  return s && s.DB === 'Effect' && s.RememberObjects === 'Remembered' ? s : null;
};
remplacementForge = (g => function (def, face, r) {
  const s = suiteDuRetour(face, r), e = s && effetForge(face, s, {});
  if (!e) return g(def, face, r);
  REMPL_RETOUR.vu = true;
  (def.remplacements = def.remplacements || []).push({forme: 'retourEtInterdit', t: r, face, suiteRetour: e});
  return true;
})(remplacementForge);

/* « Insects you control perpetually gain toxic 1 » : un mot à valeur, que la carte garde partout. */
const TOXIQUE_PERPETUEL = /^Toxic:(\d+)$/;
FORGE_API.PumpAll.prepare = (p => function (t, op) { return p.call(this, t.Duration === 'Perpetual' && TOXIQUE_PERPETUEL.test(t.KW || '') ? {...t, KW: undefined} : t, op); })(FORGE_API.PumpAll.prepare);
FORGE_API.PumpAll.gen = (g => function* (P, t, env) {
  const m = t.Duration === 'Perpetual' && TOXIQUE_PERPETUEL.exec(t.KW || '');
  if (!m) return yield* g(P, t, env);
  objetsDesZones(P, t.PumpZone, t.ValidCards || 'Creature', env).filter(o => o.j == null && !o.lki).forEach(o =>
    refaitCarte(P, o, d => ({params: {...(d.params || {}), toxique: ((d.params || {}).toxique || 0) + +m[1]}})));
})(FORGE_API.PumpAll.gen);

/* Ce qui change pour toujours dans une carte se change dans sa définition, à elle seule : une copie, que ses objets à venir liront. */
function refaitCarte(P, o, change) {
  const k = P.cartes[o.cid];
  if (!k) return;
  const propre = o.def === k.def;
  k.def = {...k.def, ...change(k.def)};
  if (propre) o.def = k.def;
  else o.def = {...o.def, ...change(o.def)};
  P.ver++;
}

/* « It perpetually becomes white and its mana cost becomes {5} » (Thought Partition). */
const coutSansFin = t => t.Duration === 'Perpetual' && !!t.ManaCost && estCoutManaForge(t.ManaCost);
const estCoutManaForge = s => String(s).split(' ').every(estManaForge);
FORGE_API.Animate.prepare = (p => function (t, op) { return p.call(this, coutSansFin(t) ? {...t, ManaCost: undefined} : t, op); })(FORGE_API.Animate.prepare);
FORGE_API.Animate.gen = (g => function* (P, t, env) {
  if (!coutSansFin(t)) return yield* g(P, t, env);
  const m = coutForge(t.ManaCost).cout.mana, blanc = t.OverwriteColors === 'True' ? {White: ['W'], Blue: ['U'], Black: ['B'], Red: ['R'], Green: ['G']}[t.Colors] : null;
  for (const o of objetsForge(P, t, env).filter(x => x && x.j == null && !x.lki)) refaitCarte(P, o, () => ({cout: m, mv: m.total, ...(blanc ? {couleurs: blanc} : {})}));
})(FORGE_API.Animate.gen);
forgeSait('param', 'Animate.ManaCost');
