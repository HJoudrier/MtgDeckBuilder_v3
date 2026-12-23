/* =====================================================================
   js/forge/cartes/forgeDerniersF.js — Ce qu'une seule carte demandait encore, V

   Lot F364. Des coûts et des gardes (Jötun Grunt, Titania, Ice Cave, Ogre
   Battlecaster, Hama), des choix (Pandora's Box, Protective Sphere,
   Banescale Serpent, Barbarian Guides, Scrambleverse), des mesures (Bell
   Borca, Geometric Weird), et quelques règles d'une seule carte (Kira
   Nerys, Skyshroud Ambush, Wall of Shadows, Minamo's Meddling, Champions
   of Archery, Padishah Emperor).
   ===================================================================== */

/* —— Des coûts —————————————————————————————————————————————————————— */

/* « Put two cards from a single graveyard on the bottom of their owner's library » par marqueur d'âge. */
motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Cumulative upkeep:PutCardToLibFromSameGrave<(\d+)\/-1\/Card>/.exec(k);
  if (!m) return g(def, k, face, jetons);
  def.cumulAutre = {memeCimetiere: +m[1]};
  def.capacites.push(CAP_CUMUL);
  return true;
})(motCleForge);
forgeSait('cout', 'PutCardToLibFromSameGrave');
cumulAutre = (g => function* (P, ctx, s) {
  const c = s.def.cumulAutre.memeCimetiere;
  if (!c) return yield* g(P, ctx, s);
  const n = c * s.marq.age, js = vivants(P).map(J => J.i).filter(j => P.joueurs[j].cimetiere.length >= n);
  if (js.length) {
    const r = yield question(P, ctx.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.entretien', {carte: s.def.nom, k: s.marq.age}), source: s.id, extra: {saufForge: {contre: false}}});
    if (r === 1) {
      /* Un adversaire d'abord : lui ôter son cimetière sert plus souvent que vider le sien. */
      const i = js.length > 1 ? yield* choisitUn(P, ctx.ctrl, js.map(j => P.joueurs[j].nom), msg('q.quelCimetiere'), Math.max(0, js.findIndex(j => j !== ctx.ctrl)), s.id) : 0;
      const pris = yield* choisitCartes(P, ctx.ctrl, P.joueurs[js[i] != null ? js[i] : js[0]].cimetiere.slice(), n, msg('qv.sousBibliotheque'), 'cartes', n);
      pris.forEach(id => deplace(P, id, 'dessous'));
      return;
    }
  }
  sacrifie(P, s.id);
})(cumulAutre);

/* « Ward—Discard a card or pay {2} » : celui qui lance choisit en ciblant, avant que le coût du sort se compte. */
motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Ward:Discard<(\d+)\/Card>:(\d+)$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  def.mots |= MOT.GARDE; def.params.garde = 0; def.params.gardeOu = {defausse: +m[1], mana: +m[2]};
  return true;
})(motCleForge);
const gardesOu = (P, j, effets) => effets.flatMap(ef => (ef.cibles || []).flat()).filter(c => typeof c === 'number').map(c => obj(P, c))
  .filter(o => o && o.zone === 'champ' && o.ctrl !== j && o.def.params.gardeOu && (car(P, o).mots & MOT.GARDE));
prepareEffets = (g => function* (P, j, src, effet, couleurs, extra) {
  const r = yield* g(P, j, src, effet, couleurs, extra);
  P.gardeOuMana = 0;
  if (r && src && src.zone !== 'champ') for (const o of gardesOu(P, j, r)) {
    const w = o.def.params.gardeOu;
    /* La carte qu'on lance ne se défausse pas : il en faut une autre. */
    const peut = P.joueurs[j].main.filter(id => id !== src.id).length >= w.defausse;
    const i = peut ? yield* choisitUn(P, j, [msg('q.gardeDefausse', {n: w.defausse}), msg('q.gardeMana', {n: w.mana})], msg('q.garde', {carte: o.def.nom}), 0, src.id) : 1;
    if (i === 1) P.gardeOuMana += w.mana;
  }
  return r;
})(prepareEffets);
coutDeGarde = (g => function (P, j, effets) { return g(P, j, effets) + (gardesOu(P, j, effets).length ? P.gardeOuMana || 0 : 0); })(coutDeGarde);
gardeAutre = (g => function (P, j, effets) {
  const r = g(P, j, effets), l = gardesOu(P, j, effets);
  /* Ce qui n'est pas payé en mana l'est en cartes. */
  const n = l.reduce((a, o) => a + o.def.params.gardeOu.defausse, 0) - (l.length ? (P.gardeOuMana || 0) / l[0].def.params.gardeOu.mana * l[0].def.params.gardeOu.defausse : 0);
  return n > 0 ? {...(r || {}), defausse: {...((r || {}).defausse || {}), n: ((r && r.defausse) || {n: 0}).n + n}} : r;
})(gardeAutre);

