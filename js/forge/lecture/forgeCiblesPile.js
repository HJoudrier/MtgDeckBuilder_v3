/* =====================================================================
   js/forge/lecture/forgeCiblesPile.js — Viser une capacité sur la pile

   « Target spell or ability » (Deflecting Swat, Bolt Bend, Misdirection
   des cartes récentes), « counter target activated or triggered ability »
   (Stifle, Tale's End, Disallow) : Forge le dit par `TargetType$
   Spell,Activated,Triggered`. Le moteur ne savait viser sur la pile que des
   sorts — une capacité n'y a pas d'objet, seulement un élément de pile
   (`{capacite: true}`, js/jeu/jeuPile.js). Un Deflecting Swat en main face à
   la capacité déclenchée de Hawkeye, Trick Shot n'avait donc aucune cible
   légale, et ne se proposait pas.

   Une capacité se vise par l'identifiant de son élément de pile, qui ne
   croise aucun objet (`P.prochainId` les numérote tous) : `ciblesLegales()`
   l'ajoute aux candidats, `cibleEncoreLegale()` la juge à la résolution,
   et `ChangeTargets` comme `Counter` savent l'atteindre. Ses filtres de
   type ou de couleur (« activated ability from an artifact source »)
   portent sur sa source.
   ===================================================================== */

/* L'élément de pile d'une capacité, par son identifiant. */
function capacitePile(P, id) {
  return typeof id === 'number' && !obj(P, id) ? P.pile.find(it => it.id === id && !it.sort) || null : null;
}

/* Ce que `TargetType$` laisse viser sur la pile. Sans capacité nommée ni type de sort,
   rien ne change : seuls les sorts. « Instant,Sorcery,Triggered » (Spider-Sense : « counter target
   instant spell, sorcery spell, or triggered ability ») ne dit jamais « Spell » : les types
   nomment des sorts, et les restreignent à ces types. */
const TYPES_DE_SORT_VISE = /\b(Instant|Sorcery|Creature|Artifact|Enchantment|Planeswalker|Battle)\b/g;

emplacementForge = (g => function (t, face) {
  const r = g(t, face), tt = String(t.TargetType || '');
  const typesSort = (tt.match(TYPES_DE_SORT_VISE) || []).map(x => x.toLowerCase());
  if (!/Activated|Triggered/.test(tt) && !typesSort.length) return r;
  r.desc = {...r.desc, genre: 'sort', zone: 'pile', pile: {sorts: /Spell/.test(tt) || typesSort.length > 0, activees: /Activated/.test(tt), declenchees: /Triggered/.test(tt), typesSort}};
  return r;
})(emplacementForge);

/* Le sort visé est-il d'un des types que l'emplacement nomme ? */
const sortDuType = (P, id, types) => !types || !types.length || (!!obj(P, id) && types.some(k => obj(P, id).def.types.includes(k)));

const ciblesDeCapacite = it => (it.effets || []).reduce((s, ef) => s + (ef.cibles || []).reduce((u, cs) => u + cs.length, 0), 0);

/* Cette capacité répond-elle à l'emplacement ? Son genre, son contrôleur,
   et, si le filtre en dit plus que « Card », sa source. */
function capaciteVisable(P, it, d, src, ctrl) {
  const p = d.pile;
  if (!p || !(it.declencheur ? p.declenchees : p.activees)) return false;
  if (src && it.id === src.id) return false;
  if (d.uneCible && ciblesDeCapacite(it) !== 1) return false;
  if (d.ctrl === 'vous' && it.ctrl !== ctrl) return false;
  if (d.ctrl === 'adv' && it.ctrl === ctrl) return false;
  if (d.types.length || d.sousTypes.length || d.couleurs.length) {
    const s = obj(P, it.source) || it.lki;
    try { return !!s && correspond(P, s, {...d, genre: 'objet', zone: null, ctrl: null}, src, ctrl); } catch (e) { return false; }
  }
  return true;
}

ciblesLegales = (g => function (P, slot, src, ctrl, couleurs) {
  const r = g(P, slot, src, ctrl, couleurs), d = slot.desc;
  if (!d || d.genre !== 'sort' || !d.pile) return r;
  const sorts = (d.pile.sorts ? r : r.filter(c => typeof c === 'object')).filter(c => typeof c !== 'number' || sortDuType(P, c, d.pile.typesSort));
  return [...sorts, ...P.pile.filter(it => !it.sort && capaciteVisable(P, it, d, src, ctrl)).map(it => it.id)];
})(ciblesLegales);

