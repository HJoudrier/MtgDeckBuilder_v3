/* =====================================================================
   js/forge/regles/forgeCompteRetraits.js — « counters removed this turn »

   Lot F174. `Count$CountersRemovedThisTurn ENERGY You` (Blaster Hulk, Izzet
   Generatorium : l'énergie payée ou perdue ce tour) et `Count$CountersRemovedThisTurn
   OIL Card.YouCtrl+inRealZoneBattlefield` (Churning Reservoir : les marqueurs
   ôtés d'un permanent qu'on contrôle).

   L'historique du tour (js/jeu/jeuHistorique.js) garde chaque retrait avec son
   genre, sa quantité et l'objet, pour que le filtre se juge à la lecture et non
   à l'écriture : le contrôleur d'un permanent peut changer entre-temps. L'énergie
   se paie par un coût, qui n'émet pas d'évènement de marqueur — un évènement
   de retrait réveillerait les « whenever a counter is removed » à tort.
   ===================================================================== */

function noteEnergiePerdue(P, j, n) {
  const h = histoire(P);
  (h.retraits = h.retraits || []).push({genre: 'energy', n, joueur: j});
}

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'marqueurRetire' && e.n > 0) {
    const h = histoire(P);
    (h.retraits = h.retraits || []).push({genre: e.genre, n: e.n, id: e.id});
  }
})(noteHistorique);

exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'Count' ? /^CountersRemovedThisTurn (\w+)(?: (.+?))?(?:\/Plus\.(\w+))?$/.exec(q) : null;
  if (!m) return g(P, tete, q, env);
  const genre = genreMarqueur(m[1]), filtre = m[2] || 'You', retraits = histoire(P).retraits || [];
  let n = 0;
  for (const r of retraits) {
    if (r.genre !== genre) continue;
    if (r.joueur != null) { if (forgeJoueurOk(P, r.joueur, filtre, env)) n += r.n; continue; }
    const o = obj(P, r.id);
    if (o && forgeValideObjet(P, o, filtre, env.src, env.ctrl, env)) n += r.n;
  }
  return n + (m[3] ? forgeNombre(P, m[3], env) : 0);
})(exprEtendue);

/* Un joueur répond à « You » ou « Opp » vu du contrôleur de la source. */
function forgeJoueurOk(P, j, filtre, env) {
  return filtre === 'You' ? j === env.ctrl : filtre === 'Opp' ? j !== env.ctrl : forgeValideObjet(P, {j}, filtre, env.src, env.ctrl, env);
}

forgeSait('expr', 'Count$CountersRemovedThisTurn');
