/* =====================================================================
   js/forge/cartes/forgeRaresC.js — D'autres tournures rares, suite de js/forge/cartes/forgeRaresB.js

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
    const gagne = pieceGagnee(P, env.ctrl);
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

/* —— F306 ———————————————————————————————————————————————————————————— */

/* « That damage can't be prevented or dealt instead to another permanent
   or player » (Lava Burst) : le temps de ces dégâts, aucun remplacement ne
   les détourne ni n'en partage une part. */
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.NoRedirection !== 'True') return yield* g(P, t, env);
  const avant = P.sansRedirection;
  P.sansRedirection = true;
  try { yield* g(P, t, env); } finally { P.sansRedirection = avant; }
})(FORGE_API.DealDamage.gen);
remplacementDegatsVaut = (g => function (P, x, src, c, n, combat) {
  if (P.sansRedirection) { const k = chaineDegats(x.r.face, x.r.t.ReplaceWith); if (k && (k.genre === 'detourne' || k.genre === 'partage')) return false; }
  return g(P, x, src, c, n, combat);
})(remplacementDegatsVaut);
forgeSait('param', 'DealDamage.NoRedirection');

/* « X can't be greater than the greatest toughness among creatures you
   control » (Blighted Nightmare) : le X d'une capacité activée se borne
   par le `XMax$` de sa tête. Quand la cible se juge sur X (« with mana
   value X or less »), X s'annonce avant elle, et le coût le reprend. */
const teteXMax = (P, o, k) => { const op = k && k.effet && k.effet.ops && k.effet.ops[0]; return op && op.t && op.t.XMax ? op : null; };
const xMaxDe = (P, j, o, op) => Math.max(0, forgeNombre(P, op.t.XMax, {src: o, ctrl: j, ctx: {memo: [], memoJ: [], cibles: []}, face: op.face, op}));
activeCapacite = (g => function* (P, j, a) {
  const o = a && obj(P, a.id), k = o && capacitesDe(P, o)[a.i], op = teteXMax(P, o, k);
  if (!op) return yield* g(P, j, a);
  const avant = [P.xMaxForge, P.xImpose];
  P.xMaxForge = xMaxDe(P, j, o, op);
  try {
    if ((k.effet.cibles || []).some(sl => sl.xFiltre)) {
      P.xImpose = o.xAnnonce = yield* choisitXAutre(P, j, o, k.cout, maxXAutre(P, j, o, k.cout), o.id);
    }
    return yield* g(P, j, a);
  } finally { [P.xMaxForge, P.xImpose] = avant; delete o.xAnnonce; }
})(activeCapacite);
maxXAutre = (g => function (P, j, o, c) { const x = g(P, j, o, c); return P.xMaxForge != null ? Math.min(x, P.xMaxForge) : x; })(maxXAutre);
choisitXAutre = (g => function* (P, j, o, c, max, source) { return P.xImpose != null ? P.xImpose : yield* g(P, j, o, c, max, source); })(choisitXAutre);
/* Pour savoir si elle s'active, la cible se juge au plus grand X permis. */
effetCiblable = (g => function (P, j, src, effet, couleurs) {
  const k = src && src.zone === 'champ' && src.xAnnonce == null && capacitesDe(P, src).find(x => x.effet === effet), op = k && teteXMax(P, src, k);
  if (!op || !(effet.cibles || []).some(sl => sl.xFiltre)) return g(P, j, src, effet, couleurs);
  src.xAnnonce = Math.min(maxXAutre(P, j, src, k.cout), xMaxDe(P, j, src, op));
  try { return g(P, j, src, effet, couleurs); } finally { delete src.xAnnonce; }
})(effetCiblable);
/* À la résolution, la cible se revérifie sur le X payé, que la source
   (souvent partie : « Return CARDNAME ») ne porte plus. */
resoudre = (g => function* (P, item) {
  const src = !item.sort && item.x != null && (item.effets || []).some(ef => (ef.slots || []).some(sl => sl && sl.xFiltre)) ? obj(P, item.source) || item.lki : null;
  if (!src || src.xAnnonce != null) return yield* g(P, item);
  src.xAnnonce = item.x;
  try { return yield* g(P, item); } finally { delete src.xAnnonce; }
})(resoudre);
forgeSait('param', 'ChangeZone.XMax');

/* « You may pay any amount of {R} » (Leyline Tyrant) : le X d'un coût
   interne prend la couleur de `XColor$`, le temps de payer. */
