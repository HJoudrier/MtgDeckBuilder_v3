/* =====================================================================
   js/forge/regles/forgeMuets.js — Des sorts compris, et pourtant sans effet

   Lot F357. Chaque éphémère et chaque rituel dit complet a été lancé deux
   fois sur la même table, une fois tel quel et une fois vidé de ses effets :
   ceux dont les deux tables se ressemblaient ne faisaient rien. La
   couverture les croyait compris, parce que chaque mot l'était ; c'est leur
   rencontre qui ne disait rien. Chaque section corrige une de ces
   rencontres :
   - « support 2 », qui ne visait personne ;
   - un sort de hantise, qui hantait sans avoir rien fait d'abord ;
   - un éphémère qui rattache une aura (`SP$ Attach`), pris pour une aura ;
   - des dégâts dont les auteurs sont les cibles d'avant (Friendly Rivalry) ;
   - une copie dont le modèle est choisi et l'objet, visé (Cytoshape) ;
   - une boucle sur des créatures visées (Sinister Reflections) ;
   - « you gain shroud », « you gain hexproof » ;
   - des quantités d'un joueur que rien ne lisait.
   ===================================================================== */

/* —— Ce qui se dit autrement ————————————————————————————————————————— */

FORGE_REECRITURES.push(
  /* « Support N » : un marqueur +1/+1 sur chacune d'au plus N créatures visées — d'autres créatures, si c'est un permanent qui le dit. */
  [/^(A:SP\$ PutCounter \|(?:[^\n]*\|)?) Support\$ (\w+)/m, (m, a, n) => a + ' ' + (n === 'X' ? 'Announce$ X | ' : '') + texteSoutien('Creature', n)],
  [/^((?:A|SVar:\w+):(?:AB|DB)\$ PutCounter \|(?:[^\n]*\|)?) Support\$ (\w+)/gm, (m, a, n) => a + ' ' + texteSoutien('Creature.Other', n)],
  /* Sylvan Smite : la créature inflige ses dégâts même quand la condition du marqueur n'est pas tenue ; on la désigne comme cible, non comme retenue. */
  [/DamageSource\$ Remembered \| TgtPrompt\$ Select target creature an opponent controls/, 'DamageSource$$ ParentTarget | TgtPrompt$$ Select target creature an opponent controls'],
  [/(?<=DamageSource\$ ParentTarget \| TgtPrompt\$ Select target creature an opponent controls[^]*)^SVar:Y:Remembered\$CardPower$/m, 'SVar:Y:ParentTargeted$$CardPower'],
  /* Spoils of War : X s'annonce, plafonné par le cimetière adverse le mieux garni. */
  [/AnnounceType\$ Opponent \| ValidTgts\$ Creature \| TgtPrompt\$ Select target creature to distribute counters to/, 'Announce$$ X | ValidTgts$$ Creature'],
  [/^SVar:X:Count\$LastStateGraveyardWithFallback Creature\.ChosenCtrl,Artifact\.ChosenCtrl$/m, 'SVar:X:Count$$xPaid\nSVar:XPlafond:PlayerCountOpponents$$HighestValidGraveyard Creature,Artifact']);

function texteSoutien(qui, n) {
  return `ValidTgts$ ${qui} | TgtPrompt$ Select target creature | TargetMin$ 0 | TargetMax$ ${n} | CounterType$ P1P1 | CounterNum$ 1`;
}

/* Le X d'un sort que la règle borne autrement que par le mana. */
maxX = (g => function (P, j, cout, opts) {
  const n = g(P, j, cout, opts), s = opts && opts.sort;
  const op = s && s.def && s.def.sort && s.def.sort.ops && s.def.sort.ops[0], sv = op && op.face && op.face.svars;
  return sv && sv.XPlafond ? Math.min(n, forgeNombre(P, 'XPlafond', {face: op.face, src: s, ctrl: j, op, ctx: {cibles: [], memo: [], memoJ: []}})) : n;
})(maxX);

