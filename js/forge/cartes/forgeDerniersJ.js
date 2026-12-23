/* =====================================================================
   js/forge/cartes/forgeDerniersJ.js — Ce qu'une seule carte demandait encore, VIII

   Lot F367, les coûts et les dés :
   - un jet qu'un marqueur corrige (Xenosquirrels), des jets gardés sur la
     carte et relancés (Centaur of Attention), « au hasard » entendu où que
     le hasard tombe (Chira, All In) ;
   - un X borné par le bas ou par le haut quand il n'est pas du mana (Baba
     Lysaga, Corpseweft), un X payé en noir ou en rouge (Soul Burn), une
     couleur différente pour chacun (Emblazoned Golem), des artefacts exilés
     dont la valeur totale fait X (Fabrication Foundry), du mana offert en
     plus pour des marqueurs (Chorus of the Conclave).
   Simplification : la correction de Xenosquirrels se propose sur un jet
   seul, pas sur plusieurs dés lancés ensemble.
   ===================================================================== */

FORGE_REECRITURES.push(
  /* Baba Lysaga : « up to three permanents » borne le X, et la réponse se compte aux sacrifiés. */
  [/^(A:AB\$ LoseLife \| Cost\$ T Sac<X\/Permanent> \|.*?) \| AnnounceType\$ ChooseNumber \| Min\$ 0 \| Max\$ 3 \|/m, '$1 | XMax$$ 3 |'],
  [/^(A:AB\$ LoseLife \| Cost\$ T Sac<X\/Permanent> \|.*?) \| NumCards\$ 3 \|/m, '$1 |'],
  [/^SVar:X:Count\$ChosenNumber$(?=[^]*^SVar:Y:Sacrificed\$CardTypes$)/m, 'SVar:X:Count$$xPaid'],
  /* La cible se juge sur X : il s'annonce avant elle, et ce plafond, que rien n'atteint, le demande. */
  [/ Exile<1\+\/Artifact\.Other\+withTotalCMCEQX\/[^>]*> \| Announce\$ X \|/, ' Exile<1+/Artifact.Other+withTotalCMCEQX/> | XMax$$ 99 |'],
  [/^(T:Mode\$ BecomesTargetOnce \|.*)\| ValidCause\$ Card\.YouCtrl \| Random\$ True/m, '$1| ValidSource$$ Card.YouCtrl | Random$$ True']
);

/* —— Les dés ————————————————————————————————————————————————————————————— */

const CLES_DITES = {
  'After you roll a die, you may remove a +1/+1 counter from Xenosquirrels. If you do, increase or decrease the result by 1.': 'corrigeDe',
  'As an additional cost to cast creature spells, you may pay any amount of mana. If you do, that creature enters with that many additional +1/+1 counters on it.': 'manaEnMarqueurs',
  'Spend only colored mana on X. No more than one mana of each color may be spent this way.': 'xArcEnCiel'
};
motCleForge = (g => function (def, k, ...r) {
  if (!CLES_DITES[k]) return g(def, k, ...r);
  def.params[CLES_DITES[k]] = true;
  return true;
})(motCleForge);
forgeSait('kw', ...Object.keys(CLES_DITES));

modifieJet = (g => function* (P, j, total, faces) {
  let n = yield* g(P, j, total, faces);
  for (const o of champDe(P, j).filter(x => x.def.params && x.def.params.corrigeDe)) {
    while (((o.marq || {})['+1/+1'] || 0) > 0) {
      const i = yield* choisitUn(P, j, [msg('qv.laisser'), '+1', '-1'], msg('q.corrigerDe', {carte: o.def.nom, n}), 0, o.id);
      if (!i) break;
      o.marq['+1/+1']--; P.ver++;
      emet(P, {t: 'marqueurRetire', id: o.id, genre: '+1/+1', n: 1});
      jn(P, 'jn.dePasse', {carte: o.def.nom, de: n, a: n + (i === 1 ? 1 : -1)});
      n += i === 1 ? 1 : -1;
    }
  }
  return n;
})(modifieJet);

