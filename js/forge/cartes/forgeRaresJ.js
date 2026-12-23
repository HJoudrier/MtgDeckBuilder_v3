/* =====================================================================
   js/forge/cartes/forgeRaresJ.js — D'autres prix, d'autres entrées

   Lot F333 :
   - le cyclage et la mise sous tension gratuits (Gavi, Nest Warden ; New
     Perspectives ; Advancing the Spirit), l'équipage
     payé d'un marqueur de loyauté (Heart of Kiran) ;
   - la taxe de commandant payée en vie (Liesa, Shroud of Dusk) ;
   - un sacrifice de plus pour activer (Brutal Suppression), deux manas de
     plus pour retourner (Exiled Doomsayer) ;
   - « pay 1 life: add {C} » jusqu'à la fin du tour (Channel) ;
   - une carte qui ne se lance que d'une zone (Haakon) ;
   - la créature qui n'a pas été lancée exilée ou remélangée (Hallowed
     Moonlight, Don't Blink), ou qui entre chez vous (Gather Specimens) ;
   - des terrains qui produisent une autre couleur (Naked Singularity,
     Reality Twist).
   ===================================================================== */

/* —— Le cyclage et l'équipage à un autre prix —————————————————————————————— */

const cyclageGratuit = t => t.Mode === 'AlternativeCost' && t.ValidSA === 'Activated.Cycling' && t.Cost === 'Discard<1/CARDNAME>' && (!t.ValidPlayer || t.ValidPlayer === 'You');
/* « The first power-up ability you activate during each of your turns » (Advancing the Spirit) : toute la capacité pour rien. */
const miseSousTensionGratuite = t => t.Mode === 'AlternativeCost' && t.ValidSA === 'Activated.PowerUp' && t.Cost === '0' && (!t.ValidPlayer || t.ValidPlayer === 'You');
const EQUIPAGE_AUTRE = /^SubCounter<1\/LOYALTY\/(Planeswalker\.YouCtrl)(?:\/[^>]*)?>$/;
const equipageAutre = t => t.Mode === 'AlternativeCost' && t.ValidSA === 'Activated.Crew+Vehicle' && t.ValidCard === 'Card.Self' && EQUIPAGE_AUTRE.test(t.Cost || '');
statiqueTenable = (g => function (t) { return cyclageGratuit(t) || miseSousTensionGratuite(t) || equipageAutre(t) || g(t); })(statiqueTenable);
/* Payer {0} plutôt que le coût : jamais pire, le moteur ne le demande donc pas. */
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k);
  const offre = !r || !r.cout ? null : r.cycle ? cyclageGratuit : familleDe(r, 'PowerUp') ? miseSousTensionGratuite : null;
  if (!offre || !statiquesMode(P, 'AlternativeCost').some(x => offre(x.s.t) && x.src.ctrl === j && conditionForge(P, x.s.t, envCout(x.src, x.s)))) return r;
  return {...r, cout: {mana: coutManaVide(), ...(r.cycle ? {defausseSoi: true} : {})}};
})(capaciteReduite);

