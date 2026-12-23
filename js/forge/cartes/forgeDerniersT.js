/* =====================================================================
   js/forge/cartes/forgeDerniersT.js — La téléportation, le contrat, les masques et les commandants de rechange

   Lot F372, et sa suite dans js/forge/cartes/forgeDerniersU.js :
   - Scotty, Marooned : accorder « beam me up », et l'interdire à un permanent ;
   - Summitfest Closing Ceremony : une carte qui écoute de n'importe quelle zone ;
   - Tazri : le mana des couleurs d'une créature, si elle a une autre capacité ;
   - Miss Highwater : copier ce que laisse un joueur qui a perdu ;
   - You're in Command : changer de commandant en cours de partie ;
   - Roalesk : une créature au hasard, camouflée, à retourner pour {G/U} ;
   - Effluence Devourer, Central Elevator // Promising Stairs.
   ===================================================================== */

FORGE_REECRITURES.push(
  /* Scotty : la phase principale est une condition comme une autre. */
  [/^(S:Mode\$ Continuous \| Affected\$ Instant\.YouOwn,Sorcery\.YouOwn \| AffectedZone\$ Graveyard \| AddKeyword\$ Beam me up \| Condition\$) PlayerTurn \| Phases\$ Main1,Main2/m, '$1 MaPhasePrincipale'],
  [/^(S:Mode\$ CantBeBeamedUp \| ValidCard\$ Card\.Self) \| ValidSA\$ Spell\.KeywordSource/m, '$1'],
  [/^T:Mode\$ SpellCast \| ValidCard\$ Instant\.Other,Sorcery\.Other \|.*TriggerZones\$ Hand,Library,Graveyard,Exile,Stack \|.*Execute\$ TrigIntensify\b.*$/m, 'K:Covercast'],
  [/^(SVar:Mana:AB\$ ManaReflected \| Cost\$ T \| Valid\$ Defined\.Self \| ColorOrType\$ Color \| ReflectProperty\$ Is) \| RestrictValid\$ Activated\.Creature\+inZoneBattlefield \| IsPresent\$ Card\.Self\+hasAbility Activated\.otherAbility/m, '$1 | SiAutreCapacite$$ True'],
  /* Miss Highwater : l'effet tient tant que le joueur a son contrat, ce que le déclencheur lit lui-même. */
  [/^(SVar:DBEffect:DB\$ Effect \| RememberObjects\$ TriggeredTarget \| Triggers\$ LoseGameTrigger),ExileEffect/m, '$1'],
  [/^(SVar:LoseGameTrigger:Mode\$ LosesGame \| ValidPlayer\$ Player\.IsRemembered)/m, '$1+counters_GE1_Contract'],
  [/^(SVar:TrigCopy:DB\$ CopyPermanent \| Defined\$) TriggeredLastStateBattlefieldLKICopy\.Creature\+ControlledBy TriggeredPlayer,Artifact\+ControlledBy TriggeredPlayer/m, '$1 BiensPerdus'],
  [/^SVar:ExileEffect:Mode\$ Always \|.*CheckDefinedPlayer\$ Player\.IsRemembered\+counters_EQ0_Contract.*\n/m, ''],
  [/^SVar:TrigRandom:AB\$ NameCard \| Cost\$ X \|.*ValidCards\$ Creature\.cmcEQX.*$/m, 'SVar:TrigRandom:DB$$ DuplicataMasque'],
  /* Effluence Devourer : le jeton naît au champ, et la carte exilée est celle qui a la capacité. */
  [/^(SVar:ABToken:AB\$ Token \| Cost\$ 2 ExileFromGrave<1\/CARDNAME> .*)\| Destination\$ Exile \| EffectZone\$ Command /m, '$1'],
  [/^(SVar:TrigEffect:DB\$ Animate \|.*\| Defined\$) TriggeredCard( \| Abilities\$ ABToken\b)/m, '$1 CarteSacrifiee$2'],
  [/^SVar:X:Exiled\$CardPower$/m, 'SVar:X:Count$$CardPower'],
  [/^(SVar:DBDemote:DB\$ AlterAttribute \| Defined\$) ValidAll Card\.YouOwn\+!IsRemembered\+IsCommander/m, '$1 AutresCommandants'],
  [/\bRoom\.doesNotShareNameWith Room\.YouCtrl\b/g, 'Room.nomDeSalleNeuf']
);