/* Les résultats que la carte garde, et ceux qu'elle relance. */
const plusFrequent = l => { const n = {}; (l || []).forEach(x => { n[x] = (n[x] || 0) + 1; }); return +Object.keys(n).reduce((a, b) => n[b] > (n[a] || 0) ? b : a, 0); };
FORGE_API.RollDice.gen = (g => function* (P, t, env) {
  if (t.StoreResults !== 'True' && t.RerollResults !== 'True') return yield* g(P, t, env);
  const o = env.src && obj(P, env.src.id), faces = forgeNombre(P, t.Sides || 6, env);
  if (!o || (t.RerollResults && !(o.jets || []).length)) return;
  let lesquels = Array.from({length: t.RerollResults ? 0 : forgeNombre(P, t.Amount || 1, env)}, (_, i) => i);
  if (t.RerollResults) {
    const garde = plusFrequent(o.jets), mieux = o.jets.map((x, i) => i).filter(i => o.jets[i] !== garde);
    const r = yield question(P, env.ctrl, 'modes', o.jets.map(String), {min: 0, max: o.jets.length, multi: true, defaut: mieux, texte: msg('q.relancer'), source: o.id,
      extra: {options: o.jets.map(x => ({texte: String(x), ops: []})), prefere: mieux[0] || 0}});
    lesquels = Array.isArray(r) ? r : [r].filter(i => i >= 0);
  }
  if (!lesquels.length) return;
  const jets = lesquels.map(() => 1 + entierHasard(P.rng, faces));
  o.jets = t.RerollResults ? o.jets.slice() : [];
  lesquels.forEach((i, k) => { o.jets[i] = jets[k]; });
  P.ver++;
  jn(P, 'jn.lanceDes', {jo: P.joueurs[env.ctrl].nom, n: jets.length, jets: jets.join(', ')});
  emet(P, {t: 'de', joueur: env.ctrl, n: jets.reduce((s, x) => s + x, 0), faces, nb: jets.length, max: Math.max(...jets)});
})(FORGE_API.RollDice.gen);
forgeSait('param', 'RollDice.StoreResults', 'RollDice.RerollResults');
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'MaxSameStoredRolls') { const l = (env.src && env.src.jets) || [], v = plusFrequent(l); return l.filter(x => x === v).length; }
  if (tete === 'Count' && (q === 'xColorPaid B')) {
    const s = env.src || {}, d = s.manaSort || (s.lance && s.lance.mana) || {}, noirs = (s.def && s.def.cout && s.def.cout.couleurs.B) || 0;
    return Math.min(env.ctx.x || 0, Math.max(0, (d.B || 0) - noirs));
  }
  if (tete === 'Sacrificed' && q === 'CardTypes') return new Set([].concat(...(env.ctx.sacrifies || (env.ctx.coutPaye || {}).sacrifies || []).map(o => o.types || o.def.types))).size;
  if (tete === 'ExiledCards' && q === 'Amount') return forgeDefinis(P, 'ExiledCards', env).length;
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$MaxSameStoredRolls', 'Count$xColorPaid', 'Sacrificed$CardTypes', 'ExiledCards$Amount');

/* —— Au hasard ——————————————————————————————————————————————————————————— */

/* Un évènement où le sort a choisi le dit : la défausse, les cibles, les modes. */
let auSort = 0;
emet = (g => function (P, e) { return g(P, auSort && (e.t === 'defausse' || (e.t === 'cible' && auSort-- > 0)) ? {...e, hasard: true} : e); })(emet);
FORGE_API.Discard.gen = (g => function* (P, t, env) {
  if (t.Mode !== 'Random') return yield* g(P, t, env);
  const it = g(P, t, env);
  for (let r = {done: false}, v; ;) {
    auSort = 99;
    try { r = it.next(v); } finally { auSort = 0; }
    if (r.done) return r.value;
    v = yield r.value;
  }
})(FORGE_API.Discard.gen);
emetCibles = (g => function (P, j, src, effets) {
  /* « One or more targets » : la première suffit à déclencher. */
  if ((effets || []).some(ef => (ef.slots || []).some((sl, i) => sl && sl.auHasard && (ef.cibles[i] || []).length))) auSort = 1;
  try { return g(P, j, src, effets); } finally { auSort = 0; }
})(emetCibles);
for (const mode of ['DiscardedAll', 'BecomesTargetOnce', 'FacesDilemma'])
  FORGE_MODES[mode] = (g => (P, t, e, s, env) => (t.Random === 'True' ? e.hasard === true : e.t !== 'dilemme' || !e.hasard) && g(P, t, e, s, env))(FORGE_MODES[mode]);
