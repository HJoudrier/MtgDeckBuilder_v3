/* =====================================================================
   js/forge/regles/forgeSansMarqueurs.js — Lot F227 : « players can't get counters »,
   « you can't get poison counters », et les marqueurs d'entrée

   Les marqueurs d'un joueur s'ajoutent en bien des endroits — l'infection,
   la toxicité, le poison, l'énergie, la radiation, `PutCounter` — par une
   simple addition (`J.poison += n`). Plutôt que de les reprendre un à un,
   chaque joueur reçoit à la création de la partie des accesseurs : une
   hausse que `CantPutCounter` interdit (`ValidPlayer$`, `CounterType$`)
   n'a pas lieu. `J.marqueurs` passe par un mandataire pour la même raison.

   Un permanent qui entre avec des marqueurs (`etbCounter`) les reçoit sans
   `poseMarqueurs()` (js/jeu/jeuOpsB.js) : ceux qu'une statique interdit lui
   sont ôtés dès son entrée, avant tout déclencheur (Solemnity).
   ===================================================================== */

/* Une statique interdit-elle au joueur `j` les marqueurs de ce genre ? */
function marqueurJoueurInterdit(P, j, genre) {
  return !!statiqueQui(P, 'CantPutCounter', (t, s, env) => !!t.ValidPlayer && joueurStatique(P, j, t.ValidPlayer, s, env) &&
    (!t.CounterType || genreMarqueur(t.CounterType) === genre));
}

/* Un champ numérique du joueur qui refuse les hausses interdites. */
function gardeMarqueurJoueur(P, J, champ, genre) {
  let v = J[champ] || 0;
  Object.defineProperty(J, champ, {enumerable: true, configurable: true, get: () => v,
    set: n => { if (!(n > v && P.tour > 0 && marqueurJoueurInterdit(P, J.i, genre))) v = n; }});
}

/* Les autres marqueurs du joueur (radiation, expérience…) : un mandataire. */
function mandataireMarqueurs(P, J, m) {
  return new Proxy(m || {}, {set(o, g, n) { if (!(n > (o[g] || 0) && P.tour > 0 && marqueurJoueurInterdit(P, J.i, g))) o[g] = n; return true; }});
}

nouvellePartie = (g => function (cfg) {
  const P = g(cfg);
  (P.joueurs || []).forEach(J => {
    gardeMarqueurJoueur(P, J, 'poison', 'poison');
    gardeMarqueurJoueur(P, J, 'energie', 'energy');
    let m = mandataireMarqueurs(P, J, J.marqueurs);
    Object.defineProperty(J, 'marqueurs', {enumerable: true, configurable: true, get: () => m, set: x => { m = mandataireMarqueurs(P, J, x); }});
  });
  return P;
})(nouvellePartie);

metEnJeu = (g => function* (P, id, ctrl, opts) {
  const n = yield* g(P, id, ctrl, opts);
  const o = n != null ? obj(P, n) : null;
  if (o && o.zone === 'champ') {
    for (const genre of Object.keys(o.marq)) {
      if (!(o.marq[genre] > 0)) continue;
      if (statiqueQui(P, 'CantPutCounter', (t, s, env) => !(t.ValidPlayer && !t.ValidCard) && objetOuRien(P, o, t.ValidCard, s, env) &&
        (!t.CounterType || genreMarqueur(t.CounterType) === genre))) { delete o.marq[genre]; P.ver++; }
    }
  }
  return n;
})(metEnJeu);

forgeSait('param', 'CantPutCounter.ValidPlayer', 'CantPutCounter.AffectedZone');
