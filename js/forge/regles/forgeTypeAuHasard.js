/* =====================================================================
   js/forge/regles/forgeTypeAuHasard.js — « choose a random creature type from those in target opponent's deck »

   Lot F172. Aswan Jaguar, Camato Scout, Lydari Druid : le type se tire au
   hasard parmi les sous-types de créature des cartes que l'adversaire visé
   possède. Le deck d'un joueur, pour le moteur, est l'ensemble des cartes qui
   lui appartiennent (`P.cartes`). Le tirage passe par le hasard de la partie.
   ===================================================================== */

forgeSait('param', 'ChooseType.AtRandom');

const typeDuDeck = t => t.Type === 'CreatureInTargetedDeck' && t.AtRandom === 'True';

FORGE_API.ChooseType.prepare = (p => (t, op) => typeDuDeck(t) || p(t, op))(FORGE_API.ChooseType.prepare);
FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  if (!typeDuDeck(t)) return yield* g(P, t, env);
  const opp = (env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Targeted', env)).map(x => joueurDe(x)).find(x => x != null);
  if (opp == null) return;
  const types = [...new Set(P.cartes.filter(k => k.prop === opp && (k.def.types || []).includes('creature')).flatMap(k => k.def.sousTypes || []))].sort();
  if (!types.length) return;
  choixDe(P, env.src).type = types[entierHasard(P.rng, types.length)];
  P.ver++;
})(FORGE_API.ChooseType.gen);
