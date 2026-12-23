/* =====================================================================
   js/forge/regles/forgeCombatMots.js — Attaquer, bloquer, tuer sous condition

   Lot F334 :
   - « can't attack unless a black or green creature also attacks » (Scarred
     Puma), « must be blocked by two or more creatures » (Gorm), « by exactly
     one creature » (Nacatl War-Pride) ;
   - des dégâts mortels qui doivent venir d'une seule source (Ogre Enforcer),
     des dégâts de combat partagés librement (Butcher Orgg) ;
   - la défense perdue pour de bon (Elder Land Wurm), les marqueurs
     d'étourdissement qui restent (Fear of Sleep Paralysis) ;
   - s'adapter malgré ses marqueurs (Biomancer's Familiar), un terrain pris
     dans la cascade (Averna), un combat après la seconde phase principale
     (World at War), Scorching Lava, Sutured Ghoul.
   ===================================================================== */

const PHRASES_COMBAT = {
  "CARDNAME can't attack unless a black or green creature also attacks.": 'attaqueAvecNoirOuVert',
  'CARDNAME must be blocked by two or more creatures if able.': 'bloqueParDeux',
  'CARDNAME must be blocked by exactly one creature if able.': 'bloqueParUn',
  "CARDNAME can't be destroyed by lethal damage unless lethal damage dealt by a single source is marked on it.": 'mortUneSource',
  "You may assign CARDNAME's combat damage divided as you choose among defending player and/or any number of creatures they control.": 'partageLibre'
};
motCleForge = (g => function (def, k, face, jetons) {
  if (!Object.hasOwn(PHRASES_COMBAT, k)) return g(def, k, face, jetons);
  def.params[PHRASES_COMBAT[k]] = true;
  return true;
})(motCleForge);
forgeSait('kw', ...Object.keys(PHRASES_COMBAT));

/* —— Attaquer accompagné, être bloqué par tant ———————————————————————————————— */

limiteAttaquants = (g => function (P, choisis) {
  g(P, choisis);
  for (const id of [...choisis.keys()]) {
    if (!obj(P, id).def.params.attaqueAvecNoirOuVert) continue;
    if (![...choisis.keys()].some(x => x !== id && car(P, obj(P, x)).couleurs.some(c => c === 'B' || c === 'G'))) choisis.delete(id);
  }
})(limiteAttaquants);

/* L'exigence se tient après les autres : les bloqueurs encore libres viennent au second rang, ceux de trop se retirent. */
bloqueursImposes = (g => function (P, atts, blqs, pose) {
  g(P, atts, blqs, pose);
  const cb = P.combat, n = a => (cb.bloquesPar.get(a) || []).length;
  for (const a of atts) {
    const p = obj(P, a).def.params, but = p.bloqueParDeux ? 2 : p.bloqueParUn ? 1 : 0;
    for (const b of but ? blqs : []) if (n(a) < but && !cb.bloqueurs.has(b) && peutBloquer(P, obj(P, b), obj(P, a))) pose(b, a);
    if (p.bloqueParUn && n(a) > 1) cb.bloquesPar.get(a).splice(1).forEach(b => cb.bloqueurs.delete(b));
  }
})(bloqueursImposes);

/* —— Des dégâts mortels d'une seule source ———————————————————————————————————— */

infligeUnePart = (g => function (P, src, cible, n, combat) {
  const o = cible && cible.j == null && cible.def && cible.def.params.mortUneSource ? cible : null, avant = o ? o.bless : 0;
  const r = g(P, src, cible, n, combat);
  if (o && o.bless > avant) {
    if (!o.blessPar || o.blessPar.tour !== P.tour) o.blessPar = {tour: P.tour, de: {}};
    o.blessPar.de[src.id] = (o.blessPar.de[src.id] || 0) + o.bless - avant;
  }
  return r;
})(infligeUnePart);
const parUneSource = (P, o) => o.blessPar && o.blessPar.tour === P.tour && o.bless > 0 ? Math.max(0, ...Object.values(o.blessPar.de)) : 0;
enduranceLetale = (g => function (P, o) {
  const n = g(P, o);
  return !o.def.params.mortUneSource || parUneSource(P, o) >= n ? n : Math.max(n, o.bless + 1);
})(enduranceLetale);
mortelPour = (g => function (P, a, b) {
  if (!b.def.params.mortUneSource || aMot(P, a, MOT.CONTACT)) return g(P, a, b);
  return Math.max(0, car(P, b).endurance - ((b.blessPar && b.blessPar.tour === P.tour && b.blessPar.de[a.id]) || 0));
})(mortelPour);

/* —— Des dégâts partagés librement ————————————————————————————————————————————— */

/* Par défaut, le partage ordinaire : tuer ce qui bloque, sinon frapper le défenseur. */
function* partageLibre(P, a, def, cible, force) {
  const j = defenseurDe(P, def), l = champDe(P, j).filter(estCreature), bs = (P.combat.bloquesPar.get(a.id) || []).map(id => obj(P, id)).filter(Boolean);
  if (!l.length) return P.combat.bloque.has(a.id) && !bs.length ? [] : [[a, cible, force]];
  const auto = bs.length ? repartitionAuto(P, a, bs, force) : [[null, force]];
  const prevu = o => (auto.find(x => x[0] === o) || [0, 0])[1];
  const parts = [...l.map(b => ({nom: b.def.nom, defaut: prevu(b), mortel: mortelPour(P, a, b)})), {nom: nomCibleDegats(P, {j}), defaut: prevu(null), mortel: 0}];
  const vals = yield* repartitDegats(P, a.ctrl, a.def.nom, force, parts);
  return parts.map((p, i) => [a, i < l.length ? l[i] : {j}, vals[i]]).filter(x => x[2] > 0);
}

