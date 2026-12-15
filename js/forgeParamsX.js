/* =====================================================================
   js/forgeParamsX.js — Lot F195 : joueurs qui contrôlent le plus, dégâts
   d'une source, et des nombres de plus

   - Le joueur qui contrôle le plus de créatures, de Sorciers ou de terrains
     (Wild Mammoth, Thoughtbound Primoc, Tectonic Hellion) ; celui qui ne
     contrôle aucun Elfe (Thornbow Archer) ; une vérification de joueur
     posée sur un déclencheur (`CheckDefinedPlayer$ Player.…`) ;
   - le défenseur de la source (Stromgald Spy), un joueur blessé par la
     source ce tour, au-delà d'un seuil (Wicked Akuba, Phage) ;
   - le combat : ce qui attaque vous ou vos planeswalkers, les attaquants du
     déclencheur, ce qui bloque une créature retenue, ce qui a blessé un
     joueur au combat ce tour (Wave of Rats), la créature la plus forte
     qu'on contrôle (Triumph of Gerrard) ;
   - une créature blessée par la créature retenue (Runesword), entrée sous
     notre contrôle (Shoreline Scout), de force et d'endurance totales X ;
   - des nombres : premier ou non (Zimone), la taille de la bibliothèque de
     départ, la vie de départ du joueur ciblé, la force de la créature
     engagée en coût (Unerring Sling), les symboles d'une couleur au
     cimetière (Umbra Stalker), la plus petite main, les dés lancés ce tour,
     les dégâts reçus ce tour par la cible, une carte défaussée
     multicolore, la convergence d'un sort déclencheur.
   ===================================================================== */

/* —— Le plus, le moins ——————————————————————————————————————————————— */

/* Combien de permanents d'un type un joueur contrôle (`Creature`, `Wizard`, `Land`). */
function compteType(P, j, type) { return champDe(P, j).filter(o => forgeValideObjet(P, o, type, null, j, null)).length; }

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  let m;
  /* « Controls more creatures than each other player » : `…Only` exige d'être seul en tête. */
  if ((m = /^withMostType(\w+?)(Only)?$/.exec(p))) {
    const n = compteType(P, j, m[1]);
    const autres = vivants(P).filter(J => J.i !== j).map(J => compteType(P, J.i, m[1]));
    return m[2] ? autres.every(x => n > x) : autres.every(x => n >= x);
  }
  if ((m = /^controls([A-Z]\w*)_(GE|LE|GT|LT|EQ|NE)(\d+)$/.exec(p)) && m[1] !== 'Legendary') return compareForge(compteType(P, j, m[1]), m[2], +m[3]);
  /* Les dégâts que la source a infligés à ce joueur ce tour. */
  if ((m = /^wasDealtDamageThisTurnBySource(?: (GE|LE|GT|LT|EQ|NE)(\d+))?$/.exec(p))) {
    const src = env && env.src;
    const n = src ? (((histoire(P).degatsJoueurPar || {})[j] || {})[src.id] || 0) : 0;
    return compareForge(n, m[1] || 'GE', m[2] != null ? +m[2] : 1);
  }
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

noteHistorique = (g => function (P, e) {
  g(P, e);
  const h = histoire(P);
  if (e.t === 'degatsJoueur' && e.source != null) { const d = (h.degatsJoueurPar = h.degatsJoueurPar || {}); plusUn(d[e.joueur] = d[e.joueur] || {}, e.source, e.n || 0); }
  if (e.t === 'de') plusUn(h.des = h.des || {}, e.joueur, 1);
})(noteHistorique);

/* `CheckDefinedPlayer$ Player.withMostTypeCreatureOnly` : un joueur au moins répond. La vérification
   d'origine ne connaît que quelques formes (js/forgeDeclencheursC.js) ; celle-ci passe à côté. */
