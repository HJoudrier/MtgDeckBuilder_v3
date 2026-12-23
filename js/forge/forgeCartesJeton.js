/* =====================================================================
   js/forge/forgeCartesJeton.js — « create four Reassembling Skeleton token cards »

   Lot F176. `MakeCard | TokenCard$ True | Amount$ N | Zone$ Graveyard` (Bone
   Rattler, Leech Medic) : des cartes neuves, possédées par le joueur et
   rangées dans la zone dite (la bibliothèque se mélange ensuite : Time Sidewalk). L'effet de base ne sait que la main, le champ et
   l'exil, et une seule carte ; celui-ci ajoute le cimetière, la bibliothèque et la quantité,
   et laisse tout le reste à l'effet de base. Une « carte jeton » n'est pas un
   jeton pour le moteur : c'est une carte conjurée, qui ne quitte pas le jeu
   en changeant de zone.
   ===================================================================== */

FORGE_API.MakeCard.prepare = (p => (t, op) => (/^(Graveyard|Library)$/.test(t.Zone || '') && !!t.Name && !t.DefinedName && !t.Spellbook) || p(t, op))(FORGE_API.MakeCard.prepare);

FORGE_API.MakeCard.gen = (g => function* (P, t, env) {
  const n = t.Amount != null ? forgeNombre(P, t.Amount, env) : 1;
  if (!/^(Graveyard|Library)$/.test(t.Zone || '')) {
    for (let k = 0; k < n; k++) yield* g(P, {...t, Amount: undefined}, env);
    return;
  }
  /* Un double, plusieurs noms, un grimoire : js/forge/motsCles/forgeConjure.js sait les tirer et les ranger. Sans rang dit, la
     bibliothèque se mélange ensuite (« conjure the Power Nine into your library, then shuffle », Oracle of the Alpha). */
  if (!t.Name || t.DefinedName || t.Names || t.Spellbook) {
    yield* g(P, t, env);
    if (t.Zone === 'Library' && t.LibraryPosition == null) for (const j of joueursForge(P, t, env)) { melangeHasard(P.rng, P.joueurs[j].bibliotheque); P.ver++; }
    return;
  }
  const def = defNommee(t.Name);
  if (!def) { jn(P, 'jn.sansScript', {carte: t.Name}); return; }
  for (const j of joueursForge(P, t, env)) for (let k = 0; k < n; k++) {
    const o = conjure(P, j, def);
    jn(P, 'jn.conjure', {jo: P.joueurs[j].nom, carte: def.nom});
    const id = deplace(P, o.id, t.Zone === 'Library' ? 'bibliotheque' : 'cimetiere');
    if (t.RememberMade === 'True' && id != null) retiensForge(env.ctx, id);
  }
  /* « Shuffle them into your deck » : la bibliothèque se mélange une fois les cartes posées. */
  if (t.Zone === 'Library') joueursForge(P, t, env).forEach(j => { P.joueurs[j].bibliotheque = melangeHasard(P.rng, P.joueurs[j].bibliotheque.slice()); P.ver++; });
})(FORGE_API.MakeCard.gen);

forgeSait('param', 'MakeCard.TokenCard', 'MakeCard.Amount');
