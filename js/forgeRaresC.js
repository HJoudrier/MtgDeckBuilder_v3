/* =====================================================================
   js/forgeRaresC.js — D'autres tournures rares, suite de js/forgeRaresB.js

   Lot F304 : les cartes laissées sur le dessus par la surveillance
   (Starving Revenant) ; la couleur choisie comme condition (Sarpadian
   Empires, Vol. VII) ; une couleur au hasard que la créature n'a pas
   (Opulent Clomper) ; retourner face cachée par `NewState$ FaceDown`
   (Skittish Valesk).
   ===================================================================== */

/* « For each card you put on top of your library » : ce que la
   surveillance a laissé dessus, retenu. */
FORGE_API.Surveil.gen = (g => function* (P, t, env) {
  if (t.RememberKept !== 'True') return yield* g(P, t, env);
  const vus = joueursForge(P, t, env).map(j => ({B: P.joueurs[j].bibliotheque, dessus: P.joueurs[j].bibliotheque.slice(-forgeNombre(P, t.Amount || 1, env))}));
  yield* g(P, {...t, RememberKept: undefined}, env);
  vus.forEach(({B, dessus}) => dessus.filter(id => B.includes(id)).forEach(id => retiensForge(env.ctx, id)));
})(FORGE_API.Surveil.gen);

/* « Create a 1/1 creature token of the chosen color » : chaque branche ne
   vaut que pour sa couleur. */
conditionForge = (g => function (P, t, env) {
  if (t.ConditionChosenColor && choixDe(P, env.src).couleur !== FORGE_COULEURS[majuscule(t.ConditionChosenColor)]) return false;
  return g(P, t, env);
})(conditionForge);

/* « It becomes a color chosen at random it isn't » : le hasard parmi les
   couleurs que n'ont pas les objets désignés. */
FORGE_API.ChooseColor.gen = (g => function* (P, t, env) {
  if (!t.ExcludeColorsFrom) return yield* g(P, t, env);
  const m = /^Valid (.+)$/.exec(t.ExcludeColorsFrom);
  const objets = m ? objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, m[1], env.src, env.ctrl, env)) : forgeDefinis(P, t.ExcludeColorsFrom, env).filter(x => x && x.j == null);
  const pris = new Set([].concat(...objets.map(o => car(P, o).couleurs || [])));
  const reste = ['W', 'U', 'B', 'R', 'G'].filter(c => !pris.has(c));
  if (!reste.length) return;
  if (t.Random === 'True') { choixDe(P, env.src).couleur = reste[entierHasard(P.rng, reste.length)]; return; }
  const exclus = Object.keys(FORGE_COULEURS).filter(k => pris.has(FORGE_COULEURS[k]));
  yield* g(P, {...t, ExcludeColorsFrom: undefined, Exclude: [t.Exclude, ...exclus].filter(Boolean).join(',')}, env);
})(FORGE_API.ChooseColor.gen);

/* « Turn it face down » (Skittish Valesk) : l'autre façon de l'écrire. */
const versFaceCachee = t => t.NewState === 'FaceDown' && !t.Mode ? {...t, Mode: 'TurnFaceDown', NewState: undefined} : t;
FORGE_API.SetState.prepare = (p => function (t, op) { return p.call(this, versFaceCachee(t), op); })(FORGE_API.SetState.prepare);
FORGE_API.SetState.gen = (g => function* (P, t, env) { yield* g(P, versFaceCachee(t), env); })(FORGE_API.SetState.gen);

forgeSait('param', 'Surveil.RememberKept', 'Token.ConditionChosenColor', 'ChooseColor.ExcludeColorsFrom', 'SetState.NewState');
forgeValeurs('SetState.NewState', ['FaceDown']);

/* —— F305 : la carte contemplée ———————————————————————————————————————— */

/* « Behold a planeswalker… it perpetually gains » : la suite agit sur la
   carte montrée, que le coût doit donc faire choisir — la plus forte
   d'abord, pour que la force retenue reste celle qu'on lisait avant. */
paieAutreB = (g => function* (P, j, o, c) {
  if (!c.contemple) return yield* g(P, j, o, c);
  const ids = [...champDe(P, j).map(x => x.id), ...P.joueurs[j].main]
    .filter(id => id !== o.id && correspond(P, obj(P, id), c.contemple.desc, o, j))
    .sort((a, b) => caracForge(P, obj(P, b), 'CardPower') - caracForge(P, obj(P, a), 'CardPower'));
  const pris = yield* choisitCartes(P, j, ids, c.contemple.n, msg('qv.contempler'));
  yield* g(P, j, o, c);
  o.contempleIds = pris;
  o.contemplee = Math.max(0, ...pris.map(id => caracForge(P, obj(P, id), 'CardPower')));
})(paieAutreB);

forgeDefinis = (g => function (P, val, env) {
  if (val !== 'RevealedCards.!Self') return g(P, val, env);
  const src = env && env.src;
  return ((src && src.contempleIds) || []).filter(id => id !== src.id).map(id => obj(P, id)).filter(Boolean);
})(forgeDefinis);
forgeSait('defini', 'RevealedCards.!Self');
forgeSait('param', 'Token.XMax');

/* « Flip a coin for each opponent you have… deals 3 damage to that player »
   (Mutalith Vortex Beast) : une pièce par joueur, dont la suite lit ce
   joueur parmi les retenus le temps de sa pièce. */
FORGE_API.FlipCoin.gen = (g => function* (P, t, env) {
  if (!t.ForEachPlayer) return yield* g(P, t, env);
  for (const j of [...new Set(forgeDefinis(P, t.ForEachPlayer, env).map(joueurDe))].filter(j => j != null && !P.joueurs[j].elimine)) {
    const gagne = entierHasard(P.rng, 2) === 0;
    jn(P, 'jn.pileOuFace', {res: msg(gagne ? 'jn.gagneRes' : 'jn.perdu')});
    emet(P, {t: 'piece', joueur: env.ctrl, gagne});
    Object.assign(varsDe(env.ctx), {Wins: gagne ? 1 : 0, Losses: gagne ? 0 : 1});
    const avant = env.ctx.memoJ.splice(0);
    env.ctx.memoJ.push(j);
    try { yield* joueSous(P, env, gagne ? t.WinSubAbility : t.LoseSubAbility); }
    finally { env.ctx.memoJ.splice(0, env.ctx.memoJ.length, ...avant); }
  }
})(FORGE_API.FlipCoin.gen);
forgeSait('param', 'FlipCoin.ForEachPlayer');
