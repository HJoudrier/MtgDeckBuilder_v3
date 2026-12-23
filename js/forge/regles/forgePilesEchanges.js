/* =====================================================================
   js/forge/regles/forgePilesEchanges.js — Piles, échanges et ordre du cimetière

   Lot F351, la suite de js/forge/regles/forgeDeclencheursRares.js :
   - **`ReorderZone`** : mélanger son cimetière (Search for Survivors), ou l'arranger à sa guise (Fossil Find).
     Le second laisse l'ordre tel quel : c'est un arrangement permis, et presque aucune carte ne le lit ;
   - **`ExchangeControlVariant`** (Cultural Exchange) : autant de créatures d'un joueur que de l'autre ;
   - **`MultiplePiles`** (Whims of the Fates) : chacun fait ses piles, le hasard en désigne une ;
   - **`LosePerpetual`** (Pass the Torch, Racketeer Boss) : la capacité accordée pour toujours se retire elle-même ;
   - **`ChangeSpeed`** (Spikeshell Harrier).
   ===================================================================== */

forgeEffet('ReorderZone', ['Zone', 'Random'], function* (P, t, env) {
  if (t.Random !== 'True') return;
  for (const j of joueursForge(P, t, env)) { melangeHasard(P.rng, P.joueurs[j][ZONES_FORGE[t.Zone] || 'cimetiere']); P.ver++; }
}, (t, op) => { op.op = 'rien'; op.hostile = false; }, {prepare: t => (t.Zone || 'Graveyard') === 'Graveyard'});

/* Le lanceur choisit : les moins chères de son côté contre les plus chères d'en face, si l'un des deux joueurs est lui. */
forgeEffet('ExchangeControlVariant', ['Zone', 'Type'], function* (P, t, env) {
  const [a, b] = ciblesForge(P, env, false).map(x => joueurDe(x)).filter(j => j != null);
  if (a == null || b == null || a === b) return;
  const de = j => champDe(P, j).filter(o => forgeValideObjet(P, o, t.Type || 'Creature', env.src, env.ctrl, env)).sort((x, y) => (valeurDef(x.def) - valeurDef(y.def)) * (j === env.ctrl ? 1 : -1)).map(o => o.id);
  const da = de(a), db = de(b), max = Math.min(da.length, db.length);
  if (!max) return;
  const pris = yield* choisitCartes(P, env.ctrl, da, max, msg('qv.choisir'), 'cartes', 0);
  const rendus = pris.length ? yield* choisitCartes(P, env.ctrl, db, pris.length, msg('qv.choisir'), 'cartes', pris.length) : [];
  if (!pris.length || rendus.length !== pris.length || [...pris, ...rendus].some(id => controleInterdit(P, obj(P, id)))) return;
  pris.forEach(id => Object.assign(obj(P, id), {ctrl: b, pret: false}));
  rendus.forEach(id => Object.assign(obj(P, id), {ctrl: a, pret: false}));
  P.ver++;
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: t => !t.Zone || t.Zone === 'Battlefield'});

/* Toutes les piles se font avant qu'aucune ne soit désignée, et ce qui est désigné part en une fois. */
forgeEffet('MultiplePiles', ['Defined', 'Zone', 'ValidCards', 'RandomChosen', 'Piles', 'ChosenPile'], function* (P, t, env) {
  const n = forgeNombre(P, t.Piles || 2, env), choisies = [];
  const qui = joueursForge(P, t, env).sort((x, y) => ((x - env.ctrl + P.nb) % P.nb) - ((y - env.ctrl + P.nb) % P.nb));
  const faites = [];
  for (const j of qui) {
    let reste = objetsZone(P, ZONES_FORGE[t.Zone] || 'champ').filter(o => o.ctrl === j && forgeValideObjet(P, o, t.ValidCards || 'Card', env.src, env.ctrl, env)).map(o => o.id);
    const piles = [];
    for (let k = 1; k < n; k++) {
      /* Des piles égales par défaut : le hasard ne doit pas pouvoir tout prendre. */
      const part = Math.ceil(reste.length / (n - k + 1));
      const r = reste.length ? yield question(P, j, 'cartes', reste, {min: 0, max: reste.length, multi: true, texte: msg('qv.separer'), source: env.src && env.src.id, defaut: reste.slice(0, part).map((_, i) => i)}) : [];
      const pile = (Array.isArray(r) ? r : [r]).map(i => reste[i]).filter(x => x != null);
      piles.push(pile); reste = reste.filter(id => !pile.includes(id));
    }
    faites.push([...piles, reste]);
  }
  faites.forEach(piles => choisies.push(...piles[entierHasard(P.rng, piles.length)]));
  yield* executeOps(P, (env.op.sous || {})[t.ChosenPile], {...env.ctx, memo: choisies});
}, (t, op) => { op.op = 'forge'; op.hostile = true; }, {prepare: (t, op) => t.RandomChosen === 'True' && !!t.ChosenPile && sousEffets(op, [t.ChosenPile])});

/* « Then remove this ability » : l'animation sans fin qui a donné la capacité quitte la carte, où qu'elle soit. */
forgeEffet('LosePerpetual', [], function* (P, t, env) {
  const k = env.src && P.cartes[env.src.cid], porte = a => (a.capacites || []).some(c => c.effet && contientOp(c.effet, env.op));
  if (!k || !k.perpAnime) return;
  const parties = k.perpAnime.filter(porte);
  k.perpAnime = k.perpAnime.filter(a => !porte(a));
  P.objets.forEach(o => { if (o.cid === env.src.cid && o.anime) o.anime = o.anime.filter(a => !parties.includes(a)); });
  P.ver++;
}, (t, op) => { op.op = 'rien'; op.hostile = false; });
/* L'effet contient-il cette opération, dans sa chaîne ou dans une sous-capacité ? */
function contientOp(effet, op) {
  const vus = new Set(), pile = [effet];
  while (pile.length) {
    const x = pile.pop();
    if (x === op) return true;
    if (!x || typeof x !== 'object' || vus.has(x) || x === op.face) continue;
    vus.add(x);
    for (const c in x) if (c !== 'face' && c !== 'jetons') pile.push(x[c]);
  }
  return false;
}

forgeEffet('ChangeSpeed', ['Mode'], function* (P, t, env) {
  for (const j of joueursForge(P, t, env)) {
    const J = P.joueurs[j], n = Math.max(0, Math.min(4, (J.vitesse || 0) + (t.Mode === 'Decrease' ? -1 : 1)));
    if (n === (J.vitesse || 0)) continue;
    J.vitesse = n; P.vitesses = true; P.ver++;
    jn(P, 'jn.vitesse', {jo: J.nom, n});
  }
}, (t, op) => { op.op = 'rien'; op.hostile = true; }, {prepare: t => /^(Decrease|Increase)$/.test(t.Mode || 'Increase')});
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'TargetedController' && q === 'Speed') { const j = joueurDe(forgeDefinis(P, 'TargetedController', env)[0]); return j == null ? 0 : P.joueurs[j].vitesse || 0; }
  /* « Greater than each other player's speed » : la plus grande vitesse des autres. */
  if (tete === 'PlayerCountDefinedNonTargetedController' && q === 'HighestSpeed') {
    const j = joueurDe(forgeDefinis(P, 'TargetedController', env)[0]);
    return Math.max(0, ...vivants(P).filter(J => J.i !== j).map(J => J.vitesse || 0));
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'TargetedController$Speed', 'PlayerCountDefinedNonTargetedController$HighestSpeed', 'GTPlayerCountDefinedNonTargetedController$HighestSpeed');
