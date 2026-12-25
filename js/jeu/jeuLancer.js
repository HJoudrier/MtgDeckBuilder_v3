/* =====================================================================
   js/jeu/jeuLancer.js — Ce qu'un joueur peut faire de sa priorité, et le faire

   Jouer un terrain, lancer un sort, activer une capacité, équiper. La liste
   des actions légales est ce qu'on propose au joueur à chaque priorité ;
   le lancement suit l'ordre de la règle 601.2 — pile, modes, X, cibles,
   coût total, paiement — et un sort qui ne peut pas aller au bout revient
   d'où il vient.
   ===================================================================== */

const PASSE = {k: 'passer'};

function enPhasePrincipale(P, j) {
  return P.actif === j && (P.etape === 'principale1' || P.etape === 'principale2') && !P.pile.length;
}

function estEphemere(def) {
  if (def._eph === undefined) def._eph = def.types.includes('instant') || !!(def.mots & MOT.FLASH);
  return def._eph;
}

/* Le coût total d'un sort : imprimé (ou flashback, ou présage, ou le coût
   `imprime` d'une variante), plus les taxes de tout le monde (Thalia), moins
   les réductions de son lanceur et l'affinité, plus la taxe de commandant. */
function coutSort(P, j, o, depuis, imprime) {
  let cout = imprime || (depuis === 'cimetiere' && o.def.flashback ? o.def.flashback
    : depuis === 'exil' && o.def.presage ? o.def.presage : o.def.cout);
  /* Un coût additionnel en mana qu'une statique impose (js/forge/regles/forgeStatiquesB.js). */
  if (o.def.hausseMana) cout = sommeMana(cout, o.def.hausseMana);
  let plus = 0, moins = 0;
  if (o.def.params.affinite) moins += champDe(P, j).filter(x => correspond(P, x, {forge: o.def.params.affinite}, o, j)).length;
  for (const {src, s} of statiquesEnJeu(P)) {
    if (s.s === 'taxe' && defCorrespond(o.def, s.desc)) plus += s.n;
    if (s.s === 'reduction' && src.ctrl === j && defCorrespond(o.def, s.desc)) moins += s.n;
  }
  if (typeof coutsForge === 'function') { const [p, m] = coutsForge(P, j, o); plus += p; moins += m; }
  if (depuis === 'commandement') plus += 2 * (P.joueurs[j].taxe[o.cid] || 0);
  if (!plus && !moins) return cout;
  const generique = Math.max(0, cout.generique + plus - moins);
  return {...cout, generique, total: cout.total - cout.generique + generique};
}

/* Les emplacements de cible d'un effet ont-ils assez de candidats ? */
function effetCiblable(P, j, src, effet, couleurs) {
  if (!effet) return true;
  if (effet.modes) return effet.modes.options.filter(op => op.cibles.every(sl => ciblesLegales(P, sl, src, j, couleurs).length >= sl.min)).length >= effet.modes.min;
  return effet.cibles.every(sl => assezDeControleurs(P, sl, ciblesLegales(P, sl, src, j, couleurs)).length >= sl.min);
}

/* « Chacune d'un joueur différent » : le nombre de cibles possibles se
   compte en joueurs, pas en créatures. Sans cela, le sort se proposerait
   avec des créatures chez un seul joueur et se résoudrait à moitié. */
function assezDeControleurs(P, sl, l) {
  if (!sl.restr || !sl.restr.parJoueur) return l;
  const vus = new Set();
  return l.filter(c => { const q = typeof c === 'object' ? c.j : (obj(P, c) || {}).ctrl; if (vus.has(q)) return false; vus.add(q); return true; });
}

/* Les candidats en tournante d'un joueur à l'autre : la réponse par défaut
   (les premiers) respecte alors la restriction. */
