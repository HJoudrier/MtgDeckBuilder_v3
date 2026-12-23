/* =====================================================================
   js/forge/regles/forgeCoutsAccordes.js — Une façon de lancer qu'une autre carte accorde

   Lot F354. « Each creature spell you cast with mana value 4 or greater has
   blitz » (Henzie), « each legendary spell you cast that's one or more
   colors has web-slinging » (Peter Parker) : la statique vise un sort sur
   la pile, mais c'est au moment de le lancer qu'elle compte, la carte
   encore en main. Et l'inverse, une permission qui ne vaut que pour une
   façon de lancer : « you may cast this card from your graveyard using its
   mutate ability » (Brokkos). Enfin la casualty à X d'Ob Nixilis, dont la
   copie a une loyauté à elle.
   ===================================================================== */

/* —— Blitz et web-slinging accordés ————————————————————————————————————— */

const ACCORDE_LANCER = /^(Blitz|Web-slinging):([^:]+)(?::Spell\.(.+))?$/;
const lancerAccorde = t => t.Mode === 'Continuous' && t.AffectedZone === 'Stack' && /^Spell|^[A-Z]\w+\.YouCtrl\b.*\+wasCast|^Creature\.YouCtrl\+wasCast$/.test(t.Affected || '') &&
  !t.AddPower && !t.AddTrigger && ACCORDE_LANCER.test(t.AddKeyword || '') ? ACCORDE_LANCER.exec(t.AddKeyword) : null;
forgeStatique('AccordeLancer', ['Affected', 'AffectedZone', 'AddKeyword'], () => {});
statiqueForge = (g => function (face, t, jetons) {
  return lancerAccorde(t) ? {s: 'forge', t: {...t, Mode: 'AccordeLancer'}, face, jetons: jetons || {}} : g(face, t, jetons);
})(statiqueForge);

variantesMotsClesE = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  if (depuis !== 'main' && depuis !== 'commandement') return;
  const faits = new Set();
  for (const {src, s} of statiquesMode(P, 'AccordeLancer')) {
    const [, mot, cout, filtre] = ACCORDE_LANCER.exec(s.t.AddKeyword), cle = mot === 'Blitz' ? 'blitz' : 'toile';
    if (src.ctrl !== j || faits.has(cle) || o.def[cle] || !conditionForge(P, s.t, envStatique(src, s))) continue;
    /* Le filtre du mot redit celui de la statique, sans ce qui ne se juge que sur la pile. */
    if (!forgeValideDef(o.def, filtre ? 'Card.' + filtre.replace(/^(Creature|Legendary)\+/, '$1+') : 'Card', src.ctrl, j, o.id, P)) continue;
    if (!forgeValideDef(o.def, s.t.Affected.replace(/\+?wasCast|\+?YouCtrl/g, '').replace(/\.$/, '').replace(/\.\+/, '.'), src.ctrl, j, o.id, P)) continue;
    /* `CardManaCost` : le coût de la carte, tel que `coutSort()` le prend sans qu'on lui en donne un autre. */
    const m = cout === 'CardManaCost' ? null : manaSeul(cout);
    if (cout !== 'CardManaCost' && !m) continue;
    faits.add(cle);
    const mana = m ? coutSort(P, j, o, depuis, coutComplet(m).mana) : coutSort(P, j, o, depuis);
    essaie(cle, mana, cle === 'blitz' ? o.def.coutSup || null : fusionAutres(o.def.coutSup, {renvoie: {n: 1, desc: descForge('Creature.tapped+YouCtrl')}}));
  }
})(variantesMotsClesE);
/* —— Mutate du cimetière ——————————————————————————————————————————————— */

const mutationDuCimetiere = t => !!t && t.MayPlay === 'True' && t.ValidSA === 'Spell.Mutate' && t.AffectedZone === 'Graveyard' && t.Affected === 'Card.Self' && t.EffectZone === 'Graveyard';
const muteDuCimetiere = d => !!d.mutate && (d.statiques || []).some(s => s.s === 'forge' && s.t.Mode === 'MuteDuCimetiere');
forgeStatique('MuteDuCimetiere', ['Affected', 'AffectedZone', 'EffectZone', 'MayPlay', 'ValidSA'], () => {});
statiqueForge = (g => function (face, t, jetons) {
  return mutationDuCimetiere(t) ? {s: 'forge', t: {...t, Mode: 'MuteDuCimetiere'}, face, jetons: jetons || {}} : g(face, t, jetons);
})(statiqueForge);
variantesMotsClesE = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  if (depuis === 'cimetiere' && muteDuCimetiere(o.def)) essaie('mutate', coutSort(P, j, o, depuis, o.def.mutate), o.def.coutSup || null, defMutation(o.def));
})(variantesMotsClesE);
lancableDuCimetiere = (g => function (d, o, P) { return muteDuCimetiere(d) || g(d, o, P); })(lancableDuCimetiere);

/* Ce n'est pas une permission de la jouer autrement. */
statiquesPermis = (g => function (P) { return g(P).filter(x => x.s.t.Mode !== 'MuteDuCimetiere'); })(statiquesPermis);

/* —— Casualty à X ——————————————————————————————————————————————————————— */

/* « Casualty X. The copy isn't legendary and has starting loyalty X » : n'importe quelle créature se sacrifie, sa force dit X.
   Le moteur ne copie sur la pile que les éphémères et les rituels ; la copie d'un permanent arrive donc aussitôt en jeton. */
motCleForge = (g => function (def, k, face, jetons) {
  if (!/^Casualty:X:NonLegendary\$ True \| SetLoyalty\$ Casualty\b/.test(k)) return g(def, k, face, jetons);
  def.casualty = 0; def.casualtyX = true;
  return true;
})(motCleForge);
OPS.replique = (g => function* (P, op, ctx) {
  const it = P.pile.find(x => x.id === ctx.source), o = it && obj(P, it.id);
  if (!it || it.variante !== 'casualty' || !it.def.casualtyX) return yield* g(P, op, ctx);
  const s = ((o && o.lance && o.lance.coutPaye && o.lance.coutPaye.sacrifies) || [])[0], x = s ? Math.max(0, caracForge(P, s, 'CardPower') || 0) : 0;
  const def = defJetonCopie(it.def, {supers: it.def.supers.filter(k => k !== 'legendary'), loyaute: x, casualtyX: false, casualty: null});
  yield* creeJetonsForge(P, [def], 1, [ctx.ctrl], false, {ctx, src: o, ctrl: ctx.ctrl, op, face: null});
})(OPS.replique);
