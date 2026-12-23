/* =====================================================================
   js/forge/cartes/forgeDerniersP.js — Le hasard des vieilles cartes, tous les noms, les coûts singuliers

   Lot F370 :
   - Faerie Dragon, Whimsy : une créature, un joueur ou un permanent pris au
     hasard, les sorts en cours compris, pour des dégâts, une prévention ou
     une couleur ;
   - Davriel, Soul Broker : trois offres tirées parmi huit ; Typhoid Mary :
     un mode au hasard, sauf condition ;
   - Spy Kit : la créature équipée porte le nom de toutes les créatures non
     légendaires ;
   - Explosive Singularity : engager des créatures pour payer le générique ;
   - Goblin Polka Band, Captain America, Cogwork Progenitor, Highway
     Reaver, Mirrored Lotus : des coûts que nulle autre carte ne demande.
   ===================================================================== */

/* —— Au hasard ———————————————————————————————————————————————————————— */

/* « Random creature or player » : les deux filtres font un seul lot, d'où un seul sort. */
function cibleAuHasard(P, t, env) {
  const cartes = t.CardChoices ? objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.CardChoices, env.src, env.ctrl, env)) : [];
  const joueurs = t.PlayerChoices ? vivants(P).filter(J => forgeValideJoueur(P, J.i, t.PlayerChoices, env.ctrl, env)).map(J => ({j: J.i})) : [];
  const l = [...cartes, ...joueurs];
  return l.length ? l[entierHasard(P.rng, l.length)] : null;
}
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.Random !== 'True') return yield* g(P, t, env);
  const c = cibleAuHasard(P, t, env);
  if (c) infligeDegats(P, sourceDegats(P, t, env), c, forgeNombre(P, t.NumDmg || 0, env), false);
})(FORGE_API.DealDamage.gen);
FORGE_API.PreventDamage.gen = (g => function* (P, t, env) {
  if (t.Random !== 'True') return yield* g(P, t, env);
  const c = cibleAuHasard(P, t, env), p = c && (c.j != null ? P.joueurs[c.j] : c);
  if (p) { p.prevention = (p.prevention || 0) + forgeNombre(P, t.Amount || 1, env); P.ver++; }
})(FORGE_API.PreventDamage.gen);
forgeSait('param', 'DealDamage.Random', 'DealDamage.CardChoices', 'DealDamage.PlayerChoices', 'PreventDamage.Random', 'PreventDamage.CardChoices', 'PreventDamage.PlayerChoices', 'Cleanup.Log');

/* « Target random spell or permanent » ; `Amount$ Random` : un nombre au hasard de créatures au hasard. */
FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.AtRandom !== 'True' || (t.IncludeSpellsOnStack !== 'True' && t.Amount !== 'Random')) return yield* g(P, t, env);
  const l = [...objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)), ...(t.IncludeSpellsOnStack === 'True' ? objetsZone(P, 'pile') : [])].map(o => o.id);
  const n = t.Amount === 'Random' ? (l.length ? 1 + entierHasard(P.rng, l.length) : 0) : forgeNombre(P, t.Amount || 1, env);
  const pris = melangeHasard(P.rng, l).slice(0, n);
  choixDe(P, env.src).cartes = pris;
  if (t.RememberChosen === 'True') pris.forEach(id => retiensForge(env.ctx, id));
})(FORGE_API.ChooseCard.gen);
forgeSait('param', 'ChooseCard.IncludeSpellsOnStack');

/* « Choose from three random offers » : le tirage précède le choix. */
FORGE_API.GenericChoice.gen = (g => function* (P, t, env) {
  const modes = env.op.modes;
  if (!t.NumRandomChoices || !modes) return yield* g(P, t, env);
  const tires = melangeHasard(P.rng, modes.map((_, i) => i)).slice(0, forgeNombre(P, t.NumRandomChoices, env)).sort((a, b) => a - b).map(i => modes[i]);
  yield* g(P, {...t, NumRandomChoices: undefined}, {...env, op: {...env.op, modes: tires}});
})(FORGE_API.GenericChoice.gen);
forgeSait('param', 'GenericChoice.NumRandomChoices');

/* Typhoid Mary : « choose one at random. If you discarded a card this turn, you choose one instead ». La question se
   pose quand les modes se prennent, d'où une propriété calculée plutôt qu'un drapeau. */
