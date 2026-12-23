/* =====================================================================
   js/forge/regles/forgeSoiCimetiere.js — « when ~ is put into your graveyard, exile it »

   Lot F176. `ChangeZone | Origin$ Graveyard | Destination$ Exile` sans
   `Defined$`, joué par le déclencheur d'une carte qui vient de quitter le
   champ (Bone Rattler) : la source du déclencheur est son dernier état connu,
   resté au champ, et non la carte qui l'a remplacée au cimetière. Sans ce
   pas, l'origine ne correspond jamais et rien ne bouge. La carte suivante
   se retrouve par `suit()` (js/jeu/jeuEtat.js), sinon par son identifiant de carte
   dans la zone d'origine du propriétaire.
   ===================================================================== */

FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  const src = env.src;
  if (t.Defined || !/^(Graveyard|Exile)$/.test(t.Origin || '') || (env.op && env.op.slot != null) || !src || !src.lki) return yield* g(P, t, env);
  const zone = ZONES_FORGE[t.Origin], J = P.joueurs[src.prop];
  const o = obj(P, suit(P, src.id)) || (J && J[zone] ? J[zone].map(id => obj(P, id)).find(x => x && x.cid === src.cid) : null);
  if (!o || o.zone !== zone) return yield* g(P, t, env);
  yield* g(P, t, {...env, src: o});
})(FORGE_API.ChangeZone.gen);
