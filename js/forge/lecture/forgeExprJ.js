/* =====================================================================
   js/forge/lecture/forgeExprJ.js — Chroma, le dessus de la bibliothèque, les scrys, et
   des conditions de déclencheur sur le mana

   Lot F137.
   - `Count$Chroma.Red` : les symboles de cette couleur dans les coûts de
     mana des permanents qu'on contrôle (un symbole hybride compte) ;
   - `Count$TopOfLibraryCMC` : la valeur de mana de la carte du dessus ;
   - `Remembered$GreatestCardManaCost` : la plus grande valeur de mana des
     cartes retenues ;
   - `PlayerCountOpponents$LowestCardsInHand` : la main la plus petite
     d'un adversaire ;
   - `Count$YouScryThisTurn` : combien de fois on a regardé le dessus ;
   - `hasKeywordLandwalk:Island` : le mot-clé, imprimé ou accordé ;
   - `Metalcraft$ True` : trois artefacts ou plus ; `ManaSpent$ R` : du mana
     de cette couleur a payé le sort qui entre.
   ===================================================================== */

forgeSait('expr', 'Count$Chroma', 'Count$TopOfLibraryCMC', 'Remembered$GreatestCardManaCost', 'PlayerCountOpponents$LowestCardsInHand', 'Count$YouScryThisTurn');
forgeSait('filtre', 'hasKeywordLandwalk:Island', 'hasKeywordLandwalk:Plains', 'hasKeywordLandwalk:Swamp', 'hasKeywordLandwalk:Mountain', 'hasKeywordLandwalk:Forest');
forgeSait('param', 'ChangesZone.Metalcraft', 'ChangesZone.ManaSpent');

const LETTRE_COULEUR = {White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G'};

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'scry') plusUn(histoire(P).scrys = histoire(P).scrys || {}, e.joueur, 1);
})(noteHistorique);

exprEtendue = (g => function (P, tete, q, env) {
  let m;
  if (tete === 'Count' && (m = /^Chroma\.(\w+)$/.exec(q)) && LETTRE_COULEUR[m[1]]) {
    const l = LETTRE_COULEUR[m[1]];
    return champDe(P, env.ctrl).reduce((s, o) => s + ((o.def.cout && o.def.cout.sym) || []).filter(x => x.includes(l)).length, 0);
  }
  if (tete === 'Count' && q === 'TopOfLibraryCMC') {
    const B = P.joueurs[env.ctrl].bibliotheque;
    return B.length ? mvDe(obj(P, B[B.length - 1])) : 0;
  }
  if (tete === 'Count' && q === 'YouScryThisTurn') return (histoire(P).scrys || {})[env.ctrl] || 0;
  if (tete === 'Remembered' && q === 'GreatestCardManaCost') {
    return Math.max(0, ...(env.ctx.memo || []).map(id => passeOuPresent(P, id)).filter(o => o && o.j == null).map(o => mvDe(o)));
  }
  if (tete === 'PlayerCountOpponents' && q === 'LowestCardsInHand') {
    const adv = adversaires(P, env.ctrl);
    return adv.length ? Math.min(...adv.map(i => P.joueurs[i].main.length)) : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = /^hasKeywordLandwalk:(\w+)$/.exec(p);
  if (m) return [...(o.def.params.passage || []), ...(o.mods || []).flatMap(x => x.passage || [])].includes(m[1]);
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

FORGE_MODES.ChangesZone = (juge => function (P, t, e, s, env) {
  if (!juge(P, t, e, s, env)) return false;
  if (t.Metalcraft === 'True' && champDe(P, s.ctrl).filter(o => estType(o, 'artifact')).length < 3) return false;
  if (t.ManaSpent) {
    const o = obj(P, e.id), depense = (o && manaDepenseDe(o)) || {};
    if (!String(t.ManaSpent).split(',').some(c => depense[c.trim()])) return false;
  }
  return true;
})(FORGE_MODES.ChangesZone);