/* « Any other player may pay that spell's mana cost » : le coût imprimé du sort qui a déclenché, X compris. */
coutUnless = (g => function (P, v, env) {
  if (String(v || '').trim() !== 'DefinedSACost_TriggeredSpellAbility') return g(P, v, env);
  const o = env.ctx.evt && obj(P, env.ctx.evt.id), c = o && o.def.cout;
  if (!c) return null;
  const x = (c.x || 0) * (o.xAnnonce || o.x || 0);
  return {cout: {mana: {...c, x: 0, sym: c.sym.filter(s => s !== '{X}'), generique: c.generique + x, total: c.total + x}}};
})(coutUnless);
forgeSait('cout', 'DefinedSACost_TriggeredSpellAbility');
definisEtendus = (g => function (P, v, env) {
  if (v !== 'NonTriggeredCardController') return g(P, v, env);
  const o = env.ctx && env.ctx.evt && passeOuPresent(P, env.ctx.evt.id);
  return o ? vivants(P).filter(J => J.i !== o.ctrl).map(J => ({j: J.i})) : [];
})(definisEtendus);
forgeSait('defini', 'NonTriggeredCardController');

/* « You may cast it by paying {R}{R} in addition to its other costs. » */
FORGE_API.Play.prepare = (p => function (t, op) { return p.call(this, t.PlayRaiseCost && manaSeul(t.PlayRaiseCost) ? {...t, PlayRaiseCost: undefined} : t, op); })(FORGE_API.Play.prepare);
FORGE_API.Play.gen = (g => function* (P, t, env) {
  if (!t.PlayRaiseCost) return yield* g(P, t, env);
  const plus = coutComplet(manaSeul(t.PlayRaiseCost)).mana;
  for (const o of objetsForge(P, t, env, 'Targeted').filter(x => x && x.j == null && !x.lki && x.def.cout)) {
    if (t.ReplaceGraveyard === 'Exile') o._exilApres = true;
    const ok = yield* lanceDepuisEffet(P, env.ctrl, o, false, sommeMana(o.def.cout, plus));
    if (ok && t.RememberPlayed === 'True') retiensForge(env.ctx, o.id);
  }
})(FORGE_API.Play.gen);
forgeSait('param', 'Play.PlayRaiseCost');

/* « By waterbending {X}, where X is its mana value » : la valeur de mana de la carte, en générique. */
const MV_EN_MANA = 'Waterbend<ConvertedManaCost>';
statiqueTenable = (g => function (t) { return g(t.MayPlayAltManaCost === MV_EN_MANA ? {...t, MayPlayAltManaCost: '0'} : t); })(statiqueTenable);
coutPermis = (g => function (P, j, o, depuis, x) {
  if (x.s.t.MayPlayAltManaCost !== MV_EN_MANA) return g(P, j, o, depuis, x);
  const n = o.def.mv || 0;
  return coutSort(P, j, o, depuis, {...coutManaVide(), sym: n ? ['{' + n + '}'] : [], generique: n, total: n});
})(coutPermis);

/* —— Des choix —————————————————————————————————————————————————————— */

/* « Choose a creature card at random from all players' decklists » : les cartes de la partie, où qu'elles soient, jetons exclus. */
FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.AllCards !== 'True') return yield* g(P, t, env);
  const l = P.cartes.map((k, cid) => [k, cid]).filter(([k]) => k && !k.jeton && forgeValideDef(k.def, t.Choices || 'Card', env.ctrl, k.prop, null, P)).map(([, cid]) => cid);
  const cid = l.length ? l[entierHasard(P.rng, l.length)] : null;
  const o = cid != null ? [...P.objets.values()].find(x => x.cid === cid) : null;
  choixDe(P, env.src).cartes = o ? [o.id] : [];
  if (o) jn(P, 'jn.revele', {jo: P.joueurs[env.ctrl].nom, cartes: o.def.nom});
})(FORGE_API.ChooseCard.gen);
forgeSait('param', 'ChooseCard.AllCards');

