/* =====================================================================
   js/forge/regles/forgeControleEngage.js — « …for as long as ~ remains tapped »

   Lot F146. `GainControl | LoseControl$ Untap,LeavesPlay,LoseControl`
   (Willow Satyr, Old Man of the Sea, Seasinger, Vedalken Shackles…) : le
   contrôle pris s'arrête quand la source se dégage, en plus de son
   départ. Le moteur suivait déjà l'hôte qui quitte le jeu
   (js/forge/regles/forgeDurees.js) ; on y ajoute le dégagement, que `degageObjet()`
   juge. Les cartes qui y ajoutent un coût (Vedalken Shackles : « if ~
   is tapped… ») ne sont pas reprises.
   ===================================================================== */

const PARTS_CONTROLE = ['Untap', 'LeavesPlay', 'LoseControl'];
const controleJusquaDegage = t => !!t.LoseControl && /(^|,)Untap(,|$)/.test(t.LoseControl) && t.LoseControl.split(',').every(x => PARTS_CONTROLE.includes(x.trim()));
const sansDegage = t => (controleJusquaDegage(t) ? {...t, LoseControl: t.LoseControl.split(',').filter(x => x.trim() !== 'Untap').join(',') || 'LeavesPlay'} : t);

FORGE_API.GainControl.prepare = (p => function (t, op) { return !p || p.call(this, sansDegage(t), op); })(FORGE_API.GainControl.prepare);
FORGE_API.GainControl.gen = (g => function* (P, t, env) {
  if (!controleJusquaDegage(t) || !env.src) return yield* g(P, t, env);
  yield* g(P, sansDegage(t), env);
  for (const id of P.champ) { const o = obj(P, id); if (o.ctrlHote && o.ctrlHote.hote === env.src.id) o.ctrlHote.siDegage = true; }
})(FORGE_API.GainControl.gen);

/* La source se dégage : ce qu'elle tenait par son engagement revient. */
degageObjet = (g => function (P, o) {
  const r = g(P, o);
  if (P.hotesSuivis) for (const id of P.champ) {
    const x = obj(P, id);
    if (x.ctrlHote && x.ctrlHote.siDegage && x.ctrlHote.hote === o.id && !o.engage) { x.ctrl = x.ctrlHote.rendu; x.ctrlHote = null; x.pret = false; P.ver++; }
  }
  return r;
})(degageObjet);
