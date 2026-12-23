/* =====================================================================
   js/forge/lecture/forgeFiltresG.js — Des filtres de plus, pour EDHREC

   Lot F115.
   - **`withDecayed`**, **`withProtection`**, **`withPartner`** (Jadar,
     Akroma, Vision of Ixidor) : la créature porte ce mot-clé ;
   - **`kicked 1` / `kicked 2`** (Wastescape Battlemage) : lequel des deux
     kickers distincts a été payé, lu dans la variante de lancement ;
   - **`blockedBySourceLKI`** (Tinder Wall) : l'attaquant que la source
     bloquait, même si elle est déjà sacrifiée pour payer le coût ;
   - **`hadToAttackThisCombat`** (Firkraag) : l'attaquant y était forcé
     (incitation, « attacks each combat if able ») ;
   - **`leastPowerControlledByTriggeredDefendingPlayer`** (Witch-king) : la
     créature la plus faible du joueur attaqué ;
   - **`Condition Counters.RAD`** (Nightkin Ambusher) : le joueur a des
     marqueurs de radiation ;
   - **`TriggeredCard$AttachedTo`** (Hateful Eidolon) : le nombre
     d'attachements, du filtre donné, posés sur la carte du déclencheur.
   ===================================================================== */

forgeSait('filtre', 'withDecayed', 'withProtection', 'withPartner', 'kicked 1', 'kicked 2', 'blockedBySourceLKI', 'hadToAttackThisCombat',
  'leastPowerControlledByTriggeredDefendingPlayer', 'Condition Counters.RAD');

/* Le bloqueur, même parti du champ : on retient qui il bloquait au moment où il le quitte. */
deplace = (g => function (P, id, vers, opts) {
  const o = P.combat && vers !== 'champ' ? obj(P, id) : null;
  if (o && o.zone === 'champ' && P.combat.bloqueurs.has(id)) (P.combat.lkiBloque = P.combat.lkiBloque || new Map()).set(id, P.combat.bloqueurs.get(id));
  return g(P, id, vers, opts);
})(deplace);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  switch (p) {
    case 'withDecayed': return !!c && !!(o.def.params && o.def.params.decayed || (o.mods || []).some(m => m.decayed));
    case 'withProtection': return !!c && ((c.mots & MOT.PROTECTION) !== 0);
    case 'withPartner': return !!o.def.params && !!(o.def.params.partenaireLibre || o.def.params.partenaire);
    case 'kicked 1': return /^kickD1/.test(o.varianteLance || '');
    case 'kicked 2': return /^kickD(2|12)$/.test(o.varianteLance || '') ;
    case 'blockedBySourceLKI': return !!P && !!P.combat && !!src && (P.combat.bloqueurs.get(src.id) === o.id || (!!P.combat.lkiBloque && P.combat.lkiBloque.get(src.id) === o.id));
    case 'hadToAttackThisCombat': return !!P && !!P.combat && !!P.combat.forces && P.combat.forces.has(o.id);
    case 'leastPowerControlledByTriggeredDefendingPlayer': {
      const dj = forgeDefinis(P, 'TriggeredDefendingPlayer', env)[0];
      if (!dj || o.ctrl !== dj.j || !estCreature(o)) return false;
      return !creaturesDe(P, x => x.ctrl === dj.j && car(P, x).force < c.force).length;
    }
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const m = /^Condition Counters\.(\w+)$/.exec(p);
  if (m) return ((P.joueurs[j].marqueurs || {})[m[1].toLowerCase()] || 0) > 0;
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

exprEtendue = (g => function (P, tete, q, env) {
  let k;
  if (tete === 'TriggeredCard' && (k = /^AttachedTo (.+)$/.exec(q))) {
    const h = env && objetEvt(P, env.ctx);
    return h ? objetsZone(P, 'champ').filter(a => a.att === h.id && forgeValideObjet(P, a, k[1], env.src, env.ctrl, env)).length : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'TriggeredCard$AttachedTo');
