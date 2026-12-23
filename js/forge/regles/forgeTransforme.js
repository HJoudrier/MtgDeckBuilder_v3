/* =====================================================================
   js/forge/regles/forgeTransforme.js — Le permanent qui montre sa face arrière
   ===================================================================== */

/* Le filtre `Transformed` : un permanent dont c'est la face arrière qui est
   visible (Mutagen Connoisseur, Corruption of Towashi, Invasion of Pyrulea).
   La comparaison se fait à la carte d'origine, car `transforme()` échange
   la définition de l'objet sans toucher à la carte. Une carte qui n'a pas
   deux faces n'est jamais transformée. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'Transformed') {
    const k = P && P.cartes[o.cid];
    return !!k && !!k.def.dos && o.zone === 'champ' && o.def === k.def.dos;
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'Transformed');
forgeSait('param', 'Transformed.ResolvedLimit');