function enTournante(P, sl, l) {
  if (!sl.restr || !sl.restr.parJoueur) return l;
  const par = new Map();
  l.forEach(c => { const q = typeof c === 'object' ? c.j : (obj(P, c) || {}).ctrl; if (!par.has(q)) par.set(q, []); par.get(q).push(c); });
  const r = [], files = [...par.values()];
  for (let k = 0; r.length < l.length; k++) files.forEach(f => { if (k < f.length) r.push(f[k]); });
  return r;
}

/* Le coût d'activation, hors mana, peut-il être payé ? */
function coutAutrePossible(P, j, o, c) {
  /* X le plus petit, « tous » ce que porte la carte (js/jeu/jeuCoutsX.js). */
  if (aCoutX(c)) c = coutResolu(c, 0, o);
  if (c.engage && !peutEngagerSoi(P, o)) return false;
  if (c.degage && !o.engage) return false;
  if (c.vie && (P.joueurs[j].vie < c.vie || payerVieInterdit(P, j))) return false;
  if (c.sac && champDe(P, j).filter(x => correspond(P, x, c.sac.desc, o, j) && !sacrificeInterdit(P, x, true)).length < c.sac.n) return false;
  if (c.defausse && P.joueurs[j].main.filter(id => id !== o.id && (!c.defausse.desc || correspond(P, obj(P, id), c.defausse.desc, o, j))).length < c.defausse.n) return false;
  if (c.retire && (o.marq[c.retire.genre] || 0) < c.retire.n) return false;
  if (c.engageAutres && champDe(P, j).filter(x => !x.engage && (x.id !== o.id || c.engageAutres.soi) && correspond(P, x, c.engageAutres.desc, o, j)).length < c.engageAutres.n) return false;
  if (c.degageAutres && degageables(P, j, o, c.degageAutres).length < c.degageAutres.n) return false;
  if ((c.sacSoi && (o.zone !== 'champ' || sacrificeInterdit(P, o, true))) || (c.defausseSoi && o.zone !== 'main')) return false;
  const J = P.joueurs[j], compte = (ids, d) => ids.filter(id => id !== o.id && correspond(P, obj(P, id), d, o, j)).length;
  if (c.exileCimetiere && compte(J.cimetiere, c.exileCimetiere.desc) < c.exileCimetiere.n) return false;
  if (c.renvoie && champDe(P, j).filter(x => correspond(P, x, c.renvoie.desc, o, j)).length < c.renvoie.n) return false;
  if (c.revele && compte(J.main, c.revele.desc) < c.revele.n) return false;
  if (c.energie && (J.energie || 0) < c.energie) return false;
  if (c.equipage && !equipagePossible(P, j, o, c.equipage)) return false;
  return !coutSpecial(c) || coutAutrePossibleB(P, j, o, c);
}

/* Les actions légales d'un joueur qui a la priorité. `PASSE` est toujours la
   dernière. */