declencheurForge = (g => function (def, face, t, jetons) {
  if (!t.CheckDefinedPlayer || !/^Player\./.test(t.CheckDefinedPlayer)) return g(def, face, t, jetons);
  const u = {...t, CheckJoueurForge: t.CheckDefinedPlayer};
  delete u.CheckDefinedPlayer;
  return g(def, face, u, jetons);
})(declencheurForge);
conditionForge = (g => function (P, t, env) {
  if (t.CheckJoueurForge && !vivants(P).some(J => forgeValideJoueur(P, J.i, t.CheckJoueurForge, env.ctrl, env))) return false;
  return g(P, t, env);
})(conditionForge);

definisEtendus = (g => function (P, v, env) {
  /* Le défenseur de l'attaquant qu'est la source. */
  if (v === 'DefendingPlayer') {
    const d = P.combat && env.src ? P.combat.attaquants.get(env.src.id) : null, j = d ? defenseurDe(P, d) : null;
    return j != null ? [{j}] : [];
  }
  return g(P, v, env);
})(definisEtendus);

/* —— Le combat, les blessures ———————————————————————————————————————— */

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if ((m = /^DamagedBy (Remembered|RememberedLKI)$/.exec(p))) {
    if (!P || o.blesseTour !== P.tour) return false;
    const memo = new Set([...memoObjets(P, env || {}).map(x => x.id), ...((src && P.cartes[src.cid] && P.cartes[src.cid].memo) || [])]);
    return (o.blessePar || []).some(id => memo.has(id));
  }
  if (p === 'EnteredUnder You') return o.ctrl === ctrl;
  if (p === 'attackingYouOrYourPW') {
    const d = P && P.combat ? P.combat.attaquants.get(o.id) : null;
    return !!d && defenseurDe(P, d) === ctrl;
  }
  if (p === 'TriggeredAttackers') { const e = env && env.ctx && env.ctx.evt; return !!e && (e.ids || [e.id]).includes(o.id); }
  if (p === 'blockingRemembered') {
    if (!P || !P.combat) return false;
    const memo = memoObjets(P, env || {}).map(x => x.id), a = [P.combat.bloqueurs.get(o.id), ...(P.combat.blocsSup.get(o.id) || [])];
    return a.some(id => id != null && memo.includes(id));
  }
  if (p === 'greatestPowerControlledByYou')
    return o.ctrl === ctrl && estCreature(o) && car(P, o).force >= Math.max(...champDe(P, ctrl).filter(estCreature).map(x => car(P, x).force));
  if (p === 'dealtCombatDamageThisTurn Player') return !!P && Object.values(histoire(P).degatsCombatPar || {}).some(l => l.includes(o.id));
  if (p === 'totalPT_EQX' && env && env.face) return (c.force || 0) + (c.endurance || 0) === forgeNombre(P, 'X', env);
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* —— Des nombres ———————————————————————————————————————————————————— */

function estPremier(n) { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }

