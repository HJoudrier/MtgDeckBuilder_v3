/* =====================================================================
   js/forge/cartes/forgeDerniersC.js — Lot F363 : ce qu'une seule carte demandait encore, III

   Trois lectures fausses d'abord, sur des cartes que l'on croyait tenues :
   - « you gain life equal to the life lost this way » (Gray Merchant of
     Asphodel, Exsanguinate, Kokusho) ne rendait rien ;
   - « deals exactly 1 damage » (Ghyrson Starn, Taii Wakeen) partait pour
     n'importe quelle quantité ;
   - « the second time this ability has resolved this turn » comptait les
     autres capacités du même permanent.
   Puis les cartes, par famille : ce que coûte une capacité ou un sort
   (Skeleton Scavengers, Back from the Brink, Security Rhox, Boreal
   Outrider), ce que l'on choisit (Mangara's Equity, Vision Charm, Liquid
   Fire, Aven Courier, Infernal Denizen, Turf War), les copies (The
   Fourteenth Doctor, Killer Cosplay, Inchblade Companion), et le reste.
   ===================================================================== */

/* —— Trois lectures fausses ————————————————————————————————————————————— */

/* `AFLifeLost` : la somme de ce que l'effet vient de faire perdre, que la suite de la capacité lit comme une variable. */
FORGE_API.LoseLife.gen = (g => function* (P, t, env) {
  const avant = P.joueurs.map(J => J.vie);
  yield* g(P, t, env);
  (env.ctx.vars = env.ctx.vars || {}).AFLifeLost = P.joueurs.reduce((s, J, i) => s + Math.max(0, avant[i] - J.vie), 0);
})(FORGE_API.LoseLife.gen);

/* Une source a infligé assez, ou exactement ce qu'il faut : la quantité est celle de l'évènement. */
FORGE_MODES.DamageDone = (j => (P, t, e, s, env) => j(P, t, e, s, env) && (!t.DamageAmount || seuilForge(P, e.n || 0, t.DamageAmount, env)))(FORGE_MODES.DamageDone);

/* Deux capacités d'un permanent se distinguent par ce qu'elles font : Sahir dit la même chose dans deux déclencheurs, qui n'en sont qu'un. */
const signatureResolution = item => item.source + '|' + (item.effets || []).flatMap(ef => (ef.ops || []).map(op => JSON.stringify(op.t || op.op || ''))).join('|');
noteResolution = (g => function (P, item) { g(P, item); if (!item.sort) plusUn(histoire(P).resolus, signatureResolution(item)); })(noteResolution);
forgeExpression = (g => function (P, v, env, n) {
  const it = P.itemRes, src = env && env.src;
  if (v === 'Count$ResolvedThisTurn' && it && !it.sort && src && it.source === src.id) return histoire(P).resolus[signatureResolution(it)] || 0;
  return g(P, v, env, n);
})(forgeExpression);

/* —— Ce que coûte une capacité ————————————————————————————————————————————— */

/* « Pay {1} for each +1/+1 counter on ~ » (Skeleton Scavengers), « exile a creature card from your graveyard and pay its mana cost » (Back from the Brink) :
   le prix se lit au moment de payer. */
const COUT_PAR_FOIS = /^Mana<1\\(\w+)>$/, COUT_DE_L_EXILE = /^(ExileFromGrave<1\/\w+>) Mana<0\\Exiled>$/;
capaciteForge = (g => function (def, face, t, jetons) {
  const fois = COUT_PAR_FOIS.exec(t.Cost || ''), exil = COUT_DE_L_EXILE.exec(t.Cost || ''), n = def.capacites.length;
  const ok = g(def, face, fois ? {...t, Cost: '0'} : exil ? {...t, Cost: exil[1]} : t, jetons);
  if (!ok || def.capacites.length !== n + 1) return ok;
  if (fois) Object.assign(def.capacites[n], {coutParFois: fois[1], faceCout: face});
  if (exil) def.capacites[n].coutDeLExile = true;
  return ok;
})(capaciteForge);
/* Les cartes du cimetière dont on peut payer le prix ; un terrain n'en a pas. */
function exilablesPayables(P, j, o, k) {
  return P.joueurs[j].cimetiere.filter(id => { const x = obj(P, id); return !!x.def.cout && !estType(x, 'land') && correspond(P, x, k.cout.exileCimetiere.desc, o, j) && !!planPaiement(P, j, {...x.def.cout, x: 0}, 0, {capacite: o, cap: k}); });
}
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k);
  if (k.coutParFois) {
    const n = Math.max(0, forgeNombre(P, k.coutParFois, {face: k.faceCout, ctx: {cibles: [], memo: [], memoJ: [], x: 0}, src: o, ctrl: j, op: {}}));
    return {...r, cout: {...r.cout, mana: {...coutManaVide(), generique: n, total: n}}};
  }
  if (!k.coutDeLExile) return r;
  /* Sans carte payable, un coût que personne ne règle : la capacité ne se propose pas. */
  const id = o.exileChoisi != null && obj(P, o.exileChoisi) ? o.exileChoisi : exilablesPayables(P, j, o, k)[0];
  if (id == null) return {...r, cout: {...r.cout, mana: {...coutManaVide(), generique: 999, total: 999}}};
  return {...r, cout: {...r.cout, mana: {...obj(P, id).def.cout, x: 0}, ...(o.exileChoisi != null ? {exileCimetiere: {...r.cout.exileCimetiere, desc: descForge('Card.ChoisiPourCout')}} : {})}};
})(capaciteReduite);
activeCapacite = (g => function* (P, j, a) {
  const o = obj(P, a.id), k = o && capacitesDe(P, o)[a.i];
  if (!k || !k.coutDeLExile) return yield* g(P, j, a);
  const [id] = yield* choisitCartes(P, j, exilablesPayables(P, j, o, k), 1, msg('qv.exilerCimetiere'), 'cartes', 1);
  if (id == null) return false;
  o.exileChoisi = id;
  try { return yield* g(P, j, a); } finally { delete o.exileChoisi; }
})(activeCapacite);
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'ChoisiPourCout') return !!src && src.exileChoisi === o.id;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* —— Ce que coûte un sort ——————————————————————————————————————————————— */

