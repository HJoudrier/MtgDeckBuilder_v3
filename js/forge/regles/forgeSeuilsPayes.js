/* =====================================================================
   js/forge/regles/forgeSeuilsPayes.js — Des coûts jugés au total, et des statiques d'une carte

   Lot F354.
   - « Tap any number of untapped creatures with total power 10 or greater »
     (Mossbridge Troll) est ce que paie un équipage ; « exile any number of
     historic cards from your graveyard with total mana value 30 or
     greater » (The Capitoline Triad), une collecte d'indices que limite un
     filtre ;
   - « activated abilities of sources with the chosen name cost {2} more »
     (Skyseer's Chariot) ;
   - Galactus attaque l'adversaire dont le total de vie est le plus haut ;
   - Spinerock Tyrant : un éphémère ou un rituel à une seule cible, et la
     flétrissure qu'il prend avec sa copie ;
   - Sandswirl Wanderglyph : ne pas attaquer un joueur retenu, ni ses
     planeswalkers ;
   - Master Chef : les commandants entrent, et font entrer, avec un marqueur
     de plus ;
   - Gandalf : ce qui suit la copie d'un sort, selon qu'elle a eu lieu ;
   - Worldheart Phoenix, Gluttonous Hellkite : au lancement, l'effet promet
     des marqueurs au permanent que le sort deviendra.
   ===================================================================== */

/* —— Les coûts ————————————————————————————————————————————————————————— */

COUTS_B.CollectEvidence = (c, n, p) => { c.indices = n; if (p[1]) c.indicesDesc = descForge(p[1]); return true; };
coutForge = (g => function (txt, ...r) {
  if (typeof txt !== 'string' || !/withTotal(Power|CMC)GE\d/.test(txt)) return g(txt, ...r);
  let equipage = 0;
  const reste = txt.replace(/ExileFromGrave<1\+\/([^/>]+?)\+withTotalCMCGE(\d+)(?:\/[^>]*)?>/, 'CollectEvidence<$2/$1>')
    .replace(/tapXType<Any\/Creature\.Other\+withTotalPowerGE(\d+)(?:\/[^>]*)?>/, (_, n) => { equipage = +n; return ''; }).trim();
  const c = g(reste || '0', ...r);
  if (c && equipage) c.cout.equipage = equipage;
  return c;
})(coutForge);

/* —— Les statiques ————————————————————————————————————————————————————— */

capacitesLisibles = (g => function (t) {
  return g(t) || (/^(ReduceCost|RaiseCost)$/.test(t.Mode) && t.ValidSpell === 'Activated' && !t.Cost && !t.ValidTarget);
})(capacitesLisibles);

const ATTAQUE_PLUS_VIVANT = 'Opponent.lifeEQX';
statiqueTenable = (g => function (t) {
  return g(t.Mode === 'MustAttack' && t.MustAttack === ATTAQUE_PLUS_VIVANT ? {...t, MustAttack: undefined} : t);
})(statiqueTenable);
joueurImpose = (g => function (P, o) {
  const deja = g(P, o);
  if (deja != null) return deja;
  for (const {src, s} of statiquesMode(P, 'MustAttack')) {
    if (s.t.MustAttack !== ATTAQUE_PLUS_VIVANT) continue;
    const env = envStatique(src, s);
    if (!objetOuRien(P, o, s.t.ValidCreature, src, env) || !conditionForge(P, s.t, env)) continue;
    const l = adversaires(P, src.ctrl).filter(j => j !== o.ctrl);
    if (l.length) return l.reduce((a, b) => P.joueurs[b].vie > P.joueurs[a].vie ? b : a);
  }
  return null;
})(joueurImpose);

const CIBLE_UNIQUE_TYPE = /^(Instant|Sorcery)\.singleTarget$/;
const typesUneCible = v => String(v || '').split(',').every(x => CIBLE_UNIQUE_TYPE.test(x.trim()));
saLisible = (g => function (v) { return typesUneCible(v) || g(v); })(saLisible);
saValide = (g => function (P, v, e, s, env) {
  if (!v || !typesUneCible(v)) return g(P, v, e, s, env);
  const types = String(v).split(',').map(x => CIBLE_UNIQUE_TYPE.exec(x.trim())[1].toLowerCase());
  return types.some(ty => e.def.types.includes(ty)) && g(P, 'Spell.singleTarget', e, s, env);
})(saValide);

/* « Player.IsRemembered,Planeswalker.ControlledBy Remembered » : le joueur que l'effet retient, et ses planeswalkers. */
const DEFENSE_RETENUE = 'Player.IsRemembered,Planeswalker.ControlledBy Remembered';
statiqueTenable = (g => function (t) { return g(t.Mode === 'CantAttack' && t.Target === DEFENSE_RETENUE ? {...t, Target: 'Player'} : t); })(statiqueTenable);
defenseurVise = (g => function (P, def, v, src, env) {
  if (v !== DEFENSE_RETENUE) return g(P, def, v, src, env);
  const j = def.j != null ? def.j : (obj(P, def.pw) || {}).ctrl;
  return (src.memoJ || []).includes(j);
})(defenseurVise);

/* —— Master Chef ——————————————————————————————————————————————————————— */

/* Deux remplacements accordés d'un coup aux commandants : le leur, et celui des autres créatures de leur contrôleur. */
const entreeDeChef = (face, t) => t.Mode === 'Continuous' && t.AddReplacementEffect && t.Affected === 'Creature.IsCommander+YouOwn' &&
  t.AddReplacementEffect.split('&').map(n => forgeTable(face.svars[n.trim()] || '')).every(r => {
    const w = r.Event === 'Moved' && r.Destination === 'Battlefield' && /^(Card\.Self|Creature\.Other\+YouCtrl)$/.test(r.ValidCard || '') && forgeSousCapacite(face, r.ReplaceWith);
    return !!w && w.DB === 'PutCounter' && w.CounterType === 'P1P1' && w.ETB === 'True' && !w.CounterNum && !w.SubAbility;
  });