/* —— Perdre un mot-clé pour de bon, garder ses marqueurs ———————————————————————— */

FORGE_API.Debuff.prepare = (p => function (t, op) { return (t.Duration === 'Permanent' && !!motsForge(t.Keywords) && !t.AllSuffixKeywords) || p.call(this, t, op); })(FORGE_API.Debuff.prepare);

const etourdiReste = r => r.Event === 'RemoveCounter' && r.ValidCounterType === 'STUN' && r.Layer === 'CantHappen' && !r.ReplaceWith;
formeRemplacementD = (g => function (face, r) { return etourdiReste(r) ? 'etourdiReste' : g(face, r); })(formeRemplacementD);
forgeSait('repl', 'RemoveCounter');
forgeSait('param', 'RemoveCounter.ActiveZones', 'RemoveCounter.ValidCard', 'RemoveCounter.ValidCounterType', 'RemoveCounter.Layer');
degageObjet = (g => function (P, o) {
  if (o && o.engage && (o.marq.stun || 0) > 0 && remplacementsEnJeu(P).some(({src, r}) => r.forme === 'etourdiReste' && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true))) return;
  g(P, o);
})(degageObjet);

/* —— S'adapter ————————————————————————————————————————————————————————————————— */

forgeStatique('CanAdapt', ['ValidCard'], () => {});
forgeMode('Adapt', ['ValidCard', 'Static'], (P, t, e, s, env) => e.t === 'adapte' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (!t.Adapt) return yield* g(P, t, env);
  const o = forgeDefinis(P, t.Defined || 'Self', env)[0];
  const malgre = o && o.zone === 'champ' && o.marq['+1/+1'] > 0 && statiqueQui(P, 'CanAdapt', (s, src, e) => objetOuRien(P, o, s.ValidCard, src, e));
  if (malgre) poseMarqueurs(P, o, '+1/+1', forgeNombre(P, t.CounterNum || (/^\d+$/.test(t.Adapt) ? t.Adapt : 1), env), env.src);
  else yield* g(P, t, env);
  if (o && o.zone === 'champ') emet(P, {t: 'adapte', id: o.id});
})(FORGE_API.PutCounter.gen);

/* —— La cascade d'Averna ————————————————————————————————————————————————————————— */

formeRemplacementD = (g => function (face, r) {
  const w = r.Event === 'Cascade' && r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'ChangeZone' && w.ChooseFromDefined === 'ReplacedCards.Land' && w.Destination === 'Battlefield' && !w.SubAbility ? 'cascadeTerrain' : g(face, r);
})(formeRemplacementD);
forgeSait('repl', 'Cascade');
forgeSait('param', 'Cascade.ValidPlayer', 'Cascade.ActiveZones', 'Cascade.ReplaceWith', 'Cascade.ReplacementResult');
forgeSait('defini', 'ReplacedCards.Land');
apresExilCascade = (g => function* (P, j, exiles) {
  yield* g(P, j, exiles);
  for (const {src, r} of remplacementsEnJeu(P).filter(x => x.r.forme === 'cascadeTerrain' && x.src.ctrl === j)) {
    const ids = P.joueurs[j].exil.filter(id => exiles.includes(obj(P, id).cid) && estType(obj(P, id), 'land'));
    const pris = yield* choisitCartes(P, j, ids, 1, msg('qv.choisir'), 'cartes', 0);
    const w = forgeSousCapacite(r.face, r.t.ReplaceWith);
    for (const id of pris) yield* metEnJeu(P, id, j, w.Tapped === 'True' ? {engage: true} : {});
  }
})(apresExilCascade);

/* —— Une phase, un sort, une morsure ———————————————————————————————————————————— */

/* World at War : rien ne s'ajoute si la première seconde phase principale est déjà passée. */
FORGE_API.AddPhase.gen = (g => function* (P, t, env) {
  if (t.BeforeFirstPostCombatMainEnd === 'True' && P.fileEtapes && P.fileEtapes.slice(0, P.iEtape).includes('principale2')) return;
  yield* g(P, t, env);
})(FORGE_API.AddPhase.gen);
forgeSait('param', 'AddPhase.BeforeFirstPostCombatMainEnd');

/* Scorching Lava : l'exil ne remplace la mort que si le sort a été amélioré. */
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.ReplaceDyingCondition === 'Kicked' && !conditionForge(P, {Condition: 'Kicked'}, env)) return yield* g(P, {...t, ReplaceDyingDefined: undefined}, env);
  yield* g(P, t, env);
})(FORGE_API.DealDamage.gen);
FORGE_API.DealDamage.prepare = (p => function (t, op) { return (!t.ReplaceDyingCondition || t.ReplaceDyingCondition === 'Kicked') && (!p || p.call(this, t, op)); })(FORGE_API.DealDamage.prepare);
forgeSait('param', 'DealDamage.ReplaceDyingCondition');

/* Sutured Ghoul : la force et l'endurance des cartes qu'il a cousues. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'ExiledWith' || (q !== 'CardPower' && q !== 'CardToughness') || !env.src) return g(P, tete, q, env);
  return ((P.cartes[env.src.cid] || {}).exilees || []).map(id => obj(P, id)).filter(o => o && o.zone === 'exil').reduce((s, o) => s + caracForge(P, o, q), 0);
})(exprEtendue);
forgeSait('expr', 'ExiledWith$CardPower', 'ExiledWith$CardToughness');
/* Les cartes qui entrent en même temps que lui ne sont plus au cimetière quand il choisit : le moteur les a déjà déplacées. */
proprieteDesignee = (g => function (P, o, p, ...r) { return p === 'NotDefinedReplacedSimultaneousETB' || g(P, o, p, ...r); })(proprieteDesignee);
