/* =====================================================================
   js/forge/regles/forgeMuetsB.js — Des capacités comprises, et pourtant sans effet

   Lot F358. Le même crible que js/forge/regles/forgeMuets.js, passé cette
   fois sur les permanents : ce qu'ils font en arrivant, et chacune de leurs
   capacités activées. Ce qu'il a trouvé :
   - « target creature with mana value X » : la cible se choisissait avant X,
     donc avec X nul — trente capacités ne visaient que les jetons ;
   - « your devotion to that color », qui valait toujours zéro (Nykthos) ;
   - « target opponent gains control of it », qui ne changeait rien ;
   - des coûts qu'on ne savait pas payer à la résolution : engager la
     source elle-même, rendre une carte exilée de l'adversaire ;
   - une capacité sans cible ni désignation, qui parle d'elle-même.
   ===================================================================== */

/* —— X se choisit avant la cible ———————————————————————————————————————— */

const FILTRE_SUR_X = /(LT|LE|EQ|GE|GT)X\b/;
emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  if (!r || !t.AB || t.Announce != null || !FILTRE_SUR_X.test(t.ValidTgts || '') || !/Count\$xPaid/.test((face.svars || {}).X || '')) return r;
  return {...r, xFiltre: true, xDabord: true};
})(emplacementForge);

const viseSurX = effet => !!effet && (effet.cibles || []).some(sl => sl.xDabord);

/* Les X que le coût permet, et pour lesquels il reste de quoi viser. */
function xPossibles(P, j, o, k, couleurs) {
  let max = 30;
  if (k.genre === 'loyaute') max = k.delta === 'X' ? o.marq.loyaute || 0 : 0;
  else {
    if (k.cout.mana.x) max = maxX(P, j, k.cout.mana, {capacite: o, cap: k});
    if (aCoutX(k.cout)) max = Math.min(max, maxXAutre(P, j, o, k.cout));
  }
  const avant = o.xAnnonce, r = [];
  try { for (let x = 0; x <= max; x++) { o.xAnnonce = x; if (effetCiblable(P, j, o, k.effet, couleurs)) r.push(x); } }
  finally { if (avant == null) delete o.xAnnonce; else o.xAnnonce = avant; }
  return r;
}

effetCiblable = (g => function (P, j, src, effet, couleurs) {
  if (!src || src.xAnnonce != null || !viseSurX(effet)) return g(P, j, src, effet, couleurs);
  const k = capacitesDe(P, src).find(x => x.effet === effet);
  return k ? xPossibles(P, j, src, k, couleurs).length > 0 : g(P, j, src, effet, couleurs);
})(effetCiblable);

activeCapacite = (g => function* (P, j, a) {
  const o = a && obj(P, a.id), k0 = o && capacitesDe(P, o)[a.i];
  if (!k0 || !viseSurX(k0.effet)) return yield* g(P, j, a);
  const opts = xPossibles(P, j, o, capaciteReduite(P, j, o, k0), o.def.couleurs), avant = P.xImpose;
  if (!opts.length) return false;
  const x = opts[(yield question(P, j, 'x', opts, {defaut: opts.length - 1, source: o.id}))];
  P.xImpose = o.xAnnonce = x == null ? opts[opts.length - 1] : x;
  try { return yield* g(P, j, a); } finally { P.xImpose = avant; delete o.xAnnonce; }
})(activeCapacite);

/* —— Ce qui se compte ——————————————————————————————————————————————————— */

compteDuTour = (g => function (P, q, env) {
  /* « Your devotion to that color » : la couleur vient d'être choisie (Nykthos, Nyx Lotus). */
  if (q === 'Devotion.Chosen') { const c = choixDe(P, env.src).couleur; return c ? devotion(P, env.ctrl, [c]) : 0; }
  return g(P, q, env);
})(compteDuTour);

exprEtendue = (g => function (P, tete, q, env) {
  let m;
  /* Tous les marqueurs d'un groupe, de quelque genre qu'ils soient (Ferrafor, Young Yew). */
  if (tete === 'Count' && (m = /^Valid ([^$]+)\$CardCounters\.ALL$/.exec(q)))
    return objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, m[1], env.src, env.ctrl, env)).reduce((s, o) => s + Object.values(o.marq || {}).reduce((a, b) => a + (+b || 0), 0), 0);
  /* « For each creature sacrificed this way » : ce que le coût a pris, la source comprise (Emrakul's Evangel). */
  if (tete === 'Sacrificed' && (m = /^Valid (.+)$/.exec(q)))
    return sacrifiesDe(env).filter(l => forgeValideObjet(P, l, m[1], env.src, env.ctrl, env, true)).length;
  return g(P, tete, q, env);
})(exprEtendue);

/* « Choose a color. Add an amount of mana of that color… » : la couleur choisie n'était lue que par une capacité de mana d'un seul tenant.
   Et une quantité nulle ne verse rien, là où le compte partait d'un. */
FORGE_API.Mana.gen = (g => function* (P, t, env) {
  if (t.Amount && forgeNombre(P, t.Amount, env) <= 0) return;
  const c = t.Produced === 'Chosen' ? choixDe(P, env.src).couleur : null;
  if (t.Produced === 'Chosen' && !c) return;
  const tt = c ? {...t, Produced: c} : t;
  /* « That player adds {G}{G} » (Magus of the Vineyard) : le mana va à qui est désigné, non au contrôleur de la source. */
  if (!t.Defined || t.Defined === 'You') return yield* g(P, tt, env);
  for (const j of new Set(forgeDefinis(P, t.Defined, env).map(joueurDe)))
    if (j != null && !P.joueurs[j].elimine) yield* g(P, {...tt, Defined: undefined}, {...env, ctrl: j});
})(FORGE_API.Mana.gen);

/* —— « Target opponent gains control of it » —————————————————————————————— */

/* Le joueur visé est celui qui reçoit ; sans lui, on se donnait la carte à soi-même (Sleeper Agent, Bronze Bombshell…). */
FORGE_API.GainControl.gen = (g => function* (P, t, env) {
  const recoit = t.Defined && !t.NewController && env.op.slot != null && ciblesForge(P, env, false).some(x => x.j != null);
  yield* g(P, recoit ? {...t, NewController: 'Targeted'} : t, env);
})(FORGE_API.GainControl.gen);

/* —— Une capacité qui parle d'elle-même —————————————————————————————————— */

/* « Loses defender until end of turn » (Torpid Moloch), « deals 1 damage to itself » (Stuffy Doll) : sans cible à elle ni désignation, une
   capacité de Forge porte sur sa source — même au bout d'une chaîne qui, elle, a visé. */
objetsForge = (g => function (P, t, env, defaut) { return g(P, t, env, defaut === 'Targeted' ? 'Self' : defaut); })(objetsForge);
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  const soi = !t.Defined && env.op.slot == null && !t.CardChoices && !t.PlayerChoices;
  yield* g(P, soi ? {...t, Defined: 'Self'} : t, env);
})(FORGE_API.DealDamage.gen);
