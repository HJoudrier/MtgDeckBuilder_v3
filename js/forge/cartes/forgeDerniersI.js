/* =====================================================================
   js/forge/cartes/forgeDerniersI.js — Ce qu'une seule carte demandait encore, VII

   Lot F366 :
   - jouer ce qu'on ne pouvait pas : « up to two of those cards » (March of
     Reckless Joy), le premier sort de chacun gratuit (Weftwalking), la main
     d'un adversaire (Sen Triplets), un sort trouvé en cherchant dans sa
     bibliothèque (Panglacial Wurm) ;
   - copier ce qui entrera ensuite (Mystic Reflection), prendre les
     déclencheurs des cartes exilées (The Book of Vile Darkness), donner pour
     toujours un coût à des cartes de sa main (Sarkhan, Wanderer to Shiv) ;
   - la seconde fendue selon le mana dépensé (Shadow the Hedgehog), des
     blessures qu'on ne prévient ni ne détourne (Whippoorwill), un attaquant
     non bloqué qui frappe une créature (Cunning Giant), contrecarrer ce qui
     détruirait un terrain (Equinox).
   Simplifications : la main que Sen Triplets ouvre ne se montre pas hors des
   cartes jouables ; Panglacial Wurm se propose avant la
   recherche, et non pendant.
   ===================================================================== */

FORGE_REECRITURES.push(
  [/^S:Mode\$ Continuous \| Affected\$ Card\.nonLand\+ControlledBy Player\.Active \| MayPlayPlayer\$ Player\.Active \|([^\n]*)AffectedZone\$ All\b/m,
    'S:Mode$$ Continuous | Affected$$ Card.nonLand | MayPlayPlayer$$ Player.Active |$1AffectedZone$$ Hand,Graveyard,Library,Exile,Command'],
  [/Count\$ThisTurnCast_Card\.ControlledBy Player\.Active/, 'Count$$SortsDuJoueurActif'],
  [/STHandRevealed,STCanPlay \| RememberObjects/, 'STCanPlay | RememberObjects'],
  /* Le modèle est retenu tel qu'il est, et vaut pour le prochain lot d'arrivées du tour. */
  [/^A:SP\$ Effect \| ValidTgts\$ Creature\.nonLegendary \|([^\n]*)\| RememberObjects\$ Targeted \| ReplacementEffects\$ ReplaceETB \| Triggers\$ TrigRemove/m, 'A:SP$$ RefletMystique | ValidTgts$$ Creature.nonLegendary |$1'],
  /* « Damage can't be prevented or dealt instead to another » : les deux tiennent à la créature, pas à l'effet. */
  [/StaticAbilities\$ NoRegen,NoPrevent/, 'StaticAbilities$$ NoRegen'],
  [/^SVar:DBRepeatEach:DB\$ RepeatEach \| RepeatTypesFrom\$ ThisTurnCast_Card\.nonCreature\+YouCtrl\+sharesCardTypeWith Remembered[^\n]*$/m, 'SVar:DBRepeatEach:DB$$ UneParType | SubAbility$$ DBRestRandomOrder'],
  /* « You may pay {X} rather than its mana cost, where X is its mana value ». */
  [/^SVar:DragonAltCost:[^\n]*$/m, 'SVar:DragonAltCost:Mode$$ AlternativeCost | ValidSA$$ Spell.Self | EffectZone$$ All | Cost$$ X | XAlternative$$ Count$$CardManaCost']
);

/* —— Jouer d'ailleurs ——————————————————————————————————————————————————— */

/* Une permission bornée à N cartes se compte sur ce qui la donne : l'effet, ou le permanent pour ce tour-ci. */
const limiteMultiple = t => +t.MayPlayLimit > 1;
function permisEpuise(P, x) {
  const k = x.src.permisServi;
  return !!k && (x.src.zone === 'effet' || k.tour === P.tour) && k.n >= +x.s.t.MayPlayLimit;
}
permisDeJouer = (g => function (P, j, o) {
  const x = g(P, j, o);
  return x && limiteMultiple(x.s.t) && permisEpuise(P, x) ? null : x;
})(permisDeJouer);
permisUtilise = (g => function (P, j, o) {
  const x = permisDeJouer(P, j, o);
  if (!x || !limiteMultiple(x.s.t)) return g(P, j, o);
  const k = x.src.permisServi;
  x.src.permisServi = {tour: P.tour, n: (k && (x.src.zone === 'effet' || k.tour === P.tour) ? k.n : 0) + 1};
  P.ver++;
})(permisUtilise);