/* « You may pay {R}{G} rather than this spell's mana cost. Spend only mana produced by Treasures » (Security Rhox) : seuls les trésors paient cette façon-là ;
   le mana qui flotte, dont on ignore d'où il vient, attend. Au paiement manuel la réserve est tout ce qui paie : elle n'est pas jugée. */
function restrictionVariante(pour) {
  const m = pour && pour.sort && /^alt(\d+)$/.exec(VARIANTE_ESSAYEE || pour.sort.varianteLance || ''), s = m && (pour.sort.def.statiques || [])[+m[1]];
  return s && s.t && s.t.ManaRestriction ? s.t.ManaRestriction.toLowerCase() : null;
}
planPaiement = (g => function (P, j, cout, x, pour) {
  const r = restrictionVariante(pour);
  if (!r || paiementManuel(P, j)) return g(P, j, cout, x, pour);
  const J = P.joueurs[j], pool = J.pool;
  J.pool = Object.fromEntries(Object.keys(pool).map(k => [k, typeof pool[k] === 'number' ? 0 : pool[k]]));
  try { return g(P, j, cout, x, pour); } finally { J.pool = pool; }
})(planPaiement);
sourcesMana = (g => function (P, j, pour) {
  const l = g(P, j, pour), r = restrictionVariante(pour);
  return r ? l.filter(s => { const o = obj(P, s.id); return !!o && (car(P, o).sousTypes || []).includes(r); }) : l;
})(sourcesMana);
forgeSait('param', 'AlternativeCost.ManaRestriction');
forgeValeurs('AlternativeCost.ManaRestriction', ['Treasure']);

/* « If {S} of any of that spell's colors was spent to cast it » (Boreal Outrider) : `paieMana()` note les couleurs du mana neigeux. */
FORGE_MODES.SpellCast = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (t.SnowSpentForCardsColor !== 'True') return true;
  const o = obj(P, e.id), l = (o && o.manaDe && o.manaDe.neigeCouleurs) || '';
  return !!o && (o.def.couleurs || []).some(c => l.includes(c));
})(FORGE_MODES.SpellCast);
forgeSait('param', 'SpellCast.SnowSpentForCardsColor');

/* « You may pay an additional {1}{G} any number of times » (Taste of Paradise) est un multikicker qui n'en porte pas le nom ; Hurkyl's Final Meditation nomme
   `Affected$` ce que toutes les autres nomment `ValidCard$`. */
FORGE_REECRITURES.push(
  [/^S:Mode\$ RaiseCost \| ValidCard\$ Card\.Self \| Type\$ Spell \| Cost\$ ([^|]+?) \| Amount\$ PseudoKicker \|[^\n]*$/m, 'K:Multikicker:$1'],
  [/^SVar:PseudoKicker:Number\$0$/m, 'SVar:PseudoKicker:Count$TimesKicked'],
  [/ \| Announce\$ PseudoKicker(?= )/, ''],
  [/^(S:Mode\$ (?:RaiseCost|ReduceCost) \|) Affected\$/m, '$1 ValidCard$']);

/* —— Ce que l'on choisit ——————————————————————————————————————————————— */

