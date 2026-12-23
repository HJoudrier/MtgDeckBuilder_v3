/* =====================================================================
   js/forge/lecture/forgeParamsD.js — Quelques paramètres de plus

   Lot F132.
   - `Pump | CanBlockAmount$ 1` : la créature peut bloquer un attaquant de
     plus ce tour (Act of Heroism) — le bonus du tour porte `blocsPlus`,
     que le compte des blocs de plus (js/forge/regles/forgeBlocMultiple.js) additionne
     à celui des statiques ;
   - `ChangesZone | ManaNotSpent$ W` : le déclencheur ne part que si aucun
     mana de cette couleur n'a payé le sort (Court Hussar : « sacrifice it
     unless {W} was spent ») ;
   - `RaiseCost | AffectedZone$ Battlefield` : l'impôt sur les capacités de
     permanents ne porte que sur le champ, ce que fait déjà le moteur.
   ===================================================================== */

forgeSait('param', 'Pump.CanBlockAmount', 'ChangesZone.ManaNotSpent', 'RaiseCost.AffectedZone');

pompeForge = (g => function (P, objets, t, env) {
  g(P, objets, t, env);
  if (!t.CanBlockAmount) return;
  const n = forgeNombre(P, t.CanBlockAmount, env), fd = finForge(t, env) || finForge({Duration: 'EndOfTurn'}, env);
  objets.filter(o => o.zone === 'champ' && !o.lki).forEach(o => { o.mods.push({f: 0, e: 0, mots: 0, blocsPlus: n, ...fd}); P.ver++; });
})(pompeForge);

blocsSupDe = (g => function (P, b) {
  return g(P, b) + (b.mods || []).reduce((s, m) => s + (m.blocsPlus || 0), 0);
})(blocsSupDe);

FORGE_MODES.ChangesZone = (juge => function (P, t, e, s, env) {
  if (!juge(P, t, e, s, env)) return false;
  if (!t.ManaNotSpent) return true;
  const o = obj(P, e.id), depense = (o && manaDepenseDe(o)) || {};
  return String(t.ManaNotSpent).split(',').every(c => !depense[c.trim()]);
})(FORGE_MODES.ChangesZone);
