/* =====================================================================
   js/forge/motsCles/forgeDraft.js — Lot F218 : « draft a card from CARDNAME's spellbook »
   (Alchemy)

   Trois cartes tirées au hasard dans le grimoire, que le script énumère
   (`Spellbook$`) ; le joueur en garde une, conjurée dans sa main. Les noms
   que Forge écrit avec un point-virgule (« Boseiju; Who Endures ») prennent
   leur virgule. Comme pour `MakeCard` (js/forge/motsCles/forgeAlchemie.js), une carte dont
   l'appareil n'a pas le script ne se tire pas ; s'il n'en a aucun, rien
   n'arrive, et le journal le dit.
   ===================================================================== */

forgeEffet('Draft', ['Spellbook', 'RememberDrafted'], function* (P, t, env) {
  const j = env.ctrl;
  if (j == null) return;
  const noms = String(t.Spellbook || '').split(',').map(n => n.trim().replace(/;/g, ',')).filter(Boolean);
  const defs = melangeHasard(P.rng, noms.slice()).map(n => defNommee(n)).filter(Boolean).slice(0, 3);
  if (!defs.length) { jn(P, 'jn.sansScript', {carte: noms[0] || ''}); return; }
  const i = yield* choisitUn(P, j, defs.map(d => d.nom), msg('q.draft'), 0, env.ctx.source);
  const def = defs[i] || defs[0], o = conjure(P, j, def);
  jn(P, 'jn.draft', {jo: P.joueurs[j].nom, carte: def.nom});
  if (t.RememberDrafted === 'True') retiensForge(env.ctx, o.id);
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: t => !!t.Spellbook});
