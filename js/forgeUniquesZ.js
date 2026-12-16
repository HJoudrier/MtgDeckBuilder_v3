/* =====================================================================
   js/forgeUniquesZ.js — D'autres tournures rares, suite de js/forgeUniquesY.js

   Lot F293 : la couleur du dernier sort lancé (Mana Maze) ; le plus gros
   dégât d'une source ce tour (Impact Resonance) ; deux cartes défaussées
   qui partagent un type (Rowdy Crew) ; votre domaine (Path to the
   Festival) ; le coût « unless » payé dans une couleur (Cyclone).
   ===================================================================== */

/* —— Le dernier sort lancé ce tour ———————————————————————————————————————— */

/* Mana Maze : « spells that share a color with the spell most recently cast
   this turn ». Le sort est lu tel qu'il est s'il reste sur la pile ou au
   champ, sinon par sa définition. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'SharesColorWith LastCastThisTurn') return g(P, o, p, c, src, ctrl, env);
  const l = P ? histoire(P).lances || [] : [], d = l[l.length - 1];
  if (!d) return false;
  const x = d.id != null ? obj(P, d.id) : null;
  const siennes = x && !x.lki ? car(P, x).couleurs : d.def.couleurs || [];
  const miennes = (c && c.couleurs) || car(P, o).couleurs || [];
  return siennes.some(k => miennes.includes(k));
})(proprieteDesignee);
forgeSait('filtre', 'SharesColorWith LastCastThisTurn');

/* `sortInterdit()` juge le filtre sans la partie ; celui-ci ne se lit
   qu'avec elle, comme celui de Cornered Market (js/forgeUniquesV.js). */
sortInterdit = (g => function (P, j, o, depuis, d) {
  return g(P, j, o, depuis, d) || !!statiqueQui(P, 'CantBeCast', (t, src, env) => /SharesColorWith LastCastThisTurn/.test(t.ValidCard || '') &&
    joueurStatique(P, j, t.Caster, src, env) && zoneOuRien(t.Origin, depuis) && forgeValideDef(d, t.ValidCard, src.ctrl, j, o.id, P, src, depuis));
})(sortInterdit);

/* —— Le plus gros dégât du tour ———————————————————————————————————————————— */

/* Impact Resonance : « the greatest amount of damage dealt by a source to a
   permanent or player this turn ». Chaque évènement de dégâts est le fait
   d'une source envers un destinataire : le plus gros d'entre eux. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if ((e.t === 'degatsObjet' || e.t === 'degatsJoueur') && e.n > 0) histoire(P).degatMax = Math.max(histoire(P).degatMax || 0, e.n);
})(noteHistorique);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'SingleMaxDamageThisTurn') return histoire(P).degatMax || 0;
  /* Path to the Festival : « if there are three or more basic land types among lands you control ». */
  if (tete === 'PlayerCountPropertyYou' && q === 'DomainPlayer') return domaineDe(P, env.ctrl);
  /* Rowdy Crew : « if two cards that share a card type are discarded this
     way » — le nombre de cartes retenues quand toutes ont un type en
     commun, zéro sinon. */
  if (tete === 'Remembered' && q === 'SharesCardTypes') {
    const l = forgeDefinis(P, 'Remembered', env).filter(o => o && o.j == null);
    if (l.length < 2) return 0;
    const types = o => (o.lki ? o.types : car(P, o).types) || o.def.types;
    return types(l[0]).some(t => l.every(o => types(o).includes(t))) ? l.length : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$SingleMaxDamageThisTurn', 'PlayerCountPropertyYou$DomainPlayer', 'Remembered$SharesCardTypes');

/* —— Le coût « unless » d'une couleur ————————————————————————————————————— */

/* Cyclone : « sacrifice ~ unless you pay {G} for each wind counter on it »
   (`UnlessCost$ Y | UnlessColor$ G`) : le nombre devient autant de symboles
   de la couleur, au lieu de mana générique. */
paieUnlessForge = (g => function* (P, t, env) {
  if (!t.UnlessColor || !/^[WUBRG]$/.test(t.UnlessColor) || !/^\w+$/.test(t.UnlessCost || '') || /^\d+$/.test(t.UnlessCost)) return yield* g(P, t, env);
  const n = Math.max(0, forgeNombre(P, t.UnlessCost, env));
  return yield* g(P, {...t, UnlessCost: n ? Array(n).fill(t.UnlessColor).join(' ') : '0', UnlessColor: undefined}, env);
})(paieUnlessForge);
forgeSait('param', 'Sacrifice.UnlessColor');
