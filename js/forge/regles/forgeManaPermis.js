/* =====================================================================
   js/forge/regles/forgeManaPermis.js — Le mana qu'un sort refuse, accepte ou retient

   Lot F356.
   - Hogaak, Arisen Necropolis : « you can't spend mana to cast this
     spell » (`ManaRestriction | InvertValidSource$`) — seules la
     convocation et l'exploration le paient, pas même le mana flottant ;
   - Draugr Necromancer : le mana d'une source neigeuse vaut toutes les
     couleurs pour les cartes que la permission laisse lancer
     (`MayPlaySnowIgnoreColor$`) ;
   - Vazi, Keen Negotiator : un sort lancé **ou une capacité activée** avec
     le mana d'un Trésor (`SpellAbility.ManaFromTreasure`) — l'élément de
     pile porte déjà le compte (`manaTresors`, js/jeu/jeuActions.js).
   ===================================================================== */

/* —— Hogaak ————————————————————————————————————————————————————————————— */

const sansMana = o => !!o && ((o.def || {}).statiques || []).some(s => s.s === 'forge' && s.t.Mode === 'ManaRestriction' && s.t.InvertValidSource === 'True' && /^Card\b/.test(s.t.ValidSource || ''));
planPaiement = (g => function (P, j, cout, x, pour) {
  if (pour && sansMana(pour.sort) && cout && (cout.total || 0) + (cout.x || 0) * (x || 0) > 0) return null;
  return g(P, j, cout, x, pour);
})(planPaiement);
forgeSait('param', 'ManaRestriction.InvertValidSource');

/* —— Draugr Necromancer ————————————————————————————————————————————————— */

/* La permission se lit tant que la carte est en exil ; une fois le sort sur la pile, c'est lui qui la retient. */
function paieEnNeige(P, j, o) {
  if (!o || !P.champ.some(id => obj(P, id).def.statiques.some(s => s.t && s.t.MayPlaySnowIgnoreColor === 'True'))) return false;
  if (o.zone === 'pile') return !!o.neigeLibre;
  const x = permisDeJouer(P, j, o);
  return !!x && x.s.t.MayPlaySnowIgnoreColor === 'True';
}
sourcesMana = (g => function (P, j, pour) {
  const r = g(P, j, pour);
  if (!r.length || !pour || !paieEnNeige(P, j, pour.sort)) return r;
  return r.map(s => { const o = obj(P, s.id); return o && (o.def.supers || []).includes('snow') ? sourceConvertie(s) : s; });
})(sourcesMana);
permisUtilise = (g => function (P, j, o) {
  /* L'objet change en montant sur la pile : la promesse passe par la carte, le temps du déplacement. */
  P.neigeDe = paieEnNeige(P, j, o) ? o.cid : null;
  return g(P, j, o);
})(permisUtilise);
deplace = (g => function (P, id, vers, opts) {
  const n = g.call(this, P, id, vers, opts), o = n != null && vers === 'pile' && P.neigeDe != null ? obj(P, n) : null;
  if (o && o.cid === P.neigeDe) { o.neigeLibre = true; P.neigeDe = null; }
  return n;
})(deplace);
forgeSait('param', 'Continuous.MayPlaySnowIgnoreColor');

/* —— Vazi ——————————————————————————————————————————————————————————————— */

FORGE_MODES.SpellAbilityCast = (g => (P, t, e, s, env) => {
  if (t.ValidSA !== 'SpellAbility.ManaFromTreasure') return g(P, t, e, s, env);
  const o = e.t === 'lance' ? obj(P, e.id) : null;
  const n = e.t === 'lance' ? ((o && o.manaDe) || {}).treasure || 0 : e.t === 'active' ? e.tresors || 0 : 0;
  return n > 0 && g(P, {...t, ValidSA: undefined}, e, s, env);
})(FORGE_MODES.SpellAbilityCast);
