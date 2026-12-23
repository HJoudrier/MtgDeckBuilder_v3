/* =====================================================================
   js/forge/regles/forgeXMin.js — « X can't be 0 »

   Lot F120. `XMin$ 1` (Katara, Water Tribe's Hope : « base power and
   toughness X/X … X can't be 0 ») interdit d'activer la capacité en payant
   moins que ce minimum. Le moteur prend pour X le plus grand qu'on puisse
   payer : il suffit donc que ce maximum atteigne le minimum, sans quoi
   l'activation n'est pas proposée.
   ===================================================================== */

forgeSait('param', 'AnimateAll.XMin');

const xMinDe = k => {
  const ops = (k && k.effet && k.effet.ops) || [];
  const v = ops.map(op => op && op.t && op.t.XMin).find(x => x != null);
  return v != null ? +v : 0;
};

activationInterdite = (g => function (P, j, o, k) {
  if (g(P, j, o, k)) return true;
  const mini = xMinDe(k);
  if (!mini || k.genre !== 'activee' || !k.cout || !k.cout.mana || !k.cout.mana.x) return false;
  return maxX(P, j, capaciteReduite(P, j, o, k).cout.mana, {capacite: o, cap: k}) < mini;
})(activationInterdite);
