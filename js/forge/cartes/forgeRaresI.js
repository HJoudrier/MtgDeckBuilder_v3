/* =====================================================================
   js/forge/cartes/forgeRaresI.js — Des règles du jeu qu'une carte change seule

   Lot F332 :
   - `TapOrUntapAll` (Turnabout, Faces of the Past), `GameDrawn` (Divine
     Intervention), `CopySpellAbility | SetColor$` (Fork) ;
   - un coût « unless » lu sur une carte désignée : `DefinedCost_ChosenCard`
     (Tariff), `DefinedCost_Remembered_Minus2` (Flash) ;
   - la taxe d'un sort sur ceux qui le visent, depuis la pile (Kaervek's
     Torch) ;
   - `ManaBurn` (Yurlok), `LethalDamageByPower$` (Zilortha),
     `RemoveNonManaAbilities$` par une statique (Blood Sun) ;
   - `GainLife` remplacé par une pioche (Lich, Nefarious Lich) ;
   - `BeginTurn` sauté pour dégager la source (Time Vault) ;
   - `Player.NotedFor…` (Step Between Worlds, Turtles in Time), et
     `RememberedLast` (Not Dead After All) ;
   - les terrains qui produiraient le même mana (Mana Web).
   ===================================================================== */

/* —— Engager ou dégager en bloc ————————————————————————————————————————— */

for (const api of ['TapOrUntapAll', 'TaporUntapAll']) forgeEffet(api, ['ValidCards', 'ValidMessage'], function* (P, t, env) {
  const cible = env.op.slot != null ? ciblesForge(P, env, false).find(x => x.j != null) : null;
  const l = objetsZone(P, 'champ').filter(o => (!cible || o.ctrl === cible.j) && forgeValideObjet(P, o, t.ValidCards, env.src, env.ctrl, env));
  const siens = l.filter(o => o.ctrl === env.ctrl).length * 2 >= l.length;
  const i = yield* choisitUn(P, env.ctrl, [msg('qv.engager'), msg('qv.degager')], msg('q.engagerDegagerTout', {n: l.length}), siens ? 1 : 0, env.ctx.source);
  l.forEach(o => { if (i === 0) engageObjet(P, o); else degageObjet(P, o); });
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

forgeEffet('GameDrawn', [], function* (P) { P.fin = P.fin || {nulle: true, raison: 'effet'}; }, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* La copie est rouge : l'instantané d'où elle inflige et se juge change de couleur. */
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  const n = P.pile.length;
  yield* g(P, t, env);
  if (!t.SetColor) return;
  const couleurs = couleursMots(t.SetColor);
  P.pile.slice(n).filter(x => x.copie).forEach(x => { if (x.lki) x.lki = {...x.lki, def: {...x.lki.def, couleurs}, ...(x.lki.couleurs ? {couleurs} : {})}; x.couleurs = couleurs; });
})(FORGE_API.CopySpellAbility.gen);
forgeSait('param', 'CopySpellAbility.SetColor');
FORGE_API.CopySpellAbility.prepare = (p => function (t, op) { return (!t.SetColor || couleursMots(t.SetColor).length > 0) && (!p || p.call(this, t, op)); })(FORGE_API.CopySpellAbility.prepare);

/* —— Le coût d'une carte désignée ——————————————————————————————————————— */

const COUT_DESIGNE = /^DefinedCost_(ChosenCard|Remembered)(?:_Minus(\d+))?$/;
coutUnless = (g => function (P, v, env) {
  const m = COUT_DESIGNE.exec(String(v || '').trim());
  if (!m) return g(P, v, env);
  const o = forgeDefinis(P, m[1], env).find(x => x && x.j == null && x.def);
  return o && o.def.cout ? {cout: {mana: moinsGenerique(o.def.cout, +(m[2] || 0))}} : null;
})(coutUnless);
forgeSait('cout', 'DefinedCost_ChosenCard', 'DefinedCost_Remembered_Minus2');

/* —— Un sort qui coûte plus cher à viser ———————————————————————————————— */

const taxeDePile = t => t.Mode === 'RaiseCost' && t.ValidTarget === 'Spell.Self' && t.EffectZone === 'Stack' && t.Type === 'Spell' && /^\d+$/.test(t.Amount || '') && !t.Cost;
statiqueTenable = (g => function (t) { return taxeDePile(t) || g(t); })(statiqueTenable);
reductionParCibles = (g => function (P, j, o, effets) {
  let n = g(P, j, o, effets);
  const vises = new Set([].concat(...(effets || []).map(ef => [].concat(...ef.cibles))).filter(c => c != null).map(c => typeof c === 'number' ? c : c.id));
  for (const it of P.pile) {
    const s = vises.has(it.id) && it.id !== o.id ? obj(P, it.id) : null;
    if (s && s.def.statiques) s.def.statiques.forEach(x => { if (x.s === 'forge' && x.t && taxeDePile(x.t)) n -= +x.t.Amount; });
  }
  return n;
})(reductionParCibles);

/* —— Le mana qui brûle ——————————————————————————————————————————————————— */

forgeStatique('ManaBurn', [], () => {});
videReserves = (g => function (P) {
  const brule = statiquesMode(P, 'ManaBurn').length > 0, total = J => LETTRES_MANA.reduce((s, k) => s + J.pool[k], 0);
  const avant = brule ? P.joueurs.map(total) : null;
  g(P);
  if (avant) P.joueurs.forEach((J, i) => {
    const n = J.elimine ? 0 : vieReduite(P, i, avant[i] - total(J), false);
    if (n > 0) { J.vie -= n; emet(P, {t: 'perteVie', joueur: i, n}); jn(P, 'jn.manaBrule', {jo: J.nom, n}); }
  });
})(videReserves);

/* —— Des blessures mortelles à la mesure de la force ——————————————————————— */

forgeSait('param', 'Continuous.LethalDamageByPower', 'Continuous.RemoveNonManaAbilities');
/* Une force nulle ne tue pas d'elle-même : il faut au moins une blessure. */
enduranceLetale = (g => function (P, o) {
  return statiquesMode(P, 'Continuous').some(x => x.s.t.LethalDamageByPower === 'True' && viseForge(P, x.src, x.s, o)) ? Math.max(1, car(P, o).force) : g(P, o);
})(enduranceLetale);

/* —— Le gain de vie changé en pioche ——————————————————————————————————————— */

formeRemplacementC = (g => function (face, r) {
  const f = g(face, r);
  if (f || r.Event !== 'GainLife' || r.ValidSource || (r.ActiveZones && r.ActiveZones !== 'Battlefield')) return f;
  const w = r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith), n = w && String(face.svars[w.NumCards] || w.NumCards || '');
  return w && forgeApi(w) === 'Draw' && w.Defined === 'You' && r.ValidPlayer === 'You' && !w.SubAbility && n === 'ReplaceCount$LifeGained' ? 'vieEnPioche' : null;
})(formeRemplacementC);
/* La pioche attend que ce qui se résout ait fini, comme toute suite d'un remplacement. */
gagneVie = (g => function (P, j, n) {
  const x = n > 0 && !P.joueurs[j].elimine && !vieBloquee(P, j) ? remplacementsPour(P, 'vieEnPioche', j)[0] : null;
  if (!x) return g(P, j, n);
  suiteRemplacement(P, effetForge(x.r.face, {DB: 'Draw', Defined: 'You', NumCards: String(n)}, {}).ops, ctxRemplacement(x.src, null, {j}, n));
})(gagneVie);