effetForge = (g => function (face, t, ...r) {
  const e = g(face, t, ...r);
  if (e && e.modes && t && t.Random === 'Compare' && t.RandomCompareSVar) e.modes = {...e.modes, hasardSi: {v: t.RandomCompareSVar, cmp: t.RandomCompare || 'GE1', face}};
  return e;
})(effetForge);
prepareEffets = (g => function* (P, j, src, effet, ...r) {
  const h = effet && effet.modes && effet.modes.hasardSi;
  if (!h) return yield* g(P, j, src, effet, ...r);
  const env = {face: h.face, ctx: {cibles: [], memo: [], memoJ: []}, src, ctrl: j, op: {}}, m = /^([A-Z]{2})(.+)$/.exec(h.cmp);
  return yield* g(P, j, src, {...effet, modes: {...effet.modes, hasard: compareForge(forgeNombre(P, h.v, env), m[1], +m[2])}}, ...r);
})(prepareEffets);
forgeSait('param', 'Charm.RandomCompareSVar', 'Charm.RandomCompare');

/* —— Tous les noms —————————————————————————————————————————————————————— */

/* L'équipement n'ajoute que les noms des cartes de créature non légendaires (Spy Kit). */
const portePlusieursNoms = (P, o) => !!P && o.zone === 'champ' && P.champ.some(id => {
  const e = obj(P, id);
  return !!e && e.att === o.id && (e.def.statiques || []).some(s => s.s === 'forge' && s.t.AddNames === 'AllNonLegendaryCreatureNames');
});
const nomDeCreatureSimple = d => !!d && (d.types || []).includes('creature') && !(d.supers || []).includes('legendary') && !d.jeton;
propObjet = (g => function (P, o, c, p, src, ctrl, env) {
  const r = g(P, o, c, p, src, ctrl, env);
  if (r || !/^named/.test(p) || o.j != null || !portePlusieursNoms(P, o)) return r;
  const nom = p.slice(5).replace(/;/g, ',').replace(/_/g, ' '), d = defNommee(nom) || ([...P.objets.values()].find(x => x.def && x.def.nom === nom) || {}).def;
  return nomDeCreatureSimple(d);
})(propObjet);
/* « Shares a name with… » : la réponse est oui dès que l'autre objet est une créature simple ; on la cherche en prêtant tour à tour son nom. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const r = g(P, o, p, c, src, ctrl, env), nie = /^doesNotShareNameWith/.test(p);
  if (!(nie ? r : /^sharesNameWith/.test(p) && !r) || !portePlusieursNoms(P, o)) return r;
  const noms = new Set([...P.objets.values()].filter(x => x.id !== o.id && x.def && nomDeCreatureSimple(x.def)).map(x => x.def.nom));
  for (const nom of noms) if (g(P, {...o, def: {...o.def, nom}}, p, c, src, ctrl, env) !== r) return !r;
  return r;
})(proprieteDesignee);
forgeSait('param', 'Continuous.AddNames');

/* —— Payer autrement ———————————————————————————————————————————————————— */

/* « Tap any number of untapped creatures you control. This spell costs {1} less for each » : la convocation, sans les couleurs. */
FORGE_REECRITURES.push(
  [/^(A:SP\$ DealDamage) \| AnnounceTitle\$ how many creatures to tap \| Announce\$ Tapped \|/m, '$1 |'],
  [/^S:Mode\$ RaiseCost \| ValidCard\$ Card\.Self \| Type\$ Spell \| Cost\$ tapXType<Tapped\/Creature> \|.*$/m, 'K:Engage tes creatures'],
  [/^S:Mode\$ ReduceCost \| ValidCard\$ Card\.Self \| Type\$ Spell \| Amount\$ Tapped \|.*\n/m, ''],
  /* Goblin Polka Band : « {2}, {T}: Tap any number of random target creatures. Activate only by paying {R} for each target » —
     le X annoncé est le nombre de cibles. */
  [/Announce\$ TgtNum \| AnnounceTitle\$ [^|]*\| Cost\$ X 2 T \| XColor\$ R \|(.*)TargetMin\$ TgtNum \| TargetMax\$ TgtNum/, 'Cost$$ X 2 T | XColor$$ Red |$1TargetMin$$ X | TargetMax$$ X'],
  [/^SVar:X:SVar\$TgtNum$/m, 'SVar:X:Count$$xPaid'],
  /* Captain America : la valeur de l'équipement lancé se lit au paiement, comme celle d'un permanent sacrifié. */
  [/Cost\$ 3 Unattach<Equipment\.Attached\+cmcEQX\/[^>]*> \| Announce\$ X \| XAnnounceTitle\$ [^|]*\|([^\n]*\n)SVar:X:Count\$xPaid/, 'Cost$$ 3 Unattach<1/Equipment.Attached> |$1SVar:X:Sacrificed$$CardManaCost'],
  /* Highway Reaver : la statique vit sur le champ, tant que la vitesse est au plus haut. */
  [/^S:Mode\$ Continuous \| AffectedDefined\$ Self \| Condition\$ MaxSpeed \| AddStaticAbility\$ FreebieReaving \|.*$/m, 'S:Mode$$ ExhumeGratuite | Condition$$ MaxSpeed | CheckSVar$$ ReavingX | SVarCompare$$ LT1'],
  [/Blitz:CardManaCost:Spell\.Creature \| Duration\$ Perpetual/, 'Blitz:CardManaCost | Duration$$ Perpetual']
);
forgeSait('kw', 'Engage tes creatures');
motCleForge = (g => function (def, k, face, jetons) {
  if (k !== 'Engage tes creatures') return g(def, k, face, jetons);
  def.params.convocation = true; def.params.sansCouleur = true;
  return true;
})(motCleForge);
reduit = (g => function (o, c, creatures, m) {
  return o.def.params.sansCouleur ? moinsGenerique(c, creatures.length) : g(o, c, creatures, m);
})(reduit);
forgeSait('param', 'Tap.XColor');
forgeValeurs('Tap.XColor', Object.keys(LETTRE_XCOULEUR));

