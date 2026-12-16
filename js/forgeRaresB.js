/* =====================================================================
   js/forgeRaresB.js — D'autres tournures rares, suite de js/forgeRaresA.js

   Lot F300 : des cartes cherchées sous contrainte — valeurs de mana ou
   forces toutes différentes (Seasons Past, Threats Undetected, Rip-Spawn
   Hunter), force totale bornée (Moorland Rescuer) ; une créature par force
   présente (Celestial Judgment) ; le nombre de cibles du sort lancé
   (Voracious Bibliophile) ; le nombre de joueurs attaqués (Commander Liara
   Portyr) ; les créatures que la cible a bloquées (Sewers of Estark).
   ===================================================================== */

/* La force d'une carte, où qu'elle soit. */
const forceDe = (P, o) => (o.zone === 'champ' ? car(P, o).force : +(o.def.force || 0)) || 0;

/* Le choix qui suit une contrainte se fait une carte à la fois, parmi celles
   qui la respectent encore. La contrainte, posée par l'effet, ne vaut que
   pour le premier choix de cartes qu'il demande. */
choisitCartes = (g => function* (P, j, ids, n, texte, q, min) {
  const c = P && P.contrainteChoix;
  if (!c || !(n > 1)) return yield* g(P, j, ids, n, texte, q, min);
  P.contrainteChoix = null;
  const pris = [];
  while (pris.length < n) {
    const reste = ids.filter(id => !pris.includes(id) && obj(P, id) && c(pris.map(x => obj(P, x)), obj(P, id)));
    if (!reste.length) break;
    const un = yield* g(P, j, reste, 1, texte, q, pris.length < (min || 0) ? 1 : 0);
    if (!un.length) break;
    pris.push(un[0]);
  }
  return pris;
})(choisitCartes);

/* La contrainte que dit la table, ou `null`. */
function contrainteForge(P, t, env) {
  if (t.DifferentCMC === 'True') return (l, o) => !l.some(x => mvDe(x) === mvDe(o));
  if (t.DifferentPower === 'True' || t.WithDifferentPowers === 'True') return (l, o) => !l.some(x => forceDe(P, x) === forceDe(P, o));
  if (t.WithTotalPower) { const max = forgeNombre(P, t.WithTotalPower, env); return (l, o) => l.reduce((s, x) => s + forceDe(P, x), 0) + forceDe(P, o) <= max; }
  return null;
}
function* sousContrainte(P, t, env, g) {
  P.contrainteChoix = contrainteForge(P, t, env);
  try { yield* g(P, {...t, DifferentCMC: undefined, DifferentPower: undefined, WithDifferentPowers: undefined, WithTotalPower: undefined}, env); }
  finally { P.contrainteChoix = null; }
}
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (!contrainteForge(P, t, env)) return yield* g(P, t, env);
  yield* sousContrainte(P, t, env, g);
})(FORGE_API.ChangeZone.gen);
FORGE_API.Dig.gen = (g => function* (P, t, env) {
  if (!contrainteForge(P, t, env)) return yield* g(P, t, env);
  yield* sousContrainte(P, t, env, g);
})(FORGE_API.Dig.gen);

/* « For each different power among creatures on the battlefield, choose a
   creature with that power » : une seule de même force, sans question. */
FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.EachDifferentPower !== 'True') return yield* g(P, t, env);
  const groupes = new Map();
  objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices || 'Creature', env.src, env.ctrl, env))
    .forEach(o => { const f = forceDe(P, o); groupes.set(f, [...(groupes.get(f) || []), o.id]); });
  const pris = [];
  for (const ids of groupes.values()) pris.push(...(ids.length === 1 ? ids : yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.choisir'), undefined, 1)));
  choixDe(P, env.src).cartes = pris;
})(FORGE_API.ChooseCard.gen);

/* « Whenever you cast a spell with one or more targets » : `ValidSA$
   Spell.numTargets GE1`, que la lecture des sorts lancés sait maintenant. */
saLisible = (g => function (v) { return /^Spell\.numTargets (EQ|GE|LE|GT|LT)\d+$/.test(v) || g(v); })(saLisible);
saValide = (g => function (P, v, e, s, env) {
  const m = /^Spell\.numTargets (EQ|GE|LE|GT|LT)(\d+)$/.exec(v || '');
  return m ? compareForge(ciblesDuSort(P, e.id).length, m[1], +m[2]) : g(P, v, e, s, env);
})(saValide);

exprEtendue = (g => function (P, tete, q, env) {
  const e = env && env.ctx && env.ctx.evt;
  if (tete === 'TriggeredSpellAbility>TargetedObjects' && q === 'Amount') return e ? ciblesDuSort(P, e.id).length : 0;
  if (tete === 'TriggeredPlayersAttackedTarget' && q === 'Amount') return e && e.defs ? new Set(e.defs.filter(d => d && d.j != null).map(d => d.j)).size : 0;
  return g(P, tete, q, env);
})(exprEtendue);

/* « Each creature it's blocking » (Sewers of Estark) : les attaquants que la
   cible a bloqués ce tour, comme pour la cible du parent (js/forgeUniquesZ.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'blockedByValidThisTurn Targeted') return g(P, o, p, c, src, ctrl, env);
  const murs = P && env ? forgeDefinis(P, 'Targeted', env).map(x => x && x.id).filter(x => x != null) : [];
  return murs.length > 0 && (histoire(P).blocs || []).some(b => b.att === o.id && murs.includes(b.blq));
})(proprieteDesignee);

forgeSait('param', 'ChangeZone.DifferentCMC', 'ChangeZone.DifferentPower', 'ChangeZone.WithTotalPower', 'Dig.WithDifferentPowers', 'ChooseCard.EachDifferentPower');
forgeSait('expr', 'TriggeredSpellAbility>TargetedObjects$Amount', 'TriggeredPlayersAttackedTarget$Amount');
forgeSait('filtre', 'blockedByValidThisTurn Targeted');
