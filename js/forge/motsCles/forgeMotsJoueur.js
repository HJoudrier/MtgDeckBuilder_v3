/* =====================================================================
   js/forge/motsCles/forgeMotsJoueur.js — Les mots-clés qu'une statique donne à un joueur

   Lot F331. `Mode$ Continuous | Affected$ Player | AddKeyword$ …` : Forge
   range sous des mots-clés de joueur des règles entières. Le moteur les
   acceptait sans les jouer — un Winter Orb laissait tout se dégager. Ici :
   - `UntapAdjust:Land:1` (Winter Orb, Static Orb, Smoke), et
     `OnlyUntapChosen:…` (Storage Matrix) ;
   - `CantSearchLibrary`, `LimitSearchLibrary`, et la phrase d'Ashiok ;
     `IgnoreEffectCost$ 2` (Leonin Arbiter) : payer pour chercher ce tour-ci ;
   - `Protection:…` sur un joueur (Runed Halo, Absolute Virtue) ;
   - `PayLifeInsteadOf:B` (K'rrik), lu par js/forge/regles/forgeVieOuMana.js ;
   - `Piracy`, l'écho gratuit de Thick-Skinned Goblin, et la répartition des
     dégâts par le défenseur (Defensive Formation).

   Un mot-clé de joueur que rien ne tient rend désormais la carte partielle.
   ===================================================================== */

const CLES_JOUEUR = [/^UntapAdjust:[\w.]+:\d+$/, /^OnlyUntapChosen:[\w,]+$/, /^(?:Cant|Limit)SearchLibrary$/, /^PayLifeInsteadOf:B$/, /^Protection(?::| from everything$)/,
  /^Piracy$/, /^(?:Hexproof|Shroud)$/, /^Spells and abilities you control can't cause you to search your library\.$/,
  /^You may pay 0 rather than pay the echo cost for permanents you control\.$/, /^You assign combat damage of each creature attacking you\.$/];
const viseJoueur = t => /^(?:You|Player|Opponent)\b/.test(t.Affected || '');
const motsAccordes = t => String(t.AddKeyword || '').split('&').map(k => k.trim()).filter(Boolean);
statiqueTenable = (g => function (t) {
  if (t.Mode === 'Continuous' && t.AddKeyword && viseJoueur(t) && !motsAccordes(t).every(k => CLES_JOUEUR.some(re => re.test(k)))) return false;
  return g(t);
})(statiqueTenable);

/* Les mots-clés de ce genre que ce joueur a en ce moment : `[{x, mot}]`, `x` la statique qui le donne. */
function clesJoueur(P, j, genre) {
  const r = [];
  for (const x of statiquesMode(P, 'Continuous')) {
    const t = x.s.t;
    if (!t.AddKeyword || !viseJoueur(t)) continue;
    const mots = motsAccordes(t).filter(k => genre.test(k));
    if (!mots.length) continue;
    const env = envStatique(x.src, x.s);
    if (forgeValideJoueur(P, j, t.Affected, x.src.ctrl, env) && conditionForge(P, t, env)) mots.forEach(mot => r.push({x, mot}));
  }
  return r;
}

/* —— Le dégagement compté ———————————————————————————————————————————— */

/* « Players can't untap more than one land during their untap steps » : le joueur actif choisit avant que rien ne se
   dégage. Plusieurs limites se cumulent, chacune sur ce que la précédente a laissé. */
function* choixDegagement(P) {
  const j = P.actif, limites = clesJoueur(P, j, /^UntapAdjust:/), types = clesJoueur(P, j, /^OnlyUntapChosen:/);
  if (!limites.length && !types.length) return;
  P.retenus = new Set();
  const encore = () => champDe(P, j).filter(o => o.engage && !o.exerce && !degagementEmpeche(P, o));
  for (const {x, mot} of types) {
    const l = mot.split(':')[1].split(','), n = l.map(t => encore().filter(o => estType(o, t.toLowerCase())).length);
    const i = yield* choisitUn(P, j, l.map(t => msg('q.type.' + t.toLowerCase())), msg('q.typeDegage'), n.indexOf(Math.max(...n)), x.src.id);
    encore().filter(o => !estType(o, l[i].toLowerCase())).forEach(o => P.retenus.add(o.id));
  }
  for (const {x, mot} of limites) {
    const [, filtre, k] = mot.split(':'), vises = encore().filter(o => forgeValideObjet(P, o, filtre, x.src, x.src.ctrl, null, true));
    if (vises.length <= +k) continue;
    /* La réponse par défaut : le terrain ou la créature qui sert le plus. */
    const cote = o => (o.def.capacites.some(c => c.genre === 'mana') ? 20 : 0) + (estCreature(o) ? car(P, o).force : 0) + (o.def.mv || 0) / 10;
    vises.sort((a, b) => cote(b) - cote(a));
    const pris = yield* choisitCartes(P, j, vises.map(o => o.id), +k, msg('qv.degager'), 'cartes', +k);
    vises.filter(o => !pris.includes(o.id)).forEach(o => P.retenus.add(o.id));
  }
}
degagementEmpeche = (g => function (P, o) { return !!(P.retenus && P.retenus.has(o.id)) || g(P, o); })(degagementEmpeche);
etape = (g => function* (P, e) {
  if (e !== 'degagement' || etapeSautee(P, e) || P.sansDegagement === P.tour) return yield* g(P, e);
  try { yield* choixDegagement(P); yield* g(P, e); } finally { P.retenus = null; }
})(etape);

