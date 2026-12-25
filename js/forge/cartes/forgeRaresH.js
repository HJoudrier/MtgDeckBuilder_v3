/* =====================================================================
   js/forge/cartes/forgeRaresH.js — Lots F326 à F328 : des coûts qu'on ne voit qu'une fois

   - F326 : poser un marqueur -1/-1 sur une créature à soi pour payer
     (Lethal Sting), exiler deux cartes d'un même cimetière (Night Soil),
     lancer un dé en payant (Clay Golem).
   - F327 : des mots-clés payés autrement (Freerunning en renvoyant une
     créature, Reconfigure en énergie, Disguise dont le coût baisse), et
     des quantités X là où un nombre s'écrivait (Reinforce, Devour,
     Modular—Sunburst, Scavenge d'une force variable).
   - F328 : l'artisanat. Les matériaux se prennent sur le champ de bataille
     ou au cimetière, et la carte s'en souvient (« the exiled cards used to
     craft it »).
   ===================================================================== */

/* —— F326 : les morceaux de coût ————————————————————————————————————— */

CHAMPS_COUTS_B.push('marqueSur', 'memeCim', 'lanceDe', 'materiaux');
Object.assign(COUTS_B, {
  ExileSameGrave: (c, n, p) => (c.memeCim = {n, desc: descForge(p[1] || 'Card')}),
  /* `RollDice<1/8/X>` : un dé à huit faces, dont le résultat est X. */
  RollDice: (c, n, p) => n === 1 && /^\d+$/.test(p[1] || '') && p[2] === 'X' && (c.lanceDe = {faces: +p[1]})
});
forgeSait('cout', 'ExileSameGrave', 'RollDice');

/* Les cimetières qui ont à eux seuls de quoi payer. */
const cimetieresQuiSuffisent = (P, j, o, m) => porteurs(P, 'cimetiere').map(K => K.cimetiere.filter(id => id !== o.id && correspond(P, obj(P, id), m.desc, o, j))).filter(l => l.length >= m.n);

coutAutrePossibleX = (g => function (P, j, o, c) {
  if (c.marqueSur && !champDe(P, j).some(x => correspond(P, x, c.marqueSur.desc, o, j))) return false;
  if (c.memeCim && !cimetieresQuiSuffisent(P, j, o, c.memeCim).length) return false;
  if (c.materiaux && !materiauxPossibles(P, j, o, c.materiaux)) return false;
  return g(P, j, o, c);
})(coutAutrePossibleX);

paieAutreX = (g => function* (P, j, o, c) {
  yield* g(P, j, o, c);
  if (c.marqueSur) {
    const ids = champDe(P, j).filter(x => correspond(P, x, c.marqueSur.desc, o, j)).map(x => x.id);
    (yield* choisitCartes(P, j, ids, 1, msg('qv.choisir'), 'sacrifice', 1)).forEach(id => poseMarqueurs(P, obj(P, id), c.marqueSur.genre, c.marqueSur.n, o));
  }
  if (c.memeCim) {
    const l = cimetieresQuiSuffisent(P, j, o, c.memeCim), noms = l.map(ids => P.joueurs[obj(P, ids[0]).prop].nom);
    const ids = l[yield* choisitUn(P, j, noms, msg('qv.exilerUnCimetiere'), l.findIndex(x => obj(P, x[0]).prop !== j), o.id)];
    (yield* choisitCartes(P, j, ids, c.memeCim.n, msg('qv.exilerUnCimetiere'))).forEach(id => deplace(P, id, 'exil'));
  }
  if (c.lanceDe) {
    o.jetPaye = 1 + entierHasard(P.rng, c.lanceDe.faces);
    jn(P, 'jn.lanceDe', {jo: P.joueurs[j].nom, n: o.jetPaye});
    emet(P, {t: 'de', joueur: j, n: o.jetPaye, faces: c.lanceDe.faces, nb: 1});
  }
  if (c.materiaux) yield* paieMateriaux(P, j, o, c.materiaux);
})(paieAutreX);
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'JetPaye') return (env.src && env.src.jetPaye) || 0;
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$JetPaye');