forgeSait('param', 'DiscardedAll.Random', 'BecomesTargetOnce.Random', 'FacesDilemma.Random');
forgeMode('FlippedCoinOnce', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'piece' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));

/* —— Un X qui n'est pas du mana, borné ——————————————————————————————————— */

forgeSait('param', 'LoseLife.XMax', 'Token.XMin');
activationInterdite = (g => function (P, j, o, k) {
  if (g(P, j, o, k)) return true;
  const mini = xMinDe(k);
  return mini > 0 && k.genre === 'activee' && !(k.cout.mana && k.cout.mana.x) && aCoutX(k.cout) && maxXAutre(P, j, o, k.cout) < mini;
})(activationInterdite);
activeCapacite = (g => function* (P, j, a) {
  const o = a && obj(P, a.id), avant = P.xMinForge;
  P.xMinForge = o ? xMinDe(capacitesDe(P, o)[a.i]) : 0;
  try { return yield* g(P, j, a); } finally { P.xMinForge = avant; }
})(activeCapacite);
choisitXAutre = (g => function* (P, j, o, c, max, source) {
  if (P.xImpose != null) return yield* g(P, j, o, c, max, source);
  /* Exiler des artefacts dont la valeur fait X : seules les sommes qu'on peut faire se proposent. */
  const mini = P.xMinForge || 0, opts = c.exileSomme && c.exileSomme.n === 'X' ? sommesExil(P, j, o, c.exileSomme) : mini ? Array.from({length: Math.max(1, max - mini + 1)}, (_, i) => i + mini) : null;
  if (!opts) return yield* g(P, j, o, c, max, source);
  return opts[(yield question(P, j, 'x', opts, {defaut: opts.length - 1, source}))] || 0;
})(choisitXAutre);

/* Fabrication Foundry : « exile one or more other artifacts you control with total mana value X ». */
CHAMPS_X.push(['exileSomme', 'n']);
CHAMPS_COUTS_B.push('exileSomme');
coutForge = (g => function (txt) {
  const s = String(txt == null ? '' : txt), m = /\bExile<1\+\/([^/>]+?)\+withTotalCMCEQX\/[^>]*>/.exec(s);
  if (!m) return g(txt);
  const r = g(s.replace(m[0], '').trim() || '0');
  if (r) r.cout.exileSomme = {n: 'X', desc: descForge(m[1])};
  return r;
})(coutForge);
const exilablesSomme = (P, j, o, c) => champDe(P, j).filter(x => correspond(P, x, c.desc, o, j)).map(x => x.id);
function sommesDe(P, ids) {
  const s = new Set();
  ids.forEach(id => { const v = mvDe(obj(P, id)); [...s].forEach(x => s.add(x + v)); s.add(v); });
  return s;
}
const sommesExil = (P, j, o, c) => [...sommesDe(P, exilablesSomme(P, j, o, c))].sort((a, b) => a - b);
coutAutrePossible = (g => function (P, j, o, c) {
  if (!c || !c.exileSomme) return g(P, j, o, c);
  const l = sommesExil(P, j, o, c.exileSomme);
  return (c.exileSomme.n === 'X' ? l.length > 0 : l.includes(c.exileSomme.n)) && g(P, j, o, {...c, exileSomme: undefined});
})(coutAutrePossible);
maxXAutre = (g => function (P, j, o, c) { return c.exileSomme ? Math.max(0, ...sommesExil(P, j, o, c.exileSomme)) : g(P, j, o, c); })(maxXAutre);
paieAutre = (g => function* (P, j, o, c) {
  if (!c || !c.exileSomme) return yield* g(P, j, o, c);
  let reste = c.exileSomme.n;
  const pris = [];
  do {
    const libres = exilablesSomme(P, j, o, c.exileSomme).filter(id => !pris.includes(id));
    const bons = libres.filter(id => { const r = reste - mvDe(obj(P, id)); return r === 0 || (r > 0 && sommesDe(P, libres.filter(x => x !== id)).has(r)); });
    const id = (yield* choisitCartes(P, j, bons, 1, msg('qv.exiler'), 'sacrifice', 1))[0];
    if (id == null) break;
    pris.push(id); reste -= mvDe(obj(P, id));
  } while (reste > 0);
  pris.forEach(id => deplace(P, id, 'exil'));
  return yield* g(P, j, o, {...c, exileSomme: undefined});
})(paieAutre);