/* —— Chercher dans une bibliothèque ————————————————————————————————————— */

const PHRASE_SANS_CHERCHE = /^Spells and abilities you control can't cause/;
/* Combien de cartes du dessus ce joueur peut voir en cherchant : aucune, quatre, toutes. Leonin Arbiter se paie pour le tour. */
function* portee(P, j) {
  if (P.causeRes && P.causeRes.ctrl === j && clesJoueur(P, j, PHRASE_SANS_CHERCHE).length) return 0;
  for (const {x} of clesJoueur(P, j, /^CantSearchLibrary$/)) {
    const prix = x.s.t.IgnoreEffectCost, J = P.joueurs[j], cle = x.src.id + ':' + P.tour, c = prix && coutForge(prix);
    if (J.passeArbitre && J.passeArbitre.includes(cle)) continue;
    if (!c || !planPaiement(P, j, c.cout.mana, 0)) return 0;
    const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: questionPayer(prix), source: x.src.id, extra: {saufForge: {contre: true}}});
    if (r !== 1 || !paieMana(P, j, c.cout.mana, 0)) return 0;
    J.passeArbitre = [...(J.passeArbitre || []).filter(k => k.endsWith(':' + P.tour)), cle];
  }
  return clesJoueur(P, j, /^LimitSearchLibrary$/).length ? 4 : Infinity;
}
choisitCartes = (g => function* (P, j, ids, n, texte, q, min) {
  const cle = cleDe(texte), deBiblio = ids.filter(id => { const o = obj(P, id); return o && o.zone === 'bibliotheque'; });
  if (!deBiblio.length || !/^qv\.(chercher|choisirPourAdversaire)$/.test(cle)) return yield* g(P, j, ids, n, texte, q, min);
  /* C'est le propriétaire de la capacité qui cherche, même quand un adversaire désigne les cartes trouvées. */
  const max = yield* portee(P, cle === 'qv.chercher' ? j : obj(P, deBiblio[0]).prop);
  if (max === Infinity) return yield* g(P, j, ids, n, texte, q, min);
  const vues = new Set(max ? [].concat(...P.joueurs.map(J => J.bibliotheque.slice(-max))) : []), reste = ids.filter(id => !deBiblio.includes(id) || vues.has(id));
  return reste.length ? yield* g(P, j, reste, n, texte, q, Math.min(min || 0, reste.length)) : [];
})(choisitCartes);
forgeSait('param', 'Continuous.IgnoreEffectCost');

/* —— Un joueur protégé ——————————————————————————————————————————————— */

/* Cette source se heurte-t-elle à une protection du joueur ? */
function joueurProtegeDe(P, j, s, ctrl) {
  if (!s || s.j != null) return false;
  return clesJoueur(P, j, /^Protection:/).some(({x, mot}) => {
    const v = mot.split(':')[1];
    if (/^Player\.Opponent$/.test(v)) return (s.ctrl != null ? s.ctrl : ctrl) !== j;
    return forgeValideObjet(P, s, v === 'ChosenName' ? 'Card.NamedCard' : v === 'ChosenType' ? 'Card.ChosenType' : v, x.src, x.src.ctrl, null, true);
  });
}
const joueurHors = (P, c, s, ctrl) => !!c && typeof c === 'object' && c.j != null && joueurProtegeDe(P, c.j, s, ctrl);
ciblesLegales = (g => function (P, slot, src, ctrl, couleurs) { return g(P, slot, src, ctrl, couleurs).filter(c => !joueurHors(P, c, src, ctrl)); })(ciblesLegales);
cibleEncoreLegale = (g => function (P, cand, slot, src, ctrl, couleurs) { return !joueurHors(P, cand, src, ctrl) && g(P, cand, slot, src, ctrl, couleurs); })(cibleEncoreLegale);
degatsApresPrevention = (g => function (P, src, cible, n, combat) { return joueurHors(P, cible, src, src.ctrl) ? 0 : g(P, src, cible, n, combat); })(degatsApresPrevention);

/* —— Les terrains des autres, l'écho, la répartition —————————————————————— */

/* Piracy : « you may tap lands you don't control for mana. Spend this mana only to cast spells ». */
sourcesMana = (g => function (P, j, pour) {
  const r = g(P, j, pour);
  if (!pour || !pour.sort || !(P.effets || []).length || !clesJoueur(P, j, /^Piracy$/).length) return r;
  return r.concat(...vivants(P).filter(J => J.i !== j).map(J => g(P, J.i, pour).filter(s => { const o = obj(P, s.id); return o && o.zone === 'champ' && estType(o, 'land') && !s.vie && !s.sac; })));
})(sourcesMana);

OPS.echo = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx);
  if (s && !s.lki && s.echoDu && clesJoueur(P, ctx.ctrl, /echo cost/).length) { s.echoDu = false; return; }
  yield* g(P, op, ctx);
})(OPS.echo);

repartition = (g => function* (P, a, bs, force, cible) {
  if (!cible || cible.j == null || !clesJoueur(P, cible.j, /^You assign combat damage/).length) return yield* g(P, a, bs, force, cible);
  P.assigneur = cible.j;
  try { return yield* g(P, a, bs, force, cible); } finally { P.assigneur = null; }
})(repartition);
repartitDegats = (g => function* (P, j, ...r) { return yield* g(P, P.assigneur != null ? P.assigneur : j, ...r); })(repartitDegats);
