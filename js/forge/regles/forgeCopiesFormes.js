/* =====================================================================
   js/forge/regles/forgeCopiesFormes.js — Des copies de sorts retouchées

   Lot F352.
   - **`CopySpellAbility | SetPower$ | SetToughness$ | AddTypes$`** (Donal, Salinae, Tawnos) : la copie d'un sort
     de permanent devient un jeton 1/1, ou d'un type de plus ;
   - **`RememberCopies$`** (Shiko and Narset, Tempt with Mayhem) : savoir si l'on a copié, et qui l'a fait ;
   - **`DefinedTarget$ OppNonTriggered…`** (Zevlor) : une copie par autre adversaire, qui le vise lui ou l'un de
     ses permanents ;
   - la cause des dégâts (Imodane) : le sort qui les inflige garde ses cibles sur l'évènement ;
   - des jetons qui se souviennent d'une carte (Hofri Ghostforge, Timothar).
   ===================================================================== */

/* —— Une copie d'une autre forme ——————————————————————————————————————————————— */

copieSort = (g => function* (P, j, o, it, nouvelles) {
  const n = P.pile.length;
  yield* g(P, j, o, it, nouvelles);
  const f = P.copieForme;
  if (f) P.pile.slice(n).forEach(x => (x.effets || []).forEach(ef => ef.ops.forEach(op => {
    if (op.op !== 'copieJeton') return;
    op.def = {...op.def, force: f.force != null ? f.force : op.def.force, endurance: f.endurance != null ? f.endurance : op.def.endurance,
      types: [...new Set([...op.def.types, ...f.types])], sousTypes: [...new Set([...(op.def.sousTypes || []), ...f.sousTypes])]};
    delete op.def._eph;
  })));
  if (P.copieurs && P.pile.length > n) P.copieurs.push(j);
})(copieSort);

FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  const formes = t.SetPower != null || t.SetToughness != null || t.AddTypes != null, a = [P.copieForme, P.copieurs];
  P.copieForme = formes ? {force: t.SetPower != null ? forgeNombre(P, t.SetPower, env) : null, endurance: t.SetToughness != null ? forgeNombre(P, t.SetToughness, env) : null,
    ...typesForge(String(t.AddTypes || '').replace(/ & /g, ','))} : null;
  P.copieurs = t.RememberCopies === 'True' ? [] : null;
  const sorts = P.copieurs ? objetsForge(P, t, env, 'Targeted').filter(o => o && o.zone === 'pile') : [];
  try {
    yield* g(P, t, env);
    if (P.copieurs && P.copieurs.length) {
      sorts.forEach(o => retiensForge(env.ctx, o.id));
      env.ctx.copieurs = [...(env.ctx.copieurs || []), ...P.copieurs];
    }
  } finally { [P.copieForme, P.copieurs] = a; }
})(FORGE_API.CopySpellAbility.gen);
forgeSait('param', 'CopySpellAbility.SetPower', 'CopySpellAbility.SetToughness', 'CopySpellAbility.AddTypes', 'CopySpellAbility.RememberCopies');
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'PlayerCountRememberedController' && q === 'Amount' ? new Set((env.ctx || {}).copieurs || []).size : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'PlayerCountRememberedController$Amount');

/* —— Ce que vise un sort ——————————————————————————————————————————————————————— */

const VISE_FILTRE = /^IsTargeting (Valid Permanent|Player)$/;
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = VISE_FILTRE.exec(p);
  return m ? !!P && ciblesDuSort(P, o.id).some(x => (x.j != null) === (m[1] === 'Player') && (x.j != null || x.zone === 'champ')) : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'IsTargeting Valid Permanent', 'IsTargeting Player');

/* Zevlor : pour chaque adversaire que le sort ne touche pas, une copie qui le vise, lui ou un permanent à lui. */
const VISE_LES_AUTRES = 'OppNonTriggeredSpellAbilityTargetsOrController';
forgeValeurs('CopySpellAbility.DefinedTarget', ['Self', VISE_LES_AUTRES]);
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  if (t.DefinedTarget !== VISE_LES_AUTRES) return yield* g(P, t, env);
  const e = (env.ctx && env.ctx.evt) || {}, it = P.pile.find(x => x.id === e.id), o = obj(P, e.id);
  if (!it || !o) return;
  const touches = ciblesDuSort(P, e.id).map(c => c.j != null ? c.j : c.ctrl);
  const k = it.effets.findIndex(ef => ef.cibles.some(c => c.length)), i = k < 0 ? -1 : it.effets[k].cibles.findIndex(c => c.length);
  if (k < 0) return;
  for (const j of adversaires(P, env.ctrl).filter(x => !touches.includes(x))) {
    const cands = ciblesLegales(P, it.effets[k].slots[i], o, env.ctrl, o.def.couleurs || []).filter(c => typeof c === 'object' ? c.j === j : (obj(P, c) || {}).ctrl === j && obj(P, c).zone === 'champ');
    if (!cands.length) continue;
    const c = cands[yield* choisitUn(P, env.ctrl, cands.map(x => typeof x === 'object' ? P.joueurs[x.j].nom : nomObj(P, x)), msg('qv.choisir'), 0, env.ctx.source)];
    const n = P.pile.length;
    yield* copieSort(P, env.ctrl, o, it, false);
    P.pile.slice(n).forEach(x => { x.effets[k].cibles[i] = [c]; });
  }
})(FORGE_API.CopySpellAbility.gen);

