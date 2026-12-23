/* =====================================================================
   js/forge/lecture/forgeParamsV.js — Lot F193 : des mots-clés qu'un effet accorde

   Un mot-clé qui n'est qu'un déclencheur — mêlée, flanquement,
   évanescence, entretien cumulatif — se compile comme sur une carte qui
   l'imprime (`motCleForge()`, js/forge/motsCles/forgeMotsCles.js), sur une fiche vide ;
   ses capacités s'ajoutent au permanent pour la durée de l'effet, comme
   l'exaltation de Rammas Echor (js/forge/cartes/forgeArtefactsB.js). Fang of the Pack,
   Jabari's Banner, Maelstrom Djinn, Balduvian Shaman, Dreams of the Dead.
   Lot F196 : le cri de guerre et la double équipe, accordés pour le tour ou
   pour toujours (Reckless Pyrosurfer, Ulder Ravengard, Sworn to the Legion).

   Undying se lit à la mort, comme Persist (js/forge/cartes/forgeArtefactsF.js) : la
   créature retenue revient avec un marqueur +1/+1 si elle n'en portait pas
   (Endling).
   ===================================================================== */

const KW_DECLENCHEURS = /^(Melee|Flanking|Vanishing|Cumulative upkeep:\d+|Battle cry|Double team)$/;

/* Les capacités d'un mot-clé, compilées hors de toute carte. */
function capacitesDuMot(kw, env) {
  const tmp = {capacites: [], statiques: [], params: {}, mots: 0, entree: null};
  const face = {...(env.face || {}), svars: {...((env.face || {}).svars || {})}};
  return motCleForge(tmp, kw, face, []) && tmp.capacites.length ? tmp.capacites : null;
}

/* Sépare les mots-clés qu'on accorde ici de ceux que la pompe sait déjà. */
function partageMots(t) {
  const mots = String(t.KW || '').split('&').map(k => k.trim()).filter(Boolean);
  return {ici: mots.filter(k => KW_DECLENCHEURS.test(k) || k === 'Undying'), reste: mots.filter(k => !KW_DECLENCHEURS.test(k) && k !== 'Undying')};
}

function accordeMots(P, l, ici, t, env) {
  const fd = finForge(t, env) || finForge({}, env);
  for (const kw of ici) {
    if (kw === 'Undying') {
      if (!P.undyingAccorde || P.undyingAccorde.tour !== P.tour) P.undyingAccorde = {tour: P.tour, ids: new Set()};
      l.forEach(o => P.undyingAccorde.ids.add(o.id));
      continue;
    }
    const caps = capacitesDuMot(kw, env);
    /* Perpétuel : la carte garde la capacité de zone en zone, même accordée sur la pile (Sworn to the Legion). */
    if (caps && t.Duration === 'Perpetual') { l.forEach(o => perpetue(P, o, {capacites: caps})); continue; }
    if (caps) l.forEach(o => { (o.anime = o.anime || []).push({fin: fd.fin, ...(fd.par != null ? {par: fd.par} : {}), capacites: caps}); });
  }
  P.ver++;
}

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  const {ici, reste} = partageMots(t);
  if (!ici.length) return yield* g(P, t, env);
  const zones = t.Duration === 'Perpetual' ? String(t.PumpZone || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]) : ['champ'];
  const l = objetsForge(P, t, env).filter(o => o && o.j == null && zones.includes(o.zone) && !o.lki);
  yield* g(P, {...t, KW: reste.length ? reste.join(' & ') : undefined}, env);
  accordeMots(P, l, ici, t, env);
})(FORGE_API.Pump.gen);
FORGE_API.PumpAll.gen = (g => function* (P, t, env) {
  const {ici, reste} = partageMots(t);
  if (!ici.length || (t.PumpZone && t.PumpZone !== 'Battlefield')) return yield* g(P, t, env);
  const l = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards || 'Creature', env.src, env.ctrl, env));
  yield* g(P, {...t, KW: reste.length ? reste.join(' & ') : undefined}, env);
  accordeMots(P, l, ici, t, env);
})(FORGE_API.PumpAll.gen);
['Pump', 'PumpAll'].forEach(api => {
  FORGE_API[api].prepare = (p => function (t, op) {
    const {ici, reste} = partageMots(t);
    if (!ici.length) return !p || p.call(this, t, op);
    return !p || p.call(this, {...t, KW: reste.length ? reste.join(' & ') : undefined}, op);
  })(FORGE_API[api].prepare);
});

/* —— Undying accordé ———————————————————————————————————————————————— */

const CAP_UNDYING = id => ({genre: 'declenchee', ecoutes: [], texte: msg('cap.undying'), effet: {ops: [{op: 'undyingRevient', id, hostile: false}], cibles: [], modes: null}});
noteHistorique = (g => function (P, e) {
  g(P, e);
  const ua = P.undyingAccorde;
  if (e.t !== 'zone' || e.de !== 'champ' || e.vers !== 'cimetiere' || !ua || ua.tour !== P.tour || !ua.ids.has(e.ancien) || !e.lki || e.lki.jeton || (e.lki.marq || {})['+1/+1'] > 0) return;
  ua.ids.delete(e.ancien);
  P.enAttente.push({src: e.id, ctrl: e.lki.ctrl, cap: CAP_UNDYING(e.id), evt: e});
})(noteHistorique);
OPS.undyingRevient = function* (P, op, ctx) {
  const o = obj(P, op.id);
  if (!o || o.zone !== 'cimetiere') return;
  yield* deplaceForge(P, o, 'champ', {ctrl: ctx.ctrl, ctx}, {ctrl: o.prop, marqueurs: {'+1/+1': 1}});
};

forgeSait('kwval', 'melee', 'flanking', 'vanishing', 'undying', 'battle cry', 'double team', ...[1, 2, 3].map(n => 'cumulative upkeep:' + n));
