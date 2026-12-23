/* =====================================================================
   js/forge/regles/forgeAttaches.js — Quand un attachement se pose

   Lot F111. « Whenever CARDNAME becomes attached to a creature » (Enormous
   Energy Blade, Blade of Shared Souls, et neuf autres) : l'évènement
   `attache` naît du même constat que `detache` (js/forge/cartes/forgeArtefactsG.js) —
   l'hôte d'un objet, relevé à chaque collecte, a changé. Poser un équipement
   ou une aura passe par dix chemins ; les relever au même endroit les
   couvre tous.

   - **`Attached`** juge l'attachement (`ValidSource$`) et son hôte
     (`ValidTarget$`) ;
   - **`TriggeredTarget`**, comme désignation (js/forge/lecture/forgeDefini.js) et comme
     propriété de filtre (« another creature »), est cet hôte ;
   - **`Clone | Duration$ UntilUnattached`** : la copie dure autant que
     l'attachement. L'objet copié garde sa définition d'avant, que le
     détachement lui rend.
   ===================================================================== */

collecteDeclencheurs = (g => function (P) {
  for (const id of P.champ) {
    const o = obj(P, id);
    if (!o) continue;
    const prec = o.attePose == null ? null : o.attePose, now = o.att == null ? null : o.att;
    if (now != null && prec !== now) emet(P, {t: 'attache', id: o.id, hote: now});
    o.attePose = now;
  }
  g(P);
})(collecteDeclencheurs);

forgeMode('Attached', ['ValidSource', 'ValidTarget'], (P, t, e, s, env) => e.t === 'attache' &&
  valideOuRien(P, obj(P, e.id), t.ValidSource, s, env) && valideOuRien(P, obj(P, e.hote), t.ValidTarget, s, env));

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'TriggeredTarget') { const e = env && env.ctx && env.ctx.evt; return !!e && e.t === 'attache' && e.hote === o.id; }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'TriggeredTarget');

/* La copie qui dure autant que l'attachement : l'équipement qui la donne
   retient ce que l'hôte était, et le lui rend en le quittant. */
FORGE_API.Clone.prepare = (p => (t, op) => (t.Duration === 'UntilUnattached' ? p({...t, Duration: undefined}, op) : p(t, op)))(FORGE_API.Clone.prepare);
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'UntilUnattached') return yield* g(P, t, env);
  /* Le modèle est la cible de la capacité, ou la carte choisie (Dinosaur Headdress) ; ce qui devient sa copie est désigné par `CloneTarget$`. */
  const m = env.op.slot != null ? ciblesForge(P, env, false)[0] : forgeDefinis(P, t.Defined, env)[0];
  const c = forgeDefinis(P, t.CloneTarget || 'Self', env).find(x => x && x.j == null && !x.lki && x.zone === 'champ');
  if (!m || m.j != null || !c || m.id === c.id || !env.src) return;
  const avant = {def: c.def, copie: !!c.copie};
  c.def = defCopie(m.def, t, null); c.copie = true; P.ver++;
  c.cloneAttache = {...avant, equip: env.src.id};
  jn(P, 'jn.devientCopie', {carte: P.cartes[c.cid].def.nom, modele: m.def.nom});
})(FORGE_API.Clone.gen);
forgeSait('param', 'Clone.Duration');

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'detache') return;
  for (const id of P.champ) {
    const o = obj(P, id);
    if (o && o.cloneAttache && (o.cloneAttache.equip === e.id || o.cloneAttache.equip === e.ancien)) {
      o.def = o.cloneAttache.def; o.copie = o.cloneAttache.copie; o.cloneAttache = null; P.ver++;
    }
  }
})(noteHistorique);
