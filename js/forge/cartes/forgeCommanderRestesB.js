/* =====================================================================
   js/forge/cartes/forgeCommanderRestesB.js — D'autres commandants et leurs voisins

   Lot F356. Des cartes connues à qui il manquait une seule ligne chacune :
   Kytheon et Wall of Dust (le prochain tour de celui qui contrôle la
   créature), Alania (le premier sort de chaque sorte), Soulfire Grand
   Master (le rachat du prochain sort), Ethereal Valkyrie (le coût de
   présage déduit), The Temporal Anchor, Kodama of the Center Tree, Arcee,
   Detective's Phoenix, Concerted Effort, Codie, Jorn, Lightstall
   Inquisitor, Breeches, Halana, Shanna, Deadly Cover-Up.
   ===================================================================== */

/* Ce qui ne manquait que d'être reconnu : le moteur le lisait déjà. */
forgeSait('param', 'Draw.XMax');
forgeSait('defini', 'Spawner>TriggeredCardLKICopy', 'Spawner>TriggeredSpellAbility');
forgeSait('expr', 'Spawner>TriggeredCard$CardPower', 'Spawner>TriggeredSpellAbility$CardManaCost',
  ...['CardsInGraveyard', 'CardsInHand', 'CardsInLibrary'].map(q => 'PlayerCountDefinedRememberedOwner$' + q));

/* —— Kytheon, Wall of Dust ——————————————————————————————————————————————— */

/* « If ~ and at least two other creatures attacked this combat » : on compte à la déclaration, ceux qui sont morts depuis compris. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'attaquants' && P.combat) P.combat.declares = [...(P.combat.declares || []), ...e.ids];
})(noteHistorique);
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = /^attackedThisCombat (GE|GT|EQ|LE|LT)(\d+)$/.exec(p);
  if (!m) return g(P, o, p, c, src, ctrl, env);
  const l = (P && P.combat && P.combat.declares) || [];
  return l.includes(o.id) && compareForge(l.length, m[1], +m[2]);
})(proprieteDesignee);
forgeSait('filtre', 'attackedThisCombat GE3', 'controlsCard.IsTriggerRemembered');
/* « During its controller's next turn » : le tour en cours ne compte pas, et le joueur est celui qui contrôle alors la créature retenue. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'controlsCard.IsTriggerRemembered') return ((env && env.ctx && env.ctx.memo) || []).some(id => { const o = obj(P, suit(P, id)); return !!o && o.zone === 'champ' && o.ctrl === j; });
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
FORGE_API.DelayedTrigger.gen = (g => function* (P, t, env) { yield* g(P, t.UpcomingTurn === 'True' ? {...t, NextTurn: 'True'} : t, env); })(FORGE_API.DelayedTrigger.gen);
forgeSait('param', 'DelayedTrigger.UpcomingTurn');

/* —— Alania ——————————————————————————————————————————————————————————————— */

/* « Your first instant spell, your first sorcery spell, or your first Otter spell other than ~ each turn » : chaque sorte a son compte. */
FORGE_MODES.SpellCast = (g => (P, t, e, s, env) => {
  if (!t.ActivatorThisTurnCastEach) return g(P, t, e, s, env);
  if (!g(P, {...t, ValidCard: undefined, ActivatorThisTurnCastEach: undefined}, e, s, env)) return false;
  return String(t.ValidCard || '').split(',').some(sorte => {
    const autre = /\.!CastSaSource$/.test(sorte), v = sorte.replace(/\.!CastSaSource$/, '').trim();
    const va = (d, id) => (!autre || d.nom !== s.def.nom) && forgeValideDef(d, v, s.ctrl, e.joueur, id, P, s);
    return va(e.def, e.id) && seuilForge(P, P.joueurs[e.joueur].sortsTour.filter(d => va(d, null)).length, t.ActivatorThisTurnCastEach, env);
  });
})(FORGE_MODES.SpellCast);
forgeSait('param', 'SpellCast.ActivatorThisTurnCastEach');
forgeSait('filtre', 'CastSaSource');

/* —— Soulfire Grand Master ———————————————————————————————————————————————— */

