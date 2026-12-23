/* =====================================================================
   js/forge/motsCles/forgeWarp.js — Warp, depuis la main et depuis le cimetière

   Lot F113. Le coût de warp peut porter plus que du mana (Timeline Culler :
   « Warp—{B}, Pay 2 life »), et une statique peut permettre de lancer la
   carte depuis son cimetière, par son warp seulement (« You may cast this
   card from your graveyard using its warp ability »). Cette permission ne
   rend pas la carte lançable à son coût ordinaire : elle ne sert que la
   variante, d'où sa mise à l'écart des permissions de jeu (js/jeu/jeuPermis.js).

   `MayPlayPlayer$ CardOwner` (Suspend // Aggression : « its owner may play it »)
   se lit aussi ici : le propriétaire de la carte, non le contrôleur de l'effet,
   se sert de la permission (js/jeu/jeuPermis.js `joueurDuPermis()`).
   ===================================================================== */

/* La statique qui ouvre le cimetière à la variante warp. */
const estPermisWarp = t => !!t && t.MayPlay === 'True' && t.ValidSA === 'Spell.Warp' && t.AffectedZone === 'Graveyard' && t.Affected === 'Card.Self';

const warpDuCimetiere = d => !!d.warp && (d.statiques || []).some(s => s.s === 'forge' && estPermisWarp(s.t));

/* Le warp accepte désormais un coût additionnel : du mana, et de la vie. */
motCleLancement = (g => function (def, k, face, jetons, tete, reste) {
  const c = tete === 'Warp' && reste.length === 1 ? coutForge(reste[0]) : null;
  if (c && !c.cout.engage && !c.cout.sacSoi) { def.warp = c.cout; return true; }
  return g(def, k, face, jetons, tete, reste);
})(motCleLancement);

/* Les façons de lancer : le warp paie son coût additionnel, et se lance aussi du cimetière quand la carte le permet. */
variantesLancement = (g => function (P, j, o, depuis, essaie) {
  const d = o.def;
  if (!d.warp) return g(P, j, o, depuis, essaie);
  /* Le warp ordinaire est posé par la version d'avant avec le seul coût du sort : on le remplace. */
  g(P, j, o, depuis, (v, m, a, df) => { if (v !== 'warp') essaie(v, m, a, df); });
  if (depuis === 'main') essaie('warp', coutSort(P, j, o, depuis, d.warp.mana), fusionAutres(d.coutSup, autresCout(d.warp)));
})(variantesLancement);

/* Du cimetière, `variantesLancement()` n'est pas appelée : la permission passe par les variantes étendues. */
variantesEtendues = (g => function (P, j, o, depuis, essaie) {
  if (depuis === 'cimetiere' && warpDuCimetiere(o.def)) essaie('warp', coutSort(P, j, o, depuis, o.def.warp.mana), fusionAutres(o.def.coutSup, autresCout(o.def.warp)));
  return g(P, j, o, depuis, essaie);
})(variantesEtendues);

lancableDuCimetiere = (g => function (d, o, P) { return warpDuCimetiere(d) || g(d, o, P); })(lancableDuCimetiere);

/* La permission de warp n'est pas une permission de jouer ordinaire. */
statiquesPermis = (g => function (P) { return g(P).filter(x => !estPermisWarp(x.s.t)); })(statiquesPermis);

/* Seules les permissions de warp et de sneak se lisent avec `ValidSA` : toute autre reste inconnue de la statique. */
statiqueTenable = (g => function (t) {
  if (t.MayPlay && t.MayPlayPlayer && !/^(CardOwner|ActivePlayer|Player\.Active)$/.test(t.MayPlayPlayer)) return false;
  if (t.MayPlay && t.ValidSA) return estPermisWarp(t) ? t.EffectZone === 'Graveyard' : t.ValidSA === 'Spell.Sneak' && g(t);
  return g(t);
})(statiqueTenable);
forgeSait('param', 'Continuous.ValidSA');

forgeSait('param', 'Continuous.MayPlayPlayer');
