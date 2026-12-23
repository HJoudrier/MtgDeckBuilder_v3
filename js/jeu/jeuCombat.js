/* =====================================================================
   js/jeu/jeuCombat.js — Attaquants, bloqueurs, dégâts de combat

   Chacun pour soi : le joueur actif choisit, pour chaque attaquant, quel
   adversaire ou quel planeswalker il attaque ; chaque défenseur bloque à son
   tour, dans l'ordre APNAP. Les dégâts suivent les règles d'après
   Foundations (2024) : plus d'ordre d'assignation, l'attaquant répartit
   librement (js/jeu/jeuRepartition.js) ; un joueur automatique s'en tient au
   plus utile : des blessures mortelles à chaque bloqueur, du plus fragile
   au plus solide, le reste au défenseur s'il piétine.
   ===================================================================== */

function peutAttaquer(P, o) {
  if (!estCreature(o) || o.engage || !(o.pret || aMot(P, o, MOT.CELERITE)) || detenu(P, o)) return false;
  const c = car(P, o);
  return !((c.mots & MOT.DEFENSEUR) && !defenseurAttaque(P, o)) && !c.nePeutAttaquer;
}

function peutBloquer(P, b, a) {
  const cb = car(P, b), ca = car(P, a);
  if (b.engage || cb.nePeutBloquer || !estCreature(b) || detenu(P, b)) return false;
  if (ca.mots & MOT.IMBLOCABLE) return false;
  /* Terreur, intimidation (js/forge/regles/forgeTraine.js) : seuls un artefact ou une
     créature noire — ou partageant une couleur — bloquent. */
  if ((a.def.params.peur || a.mods.some(m => m.peur)) && !estType(b, 'artifact') && !cb.couleurs.includes('B')) return false;
  if ((a.def.params.intimidation || a.mods.some(m => m.intimidation)) && !estType(b, 'artifact') && !cb.couleurs.some(k => ca.couleurs.includes(k))) return false;
  /* La traversée imprimée, celle qu'une pompe accorde (Fabled Path of Searo Point), celle qu'un effet ôte (Hammerheim). */
  const passe = a.mods.some(m => m.sansPassage) ? null : [...(a.def.params.passage || []), ...a.mods.flatMap(m => m.passage || [])];
  if (passe && champDe(P, b.ctrl).some(l => estType(l, 'land') && passe.some(f => forgeValideObjet(P, l, f, null, b.ctrl, null, true)))) return false;
  if (ca.pasPar && ca.pasPar.some(x => x.joueur ? forgeValideJoueur(P, b.ctrl, x.v, x.src.ctrl) : forgeValideObjet(P, b, x.v, x.src, x.src.ctrl, null, true))) return false;
  if ((ca.mots & MOT.VOL) && !(cb.mots & (MOT.VOL | MOT.PORTEE)) && !bloqueCommePortee(P, a, b)) return false;
  /* Ombre, cavalerie, furtivité (js/forge/motsCles/forgeMotsClesB.js). */
  if (!!a.def.params.ombre !== !!b.def.params.ombre) return false;
  if (a.def.params.cavalerie && !b.def.params.cavalerie) return false;
  if ((a.def.params.furtif || a.mods.some(m => m.furtif)) && cb.force > ca.force) return false;
  if ((ca.mots & MOT.PROTECTION) && protectionsDe(a).some(k => cb.couleurs.includes(k))) return false;
  if (protegeFiltre(P, a, b)) return false;
  /* Le porteur de l'Anneau (js/forge/regles/forgeEffetsG.js). */
  if (a.porteAnneau && (P.joueurs[a.ctrl].anneau || 0) >= 1 && cb.force > ca.force) return false;
  return true;
}

/* « Whenever you attack a player » se juge joueur par joueur : deux adversaires
   attaqués, deux déclenchements, chacun ne voyant que ses attaquants. */
function emetParDefenseur(P, j) {
  const lots = new Map();
  for (const [id, d] of P.combat.attaquants) {
    const k = d.pw != null ? 'p' + d.pw : 'j' + d.j;
    if (!lots.has(k)) lots.set(k, {ids: [], defs: []});
    lots.get(k).ids.push(id); lots.get(k).defs.push(d);
  }
  for (const l of lots.values()) emet(P, {t: 'attaquantsContre', joueur: j, ...l});
}

