/* =====================================================================
   js/forge/cartes/forgeRaresA.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesZ.js

   Lot F297 : le Radiance qui détruit, dégage ou protège (Leave No Trace,
   Rally the Righteous, Bathe in Light) ; chaque enchantement qui blesse son
   propre contrôleur (Aura Barbs) ; « whenever one or more creatures
   block » (Tide of War) ; les cartes surveillées ce tour (Eye of
   Duskmantle) ; retirer les blessures marquées (Pyramids) ; le joueur qui
   contrôle le plus de créatures (No Witnesses) ; la persistance comme
   filtre (Melira, Sylvok Outcast) ; la destruction remplacée par le
   retrait des marqueurs et des blessures (Dr. McCoy).

   Lot F298 : l'entretien sauté sans carte en main (Gibbering Descent) ; le
   sacrifice payé par l'émergence (Foul Emissary) ; la créature flétrie par
   le coût (Grub) ; entrer en bloquant (Aetherplasm) ; les marqueurs posés
   sur soi par `ValidCards$ Self` (Kardum).

   Lot F299 : le crime commis ce tour comme condition de déclencheur
   (Servant of the Stinger) ; les autres attaquants (Jin Sakai) ; les
   terrains dégagés au début du tour (Power Surge) ; la dévotion du sort
   lancé (Managorger Phoenix) ; la carte du créateur d'un retardé (Desert
   Warfare, Three Dog).
   ===================================================================== */

/* Les autres permanents du même genre que la cible qui partagent une de ses
   couleurs : la cible dit le genre par son propre filtre de ciblage. */
function rayonne(P, t, env, objets) {
  const c = objets[0];
  if (!c || c.j != null || c.zone !== 'champ') return objets;
  const autres = objetsZone(P, 'champ').filter(o => o.id !== c.id && !o.lki && memeCouleur(P, c, o)
    && forgeValideObjet(P, o, t.ValidTgts || 'Creature', env.src, env.ctrl, env));
  return [...new Set([...objets, ...autres])];
}

FORGE_API.Destroy.gen = (g => function* (P, t, env) {
  if (t.Radiance !== 'True') return yield* g(P, t, env);
  detruitForge(P, rayonne(P, t, env, objetsForge(P, t, env, 'Targeted')), t.NoRegen === 'True');
})(FORGE_API.Destroy.gen);

FORGE_API.Untap.gen = (g => function* (P, t, env) {
  if (t.Radiance !== 'True') return yield* g(P, t, env);
  rayonne(P, t, env, objetsForge(P, t, env)).filter(o => o.zone === 'champ' && !o.lki).forEach(o => degageObjet(P, o));
})(FORGE_API.Untap.gen);

/* La protection rayonnante ne passe que par une couleur choisie : le reste
   de la préparation de Protection juge les autres formes. */
FORGE_API.Protection.prepare = (p => function (t, op) {
  if (t.Radiance !== 'True') return p(t, op);
  return !t.Duration && /^(Choice|ChosenColor)$/.test(t.Gains || '');
})(FORGE_API.Protection.prepare);
FORGE_API.Protection.gen = (g => function* (P, t, env) {
  if (t.Radiance !== 'True') return yield* g(P, t, env);
  const objets = rayonne(P, t, env, objetsForge(P, t, env)).filter(o => o.zone === 'champ' && !o.lki);
  const couleurs = yield* couleursProtection(P, t, env);
  objets.forEach(o => { o.protTemp = [...(o.protTemp || []), ...couleurs]; P.ver++; });
})(FORGE_API.Protection.gen);

/* « Each enchantment deals 2 damage to its controller » : l'effet se répète
   pour chaque source désignée, qui devient la source de la capacité le temps
   de sa propre blessure, et donc de son contrôleur ou de ce qu'elle enchante. */
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.RelativeTarget !== 'True' || !t.DamageSource) return yield* g(P, t, env);
  const sources = forgeDefinis(P, t.DamageSource, env).filter(x => x && x.j == null && !x.lki && x.zone === 'champ');
  for (const s of sources) yield* g(P, {...t, DamageSource: undefined, RelativeTarget: undefined}, {...env, src: s, ctrl: s.ctrl});
})(FORGE_API.DealDamage.gen);