const MAIN_D_AUTRUI = t => t.MayPlay === 'True' && t.Affected === 'Card.RememberedPlayerOwn' && t.AffectedZone === 'Hand';
statiqueTenable = (g => function (t) {
  return g(MAIN_D_AUTRUI(t) ? {...t, AffectedZone: 'Exile'} : t.MayPlay && limiteMultiple(t) ? {...t, MayPlayLimit: undefined} : t);
})(statiqueTenable);
cartesPermises = (g => function (P, j) {
  const r = g(P, j);
  for (const x of statiquesPermis(P)) {
    if (!MAIN_D_AUTRUI(x.s.t) || x.src.ctrl !== j) continue;
    for (const k of x.src.memoJ || []) if (k !== j) for (const id of P.joueurs[k].main) if (!r.some(y => y.o.id === id)) r.push({o: obj(P, id), depuis: 'main', x});
  }
  return r;
})(cartesPermises);

exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Count' && q === 'SortsDuJoueurActif' ? (P.joueurs[P.actif].sortsTour || []).length : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$SortsDuJoueurActif');

/* Des phrases entières que Forge donne pour mots-clés. */
const PHRASES_CLES = {
  "While you're searching your library, you may cast CARDNAME from your library.": 'lanceEnCherchant',
  'If CARDNAME is unblocked, you may have it assign its combat damage to a creature defending player controls.': 'frappeCreature'
};
motCleForge = (g => function (def, k, ...r) {
  if (!PHRASES_CLES[k]) return g(def, k, ...r);
  def.params[PHRASES_CLES[k]] = true;
  return true;
})(motCleForge);
forgeSait('kw', ...Object.keys(PHRASES_CLES));

/* Panglacial Wurm : lancé de la bibliothèque, à son coût, quand on y cherche. */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  const chez = /Library/.test(t.Origin || '') && !t.Defined && env.op.slot == null && (t.DefinedPlayer ? forgeDefinis(P, t.DefinedPlayer, env).map(x => joueurDe(x))[0] : env.ctrl);
  for (const id of chez === env.ctrl ? P.joueurs[chez].bibliotheque.filter(x => obj(P, x).def.params.lanceEnCherchant) : []) {
    const o = obj(P, id);
    if (!o || !planPaiement(P, chez, coutSort(P, chez, o, 'bibliotheque'), 0, {sort: o})) continue;
    if ((yield question(P, chez, 'oui', ['non', 'oui'], {texte: msg('q.lancerDepuisBib', {carte: o.def.nom}), source: id})) === 1) yield* lanceDepuisEffet(P, chez, o, false);
  }
  return yield* g(P, t, env);
})(FORGE_API.ChangeZone.gen);

/* —— Copier, prendre, donner ———————————————————————————————————————————— */

forgeEffet('RefletMystique', [], function* (P, t, env) {
  const o = ciblesForge(P, env, false).find(x => x && x.j == null);
  if (o) P.reflet = {tour: P.tour, def: o.def, servi: false};
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
const refletVaut = (P, d) => !!P.reflet && P.reflet.tour === P.tour && (d.types.includes('creature') || d.types.includes('planeswalker'));
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id), r = P.reflet;
  if (!o || opts.faceCachee || !refletVaut(P, opts.face || o.def)) return yield* g(P, id, ctrl, opts);
  const face = opts.face || o.def, n = yield* g(P, id, ctrl, {...opts, face: {...r.def}});
  const no = n != null && obj(P, n);
  if (no && no.zone === 'champ') { r.servi = true; no.copie = true; P.ver++; jn(P, 'jn.devientCopie', {carte: face.nom, modele: r.def.nom}); }
  return n;
})(metEnJeu);
entreeJeton = (g => function* (P, o) {
  if (refletVaut(P, o.def)) { P.reflet.servi = true; o.def = {...P.reflet.def}; o.copie = true; P.ver++; }
  return yield* g(P, o);
})(entreeJeton);
/* « The next time one or more enter » : le lot entier, donc jusqu'à ce que le jeu relève ses déclencheurs. */
collecteDeclencheurs = (g => function (P) {
  if (P.reflet && (P.reflet.servi || P.reflet.tour !== P.tour)) P.reflet = null;
  return g(P);
})(collecteDeclencheurs);