/* Les planeswalkers dont ce véhicule peut prendre un marqueur au lieu d'engager un équipage. */
function loyauteEquipage(P, j, o) {
  return o.def.statiques.some(s => s.s === 'forge' && s.t && equipageAutre(s.t)) ? champDe(P, j).filter(x => estType(x, 'planeswalker') && (x.marq.loyaute || 0) > 0) : [];
}
equipagePossible = (g => function (P, j, o, n) { return g(P, j, o, n) || loyauteEquipage(P, j, o).length > 0; })(equipagePossible);
paieEquipage = (g => function* (P, j, o, n) {
  const l = loyauteEquipage(P, j, o), force = equipiers(P, j, o).reduce((s, x) => s + Math.max(0, car(P, x).force), 0);
  if (!l.length) return yield* g(P, j, o, n);
  if (force >= n && (yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.equipageLoyaute', {carte: o.def.nom}), source: o.id, defaut: 0})) !== 1) return yield* g(P, j, o, n);
  const pris = l.length > 1 ? obj(P, (yield* choisitCartes(P, j, l.sort((a, b) => b.marq.loyaute - a.marq.loyaute).map(x => x.id), 1, msg('qv.choisir'), 'cartes', 1))[0]) : l[0];
  pris.marq.loyaute--; P.ver++;
  emet(P, {t: 'marqueurRetire', id: pris.id, genre: 'loyaute', n: 1});
  P.engagesCout = [];
  emet(P, {t: 'equipe', id: o.id, joueur: j});
})(paieEquipage);

/* —— La taxe de commandant en vie ——————————————————————————————————————————— */

const taxeEnVie = t => t.ValidCard === 'Card.Self+wasCastFromCommand' && t.Type === 'Spell' && t.EffectZone === 'Stack' &&
  ((t.Mode === 'ReduceCost' && t.Amount === 'X') || (t.Mode === 'RaiseCost' && t.Cost === 'PayLife<X>'));
statiqueTenable = (g => function (t) { return taxeEnVie(t) || g(t); })(statiqueTenable);
const paieTaxeEnVie = d => d._taxeVie !== undefined ? d._taxeVie : (d._taxeVie = (d.statiques || []).filter(s => s.s === 'forge' && s.t && taxeEnVie(s.t)).length === 2);
coutSort = (g => function (P, j, o, depuis, ...r) {
  if (depuis !== 'commandement' || !paieTaxeEnVie(o.def)) return g(P, j, o, depuis, ...r);
  const taxe = P.joueurs[j].taxe, avant = taxe[o.cid];
  taxe[o.cid] = 0;
  try { return g(P, j, o, depuis, ...r); } finally { taxe[o.cid] = avant; }
})(coutSort);
variantesSort = (g => function (P, j, o, depuis) {
  const l = g(P, j, o, depuis), vie = depuis === 'commandement' && paieTaxeEnVie(o.def) ? 2 * (P.joueurs[j].taxe[o.cid] || 0) : 0;
  return vie ? l.map(v => ({...v, autre: fusionAutres(v.autre, {vie})})).filter(v => v.autre && coutAutrePossible(P, j, o, v.autre)) : l;
})(variantesSort);
forgeSait('filtre', 'wasCastFromCommand');

/* —— Des capacités plus chères ————————————————————————————————————————————— */

const sacrificeEnPlus = t => t.Mode === 'RaiseCost' && t.Type === 'Ability' && !!t.ValidCard && /^Sac<1\/\w+>$/.test(t.Cost || '') && (!t.AffectedZone || t.AffectedZone === 'Battlefield');
const morphPlus = t => t.Mode === 'RaiseCost' && t.ValidSpell === 'Static.MorphUp' && /^\d+$/.test(t.Amount || '') && !t.Cost;
statiqueTenable = (g => function (t) { return sacrificeEnPlus(t) || morphPlus(t) || g(t); })(statiqueTenable);
capaciteReduite = (g => function (P, j, o, k) {
  let r = g(P, j, o, k);
  if (!r || !r.cout || o.zone !== 'champ' || r.genre === 'mana') return r;
  for (const x of statiquesMode(P, 'RaiseCost')) {
    if (!sacrificeEnPlus(x.s.t) || !forgeValideObjet(P, o, x.s.t.ValidCard, x.src, x.src.ctrl, null, true)) continue;
    /* Une capacité qui sacrifie déjà autre chose ne peut porter deux sacrifices : elle se tait, plutôt que de rester au prix imprimé. */
    r = r.cout.sac ? {...r, cout: {...r.cout, sac: {...r.cout.sac, n: 99}}} : {...r, cout: {...r.cout, sac: coutForge(x.s.t.Cost).cout.sac}};
  }
  return r;
})(capaciteReduite);
function morphTaxe(P, o) {
  const n = statiquesMode(P, 'RaiseCost').filter(x => morphPlus(x.s.t) && (!x.s.t.ValidCard || forgeValideObjet(P, o, x.s.t.ValidCard, x.src, x.src.ctrl, null, true))).reduce((s, x) => s + +x.s.t.Amount, 0);
  const c = o.vraieDef.morph.cout;
  return n ? {...c, generique: c.generique + n, total: c.total + n} : c;
}

/* —— Channel ————————————————————————————————————————————————————————————————— */

/* La vie ne se verse que pour le mana qui manque : on ne perd rien à engager ses terrains d'abord. */
FORGE_API.Effect.prepare = (p => function (t, op) {
  const m = t.Abilities && forgeSousCapacite(op.face, t.Abilities);
  if (!m || m.AB !== 'Mana' || m.Cost !== 'PayLife<1>' || m.Produced !== 'C' || m.SubAbility || t.Duration) return p.call(this, t, op);
  op.canal = true;
  return true;
})(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!env.op.canal) return yield* g(P, t, env);
  P.joueurs[env.ctrl].canal = P.tour; P.ver++;
})(FORGE_API.Effect.gen);
/* Combien de vie il faut verser pour payer ce coût, 0 si rien n'y suffit. */
function vieDuCanal(P, j, cout, plan) {
  const J = P.joueurs[j];
  if (J.canal !== P.tour || !cout || payerVieInterdit(P, j, true)) return 0;
  const max = J.vie - (P.montre ? 1 : 5), c0 = J.pool.C;
  try { for (let n = 1; n <= max && n <= 60; n++) { J.pool.C = c0 + n; if (plan()) return n; } } finally { J.pool.C = c0; }
  return 0;
}
planPaiement = (g => function (P, j, cout, x, pour) {
  const r = g(P, j, cout, x, pour);
  if (r || P.joueurs[j].canal !== P.tour) return r;
  const n = vieDuCanal(P, j, cout, () => g(P, j, cout, x, pour));
  if (!n) return r;
  P.joueurs[j].pool.C += n;
  try { return g(P, j, cout, x, pour); } finally { P.joueurs[j].pool.C -= n; }
})(planPaiement);
const planSansCanal = (P, j, cout, x, pour) => { const J = P.joueurs[j], c = J.canal; J.canal = null; try { return planPaiement(P, j, cout, x, pour); } finally { J.canal = c; } };
paieMana = (g => function (P, j, cout, x, pour) {
  const J = P.joueurs[j];
  if (J.canal !== P.tour || planSansCanal(P, j, cout, x, pour)) return g(P, j, cout, x, pour);
  const n = vieDuCanal(P, j, cout, () => planSansCanal(P, j, cout, x, pour));
  if (!n) return false;
  payeVie(P, j, n, false); jn(P, 'jn.paiePV', {jo: J.nom, n});
  J.pool.C += n;
  return g(P, j, cout, x, pour);
})(paieMana);

