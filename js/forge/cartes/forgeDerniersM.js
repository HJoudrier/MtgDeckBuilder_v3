/* =====================================================================
   js/forge/cartes/forgeDerniersM.js — Ce qu'une seule carte demandait encore, XI

   Lot F368, la suite :
   - le mana qu'on tire des terrains d'un autre (Drain Power, Pygmy Hippo) ;
   - un coût additionnel payé tant de fois, en deux couleurs (Primitive
     Justice), un marais dû par symbole noir (Drought) ;
   - sept cartes choisies puis mélangées, qu'on pioche à la place des siennes
     (Parallel Thoughts, Mangara's Tome) ;
   - déchaînement donné pour le tour (Rapid Fire), une créature qui se paie
     ou se détruit (Musician), une carte qu'on défausse quand on veut
     (Circling Vultures).
   Simplification : un sort ou une capacité qui sacrifie déjà autre chose ne
   peut porter le marais de Drought en plus ; il se tait, plutôt que de
   rester au prix imprimé.
   ===================================================================== */

FORGE_REECRITURES.push(
  [/^A:ST\$ Discard \| Cost\$ 0 \| Mode\$ Defined \| DefinedCards\$ Self \|[^\n]*?ActivationZone\$ Hand \| InstantSpeed\$ True/m, 'A:AB$$ DefausseLibre | Cost$$ Discard<1/CARDNAME> | ActivationZone$$ Hand'],
  /* The Celestial Toymaker : la pile choisie est déjà en exil. */
  [/^(SVar:DBHand:DB\$ ChangeZone \| Defined\$ Remembered \| Origin\$ )Library(?= \| Destination\$ Hand$)(?=[^]*NumPiledGuessedSA)/m, '$1Exile'],
  /* Le X de Musician : le nombre de marqueurs, et une créature qui ne porte pas déjà la note à payer. */
  [/ \| Keywords\$ At the beginning of your upkeep, destroy this creature unless you pay \{1\} for each music counter on it(?= \|)/, ''],
  [/Card\.withoutAt the beginning of your upkeep, destroy this creature unless you pay \{1\} for each music counter on it/, 'Card.sansNoteAPayer'],
  [/UnlessCost\$ MusicX/, 'UnlessCost$$ X'],
  [/^SVar:MusicX:/m, 'SVar:X:'],
  /* Primitive Justice : les deux hausses se lisent dans l'annonce. */
  [/^S:Mode\$ RaiseCost \| ValidCard\$ Card\.Self \| Type\$ Spell \| Cost\$ 1 [RG] \| Amount\$ AdditionalCostPayTimes[RG] \|[^\n]*\n?/gm, '']
);

/* —— Le mana des autres ————————————————————————————————————————————————— */

/* « Activates a mana ability of each land they control » : chaque terrain donne, à son contrôleur qui choisit la couleur. */
forgeEffet('ActivateAbility', ['Type', 'ManaAbility'], function* (P, t, env) {
  const l = env.op.slot != null ? ciblesForge(P, env, false).filter(x => x && x.j != null).map(x => x.j) : joueursForge(P, t, env);
  for (const j of l) for (const id of champDe(P, j).filter(o => forgeValideObjet(P, o, t.Type, env.src, env.ctrl, env)).map(o => o.id)) {
    const s = sourcesMana(P, j).find(x => x.id === id);
    if (s) activeSource(P, j, s, yield* choisitManaOption(P, j, s.options, id, 0), null);
  }
}, (t, op) => { op.op = 'forge'; op.hostile = true; }, {prepare: t => t.ManaAbility === 'True'});
FORGE_API.DrainMana.gen = (g => function* (P, t, env) {
  const l = joueursForge(P, t, env).map(j => P.joueurs[j]), perdu = {};
  LETTRES_MANA.forEach(k => { perdu[k] = l.reduce((s, J) => s + (J.pool[k] || 0) + (J.poolR || []).filter(e => e.l === k).length, 0); });
  yield* g(P, t, env);
  if (t.RememberDrainedMana === 'True') env.ctx.nombre = LETTRES_MANA.reduce((s, k) => s + perdu[k], 0);
  if (t.DrainMana === 'True') ajouteMana(P, env.ctrl, LETTRES_MANA.map(k => k.repeat(perdu[k])).join(''));
})(FORGE_API.DrainMana.gen);
forgeSait('param', 'DrainMana.DrainMana', 'DrainMana.RememberDrainedMana');