/* « A source of your choice that shares a color with the mana spent on this activation cost ». */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'SharesColorWith ActivationColor') {
    const d = (env && env.ctx && env.ctx.manaDepense) || {};
    return ((c && c.couleurs) || o.def.couleurs || []).some(k => d[k] > 0);
  }
  /* Les types notés pour chaque adversaire (Banescale Serpent) : `src` est la créature protégée. */
  if (p === 'NotedType') {
    const n = src ? choixDe(P, src).typesNotes || [] : [];
    return n.length > 0 && (!!(c && c.changelin) || ((c && c.sousTypes) || o.def.sousTypes || []).some(s => n.includes(s)));
  }
  /* « Can be the target of spells… » : la créature qu'un combat n'a pas tuée (Skyshroud Ambush). */
  if (p === 'survitAuCombat') return o.zone === 'champ' && !o.lki && !o.toucheMortel && (o.bless || 0) < car(P, o).endurance;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'SharesColorWith ActivationColor', 'NotedType', 'survitAuCombat');

FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  const m0 = /^(Remembered|Chosen)Player_Library$/.exec(t.MostPrevalentInDefinedZone || '');
  if (!m0) return yield* g(P, t, env);
  const n = new Map(), c = choixDe(P, env.src);
  for (const j of m0[1] === 'Chosen' ? [c.joueur].filter(x => x != null) : env.ctx.memoJ || []) for (const id of P.joueurs[j].bibliotheque) {
    const d = obj(P, id).def;
    if ((d.types || []).includes('creature')) d.sousTypes.forEach(s => n.set(s, (n.get(s) || 0) + 1));
  }
  const m = [...n].sort((a, b) => b[1] - a[1])[0];
  if (m && !(c.typesNotes || []).includes(m[0])) { c.typesNotes = [...(c.typesNotes || []), m[0]]; P.ver++; }
})(FORGE_API.ChooseType.gen);
forgeSait('param', 'ChooseType.MostPrevalentInDefinedZone', 'ChooseType.Note');
forgeValeurs('ChooseType.MostPrevalentInDefinedZone', ['RememberedPlayer_Library', 'ChosenPlayer_Library']);

/* « Gains snow landwalk of the chosen type » : la traversée se lit sur le terrain choisi, enneigé. */
const TRAVERSEE_CHOISIE = 'Landwalk:ChosenType.Snow:Snow ChosenType';
FORGE_API.Pump.prepare = (p => function (t, op) { return p.call(this, t.KW === TRAVERSEE_CHOISIE ? {...t, KW: undefined, DefinedKW: undefined} : t, op); })(FORGE_API.Pump.prepare);
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (t.KW !== TRAVERSEE_CHOISIE) return yield* g(P, t, env);
  const k = String(choixDe(P, env.src).type || ''), f = k && k[0].toUpperCase() + k.slice(1) + '.Snow';
  if (f) objetsForge(P, t, env, 'Targeted').filter(o => o && o.zone === 'champ' && !o.lki).forEach(o => { o.mods.push({f: 0, e: 0, mots: 0, passage: [f], fin: 'tour'}); P.ver++; });
})(FORGE_API.Pump.gen);
forgeSait('kwval', TRAVERSEE_CHOISIE.toLowerCase());

/* « For each nonland permanent, choose a player at random » : tous les tirages d'abord, puis les échanges. */
FORGE_API.GainControlVariant.prepare = (p => (t, op) => t.ChangeController === 'Random' ? !!t.AllValid : p(t, op))(FORGE_API.GainControlVariant.prepare);
FORGE_API.GainControlVariant.gen = (g => function* (P, t, env) {
  if (t.ChangeController !== 'Random') return yield* g(P, t, env);
  const js = vivants(P).map(J => J.i);
  objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.AllValid, env.src, env.ctrl, env)).map(o => [o, js[entierHasard(P.rng, js.length)]])
    .forEach(([o, j]) => { if (o.ctrl !== j) { o.ctrl = j; o.pret = false; } P.ver++; });
})(FORGE_API.GainControlVariant.gen);

/* —— Des mesures ———————————————————————————————————————————————————— */