/* Greater Gargadon : la capacité s'active depuis l'exil et ôte un marqueur de temps à la carte suspendue ; au dernier,
   elle se lance, comme à l'entretien (js/jeu/jeuVariantes.js). */
FORGE_API.RemoveCounter.gen = (g => function* (P, t, env) {
  const o = env.src && !t.Choices && (!t.Defined || t.Defined === 'Self') ? obj(P, env.src.id) : null;
  if (!o || o.zone !== 'exil' || !o.suspendu || genreMarqueur(t.CounterType) !== 'time') return yield* g(P, t, env);
  const avant = tempsEnExil(P);
  if (!o.temps) return;
  o.temps = Math.max(0, o.temps - forgeNombre(P, t.CounterNum || 1, env)); P.ver++;
  if (!o.temps) P.enAttente.push({src: o.id, ctrl: o.prop, cap: CAP_SUSPENSION, evt: {t: 'etape', etape: P.etape, actif: P.actif}});
  emetTempsRetires(P, avant, env.ctrl);
})(FORGE_API.RemoveCounter.gen);

/* —— F327 : les mots-clés ———————————————————————————————————————————— */

/* L'effet d'une capacité que le mot-clé ne détaille pas, écrite comme Forge l'aurait écrite. */
const effetDe = (face, jetons, svars, texte) => effetForge({...face, svars: {...face.svars, ...svars}}, forgeTable(texte), jetons);

motCleForge = (g => function (def, k, face, jetons) {
  const [tete, ...reste] = k.split(':');
  if (tete === 'Freerunning' && /</.test(k)) {
    const c = coutForge(reste[0]);
    if (!c || c.cout.sacSoi || c.cout.exileSoi || c.cout.engage) return false;
    def.courseLibre = c.cout.mana; def.courseLibreAutre = autresCout(c.cout);
    return true;
  }
  /* « Reconfigure—Pay {2} or {E}{E}{E} » : les deux capacités, une fois par coût. */
  if (tete === 'Reconfigure' && reste.length === 2) {
    const c = coutForge(reste[1]);
    if (!c || !g(def, 'Reconfigure:' + reste[0], face, jetons)) return false;
    def.capacites.push(...def.capacites.filter(x => x.reconfig).map(x => ({...x, cout: {...c.cout}})));
    return true;
  }
  /* Le coût de déguisement baisse d'un mana par carte comptée (Fugitive Codebreaker). */
  if (tete === 'Disguise' && reste.length === 3 && face.svars[reste[1]] != null) {
    if (!g(def, 'Disguise:' + reste[0], face, jetons)) return false;
    def.morph.moins = {v: reste[1], face};
    return true;
  }
  if (tete === 'Reinforce' && reste[0] === 'X') {
    const c = coutForge(reste[1]), effet = c && effetDe(face, jetons, {X: 'Count$xPaid'}, 'DB$ PutCounter | ValidTgts$ Creature | CounterType$ P1P1 | CounterNum$ X');
    if (!effet || autresCout(c.cout)) return false;
    def.capacites.push({genre: 'activee', zone: 'main', texte: 'Reinforce X', cout: {...c.cout, defausseSoi: true}, effet, vitesse: null});
    return true;
  }
  /* « X is this card's power » : la même quantité que celle qui définit sa force en jeu. */
  if (tete === 'Scavenge' && /\*/.test(face.pt || '')) {
    const f = face.s.find(t => t.CharacteristicDefining === 'True' && t.SetPower);
    const c = f && coutForge(reste[0]), effet = c && effetDe(face, jetons, {ForceScav: face.svars[f.SetPower] || f.SetPower}, 'DB$ PutCounter | ValidTgts$ Creature | CounterType$ P1P1 | CounterNum$ ForceScav');
    if (!effet || autresCout(c.cout)) return false;
    def.capacites.push({genre: 'activee', zone: 'cimetiere', vitesse: 'rituel', texte: 'Scavenge ' + reste[0], cout: {...c.cout, exileSoi: true}, effet});
    return true;
  }
  /* « Devour X, where X is the number of creatures devoured this way ». */
  if (tete === 'Devour' && reste[0] === 'X') { if (!g(def, 'Devour:1', face, jetons)) return false; def.devoreCarre = true; return true; }
  if (tete === 'Modular' && reste[0] === 'Sunburst') {
    if (!g(def, 'Modular:1', face, jetons)) return false;
    delete def.entree.marqueurs; delete def.entree.genre;
    return g(def, 'Sunburst', face, jetons);
  }
  if (tete === 'Craft') return artisanatForge(def, reste[0], face) || g(def, k, face, jetons);
  return g(def, k, face, jetons);
})(motCleForge);

