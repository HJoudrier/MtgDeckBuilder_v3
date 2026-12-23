/* =====================================================================
   js/forge/regles/forgeDefausseModes.js — Trois façons de défausser qui ne faisaient rien

   `Discard | Mode$ …` se tait devant un mode qu'il ignore, et la
   couverture ne regarde pas la valeur de `Mode$` : Cabal Therapy, Void ou
   Amnesia révélaient une main et n'en défaussaient rien.

   - `RevealDiscardAll` : la main révélée, toutes les cartes du filtre ;
   - `YouChoose` : la carte choisie par qui lance l'effet, sans rien
     montrer aux autres — le moteur ne tient pas ce secret, c'est
     `RevealYouChoose` ;
   - `RevealTgtChoose` (Rakdos Augermage) : votre main, au choix de
     l'adversaire ciblé.
   ===================================================================== */

FORGE_API.Discard.gen = (g => function* (P, t, env) {
  if (t.Mode === 'YouChoose') return yield* g(P, {...t, Mode: 'RevealYouChoose'}, env);
  const garde = (j, id) => { const nid = defausseCarte(P, id, j); if (t.RememberDiscarded === 'True') retiensForge(env.ctx, nid); };
  const dela = j => P.joueurs[j].main.filter(id => !t.DiscardValid || forgeValideObjet(P, obj(P, id), t.DiscardValid, env.src, env.ctrl, env));
  const montre = j => { const l = P.joueurs[j].main; if (l.length) jn(P, 'jn.revele', {jo: P.joueurs[j].nom, cartes: l.map(id => obj(P, id).def.nom).join(', ')}); };
  if (t.Mode === 'RevealDiscardAll') {
    for (const j of joueursForge(P, t, env)) { const ids = dela(j); montre(j); ids.forEach(id => garde(j, id)); }
    return;
  }
  if (t.Mode === 'RevealTgtChoose') {
    const qui = joueursForge(P, {...t, Defined: undefined}, env)[0];
    if (qui == null) return;
    for (const x of forgeDefinis(P, t.Defined || 'You', env)) {
      if (x.j == null) continue;
      montre(x.j);
      (yield* choisitCartes(P, qui, dela(x.j), forgeNombre(P, t.NumCards || 1, env), msg('qv.faireDefausser'), 'defausse')).forEach(id => garde(x.j, id));
    }
    return;
  }
  yield* g(P, t, env);
})(FORGE_API.Discard.gen);