/* Déclarer les attaquants (règle 508). Rend leur nombre. */
function* declareAttaquants(P) {
  const j = P.actif;
  const cands = champDe(P, j).filter(o => peutAttaquer(P, o)).map(o => o.id);
  P.combat = {attaquants: new Map(), bloqueurs: new Map(), bloquesPar: new Map(), blocsSup: new Map(), frappe: new Set(), bloque: new Set(), forces: new Set()};
  if (!cands.length) return 0;
  const defenseurs = adversaires(P, j).map(i => ({j: i}));
  P.champ.forEach(id => { const o = obj(P, id); if (o.ctrl !== j && estType(o, 'planeswalker')) defenseurs.push({pw: id}); });
  bataillesAttaquables(P, j).forEach(id => defenseurs.push({pw: id}));
  const r = yield question(P, j, 'attaquants', cands, {min: 0, max: cands.length, multi: true, defaut: [], extra: {defenseurs}});
  const choisis = new Map();
  for (const paire of Array.isArray(r) ? r : []) {
    const id = cands[paire[0]], def = defenseurs[paire[1]];
    if (id != null && def && !choisis.has(id) && attaquePermise(P, obj(P, id), def)) choisis.set(id, def);
  }
  /* Une créature incitée attaque un autre joueur que celui qui l'incite, si elle le peut : ce
     que son contrôleur a répondu n'y change rien. */
  for (const [id, def] of choisis) {
    const autre = defenseurIncite(P, obj(P, id), defenseurs, def);
    if (autre !== def) { choisis.set(id, autre); jn(P, 'jn.incitee', {carte: nomObj(P, id), jo: P.joueurs[autre.j].nom}); }
  }
  /* « Attacks each combat if able » : la créature qui le doit et le peut
     attaque le premier défenseur permis, si son contrôleur l'a oubliée. */
  cands.forEach(id => {
    if (choisis.has(id) || !doitAttaquer(P, obj(P, id))) return;
    const libres = defenseurs.filter(d => attaquePermise(P, obj(P, id), d) && !taxeAttaque(P, obj(P, id), d));
    const def = defenseurIncite(P, obj(P, id), libres, libres[0]);
    if (def) choisis.set(id, def);
  });
  joueurDoitAttaquer(P, j, cands, defenseurs, choisis);
  limiteAttaquants(P, choisis);
  yield* paieTaxesAttaque(P, j, choisis);
  yield* exertsAttaque(P, j, choisis);
  yield* formeBandes(P, j, choisis);
  for (const [id, def] of choisis) {
    const o = obj(P, id);
    P.combat.attaquants.set(id, def);
    if (doitAttaquer(P, o)) P.combat.forces.add(id);
    P.attaquantsTour = (P.attaquantsTour || 0) + 1;
    if (!aMot(P, o, MOT.VIGILANCE) && !attaqueSansEngager(P, o)) engageObjet(P, o, false, true);
    /* Le rang de cette attaque pour ce permanent, ce tour (« attacks for the first time each turn »). */
    const rang = o.attaquesTour && o.attaquesTour.tour === P.tour ? ++o.attaquesTour.n : ((o.attaquesTour = {tour: P.tour, n: 1}).n);
    /* Le tour de son contrôleur où elle a attaqué (« creatures that attacked during their controller's last turn », Halls of Mist). */
    o.attaqueAuTourDe = P.joueurs[o.ctrl].tours;
    emet(P, {t: 'attaque', id, defenseur: def, rang});
  }
  const n = P.combat.attaquants.size;
  if (n) emet(P, {t: 'attaquants', joueur: j, ids: [...P.combat.attaquants.keys()], defs: [...P.combat.attaquants.values()]});
  if (n) emetParDefenseur(P, j);
  if (n) jn(P, 'jn.attaqueAvec', {jo: P.joueurs[j].nom, cartes: [...P.combat.attaquants.keys()].map(id => nomObj(P, id)).join(', ')});
  return n;
}