/* —— Des coûts en plus ——————————————————————————————————————————————————— */

/* « {1}{R} any number of times and/or {1}{G} any number of times » : une façon de lancer par compte, chacune avec ses cibles. */
const FOIS_DEUX = 'AdditionalCostPayTimesR,AdditionalCostPayTimesG';
function sortFois(face, t, jetons, r, v) {
  const dit = s => String(s).replace(/AdditionalCostPayTimesR/g, r).replace(/AdditionalCostPayTimesG/g, v), svars = {};
  Object.keys(face.svars).filter(k => !/^AdditionalCostPayTimes/.test(k)).forEach(k => { svars[k] = dit(face.svars[k]); });
  /* Un paiement nul ne vise rien de plus : son maillon s'ôte de la chaîne. */
  if (!v) svars.DBDestroy2 = String(svars.DBDestroy2).replace(/ \| SubAbility\$ DBDestroy3/, '');
  const suite = r ? 'DBDestroy2' : v ? 'DBDestroy3' : null;
  return effetForge({...face, svars}, {...t, Announce: undefined, AnnounceTitle: undefined, SubAbility: suite || undefined}, jetons, true);
}
capaciteForge = (g => function (def, face, t, jetons) {
  if (!t.SP || t.Announce !== FOIS_DEUX) return g(def, face, t, jetons);
  const base = sortFois(face, t, jetons, 0, 0);
  if (!base || !sortFois(face, t, jetons, 1, 1)) return false;
  def.sort = base;
  def.paieFoisDeux = {face, t, jetons, faits: {}};
  return true;
})(capaciteForge);
variantesMotsClesE = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  const f = o.def.paieFoisDeux;
  if (!f || depuis !== 'main') return;
  const base = coutSort(P, j, o, depuis), plus = (m, c, n) => { for (let k = 0; k < n; k++) m = sommeMana(m, c); return m; };
  const rouge = coutForge('1 R').cout.mana, vert = coutForge('1 G').cout.mana, artefacts = P.champ.filter(id => estType(obj(P, id), 'artifact')).length;
  for (let r = 0; r < Math.min(6, artefacts); r++) for (let v = 0; r + v < Math.min(6, artefacts); v++) {
    const m = r + v && plus(plus(base, rouge, r), vert, v);
    if (!m || !payableAvec(P, j, o, m, 0)) continue;
    const cle = 'foisR' + r + 'G' + v;
    f.faits[cle] = f.faits[cle] || {...o.def, sort: sortFois(f.face, f.t, f.jetons, r, v), paieFoisDeux: null};
    essaie(cle, m, null, f.faits[cle]);
  }
})(variantesMotsClesE);
forgeSait('param', 'Destroy.Announce', 'Destroy.AnnounceTitle');

/* Expert-Level Safe : « put all cards exiled with ~ into your hand », avec un `ChangeNum` qui ne borne rien. */
FORGE_REECRITURES.push([/^(SVar:DBOpenSafe:DB\$ ChangeZoneAll \| )ChangeNum\$ All \| /m, '$1']);

