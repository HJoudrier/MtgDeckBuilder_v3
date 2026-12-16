/* =====================================================================
   js/forgeUniquesV.js — D'autres tournures rares, suite de js/forgeUniquesU.js

   Lot F280 : la carte défaussée par un adversaire qui entre en jeu à la
   place (Loxodon Smiter, Dodecapod) ; payer avant l'étape pour échapper à
   un effet (Nafs Asp, Quenchable Fire).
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