/* Le défenseur qu'une créature incitée doit viser : un joueur autre que celui qui l'incite
   (701.15b), qu'elle peut attaquer sans taxe ; à défaut d'un tel joueur, `def` reste. Un
   planeswalker n'est pas « un joueur » : il ne satisfait pas l'incitation. */
function defenseurIncite(P, o, defenseurs, def) {
  if (!o.goad || typeof goadActif !== 'function' || !goadActif(P, o)) return def;
  const autres = defenseurs.filter(d => d.j != null && d.j !== o.goad.par && attaquePermise(P, o, d) && !taxeAttaque(P, o, d));
  return !autres.length || autres.includes(def) ? def : autres[0];
}

/* La taxe d'attaque (Ghostly Prison) : l'attaquant la paie en une fois,
   ou les attaquants taxés restent chez eux — les plus chers d'abord, tant
   que le total dépasse ce qu'il peut payer. */
function* paieTaxesAttaque(P, j, choisis) {
  const taxes = [...choisis].map(([id, def]) => [id, taxeAttaque(P, obj(P, id), def)]).filter(x => x[1] > 0).sort((a, b) => a[1] - b[1]);
  if (!taxes.length) return;
  const cout = n => ({...coutManaVide(), generique: n, total: n});
  let total = taxes.reduce((s, x) => s + x[1], 0);
  while (taxes.length && !planPaiement(P, j, cout(total), 0)) { const [id, n] = taxes.pop(); choisis.delete(id); total -= n; }
  if (!taxes.length) return;
  const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.pv.taxeAttaque', {n: total}), extra: {taxeAttaque: total}});
  if (r === 1 && paieMana(P, j, cout(total), 0)) return;
  taxes.forEach(([id]) => choisis.delete(id));
}

/* Le joueur que vise un attaquant, directement ou par son planeswalker. */
function defenseurDe(P, def) {
  if (def.j != null) return def.j;
  const pw = obj(P, def.pw);
  return pw ? pw.ctrl : null;
}

/* Déclarer les bloqueurs (règle 509), défenseur par défenseur. */
function* declareBloqueurs(P) {
  const cb = P.combat;
  for (const d of ordreApnap(P)) {
    if (d === P.actif) continue;
    const atts = [...cb.attaquants.keys()].filter(id => obj(P, id) && defenseurDe(P, cb.attaquants.get(id)) === d);
    if (!atts.length) continue;
    const blqs = champDe(P, d).filter(o => estCreature(o) && (!o.engage || bloqueEngage(P, o)) && !car(P, o).nePeutBloquer).map(o => o.id);
    if (!blqs.length) continue;
    const r = yield question(P, d, 'bloqueurs', blqs, {min: 0, max: blqs.length, multi: true, defaut: [], extra: {attaquants: atts}});
    const pose = (b, a) => {
      if (b == null || a == null || (cb.bloqueurs.has(b) && !blocSupplementaire(P, cb, b, a)) || !peutBloquer(P, obj(P, b), obj(P, a)) || blocageRestreint(P, cb, d)) return;
      if ((cb.bloquesPar.get(a) || []).length >= bornesBlocage(P, obj(P, a)).max) return;
      if (cb.bloqueurs.has(b)) (cb.blocsSup.get(b) || cb.blocsSup.set(b, []).get(b)).push(a); else cb.bloqueurs.set(b, a);
      if (!cb.bloquesPar.has(a)) cb.bloquesPar.set(a, []);
      cb.bloquesPar.get(a).push(b);
    };
    for (const paire of Array.isArray(r) ? r : []) pose(blqs[paire[0]], atts[paire[1]]);
    /* « Blocks each combat if able », « blocks CARDNAME this turn if able ». */
    blqs.forEach(b => { if (!cb.bloqueurs.has(b)) pose(b, attaquantImpose(P, obj(P, b), atts)); });
    bloqueursImposes(P, atts, blqs, pose);
  }
  /* « Can't block alone » (js/forge/regles/forgeSeuls.js) : le seul bloqueur du combat ne bloque pas. */
  if (typeof retireBloqueursSeuls === 'function') retireBloqueursSeuls(P, cb);
  /* La menace, et « can't be blocked except by three or more » : un
     attaquant bloqué par trop peu de créatures ne l'est pas. */
  for (const [a, bs] of cb.bloquesPar) {
    const min = Math.max(aMot(P, obj(P, a), MOT.MENACE) ? 2 : 1, bornesBlocage(P, obj(P, a)).min);
    if (bs.length < min) { bs.forEach(b => retireBloc(cb, b, a)); cb.bloquesPar.delete(a); }
  }
  etendBlocs(P);
  /* Un bloqueur de plusieurs attaquants n'a bloqué qu'une fois (« whenever ~ blocks »). */
  const vus = new Set();
  for (const [a, bs] of cb.bloquesPar) {
    cb.bloque.add(a);
    emet(P, {t: 'estBloque', id: a, defenseur: P.combat.attaquants.get(a)});
    bs.forEach(b => { if (!vus.has(b)) emet(P, {t: 'bloque', id: b}); vus.add(b); emet(P, {t: 'bloquePar', id: a, bloqueur: b}); });
  }
  /* « Whenever one or more creatures block » (Tide of War) : un seul évènement pour toute la déclaration. */
  if (cb.bloquesPar.size) emet(P, {t: 'bloqueurs', ids: [...cb.bloquesPar.values()].flat(), attaques: [...cb.bloquesPar.keys()]});
  for (const a of cb.attaquants.keys()) if (!cb.bloque.has(a)) emet(P, {t: 'nonBloque', id: a, defenseur: cb.attaquants.get(a)});
}