executeForge = (g => function* (P, op, ctx) {
  const x = op && op.coutInterne && op.t && op.t.XColor, l = x && (LETTRE_XCOULEUR[x] || (/^[WUBRG]$/.test(x) ? x : null));
  if (!l) return yield* g(P, op, ctx);
  const avant = P.xCouleurInterne;
  P.xCouleurInterne = l;
  try { return yield* g(P, op, ctx); } finally { P.xCouleurInterne = avant; }
})(executeForge);
const avecXInterne = (P, c) => P.xCouleurInterne && c && c.x && !c.xCouleur ? {...c, xCouleur: P.xCouleurInterne} : c;
planPaiement = (g => function (P, j, cout, x, pour) { return g(P, j, avecXInterne(P, cout), x, pour); })(planPaiement);
paieMana = (g => function (P, j, cout, x, pour) { return g(P, j, avecXInterne(P, cout), x, pour); })(paieMana);
forgeSait('param', 'ImmediateTrigger.XColor');
forgeValeurs('ImmediateTrigger.XColor', ['R', ...Object.keys(LETTRE_XCOULEUR)]);

/* « When you do, it deals that much damage » : le déclencheur réflexe
   emporte le X payé par le coût qui l'a créé, et le rend à la pile. */
FORGE_API.ImmediateTrigger.gen = (g => function* (P, t, env) {
  const n0 = P.enAttente.length;
  yield* g(P, t, env);
  if (env.ctx.x) P.enAttente.slice(n0).forEach(e => { e.xPaye = env.ctx.x; });
})(FORGE_API.ImmediateTrigger.gen);
prepareDeclencheur = (g => function* (P, t) {
  const r = yield* g(P, t);
  if (r && t.xPaye) r.x = t.xPaye;
  return r;
})(prepareDeclencheur);

/* —— F307 ———————————————————————————————————————————————————————————— */

/* « Spend only black mana on X » sur un sort qui commence par retenir une
   valeur (Drain Life) : la couleur se pose comme pour des dégâts. */
forgeSait('param', 'StoreSVar.XColor');
forgeValeurs('StoreSVar.XColor', Object.keys(LETTRE_XCOULEUR));
capaciteForge = (g => function (def, face, t, jetons) {
  const r = g(def, face, t, jetons), l = LETTRE_XCOULEUR[t.XColor];
  if (r && l && t.SP && def.sort && !def.xCouleur) {
    def.xCouleur = l;
    if (def.cout && def.cout.x) def.cout = {...def.cout, xCouleur: l};
  }
  return r;
})(capaciteForge);

/* `StoreSVar | Type$ Targeted | Expression$ CardToughness` : la valeur se
   lit sur la cible, comme `Targeted$CardToughness`. */
FORGE_API.StoreSVar.prepare = (p => (t, op) => t.Type === 'Targeted' ? /^[A-Za-z.]+$/.test(t.Expression || '') : p(t, op))(FORGE_API.StoreSVar.prepare);
FORGE_API.StoreSVar.gen = (g => function* (P, t, env) {
  if (t.Type !== 'Targeted') return yield* g(P, t, env);
  varsDe(env.ctx)[t.SVar] = forgeNombre(P, 'Targeted$' + t.Expression, env);
})(FORGE_API.StoreSVar.gen);
forgeValeurs('StoreSVar.Type', v => /^(Number|Count|CountSVar|Calculate|Targeted)$/.test(v));

/* « While voting, you get an additional vote » (Brago's Representative),
   « you may vote an additional time » (Ballot Broker) : chaque voix de plus
   fait revenir le votant dans la liste, juste après lui-même. */
function voixEnPlus(P, j, cle) {
  return champDe(P, j).reduce((s, o) => s + o.def.statiques.filter(x => x.s === 'forge' && x.t.Mode === 'Continuous' && x.t.Affected === 'You' && x.t[cle])
    .reduce((n, x) => n + (+x.t[cle] || 0), 0), 0);
}
FORGE_API.Vote.gen = (g => function* (P, t, env) {
  const votants = forgeDefinis(P, t.Defined || 'Player', env).map(x => joueurDe(x)).filter(j => j != null && !P.joueurs[j].elimine);
  const plus = new Map();
  for (const j of votants) {
    let n = voixEnPlus(P, j, 'AdditionalVote');
    for (let k = voixEnPlus(P, j, 'AdditionalOptionalVote'); k > 0; k--)
      if ((yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.voteEnPlus'), defaut: 1, source: env.src && env.src.id})) === 1) n++;
    if (n) plus.set(j, n);
  }
  if (!plus.size) return yield* g(P, t, env);
  const avant = P.voixEnPlus;
  P.voixEnPlus = {defini: t.Defined || 'Player', plus};
  try { yield* g(P, t, env); } finally { P.voixEnPlus = avant; }
})(FORGE_API.Vote.gen);
forgeDefinis = (g => function (P, val, env) {
  const l = g(P, val, env), v = P && P.voixEnPlus;
  if (!v || val !== v.defini) return l;
  P.voixEnPlus = null;
  return l.flatMap(x => { const j = joueurDe(x); return [x, ...Array(v.plus.get(j) || 0).fill(x)]; });
})(forgeDefinis);
forgeSait('param', 'Continuous.AdditionalVote', 'Continuous.AdditionalOptionalVote');