/* —— La couleur de X ————————————————————————————————————————————————————— */

LETTRE_XCOULEUR['Black,Red'] = 'BR';
forgeValeurs('StoreSVar.XColor', Object.keys(LETTRE_XCOULEUR));
/* Noir ou rouge : autant de symboles hybrides. */
manaXCouleur = (g => function (c, x) {
  if (!c || !c.xCouleur || c.xCouleur.length < 2 || !c.x) return g(c, x);
  return {...c, x: 0, xCouleur: null, hybrides: [...c.hybrides, ...Array(c.x * (x || 0)).fill(c.xCouleur.split(''))]};
})(manaXCouleur);

/* Une couleur différente pour chaque mana de X : on essaie les lots de couleurs, de X en X. */
function lotsCouleurs(x, de = LETTRES_MANA.filter(k => k !== 'C')) {
  if (!x) return [[]];
  return [].concat(...de.map((k, i) => lotsCouleurs(x - 1, de.slice(i + 1)).map(l => [k, ...l])));
}
const enArcEnCiel = (cout, x, pour) => cout && cout.x && x > 0 && pour && pour.sort && pour.sort.def.params && pour.sort.def.params.xArcEnCiel;
const couleursEnPlus = (c, l) => ({...c, x: 0, couleurs: l.reduce((r, k) => ({...r, [k]: (r[k] || 0) + 1}), c.couleurs)});
planPaiement = (g => function (P, j, cout, x, pour) {
  if (!enArcEnCiel(cout, x, pour)) return g(P, j, cout, x, pour);
  for (const l of lotsCouleurs(x)) { const p = g(P, j, couleursEnPlus(cout, l), 0, pour); if (p) return p; }
  return null;
})(planPaiement);
paieMana = (g => function (P, j, cout, x, pour) {
  if (!enArcEnCiel(cout, x, pour)) return g(P, j, cout, x, pour);
  const l = lotsCouleurs(x).find(y => planPaiement(P, j, couleursEnPlus(cout, y), 0, pour));
  return !!l && g(P, j, couleursEnPlus(cout, l), 0, pour);
})(paieMana);

/* —— Du mana en plus, pour des marqueurs (Chorus of the Conclave) ————————— */

varianteDe = (g => function (P, ...r) {
  const v = g(P, ...r), n = P.manaEnPlus;
  return v && n ? {...v, mana: {...v.mana, generique: v.mana.generique + n, total: v.mana.total + n}} : v;
})(varianteDe);
lanceSort = (g => function* (P, j, a) {
  const o = obj(P, a.id), v = o && !P.manaEnPlus && champDe(P, j).some(x => x.def.params && x.def.params.manaEnMarqueurs) ? varianteDe(P, j, o, a.depuis, a.variante) : null;
  if (!v || !(v.def || o.def).types.includes('creature')) return yield* g(P, j, a);
  const opts = [0];
  while (opts.length < 30 && planPaiement(P, j, {...v.mana, generique: v.mana.generique + opts.length, total: v.mana.total + opts.length}, 0, {sort: o})) opts.push(opts.length);
  const n = opts.length > 1 ? opts[yield question(P, j, 'x', opts, {texte: msg('q.manaEnPlus'), defaut: 0, source: o.id})] || 0 : 0;
  if (!n) return yield* g(P, j, a);
  P.manaEnPlus = n;
  let ok;
  try { ok = yield* g(P, j, a); } finally { P.manaEnPlus = 0; }
  const it = ok && P.pile.slice().reverse().find(x => x.sort && x.ctrl === j), s = it && obj(P, it.id);
  if (s) (s.marqueursPromis = s.marqueursPromis || []).push({genre: '+1/+1', n});
  return ok;
})(lanceSort);
