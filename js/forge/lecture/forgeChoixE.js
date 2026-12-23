/* =====================================================================
   js/forge/lecture/forgeChoixE.js — « Choose a card type »

   Lot F144. `ChooseType | Type$ Card` sans liste : n'importe quel type de
   carte. Le moteur savait déjà proposer la liste des types de carte quand
   un type était exclu (`InvalidTypes$`, js/forge/lecture/forgeChoixD.js) ; une liste
   d'exclusions vide est la même question, et c'est elle qu'on lui passe.
   ===================================================================== */

const choixTypeCarteLibre = t => t.Type === 'Card' && !t.ValidTypes && !t.InvalidTypes;
const avecTousLesTypes = t => (choixTypeCarteLibre(t) ? {...t, InvalidTypes: 'none'} : t);

FORGE_API.ChooseType.gen = (g => function* (P, t, env) { return yield* g(P, avecTousLesTypes(t), env); })(FORGE_API.ChooseType.gen);
FORGE_API.ChooseType.prepare = (p => function (t, op) { return !p || p.call(this, avecTousLesTypes(t), op); })(FORGE_API.ChooseType.prepare);