variantesMotsClesE = (g => function (P, j, o, depuis, essaie) {
  const a = o.def.courseLibreAutre;
  g(P, j, o, depuis, !a ? essaie : (v, mana, autre, def) => essaie(v, mana, v === 'courseLibre' ? fusionAutres(autre, a) : autre, def));
})(variantesMotsClesE);

/* Le coût réduit se calcule au moment de retourner la carte. */
const morphReduit = (P, j, o) => {
  const m = o.vraieDef.morph, n = m.moins ? forgeNombre(P, m.moins.v, {face: m.moins.face, src: o, ctrl: j, op: {}, ctx: {cibles: [], memo: [], memoJ: []}}) : 0;
  return n ? {...o.vraieDef, morph: {...m, cout: moinsGenerique(m.cout, n), moins: null}} : null;
};
function* avecMorphReduit(P, j, o, f) {
  const d = o && o.vraieDef && o.vraieDef.morph ? morphReduit(P, j, o) : null, avant = d && o.vraieDef;
  if (!d) return yield* f();
  o.vraieDef = d;
  try { return yield* f(); } finally { if (o.vraieDef === d) o.vraieDef = avant; if (o.def === d) { o.def = avant; P.ver++; } }
}
retournable = (g => function (P, j, o) {
  const d = o.faceCachee && o.vraieDef && o.vraieDef.morph ? morphReduit(P, j, o) : null;
  if (!d) return g(P, j, o);
  const avant = o.vraieDef; o.vraieDef = d;
  try { return g(P, j, o); } finally { o.vraieDef = avant; }
})(retournable);
retourne = (g => function* (P, j, a) { return yield* avecMorphReduit(P, j, obj(P, a.id), () => g(P, j, a)); })(retourne);

OPS.devore = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), avant = s && !s.lki && s.def.devoreCarre ? (histoire(P).sacrifies[ctx.ctrl] || 0) : null;
  if (avant == null) return yield* g(P, op, ctx);
  yield* g(P, {...op, n: 0}, ctx);
  const n = (histoire(P).sacrifies[ctx.ctrl] || 0) - avant;
  if (n) poseMarqueurs(P, s, '+1/+1', n * n, s);
})(OPS.devore);

/* —— F328 : l'artisanat —————————————————————————————————————————————— */

/* `3 W ExileCtrlOrGrave<1/Artifact.Other>`, `5 XMin1 ExileCtrlOrGrave<X/Creature.Other>` : chaque morceau, le nombre
   qu'il faut — au moins, pour X — et d'où il vient. */
function artisanatForge(def, txt, face) {
  const mana = [], materiaux = [];
  let min = 1;
  for (const m of String(txt || '').split(/\s+(?![^<]*>)/).filter(Boolean)) {
    if (estManaForge(m)) { mana.push(m); continue; }
    const x = /^XMin(\d+)$/.exec(m), k = /^(ExileCtrlOrGrave|ExileFromGrave)<(\d+|X)\/([^/>]+)(?:\/[^>]*)?>$/.exec(m);
    if (x) { min = +x[1]; continue; }
    if (!k) return false;
    const partage = /\+withSharedCardType/.test(k[3]), filtre = k[3].replace('+withSharedCardType', '');
    if (partage && k[2] !== '2') return false;
    materiaux.push({min: k[2] === 'X' ? min : +k[2], max: k[2] === 'X' ? 99 : +k[2], filtre, partage, champ: k[1] === 'ExileCtrlOrGrave'});
  }
  const c = manaForge(mana);
  if (!c || !materiaux.length || materiaux.some(m => forgeFiltre(m.filtre).some(a => !teteConnue(a.tete)))) return false;
  def.capacites.push({genre: 'activee', vitesse: 'rituel', texte: 'Craft — ' + txt, cout: {mana: c, materiaux, exileSoi: true},
    effet: {ops: [{op: 'artisanat', hostile: false}], cibles: [], modes: null}});
  return true;
}