/* —— Beam me up —————————————————————————————————————————————————————————— */

FORGE_CONDITIONS.MaPhasePrincipale = (P, env) => P.actif === env.ctrl && /^principale[12]$/.test(P.etape);
/* Sans coût imprimé, celui de la carte (`motNormalise()`, comme le flashback accordé). */
motNormalise = (g => function (k, cout) { return k === 'Beam me up' ? 'Beam me up:' + cout : g(k, cout); })(motNormalise);
forgeStatique('CantBeBeamedUp', ['ValidCard'], () => {});
/* La créature renvoyée pour « beam me up » ne doit pas être clouée au sol (Scotty lui-même, Marooned). */
motCleForge = (g => function (def, k, face, jetons) {
  const ok = g(def, k, face, jetons);
  if (ok && /^Beam me up:/.test(k)) def.flashbackAutre = {renvoie: {n: 1, desc: descForge('Creature.YouCtrl+teleportable')}};
  return ok;
})(motCleForge);

/* —— Une carte qui écoute de partout ————————————————————————————————————— */

/* « Covercast » : où que soit la carte, un éphémère ou un rituel lancé pour cinq manas ou plus l'intensifie. Son intensité se garde sur la carte. */
emet = (g => function (P, e) {
  if (e.t === 'lance' && !P.essai && e.def && (e.def.types.includes('instant') || e.def.types.includes('sorcery'))) {
    const depense = Object.values(manaDepenseDe(obj(P, e.id)) || {}).reduce((a, b) => a + b, 0);
    if (depense >= 5) for (const o of objetsPartout(P)) {
      const k = P.cartes[o.cid];
      if (o.id === e.id || o.prop !== e.joueur || !k.def.params || !k.def.params.covercast) continue;
      k.intensite = intensiteDe(P, o) + 1;
      jn(P, 'jn.intensite', {carte: k.def.nom, n: k.intensite});
    }
  }
  return g(P, e);
})(emet);
const DRAPEAUX_T = {Covercast: 'covercast', 'Space sculptor': 'sculpteur'};
motCleForge = (g => function (def, k, face, jetons) {
  if (!DRAPEAUX_T[k]) return g(def, k, face, jetons);
  def.params[DRAPEAUX_T[k]] = true;
  return true;
})(motCleForge);
forgeSait('kw', ...Object.keys(DRAPEAUX_T));

/* —— Le mana de Tazri ———————————————————————————————————————————————————— */

capaciteForge = (g => function (def, face, t, jetons) {
  if (t.SiAutreCapacite !== 'True') return g(def, face, t, jetons);
  const {SiAutreCapacite, ...reste} = t, n = def.capacites.length;
  if (!g(def, face, reste, jetons)) return false;
  def.capacites.slice(n).forEach(k => { k.siAutre = true; k.restreint = 'Activated.Creature+inZoneBattlefield'; });
  return true;
})(capaciteForge);
forgeSait('param', 'ManaReflected.SiAutreCapacite');
/* « Only if this creature has another activated ability » : une seconde capacité de Tazri en est une autre. */
activationInterdite = (g => function (P, j, o, k) {
  if (k.siAutre) {
    const l = capacitesDe(P, o).filter(x => /^(activee|mana|loyaute)$/.test(x.genre) && !x.zone);
    if (l.length < 2) return true;
  }
  return g(P, j, o, k);
})(activationInterdite);
manaReflete = (g => function (P, j, o, k) {
  return k.siAutre ? car(P, o).couleurs.slice() : g(P, j, o, k);
})(manaReflete);

