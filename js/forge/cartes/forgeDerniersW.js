/* =====================================================================
   js/forge/cartes/forgeDerniersW.js — Les martyrs, le masque, le retard et l'ordre

   Lot F373, suite de js/forge/cartes/forgeDerniersV.js :
   - Blood of the Martyr : prendre sur soi les dégâts d'une créature ;
   - Martyrdom : une créature qui prend les dégâts d'un autre ;
   - Illusionary Mask : une créature jouée face cachée, qui se révèle au premier dégât ou au premier engagement ;
   - Ertai's Meddling : un sort qui se résoudra plus tard ;
   - Ice Cauldron : une carte gardée, et le mana qui la paiera ;
   - Word of Command : faire jouer une carte à l'adversaire, à sa place.
   ===================================================================== */

FORGE_REECRITURES.push(
  [/^A:SP\$ Effect \| ReplacementEffects\$ MartyrDamage\b.*$/m, 'A:SP$$ SangDuMartyr'],
  [/^(A:SP\$ Animate \|.*Abilities\$ Martyr \|) TransferActivator\$ True \|?/m, '$1'],
  [/^SVar:Martyr:AB\$ Effect \| Cost\$ 0 \| ValidTgts\$ Creature,Planeswalker,Player\b.*$/m, 'SVar:Martyr:AB$$ PrendLesDegats | Cost$$ 0 | ValidTgts$$ Creature,Planeswalker,Player'],
  [/^A:AB\$ Play \| Cost\$ X \|.*ReplaceIlluMask\$ True.*$/m, 'A:AB$$ MasqueIllusoire | Cost$$ X | SorcerySpeed$$ True'],
  [/^A:SP\$ ChangeZone \| Cost\$ XMin1 X U \|.*WithCountersType\$ DELAY\b.*$/m, 'A:SP$$ RetardeSort | Cost$$ XMin1 X U | TgtZone$$ Stack | TargetType$$ Spell | ValidTgts$$ Card'],
  [/^T:Mode\$ Phase \|[^\n]*Execute\$ TrigLoseDelay\b.*\n/m, ''],
  [/^A:AB\$ PutCounter \| Cost\$ X T \| RememberCostMana\$ True \|.*SubAbility\$ DBExile\b.*$/m, 'A:AB$$ Chaudron | Cost$$ X T | CheckSVar$$ Y | SVarCompare$$ EQ0'],
  [/^A:AB\$ Mana \| Cost\$ T SubCounter<1\/CHARGE> \| Produced\$ Special LastNotedType \|.*RestrictValid\$ Spell\.IsRemembered.*$/m, 'A:AB$$ ManaDuChaudron | Cost$$ T SubCounter<1/CHARGE>'],
  [/^A:SP\$ RevealHand \| ValidTgts\$ Opponent \|.*SubAbility\$ DBChoose\b(?=[^\n]*\n[\s\S]*DBManaLandOnlyEffect).*$/m, 'A:SP$$ OrdreDeJouer | ValidTgts$$ Opponent']
);
const OP_W = hostile => (t, op) => { op.op = 'forge'; op.hostile = hostile; };

/* —— Prendre les dégâts d'un autre ————————————————————————————————————————— */

/* « If damage would be dealt to any creature, you may have that damage dealt to you instead » : les dégâts tombent d'un
   coup, sans qu'on puisse interroger au milieu. On demande donc juste avant, à chaque combat et à chaque sort qui blesse,
   quelles créatures on protège. */
