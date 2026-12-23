/* =====================================================================
   js/forge/motsCles/forgeAssimilation.js — Lot F222 : assimiler (Star Trek)

   « Put it onto the battlefield under your control with a +1/+1 counter.
   It's a Borg artifact creature and loses all other creature types » ; un
   permanent déjà en jeu change de contrôleur et reçoit le marqueur. Le type
   est une animation sans fin, qui tient tant que l'objet reste sur le champ.
   ===================================================================== */

const TYPE_ASSIMILE = {Types: 'Artifact,Creature,Borg', RemoveCreatureTypes: 'True', Duration: 'Permanent'};

forgeEffet('Assimilate', [], function* (P, t, env) {
  const j = env.ctrl;
  if (j == null) return;
  for (const o of objetsForge(P, t, env, 'Targeted')) {
    if (!o || o.lki || o.j != null || !o.def.types.includes('creature')) continue;
    let x = null;
    if (o.zone === 'champ') {
      o.ctrl = j; o.pret = false; P.ver++;
      poseMarqueurs(P, o, '+1/+1', 1, env.src);
      x = o;
    } else {
      const n = yield* deplaceForge(P, o, 'champ', env, {ctrl: j, marqueurs: {'+1/+1': 1}});
      x = n != null ? obj(P, n) : null;
    }
    if (x && x.zone === 'champ') animeForge(P, [x], TYPE_ASSIMILE, env);
  }
}, (t, op) => {
  /* Ce qu'on prend sur le champ adverse se juge comme un vol de contrôle ; ce qu'on tire d'un cimetière, comme un effet. */
  if (op.slot != null && !/Graveyard/.test(t.TgtZone || '')) { op.op = 'exile'; op.a = {cible: op.slot}; op.hostile = true; } else op.op = 'forge';
});