/* —— Ce que laisse un joueur ————————————————————————————————————————————— */

/* Le joueur qui perd emporte tout ce qu'il possède : on retient ses créatures et ses artefacts avant qu'il parte. */
elimine = (g => function (P, j, raison) {
  if (!P.joueurs[j].elimine) (P.biensPerdus = P.biensPerdus || {})[j] = champDe(P, j).filter(o => estCreature(o) || estType(o, 'artifact')).map(o => instantane(P, o));
  return g(P, j, raison);
})(elimine);

/* « A player who doesn't have a contract counter » : les marqueurs d'un joueur, comptés comme ceux d'un permanent. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const m = /^counters_(GE|LE|GT|LT|EQ|NE)(\d+)_(\w+)$/.exec(p);
  return m ? compareForge((P.joueurs[j].marqueurs || {})[genreMarqueur(m[3])] || 0, m[1], +m[2]) : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

/* —— Changer de commandant ——————————————————————————————————————————————— */

forgeSait('param', 'AlterAttribute.IncludeAllComponentCards');
FORGE_API.AlterAttribute.gen = (g => function* (P, t, env) {
  if (t.Attributes !== 'Commander') return yield* g(P, t, env);
  const retire = t.Activate === 'False';
  for (const o of objetsForge(P, t, env).filter(x => x && x.j == null && !x.lki)) {
    const J = P.joueurs[o.prop], k = P.cartes[o.cid];
    J.commandants = (J.commandants || []).filter(cid => cid !== o.cid);
    if (!retire) { J.commandants.push(o.cid); (J.taxe = J.taxe || {})[o.cid] = 0; }
    k.cmd = o.cmd = !retire;
    P.ver++;
  }
})(FORGE_API.AlterAttribute.gen);

/* —— Roalesk ————————————————————————————————————————————————————————————— */

/* Les noms des cartes dont l'appareil a le script, avec leurs types et leur valeur de mana : une seule lecture par état du dépôt. */
let CARTES_SCRIPTS = null;
function cartesDesScripts() {
  if (CARTES_SCRIPTS && CARTES_SCRIPTS.taille === FORGE.textes.size) return CARTES_SCRIPTS.l;
  const l = [], mv = new Map();
  FORGE.textes.forEach((txt, ch) => {
    if (ch.startsWith('jetons/')) return;
    const lit = re => ((re.exec(txt) || [])[1] || '').trim(), nom = lit(/^Name:(.*)$/m), cout = lit(/^ManaCost:(.*)$/m);
    if (!nom) return;
    if (!mv.has(cout)) mv.set(cout, !cout || cout === 'no cost' ? 0 : coutMana(cout.split(/\s+/).map(x => '{' + x + '}').join('')).total);
    l.push({nom, types: lit(/^Types:(.*)$/m), mv: mv.get(cout)});
  });
  l.sort((a, b) => a.nom < b.nom ? -1 : 1);
  CARTES_SCRIPTS = {taille: FORGE.textes.size, l};
  return l;
}

