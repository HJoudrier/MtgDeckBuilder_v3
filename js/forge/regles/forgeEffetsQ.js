/* =====================================================================
   js/forge/regles/forgeEffetsQ.js — Des paramètres d'effet de plus

   Lot F120.
   - **`PumpAll | SharedKeywordsZone$ Battlefield | SharedRestrictions$ …`**
     (Odric, Lunarch Marshal) : chaque mot-clé de la liste ne se donne à
     toutes les créatures visées que si l'une des créatures que la
     restriction désigne le porte déjà, dans la zone nommée ;
   - **`Mana | CombatMana$ True`** (Avatar Roku, Firebender) : le mana rouge
     produit ne se perd pas aux changements d'étape du combat — le même
     compte que celui du Firebending (`J.feu`, js/jeu/jeuMana.js `videReserves()`) ;
   - **`RollDice | ETB$ True`** (Neverwinter Hydra) : lancer des dés en entrant,
     un effet d'entrée comme les autres (js/forge/regles/forgeEntrees.js).
   ===================================================================== */

forgeSait('param', 'PumpAll.SharedKeywordsZone', 'PumpAll.SharedRestrictions', 'Mana.CombatMana');

FORGE_API.PumpAll.gen = (g => function* (P, t, env) {
  if (!t.SharedKeywordsZone) return yield* g(P, t, env);
  const zone = ZONES_FORGE[t.SharedKeywordsZone] || 'champ';
  const porteurs = objetsZone(P, zone).filter(o => forgeValideObjet(P, o, t.SharedRestrictions || 'Creature', env.src, env.ctrl, env));
  const partages = String(t.KW || '').split('&').map(k => k.trim()).filter(k => {
    const m = motsForge(k);
    return m && porteurs.some(o => aMot(P, o, m));
  });
  if (!partages.length) return;
  yield* g(P, {...t, SharedKeywordsZone: undefined, KW: partages.join(' & ')}, env);
})(FORGE_API.PumpAll.gen);

FORGE_API.Mana.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.CombatMana !== 'True' || !/^R$/.test(t.Produced || '') || !P.combat) return;
  const J = P.joueurs[env.ctrl];
  J.feu = (J.feu || 0) + forgeNombre(P, t.Amount || 1, env);
})(FORGE_API.Mana.gen);

/* —— Lancer des dés en entrant ———————————————————————————————————————— */

/* Neverwinter Hydra : « As it enters, roll X d6. It enters with that many +1/+1 counters » — un effet d'entrée de plus. */
API_ENTREE.add('RollDice');
forgeSait('param', 'RollDice.ETB');
