/* =====================================================================
   js/forge/cartes/forgeRaresF.js — Lots F322 et F323 : des filtres et des quantités
   que le moteur ne savait pas juger

   - F322 : une force paire ou impaire (Kianne, Zimone's Hypothesis) ; blessé
     ce tour par une source d'un certain genre (Shelob, Aegar) ; bloqueur ou
     bloqué de moindre force (No Quarter) ; lancé en tissant (Scarlet
     Spider) ; a combattu ce tour (Boxing Ring) ; véhicule dont la source
     fait l'équipage (Balthier and Fran) ; une aura qui irait sur la
     créature retenue (Sovereigns of Lost Alara).
   - F323 : ce qui dépend du nombre de cibles d'un sort (Fireball,
     Firestorm, Hinata, Battlefield Thaumaturge).
   ===================================================================== */

/* —— F322 : les filtres —————————————————————————————————————————————— */

/* La source d'une blessure telle qu'elle était en l'infligeant : « by a Spider you controlled » se juge à ce
   moment-là, même si l'araignée est morte ou a changé de camp depuis. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'degatsObjet' && e.source != null) {
    const o = obj(P, e.id), s = obj(P, e.source) || P.lkis.get(e.source);
    if (o && s) {
      if (!o.blesseParEtats || o.blesseParEtats.tour !== P.tour) o.blesseParEtats = {tour: P.tour, l: []};
      o.blesseParEtats.l.push(s.lki ? s : instantane(P, s));
    }
  }
})(noteHistorique);
/* Le dernier état connu d'une créature morte garde qui l'avait blessée. */
instantane = (g => function (P, o) {
  const r = g(P, o);
  if (o.blesseParEtats) r.blesseParEtats = o.blesseParEtats;
  return r;
})(instantane);

/* Deux créatures qui se battent se blessent l'une l'autre, fût-ce de zéro : c'est là que se note le combat singulier. */
FORGE_API.Fight.gen = (g => function* (P, t, env) {
  P.enDuel = (P.enDuel || 0) + 1;
  try { yield* g(P, t, env); } finally { P.enDuel--; }
})(FORGE_API.Fight.gen);
infligeDegats = (g => function (P, src, cible, n, combat, ...r) {
  if (P.enDuel && src && cible && cible.j == null) { src.combatTour = P.tour; cible.combatTour = P.tour; }
  return g(P, src, cible, n, combat, ...r);
})(infligeDegats);

