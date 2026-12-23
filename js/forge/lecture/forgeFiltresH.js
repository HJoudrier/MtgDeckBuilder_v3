/* =====================================================================
   js/forge/lecture/forgeFiltresH.js — Des propriétés de filtre de plus

   Lot F131.
   - `CrewedThisTurn` : la créature a, ce tour, payé l'équipage du véhicule
     qui pose le filtre (Getaway Car : « target creature that crewed it ») ;
   - `IsSuspected` : suspectée (js/forge/regles/forgeEffetsG.js `AlterAttribute`) ;
   - `dealtDamageToYouThisTurn` : la source a blessé ce joueur ce tour
     (Reciprocate, Otherworldly Escort), au combat ou non — l'historique
     du tour le tient par joueur blessé ;
   - `NoAbilities` : ni capacité, ni statique, ni mot-clé imprimé ou accordé ;
   - `withDisturb` : la carte porte un coût de disturb ;
   - `wasCastFromYourGraveyardByYou` : lancée par ce joueur depuis son cimetière.
   ===================================================================== */

noteHistorique = (g => function (P, e) {
  g(P, e);
  if ((e.t === 'degatsJoueur') && e.source != null) {
    const m = (histoire(P).degatsAuJoueurPar = histoire(P).degatsAuJoueurPar || {});
    (m[e.joueur] = m[e.joueur] || []).push(e.source);
  }
})(noteHistorique);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  switch (p) {
    case 'CrewedThisTurn': {
      const v = src || (env && env.src);
      return !!v && !!v.equipeTour && v.equipeTour.tour === P.tour && v.equipeTour.ids.includes(o.id);
    }
    case 'IsSuspected': return !!o.suspect;
    case 'dealtDamageToYouThisTurn': return !!P && ctrl != null && ((histoire(P).degatsAuJoueurPar || {})[ctrl] || []).includes(o.id);
    case 'NoAbilities': {
      const d = o.def, k = o.zone === 'champ' ? car(P, o) : d;
      return !d.capacites.length && !(d.statiques || []).length && !(d.remplacements || []).length && !(k.mots || 0) && !(o.anime || []).some(a => (a.capacites || []).length || (a.statiques || []).length || a.mots);
    }
    case 'withDisturb': return !!o.def.disturb;
    case 'wasCastFromYourGraveyardByYou': return !!o.lance && o.lance.depuis === 'cimetiere' && o.lance.par === ctrl;
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'CrewedThisTurn', 'IsSuspected', 'dealtDamageToYouThisTurn', 'NoAbilities', 'withDisturb', 'wasCastFromYourGraveyardByYou');