/* « Unattach an Equipment from Captain America » : choisi parmi ceux qu'il porte. */
COUTS_B.Unattach = (g => function (c, n, p) {
  if (p[1] !== 'Equipment.Attached') return g(c, n, p);
  c.lanceEquip = true; return true;
})(COUTS_B.Unattach);
/* « Exile an artifact you control or an artifact card from your graveyard » (Cogwork Progenitor). */
COUTS_B.ExileCtrlOrGrave = (c, n, p) => typeof n === 'number' && (c.exileIciOuLa = {n, desc: descForge((p[1] || 'Card').replace(/[.+]Other$/, ''))}, true);
CHAMPS_COUTS_B.push('lanceEquip', 'exileIciOuLa');
forgeSait('cout', 'ExileCtrlOrGrave');
const equipementsPortes = (P, o) => P.champ.filter(id => obj(P, id).att === o.id && (obj(P, id).def.sousTypes || []).includes('equipment'));
const exilablesIciOuLa = (P, j, o, d) => [...champDe(P, j).map(x => x.id), ...P.joueurs[j].cimetiere].filter(id => id !== o.id && correspond(P, obj(P, id), d, o, j));
coutAutrePossibleB = (g => function (P, j, o, c) {
  return (!c.lanceEquip || equipementsPortes(P, o).length > 0) && (!c.exileIciOuLa || exilablesIciOuLa(P, j, o, c.exileIciOuLa.desc).length >= c.exileIciOuLa.n) && g(P, j, o, c);
})(coutAutrePossibleB);
paieAutreB = (g => function* (P, j, o, c) {
  if (c.lanceEquip) {
    const [id] = yield* choisitCartes(P, j, equipementsPortes(P, o), 1, msg('qv.choisir'), 'cartes', 1), e = id != null && obj(P, id);
    if (e) { P.coutPaye = {...(P.coutPaye || {}), sacrifies: [instantane(P, e)]}; e.att = null; P.ver++; }
  }
  if (c.exileIciOuLa) {
    const pris = yield* choisitCartes(P, j, exilablesIciOuLa(P, j, o, c.exileIciOuLa.desc), c.exileIciOuLa.n, msg('qv.choisir'), 'sacrifice', c.exileIciOuLa.n);
    P.coutPaye = {...(P.coutPaye || {}), exiles: [...((P.coutPaye || {}).exiles || []), ...pris.map(id => deplace(P, id, 'exil'))]};
  }
  yield* g(P, j, o, c);
})(paieAutreB);

/* « You may pay {0} rather than pay the unearth cost of the first unearth ability you activate each turn ». */
forgeStatique('ExhumeGratuite', [], () => {});
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k);
  if (!r || !r.effet || !r.effet.ops.some(x => x.op === 'exhume') || !r.cout.mana || !r.cout.mana.total) return r;
  return statiquesMode(P, 'ExhumeGratuite').some(({src, s}) => src.ctrl === j && conditionForge(P, s.t, envStatique(src, s))) ? {...r, cout: {...r.cout, mana: coutManaVide()}} : r;
})(capaciteReduite);
forgeSait('kwval', 'unearth:cardmanacost', 'blitz:cardmanacost');
forgeSait('filtre', 'withoutUnearth', 'withoutBlitz');
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'withoutUnearth') return !(o.def.capacites || []).some(k => k.effet && k.effet.ops.some(x => x.op === 'exhume'));
  return p === 'withoutBlitz' ? !o.def.blitz : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