/* « You may pay {X}. If you do, conjure a duplicate of a random creature card with mana value X. Cloak it. » */
forgeEffet('DuplicataMasque', [], function* (P, t, env) {
  const j = env.ctrl;
  let max = 0;
  while (max < 16 && planPaiement(P, j, coutMana(`{${max + 1}}`), 0)) max++;
  const parValeur = new Map();
  cartesDesScripts().filter(c => /\bCreature\b/.test(c.types) && c.mv >= 1 && c.mv <= max).forEach(c => { if (!parValeur.has(c.mv)) parValeur.set(c.mv, []); parValeur.get(c.mv).push(c.nom); });
  const choix = [0, ...[...parValeur.keys()].sort((a, b) => a - b)];
  if (choix.length < 2) return;
  const x = choix[yield* choisitUn(P, j, choix.map(String), msg('q.payerX'), choix.length - 1, env.ctx.source)];
  if (!x || !paieMana(P, j, coutMana(`{${x}}`), 0)) return;
  const noms = parValeur.get(x), def = defNommee(noms[entierHasard(P.rng, noms.length)]);
  if (!def) return;
  const o = conjure(P, j, def);
  jn(P, 'jn.conjure', {jo: P.joueurs[j].nom, carte: def.nom});
  env.ctx.memo = [o.id];
  yield* FORGE_API.Cloak.gen(P, {Defined: 'Remembered', RememberCloaked: 'True'}, env);
  env.ctx.memo.map(id => obj(P, id)).filter(c => c && c.faceCachee).forEach(c => { c.retourneGU = true; });
  env.ctx.memo = [];
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* « {G/U}: Turn this creature face up » : une façon de plus de se retourner, la moins chère. */
const COUT_GU = coutMana('{G/U}');
const retourneGUPossible = (P, j, o) => !!o && !!o.retourneGU && !!o.faceCachee && o.ctrl === j && !resteCachee(P, o) && !!planPaiement(P, j, COUT_GU, 0, {retourne: o});
retournable = (g => function (P, j, o) { return !!g(P, j, o) || retourneGUPossible(P, j, o); })(retournable);
retourne = (g => function* (P, j, a) {
  const o = obj(P, a.id);
  if (!retourneGUPossible(P, j, o)) return yield* g(P, j, a);
  if (!paieMana(P, j, COUT_GU, 0, {retourne: o})) return false;
  retourneFace(P, o);
  if (P.suitesRemp && P.suitesRemp.length) yield* joueSuitesRemplacement(P);
  return true;
})(retourne);

/* —— Les portes ouvertes ————————————————————————————————————————————————— */

/* Une Room au champ n'a que les noms de ses portes ouvertes ; ailleurs, elle a les deux. */
function nomsDePortes(P, o) {
  const k = P.cartes[o.cid], d = (k && k.def.dos) || null, tous = [...new Set([...k.def.nom.split(' // '), ...(d ? [d.nom.split(' // ').pop()] : [])])];
  if (o.zone !== 'champ' || !d || o.def === k.roomOuverte) return tous;
  return o.def === d ? [tous[tous.length - 1]] : o.def === k.def ? [tous[0]] : o.def.nom.split(' // ');
}
const portesDe = (P, j) => new Set([].concat(...champDe(P, j).filter(o => o.def.sousTypes.includes('room')).map(o => nomsDePortes(P, o))));
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Count' && q === 'DistinctUnlockedDoors' ? portesDe(P, env.ctrl).size : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$DistinctUnlockedDoors');
forgeSait('filtre', 'nomDeSalleNeuf', 'teleportable', 'ChosenSector');
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'nomDeSalleNeuf') { if (!P) return false; const n = portesDe(P, ctrl); return !nomsDePortes(P, o).some(x => n.has(x)); }
  if (p === 'teleportable') return !P || !statiquesMode(P, 'CantBeBeamedUp').some(({src: s, s: st}) => forgeValideObjet(P, o, st.t.ValidCard, s, s.ctrl, envStatique(s, st)));
  if (p === 'ChosenSector') return !!P && !!src && o.secteur != null && o.secteur === choixDe(P, src).secteur;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
definisEtendus = (g => function (P, v, env) {
  if (v === 'AutresCommandants') return [...P.objets.values()].filter(o => o.prop === env.ctrl && P.cartes[o.cid].cmd && !(env.ctx.memo || []).includes(o.id));
  /* La carte telle qu'elle est maintenant, et non le souvenir du permanent sacrifié. */
  if (v === 'CarteSacrifiee') { const l = ((env.ctx && env.ctx.evt) || {}).lki; return l ? [...P.objets.values()].filter(o => o.cid === l.cid) : []; }
  if (v === 'BiensPerdus') return (P.biensPerdus || {})[((env.ctx && env.ctx.evt) || {}).joueur] || [];
  return g(P, v, env);
})(definisEtendus);
forgeSait('defini', 'BiensPerdus', 'AutresCommandants', 'CarteSacrifiee');