forgeEffet('SangDuMartyr', [], function* (P, t, env) {
  if (!P.martyrs || P.martyrs.tour !== P.tour) P.martyrs = {tour: P.tour, l: []};
  if (!P.martyrs.l.includes(env.ctrl)) P.martyrs.l.push(env.ctrl);
}, OP_W(false));
function* choisitMartyrs(P, ids) {
  if (!P.martyrs || P.martyrs.tour !== P.tour) return;
  P.martyrs.pour = new Map();
  for (const j of P.martyrs.l) {
    const libres = ids.filter(id => !P.martyrs.pour.has(id));
    if (P.joueurs[j].elimine || !libres.length) continue;
    (yield* choisitCartes(P, j, libres, libres.length, msg('q.martyr'), 'cartes', 0)).forEach(id => P.martyrs.pour.set(id, j));
  }
}
degatsCombat = (g => function* (P, passe) {
  if (P.martyrs && P.combat) yield* choisitMartyrs(P, P.champ.filter(id => P.combat.attaquants.has(id) || P.combat.bloqueurs.has(id)));
  try { return yield* g(P, passe); } finally { if (P.martyrs) P.martyrs.pour = null; }
})(degatsCombat);
const BLESSE = /Damage|Fight/;
const itemBlesse = it => (it.effets || []).some(ef => ef.ops.some(op => op.op === 'degats' || (op.t && BLESSE.test(op.t.SP || op.t.AB || op.t.DB || ''))));
resoudre = (g => function* (P, item) {
  if (P.martyrs && itemBlesse(item)) yield* choisitMartyrs(P, P.champ.filter(id => estCreature(obj(P, id))));
  const avant = P.ordre;
  /* Word of Command : le sort qu'on a fait jouer se résout encore sous l'ordre. */
  if (item.ordre) P.ordre = item.ordre;
  try { return yield* g(P, item); } finally { P.ordre = avant; if (P.martyrs) P.martyrs.pour = null; }
})(resoudre);

/* Martyrdom : N dégâts d'un autre passent à cette créature. L'activer N fois pour rien, c'est dire N une fois : on demande le nombre. */
forgeEffet('PrendLesDegats', [], function* (P, t, env) {
  const c = ciblesForge(P, env, false)[0], s = env.src && obj(P, env.src.id);
  if (!c || !s) return;
  const l = Array.from({length: 20}, (_, k) => k + 1);
  const n = l[yield* choisitUn(P, env.ctrl, l.map(String), msg('q.detournerN'), 2, env.ctx.source)];
  (P.detours = (P.detours || []).filter(d => d.tour === P.tour)).push({tour: P.tour, de: c.j != null ? 'j' + c.j : c.id, vers: s.id, n});
}, OP_W(false));
/* La capacité est gratuite : au-delà de quelques détours en attente, elle ne sert plus qu'à tourner en rond. */
activationInterdite = (g => function (P, j, o, k) {
  return (k.effet && k.effet.ops[0] && k.effet.ops[0].t && k.effet.ops[0].t.AB === 'PrendLesDegats' && (P.detours || []).filter(d => d.tour === P.tour && d.vers === o.id && d.n > 0).length >= 3) || g(P, j, o, k);
})(activationInterdite);

infligeDegats = (g => function (P, src, cible, n, combat, ...r) {
  if (!cible || n <= 0) return g(P, src, cible, n, combat, ...r);
  devoile(P, src && src.id != null ? obj(P, src.id) : null);
  devoile(P, cible.id != null ? obj(P, cible.id) : null);
  const j = P.martyrs && P.martyrs.pour && cible.id != null ? P.martyrs.pour.get(cible.id) : null;
  if (j != null) return g(P, src, {j}, n, combat, ...r);
  let reste = n, fait = 0;
  const cle = cible.j != null && cible.id == null ? 'j' + cible.j : cible.id;
  for (const d of P.detours || []) {
    const v = d.tour === P.tour && d.de === cle && d.n > 0 && reste > 0 && d.vers !== cle ? obj(P, d.vers) : null;
    if (!v || v.zone !== 'champ' || !estCreature(v)) continue;
    const k = Math.min(d.n, reste);
    d.n -= k; reste -= k;
    fait += g(P, src, v, k, combat, ...r);
  }
  return reste > 0 ? fait + g(P, src, cible, reste, combat, ...r) : fait;
})(infligeDegats);

