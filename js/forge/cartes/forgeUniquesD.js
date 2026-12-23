/* =====================================================================
   js/forge/cartes/forgeUniquesD.js — Lot F202 : ce qu'une seule carte demandait, IV

   - Une capacité activée à deux coûts (`AlternateCost$`, les Shards de
     Mirage : « {3}, {T} or {R}, {T} ») : deux capacités au même effet ;
   - les marqueurs de temps d'une carte suspendue (`o.temps`) se retirent
     désormais comme des marqueurs : l'évènement part, et le déclencheur
     « when the last time counter is removed » (`NewCounterAmount$`) les
     lit (Riftmarked Knight, Orcish Mine) ;
   - un déplacement causé par un sort ou une capacité qu'on contrôle
     (`ChangesZoneAll | ValidCause$`, Hero of Bretagard) ;
   - la prochaine capacité de loyauté, ou d'épuisement, copiée (Jaya's
     Phoenix, Pit Automaton) ; l'exil face cachée qu'on peut regarder.
   ===================================================================== */

FORGE_COMMUNS.add('AlternateCost');
forgeSait('param', 'AlternateCost');
capaciteForge = (g => function (def, face, t, jetons) {
  if (!t.AlternateCost || t.SP) return g(def, face, t, jetons);
  const base = {...t};
  delete base.AlternateCost;
  return g(def, face, base, jetons) && g(def, face, {...base, Cost: t.AlternateCost}, jetons);
})(capaciteForge);

/* —— Les marqueurs de temps d'une carte suspendue ——————————————————— */

function tempsEnExil(P) {
  const m = new Map();
  P.joueurs.forEach(J => J.exil.forEach(id => { const o = obj(P, id); if (o && o.suspendu) m.set(id, o.temps || 0); }));
  return m;
}
/* Celui qui retire est nommé (`par`) : le déclencheur « whenever you remove » le lit (js/forge/cartes/forgeUniquesC.js). */
function emetTempsRetires(P, avant, par) {
  avant.forEach((n, id) => {
    const o = obj(P, id), reste = o && o.zone === 'exil' ? o.temps || 0 : n;
    if (reste < n) emet(P, {t: 'marqueurRetire', id, genre: 'time', n: n - reste, par});
  });
}
suspensionsEntretien = (g => function (P) { const avant = tempsEnExil(P); g(P); emetTempsRetires(P, avant, P.actif); })(suspensionsEntretien);
['TimeTravel', 'AddOrRemoveCounter'].forEach(api => {
  FORGE_API[api].gen = (g => function* (P, t, env) { const avant = tempsEnExil(P); yield* g(P, t, env); emetTempsRetires(P, avant, env.ctrl); })(FORGE_API[api].gen);
});

FORGE_MODES.CounterRemoved = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (t.NewCounterAmount == null) return true;
  const o = obj(P, e.id) || {};
  const reste = o.zone === 'exil' && o.suspendu && e.genre === 'time' ? o.temps || 0 : (o.marq || {})[e.genre] || 0;
  return reste === forgeNombre(P, t.NewCounterAmount, env);
})(FORGE_MODES.CounterRemoved);

/* —— La cause d'un déplacement ———————————————————————————————————————— */

/* Ce qui se résolvait au moment du déplacement (`P.causeRes`, js/forge/lecture/forgeChoixD.js). */
emet = (g => function (P, e) {
  if (e.t === 'zone' && e.causeCtrl === undefined) e.causeCtrl = P.causeRes ? P.causeRes.ctrl : null;
  return g(P, e);
})(emet);
FORGE_MODES.ChangesZoneAll = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.ValidCause) return true;
  const m = /^(?:SpellAbility|Card|Spell|Activated)(?:\.(OppCtrl|YouCtrl))?$/.exec(t.ValidCause);
  if (!m || e.causeCtrl == null) return false;
  return !m[1] || (m[1] === 'OppCtrl' ? e.causeCtrl !== s.ctrl : e.causeCtrl === s.ctrl);
})(FORGE_MODES.ChangesZoneAll);

/* —— La prochaine capacité, copiée ——————————————————————————————————— */

/* Une capacité d'épuisement (`Activated.Exhaust`) : l'évènement porte la capacité activée (js/jeu/jeuActions.js). */
capaciteActivee = (g => function (v, e, s) {
  return String(v).split(',').some(x => !/[.+]Exhaust\b/.test(x) ? g(x, e, s) : !!(e.cap && epuisable(e.cap)) && g(x.replace(/[.+]Exhaust\b/, ''), e, s));
})(capaciteActivee);
/* « Copy the next loyalty ability you activate » : `SpellAbilityCast` écartait les capacités de loyauté. */
FORGE_MODES.SpellAbilityCast = (j => (P, t, e, s, env) => {
  if (e.t === 'active' && e.loyaute && /(^|[.+,])Loyalty\b/.test(t.ValidSA || '')) return capaciteActivee(t.ValidSA, e, s) && joueurOuRien(P, e.joueur, t.ValidActivatingPlayer, s, env);
  return j(P, t, e, s, env);
})(FORGE_MODES.SpellAbilityCast);

forgeSait('param', 'CounterRemoved.NewCounterAmount', 'ChangesZoneAll.ValidCause', 'DelayedTrigger.ValidSA', 'ChangeZone.WithMayLook');
