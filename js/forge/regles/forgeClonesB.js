/* =====================================================================
   js/forge/regles/forgeClonesB.js — Devenir la copie d'un modèle désigné

   `Clone | Defined$ TriggeredCardLKICopy` (Lazav), `Remembered` (Scion of
   the Ur-Dragon), `ChosenCard` (The Mimeoplasm), `Sacrificed`, `Exiled`… :
   sans `CloneTarget$`, `Defined$` nomme le modèle, et c'est la source qui
   en devient la copie. On prenait le modèle pour celui qui change : rien
   ne se passait.

   `Duration$ UntilTargetedUntaps` (Zygon Infiltrator) : la copie dure tant
   que son modèle reste engagé.

   Le même lot tient `ForgetCounter$` : un effet posé « for as long as it
   has a flood counter on it » (Aquitect's Will, Obsidian Fireheart) lâche
   l'objet dès que le marqueur n'y est plus.
   ===================================================================== */

const modeleDesigne = t => !!t.Defined && t.Defined !== 'Self' && !t.CloneTarget && !t.Choices;

FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (!modeleDesigne(t)) return yield* g(P, t, env);
  const o = env.src && !env.src.lki ? obj(P, env.src.id) : null;
  if (!o || o.zone !== 'champ') return;
  const avant = o.def, moi = t.GainThisAbility === 'True' ? avant.capacites.find(k => k.effet && k.effet.ops.includes(env.op)) : null;
  /* Le script suit : `defCopie()` y lit les capacités ajoutées (js/forge/regles/forgeCopiesC.js). */
  yield* g(P, {...t, CloneTarget: 'Self', _face: env.face}, env);
  /* « Except it has this ability » : celle qui vient de se résoudre, que la copie garde. */
  if (moi && o.def !== avant && !o.def.capacites.includes(moi)) { o.def = {...o.def, capacites: [...o.def.capacites, moi]}; delete o.def._eph; delete o.def._ecoute; P.ver++; }
})(FORGE_API.Clone.gen);

FORGE_API.Effect.gen = (g => function* (P, t, env) {
  const avant = new Set(P.effets || []);
  yield* g(P, t, env);
  const m = t.ForgetCounter && genreMarqueur(t.ForgetCounter);
  if (m) (P.effets || []).filter(e => !avant.has(e)).forEach(e => { e.oublieSans = m; });
})(FORGE_API.Effect.gen);
appliqueSBA = (g => function (P) {
  for (const e of (P.effets || []).filter(x => x.oublieSans)) {
    const reste = (e.memo || []).filter(id => { const o = obj(P, id); return o && o.zone === 'champ' && ((o.marq || {})[e.oublieSans] || 0) > 0; });
    if (reste.length === (e.memo || []).length) continue;
    e.memo = reste; P.ver++;
    if (!reste.length) finEffet(P, e);
  }
  return g(P);
})(appliqueSBA);

/* —— Tant que le modèle reste engagé ——————————————————————————————————————————— */

COPIE_BORNEE.UntilTargetedUntaps = 'degage';
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'UntilTargetedUntaps') return yield* g(P, t, env);
  const m = forgeDefinis(P, 'Targeted', env).find(x => x && x.j == null && !x.lki && x.zone === 'champ'), o = env.src && obj(P, env.src.id);
  if (!m || !m.engage || !o) return;
  yield* g(P, t, env);
  if (o.copieBornee && o.copieBornee.fin === 'degage') o.copieBornee.hote = m.id;
})(FORGE_API.Clone.gen);
emet = (g => function (P, e) {
  g(P, e);
  if (e.t === 'degage' || (e.t === 'zone' && e.de === 'champ')) rendCopies(P, c => c.fin === 'degage' && (c.hote === e.id || c.hote === e.ancien));
})(emet);
/* L'empreinte tient à la carte, non à sa forme : la copie la garde d'elle-même (Dermotaxi). */
forgeSait('param', 'Clone.ImprintRememberedNoCleanup');