function actionsLegales(P, j) {
  if (secondeFendue(P)) return [PASSE];
  tientCommun(P, j);
  const J = P.joueurs[j], r = [];
  const rituel = enPhasePrincipale(P, j);
  const terrains = rituel && J.terrainsJoues < terrainsParTour(P, j);
  if (terrains) J.main.forEach(id => {
    const d = obj(P, id).def;
    if (terrainInterdit(P, j, obj(P, id), 'main')) return;
    if (estType(obj(P, id), 'land')) r.push({k: 'terrain', id});
    if (d.dos && d.modeFaces === 'Modal' && d.dos.types.includes('land')) r.push({k: 'terrain', id, variante: 'dos'});
  });
  if (terrains) r.push(...terrainsCaches(P, j));
  champDe(P, j).forEach(o => { if (retournable(P, j, o)) r.push({k: 'retourner', id: o.id}); });
  /* Chaque façon de lancer se juge sur la face qu'elle joue : la face
     arrière d'une carte modale peut être un éphémère, l'avant un terrain. */
  const essaie = (id, depuis, seulement) => {
    const o = obj(P, id);
    variantesSort(P, j, o, depuis).forEach(v => {
      if (seulement && v.variante !== seulement) return;
      const d = v.def || o.def;
      if (d.types.includes('land') || (!rituel && !estEphemere(d) && !/^(sneak|offrande)/.test(v.variante || '') && !flashAccorde(P, j, o, d))) return;
      if (sortInterdit(P, j, o, depuis, d)) return;
      if (d.sort && !effetCiblable(P, j, o, d.sort, d.couleurs)) return;
      if (d.aura && !ciblesLegales(P, {desc: d.aura, min: 1, max: 1}, o, j, d.couleurs).length) return;
      r.push(v.variante ? {k: 'lancer', id, depuis, variante: v.variante} : {k: 'lancer', id, depuis});
    });
  };
  J.main.forEach(id => essaie(id, 'main'));
  /* Un emblème y loge aussi : ce n'est pas une carte, on ne le lance pas. */
  J.commandement.filter(id => !obj(P, id).jeton).forEach(id => essaie(id, 'commandement'));
  J.cimetiere.forEach(id => { if (lancableDuCimetiere(obj(P, id).def, obj(P, id), P)) essaie(id, 'cimetiere'); });
  /* Ce qu'une permission laisse jouer d'ailleurs (js/jeu/jeuPermis.js). */
  cartesPermises(P, j).forEach(({o, depuis}) => {
    if (estType(o, 'land')) { if (terrains && !terrainInterdit(P, j, o, depuis)) r.push({k: 'terrain', id: o.id, depuis}); }
    else essaie(o.id, depuis, 'permis');
  });
  J.exil.forEach(id => { const o = obj(P, id); if ((o.presageTour != null && o.presageTour < P.tour) || o.aventure || exilLancable(P, o, rituel)) essaie(id, 'exil'); });
  r.push(...actionsComplot(P, j, rituel), ...actionsPrepare(P, j, rituel));
  if (P.actif === j || presageTousTours(P, j)) J.main.forEach(id => { if (obj(P, id).def.presage && planPaiement(P, j, coutPresager(P, j), 0, {presage: true})) r.push({k: 'presager', id}); });
  J.main.forEach(id => { if (suspendable(P, j, obj(P, id), rituel)) r.push({k: 'suspendre', id}); });
  /* Les capacités qui s'activent depuis la main (cycle) ou le cimetière. */
  [['main', J.main], ['cimetiere', J.cimetiere], ['commandement', J.commandement], ['exil', J.exil]].forEach(([zone, ids]) => ids.forEach(id => {
    const o = obj(P, id);
    /* Celles qu'on lui a données hors du champ comptent aussi (Frogkin Kidnapper). */
    capacitesDe(P, o).forEach((k, i) => {
      if (k.zone !== zone || k.genre !== 'activee') return;
      if ((k.vitesse === 'rituel' && !rituel) || (k.unefois && P.unefois.has(id + '|a' + i)) || (k.phases && !dansPhases(P, k.phases))) return;
      const kc = capaciteReduite(P, j, o, k);
      if (!coutAutrePossible(P, j, o, kc.cout) || !planPaiement(P, j, kc.cout.mana, 0, {capacite: o, cap: k}) || !effetCiblable(P, j, o, k.effet, o.def.couleurs)) return;
      if (activationInterdite(P, j, o, k)) return;
      r.push({k: 'activer', id, i});
    });
  }));
  for (const id of P.champ) {
    const o = obj(P, id);
    /* « Any player may activate » : la capacité d'un permanent qu'on ne contrôle pas (js/forge/regles/forgeActiveurs.js). */
    const autrui = o.ctrl !== j;
    if (autrui && !capacitesDe(P, o).some(k => activeParAutrui(k, j, o))) continue;
    capacitesDe(P, o).forEach((k, i) => {
      if (autrui && !activeParAutrui(k, j, o)) return;
      if (k.zone || ((k.genre === 'activee' || k.genre === 'loyaute') && activationInterdite(P, j, o, k))) return;
      if (k.phases && !dansPhases(P, k.phases)) return;
      if (k.genre === 'activee') {
        if ((k.vitesse === 'rituel' && !rituel) || (k.unefois && P.unefois.has(id + '|a' + i))) return;
        const kc = capaciteReduite(P, j, o, k);
        if (!coutAutrePossible(P, j, o, kc.cout) || !planPaiement(P, j, kc.cout.mana, 0, {capacite: o, cap: k})) return;
        if (!effetCiblable(P, j, o, k.effet, o.def.couleurs)) return;
        r.push({k: 'activer', id, i});
      } else if (k.genre === 'loyaute') {
        if (!(rituel || loyauteEclair(P, j, o)) || loyauteEpuisee(P, o)) return;
        if (typeof k.delta === 'number' && k.delta < 0 && (o.marq.loyaute || 0) < -k.delta) return;
        if (!effetCiblable(P, j, o, k.effet, o.def.couleurs)) return;
        r.push({k: 'activer', id, i});
      }
    });
    if (!autrui && o.def.equipe && (rituel || equipEclair(P, j, o)) && planPaiement(P, j, coutEquipement(P, j, o), 0, {capacite: o, equip: true}) && (!o.def.equipeAutre || coutAutrePossible(P, j, o, o.def.equipeAutre)) &&
        champDe(P, j).some(c => estCreature(c) && c.id !== o.att)) r.push({k: 'equiper', id});
  }
  r.push(...actionsManuelles(P, j), ...actionsManaFiltre(P, j), ...actionsManaAutre(P, j), PASSE);
  return r;
}