/* « Note the mana value of each card as it's put into exile » : le nombre se garde sur la carte, d'où sa force se lit entre deux déclenchements. */
FORGE_API.StoreSVar.prepare = (p => (t, op) => t.Type === 'Triggered' ? /^[A-Za-z.]+$/.test(t.Expression || '') : p(t, op))(FORGE_API.StoreSVar.prepare);
FORGE_API.StoreSVar.gen = (g => function* (P, t, env) {
  const c = env.src ? choixDe(P, env.src) : null, suivi = c && (t.Type === 'Triggered' || (c.vars && c.vars[t.SVar] != null && t.Type === 'Number'));
  if (!suivi) return yield* g(P, t, env);
  (c.vars = c.vars || {})[t.SVar] = t.Type === 'Triggered' ? forgeNombre(P, 'TriggeredCard$' + t.Expression, env) : +t.Expression || 0;
  P.ver++;
})(FORGE_API.StoreSVar.gen);
FORGE_VALEURS['StoreSVar.Type'] = (v => x => x === 'Triggered' || (typeof v === 'function' ? v(x) : v.includes(x)))(FORGE_VALEURS['StoreSVar.Type']);

/* « The greatest number of distinct sources on the stack this turn » : la pile n'est jamais plus haute qu'au moment où son sommet se résout. */
resoudre = (g => function* (P, item) {
  const h = histoire(P), n = new Set([item, ...P.pile].map(x => x.capacite ? 's' + x.source : 'c' + x.id)).size;
  h.sourcesPile = Math.max(h.sourcesPile || 0, n);
  return yield* g(P, item);
})(resoudre);
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Count' && q === 'MaxDistinctOnStack' ? histoire(P).sourcesPile || 0 : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$MaxDistinctOnStack');

/* —— Les règles d'une seule carte ——————————————————————————————————— */

/* « If you're the monarch » en tête d'un déclencheur d'arrivée ou de départ. */
declencheurForge = (g => function (def, face, t, jetons) {
  if (t.Mode !== 'ChangesZone' || t.CheckDefinedPlayer !== 'You.isMonarch') return g(def, face, t, jetons);
  return g(def, face, {...t, CheckDefinedPlayer: undefined, CheckJoueurForge: 'You.isMonarch'}, jetons);
})(declencheurForge);
forgeSait('param', 'ChangesZone.CheckDefinedPlayer', 'ChangesZone.NoResolvingCheck', 'Untap.EnduringStory');

/* « If you control an attacking creature, creatures you control enter tapped and attacking » : l'arrivée se corrige avant que ses déclencheurs se lisent. */
const entreAttaquante = (face, r) => {
  if (r.Event !== 'Moved' || r.Destination !== 'Battlefield' || r.ValidCard !== 'Creature.YouCtrl' || !r.ReplaceWith) return false;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  return !!w && w.DB === 'ChangeZone' && w.Defined === 'ReplacedCard' && w.Tapped === 'True' && w.Attacking === 'True' && !w.SubAbility;
};
formeRemplacement = (g => function (face, r) { return entreAttaquante(face, r) ? 'attaquante' : g(face, r); })(formeRemplacement);
emet = (g => function (P, e) {
  if (e.t === 'entre' && P.combat) {
    const o = obj(P, e.id);
    for (const {src, r} of remplacementsEnJeu(P)) {
      if (r.forme !== 'attaquante' || !o || o.zone !== 'champ' || !forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r))) continue;
      if (objetsZone(P, 'champ').some(x => forgeValideObjet(P, x, r.t.IsPresent, src, src.ctrl, envRemplacement(src, r)))) entreAttaquant(P, o, envRemplacement(src, r));
    }
  }
  return g(P, e);
})(emet);

/* « When the creature you control wins the fight » : l'effet ne vit que jusqu'aux prochaines vérifications d'état. La gagnante doit y survivre. */
FORGE_DUREES.UntilStateBasedActionChecked = 'etats';
/* « End of Turn », en toutes lettres (Valiant Farewell). */
FORGE_DUREES['End of Turn'] = 'tour';
appliqueSBA = (g => function (P) {
  const l = (P.effets || []).filter(e => e.fin === 'etats' && !e.vuEtats);
  const r = g(P);
  l.forEach(e => { e.vuEtats = true; });
  return r;
})(appliqueSBA);
stabilise = (g => function* (P) {
  const r = yield* g(P);
  (P.effets || []).filter(e => e.fin === 'etats' && e.vuEtats).forEach(e => finEffet(P, e));
  return r;
})(stabilise);
FORGE_REECRITURES.push([/IsPresent\$ Creature\.IsImprinted(?= \| NoResolvingCheck\$ True)/, 'IsPresent$$ Creature.IsImprinted+survitAuCombat']);

