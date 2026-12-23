/* =====================================================================
   js/forge/regles/forgeFouilleDetournee.js — Opposition Agent

   Lot F355. « You control your opponents while they're searching their
   libraries. While an opponent is searching their library, they exile each
   card they find. You may play those cards for as long as they remain
   exiled, and you may spend mana as though it were mana of any color to
   cast them. »

   Toute fouille passe par une même question, « chercher »
   (`choisitCartes()`), quelle que soit la carte qui la demande : c'est là
   qu'on la détourne. L'agent y répond à la place du joueur, ce qu'il trouve
   part en exil avec la permission de le jouer, et l'effet qui cherchait n'a
   rien trouvé — il se poursuit, bibliothèque mélangée comprise.
   ===================================================================== */

forgeStatique('AgentFouille', ['Affected', 'ControlOpponentsSearchingLibrary'], () => {});
forgeSait('param', 'Continuous.ControlOpponentsSearchingLibrary', 'Moved.FoundSearchingLibrary');
statiqueForge = (g => function (face, t, jetons) {
  return t.Mode === 'Continuous' && t.ControlOpponentsSearchingLibrary === 'You' && t.Affected === 'Opponent'
    ? {s: 'forge', t: {...t, Mode: 'AgentFouille'}, face, jetons: jetons || {}} : g(face, t, jetons);
})(statiqueForge);

/* L'exil lui-même est joué par la fouille : le remplacement de Forge ne sert plus qu'à être reconnu. */
formeRemplacement = (g => function (face, r) {
  return r.Event === 'Moved' && r.FoundSearchingLibrary === 'True' && r.Origin === 'Library' && r.ValidCard === 'Card.OppOwn' ? 'fouilleDetournee' : g(face, r);
})(formeRemplacement);

/* L'effet qui laisse jouer la carte exilée : la table de Forge (`MayPlay`), à la carte près. */
const EFFET_AGENT = {DB: 'Effect', Duration: 'Permanent', StaticAbilities: 'MayPlay', RememberObjects: 'TriggeredCard', ForgetOnMoved: 'Exile'};
function* laisseJouerTrouvee(P, agent, id) {
  const op = {op: 'forge', forge: true, api: 'Effect', t: EFFET_AGENT, face: agent.s.face, jetons: {}};
  if (!FORGE_API.Effect.prepare(EFFET_AGENT, op)) return;
  const ctx = {source: agent.src.id, ctrl: agent.src.ctrl, cibles: [], memo: [], memoJ: [], evt: {t: 'deplace', id}};
  yield* FORGE_API.Effect.gen(P, EFFET_AGENT, {face: op.face, ctx, src: agent.src, ctrl: agent.src.ctrl, op});
}

choisitCartes = (g => function* (P, j, ids, n, texte, q, min) {
  const agent = cleDe(texte) === 'qv.chercher' ? statiquesMode(P, 'AgentFouille').find(x => x.src.ctrl !== j) : null;
  const sienne = id => { const o = obj(P, id); return !!o && o.zone === 'bibliotheque' && o.prop === j; };
  if (!agent || !ids.some(sienne)) return yield* g(P, j, ids, n, texte, q, min);
  /* `g` prévient les déclencheurs que c'est `j` qui cherche (js/forge/regles/forgeFouilles.js) : on le dit pour lui. */
  emet(P, {t: 'cherche', joueur: j, siennes: true});
  const pris = yield* g(P, agent.src.ctrl, ids, n, msg('qv.chercherPour', {jo: P.joueurs[j].nom}), q, 0);
  for (const id of pris.filter(sienne)) {
    const nom = obj(P, id).def.nom, nid = deplace(P, id, 'exil');
    jn(P, 'jn.fouilleDetournee', {jo: P.joueurs[agent.src.ctrl].nom, carte: nom});
    if (nid != null) yield* laisseJouerTrouvee(P, agent, nid);
  }
  return pris.filter(id => !!obj(P, id));
})(choisitCartes);