familleProp = (g => p => /^!?DamagedBy[A-Z]/.test(p) && forgeFiltre(p.replace(/^!?DamagedBy/, '').replace(/;/g, ',')).every(a => teteConnue(a.tete) && a.props.every(x => FORGE_SAIT.filtre.has(g(x)))) ? 'DamagedBy' : g(p))(familleProp);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  switch (p) {
    case 'powerEven': return ((c.force || 0) & 1) === 0;
    case 'powerOdd': return ((c.force || 0) & 1) === 1;
    case 'webSlinged': return o.varianteLance === 'toile';
    case 'FoughtThisTurn': return !!P && o.combatTour === P.tour;
    /* Au choix des cibles, l'évènement attend dans `P.evtCible` (js/forge/cartes/forgeArtefactsD.js). */
    case 'SharesCMCWith TriggeredCard': { const x = P ? objetEvt(P, {evt: (env && env.ctx && env.ctx.evt) || P.evtCible}) : null; return !!x && mvDe(x) === mvDe(o); }
    case 'CrewedBySourceThisTurn': return !!P && !!src && !!o.equipagePar && o.equipagePar.tour === P.tour && o.equipagePar.ids.includes(src.id);
    case 'CanEnchantRemembered': return !!P && !!o.def.aura && memoObjets(P, env).some(h => h.zone === 'champ' && correspondBase(P, h, o.def.aura, o, ctrl));
  }
  const m = /^DamagedBy([A-Z].*)$/.exec(p);
  if (m) {
    const b = o.blesseParEtats;
    return !!P && !!b && b.tour === P.tour && b.l.some(s => forgeValideObjet(P, s, m[1].replace(/;/g, ','), src, ctrl, env));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* L'équipage d'un véhicule : qui s'est engagé pour lui ce tour. */
paieEquipage = (g => function* (P, j, o, n) {
  const avant = new Set(champDe(P, j).filter(x => x.engage).map(x => x.id));
  const r = yield* g(P, j, o, n);
  if (!o.equipagePar || o.equipagePar.tour !== P.tour) o.equipagePar = {tour: P.tour, ids: []};
  champDe(P, j).forEach(x => { if (x.engage && !avant.has(x.id)) o.equipagePar.ids.push(x.id); });
  return r;
})(paieEquipage);

/* No Quarter : « blocked by a creature with lesser power », « blocks a creature with lesser power » — les deux forces
   se comparent au moment du blocage. */
FORGE_MODES.AttackerBlockedByCreature = (j => (P, t, e, s, env) => {
  const a = t.ValidBlocker === 'LessPowerThanAttacker', b = t.ValidCard === 'LessPowerThanBlocker';
  if (!a && !b) return j(P, t, e, s, env);
  if (!j(P, {...t, ...(a ? {ValidBlocker: 'Creature'} : {ValidCard: 'Creature'})}, e, s, env)) return false;
  const att = obj(P, e.id), blq = obj(P, e.bloqueur);
  return !!att && !!blq && (a ? car(P, blq).force < car(P, att).force : car(P, att).force < car(P, blq).force);
})(FORGE_MODES.AttackerBlockedByCreature);

forgeSait('filtre', 'powerEven', 'powerOdd', 'webSlinged', 'FoughtThisTurn', 'SharesCMCWith TriggeredCard', 'CrewedBySourceThisTurn', 'CanEnchantRemembered',
  'OwnedBy TriggeredCardOwner', 'LessPowerThanAttacker', 'LessPowerThanBlocker',
  /* Les blocages du tour savent déjà ces deux filtres pour n'importe quel genre (js/forge/cartes/forgeInstantsE.js). */
  ...['Creature.Blue', 'Zombie'].flatMap(f => ['blockedValidThisTurn ' + f, 'blockedByValidThisTurn ' + f]));

/* —— F323 : par cible ————————————————————————————————————————————————— */

/* Les cibles d'un lancement en cours, sans compter deux fois la même. */
const ciblesPrises = effets => {
  const cle = c => typeof c === 'object' ? 'j' + c.j : c;
  return [...new Map([].concat(...effets.map(ef => [].concat(...ef.cibles))).map(c => [cle(c), c])).values()];
};

/* « Spells you cast cost {1} less to cast for each target they have » (Hinata), « for each creature it targets »
   (Battlefield Thaumaturge) : le nombre de cibles n'est connu qu'une fois prises. */
const PAR_CIBLE = /^TargetedObjectsDistinct\$(?:Amount|Valid (.+))$/;
function coutsParCible(P, j, o, cibles) {
  let n = 0;
  for (const {src, s} of statiquesEnJeu(P)) {
    const t = s.t;
    if (s.s !== 'forge' || !t || (t.Mode !== 'ReduceCost' && t.Mode !== 'RaiseCost') || t.Relative !== 'True') continue;
    const m = PAR_CIBLE.exec(s.face.svars[t.Amount] || '');
    if (!m || (t.Activator === 'You' && j !== src.ctrl) || (t.Activator === 'Opponent' && j === src.ctrl)) continue;
    if (t.ValidCard && !forgeValideDef(o.def, t.ValidCard, src.ctrl, j, o.id, P, src, zoneDeLancement(o), envCout(src, s))) continue;
    const env = envCout(src, s);
    if (!conditionForge(P, t, env)) continue;
    const k = cibles.filter(c => !m[1] || (typeof c !== 'object' && forgeValideObjet(P, obj(P, c), m[1], src, src.ctrl, env))).length;
    n += t.Mode === 'ReduceCost' ? k : -k;
  }
  return n;
}
reductionParCibles = (g => function (P, j, o, effets) { return g(P, j, o, effets) + coutsParCible(P, j, o, ciblesPrises(effets)); })(reductionParCibles);
/* De quoi proposer le sort : une cible au moins le réduira d'autant. */
reductionPossible = (g => function (P, j, o) {
  let n = g(P, j, o);
  if (!o.def.sort || !(o.def.sort.cibles || []).some(sl => sl.min > 0)) return n;
  const sl = o.def.sort.cibles.find(x => x.min > 0), l = ciblesLegales(P, sl, o, j, o.def.couleurs);
  if (l.length) n += Math.max(...l.map(c => coutsParCible(P, j, o, [c])));
  return n;
})(reductionPossible);
forgeSait('expr', 'TargetedObjectsDistinct$Amount', 'TargetedObjectsDistinct$Valid', 'TargetedObjects$Amount');

/* Firestorm (« discard X cards », X cibles) : X n'est pas à choisir, c'est le nombre de cibles déjà prises.
   Fireball : l'argent des cibles au-delà de la première n'est plus à mettre dans X. */
prepareEffets = (g => function* (P, j, src, effet, couleurs, opts) {
  const r = yield* g(P, j, src, effet, couleurs, opts);
  if (r && src && !src.lki && src.zone === 'pile') P.lancementVise = {id: src.id, n: ciblesPrises(r).length};
  return r;
})(prepareEffets);
const xParCible = d => !!d.sort && (d.sort.ops || []).some(op => op.t && op.t.XParCible === 'True');
choisitXAutre = (g => function* (P, j, o, c, max, source) {
  if (o && o.zone === 'pile' && xParCible(o.def) && P.lancementVise && P.lancementVise.id === o.id) return P.lancementVise.n;
  return yield* g(P, j, o, c, max, source);
})(choisitXAutre);
maxX = (g => function (P, j, cout, pour) {
  const v = P.lancementVise, o = v && obj(P, v.id);
  if (!o || o.zone !== 'pile' || !o.def.strive || !o.def.cout.x || v.n < 2 || P.pile.some(it => it.id === o.id)) return g(P, j, cout, pour);
  let c = cout;
  for (let k = 1; k < v.n; k++) c = sommeMana(c, o.def.strive);
  return g(P, j, c, pour);
})(maxX);

/* « Divided evenly, rounded down, among any number of targets » : la part de chacune, une fois écartées celles qui ne sont plus légales. */
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.DivideEvenly !== 'RoundedDown') return yield* g(P, t, env);
  const n = ciblesForge(P, env, false).length;
  if (n) yield* g(P, {...t, DivideEvenly: undefined, NumDmg: String(Math.floor(forgeNombre(P, t.NumDmg, env) / n))}, env);
})(FORGE_API.DealDamage.gen);
forgeSait('param', 'DealDamage.DivideEvenly', 'DealDamage.XParCible');
forgeValeurs('DealDamage.DivideEvenly', ['RoundedDown']);
