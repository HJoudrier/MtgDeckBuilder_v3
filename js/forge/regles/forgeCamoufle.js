/* =====================================================================
   js/forge/regles/forgeCamoufle.js — Cloak

   Lot F177. `Cloak | Defined$ TopOfLibrary` (Ransom Note, Cryptic Coat) et
   `Cloak | Defined$ Remembered` (Sleuth Instructor, qui camoufle la carte
   qu'il vient de chercher) : comme Manifest (js/forge/regles/forgeEffetsG.js), la carte
   entre face cachée en 2/2, mais elle porte en plus la garde {2} (règle
   701.58). Le dessus de la bibliothèque est la source par défaut ; la carte
   qu'une désignation donne peut venir de la main ou de la bibliothèque.
   ===================================================================== */

forgeEffet('Cloak', ['Defined', 'RememberCloaked'], function* (P, t, env) {
  const j = env.ctrl, B = P.joueurs[j].bibliotheque;
  const ids = !t.Defined || t.Defined === 'TopOfLibrary' ? (B.length ? [B[B.length - 1]] : [])
    : forgeDefinis(P, t.Defined, env).filter(x => x && x.j == null && /^(bibliotheque|main|exil)$/.test(x.zone)).map(x => x.id);
  for (const id of ids) {
    const n = yield* metEnJeu(P, id, j, {faceCachee: true});
    const o = n != null ? obj(P, n) : null;
    if (!o) continue;
    noteManifeste(P, n);
    o.def = {...o.def, mots: o.def.mots | MOT.GARDE, params: {...o.def.params, garde: 2}};
    if (t.RememberCloaked === 'True') retiensForge(env.ctx, n);
  }
}, (t, op) => { op.op = 'jetons'; op.n = 1; op.hostile = false; op._def = {types: ['creature'], force: 2, endurance: 2, mots: 0, capacites: [], statiques: [], mv: 0}; },
{prepare: t => !t.Choices && (!t.Defined || /^(TopOfLibrary|Remembered)$/.test(t.Defined))});