/* —— Le masque ——————————————————————————————————————————————————————————— */

/* Le mana dépensé pour X aurait-il payé ce coût ? Les couleurs d'abord, le reste pour le générique. */
function manaAuraitPaye(c, depense) {
  const total = Object.values(depense).reduce((a, b) => a + b, 0);
  return !!c && c.total <= total && Object.entries(c.couleurs || {}).every(([k, n]) => (depense[k] || 0) >= n) &&
    (c.hybrides || []).every(h => h.some(x => /^\d+$/.test(x) || (depense[x] || 0) > (c.couleurs[x] || 0)));
}
forgeEffet('MasqueIllusoire', [], function* (P, t, env) {
  const j = env.ctrl, dep = env.ctx.manaDepense || {};
  const ids = P.joueurs[j].main.filter(id => { const d = obj(P, id).def; return d.types.includes('creature') && d.coutTexte !== 'no cost' && manaAuraitPaye(d.cout, dep); });
  const [id] = yield* choisitCartes(P, j, ids, 1, msg('q.carteMasquee'), 'cartes', 0);
  const o = id != null && obj(P, id);
  if (!o) return;
  o.sousLeMasque = true;
  if (yield* lanceSort(P, j, {k: 'lancer', id, depuis: 'main', variante: 'morph'})) P.cartes[o.cid].masque = true;
  else if (obj(P, id)) obj(P, id).sousLeMasque = false;
}, OP_W(false));
/* « Without paying its mana cost » : la face cachée ne coûte rien, le X l'a payée. */
variantesSort = (g => function (P, j, o, depuis, ...r) {
  return o.sousLeMasque ? [{variante: 'morph', mana: coutManaVide(), autre: null, def: defFaceCachee(o.def)}] : g(P, j, o, depuis, ...r);
})(variantesSort);
/* « If it would assign or deal damage, be dealt damage, or become tapped, instead it's turned face up » et le fait. */
function devoile(P, o) {
  const k = o && o.zone === 'champ' && o.faceCachee && P.cartes[o.cid];
  if (!k || !k.masque) return;
  k.masque = false;
  retourneFace(P, o);
}
engageObjet = (g => function (P, o, ...r) { if (o && !o.engage) devoile(P, o); return g(P, o, ...r); })(engageObjet);
degatsCombat = (g => function* (P, passe) {
  if (P.combat) P.champ.slice().forEach(id => { if (P.combat.attaquants.has(id) || P.combat.bloqueurs.has(id)) devoile(P, obj(P, id)); });
  return yield* g(P, passe);
})(degatsCombat);

/* —— Le retard ——————————————————————————————————————————————————————————— */

const CAP_RETARD = {genre: 'declenchee', texte: msg('cap.finRetard'), effet: {ops: [{op: 'finRetard', hostile: false}], cibles: [], modes: null}};
forgeEffet('RetardeSort', [], function* (P, t, env) {
  const o = ciblesForge(P, env, false)[0], it = o && P.pile.find(x => x.sort && x.id === o.id);
  if (!it) return;
  retireDeLaPile(P, o.id);
  const n = obj(P, deplace(P, o.id, 'exil'));
  jn(P, 'jn.retarde', {carte: it.def.nom, n: env.ctx.x || 1});
  if (!n) return;
  n.retard = {j: it.ctrl, item: it};
  n.marq.delay = env.ctx.x || 1;
}, OP_W(true));
emet = (g => function (P, e) {
  if (e.t === 'etape' && e.etape === 'entretien') for (const J of P.joueurs) for (const id of J.exil) {
    const o = obj(P, id);
    if (!o || !o.retard || o.retard.j !== P.actif || !(o.marq.delay > 0)) continue;
    o.marq.delay--; P.ver++;
    if (!o.marq.delay) P.enAttente.push({src: o.id, ctrl: P.actif, cap: CAP_RETARD, evt: {t: 'etape', etape: 'entretien', actif: P.actif}});
  }
  return g(P, e);
})(emet);
/* Le sort revient sur la pile tel qu'il était : mêmes modes, mêmes cibles, même X. */
OPS.finRetard = function* (P, op, ctx) {
  const o = obj(P, ctx.source), r = o && o.zone === 'exil' && o.retard;
  if (!r) return;
  const id = deplace(P, o.id, 'pile');
  if (id == null) return;
  Object.assign(obj(P, id), {def: r.item.def, ctrl: r.j, x: r.item.x || 0});
  P.pile.push({...r.item, id}); P.ver++;
  jn(P, 'jn.finRetard', {carte: r.item.def.nom});
};

