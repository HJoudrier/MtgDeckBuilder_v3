/* =====================================================================
   js/forge/lecture/forgeParamsM.js — Lot F184 : la source retenue par ses jetons, la
   prévention répartie

   - `Token | RememberSource$ True` (Gutter Grime, Saproling Burst) : le
     jeton retient la carte qui l'a créé, et sa force se lit sur elle
     (`Remembered$CardCounters.SLIME`). La mémoire d'une statique est celle
     de sa source (js/forge/regles/forgeStatiques.js `envStatique()`) : le jeton la porte.
   - `PreventDamage | DividedAsYouChoose$ 5` (Angel of Salvation, Serra's
     Hymn) : la prévention se partage entre les cibles comme des blessures
     (js/jeu/jeuRepartition.js), au moins 1 chacune.
   - `Remembered$CardCounters.X` : les marqueurs de la carte retenue.
   - `Dig | WithTotalCMC$` se tient dans js/forge/regles/forgeEffetsB.js `fouilleForge()`.
   ===================================================================== */

etendEffet('Token', ['RememberSource'], null, function* (P, t, env, touches, nouveaux) {
  if (t.RememberSource !== 'True' || !env.src || env.src.lki) return;
  nouveaux.filter(o => o.jeton).forEach(o => { o.memo = [env.src.id]; const k = P.cartes[o.cid]; if (k) k.memo = [env.src.id]; });
  P.ver++;
});

FORGE_API.PreventDamage.gen = (g => function* (P, t, env) {
  const l = env.op.slot != null ? ciblesForge(P, env, false) : [];
  if (!t.DividedAsYouChoose || l.length < 2) return yield* g(P, t, env);
  const total = forgeNombre(P, t.DividedAsYouChoose, env), base = Math.floor(total / l.length);
  const parts = yield* repartitDegats(P, env.ctrl, env.src && env.src.def ? env.src.def.nom : '', total,
    l.map((c, i) => ({nom: nomCibleDegats(P, c), defaut: base + (i < total - base * l.length ? 1 : 0), min: 1})));
  l.forEach((x, i) => { const p = x.j != null ? P.joueurs[x.j] : x; p.prevention = (p.prevention || 0) + parts[i]; });
})(FORGE_API.PreventDamage.gen);

/* `Remembered$CardCounters.FADE` : les marqueurs d'une carte désignée, et
   non de la source (Ochre Jelly, Nils, Corrosion le lisaient à zéro). */
caracForge = (g => function (P, o, quoi) {
  const m = /^CardCounters\.(\w+)$/.exec(quoi);
  if (m && o && o.j == null) return (o.marq || {})[genreMarqueur(m[1])] || 0;
  return g(P, o, quoi);
})(caracForge);

forgeSait('param', 'PreventDamage.DividedAsYouChoose', 'Dig.WithTotalCMC');
