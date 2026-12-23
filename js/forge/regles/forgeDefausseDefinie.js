/* =====================================================================
   js/forge/regles/forgeDefausseDefinie.js — Défausser des cartes désignées

   Lot F114. `Discard | Mode$ Defined | DefinedCards$ …` : l'effet ne
   demande rien à personne, il défausse ce que la désignation donne — la
   carte qu'on a choisie (Nightsnare, Reckoner Shakedown), celles qu'on a
   retenues (Whimsy, Sindbad), les cartes d'une main qui répondent à un
   filtre (Hint of Insanity). Chaque carte part de la main de son
   propriétaire ; ce qui n'est plus en main n'est pas défaussé.
   ===================================================================== */

FORGE_API.Discard.gen = (g => function* (P, t, env) {
  if (t.Mode !== 'Defined' || !t.DefinedCards) return yield* g(P, t, env);
  const cartes = forgeDefinis(P, t.DefinedCards, env).filter(o => o && o.j == null && !o.lki && o.zone === 'main');
  for (const o of cartes) {
    const nid = defausseCarte(P, o.id, o.prop);
    if (nid != null && t.RememberDiscarded === 'True') retiensForge(env.ctx, nid);
  }
})(FORGE_API.Discard.gen);

forgeSait('param', 'Discard.DefinedCards');