/* « The next time you cast an instant or sorcery spell from your hand this turn, put that card into your hand » : deux effets emboîtés
   dans le script, un rachat offert au prochain sort dans le moteur. */
const RACHAT_OFFERT = {trig: 'Sorcery.YouOwn+wasCastFromYourHand,Instant.YouOwn+wasCastFromYourHand', perd: 'Card.IsRemembered'};
function rachatOffert(t, face) {
  const tr = face && t.Triggers && face.svars[t.Triggers] ? forgeTable(face.svars[t.Triggers]) : null;
  if (!tr || tr.Mode !== 'SpellCast' || tr.ValidCard !== RACHAT_OFFERT.trig || tr.ValidActivatingPlayer !== 'You' || tr.Static !== 'True') return false;
  const w = forgeSousCapacite(face, tr.Execute), r = w && w.DB === 'Effect' && w.ReplacementEffects && face.svars[w.ReplacementEffects] ? forgeTable(face.svars[w.ReplacementEffects]) : null;
  const m = r && r.Event === 'Moved' && r.ValidCard === RACHAT_OFFERT.perd && r.Origin === 'Stack' && r.Destination === 'Graveyard' && r.Fizzle === 'False' ? forgeSousCapacite(face, r.ReplaceWith) : null;
  return !!m && m.DB === 'ChangeZone' && m.Destination === 'Hand';
}
FORGE_API.Effect.prepare = (p => function (t, op) {
  op.rachatOffert = rachatOffert(t, op.face);
  return op.rachatOffert || p.call(this, t, op);
})(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!env.op.rachatOffert) return yield* g(P, t, env);
  P.joueurs[env.ctrl].rachatOffert = P.tour;
})(FORGE_API.Effect.gen);
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'lance' || P.joueurs[e.joueur].rachatOffert !== P.tour) return;
  const it = P.pile.find(x => x.sort && x.id === e.id), o = it && obj(P, it.id);
  if (!it || it.depuis !== 'main' || !o || o.prop !== e.joueur || !e.def.types.some(x => x === 'instant' || x === 'sorcery')) return;
  it.rachat = true;
  P.joueurs[e.joueur].rachatOffert = null;
})(noteHistorique);

/* —— Ethereal Valkyrie ———————————————————————————————————————————————————— */

/* « Its foretell cost is its mana cost reduced by {2} » : une carte sans présage à elle en reçoit un. */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (t.ForetoldCost !== 'True') return yield* g(P, t, env);
  const exils = () => P.joueurs.flatMap(J => J.exil), avant = new Set(exils());
  yield* g(P, t, env);
  exils().filter(id => !avant.has(id)).map(id => obj(P, id)).filter(x => x.presageTour != null && x.def.cout && !x.def.types.includes('land')).forEach(x => {
    x.def = {...x.def, presage: moinsGenerique(x.def.cout, 2)}; delete x.def._eph; P.ver++;
  });
})(FORGE_API.ChangeZone.gen);
forgeSait('param', 'ChangeZone.ForetoldCost');

/* —— The Temporal Anchor ————————————————————————————————————————————————— */

/* « Whenever you put one or more cards on the bottom of your library while scrying » : le regard dit combien. */
regardeForge = (g => function* (P, j, n, cimetiere) {
  const avant = P.joueurs[j].bibliotheque.slice();
  const r = yield* g(P, j, n, cimetiere);
  if (!cimetiere) { const B = P.joueurs[j].bibliotheque; P.regardDessous = B.findIndex(id => id === avant[0]); if (P.regardDessous < 0) P.regardDessous = 0; }
  return r;
})(regardeForge);
emet = (g => function (P, e) {
  if (e.t === 'scry') { e.dessous = P.regardDessous || 0; P.regardDessous = 0; }
  return g(P, e);
})(emet);
FORGE_MODES.Scry = (g => (P, t, e, s, env) => g(P, t, e, s, env) && (t.ToBottom !== 'True' || e.dessous > 0))(FORGE_MODES.Scry);
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'TriggerCount' && q === 'ScryBottom' ? (((env.ctx || {}).evt || {}).dessous || 0) : g(P, tete, q, env);
})(exprEtendue);
forgeSait('param', 'Scry.ToBottom');
forgeSait('expr', 'TriggerCount$ScryBottom');