/* —— Le chaudron ————————————————————————————————————————————————————————— */

forgeEffet('Chaudron', ['CheckSVar', 'SVarCompare'], function* (P, t, env) {
  const s = env.src && obj(P, env.src.id), dep = env.ctx.manaDepense || {}, note = choixDe(P, env.src);
  if (s && s.zone === 'champ') poseMarqueurs(P, s, 'charge', 1, s);
  note.chaudron = {mana: Object.entries(dep).flatMap(([k, n]) => Array(n).fill(k)), cid: null};
  const [id] = yield* choisitCartes(P, env.ctrl, P.joueurs[env.ctrl].main.filter(x => !obj(P, x).def.types.includes('land')), 1, msg('q.carteChaudron'), 'cartes', 0);
  const o = id != null ? obj(P, deplace(P, id, 'exil')) : null;
  if (!o) return;
  o.lancable = {j: env.ctrl};
  note.chaudron.cid = o.cid;
}, OP_W(false));
/* Le mana noté va à la réserve restreinte : il ne paie que la dernière carte exilée. */
forgeEffet('ManaDuChaudron', [], function* (P, t, env) {
  const c = choixDe(P, env.src).chaudron, J = P.joueurs[env.ctrl];
  if (!c) return;
  (J.poolR = J.poolR || []).push(...c.mana.map(l => ({l, valid: 'Spell.duChaudron_' + (c.cid == null ? 0 : c.cid), porte: null, source: null})));
  P.ver++;
}, OP_W(false));

/* —— L'ordre ————————————————————————————————————————————————————————————— */

directeurDe = (g => function (P, j) { return P.ordre && P.ordre.cible === j ? P.ordre.par : g(P, j); })(directeurDe);
/* « Only mana abilities of lands that player controls » : le reste de ses sources ne paie pas ce sort-là. */
sourcesMana = (g => function (P, j, pour) {
  const l = g(P, j, pour);
  return P.ordre && P.ordre.terrains && P.ordre.cible === j ? l.filter(s => estType(obj(P, s.id), 'land')) : l;
})(sourcesMana);
forgeEffet('OrdreDeJouer', [], function* (P, t, env) {
  const c = ciblesForge(P, env, false)[0], j = c && c.j;
  if (j == null || !P.joueurs[j].main.length) return;
  const [id] = yield* choisitCartes(P, env.ctrl, P.joueurs[j].main.slice(), 1, msg('q.ordreDeJouer'), 'cartes', 1), o = id != null && obj(P, id);
  if (!o) return;
  const avant = P.ordre, n = P.pile.length;
  P.ordre = {cible: j, par: env.ctrl, terrains: true};
  try {
    if (estType(o, 'land')) { if (P.actif === j && P.joueurs[j].terrainsJoues < terrainsParTour(P, j) && !terrainInterdit(P, j, o, 'main')) yield* joueTerrain(P, j, {id: o.id, depuis: 'main'}); }
    else if (!sortInterdit(P, j, o, 'main', o.def) && (yield* lanceSort(P, j, {k: 'lancer', id: o.id, depuis: 'main', variante: null}))) P.pile.slice(n).filter(it => it.sort).forEach(it => { it.ordre = {cible: j, par: env.ctrl}; });
  } finally { P.ordre = avant; }
}, OP_W(true));