/* Y a-t-il une étape de dégâts d'initiative ? */
function initiativeEnJeu(P) {
  const cb = P.combat;
  return [...cb.attaquants.keys(), ...cb.bloqueurs.keys()].some(id => obj(P, id) && aMot(P, obj(P, id), MOT.INITIATIVE | MOT.DOUBLE));
}

/* Une créature frappe-t-elle dans cette passe ? */
function frappe(P, o, passe, avecInitiative) {
  const m = car(P, o).mots;
  if (passe === 1) return (m & (MOT.INITIATIVE | MOT.DOUBLE)) !== 0;
  if (!avecInitiative) return true;
  return (m & MOT.DOUBLE) !== 0 || !P.combat.frappe.has(o.id);
}

/* La répartition la plus utile : des blessures mortelles à chaque bloqueur,
   du plus fragile au plus solide, le reste au défenseur s'il piétine. Un
   joueur automatique s'en tient là ; un humain la voit proposée par défaut. */
function repartitionAuto(P, a, bs, force) {
  const r = [];
  const mortel = (b) => mortelPour(P, a, b);
  const tries = bs.slice().sort((x, y) => mortel(x) - mortel(y));
  let reste = force;
  for (const b of tries) {
    const n = Math.min(reste, mortel(b));
    if (n > 0) { r.push([b, n]); reste -= n; }
  }
  if (reste > 0) {
    if (aMot(P, a, MOT.PIETINEMENT)) r.push([null, reste]);
    else if (tries.length) { const p = r.find(x => x[0] === tries[0]); if (p) p[1] += reste; else r.push([tries[0], reste]); }
  }
  return r;
}

/* Ce qu'il faut de blessures pour tuer ce bloqueur : une seule au contact. */
function mortelPour(P, a, b) { return aMot(P, a, MOT.CONTACT) ? 1 : Math.max(0, enduranceLetale(P, b) - b.bless); }

/* Répartir les dégâts d'un attaquant bloqué : c'est son contrôleur qui
   choisit, bloqueur par bloqueur, sans ordre d'assignation. Il n'y a rien à
   choisir devant un seul bloqueur, sauf pour un piétineur, qui peut garder
   des blessures pour le défenseur dès que chaque bloqueur a son compte. */