exprEtendue = (g => function (P, tete, q, env) {
  let k;
  const ctx = env.ctx || {}, src = env.src;
  if (tete === 'TargetedPlayer' && q === 'StartingLife') { const x = ciblesForge(P, env, false).find(y => y && y.j != null); return x ? P.joueurs[x.j].vieDepart || 20 : 0; }
  if (tete === 'Tapped' && q === 'CardPower') { const id = (ctx.engages || [])[0]; return id != null ? caracForge(P, obj(P, id) || P.lkis.get(id), 'CardPower') : 0; }
  if (tete === 'Targeted' && q === 'TotalDamageReceivedThisTurn') {
    const o = ciblesForge(P, env, false).find(y => y && y.j == null);
    return o && o.degatsTour && o.degatsTour.tour === P.tour ? o.degatsTour.l.reduce((s, x) => s + x.n, 0) : 0;
  }
  if (tete === 'Discarded' && /^CardMulticolor\./.test(q)) {
    const d = objetsDeIds(P, ((ctx.coutPaye || (src && src.lance && src.lance.coutPaye) || {}).defausses) || [])[0];
    return siSinon(P, q, !!d && (d.def.couleurs || []).length > 1, env);
  }
  if (tete === 'ThisTargetedPlayer' && (k = /^Valid (.+)$/.exec(q))) {
    const x = ciblesForge(P, env, false).find(y => y && y.j != null);
    return x ? objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, k[1], src, x.j, env)).length : 0;
  }
  if (tete === 'TriggeredCard' && q === 'Converge') { const o = objetEvt(P, ctx); return o ? forgeExpression(P, 'Count$Converge', {...env, src: o}, 1) : 0; }
  if (tete === 'PlayerCountRememberedController' && q === 'Amount') return new Set((ctx.memo || []).map(id => passeOuPresent(P, id)).filter(Boolean).map(o => o.ctrl)).size;
  if (tete === 'PlayerCountPlayers' && (k = /^LowestValidHand (.+)$/.exec(q)))
    return Math.min(...vivants(P).map(J => J.main.map(id => obj(P, id)).filter(o => forgeValideObjet(P, o, k[1], src, J.i, env)).length));
  if (tete !== 'Count') return g(P, tete, q, env);
  /* « Count$IsPrime Y.Z.0 » : Z si Y est premier, 0 sinon. */
  if ((k = /^IsPrime (\w+)\.(\w+)\.(\w+)$/.exec(q))) return estPremier(forgeNombre(P, k[1], env)) ? forgeNombre(P, k[2], env) : forgeNombre(P, k[3], env);
  /* La bibliothèque de départ : les cartes de la partie qui nous appartiennent, hors jetons. */
  if (q === 'YourStartingLibrarySize') return P.cartes.filter(c => c && c.prop === env.ctrl && !c.jeton).length;
  if ((k = /^ChromaInGrave\.(\w+)$/.exec(q)) && LETTRE_COULEUR[k[1]]) return P.joueurs[env.ctrl].cimetiere.reduce((s, id) => s + chromaDe(obj(P, id), LETTRE_COULEUR[k[1]]), 0);
  if (q === 'YouRollThisTurn') return (histoire(P).des || {})[env.ctrl] || 0;
  if ((k = /^LastStateGraveyard (.+)$/.exec(q))) return objetsZone(P, 'cimetiere').filter(o => forgeValideObjet(P, o, k[1], src, env.ctrl, env)).length;
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('filtre', 'DamagedBy Remembered', 'DamagedBy RememberedLKI', 'EnteredUnder You', 'attackingYouOrYourPW', 'TriggeredAttackers', 'blockingRemembered',
  'greatestPowerControlledByYou', 'dealtCombatDamageThisTurn Player', 'totalPT_EQX', 'sharesCreatureTypeWith ValidGraveyard Creature.YouOwn',
  'wasDealtDamageThisTurnBySource', 'wasDealtDamageThisTurnBySource GE10', 'withMostTypeCreatureOnly', 'withMostTypeWizardOnly', 'withMostTypeLand', 'controlsElf_EQ0');
forgeSait('defini', 'DefendingPlayer', 'Player.withMostTypeLand', 'Player.withMostTypeCreatureOnly', 'Player.withMostTypeWizardOnly', 'Player.Opponent+controlsElf_EQ0');
forgeSait('expr', 'TargetedPlayer$StartingLife', 'Tapped$CardPower', 'Targeted$TotalDamageReceivedThisTurn', 'Discarded$CardMulticolor', 'ThisTargetedPlayer$Valid',
  'TriggeredCard$Converge', 'PlayerCountRememberedController$Amount', 'PlayerCountPlayers$LowestValidHand', 'Count$IsPrime', 'Count$YourStartingLibrarySize',
  'Count$ChromaInGrave', 'Count$YouRollThisTurn', 'Count$LastStateGraveyard');
