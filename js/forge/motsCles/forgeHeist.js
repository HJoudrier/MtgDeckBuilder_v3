/* =====================================================================
   js/forge/motsCles/forgeHeist.js — Lot F219 : « heist target opponent's library »
   (Alchemy)

   Trois cartes non-terrain tirées au hasard dans la bibliothèque visée ; on
   en choisit une, dont un double est conjuré en exil, à nous, avec « you may
   cast this card as long as it remains exiled, and mana of any type can be
   spent to cast it ». La carte d'origine ne bouge pas. `Num$ 2` : deux
   vols de suite.

   La permission est celle qu'une carte se donne à elle-même
   (js/jeu/jeuPermis.js) : une statique ajoutée à la définition du double, qui
   ne joue qu'en exil.
   ===================================================================== */

const DEFS_VOLEES = new WeakMap();
const TEXTE_PERMIS_VOL = 'Mode$ Continuous | MayPlay$ True | MayPlayIgnoreType$ True | EffectZone$ Exile | AffectedZone$ Exile | Affected$ Card.Self';

/* Le double volé : la carte, et la permission de la lancer depuis l'exil. */
function defVolee(d) {
  if (DEFS_VOLEES.has(d)) return DEFS_VOLEES.get(d);
  const s = statiqueForge(faceVide(), forgeTable(TEXTE_PERMIS_VOL), {});
  const v = s ? {...d, statiques: [...d.statiques, s]} : null;
  DEFS_VOLEES.set(d, v);
  return v;
}

forgeEffet('Heist', ['Num'], function* (P, t, env) {
  const j = env.ctrl;
  if (j == null) return;
  const visés = env.op.slot != null ? ciblesForge(P, env, false).filter(c => c && c.j != null).map(c => c.j) : joueursForge(P, t, env);
  const fois = Math.max(1, forgeNombre(P, t.Num || 1, env));
  for (const a of visés) for (let k = 0; k < fois; k++) {
    const l = P.joueurs[a].bibliotheque.map(id => obj(P, id)).filter(o => o && !estType(o, 'land'));
    const tires = melangeHasard(P.rng, l).slice(0, 3);
    if (!tires.length) break;
    const i = yield* choisitUn(P, j, tires.map(o => o.def.nom), msg('q.heist'), 0, env.ctx.source);
    const m = tires[i] || tires[0], def = defVolee(P.cartes[m.cid].def);
    if (!def) continue;
    const o = conjure(P, j, def), n = deplace(P, o.id, 'exil');
    jn(P, 'jn.heist', {jo: P.joueurs[j].nom, carte: def.nom});
    if (n != null) retiensForge(env.ctx, n);
  }
}, (t, op) => { op.op = 'forge'; op.hostile = true; });