/* « Whenever one or more creatures block » : une seule fois quand les
   bloqueurs sont déclarés, qui retient bloqueurs et créatures bloquées. */
forgeMode('BlockersDeclared', [], (P, t, e) => e.t === 'bloqueurs');
forgeDefinis = (g => function (P, val, env) {
  const e = env && env.ctx && env.ctx.evt;
  if (e && e.t === 'bloqueurs' && (val === 'TriggeredBlockers' || val === 'TriggeredAttackers'))
    return (val === 'TriggeredBlockers' ? e.ids : e.attaques).map(id => obj(P, id)).filter(o => o && o.zone === 'champ');
  return g(P, val, env);
})(forgeDefinis);

/* Les cartes surveillées ce tour : qui les a surveillées, et quand. */
regardeForge = (g => function* (P, j, n, cimetiere) {
  const deplaces = yield* g(P, j, n, cimetiere);
  if (cimetiere) (deplaces || []).forEach(id => { const o = obj(P, id); if (o) o.surveille = {j, tour: P.tour}; });
  return deplaces;
})(regardeForge);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'surveilledThisTurn') return !!P && !!o.surveille && o.surveille.tour === P.tour && o.surveille.j === ctrl;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* « Remove all damage marked on it » (Dr. McCoy, Pyramids). */
forgeEffet('HealDamage', [], function* (P, t, env) {
  objetsForge(P, t, env).filter(o => o && o.zone === 'champ' && !o.lki).forEach(o => { o.bless = 0; o.toucheMortel = false; P.ver++; });
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* « Instead remove all +1/+1 counters from it and all damage from it »
   (Dr. McCoy) : deux pas de plus dans la chaîne qu'on sait jouer d'un trait. */
chaineDestruction = (g => function (face, nom) {
  const pas = [];
  for (let n = nom, vus = new Set(); n; ) {
    if (vus.has(n)) return null;
    vus.add(n);
    const w = forgeSousCapacite(face, n), api = w && forgeApi(w), cles = w ? Object.keys(w) : [];
    if (api === 'HealDamage' && w.Defined === 'ReplacedCard' && cles.every(k => /^(DB|Defined|SubAbility|SpellDescription)$/.test(k))) pas.push({genre: 'soigne'});
    else if (api === 'RemoveCounter' && w.Defined === 'ReplacedCard' && w.CounterNum === 'All' && w.CounterType &&
      cles.every(k => /^(DB|Defined|CounterType|CounterNum|SubAbility|SpellDescription)$/.test(k))) pas.push({genre: 'retire', marque: genreMarqueur(w.CounterType)});
    else if (!pas.length) return g(face, nom);
    else return null;
    n = w.SubAbility;
  }
  return pas.length ? pas : null;
})(chaineDestruction);

detruitObjet = (g => function (P, o, sansRegen) {
  const x = o && o.zone === 'champ' && !o.lki ? remplacementDestruction(P, o) : null;
  const chaine = x && CHAINES_DESTRUCTION.get(x.r.t);
  if (!chaine || !chaine.some(p => p.genre === 'soigne' || p.genre === 'retire')) return g(P, o, sansRegen);
  chaine.forEach(p => {
    if (p.genre === 'soigne') { o.bless = 0; o.toucheMortel = false; }
    else if (p.genre === 'retire' && o.marq[p.marque]) { const n = o.marq[p.marque]; o.marq[p.marque] = 0; emet(P, {t: 'marqueurRetire', id: o.id, genre: p.marque, n}); }
  });
  P.ver++;
  return false;
})(detruitObjet);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'withMostTypeCreature') {
    const n = k => champDe(P, k).filter(estCreature).length;
    return n(j) >= Math.max(...P.joueurs.map((J, k) => J.elimine ? 0 : n(k)));
  }
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

MOTS_FILTRE.Persist = 'Persist';

/* « Skip your upkeep step if you have no cards in hand » (Gibbering
   Descent) : l'entretien sauté, sous la condition Hellbent du joueur actif. */
formeRemplacementB = (g => function (r) {
  if (r.Event === 'BeginPhase' && r.Skip === 'True' && r.Phase === 'Upkeep') return 'saute';
  return g(r);
})(formeRemplacementB);
etapeSautee = (g => function (P, e) {
  if (e === 'entretien' && remplacementsEnJeu(P).some(({src, r}) => r.forme === 'saute' && r.t.Phase === 'Upkeep' &&
    (r.t.Hellbent !== 'True' || !P.joueurs[src.ctrl].main.length) &&
    (!r.t.ValidPlayer || forgeValideJoueur(P, P.actif, r.t.ValidPlayer, src.ctrl, envRemplacement(src, r))))) return true;
  return g(P, e);
})(etapeSautee);

/* « When you sacrifice it while casting a spell with emerge » : le
   sacrifice que paie l'émergence se marque sur son évènement. */
paieAutre = (g => function* (P, j, o, c) {
  if (!c || c.sacId == null) return yield* g(P, j, o, c);
  P.sacEmerge = c.sacId;
  try { return yield* g(P, j, o, c); } finally { delete P.sacEmerge; }
})(paieAutre);
noteHistorique = (g => function (P, e) {
  if (e.t === 'sacrifie' && P.sacEmerge != null && e.lki && e.lki.id === P.sacEmerge) e.emerge = true;
  g(P, e);
})(noteHistorique);
FORGE_MODES.Sacrificed = (g => function (P, t, e, s, env) {
  if (t.WhileKeyword === 'Spell.withEmerge' && !e.emerge) return false;
  return g(P, t, e, s, env);
})(FORGE_MODES.Sacrificed);

/* « Create a token that's a copy of the blighted creature » (Grub) : la
   dernière créature sur laquelle la source a posé des marqueurs. */
poseMarqueurs = (g => function (P, o, genre, n, src) {
  const k = g(P, o, genre, n, src);
  if (k > 0 && src && src.j == null && o) src.marquee = {id: o.id, lki: instantane(P, o)};
  return k;
})(poseMarqueurs);
forgeDefinis = (g => function (P, val, env) {
  if (val !== 'CounterPutCards') return g(P, val, env);
  const m = env && env.src && env.src.marquee;
  if (!m) return [];
  const o = obj(P, m.id);
  return [o && o.zone === 'champ' ? o : m.lki];
})(forgeDefinis);

/* « Put a creature card from your hand onto the battlefield blocking that
   creature » (Aetherplasm) : ce qui entre bloque l'attaquant désigné. */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (!t.Blocking) return yield* g(P, t, env);
  const avant = new Set(objetsZone(P, 'champ').map(o => o.id));
  yield* g(P, {...t, Blocking: undefined}, env);
  const a = forgeDefinis(P, t.Blocking, env).find(x => x && x.j == null && x.zone === 'champ');
  const cb = P.combat;
  if (!a || !cb || !cb.attaquants.has(a.id)) return;
  objetsZone(P, 'champ').filter(o => !avant.has(o.id) && estCreature(o) && !cb.bloqueurs.has(o.id)).forEach(b => {
    cb.bloqueurs.set(b.id, a.id);
    (cb.bloquesPar.get(a.id) || cb.bloquesPar.set(a.id, []).get(a.id)).push(b.id);
    cb.bloque.add(a.id); P.ver++;
  });
})(FORGE_API.ChangeZone.gen);