/* —— La cause des dégâts ——————————————————————————————————————————————————————— */

/* Le sort quitte la pile en se résolvant, et ses cibles avec lui : l'évènement les emporte. */
resoudre = (g => function* (P, item) {
  const avant = P.itemRes;
  P.itemRes = item;
  try { return yield* g(P, item); } finally { P.itemRes = avant; }
})(resoudre);
emet = (g => function (P, e) {
  const it = P.itemRes;
  if (e.t === 'degatsObjet' && !e.combat && it && it.effets && (!it.capacite || it.copie)) e.cause = [...new Set([].concat(...it.effets.map(ef => [].concat(...ef.cibles))).map(c => typeof c === 'object' ? 'j' + c.j : c))];
  return g(P, e);
})(emet);
FORGE_MODES.DamageDone = (g => (P, t, e, s, env) => g(P, t, e, s, env) &&
  (!t.ValidCause || (!!e.cause && e.cause.length === 1)) && (!t.TargetRelativeToCause || (!!e.cause && e.cause.includes(e.id))))(FORGE_MODES.DamageDone);
forgeSait('param', 'DamageDone.ValidCause', 'DamageDone.TargetRelativeToCause');
forgeValeurs('DamageDone.ValidCause', ['Spell.numTargets EQ1']);
forgeValeurs('DamageDone.TargetRelativeToCause', ['Creature.targetedBy']);
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  return p === 'numTargets EQ1' ? !!P && new Set(ciblesDuSort(P, o.id).map(x => x.j != null ? 'j' + x.j : x.id)).size === 1 : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'numTargets EQ1');

/* Agrus Kos : la capacité qui ne vise que lui, copiée pour chaque autre créature qu'elle pourrait viser. */
const capaciteVisant = (P, source) => [...P.pile].reverse().find(x => x.capacite && x.source === source);
sourceCiblante = (g => function (P, e, v, s, env) {
  if (v !== 'Ability.numTargets EQ1') return g(P, e, v, s, env);
  const it = e.sort ? null : capaciteVisant(P, e.source);
  return !!it && new Set([].concat(...it.effets.map(ef => [].concat(...ef.cibles))).map(c => typeof c === 'object' ? 'j' + c.j : c)).size === 1;
})(sourceCiblante);
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  const e = (env.ctx && env.ctx.evt) || {};
  if (!t.CopyForEachCanTarget || t.Defined !== 'TriggeredSourceSA' || e.t !== 'cible' || e.sort) return yield* g(P, t, env);
  const it = capaciteVisant(P, e.source), src = it && (obj(P, it.source) || it.lki);
  const k = it ? it.effets.findIndex(ef => ef.cibles.some(c => c.length)) : -1;
  if (k < 0 || !src) return;
  const i = it.effets[k].cibles.findIndex(c => c.length), deja = it.effets[k].cibles[i][0];
  const cands = ciblesLegales(P, it.effets[k].slots[i], src, it.ctrl, (src.lki ? src.couleurs : src.def.couleurs) || [])
    .filter(c => typeof c !== 'object' && c !== deja && forgeValideObjet(P, obj(P, c), t.CopyForEachCanTarget, env.src, env.ctrl, env));
  for (const c of cands) P.pile.push({...it, id: P.prochainId++, copie: true, ctrl: env.ctrl, nom: it.nom + ' (copie)', manaDeSources: null,
    effets: it.effets.map((ef, a) => ({...ef, cibles: ef.cibles.map((cs, b) => a === k && b === i ? [c] : cs.slice())}))});
  if (cands.length) jn(P, 'jn.copieCapacite', {jo: P.joueurs[env.ctrl].nom, carte: it.nom});
})(FORGE_API.CopySpellAbility.gen);

/* —— Un jeton qui se souvient ——————————————————————————————————————————————————— */

/* La mémoire tient à la carte du jeton : ses propres déclencheurs y liront `Remembered`. */
for (const api of ['CopyPermanent', 'Token']) {
  FORGE_API[api].gen = (g => function* (P, t, env) {
    const avant = new Set(P.champ), quoi = t.TokenRemembered ? forgeDefinis(P, t.TokenRemembered, env).filter(o => o && o.j == null).map(o => o.id) : null;
    yield* g(P, t, env);
    if (quoi) P.champ.filter(id => !avant.has(id)).forEach(id => { const o = obj(P, id); if (o.jeton || o.def.jeton || P.cartes[o.cid].jeton) P.cartes[o.cid].memo = quoi.slice(); });
  })(FORGE_API[api].gen);
  forgeSait('param', api + '.TokenRemembered');
}
