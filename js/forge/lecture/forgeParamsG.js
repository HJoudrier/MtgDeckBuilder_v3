/* =====================================================================
   js/forge/lecture/forgeParamsG.js — Paramètres que le moteur jugeait déjà, filtres de combat

   Lot F138.
   - `Boast`, `ActivationFirstCombat`, `NoResolvingCheck`, `ResolvingCheck`
     sont lus au niveau de la capacité (js/forge/regles/forgeEffetsP.js, la restriction
     de phase, l'absence de revérification à la résolution) : seuls leurs
     emplois sur d'autres effets manquaient au registre ;
   - `Pump | CanBlockAny$ True` : la créature peut bloquer tout attaquant
     qu'elle veut ce tour (un bloc de plus par attaquant, js/forge/lecture/forgeParamsD.js) ;
   - les filtres `attackingAlone` et `blockingAlone` (seul à attaquer, à bloquer),
     `blockedThisCombat` (a bloqué ce combat), `DefendingPlayerCtrl` (contrôlé
     par un joueur que le combat attaque) et `withoutHorsemanship`.
   ===================================================================== */

forgeSait('param', 'ChangeZone.Boast', 'DealDamage.Boast', 'Destroy.ActivationFirstCombat', 'Discard.ActivationFirstCombat', 'Blocks.NoResolvingCheck',
  'Always.ResolvingCheck', 'Pump.CanBlockAny');
forgeSait('filtre', 'blockingAlone', 'DefendingPlayerCtrl', 'attackingAlone', 'blockedThisCombat', 'withoutHorsemanship');

pompeForge = (g => function (P, objets, t, env) {
  g(P, objets, t, env);
  if (t.CanBlockAny !== 'True') return;
  const fd = finForge(t, env) || finForge({Duration: 'EndOfTurn'}, env);
  objets.filter(o => o.zone === 'champ' && !o.lki).forEach(o => { o.mods.push({f: 0, e: 0, mots: 0, blocsPlus: 99, ...fd}); P.ver++; });
})(pompeForge);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  switch (p) {
    case 'attackingAlone': return !!P && !!P.combat && P.combat.attaquants.size === 1 && P.combat.attaquants.has(o.id);
    case 'blockingAlone': return !!P && !!P.combat && P.combat.bloqueurs.size === 1 && P.combat.bloqueurs.has(o.id);
    case 'DefendingPlayerCtrl': return !!P && !!P.combat && [...P.combat.attaquants.values()].some(d => d && (d.j != null ? d.j : (obj(P, d.pw) || {}).ctrl) === o.ctrl);
    case 'blockedThisCombat': return !!P && !!P.combat && (P.combat.bloque.has(o.id) || P.combat.bloqueurs.has(o.id));
    case 'withoutHorsemanship': return !(o.def.params.cavalerie || (o.mods || []).some(m => m.cavalerie));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
