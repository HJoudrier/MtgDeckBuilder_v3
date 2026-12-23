/* =====================================================================
   js/forge/lecture/forgeParamsH.js — Radiance, « destroy instead of sacrifice », Seek à plusieurs types

   Lot F139.
   - **Radiance** (`DealDamage | Radiance$ True`, `Pump | Radiance$ True`) : l'effet
     touche aussi chaque autre créature qui partage une couleur avec la cible
     (Cleansing Beam, Rally the Righteous) ;
   - `Sacrifice | Destroy$ True` (Imperial Edict) : le joueur choisit ses
     créatures comme pour un sacrifice, mais elles sont détruites — et un
     indestructible y survit ;
   - `Seek | Types$ Card.Land,Card.nonLand` : une carte de chaque type.
   ===================================================================== */

forgeSait('param', 'DealDamage.Radiance', 'Pump.Radiance', 'Sacrifice.Destroy', 'Seek.Types');

const memeCouleur = (P, a, b) => { const ca = car(P, a).couleurs || [], cb = car(P, b).couleurs || []; return ca.some(c => cb.includes(c)); };
const compagnesDeCouleur = (P, c) => c && c.j == null && c.zone === 'champ'
  ? champDe(P, 0).concat(...P.joueurs.slice(1).map((_, i) => champDe(P, i + 1))).filter(o => o.id !== c.id && estCreature(o) && memeCouleur(P, c, o)) : [];

FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.Radiance !== 'True') return yield* g(P, t, env);
  const c = (env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Targeted', env))[0];
  const autres = compagnesDeCouleur(P, c);
  yield* g(P, t, env);
  const n = forgeNombre(P, t.NumDmg || 0, env), src = sourceDegats(P, t, env);
  autres.forEach(o => { if (o.zone === 'champ') infligeAvecExces(P, t, env, src, o, n); });
})(FORGE_API.DealDamage.gen);

pompeForge = (g => function (P, objets, t, env) {
  if (t.Radiance === 'True' && objets.length) objets = [...new Set([...objets, ...compagnesDeCouleur(P, objets[0])])];
  g(P, objets, t, env);
})(pompeForge);

FORGE_API.Sacrifice.gen = (g => function* (P, t, env) {
  if (t.Destroy !== 'True' || /^(Self|CARDNAME|Card\.Self)$/.test(t.SacValid || 'Self')) return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount || 1, env);
  for (const j of joueursForge(P, t, env)) {
    const ids = champDe(P, j).filter(o => forgeValideObjet(P, o, t.SacValid, env.src, env.ctrl, env)).map(o => o.id);
    const choix = yield* choisitCartes(P, j, ids, n, msg('qv.detruire'), 'sacrifice');
    detruitForge(P, choix.map(id => obj(P, id)).filter(Boolean), false);
  }
})(FORGE_API.Sacrifice.gen);

FORGE_API.Seek.prepare = t => !t.DefinedCards;
FORGE_API.Seek.gen = (g => function* (P, t, env) {
  if (!t.Types) return yield* g(P, t, env);
  for (const ty of String(t.Types).split(',').map(x => x.trim()).filter(Boolean)) yield* g(P, {...t, Types: null, Type: ty}, env);
})(FORGE_API.Seek.gen);
