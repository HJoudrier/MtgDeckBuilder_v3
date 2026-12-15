/* =====================================================================
   js/forgeUniquesS.js — D'autres tournures rares, suite de js/forgeUniquesR.js

   Lot F261 : « whenever a permanent entering causes a triggered ability to
   trigger » (Strict Proctor, Aboleth Spawn) — la capacité qui monte sur la
   pile à cause d'une arrivée émet son évènement, et le contre ou la copie
   qui la désignent (`Defined$ TriggeredSpellAbility`) la retrouvent.
   ===================================================================== */

/* —— Une capacité déclenchée par une arrivée ——————————————————————————— */

/* L'évènement part quand l'élément est prêt, juste avant qu'il monte : la
   collecte suivante de `stabilise()` place la réponse au-dessus de lui. Seule
   une arrivée sur le champ est notée ; Forge ne connaît pas d'autre
   destination pour ce déclencheur. */
const entreeDeclenche = e => !!e && (e.t === 'entre' || (e.t === 'zone' && e.vers === 'champ'));
prepareDeclencheur = (g => function* (P, t) {
  const item = yield* g(P, t);
  if (item && entreeDeclenche(t.evt) && t.cap && (t.cap.ecoutes || []).some(ec => ec.t && /^ChangesZone(All)?$/.test(ec.t.Mode))) {
    emet(P, {t: 'capaciteDeclenchee', pile: item.id, source: t.src, lki: t.lki || null, entrant: t.evt.id, joueur: t.ctrl, entree: true,
      modes: t.cap.ecoutes.map(ec => ec.t && ec.t.Mode).filter(Boolean)});
  }
  return item;
})(prepareDeclencheur);

/* `TriggeredOwnAbility$` : la capacité appartient au permanent même qui entre. */
FORGE_MODES.AbilityTriggered = (j => (P, t, e, s, env) => {
  if (e.t !== 'capaciteDeclenchee') return j(P, t, e, s, env);
  if (t.ValidDestination !== 'Battlefield' || !e.entree || t.ValidSpellAbility || t.ValidSpell) return false;
  if (t.ValidMode && !String(t.ValidMode).split(',').some(m => e.modes.includes(m.trim()))) return false;
  if (t.TriggeredOwnAbility === 'True' && e.source !== e.entrant) return false;
  return valideOuRien(P, obj(P, e.source) || e.lki, t.ValidSource, s, env);
})(FORGE_MODES.AbilityTriggered);
forgeSait('param', 'AbilityTriggered.ValidDestination');

/* L'élément de pile que l'évènement désigne, s'il y est encore. */
const capaciteDeclenchee = (P, env) => {
  const e = (env.ctx || {}).evt || {};
  return e.t === 'capaciteDeclenchee' ? P.pile.find(it => it.id === e.pile) || null : null;
};

/* Celui qui contrôle la capacité déclenchée : c'est lui qui paie pour qu'elle
   tienne (`UnlessPayer$ TriggeredSpellAbilityController`). */
forgeDefinis = (g => function (P, val, env) {
  const e = (env && env.ctx && env.ctx.evt) || {};
  if (e.t === 'capaciteDeclenchee' && String(val || '').trim() === 'TriggeredSpellAbilityController') return e.joueur != null ? [{j: e.joueur}] : [];
  return g(P, val, env);
})(forgeDefinis);

FORGE_API.Counter.gen = (g => function* (P, t, env) {
  if (t.Defined !== 'TriggeredSpellAbility' || ((env.ctx || {}).evt || {}).t !== 'capaciteDeclenchee') return yield* g(P, t, env);
  const it = capaciteDeclenchee(P, env);
  if (!it) return;
  retireDeLaPile(P, it.id);
  P.ver++;
  jn(P, 'jn.capaciteContrecarree', {carte: it.nom});
})(FORGE_API.Counter.gen);

/* La copie garde les cibles, sauf à en choisir de nouvelles (`MayChooseTarget$`). */
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  if (t.Defined !== 'TriggeredSpellAbility' || ((env.ctx || {}).evt || {}).t !== 'capaciteDeclenchee') return yield* g(P, t, env);
  const it = capaciteDeclenchee(P, env), j = env.ctrl;
  if (!it) return;
  const src = obj(P, it.source) || it.lki;
  const effets = it.effets.map(ef => ({...ef, cibles: ef.cibles.map(c => c.slice())}));
  if (t.MayChooseTarget === 'True' && src) {
    for (const ef of effets) {
      if (!ef.slots || !ef.slots.length) continue;
      const c = yield* choisitCibles(P, j, src, ef.slots, src.lki ? src.couleurs : src.def.couleurs, {});
      if (c) ef.cibles = c;
    }
  }
  P.pile.push({...it, id: P.prochainId++, copie: true, ctrl: j, effets, nom: it.nom, manaDeSources: null});
  jn(P, 'jn.copieCapacite', {jo: P.joueurs[j].nom, carte: it.nom});
})(FORGE_API.CopySpellAbility.gen);
