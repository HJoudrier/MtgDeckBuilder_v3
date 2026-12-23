/* =====================================================================
   js/forge/regles/forgeMainVisee.js — Une carte de la main d'un joueur visé

   Lot F142. `ChangeZone | ValidTgts$ Opponent | Origin$ Hand | ChangeType$
   Card.nonLand | Chooser$ You` : on cible un joueur, on regarde sa main et
   l'on en retire une carte (Elite Spellbinder, Zero, Lightstall Inquisitor).
   Le moteur ne tenait que la main du lanceur dans ce cas ; la main qu'on
   fouille est ici celle du joueur visé, et la carte se choisit parmi
   celles que le filtre retient.
   ===================================================================== */

const MAIN_VISEE = /^(Opponent|Player|Player\.Opponent|Player\.Other)$/;

FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (!(env.op && env.op.slot != null && !t.Defined && t.Origin === 'Hand' && t.ChangeType && MAIN_VISEE.test(t.ValidTgts || '') && zoneForge(t.Destination))) return yield* g(P, t, env);
  const dest = zoneForge(t.Destination), ctx = env.ctx;
  for (const c of ciblesForge(P, env, false).filter(x => x && x.j != null)) {
    const ids = P.joueurs[c.j].main.filter(id => forgeValideObjet(P, obj(P, id), t.ChangeType, env.src, env.ctrl, env));
    /* `Chooser$ You` : le lanceur regarde la main et choisit ; sinon, c'est le joueur visé. */
    const qui = t.Chooser === 'You' ? env.ctrl : c.j;
    const pris = yield* choisitCartes(P, qui, ids, forgeNombre(P, t.ChangeNum || 1, env), msg('qv.chercher'), undefined, 0);
    for (const id of pris) {
      const n = yield* deplaceForge(P, obj(P, id), dest, env, {engage: t.Tapped === 'True', ctrl: null, dessous: false, marqueurs: null, faceCachee: false});
      if (n != null && (t.RememberChanged === 'True' || t.RememberLKI === 'True')) retiensForge(ctx, n);
      if (n != null && t.Imprint === 'True') retiensEmpreinte(empreinteDe(P, ctx, env.src), n);
    }
  }
})(FORGE_API.ChangeZone.gen);