/* —— Le sort lui-même ——————————————————————————————————————————————— */

const estUnSort = def => (def.types || []).some(t => t === 'instant' || t === 'sorcery');

/* La hantise d'un sort (Cry of Contrition, Benediction of Moons, Seize the Soul) : son effet n'est écrit qu'une fois, dans la SVar que
   nomme le mot-clé ; il vaut à la résolution, puis à la mort de la créature hantée. */
motCleForge = (g => function (def, k, face, jetons) {
  const r = g(def, k, face, jetons), m = /^Haunt:(\w+)$/.exec(k);
  if (!r || !m || def.sort || !estUnSort(def)) return r;
  const e = effetForge(face, forgeSousCapacite(face, m[1]), jetons, true);
  if (e) def.sort = e;
  return !!e;
})(motCleForge);

/* Enchantment Alteration : « attach target Aura… » est l'effet d'un éphémère, et non ce qui fait d'une carte une aura. */
capaciteForge = (g => function (def, face, t, jetons) {
  if (!t.SP || forgeApi(t) !== 'Attach' || !estUnSort(def) || def.sort) return g(def, face, t, jetons);
  const c = coutForge(t.Cost), e = c && effetForge(face, t, jetons, true);
  if (!e) return false;
  def.sort = e;
  const autres = Object.keys(c.cout).filter(k => k !== 'mana');
  if (autres.length) def.coutSup = c.cout;
  return true;
})(capaciteForge);

/* —— Qui agit, sur qui ————————————————————————————————————————————————— */

/* « Target creature you control and up to one other… each deal damage to target creature » (Friendly Rivalry) : les auteurs sont les
   cibles d'avant, alors que l'effet a la sienne. */
FORGE_API.EachDamage.gen = (g => function* (P, t, env) {
  const op = env.op;
  if (!/^Targeted\b/.test(t.DefinedDamagers || '') || op.slot == null || op.slotParent == null) return yield* g(P, t, env);
  const auteurs = forgeDefinis(P, t.DefinedDamagers, {...env, op: {...op, slot: null}}).filter(x => x && x.j == null);
  const cibles = ciblesForge(P, env, false);
  for (const s of auteurs.filter(s => !cibles.includes(s))) {
    const n = forgeNombre(P, t.NumDmg || 0, {...env, src: s});
    cibles.filter(c => c.j != null || (c.zone === 'champ' && !c.lki)).forEach(c => infligeDegats(P, s, c, n, false));
  }
})(FORGE_API.EachDamage.gen);

/* Cytoshape : « choose a creature ; target creature becomes a copy of it ». La cible n'est pas le modèle : c'est elle qui change. */
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  const op = env.op;
  if (!t.Choices || op.slot == null || t.CloneTarget || t.Defined) return yield* g(P, t, env);
  const c = ciblesForge(P, env, false).find(x => x && x.j == null && x.zone === 'champ' && !x.lki);
  if (!c) return;
  const ids = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  const modele = (yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.copier'), 'cartes', 1))[0];
  if (modele == null) return;
  yield* g(P, {...t, Choices: undefined, Defined: 'Remembered', CloneTarget: 'Targeted'}, {...env, ctx: {...env.ctx, memo: [modele]}, op: {...op, slot: null, slotParent: op.slot}});
})(FORGE_API.Clone.gen);

/* « For each of them » : les objets visés, un par un (Sinister Reflections). Les joueurs visés passent par leur propre boucle. */
FORGE_API.RepeatEach.gen = (g => function* (P, t, env) {
  const cibles = t.RepeatTargeted ? ciblesForge(P, env, false) : [];
  if (cibles.some(x => x.j != null) || !t.RepeatTargeted) yield* g(P, t, env);
  for (const o of cibles.filter(x => x.j == null)) {
    const l = env.ctx.memo, ajoute = !l.includes(o.id);
    if (ajoute) l.push(o.id);
    try { yield* joueSous(P, env, t.RepeatSubAbility); }
    finally { const i = ajoute ? l.indexOf(o.id) : -1; if (i >= 0) l.splice(i, 1); }
    if (P.fin) return;
  }
})(FORGE_API.RepeatEach.gen);