/* —— Ne se lance que d'ici ———————————————————————————————————————————————————— */

/* « You may cast CARDNAME from your graveyard, but not from anywhere else ». */
const interditPropre = t => t.Mode === 'CantBeCast' && t.ValidCard === 'Card.Self' && !!t.Origin && !!t.EffectZone && !t.Caster;
statiqueTenable = (g => function (t) { return interditPropre(t) || g(t); })(statiqueTenable);
sortInterdit = (g => function (P, j, o, depuis, d) {
  return (o.def.statiques || []).some(s => s.s === 'forge' && s.t && interditPropre(s.t) && zoneOuRien(s.t.Origin, depuis)) || g(P, j, o, depuis, d);
})(sortInterdit);

/* —— Entrer ailleurs, entrer chez un autre ————————————————————————————————————— */

formeRemplacement = (g => function (face, r) {
  const f = g(face, r);
  if (f || r.Event !== 'Moved' || r.Destination !== 'Battlefield' || !/^Creature\b/.test(r.ValidCard || '') || /\bSelf\b/.test(r.ValidCard)) return f;
  if (r.ActiveZones && r.ActiveZones !== 'Battlefield') return f;
  const w = r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  if (!w || w.DB !== 'ChangeZone' || w.Defined !== 'ReplacedCard' || w.SubAbility || w.Origin !== 'All') return f;
  if (w.Destination === 'Battlefield') return w.GainControl === 'True' ? 'entreeVolee' : f;
  return w.Destination === 'Exile' || (w.Destination === 'Library' && w.Shuffle === 'True') ? 'entreeAilleurs' : f;
})(formeRemplacement);
/* Le remplacement qui touche ce qui va entrer sous le contrôle de `ctrl`, venant de `depuis`. */
function entreeRemplacee(P, forme, def, ctrl, id, depuis, o) {
  return remplacementsEnJeu(P).find(({src, r}) => r.forme === forme && zoneOuRien(r.t.Origin, depuis) &&
    (forme === 'entreeVolee' ? forgeValideDef(def, r.t.ValidCard, src.ctrl, ctrl, id) : o ? forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true) : /(^|,)Creature\.!wasCast(,|$)/.test(r.t.ValidCard) && def.types.includes('creature')));
}
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id), def = o && (opts.face || o.def);
  if (!o || !def || !remplacementsEnJeu(P).some(x => x.r.forme === 'entreeVolee' || x.r.forme === 'entreeAilleurs')) return yield* g(P, id, ctrl, opts);
  const x = entreeRemplacee(P, 'entreeAilleurs', def, ctrl, id, o.zone, o);
  if (!x) { const v = entreeRemplacee(P, 'entreeVolee', def, ctrl, id, o.zone); return yield* g(P, id, v ? v.src.ctrl : ctrl, opts); }
  const w = forgeSousCapacite(x.r.face, x.r.t.ReplaceWith);
  if (w.Destination === 'Exile') { deplace(P, id, 'exil'); jn(P, 'jn.exile', {carte: def.nom}); return null; }
  deplace(P, id, 'bibliotheque');
  melangeHasard(P.rng, P.joueurs[o.prop].bibliotheque);
  return null;
})(metEnJeu);
/* Un jeton n'a jamais été lancé : exilé en naissant, il cesse aussitôt d'exister. */
entreeJeton = (g => function* (P, o) {
  if (o.def.types.includes('creature')) {
    if (entreeRemplacee(P, 'entreeAilleurs', o.def, o.ctrl, o.id, 'jeton')) { retireDe(P.champ, o.id); P.objets.delete(o.id); P.ver++; return false; }
    const v = entreeRemplacee(P, 'entreeVolee', o.def, o.ctrl, o.id, 'jeton');
    if (v) { o.ctrl = o.prop = v.src.ctrl; P.ver++; }
  }
  return yield* g(P, o);
})(entreeJeton);