/* —— Kodama of the Center Tree ————————————————————————————————————————————— */

/* « Soulshift X » (réécrit par js/forge/regles/forgeReecritures.js) : les Esprits qu'on contrôlait quand il est parti, lui compris. */
motCleForge = (g => function (def, k, face, jetons) {
  if (k !== 'Soulshift:X' || (face.svars.X || '').trim() !== 'Count$Valid Spirit.YouCtrl') return g(def, k, face, jetons);
  face.svars.XAmes = 'Count$Valid Spirit.YouCtrl/Plus.1';
  return synthese(def, face, jetons, 'AmeRetour', MEURT, 'DB$ ChangeZone | Origin$ Graveyard | Destination$ Hand | ValidTgts$ Spirit.cmcLEXAmes+YouOwn | TgtPrompt$ Spirit | TargetMin$ 0');
})(motCleForge);

/* —— Arcee ————————————————————————————————————————————————————————————————— */

exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'TriggerObjectsSpellAbilityTargets' && /^Valid (.+)$/.exec(q);
  if (!m) return g(P, tete, q, env);
  const e = (env.ctx || {}).evt || {};
  return new Set(ciblesDuSort(P, e.id).filter(o => o.j == null && forgeValideObjet(P, o, m[1], env.src, env.ctrl, env)).map(o => o.id)).size;
})(exprEtendue);
forgeSait('expr', 'TriggerObjectsSpellAbilityTargets$Valid');

/* —— Detective's Phoenix ——————————————————————————————————————————————————— */

/* `Bestow:R CollectEvidence<6>`, et la permission qui n'ouvre le cimetière qu'au bestow. */
const bestowDuCimetiere = t => !!t && t.MayPlay === 'True' && t.ValidSA === 'Spell.Bestow' && t.AffectedZone === 'Graveyard' && t.Affected === 'Card.Self' && t.EffectZone === 'Graveyard';
const octroiDuCimetiere = d => !!d.bestow && (d.statiques || []).some(s => s.s === 'forge' && s.t.Mode === 'BestowDuCimetiere');
forgeStatique('BestowDuCimetiere', ['Affected', 'AffectedZone', 'EffectZone', 'MayPlay', 'ValidSA'], () => {});
statiqueForge = (g => function (face, t, jetons) {
  return bestowDuCimetiere(t) ? {s: 'forge', t: {...t, Mode: 'BestowDuCimetiere'}, face, jetons: jetons || {}} : g(face, t, jetons);
})(statiqueForge);
statiquesPermis = (g => function (P) { return g(P).filter(x => x.s.t.Mode !== 'BestowDuCimetiere'); })(statiquesPermis);
motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Bestow:(.*CollectEvidence<\d+>.*)$/.exec(k), c = m && coutForge(m[1]);
  if (!c || !def.types.includes('creature') || Object.keys(autresCout(c.cout) || {}).some(x => x !== 'indices')) return g(def, k, face, jetons);
  def.bestow = coutComplet(c.cout).mana; def.bestowAutre = autresCout(c.cout);
  return true;
})(motCleForge);
variantesMotsClesE = (g => function (P, j, o, depuis, essaie) {
  const d = o.def, permis = depuis === 'cimetiere' && octroiDuCimetiere(d);
  if (!d.bestowAutre && !permis) return g(P, j, o, depuis, essaie);
  g(P, j, o, depuis, (v, m, a, f) => { if (v !== 'bestow') essaie(v, m, a, f); });
  if (depuis === 'main' || permis) essaie('bestow', coutSort(P, j, o, depuis, d.bestow), fusionAutres(d.coutSup, d.bestowAutre), defBestow(d));
})(variantesMotsClesE);
lancableDuCimetiere = (g => function (d, o, P) { return octroiDuCimetiere(d) || g(d, o, P); })(lancableDuCimetiere);

/* —— Concerted Effort ——————————————————————————————————————————————————————— */

