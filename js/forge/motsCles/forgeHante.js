/* =====================================================================
   js/forge/motsCles/forgeHante.js — Haunt

   Lot F136. « Haunt » : quand la créature meurt (ou que le sort, résolu,
   va au cimetière), on l'exile en hantant une créature ciblée ; elle
   rejoue son effet quand la créature hantée meurt à son tour. Pour une
   créature, l'effet part aussi à l'entrée. Forge écrit `K:Haunt:SVar`.
   - la carte exilée porte l'identité de la hantée (`hante`) ; son
     déclencheur écoute depuis l'exil (`TriggerZones$ Exile`) ;
   - le filtre `HauntedBySelf` désigne la créature que la source hante.
   ===================================================================== */

forgeSait('kw', 'Haunt');
forgeSait('filtre', 'HauntedBySelf');

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Haunt:(\w+)$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  const sv = face.svars && face.svars[m[1]];
  if (!sv) return false;
  const creature = (def.types || []).includes('creature');
  const depart = creature ? MEURT : {Mode: 'ChangesZone', Origin: 'Stack', Destination: 'Graveyard', ValidCard: 'Card.Self', TriggerZones: 'Graveyard'};
  return (!creature || synthese(def, face, jetons, 'HanteEntre', ENTRE, sv)) &&
    synthese(def, face, jetons, 'HanteExile', depart, 'DB$ Haunt | ValidTgts$ Creature | TgtPrompt$ Select target creature to haunt', {}, true) &&
    synthese(def, face, jetons, 'HanteMort', {Mode: 'ChangesZone', Origin: 'Battlefield', Destination: 'Graveyard', ValidCard: 'Creature.HauntedBySelf', TriggerZones: 'Exile'}, sv);
})(motCleForge);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'HauntedBySelf') return !!src && src.hante != null && src.hante === o.id;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

forgeEffet('Haunt', [], function* (P, t, env) {
  const cible = ciblesForge(P, env, false).find(x => x && x.j == null);
  /* La carte morte est un objet neuf au cimetière : on la retrouve par sa carte, non par son ancien numéro. */
  const k = env.src && env.src.cid;
  const o = k == null ? null : P.joueurs.flatMap(J => J.cimetiere).map(id => obj(P, id)).find(x => x && x.cid === k);
  if (!cible || !o) return;
  const n = obj(P, deplace(P, o.id, 'exil'));
  if (n) { n.hante = cible.id; P.ver++; }
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
