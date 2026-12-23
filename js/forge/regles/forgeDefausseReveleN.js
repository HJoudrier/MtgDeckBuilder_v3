/* =====================================================================
   js/forge/regles/forgeDefausseReveleN.js — Révéler N cartes, en faire défausser une

   Lot F124. `Discard | Mode$ RevealYouChoose | RevealNumber$ 3` (Blackmail,
   Bala Ged Thief) : le joueur ciblé choisit N cartes de sa main et les
   révèle ; qui lance l'effet en retient une, que le joueur défausse. Moins
   de N cartes en main : elles le sont toutes.
   ===================================================================== */

FORGE_API.Discard.gen = (g => function* (P, t, env) {
  if (!t.RevealNumber || t.Mode !== 'RevealYouChoose') return yield* g(P, t, env);
  const n = forgeNombre(P, t.NumCards || 1, env), r = forgeNombre(P, t.RevealNumber, env);
  for (const j of joueursForge(P, t, env)) {
    const main = P.joueurs[j].main.filter(id => !t.DiscardValid || forgeValideObjet(P, obj(P, id), t.DiscardValid, env.src, env.ctrl, env));
    const revelees = yield* choisitCartes(P, j, main, Math.max(0, r), msg('qv.reveler'));
    if (revelees.length) jn(P, 'jn.revele', {jo: P.joueurs[j].nom, cartes: revelees.map(id => obj(P, id).def.nom).join(', ')});
    const ids = yield* choisitCartes(P, env.ctrl, revelees, n, msg('qv.faireDefausser'), 'defausse');
    ids.forEach(id => { const nid = defausseCarte(P, id, j); if (t.RememberDiscarded === 'True') retiensForge(env.ctx, nid); });
  }
})(FORGE_API.Discard.gen);
forgeSait('param', 'Discard.RevealNumber');