/* La passe rapide : hors de sa phase principale, un joueur qui n'a ni
   éphémère, ni flash, ni capacité activable n'a rien à décider, et on ne
   calcule même pas ses actions. C'est là, et non dans les générateurs, que
   se joue la vitesse d'un lot. */
function actionsPossibles(P, j) {
  if (enPhasePrincipale(P, j)) return actionsLegales(P, j);
  tientCommun(P, j);
  const J = P.joueurs[j];
  const horsChamp = (ids, zone) => ids.some(id => capacitesDe(P, obj(P, id)).some(k => k.zone === zone && k.vitesse !== 'rituel'));
  const peut = J.main.some(id => estEphemere(obj(P, id).def)) ||
    J.commandement.some(id => estEphemere(obj(P, id).def)) || horsChamp(J.main, 'main') || horsChamp(J.cimetiere, 'cimetiere') || horsChamp(J.commandement, 'commandement') || horsChamp(J.exil, 'exil') ||
    J.cimetiere.some(id => { const d = obj(P, id).def; return lancableDuCimetiere(d, obj(P, id), P) && estEphemere(d); }) ||
    J.exil.some(id => { const o = obj(P, id); return ((o.presageTour != null && o.presageTour < P.tour) || o.aventure || exilLancable(P, o, false)) && estEphemere(o.def); }) ||
    cartesPermises(P, j).some(x => estEphemere(x.o.def)) || flashPossible(P, j) || actionsPrepare(P, j, false).length || sneakPossible(P, j) || J.main.some(id => obj(P, id).def.offrande || (obj(P, id).def.presage && presageTousTours(P, j))) ||
    champDe(P, j).some(o => retournable(P, j, o)) ||
    P.champ.some(id => { const o = obj(P, id); return capacitesDe(P, o).some(k => k.genre === 'activee' && !k.zone && k.vitesse !== 'rituel' && (o.ctrl === j || activeParAutrui(k, j, o))); });
  return peut ? actionsLegales(P, j) : [PASSE];
}

/* Choisir les cibles d'un effet ; rend `null` si un emplacement obligatoire
   n'a pas assez de candidats. */