cibleEncoreLegale = (g => function (P, cand, slot, src, ctrl, couleurs) {
  const it = slot && slot.desc && slot.desc.pile ? capacitePile(P, cand) : null;
  if (it) return capaciteVisable(P, it, slot.desc, src, ctrl);
  if (slot && slot.desc && slot.desc.pile && typeof cand === 'number' && !sortDuType(P, cand, slot.desc.pile.typesSort)) return false;
  return g(P, cand, slot, src, ctrl, couleurs);
})(cibleEncoreLegale);

/* Une capacité visée se nomme par sa source, et se montre du doigt. */
libelleRef = (g => function (P, c) {
  const it = capacitePile(P, c);
  return it ? it.nom : g(P, c);
})(libelleRef);
refPublique = (g => function (P, c) { return capacitePile(P, c) ? {id: c} : g(P, c); })(refPublique);

/* Les éléments de pile visés par l'effet : sorts et capacités. */
function elementsVises(P, t, env) {
  if (env.op.slot == null) return forgeDefinis(P, t.Defined || 'Targeted', env).filter(o => o && o.j == null && o.zone === 'pile')
    .map(o => P.pile.find(it => it.sort && it.id === o.id)).filter(Boolean);
  return (env.ctx.cibles[env.op.slot] || []).map(c => typeof c === 'number' ? P.pile.find(it => it.id === suit(P, c) || it.id === c) : null).filter(Boolean);
}

/* « Change the target of target spell or ability » : chaque emplacement à
   une cible en reçoit une autre, légale pour celui qui contrôle l'élément.
   `DefinedMagnet$` impose la nouvelle (Spellskite) ; sinon qui résout
   choisit (js/forge/regles/forgeEffetsH.js l'enregistre). */
function* changeCibles(P, t, env) {
  const aimant = t.DefinedMagnet ? forgeDefinis(P, t.DefinedMagnet, env)[0] : null;
  for (const item of elementsVises(P, t, env)) {
    const so = item.sort ? obj(P, item.id) : (obj(P, item.source) || item.lki);
    if (!so) continue;
    const couleurs = (so.def && so.def.couleurs) || [];
    for (const ef of item.effets || []) for (let si = 0; si < (ef.slots || []).length; si++) {
      const avant = ef.cibles[si] || [];
      if (avant.length !== 1) continue;
      const cands = ciblesLegales(P, ef.slots[si], so, item.ctrl, couleurs).filter(c => !memeCible(c, avant[0]) && c !== item.id);
      if (!cands.length) continue;
      let k = -1;
      if (aimant) k = cands.findIndex(c => memeCible(c, aimant.j != null ? {j: aimant.j} : aimant.id));
      else {
        const r = yield question(P, env.ctrl, 'cibles', cands, {min: t.Optional === 'True' ? 0 : 1, max: 1, multi: true,
          texte: msg('q.nouvelleCible', {carte: item.sort ? so.def.nom : item.nom}), source: env.src && env.src.id, extra: {slot: ef.slots[si], indice: si, ops: ef.ops}});
        k = Array.isArray(r) ? (r.length ? r[0] : -1) : r;
      }
      if (k == null || k < 0 || cands[k] == null) continue;
      ef.cibles[si] = [cands[k]];
      P.ver++;
      jn(P, 'jn.changeCible', {quoi: item.sort ? so.def.nom : msg('jn.laCapaciteDe', {carte: item.nom}), cible: libelleRef(P, cands[k])});
    }
  }
}

/* « Counter target activated or triggered ability » : l'élément quitte la
   pile, sans rien emporter — une capacité n'a pas de carte. */
FORGE_API.Counter.gen = (g => function* (P, t, env) {
  const caps = env.op.slot != null ? (env.ctx.cibles[env.op.slot] || []).map(c => capacitePile(P, c)).filter(Boolean) : [];
  yield* g(P, t, env);
  caps.forEach(it => { retireDeLaPile(P, it.id); P.ver++; jn(P, 'jn.capaciteContrecarree', {carte: it.nom}); });
})(FORGE_API.Counter.gen);
