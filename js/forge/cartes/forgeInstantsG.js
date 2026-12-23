/* =====================================================================
   js/forge/cartes/forgeInstantsG.js — Les instants : un nombre de cibles annoncé

   Lot F101. Certains sorts annoncent X avant de choisir leurs cibles, parce
   que X dit combien en choisir :
   - Waterbender's Restoration : « waterbend {X} … exile X target creatures
     you control » — exactement X cibles ;
   - March of Swirling Mist : « up to X target creatures phase out », et en
     coût facultatif d'exiler des cartes bleues de sa main, deux mana de moins
     chacune.
   Le moteur choisit X après les cibles ; ici, pour ces sorts, X est choisi
   avant (`s.xAnnonce`, lu par `choisitCibles()`, js/jeu/jeuLancer.js). Seuls les
   sorts qui portent `Announce$` sont concernés : les capacités gardent leur
   ordre.
   ===================================================================== */

forgeSait('param', 'ChangeZone.Announce', 'Phases.Announce', 'Phases.AnnounceTitle');

emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  if (t.Announce == null || t.TargetMax == null || /^\d+$/.test(t.TargetMax)) return r;
  const expr = String(face.svars[t.TargetMax] || t.TargetMax);
  if (!/xPaid|^X$/.test(expr)) return r;
  return {...r, xCibles: true, maxExpr: 'X', maxFace: face, ...(t.TargetMin === t.TargetMax ? {minX: true} : {})};
})(emplacementForge);

/* Un sort dont un emplacement de cible se compte en X ? */
function sortXCibles(effet) {
  const l = effet.modes ? [].concat(...effet.modes.options.map(o => o.cibles)) : effet.cibles || [];
  return l.some(sl => sl.xCibles);
}

/* Choisir X avant les cibles : au plus ce que le mana permet, et ce que les cibles légales offrent. */
function* choisitXAvant(P, j, s, d, cout0, nid, autre) {
  const l = d.sort.modes ? [].concat(...d.sort.modes.options.map(o => o.cibles)) : d.sort.cibles;
  const legales = l.filter(sl => sl.xCibles).map(sl => ciblesLegales(P, sl, s, j, d.couleurs)), offertes = Math.max(0, ...legales.map(c => c.length));
  /* « Exactly X targets » : autant que les cibles en offrent, à moins que d'autres modes ne s'en passent. */
  const exact = l.some(sl => sl.xCibles && sl.minX);
  let max = d.cout.x || cout0.x ? maxX(P, j, cout0, {sort: s}) : 30;
  if (aCoutX(autre)) max = Math.min(max, maxXAutre(P, j, s, autre));
  if (exact && !d.sort.modes) max = Math.min(max, offertes);
  const opts = Array.from({length: max + 1}, (_, i) => i);
  if (max === 0) return 0;
  /* L'automate ne compte que ce qu'il voudrait viser : le camp adverse si l'effet nuit, le sien sinon. */
  const nuit = (d.sort.modes ? d.sort.modes.options.flatMap(o => o.ops) : d.sort.ops).some(op => op.hostile && op.slot != null);
  const voulues = Math.max(0, ...legales.map(c => c.filter(x => { const o = typeof x === 'number' ? obj(P, x) : null; return o && o.zone === 'champ' ? (o.ctrl !== j) === nuit : true; }).length));
  const r = yield question(P, j, 'x', opts, {defaut: exact ? Math.min(max, voulues) : max, source: nid});
  return opts[r] || 0;
}

/* —— Exiler des cartes bleues pour payer moins ————————————————————————— */

/* « As an additional cost, you may exile any number of blue cards from your hand » : le nombre, `Y`, n'est pas écrit ; la
   statique est acceptée, et chaque nombre possible devient une façon de lancer le sort. */
function exileFacultatif(t) { return t.Mode === 'RaiseCost' && t.ValidCard === 'Card.Self' && /^ExileFromHand<Y\/([^/>]+)\/[^>]*>$/.test(t.Cost || ''); }
hausseDeCout = (g => function (def) {
  const gardees = def.statiques;
  def.statiques = gardees.filter(s => !(s.s === 'forge' && exileFacultatif(s.t)));
  try { g(def); } finally { def.statiques = gardees; }
  const s = gardees.find(x => x.s === 'forge' && exileFacultatif(x.t));
  if (s) def.exileFacultatif = /^ExileFromHand<Y\/([^/>]+)\/[^>]*>$/.exec(s.t.Cost)[1];
})(hausseDeCout);
forgeSait('param', 'ReduceCost.Secondary', 'RaiseCost.Cost');

variantesEtendues = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  const f = o.def.exileFacultatif;
  if (!f || depuis !== 'main') return;
  const bleues = P.joueurs[j].main.filter(id => id !== o.id && forgeValideObjet(P, obj(P, id), f, o, j, {ctx: {cibles: [], memo: [], memoJ: []}, op: {}}, true)).length;
  for (let n = 1; n <= bleues; n++) {
    const c = coutForge(`ExileFromHand<${n}/${f}/blue cards>`);
    if (c) essaie('exile' + n, avecRemise(coutSort(P, j, o, depuis), 2 * n), autresCout(c.cout));
  }
})(variantesEtendues);

/* La remise d'un sort à X (March of Wretched Sorrow : {X}{B}, deux de moins
   par carte exilée) porte sur tout le générique, X compris : X se choisit,
   puis la remise s'applique. Ôtée du seul générique écrit, elle se perdait. */
function avecRemise(c, n) {
  const sur = Math.min(n, c.generique || 0), r = moinsMana(c, {generique: sur, couleurs: {}});
  return c.x && n > sur ? {...r, remise: n - sur} : r;
}
/* Le solveur, le paiement et le choix du mana voient un coût sans X, déjà remisé. */
const sansRemise = (cout, x) => [{...cout, generique: Math.max(0, (cout.generique || 0) + (cout.x || 0) * (x || 0) - cout.remise), x: 0, remise: 0}, 0];
planPaiement = (g => function (P, j, cout, x, pour) { return cout && cout.remise ? g(P, j, ...sansRemise(cout, x), pour) : g(P, j, cout, x, pour); })(planPaiement);
paieMana = (g => function (P, j, cout, x, pour) { return cout && cout.remise ? g(P, j, ...sansRemise(cout, x), pour) : g(P, j, cout, x, pour); })(paieMana);
manaAChoisir = (g => function (P, j, cout, x) { return cout && cout.remise ? g(P, j, ...sansRemise(cout, x)) : g(P, j, cout, x); })(manaAChoisir);