/* « Choose black or red » (Mangara's Equity) : les autres couleurs sont exclues. */
FORGE_API.ChooseColor.gen = (g => function* (P, t, env) {
  if (!t.Choices) return yield* g(P, t, env);
  const l = t.Choices.toLowerCase().split(',').map(x => x.trim());
  yield* g(P, {...t, Choices: undefined, Exclude: ['white', 'blue', 'black', 'red', 'green'].filter(c => !l.includes(c)).join(',')}, env);
})(FORGE_API.ChooseColor.gen);
forgeSait('param', 'ChooseColor.Choices');
elementsTable = (g => function (face, t, genre, out, vus) {
  if (forgeApi(t) !== 'ChooseColor' || !t.Choices) return g(face, t, genre, out, vus);
  const {Choices, ...u} = t;
  out.add('param:ChooseColor.Choices');
  return g(face, u, genre, out, vus);
})(elementsTable);

/* « Choose a land type and a basic land type » (Vision Charm, Illusionary Terrain) : le second type se range à part du premier. */
FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  if (t.ChooseType2 !== 'True') return yield* g(P, t, env);
  const c = choixDe(P, env.src), premier = c.type;
  yield* g(P, t, env);
  c.type2 = c.type; c.type = premier;
})(FORGE_API.ChooseType.gen);
forgeSait('param', 'ChooseType.ChooseType2');
statiqueTenable = (g => function (t) { return g(t.AddType === 'ChosenType2' ? {...t, AddType: 'ChosenType'} : t); })(statiqueTenable);
typesCouche = (g => function (P, src, v) {
  if (v !== 'ChosenType2') return g(P, src, v);
  const k = choixDe(P, src).type2;
  return {types: [], sousTypes: k ? [k] : [], changelin: false};
})(typesCouche);

/* « As an additional cost to cast this spell, choose a number between 0 and 5 » (Liquid Fire) : le nombre se choisit ici à la résolution. */
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (t.AnnounceType === 'ChooseNumber') {
    const min = +t.Min || 0, l = Array.from({length: (+t.Max || 0) - min + 1}, (_, i) => String(min + i));
    choixDe(P, env.src).nombre = min + (yield* choisitUn(P, env.ctrl, l, msg('q.choisirNombre'), l.length - 1, env.ctx.source));
  }
  yield* g(P, t, env);
})(FORGE_API.DealDamage.gen);
forgeSait('param', 'DealDamage.Min', 'DealDamage.Max');

/* « Choose a counter on a permanent you control. Put a counter of that kind on target permanent if it doesn't have one » (Aven Courier). */
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (!t.PutOnDefined) return yield* g(P, t, env);
  const genres = [...new Set(objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).flatMap(o => Object.keys(o.marq || {}).filter(k => o.marq[k] > 0)))];
  const o = ciblesForge(P, env, false)[0];
  if (!genres.length || !o || o.lki || o.zone !== 'champ') return;
  const neuf = genres.findIndex(k => !((o.marq || {})[k] > 0));
  const k = genres[yield* choisitUn(P, env.ctrl, genres, msg('q.choisirMarqueur'), Math.max(0, neuf), env.ctx.source)];
  if (t.OnlyNewKind !== 'True' || !((o.marq || {})[k] > 0)) poseMarqueurs(P, o, k, 1, env.src);
})(FORGE_API.PutCounter.gen);
forgeSait('param', 'PutCounter.PutOnDefined', 'PutCounter.OnlyNewKind');

/* « That player chooses a contested land and gains control of it » (Turf War), « an opponent may gain control of a creature you control of their choice »
   (Infernal Denizen) : le choix revient à `Chooser$`. */
const PREND_AU_CHOIX = /^(Creature\.YouCtrl|Land\.ControlledBy TriggeredTarget\+counters_GE1_CONTESTED)$/;
FORGE_API.GainControl.gen = (g => function* (P, t, env) {
  if (!PREND_AU_CHOIX.test(t.Choices || '')) return yield* g(P, t, env);
  const j = t.Chooser ? forgeDefinis(P, t.Chooser, env).map(x => joueurDe(x))[0] : env.ctrl;
  if (j == null) return;
  const ids = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  const pris = ids.length ? yield* choisitCartes(P, j, ids, 1, msg('qv.choisir'), 'cartes', t.Optional === 'True' ? 0 : 1) : [];
  if (pris.length) yield* g(P, {...t, Choices: undefined, Chooser: undefined, Optional: undefined, _ids: pris}, env);
})(FORGE_API.GainControl.gen);
FORGE_VALEURS['GainControl.Choices'] = (v => x => PREND_AU_CHOIX.test(x) || (typeof v === 'function' ? v(x) : v.includes(x)))(FORGE_VALEURS['GainControl.Choices']);
forgeValeurs('GainControl.Chooser', ['ChosenPlayer', 'Player.Chosen', 'TriggeredSourceController']);
/* Forge échappe ici le souligné des compteurs. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const m = /^controlsLand\.(counters.+)$/.exec(p);
  return m ? champDe(P, j).some(o => estType(o, 'land') && forgeValideObjet(P, o, 'Land.' + m[1].replace(/\\/g, ''), env && env.src, ctrl, env)) : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
forgeSait('filtre', 'controlsLand.counters\\_GE1\\_CONTESTED');