/* —— « You gain shroud », « you gain hexproof » ——————————————————————————— */

/* Gilded Light : personne ne vise plus ce joueur, lui non plus. Blossoming Calm, Dawn's Truce : seuls ses adversaires ne le peuvent
   plus. Pour le tour, ou jusqu'au prochain tour de celui qui l'a dit. La pompe ne donnait ces mots qu'à des permanents. */
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  const mots = motsCaches(t), tous = mots.includes('shroud');
  if (tous || mots.includes('hexproof')) {
    const fd = finForge(t, env) || {fin: 'tour'}, fin = /^prochain/.test(fd.fin) ? 'prochain' : fd.fin === 'jamais' ? 'jamais' : 'tour';
    joueursPompe(P, t, env).forEach(j => { (P.joueurs[j].abris = P.joueurs[j].abris || []).push({tous, par: env.ctrl, tour: P.tour, fin}); P.ver++; });
  }
  yield* g(P, t, env);
})(FORGE_API.Pump.gen);
debutDuTour = (g => function (P) {
  g(P);
  P.joueurs.forEach(J => { if (J.abris) J.abris = J.abris.filter(a => a.fin === 'jamais' || (a.fin === 'prochain' && P.actif !== a.par)); });
})(debutDuTour);
function joueurAbrite(P, c, ctrl) {
  return !!c && typeof c === 'object' && c.j != null && (P.joueurs[c.j].abris || []).some(a => (a.tous || c.j !== ctrl) && (a.fin !== 'tour' || a.tour === P.tour));
}
ciblesLegales = (g => function (P, slot, src, ctrl, ...r) { return g(P, slot, src, ctrl, ...r).filter(c => !joueurAbrite(P, c, ctrl)); })(ciblesLegales);
cibleEncoreLegale = (g => function (P, cand, slot, src, ctrl, ...r) { return !joueurAbrite(P, cand, ctrl) && g(P, cand, slot, src, ctrl, ...r); })(cibleEncoreLegale);

/* —— Ce que le coût a pris —————————————————————————————————————————————— */

forgeValeurs('PutCounter.Announce', ['X']);
forgeSait('param', 'PutCounter.Announce');
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Emerged' ? caracForge(P, sacrifiesDe({...env, src: env.src && {...env.src, zone: 'pile'}})[0], q) : g(P, tete, q, env);
})(exprEtendue);

/* —— Ce qu'on lit chez un joueur ——————————————————————————————————————— */

/* `TargetedPlayer$CreaturesInPlay` (Divine Congregation, Split the Party), `ConditionGE2 SpellsCastThisTurn` (Mindbreak Trap),
   `ConditionGE2 ThisTurnEntered_Battlefield_Land.YouCtrl` (Lavaball Trap, Smuggler's Share), `StartingLibrarySize` (Nylea's Oracle) :
   admis par la couverture, comptés zéro. */
quantiteJoueur = (g => function (P, j, q) {
  if (j == null || !P.joueurs[j]) return g(P, j, q);
  const J = P.joueurs[j];
  if (q === 'CreaturesInPlay') return champDe(P, j).filter(estCreature).length;
  if (q === 'SpellsCastThisTurn') return (J.sortsTour || []).length;
  if (q === 'CardsDiscardedThisTurn') return histoire(P).defausses[j] || 0;
  if (q === 'StartingLibrarySize') return P.cartes.filter(c => c && c.prop === j && !c.jeton && !c.copieSort).length;
  if (/^ThisTurnEntered_/.test(q)) return forgeExpression(P, 'Count$' + q, {ctrl: j, src: null, ctx: {cibles: [], memo: [], memoJ: []}, op: {}, face: {svars: {}}}, 0);
  return g(P, j, q);
})(quantiteJoueur);