/* « The same is true for fear, … landwalk, protection » : ces mots portent un objet, et se partagent tels que chacun les a. */
const MOTS_A_OBJET = /^(Landwalk|Protection|Fear)$/;
const partMotsAObjet = t => t.SharedKeywordsZone ? String(t.KW || '').split('&').map(k => k.trim()) : [];
FORGE_API.PumpAll.gen = (g => function* (P, t, env) {
  const mots = partMotsAObjet(t), larges = mots.filter(k => MOTS_A_OBJET.test(k));
  if (!larges.length) return yield* g(P, t, env);
  const porteurs = objetsZone(P, ZONES_FORGE[t.SharedKeywordsZone] || 'champ').filter(o => forgeValideObjet(P, o, t.SharedRestrictions || 'Creature', env.src, env.ctrl, env));
  const passage = [], couleurs = [], filtres = [];
  let peur = false;
  for (const o of porteurs) {
    const p = o.def.params || {}, mods = o.mods || [];
    if (larges.includes('Landwalk')) passage.push(...(p.passage || []), ...mods.flatMap(m => m.passage || []));
    if (larges.includes('Protection')) { couleurs.push(...protectionsDe(o)); filtres.push(...(p.protectionFiltres || []), ...(o.protFiltresTemp || [])); }
    if (larges.includes('Fear') && (p.peur || mods.some(m => m.peur))) peur = true;
  }
  yield* g(P, {...t, KW: mots.filter(k => !MOTS_A_OBJET.test(k)).join(' & ')}, env);
  for (const o of objetsZone(P, 'champ').filter(x => forgeValideObjet(P, x, t.ValidCards, env.src, env.ctrl, env))) {
    if (passage.length || peur) o.mods.push({f: 0, e: 0, mots: 0, passage, peur, fin: 'tour'});
    if (couleurs.length) o.protTemp = [...(o.protTemp || []), ...couleurs];
    if (filtres.length) o.protFiltresTemp = [...(o.protFiltresTemp || []), ...filtres];
    if (couleurs.length || filtres.length) o.mods.push({f: 0, e: 0, mots: MOT.PROTECTION, fin: 'tour'});
  }
  P.ver++;
})(FORGE_API.PumpAll.gen);
elementsTable = (g => function (face, t, genre, out, vus) {
  const mots = partMotsAObjet(t);
  return g(face, mots.some(k => MOTS_A_OBJET.test(k)) && /^(DB|AB|SP)$/.test(Object.keys(t)[0]) && t[Object.keys(t)[0]] === 'PumpAll' ? {...t, KW: mots.filter(k => !MOTS_A_OBJET.test(k)).join(' & ')} : t, genre, out, vus);
})(elementsTable);

/* —— Jorn, Lightstall Inquisitor ————————————————————————————————————————————— */

/* Jouée grâce à une permission : le sort porte sa variante, le terrain est celui qu'on vient de jouer d'ailleurs que de la main. */
const joueeParPermission = (P, id) => (obj(P, id) || {}).varianteLance === 'permis' || P.terrainPermis === id;
forgeSait('filtre', 'MayPlaySource');

/* « You may transform ~. If you do, … » (Aang, Master of Elements) : ce qui a vraiment changé de face se retient. */
FORGE_API.SetState.gen = (g => function* (P, t, env) {
  if (t.RememberChanged !== 'True') return yield* g(P, t, env);
  const faces = new Map(P.champ.map(id => [id, obj(P, id).def.nom]));
  yield* g(P, t, env);
  P.champ.filter(id => faces.has(id) && faces.get(id) !== obj(P, id).def.nom).forEach(id => { if (!(env.ctx.memo || []).includes(id)) retiensForge(env.ctx, id); });
})(FORGE_API.SetState.gen);

/* —— Codie —————————————————————————————————————————————————————————————————— */

/* « A prepared spell » : la copie qu'une créature préparée laisse lancer (js/jeu/jeuPrepare.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'prepared') return g(P, o, p, c, src, ctrl, env);
  const x = P && o.id != null ? obj(P, o.id) : null;
  return !!x && !!(P.cartes[x.cid] || {}).sortPrepare;
})(proprieteDesignee);
forgeSait('filtre', 'prepared');
