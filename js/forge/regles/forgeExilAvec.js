/* =====================================================================
   js/forge/regles/forgeExilAvec.js — Ce qu'une carte exile en creusant, elle l'a exilé

   « Exile the top three cards of your library. […] cards exiled with ~ » :
   la source garde la liste de ce qu'elle a mis en exil
   (`P.cartes[cid].exilees`), que `ExiledWithSource` relit. Déplacer une
   carte l'écrivait ; creuser, creuser jusqu'à, et meuler vers l'exil
   l'oubliaient — Bomat Courier ne rendait rien, Grimoire Thief ne
   contrecarrait rien.

   Et un déclencheur retardé juge avec sa mémoire : « when that creature
   dies this turn » ne sait de quelle créature il parle que par elle.
   ===================================================================== */

for (const api of ['Dig', 'DigUntil', 'Mill', 'DigMultiple', 'PeekAndReveal'].filter(a => FORGE_API[a])) {
  FORGE_API[api].gen = (g => function* (P, t, env) {
    const k = env.src && P.cartes[env.src.cid], avant = new Set(k ? [].concat(...P.joueurs.map(J => J.exil)) : []);
    yield* g(P, t, env);
    if (!k) return;
    const l = k.exilees = k.exilees || [];
    P.joueurs.forEach(J => J.exil.forEach(id => { if (!avant.has(id) && !l.includes(id)) l.push(id); }));
  })(FORGE_API[api].gen);
}
