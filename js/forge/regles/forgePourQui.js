/* =====================================================================
   js/forge/regles/forgePourQui.js — L'effet va au joueur que la carte nomme

   Lot F353. « Whenever a Forest is tapped for mana, its controller adds an
   additional {G} » (Vernal Bloom), « that player adds {G}{G} » (Magus of the
   Vineyard), « a player of your choice adds {C} » (Victory Chimes) : l'effet
   de mana versait toujours à celui qui contrôle la source, et une Vernal
   Bloom s'enrichissait des Forêts d'en face. Chaque joueur nommé reçoit
   désormais le sien, et en choisit la couleur — sauf si `Chooser$ You` la
   réserve au contrôleur. Même défaut, même remède pour « its controller
   amasses », « incubates », « discovers », « drafts » : l'Incubator d'Excise
   the Imperfect revenait à celui qui l'avait lancé.
   ===================================================================== */

FORGE_API.Mana.gen = (g => function* (P, t, env) {
  const vise = env.op && env.op.slot != null && /Player|Opponent/.test(t.ValidTgts || '');
  if (!t.Defined && !vise) return yield* g(P, t, env);
  const joueurs = joueursForge(P, t, env);
  if (joueurs.length === 1 && joueurs[0] === env.ctrl) return yield* g(P, t, env);
  /* Le montant et la couleur se lisent chez le contrôleur de l'effet : « for each artifact YOU control » ne change pas de camp. */
  const n = forgeNombre(P, t.Amount || 1, env);
  let produit = t.Produced;
  if (t.Chooser === 'You') {
    const opts = optionsMana(t.Produced, 1);
    if (opts.length > 1) produit = yield* choisitManaOption(P, env.ctrl, opts, env.ctx.source, 0);
  }
  for (const j of joueurs) yield* g(P, {...t, Defined: undefined, ValidTgts: undefined, Amount: String(n), Produced: produit}, {...env, ctrl: j});
})(FORGE_API.Mana.gen);
forgeSait('param', 'Mana.Chooser', 'Mana.ValidTgts');

/* « Until end of turn, you don't lose this mana » s'entend aussi d'un mana restreint (Karn, Legacy Reforged) : il survit aux vidages du tour. */
FORGE_API.Mana.gen = (g => function* (P, t, env) {
  if (t.PersistentMana !== 'True' || !t.RestrictValid) return yield* g(P, t, env);
  const avant = P.joueurs.map(J => new Set(J.poolR || []));
  yield* g(P, t, env);
  P.joueurs.forEach((J, i) => (J.poolR || []).forEach(e => { if (!avant[i].has(e)) e.dure = P.tour; }));
})(FORGE_API.Mana.gen);
videReserves = (g => function (P) {
  const gardes = P.joueurs.map(J => (J.poolR || []).filter(e => e.dure === P.tour));
  g(P);
  P.joueurs.forEach((J, i) => { if (gardes[i].length) J.poolR = gardes[i]; });
})(videReserves);

/* L'effet se joue pour chaque joueur nommé, comme s'il l'avait lancé ; ses quantités se comptent avant, chez le contrôleur. */
function pourLeNomme(api, quantites) {
  FORGE_API[api].gen = (g => function* (P, t, env) {
    if (!t.Defined || t.Defined === 'You') return yield* g(P, t, env);
    const lus = Object.fromEntries(quantites.filter(q => t[q]).map(q => [q, String(forgeNombre(P, t[q], env))]));
    for (const j of joueursForge(P, t, env)) yield* g(P, {...t, ...lus, Defined: undefined}, {...env, ctrl: j});
  })(FORGE_API[api].gen);
}
pourLeNomme('Amass', ['Num']);
pourLeNomme('Incubate', ['Amount', 'Times']);
pourLeNomme('Discover', ['Num']);
pourLeNomme('Draft', []);