/* —— Des terrains d'une autre couleur ————————————————————————————————————————— */

formeRemplacementD = (g => function (face, r) {
  const w = r.Event === 'ProduceMana' && r.ReplaceWith && /^(Plains|Island|Swamp|Mountain|Forest)$/.test(r.ValidCard || '') ? forgeSousCapacite(face, r.ReplaceWith) : null;
  return w && w.DB === 'ReplaceMana' && /^[WUBRG]$/.test(w.ReplaceType || '') && !w.SubAbility ? 'manaChange' : g(face, r);
})(formeRemplacementD);
forgeSait('param', 'ReplaceMana.ReplaceType');
sourcesMana = (g => function (P, j, pour) {
  const l = g(P, j, pour);
  if (!l.length || !aForme(P, 'manaChange')) return l;
  const rs = remplacementsEnJeu(P).filter(x => x.r.forme === 'manaChange');
  return l.map(s => {
    const o = obj(P, s.id), c = o && o.zone === 'champ' ? car(P, o) : null;
    const lettres = c ? rs.filter(x => (c.sousTypes || []).includes(x.r.t.ValidCard.toLowerCase())).map(x => forgeSousCapacite(x.r.face, x.r.t.ReplaceWith).ReplaceType) : [];
    if (!lettres.length) return s;
    const n = Math.max(...s.options.map(x => x.length)), options = [...new Set(lettres)].map(k => k.repeat(n));
    return {...s, options, couleurs: [...new Set(lettres)]};
  });
})(sourcesMana);