/* —— Un tour sauté contre un dégagement ————————————————————————————————————— */

formeRemplacementD = (g => function (face, r) {
  const f = g(face, r);
  if (f || r.Event !== 'BeginTurn' || r.ValidPlayer !== 'You' || r.IsPresent !== 'Card.Self+tapped' || r.Optional !== 'True') return f;
  const w = r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'Untap' && w.Defined === 'Self' && !w.SubAbility ? 'tourContreDegage' : null;
})(formeRemplacementD);
forgeSait('param', 'BeginTurn.ReplaceWith', 'BeginTurn.Optional', 'BeginTurn.IsPresent');
tour = (g => function* (P) {
  const j = P.actif;
  for (const x of remplacementsEnJeu(P).filter(y => y.r.forme === 'tourContreDegage' && y.src.ctrl === j && y.src.engage)) {
    const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.sauterTour', {carte: x.src.def.nom}), source: x.src.id, defaut: 0});
    if (r === 1) { degageObjet(P, x.src); jn(P, 'jn.sauteTour', {jo: P.joueurs[j].nom}); return; }
  }
  yield* g(P);
})(tour);

/* —— Les joueurs notés, le dernier retenu ——————————————————————————————————— */

forgeSait('defini', 'Player.NotedForStargate', 'RememberedLast');
forgeSait('filtre', 'NotedForStargate');
definisEtendus = (g => function (P, v, env) {
  if (v !== 'RememberedLast') return g(P, v, env);
  const m = env.ctx.memo, id = m[m.length - 1], o = id != null ? passeOuPresent(P, suit(P, id) != null ? suit(P, id) : id) : null;
  return o ? [o] : [];
})(definisEtendus);

/* —— Le même genre de mana ————————————————————————————————————————————————— */

/* Ce qu'un terrain pourrait produire, sans regarder s'il est engagé. */
function lettresProduites(P, o) {
  const r = new Set();
  capacitesDe(P, o).forEach(k => { if (k.genre === 'mana' && !k.reflete) (k.options || []).forEach(s => String(s).split('').forEach(l => { if (LETTRES_MANA.includes(l)) r.add(l); })); });
  return r;
}
propObjet = (g => function (P, o, c, p, src, ctrl, env) {
  if (p !== 'canProduceSameManaTypeWith TriggeredCard') return g(P, o, c, p, src, ctrl, env);
  const x = env && forgeDefinis(P, 'TriggeredCard', env)[0], l = x && !x.lki ? lettresProduites(P, x) : null;
  return !!l && o.zone === 'champ' && [...lettresProduites(P, o)].some(k => l.has(k));
})(propObjet);
forgeSait('filtre', 'canProduceSameManaTypeWith', 'canProduceSameManaTypeWith TriggeredCard');