/* Drought : « for each black mana symbol in their mana costs », un marais de plus, par permanent qui le dit. */
const taxeNoire = t => t.Mode === 'RaiseCost' && t.ForEachShard === 'Black' && /^Sac<1\/\w+>$/.test(t.Cost || '') && /^(Spell|Ability)$/.test(t.Type || '');
statiqueTenable = (g => function (t) { return taxeNoire(t) || g(t); })(statiqueTenable);
forgeSait('param', 'RaiseCost.ForEachShard');
const symbolesNoirs = c => c ? (c.couleurs.B || 0) + c.hybrides.filter(h => h.includes('B')).length : 0;
function maraisDus(P, genre, cout) {
  const n = symbolesNoirs(cout), l = n ? statiquesMode(P, 'RaiseCost').filter(x => taxeNoire(x.s.t) && x.s.t.Type === genre) : [];
  return l.length ? {...coutForge(l[0].s.t.Cost).cout.sac, n: n * l.length} : null;
}
variantesSort = (g => function (P, j, o, depuis) {
  const l = g(P, j, o, depuis);
  return l.map(v => {
    const sac = maraisDus(P, 'Spell', (v.def || o.def).cout);
    return sac ? {...v, autre: fusionAutres(v.autre, {sac})} : v;
  }).filter((v, i) => v === l[i] || (v.autre && coutAutrePossible(P, j, o, v.autre)));
})(variantesSort);
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k), sac = r && r.cout && r.genre === 'activee' ? maraisDus(P, 'Ability', k.cout.mana) : null;
  return sac ? {...r, cout: {...r.cout, sac: r.cout.sac ? {...r.cout.sac, n: 99} : sac}} : r;
})(capaciteReduite);

/* —— Une pile mise de côté ————————————————————————————————————————————— */

/* Ce qu'on vient d'exiler se mélange ; la première carte retenue encore en exil est celle du dessus. */
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (t.ShuffleChangedPile !== 'True') return yield* g(P, t, env);
  const avant = (env.ctx.memo || []).slice();
  yield* g(P, t, env);
  const pile = env.ctx.memo.filter(id => !avant.includes(id));
  melangeHasard(P.rng, pile);
  env.ctx.memo.splice(0, env.ctx.memo.length, ...avant, ...pile);
})(FORGE_API.ChangeZone.gen);
forgeSait('param', 'ChangeZone.ShuffleChangedPile');
definisEtendus = (g => function (P, v, env) {
  if (v !== 'RememberedFirst') return g(P, v, env);
  const o = forgeDefinis(P, 'Remembered', env).find(x => x && x.j == null && x.zone === 'exil');
  return o ? [o] : [];
})(definisEtendus);
forgeSait('defini', 'RememberedFirst');

/* —— Des capacités données ——————————————————————————————————————————————— */

forgeSait('kwval', 'rampage:2');
pompeForge = (g => function (P, objets, t, env) {
  const m = /(?:^|& )Rampage:(\d+)/.exec(t.KW || '');
  g(P, objets, t, env);
  if (!m) return;
  objets.filter(o => o.zone === 'champ' && !o.lki).forEach(o => (o.anime = o.anime || []).push({fin: 'tour', capacites: [capMoteur('Rampage ' + m[1], {evt: 'estBloque'}, {op: 'dechaine', n: +m[1]})]}));
  P.ver++;
})(pompeForge);
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'withoutRampage') return !capacitesDe(P, o).some(k => k.effet && k.effet.ops && k.effet.ops.some(x => x.op === 'dechaine'));
  if (p === 'sansNoteAPayer') return !capacitesDe(P, o).some(k => k.effet && k.effet.ops && k.effet.ops.some(x => x.t && x.t.DB === 'Destroy' && x.t.UnlessCost === 'X' && x.t.Defined === 'Self'));
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'withoutRampage', 'sansNoteAPayer');

/* « You may discard this card any time you could cast an instant » : un geste, non une capacité — rien ne passe par la pile. */
forgeEffet('DefausseLibre', [], function* () {}, (t, op) => { op.op = 'rien'; op.hostile = false; });
activeCapacite = (g => function* (P, j, a) {
  const o = a && obj(P, a.id), k = o && capacitesDe(P, o)[a.i], op = k && k.effet && k.effet.ops && k.effet.ops[0];
  if (!op || !op.t || op.t.AB !== 'DefausseLibre' || o.zone !== 'main') return yield* g(P, j, a);
  defausseCarte(P, o.id, j);
  return true;
})(activeCapacite);