FORGE_API.Token.gen = (g => function* (P, t, env) {
  if (!t.AddTriggersFrom) return yield* g(P, t, env);
  const avant = new Set(P.champ), caps = [].concat(...forgeDefinis(P, t.AddTriggersFrom, env).filter(x => x && x.j == null).map(o => o.def.capacites.filter(k => k.genre === 'declenchee')));
  yield* g(P, t, env);
  P.champ.filter(id => !avant.has(id) && obj(P, id).jeton).forEach(id => { const o = obj(P, id); (o.anime = o.anime || []).push({fin: 'jamais', capacites: caps}); });
  P.ver++;
})(FORGE_API.Token.gen);
forgeSait('param', 'Token.AddTriggersFrom');
CHAMPS_LIES.Exile = 'exileChamp';
TEXTE_LIE.exileChamp = ['qv.exiler', 'sacrifice'];

/* Des statiques données pour toujours à des cartes de sa main : elles entrent dans la définition de chacune, qui les lit de partout. */
const statiquesSansFin = (t, face) => {
  if (t.Duration !== 'Perpetual' || t.Zone !== 'Hand' || !t.staticAbilities || t.Abilities || t.Triggers || t.Keywords || t.Power || !face) return null;
  const l = t.staticAbilities.split(',').map(n => face.svars[n.trim()] && statiqueForge(face, forgeTable(face.svars[n.trim()]), {}));
  return l.every(s => s && (s.t.ValidCard === 'Card.Self' || s.t.ValidSA === 'Spell.Self')) ? l : null;
};
FORGE_API.AnimateAll.prepare = (p => function (t, op) { return !!statiquesSansFin(t, op.face) || !p || p.call(this, t, op); })(FORGE_API.AnimateAll.prepare);
FORGE_API.AnimateAll.gen = (g => function* (P, t, env) {
  const l = statiquesSansFin(t, env.face);
  if (!l) return yield* g(P, t, env);
  objetsDesZones(P, t.Zone, t.ValidCards || 'Card', env).forEach(o => refaitCarte(P, o, d => ({statiques: [...d.statiques, ...l]})));
})(FORGE_API.AnimateAll.gen);

/* « For each card type among noncreature spells you've cast this turn, you may put a card of that type into your hand » (Hurkyl). */
forgeEffet('UneParType', [], function* (P, t, env) {
  const types = new Set([].concat(...(P.joueurs[env.ctrl].sortsTour || []).filter(d => !d.types.includes('creature')).map(d => d.types)));
  for (const ty of types) {
    const ids = env.ctx.memo.filter(id => obj(P, id) && obj(P, id).zone === 'bibliotheque' && obj(P, id).def.types.includes(ty));
    for (const id of ids.length ? yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.enMain'), 'cartes', 0) : []) {
      env.ctx.memo.splice(env.ctx.memo.indexOf(id), 1);
      deplace(P, id, 'main');
    }
  }
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* « Choose a card type shared among the exiled cards » (Eye of Ojer Taq). */
FORGE_API.ChooseType.prepare = (p => function (t, op) { return (t.Type === 'Shared' && t.TypesFromDefined === 'ExiledWith') || !p || p.call(this, t, op); })(FORGE_API.ChooseType.prepare);
FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  if (t.Type !== 'Shared') return yield* g(P, t, env);
  const l = forgeDefinis(P, t.TypesFromDefined, env).filter(x => x && x.j == null).map(o => o.def.types);
  const communs = [...new Set([].concat(...l))].filter(ty => l.filter(x => x.includes(ty)).length > 1);
  if (communs.length) choixDe(P, env.src).type = communs[yield* choisitUn(P, env.ctrl, communs.map(x => msg('typeCarte.' + majuscule(x))), msg('q.typeCarte'), 0, env.ctx.source)];
})(FORGE_API.ChooseType.gen);
forgeSait('param', 'ChooseType.TypesFromDefined');

/* —— Combat, blessures, pile —————————————————————————————————————————————— */