function* choisitCibles(P, j, src, slots, couleurs, extra) {
  const choix = [];
  for (let si = 0; si < slots.length; si++) {
    const sl = slots[si];
    /* Un contrôleur imposé par le déclencheur (js/forge/regles/forgeEntrees.js). */
    /* Les cibles qu'un adversaire choisit (« target creature of an opponent's choice they control », Arena) : js/forge/regles/forgeChoisisseur.js. */
    const qui = sl.choisisseur ? yield* adversaireChoisisseur(P, j, src, sl, extra, choix) : j;
    let cands = enTournante(P, sl, candidatsDuControleur(P, sl, ciblesLegales(P, sl, src, j, couleurs), src, j, extra, choix))
      .filter(c => !sl.choisisseur || !sl.controle || (typeof c === 'number' ? (obj(P, c) || {}).ctrl : c.j) === qui);
    if (cands.length < sl.min) return null;
    if (!cands.length) { choix.push([]); continue; }
    /* Un porte-drapeau que l'adversaire doit viser (js/forge/regles/forgeStatiquesObjets.js). */
    const drapeaux = drapeauExige(P, j, src, slots, si, cands, choix, extra, couleurs);
    if (drapeaux && sl.max === 1) cands = drapeaux;
    const plafond = sl.maxExpr ? Math.max(sl.min, forgeNombre(P, sl.maxExpr, {face: sl.maxFace || {svars: {}}, ctx: {memo: [], memoJ: [], x: (src && src.xAnnonce) || 0, ...(P.ctxCibles || {}), cibles: choix}, src, ctrl: j, op: {}})) : sl.max;
    const max = Math.min(plafond, cands.length);
    /* « Exactly X targets » : X est annoncé avant les cibles (js/forge/cartes/forgeInstantsG.js). */
    if (sl.minX && cands.length < plafond) return null;
    /* « Chosen at random » : le hasard choisit, pas le joueur (js/forge/cartes/forgeUniquesC.js). */
    if (sl.auHasard) { choix.push(restreintCibles(P, sl, melangeHasard(P.rng, cands.slice()).slice(0, sl.nombreAuHasard ? entierHasard(P.rng, max + 1) : max))); continue; }
    const r = yield question(P, qui, 'cibles', cands, {min: sl.minX ? plafond : drapeaux ? Math.max(1, sl.min) : sl.min, max, multi: true, source: src && src.id, extra: {slot: sl, indice: si, ...extra}});
    const pris = restreintCibles(P, sl, (Array.isArray(r) ? r : [r]).map(i => cands[i]).filter(x => x != null));
    if (drapeaux && !pris.some(c => drapeaux.includes(c))) pris.splice(0, pris.length >= max ? 1 : 0, drapeaux[0]);
    /* Un choix que la restriction a réduit sous le minimum n'est pas un choix. */
    if (pris.length < sl.min) return null;
    choix.push(sl.cmcMax != null ? restreintValeurTotale(P, sl.cmcMax, pris) : pris);
  }
  return choix;
}

