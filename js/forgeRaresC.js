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
