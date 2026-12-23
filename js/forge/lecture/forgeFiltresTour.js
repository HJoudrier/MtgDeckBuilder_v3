/* =====================================================================
   js/forge/lecture/forgeFiltresTour.js — des filtres qui se lisent sur le tour ou la pile

   Lot F176. Cinq propriétés de filtre Forge :
   - `TopGraveyard` : la carte du dessus d'un cimetière (Bosium Strip, Soldevi
     Digger) ;
   - `ThisTurnCast` : une carte lancée ce tour (Cycle of Life, Planetarium) ;
   - `dealtDamageToOppThisTurn` : une source qui a blessé un adversaire ce tour
     (Dunerider Outlaw, Whirling Dervish) ;
   - `wasCastFromGraveyardByYou` : lancée depuis son cimetière par le contrôleur de la source
     (Breathless Knight) ;
   - `CardOwner` pour un joueur : le propriétaire de la source (Crown of Doom
     choisit « un joueur autre que le propriétaire »).

   Qui a blessé un adversaire se range sur l'objet à l'évènement : le contrôleur
   de la source peut changer avant la fin du tour, mais la blessure a eu lieu.
   ===================================================================== */

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'degatsJoueur' || e.source == null) return;
  const s = obj(P, e.source);
  if (s && s.ctrl != null && s.ctrl !== e.joueur && (e.n || 0) > 0) s.blesseOppTour = P.tour;
})(noteHistorique);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'TopGraveyard') { const J = P && o.zone === 'cimetiere' ? P.joueurs[o.prop] : null; return !!J && J.cimetiere[J.cimetiere.length - 1] === o.id; }
  if (p === 'ThisTurnCast') return !!P && !!o.lance && o.lance.tour === P.tour;
  if (p === 'dealtDamageToOppThisTurn') return !!P && o.blesseOppTour === P.tour;
  if (p === 'wasCastFromGraveyardByYou') return !!o.lance && o.lance.par === ctrl && o.lance.depuis === 'cimetiere';
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const m = /^(!?)CardOwner$/.exec(p);
  if (!m) return g(P, j, p, ctrl, env);
  const s = env && env.src, proprio = s && s.prop != null ? s.prop : ctrl;
  return m[1] ? j !== proprio : j === proprio;
})(proprieteJoueurEtendue);

forgeSait('filtre', 'TopGraveyard', 'ThisTurnCast', 'dealtDamageToOppThisTurn', 'CardOwner', 'wasCastFromGraveyardByYou');
