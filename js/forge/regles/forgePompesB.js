/* =====================================================================
   js/forge/regles/forgePompesB.js — Les mots-clés qu'une pompe pose pour le tour, II

   Lot F110, trois mots que `KW$` accorde et que le moteur ne lisait pas :
   - **Wither** (Barbed Bloodletter) : les dégâts de la créature se marquent
     en −1/−1. Le drapeau `fletri` du bonus est lu à côté de celui que la
     définition porte (js/jeu/jeuOpsA.js `infligeUnePart()`) ;
   - **« Prevent all combat damage that would be dealt to CARDNAME »**
     (Fleeting Flight) : la prévention du combat seulement, que les autres
     dégâts ignorent (`degatsApresPrevention()`, js/forge/motsCles/forgeMotsClesG.js) ;
   - **Harmonize** accordé à une carte du cimetière (Songcrafter Mage) : son
     coût est le coût de mana de la carte, sans la réduction par engagement
     d'une créature — la même voie que le flashback accordé pour le tour,
     qui exile ensuite le sort.
   ===================================================================== */

CACHES_DU_TOUR.wither = {fletri: true};
CACHES_DU_TOUR['prevent all combat damage that would be dealt to cardname.'] = {prevCombatVers: true};

/* Un bonus qui rend les dégâts de la source flétrissants. */
infligeUnePart = (g => function (P, src, cible, n, combat) {
  if (cible && cible.j == null && src && !src.lki && (src.mods || []).some(m => m.fletri) && !(src.def.params && src.def.params.fletri)) {
    const d0 = src.def;
    src.def = {...d0, params: {...(d0.params || {}), fletri: true}};
    try { return g(P, src, cible, n, combat); } finally { src.def = d0; }
  }
  return g(P, src, cible, n, combat);
})(infligeUnePart);

degatsApresPrevention = (g => function (P, src, cible, n, combat) {
  if (combat && cible && cible.j == null && cible.mods && cible.mods.some(m => m.prevCombatVers)) return 0;
  return g(P, src, cible, n, combat);
})(degatsApresPrevention);

/* Harmonize accordé : la carte se lance du cimetière ce tour, à son coût. */
FORGE_API.Pump.prepare = (p => function (t, op) {
  if (t.PumpZone === 'Graveyard' && t.KW === 'Harmonize' && !t.NumAtt && !t.NumDef) return true;
  return p.call(this, t, op);
})(FORGE_API.Pump.prepare);

forgeSait('kwval', 'wither', 'prevent all combat damage that would be dealt to cardname.', 'harmonize');