const DEGATS_FERMES = "HIDDEN Damage that would be dealt to CARDNAME can't be redirected.";
forgeSait('kwval', DEGATS_FERMES.toLowerCase());
FORGE_API.Pump.prepare = (p => function (t, op) { return p.call(this, t.KW === DEGATS_FERMES ? {...t, KW: undefined} : t, op); })(FORGE_API.Pump.prepare);
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (t.KW !== DEGATS_FERMES) return yield* g(P, t, env);
  objetsForge(P, t, env).filter(o => o && o.zone === 'champ' && !o.lki).forEach(o => o.mods.push({f: 0, e: 0, mots: 0, degatsFermes: true, fin: 'tour'}));
  P.ver++;
})(FORGE_API.Pump.gen);
const degatsFermes = c => !!c && c.j == null && (c.mods || []).some(m => m.degatsFermes);
let cibleFermee = false;
infligeDegats = (g => function (P, src, cible, ...r) {
  const avant = cibleFermee;
  cibleFermee = degatsFermes(cible);
  try { return g(P, src, cible, ...r); } finally { cibleFermee = avant; }
})(infligeDegats);
preventionInterdite = (g => function (...a) { return cibleFermee || g(...a); })(preventionInterdite);
remplacementDegatsVaut = (g => function (P, x, src, c, ...r) {
  if (degatsFermes(c) && ['detourne', 'partage'].includes((chaineDegats(x.r.face, x.r.t.ReplaceWith) || {}).genre)) return false;
  return g(P, x, src, c, ...r);
})(remplacementDegatsVaut);

/* Non bloqué, l'attaquant peut frapper une créature du défenseur plutôt que lui (Cunning Giant) ; un automate garde le joueur, sauf s'il tue plus gros que ses dégâts. */
function* cibleNonBloque(P, a, def, cible) {
  if (!a.def.params.frappeCreature || P.combat.bloque.has(a.id)) return cible;
  const j = def.j != null ? def.j : (obj(P, def.pw) || {}).ctrl, l = j == null ? [] : champDe(P, j).filter(estCreature);
  if (!l.length) return cible;
  const i = yield* choisitUn(P, a.ctrl, [cible ? nomCibleDegats(P, cible) : '—', ...l.map(o => nomAffiche(o.def.nom))], msg('q.ouFrapper', {carte: a.def.nom}), 0, a.id);
  return i > 0 ? l[i - 1] : cible;
}

const FENDUE_PAR_ARTEFACT = 'Card.wasCastByYou+CastSa Spell.ManaFromArtifact';
forgeSait('filtre', 'CastSa Spell.ManaFromArtifact');
const fendParArtefact = t => t.Mode === 'Continuous' && t.Affected === FENDUE_PAR_ARTEFACT && t.AffectedZone === 'Stack' && t.AddKeyword === 'Split second';
statiqueTenable = (g => function (t) { return fendParArtefact(t) || g(t); })(statiqueTenable);
secondeFendue = (g => function (P) {
  return g(P) || P.pile.some(it => {
    const o = it.sort && obj(P, it.id);
    return !!o && ((o.manaDe || {}).artifact || 0) > 0 && statiquesMode(P, 'Continuous').some(x => fendParArtefact(x.s.t) && x.src.ctrl === it.ctrl);
  });
})(secondeFendue);

/* « Counter target spell if it would destroy a land you control » : lu sur les effets du sort, avec ses cibles déjà choisies. */
function detruirait(P, id, valide, env) {
  const it = P.pile.find(x => x.id === id && x.sort);
  if (!it) return false;
  const miens = P.champ.map(x => obj(P, x)).filter(o => forgeValideObjet(P, o, valide, env.src, env.ctrl, env));
  return (it.effets || []).some(ef => ef.ops.some(op => {
    const t = op.t || {}, e = {face: op.face, ctx: {cibles: ef.cibles || [], memo: [], memoJ: [], x: it.x || 0}, src: obj(P, id), ctrl: it.ctrl, op};
    if (op.api === 'DestroyAll') return miens.some(o => forgeValideObjet(P, o, t.ValidCards || 'Permanent', e.src, e.ctrl, e));
    if (op.api !== 'Destroy') return false;
    const vises = op.slot != null ? [].concat((ef.cibles || [])[op.slot] || []) : [];
    return vises.some(v => miens.some(o => o.id === (typeof v === 'object' && v ? v.id : v)));
  }));
}
conditionForge = (g => function (P, t, env) {
  if (t && t.ConditionWouldDestroy && !detruirait(P, (ciblesForge(P, env, false)[0] || {}).id, t.ConditionWouldDestroy, env)) return false;
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Counter.ConditionWouldDestroy');

proprieteDesignee = (g => function (P, o, p, ...r) {
  return p === 'withoutCumulative upkeep' ? !(o.zone === 'champ' ? capacitesDe(P, o) : o.def.capacites).some(k => k.effet && k.effet.ops.some(op => op.op === 'cumul')) : g(P, o, p, ...r);
})(proprieteDesignee);
forgeSait('filtre', 'withoutCumulative upkeep');