/* « If you've committed a crime this turn » sur un déclencheur (Servant of
   the Stinger) : la condition passe sous une clé propre, que la lecture des
   joueurs cochés de js/forge/regles/forgeDeclencheursC.js ne refuse pas. */
declencheurForge = (g => function (def, face, t, jetons) {
  const m = /^(You|Opponent)\.committedCrimeThisTurn$/.exec(t.CheckDefinedPlayer || '');
  return g(def, face, m ? {...t, CheckDefinedPlayer: undefined, CrimeDe: m[1]} : t, jetons);
})(declencheurForge);
conditionForge = (g => function (P, t, env) {
  if (t.CrimeDe) {
    const qui = t.CrimeDe === 'Opponent' ? adversaires(P, env.ctrl) : [env.ctrl];
    if (!qui.some(j => (P.crimeTour || {})[j] === P.tour)) return false;
  }
  return g(P, t, env);
})(conditionForge);

/* « If no other creatures are attacking that player » (Jin Sakai) : hors
   des attaquants que l'évènement désigne. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'NotDefinedTriggeredAttackers') { const e = env && env.ctx && env.ctx.evt; return !e || !(e.ids || [e.id]).includes(o.id); }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* « The number of untapped lands that player controlled at the beginning
   of this turn » (Power Surge) : relevé là où Sengir relève la vie, avant
   le dégagement du tour suivant. */