function* repartition(P, a, bs, force, cible) {
  const auto = repartitionAuto(P, a, bs, force);
  const piet = aMot(P, a, MOT.PIETINEMENT) && !!cible;
  if (bs.length < 2 && !(piet && bs.length)) return auto;
  const prevu = o => (auto.find(x => x[0] === o) || [0, 0])[1];
  const parts = bs.map(b => ({nom: b.def.nom, defaut: prevu(b), mortel: mortelPour(P, a, b)}));
  if (piet) parts.push({nom: nomCibleDegats(P, cible), defaut: prevu(null), mortel: 0});
  const vals = yield* repartitDegats(P, a.ctrl, a.def.nom, force, parts, {piet});
  return parts.map((p, i) => [i < bs.length ? bs[i] : null, vals[i]]).filter(x => x[1] > 0);
}

/* Doran : une créature peut infliger ses dégâts de combat selon son
   endurance. */
function forceDeCombat(P, o) { if (sansDegatsDeCombat(P, o)) return 0; const c = car(P, o); return degatsParEndurance(P, o) ? c.endurance : c.force; }

/* Les dégâts de combat d'une passe (règle 510) : tout est assigné, puis
   infligé d'un coup. */
function* degatsCombat(P, passe) {
  const cb = P.combat, avecInit = passe === 2 && cb.passeInitiative;
  if (passe === 1) cb.passeInitiative = true;
  /* Quand personne ne peut répondre, les bloqueurs déclarés et les blessures
     tombent dans le même souffle : à la table, on laisse d'abord voir qui
     frappe qui — la table en fait des coups (js/table/tableCoups.js). */
  if (P.montreCombat && cb.attaquants.size) yield question(P, P.actif, 'voir', ['vu'], {extra: {combat: true}});
  const coups = [];
  for (const [aid, def] of cb.attaquants) {
    const a = obj(P, aid);
    if (!a || a.zone !== 'champ' || !frappe(P, a, passe, avecInit)) continue;
    cb.frappe.add(aid);
    const force = forceDeCombat(P, a);
    if (force <= 0) continue;
    const cible = def.j != null ? (P.joueurs[def.j].elimine ? null : {j: def.j}) : obj(P, def.pw);
    /* Butcher Orgg : ses dégâts vont où il veut, bloqué ou non (js/forge/regles/forgeCombatMots.js). */
    if (a.def.params.partageLibre && cible) { coups.push(...yield* partageLibre(P, a, def, cible, force)); continue; }
    /* Thorn Elemental : ses dégâts vont au joueur comme s'il n'était pas bloqué. */
    if (!cb.bloque.has(aid) || commeNonBloque(P, a)) { const c = yield* cibleNonBloque(P, a, def, cible); if (c) coups.push([a, c, force]); continue; }
    const bs = (cb.bloquesPar.get(aid) || []).map(id => obj(P, id)).filter(Boolean);
    if (!bs.length) { if (aMot(P, a, MOT.PIETINEMENT) && cible) coups.push([a, cible, force]); continue; }
    for (const [b, n] of yield* repartition(P, a, bs, force, cible)) { const c = b || cible; if (c) coups.push(...coupsPietinePW(P, a, c, n, !b)); }
  }
  for (const [bid, aid] of cb.bloqueurs) {
    /* Le premier attaquant bloqué est peut-être mort à l'initiative : le bloqueur frappe les autres. */
    const b = obj(P, bid), a = obj(P, aid) || (b && attaquantsBloques(P, b)[0]);
    if (!b || !a || !frappe(P, b, passe, avecInit)) continue;
    cb.frappe.add(bid);
    const f = forceDeCombat(P, b);
    if (f > 0) for (const c of yield* repartitionBloqueur(P, b, a, f)) coups.push(c);
  }
  /* Les coups tombent ensemble : le monarque blessé par le premier l'est aussi par les suivants, bien que la couronne ait déjà changé de tête. */
  P.roiCoups = P.monarque;
  coups.forEach(([src, cible, n]) => infligeDegats(P, src, cible, n, true));
  P.roiCoups = undefined;
  yield* priorite(P);
}

/* La fin du combat ; les copies de myriad partent en exil. */
function finCombat(P) {
  P.champ.filter(id => obj(P, id).finCombat).forEach(id => deplace(P, id, 'exil'));
  leveDureesObjets(P, m => m.fin === 'combat');
  P.combat = null;
}
