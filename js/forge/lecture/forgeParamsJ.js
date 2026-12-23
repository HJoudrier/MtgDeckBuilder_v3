/* =====================================================================
   js/forge/lecture/forgeParamsJ.js — Lot F181 : supertypes retirés, attaque seule
   accordée, « compte comme » depuis le cimetière, le monarque qui contrôle

   Les morceaux de statiques que la construction refusait encore. Retirer
   un supertype (`RemoveType$ Legendary`, `Snow`) et donner le contrôle au
   monarque se jouent dans la couche (js/jeu/jeuCouches.js) ; « can only
   attack alone » accordé par une Aura rejoint la limite des attaquants
   (js/forge/lecture/forgeExprF.js). Restent ici les cartes qui comptent pour une autre
   au cimetière (Diligent Farmhand pour Muscle Burst, Pardic Firecat pour
   Flame Burst) : la statique ne fait rien d'elle-même, c'est le sort
   compté qui la lit (`hasKeywordCARDNAME count as …`).
   ===================================================================== */

const COMPTE_COMME = /^CARDNAME count as [^.]+\.$/;

horsChampTenable = (g => function (t) {
  if (t.AddHiddenKeyword && COMPTE_COMME.test(t.AddHiddenKeyword) && t.Affected === 'Card.Self' && t.AffectedZone === 'Graveyard') return true;
  return g(t);
})(horsChampTenable);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = /^hasKeyword(CARDNAME count as [^.]+\.?)$/.exec(p);
  if (m) {
    const k = m[1].replace(/\.?$/, '.');
    return (o.def.statiques || []).some(s => s.t && s.t.AddHiddenKeyword === k);
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* `ValidSelf Card$CreatureType` : la source seule, comptée ou agrégée
   (Diligent Zookeeper, +1/+1 par type de créature de chacune).
   `LastStateBattlefield` : le champ tel qu'il est ; lu à l'arrivée d'une
   créature (Aeve, Boss's Chauffeur), il ne diffère du dernier état connu
   que si une autre part en même temps, approximation assumée. */
exprEtendue = (g => function (P, tete, q, env) {
  let k;
  if (tete === 'Count' && (k = /^ValidSelf ([^$]+?)(?:\$(CreatureType|CardPower|CardToughness|CardManaCost|CardTypes))?$/.exec(q))) {
    const o = env.src;
    return agregeForge(P, o && forgeValideObjet(P, o, k[1], env.src, env.ctrl, env) ? [o] : [], k[2]);
  }
  if (tete === 'Count' && (k = /^LastStateBattlefield (.+)$/.exec(q)))
    return objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, k[1], env.src, env.ctrl, env)).length;
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('param', 'Continuous.GainControl', 'Continuous.AddHiddenKeyword');
forgeSait('expr', 'Count$ValidSelf', 'Count$LastStateBattlefield');