/* Les cartes qui peuvent servir à un morceau : ses permanents, et son cimetière. */
const candidatsMateriau = (P, j, o, m) => [...(m.champ ? champDe(P, j).map(x => x.id) : []), ...P.joueurs[j].cimetiere]
  .filter(id => id !== o.id && forgeValideObjet(P, obj(P, id), m.filtre, o, j, null, true));
const memeTypeDeCarte = (P, a, b) => typesDe(P, obj(P, a)).some(t => TYPES_PARTAGES.includes(t) && typesDe(P, obj(P, b)).includes(t));

/* Une même carte ne sert qu'à un morceau : on cherche une répartition, morceau par morceau. */
function materiauxPossibles(P, j, o, l, pris = []) {
  if (!l.length) return true;
  const [m, ...suite] = l, c = candidatsMateriau(P, j, o, m).filter(id => !pris.includes(id));
  if (m.partage) return c.some((a, i) => c.slice(i + 1).some(b => memeTypeDeCarte(P, a, b)));
  if (c.length < m.min) return false;
  return !suite.length || (m.min > 1 ? materiauxPossibles(P, j, o, suite, [...pris, ...c.slice(0, m.min)]) : c.some(id => materiauxPossibles(P, j, o, suite, [...pris, id])));
}

function* paieMateriaux(P, j, o, l) {
  const pris = [];
  for (let i = 0; i < l.length; i++) {
    const m = l[i];
    let c = candidatsMateriau(P, j, o, m).filter(id => !pris.includes(id));
    if (m.partage) {
      const [a] = yield* choisitCartes(P, j, c.filter(x => c.some(y => y !== x && memeTypeDeCarte(P, x, y))), 1, msg('qv.exiler'), 'cartes', 1);
      const [b] = yield* choisitCartes(P, j, c.filter(y => y !== a && memeTypeDeCarte(P, a, y)), 1, msg('qv.exiler'), 'cartes', 1);
      pris.push(a, b);
      continue;
    }
    if (m.min === 1 && l.length > 1) c = c.filter(id => materiauxPossibles(P, j, o, l.slice(i + 1), [...pris, id]));
    pris.push(...(yield* choisitCartes(P, j, c, m.max, msg('qv.exiler'), 'cartes', m.min)));
  }
  /* « The exiled cards used to craft it » : celles-ci, et non ce que la face avant aurait exilé. */
  P.cartes[o.cid].exilees = pris.filter(id => id != null).map(id => deplace(P, id, 'exil')).filter(id => id != null);
}

/* Ce que la face arrière lit de ses matériaux. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'ExiledWith' && env.src && (q === 'CardPower' || q === 'Colors')) {
    const l = forgeDefinis(P, 'ExiledWith', env);
    return q === 'CardPower' ? l.reduce((s, o) => s + Math.max(0, caracForge(P, o, 'CardPower') || 0), 0) : new Set([].concat(...l.map(o => o.def.couleurs))).size;
  }
  return g(P, tete, q, env);
})(exprEtendue);
definisEtendus = (g => function (P, v, env) {
  return v === 'ExiledWith.Creature' ? forgeDefinis(P, 'ExiledWith', env).filter(o => o.def.types.includes('creature')) : g(P, v, env);
})(definisEtendus);
forgeSait('expr', 'ExiledWith$CardPower', 'ExiledWith$Colors');
forgeSait('defini', 'ExiledWith.Creature');