noteSortsDuTour = (g => function (P) {
  P.terrainsLibresDebut = P.joueurs.map((J, j) => champDe(P, j).filter(o => estType(o, 'land') && !o.engage).length);
  return g(P);
})(noteSortsDuTour);

/* « Put a flame counter for each {R} in that spell's mana cost »
   (Managorger Phoenix) : les symboles purs et hybrides du sort lancé. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'TriggeredPlayer' && q === 'NumPowerSurgeLands') {
    const j = forgeDefinis(P, 'TriggeredPlayer', env).map(x => x && x.j).find(x => x != null);
    return j == null ? 0 : (P.terrainsLibresDebut || [])[j] || 0;
  }
  const m = tete === 'Count' && /^TriggeredManaCostDevotion\.(\w+)$/.exec(q);
  if (m) {
    const e = env.ctx && env.ctx.evt, o = e && (obj(P, e.id) || e.lki), k = COULEURS_FORGE_LETTRE[m[1]], c = (o && o.def.cout) || {};
    return k ? ((c.couleurs || {})[k] || 0) + (c.hybrides || []).filter(h => String(h).includes(k)).length : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

/* « Put that card onto the battlefield » (Desert Warfare) : la carte
   sacrifiée que retient le créateur du retardé, suivie jusqu'au cimetière. */
forgeDefinis = (g => function (P, val, env) {
  const l = g(P, val, env);
  if (val !== 'Spawner>TriggeredCard') return l;
  const auCimetiere = x => P.joueurs[x.prop].cimetiere.map(id => obj(P, id)).find(o => o && o.cid === x.cid);
  return l.map(x => x && x.j == null && x.lki ? auCimetiere(x) || x : x);
})(forgeDefinis);

/* « When you sacrifice an Aura this way » (Three Dog) : la condition du
   déclencheur réflexe porte sur ce que son coût a sacrifié, et se juge donc
   après le paiement, non avant. */
conditionForge = (g => function (P, t, env) {
  if (env && env.op && env.op.coutInterne && env.op.api === 'ImmediateTrigger' && t === env.op.t && t.ConditionDefined && !env.apresCout) return true;
  return g(P, t, env);
})(conditionForge);
FORGE_API.ImmediateTrigger.gen = (g => function* (P, t, env) {
  if (env.op && env.op.coutInterne && t.ConditionDefined && !conditionForge(P, t, {...env, apresCout: true})) return;
  yield* g(P, t, env);
})(FORGE_API.ImmediateTrigger.gen);

forgeSait('expr', 'TriggeredPlayer$NumPowerSurgeLands', 'Count$TriggeredManaCostDevotion');
forgeSait('param', 'DamageDone.CheckDefinedPlayer', 'Sacrificed.WhileKeyword', 'PutCounter.ValidCards', 'BeginPhase.Hellbent', 'ChangeZone.Blocking', 'Destroy.ActiveZones', 'Destroy.Radiance', 'Untap.Radiance', 'Protection.Radiance', 'DealDamage.RelativeTarget');
forgeSait('filtre', 'NotDefinedTriggeredAttackers', 'surveilledThisTurn', 'withPersist', 'withMostTypeCreature');
forgeSait('defini', 'Player.withMostTypeCreature', 'CounterPutCards', 'Spawner>TriggeredCard', 'Spawner>Sacrificed');
forgeValeurs('Sacrificed.WhileKeyword', ['Spell.withEmerge']);
forgeValeurs('PutCounter.ValidCards', ['Self']);