forgeStatique('EntreeDeChef', ['Affected', 'AddReplacementEffect'], () => {});
statiqueForge = (g => function (face, t, jetons) {
  return entreeDeChef(face, t) ? {s: 'forge', t: {...t, Mode: 'EntreeDeChef'}, face, jetons: jetons || {}} : g(face, t, jetons);
})(statiqueForge);
entreAvecPrevu = (g => function (P, id) {
  const l = g(P, id), o = obj(P, id);
  if (!o || !o.def.types.includes('creature')) return l;
  for (const {src} of statiquesMode(P, 'EntreeDeChef')) {
    const chef = x => x.def.types.includes('creature') && !!(P.cartes[x.cid] || {}).cmd && x.prop === src.ctrl;
    const n = (chef(o) ? 1 : 0) + champDe(P, o.ctrl).filter(x => x.id !== o.id && chef(x)).length;
    if (n) l.push({genre: '+1/+1', n});
  }
  return l;
})(entreAvecPrevu);

/* —— Les marqueurs promis à un sort ————————————————————————————————————— */

/* L'effet que le lancement pose sur le sort lui-même : le nombre se compte à ce moment-là, et le sort le porte jusqu'à son arrivée. */
function promesseEntree(t, face) {
  if (!face || !t.ReplacementEffects || t.StaticAbilities || t.Triggers) return null;
  const r = face.svars[String(t.ReplacementEffects).trim()] && forgeTable(face.svars[String(t.ReplacementEffects).trim()]);
  if (!r || r.Event !== 'Moved' || r.ValidCard !== 'Card.EffectSource' || r.Destination !== 'Battlefield') return null;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'PutCounter' && w.ETB === 'True' && w.Defined === 'ReplacedCard' && genreMarqueur(w.CounterType) ? w : null;
}
FORGE_API.Effect.prepare = (p => function (t, op) {
  op.promesse = promesseEntree(t, op.face);
  return !!op.promesse || p.call(this, t, op);
})(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  const w = env.op.promesse, o = w && env.src && obj(P, env.src.id);
  if (!w) return yield* g(P, t, env);
  if (!o || o.zone !== 'pile') return;
  const n = forgeNombre(P, w.CounterNum || 1, env);
  if (n > 0) (o.marqueursPromis = o.marqueursPromis || []).push({genre: genreMarqueur(w.CounterType), n});
})(FORGE_API.Effect.gen);
entreAvecPrevu = (g => function (P, id) {
  const l = g(P, id), o = obj(P, id);
  return o && o.marqueursPromis ? [...l, ...o.marqueursPromis] : l;
})(entreAvecPrevu);

/* —— La copie d'un sort, et ce qui suit ————————————————————————————————— */

/* « If you do, those spells gain wither » (Spinerock Tyrant) : l'original flétrit, et la copie, qui a la même source, avec lui.
   « … copy that spell, and each opponent draws a card. Otherwise, you draw a card » (Gandalf) : seul compte qu'il y ait eu copie. */
function suiteDeCopie(t, face) {
  const a = t.RememberNewCard === 'True' && t.SubAbility && forgeSousCapacite(face, t.SubAbility);
  if (!a) return null;
  if (a.DB === 'Pump') return a.Defined === 'TriggeredCard & Remembered' && a.KW === 'Wither' && a.PumpZone === 'Stack' && !a.NumAtt ? 'fletrit' : null;
  const b = a.SubAbility && forgeSousCapacite(face, a.SubAbility);
  return b && [a, b].every(x => x.DB === 'Draw' && x.ConditionDefined === 'Remembered' && x.ConditionPresent === 'Card' && /^EQ[01]$/.test(x.ConditionCompare || '')) ? 'compte' : null;
}
FORGE_API.CopySpellAbility.prepare = (p => function (t, op) {
  op.suite = suiteDeCopie(t, op.face);
  return p.call(this, op.suite ? {...t, RememberNewCard: undefined} : t, op);
})(FORGE_API.CopySpellAbility.prepare);
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  if (!env.op.suite) return yield* g(P, t, env);
  const id = env.ctx.evt && env.ctx.evt.id, o = id != null && obj(P, id);
  if (!o || o.zone !== 'pile') return;
  if (env.op.suite === 'fletrit') { o.defBase = o.defBase || o.def; o.def = {...o.def, params: {...o.def.params, fletri: true}}; P.ver++; }
  const n = P.pile.length;
  yield* g(P, t, env);
  if (env.op.suite === 'compte' && P.pile.length > n) (env.ctx.memo = env.ctx.memo || []).push(id);
})(FORGE_API.CopySpellAbility.gen);
/* La suite est déjà donnée au sort : la pompe de Forge, qui cherche la copie sur la pile, n'a plus rien à faire. */
FORGE_API.Pump.prepare = (p => function (t, op) {
  if (t.PumpZone === 'Stack' && t.Defined === 'TriggeredCard & Remembered' && t.KW === 'Wither') { op.dejaFletri = true; return true; }
  return !p || p.call(this, t, op);
})(FORGE_API.Pump.prepare);
FORGE_API.Pump.gen = (g => function* (P, t, env) { if (!env.op.dejaFletri) yield* g(P, t, env); })(FORGE_API.Pump.gen);
