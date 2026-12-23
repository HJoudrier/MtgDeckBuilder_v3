/* =====================================================================
   js/forge/lecture/forgeParamsT.js — Lot F191 : traversées ignorées, pair ou impair,
   choix au hasard

   - « Creatures with swampwalk can be blocked as though they didn't have
     swampwalk » (Deadfall, Crevasse, Gosta Dirk, Undertow, Lord Magnus…) ;
   - choisir pair ou impair (Lavabrink Venturer, Thanos, Gollum) et le filtre
     `cmcChosenEvenOdd` qui en dépend ;
   - « exile four of them at random » (`Dig | RandomChange$`, Orcish
     Librarian, Chronicler of Worship) ;
   - une troisième SVar à vérifier, à côté des deux qu'une statique continue
     savait (Blood Baron of Vizkopa, Bloodfire Enforcers, Qasali Ambusher).
   ===================================================================== */

/* —— Les traversées qu'on ignore —————————————————————————————————————— */

forgeStatique('IgnoreLandWalk', ['ValidKeyword', 'ValidBlocker'], () => {});

/* Les traversées que le bloqueur peut ignorer : `Landwalk:Swamp` donne « Swamp ». */
function traverseesIgnorees(P, b) {
  return statiquesMode(P, 'IgnoreLandWalk').filter(({src, s}) => !s.t.ValidBlocker || forgeValideObjet(P, b, s.t.ValidBlocker, src, src.ctrl, null, true))
    .map(({s}) => (/^Landwalk:(.+)$/.exec(s.t.ValidKeyword || '') || [])[1]).filter(Boolean);
}

/* La traversée se juge sans celles qu'on ignore : on rejoue le blocage sans
   aucune traversée, puis on rejuge celles qui restent comme le fait
   `peutBloquer()` (js/jeu/jeuCombat.js). */
peutBloquer = (g => function (P, b, a) {
  const ign = traverseesIgnorees(P, b);
  if (!ign.length || a.mods.some(m => m.sansPassage)) return g(P, b, a);
  const passe = [...(a.def.params.passage || []), ...a.mods.flatMap(m => m.passage || [])];
  const reste = passe.filter(f => !ign.includes(f));
  if (reste.length === passe.length) return g(P, b, a);
  const sans = {f: 0, e: 0, mots: 0, sansPassage: true};
  a.mods.push(sans);
  let ok;
  try { ok = g(P, b, a); } finally { a.mods.splice(a.mods.indexOf(sans), 1); }
  return ok && !champDe(P, b.ctrl).some(l => estType(l, 'land') && reste.some(f => forgeValideObjet(P, l, f, null, b.ctrl, null, true)));
})(peutBloquer);

/* —— Pair ou impair ——————————————————————————————————————————————————— */

/* L'IA choisit la parité où l'adversaire a le plus de force, moins la sienne :
   ce que Thanos détruit, ce dont Lavabrink se protège. */
function pariteSouhaitee(P, j) {
  const poids = [0, 0];
  P.champ.map(id => obj(P, id)).filter(o => o && estCreature(o)).forEach(o => { poids[mvDe(o) % 2] += (o.ctrl === j ? -1 : 1) * Math.max(1, car(P, o).force); });
  return poids[1] > poids[0] ? 1 : 0;
}

forgeEffet('ChooseEvenOdd', ['Defined', 'AILogic'], function* (P, t, env) {
  const qui = t.Defined ? joueurDe(forgeDefinis(P, t.Defined, env)[0]) : env.ctrl;
  const j = qui != null ? qui : env.ctrl;
  const i = yield* choisitUn(P, j, [msg('qv.pair'), msg('qv.impair')], msg('q.pairOuImpair'), pariteSouhaitee(P, j), env.ctx.source);
  if (env.src) choixDe(P, env.src).parite = i === 1 ? 'impair' : 'pair';
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'cmcChosenEvenOdd') {
    const k = P && src && choixDe(P, src).parite;
    return !!k && (mvDe(o) % 2 === 1) === (k === 'impair');
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'cmcChosenEvenOdd');

/* —— Au hasard —————————————————————————————————————————————————————— */

/* Le choix d'une fouille `RandomChange$` ne se pose à personne : le hasard
   de la partie tire autant de cartes qu'il en faut. */
fouilleForge = (g => function* (P, t, env, j, ...r) {
  if (t.RandomChange !== 'True') return yield* g(P, t, env, j, ...r);
  const avant = P.choixAuHasard;
  P.choixAuHasard = true;
  try { return yield* g(P, t, env, j, ...r); } finally { P.choixAuHasard = avant; }
})(fouilleForge);
choisitCartes = (g => function* (P, j, ids, n, ...r) {
  if (!P.choixAuHasard) return yield* g(P, j, ids, n, ...r);
  /* Le premier choix seulement : celui de la fouille, pas ce qu'un déplacement demanderait ensuite. */
  P.choixAuHasard = false;
  const l = ids.slice();
  melangeHasard(P.rng, l);
  return l.slice(0, Math.max(0, n));
})(choisitCartes);
forgeSait('param', 'Dig.RandomChange');

/* —— Trois SVars ———————————————————————————————————————————————————— */

conditionForge = (g => function (P, t, env) {
  if (t.CheckThirdSVar && !seuilForge(P, forgeNombre(P, t.CheckThirdSVar, env), t.ThirdSVarCompare, env)) return false;
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Continuous.CheckSecondSVar', 'Continuous.SecondSVarCompare', 'Continuous.CheckThirdSVar', 'Continuous.ThirdSVarCompare');