/* « Can't be the target of spells that can target only Walls » : on lit ce que la source sait viser. */
const CIBLE_SEULE = f => new RegExp('^(Creature\\.|Permanent\\.|Card\\.)?' + f + '\\b');
function neViseQue(o, genre) {
  const effets = [o.def.sort, ...(o.def.capacites || []).map(k => k.effet)].filter(Boolean);
  const vises = effets.flatMap(e => (e.ops || []).map(op => op.t && op.t.ValidTgts).filter(Boolean));
  if (o.def.aura) vises.push(...(o.def.texteOracle || '').match(/Enchant Wall\b/) ? ['Wall'] : ['Permanent']);
  return vises.length > 0 && vises.every(v => v.split(',').every(x => CIBLE_SEULE(genre).test(x.trim())));
}
cibleInterdite = (g => function (P, o, s, ctrl) {
  /* Lue à part : la lecture ordinaire prendrait une interdiction sans source pour une interdiction de tout. */
  return (!!s && s.j == null && o.zone === 'champ' && statiquesMode(P, 'CantTarget').some(({src, s: st}) => st.t.SourceCanOnlyTarget &&
    forgeValideObjet(P, o, st.t.ValidTarget, src, src.ctrl, null) && neViseQue(s, st.t.SourceCanOnlyTarget))) || g(P, o, s, ctrl);
})(cibleInterdite);
statiqueQui = (g => function (P, mode, f) { return g(P, mode, mode === 'CantTarget' ? (t, src, env) => !t.SourceCanOnlyTarget && f(t, src, env) : f); })(statiqueQui);
forgeSait('param', 'CantTarget.SourceCanOnlyTarget');

/* Les cartes greffées sur un sort (Splice) : on en garde la liste, que le contre lira. */
epissures = (g => function* (P, j, s, d, cout, effets) {
  const avant = P.journalGreffes; P.journalGreffes = [];
  try { return yield* g(P, j, s, d, cout, effets); } finally { s.greffees = P.journalGreffes; P.journalGreffes = avant; }
})(epissures);
FORGE_API.Counter.gen = (g => function* (P, t, env) {
  const l = t.RememberSplicedOntoCounteredSpell === 'True' ? objetsForge(P, t, env, 'Targeted').flatMap(o => o.greffees || []) : [];
  yield* g(P, t, env);
  /* Un instantané sous un autre identifiant : la carte greffée, restée en main, partage son nom avec lui et se défausse aussi. */
  l.map(id => passeOuPresent(P, id)).filter(Boolean).forEach(o => { const id = P.prochainId++; P.lkis.set(id, {...(o.lki ? o : instantane(P, o)), id}); retiensForge(env.ctx, id); });
})(FORGE_API.Counter.gen);
forgeSait('param', 'Counter.RememberSplicedOntoCounteredSpell');

/* « Put a legendary creature card from your hand into the command zone. It becomes your commander. » */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  /* La lecture ordinaire ne met rien dans la zone de commandement : seul un commandant y va. */
  if (t.Destination !== 'Command' || t.Origin !== 'Hand' || !t.ChangeType) return yield* g(P, t, env);
  const ids = P.joueurs[env.ctrl].main.filter(id => forgeValideObjet(P, obj(P, id), t.ChangeType, env.src, env.ctrl, env));
  for (const id of yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.choisirCarte'), 'cartes', 0)) {
    const n = deplace(P, id, 'commandement');
    if (n != null && t.RememberChanged === 'True') retiensForge(env.ctx, n);
  }
})(FORGE_API.ChangeZone.gen);
FORGE_API.AlterAttribute.prepare = (p => (t, op) => t.Attributes === 'Commander' || p(t, op))(FORGE_API.AlterAttribute.prepare);
FORGE_API.AlterAttribute.gen = (g => function* (P, t, env) {
  if (t.Attributes !== 'Commander') return yield* g(P, t, env);
  objetsForge(P, t, env).filter(o => o && o.j == null && !o.lki).forEach(o => { P.cartes[o.cid].cmd = true; o.cmd = true; P.ver++; });
})(FORGE_API.AlterAttribute.gen);
forgeSait('param', 'RepeatEach.XMax');