/* Les effets d'un sort ou d'une capacité, modes choisis et cibles prises. */
function* prepareEffets(P, j, src, effet, couleurs, extra) {
  if (!effet) return [];
  let options = [{ops: effet.ops, cibles: effet.cibles}];
  if (effet.modes) {
    /* « An opponent chooses one » (Misfortune, js/forge/cartes/forgeRaresO.js). */
    const qui = effet.modes.adverse ? yield* adversaireChoisisseur(P, j, src) : j;
    if (effet.modes.adverse && src && P.cartes[src.cid]) P.cartes[src.cid].choisisseurModes = qui;
    /* « Choose one that hasn't been chosen this game / this turn » : les
       modes déjà pris par cette carte (`P.cartes[cid].modesPris`). */
    const k = m0 => src && P.cartes[src.cid] && (P.cartes[src.cid].modesPris || {})[m0.texte];
    /* « Since your last combat » : on n'écarte que le dernier mode pris, à un tour d'avant. */
    const dernier = effet.modes.restr === 'YourLastCombat' ? Math.max(...effet.modes.options.map(op => k(op) || 0)) : P.tour;
    const pris = op => effet.modes.restr && k(op) != null && (effet.modes.restr === 'ThisGame' || k(op) === dernier);
    const m = effet.modes, ok = m.options.filter(op => !pris(op) && op.cibles.every(sl => ciblesLegales(P, sl, src, j, couleurs).length >= sl.min));
    const envM = f => ({face: f.face, ctx: {cibles: [], memo: [], memoJ: [], evt: extra && extra.evt}, src, ctrl: j, op: {}});
    const plancher = m.minForge ? Math.max(0, forgeNombre(P, m.minForge.v, envM(m.minForge))) : m.min;
    if (ok.length < plancher) return null;
    const plafond = m.maxForge ? Math.max(plancher, forgeNombre(P, m.maxForge.v, envM(m.maxForge))) : m.max;
    const exige = m.exact ? Math.min(plafond, ok.length) : plancher;
    /* Summon: Magus Sisters : le mode se tire au hasard, personne ne le choisit. */
    const r = m.hasard && ok.length ? [entierHasard(P.rng, ok.length)] : yield question(P, qui, 'modes', ok.map(o => o.texte), {min: exige, max: Math.min(plafond, ok.length), multi: true, source: src && src.id,
      extra: {options: ok, ...(qui !== j ? {adverse: true} : {})}});
    options = (Array.isArray(r) ? r : [r]).map(i => ok[i]).filter(Boolean);
    if (m.hasard && options.length) emet(P, {t: 'dilemme', joueur: qui, id: src ? src.id : null, hasard: true});
    if (m.restr && src && P.cartes[src.cid]) { const k2 = P.cartes[src.cid]; k2.modesPris = k2.modesPris || {}; options.forEach(o => { k2.modesPris[o.texte] = P.tour; }); }
  }
  const effets = [];
  for (const op of options) {
    const cibles = yield* choisitCibles(P, j, src, op.cibles, couleurs, {...extra, ops: op.ops});
    if (!cibles) return null;
    effets.push({ops: op.ops, slots: op.cibles, cibles});
  }
  return effets;
}

/* La garde des permanents adverses ciblés s'ajoute au coût. */
function coutDeGarde(P, j, effets) {
  let n = 0;
  effets.forEach(ef => ef.cibles.forEach(cs => cs.forEach(c => {
    const o = typeof c === 'number' ? obj(P, c) : null;
    if (o && o.zone === 'champ' && o.ctrl !== j && (car(P, o).mots & MOT.GARDE)) n += o.def.params.garde != null ? o.def.params.garde : 2;
  })));
  return n;
}

/* « Targets with the same controller », « with different names », « one
   per player » : les cibles choisies qui enfreignent la restriction sont
   écartées, dans l'ordre du choix. */
function restreintCibles(P, sl, l) {
  if (!sl.restr) return l;
  const r = [], qui = c => typeof c === 'object' ? c.j : (obj(P, c) || {}).ctrl;
  for (const c of l) {
    const o = typeof c === 'number' ? obj(P, c) : null;
    if (sl.restr.meme && r.length && qui(c) !== qui(r[0])) continue;
    if (sl.restr.type && o && r.length && typeof r[0] === 'number' && !partageTypeCreature(P, o, obj(P, r[0]))) continue;
    if (sl.restr.typeCarte && o && r.length && typeof r[0] === 'number' && !car(P, o).types.some(x => car(P, obj(P, r[0])).types.includes(x))) continue;
    if (sl.restr.noms && o && r.some(x => typeof x === 'number' && obj(P, x) && obj(P, x).def.nom === o.def.nom)) continue;
    if (sl.restr.parJoueur && r.some(x => qui(x) === qui(c))) continue;
    r.push(c);
  }
  return r;
}
