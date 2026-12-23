/* =====================================================================
   js/forge/regles/forgeCopiesChaque.js — Lot F223 : « copy the spell for each other
   creature that spell could target »

   Zada, Ink-Treader Nephilim, Mirrorwing Dragon, Precursor Golem,
   Beamsplitter Mage : un sort qui ne vise qu'une chose est copié une fois
   pour chaque autre candidat, au filtre près, que son emplacement de cible
   accepterait ; chaque copie vise l'un d'eux. `ChooseOnlyOne$` n'en fait
   qu'une, sur un candidat choisi. Seuls les sorts se copient ainsi : une
   capacité ciblée (Radiate, Agrus Kos) reste hors de portée.
   ===================================================================== */

/* L'emplacement de l'unique cible d'un sort, et les autres candidats qu'il
   accepterait pour le joueur `j`, au filtre `filtre` près. */
function autresCiblesDuSort(P, it, j, filtre, src, env) {
  const o = obj(P, it.id);
  if (!o || !it.def || !it.def.sort) return null;
  let pos = null, n = 0;
  it.effets.forEach((ef, e) => ef.cibles.forEach((cs, s) => { n += cs.length; if (cs.length) pos = {e, s, c: cs[0]}; }));
  if (n !== 1 || !pos) return null;
  const slot = it.effets[pos.e].slots && it.effets[pos.e].slots[pos.s];
  if (!slot || !slot.desc) return null;
  const meme = c => (typeof c === 'object' ? 'j' + c.j : c) === (typeof pos.c === 'object' ? 'j' + pos.c.j : pos.c);
  const cands = ciblesLegales(P, slot, o, j, it.def.couleurs).filter(c => !meme(c) && (typeof c === 'object'
    ? forgeValideJoueur(P, c.j, filtre, env.ctrl, env) : forgeValideObjet(P, obj(P, c), filtre, src, env.ctrl, env)));
  return {...pos, cands};
}

/* Une copie dont l'unique cible est remplacée. */
function copieVisant(P, j, it, pos, c) {
  const o = obj(P, it.id);
  const effets = it.effets.map((ef, e) => ({...ef, cibles: ef.cibles.map((cs, s) => e === pos.e && s === pos.s ? [c] : cs.slice())}));
  P.pile.push({id: P.prochainId++, capacite: true, copie: true, source: o.id, lki: instantane(P, o), ctrl: j, effets, x: it.x,
    nom: it.def.nom + ' (copie)', kicked: it.kicked});
  jn(P, 'jn.copie', {jo: P.joueurs[j].nom, carte: it.def.nom});
}

FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  if (!t.CopyForEachCanTarget) return yield* g(P, t, env);
  const j = t.Controller ? forgeDefinis(P, t.Controller, env).map(x => joueurDe(x))[0] : env.ctrl;
  if (j == null) return;
  for (const o of objetsForge(P, t, env, 'Targeted').filter(o => o && o.zone === 'pile')) {
    const it = P.pile.find(x => x.id === o.id);
    const pos = it && autresCiblesDuSort(P, it, j, t.CopyForEachCanTarget, env.src, env);
    if (!pos || !pos.cands.length) continue;
    let cands = pos.cands;
    if (t.ChooseOnlyOne === 'True') {
      const nom = c => typeof c === 'object' ? P.joueurs[c.j].nom : obj(P, c).def.nom;
      const i = yield* choisitUn(P, env.ctrl, cands.map(nom), msg('q.copieVise'), 0, env.src && env.src.id);
      cands = [cands[i] != null ? cands[i] : cands[0]];
    }
    cands.forEach(c => copieVisant(P, j, it, pos, c));
  }
})(FORGE_API.CopySpellAbility.gen);
forgeSait('param', 'CopySpellAbility.CopyForEachCanTarget', 'CopySpellAbility.ChooseOnlyOne');

/* « If you control one or more other creatures that spell could target » :
   la condition d'intervention de Beamsplitter Mage. */
FORGE_MODES.SpellCast = (m => function (P, t, e, s, env) {
  if (!m(P, t, e, s, env)) return false;
  if (!t.CanTargetOtherCondition) return true;
  /* Le contrôleur de « la » cible, dans la condition, est celui de la cible du sort déclencheur (Exterminator Magmarch). */
  const filtre = t.CanTargetOtherCondition.replace(/ControlledBy TargetedController\b/g, 'ControlledBy TriggeredSpellAbilityTargetsOrController');
  const envE = {...env, ctx: {cibles: [], memo: [], memoJ: [], ...((env && env.ctx) || {}), evt: e}};
  const it = P.pile.find(x => x.id === e.id), pos = it && autresCiblesDuSort(P, it, s.ctrl, filtre, s, envE);
  return !!pos && pos.cands.length > 0;
})(FORGE_MODES.SpellCast);
forgeSait('param', 'SpellCast.CanTargetOtherCondition');

/* Le contrôleur du sort qui a déclenché ; et les joueurs que ce sort vise,
   ou qui contrôlent ce qu'il vise. */
forgeDefinis = (g => function (P, val, env) {
  const v = String(val || '').trim();
  if (v === 'TriggeredSpellAbilityController' || v === 'TriggeredSpellAbilityTargetsOrController') {
    const e = (env.ctx && env.ctx.evt) || {};
    if (e.t !== 'lance') return [];
    if (v === 'TriggeredSpellAbilityController') return e.joueur != null ? [{j: e.joueur}] : [];
    return [...new Set(ciblesDuSort(P, e.id).map(c => c.j != null ? c.j : c.ctrl))].map(j => ({j}));
  }
  return g(P, val, env);
})(forgeDefinis);
forgeSait('defini', 'TriggeredSpellAbilityController', 'TriggeredSpellAbilityTargetsOrController');
