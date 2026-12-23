/* =====================================================================
   js/forge/cartes/forgeDerniersU.js — Les secteurs, le booster et ce qui quitte la partie pour de bon

   Lot F372, suite de js/forge/cartes/forgeDerniersT.js :
   - Feather, Radiant Arbiter : une copie par créature choisie, à deux manas l'une ;
   - 1996 World Champion : un emblème pris dans le deck avant la partie ;
   - Booster Tutor : un booster tiré des scripts de l'appareil ;
   - Space Beleren : trois secteurs, que les bloqueurs ne franchissent pas ;
   - Urza, Academy Headmaster : une capacité au hasard parmi celles qui ont une cible ;
   - AWOL, Blacker Lotus, Look at Me, I'm the DCI : retirer de la partie, sans retour ;
   - Yume : personne n'aide à payer (simplification déjà tenue pour « assist »), son déclencheur n'a donc rien à entendre.
   ===================================================================== */

FORGE_REECRITURES.push(
  [/^T:Mode\$ SpellAbilityCast \| ValidSA\$ Spell\.nonCreature \| ValidActivatingPlayer\$ You \| IsSingleTarget\$ True \| TargetsValid\$ Card\.Self/m,
    'T:Mode$$ SpellCast | ValidCard$$ Card.nonCreature | ValidActivatingPlayer$$ You | IsSingleTarget$$ True | TargetsValid$$ Card.Self'],
  [/^SVar:TrigChoose:DB\$ ChooseCard \|.*Choices\$ Creature\.Other\+CanBeTargetedByTriggeredSpellAbility\b.*$/m, 'SVar:TrigChoose:DB$$ CopiesParCreature'],
  [/^SVar:CopySpell:DB\$ CopySpellAbility \| DefinedTarget\$ ChosenCard \| UnlessCost\$ CopyCost .*\n/m, ''],
  [/^SVar:CopyCost:Count\$ChosenSize\/Times\.2\n/m, ''],
  [/^A:SP\$ MakeCard \| Booster\$ True \|.*$/m, 'A:SP$$ OuvreBooster'],
  [/^SVar:SectorBlock:Mode\$ CantBlockBy \|.*ValidBlockerRelative\$ Creature\.DifferentSector.*\n/m, ''],
  [/\bAB\$ Effect \|(.*)StaticAbilities\$ SectorBlock\b/, 'AB$$ SecteursEtanches |$1'],
  [/\bGenericChoice \|(.*)\bAtRandom\$ Urza \|/g, 'Charm |$1Random$$ True |'],
  [/^T:Mode\$ SpellCast \|.*ValidSA\$ Spell\.ManaSpentBy Player\.Other \|.*\n/m, ''],
  [/^SVar:TrigDraw:DB\$ Draw \| Defined\$ You & TriggeredSpellAbility>ManaSpender\.Other.*\n/m, '']
);

/* Les descriptions des modes, que la question montre déjà. */
forgeSait('param', 'Charm.ShowChoice');

/* —— Feather ————————————————————————————————————————————————————————————— */

/* « Choose any number of other creatures that spell could target. You may pay {2} for each. » : on ne propose que ce qui se paie. */
forgeEffet('CopiesParCreature', [], function* (P, t, env) {
  const e = (env.ctx && env.ctx.evt) || {}, it = P.pile.find(x => x.id === e.id), o = obj(P, e.id), j = env.ctrl;
  if (!it || !o || !env.src) return;
  const k = it.effets.findIndex(ef => ef.cibles.some(c => c.length)), i = k < 0 ? -1 : it.effets[k].cibles.findIndex(c => c.length);
  if (k < 0) return;
  const ids = ciblesLegales(P, it.effets[k].slots[i], o, j, o.def.couleurs || []).filter(c => typeof c === 'number' && c !== env.src.id && obj(P, c) && obj(P, c).zone === 'champ' && estCreature(obj(P, c)));
  let max = 0;
  while (max < ids.length && planPaiement(P, j, coutMana(`{${2 * (max + 1)}}`), 0)) max++;
  if (!max) return;
  const pris = yield* choisitCartes(P, j, ids, max, msg('q.copiesDeuxManas'), 'cartes', 0);
  if (!pris.length || !paieMana(P, j, coutMana(`{${2 * pris.length}}`), 0)) return;
  for (const id of pris) {
    const n = P.pile.length;
    yield* copieSort(P, j, o, it, false);
    P.pile.slice(n).forEach(x => { x.effets[k].cibles[i] = [id]; });
  }
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* La copie d'une aura vise ce que visait l'aura, et le jeton naît attaché : sans cela, il quittait le champ aussitôt. */
copieSort = (g => function* (P, j, o, it, nouvelles) {
  const n = P.pile.length;
  yield* g(P, j, o, it, nouvelles);
  const vise = it.effets.find(ef => ef.aura);
  if (vise) P.pile.slice(n).forEach(x => x.effets.filter(ef => ef.ops.some(op => op.op === 'copieJeton')).forEach(ef => { ef.slots = vise.slots; ef.cibles = vise.cibles.map(c => c.slice()); }));
})(copieSort);
OPS.copieJeton = (g => function* (P, op, ctx) {
  const n = P.champ.length;
  yield* g(P, op, ctx);
  const c = op.def.aura && ctx.cibles && [].concat(...ctx.cibles)[0], o = obj(P, P.champ[n]);
  if (c == null || !o) return;
  if (typeof c === 'object') o.attJoueur = c.j; else o.att = c;
  P.ver++;
})(OPS.copieJeton);

/* —— Un emblème pris dans le deck ———————————————————————————————————————— */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^MayEffectFromOpeningDeck:(\w+)$/.exec(k), t = m && forgeSousCapacite(face, m[1]);
  if (!m) return g(def, k, face, jetons);
  /* Révéler la carte, puis l'effet : la révélation se lit dans la question, seule la suite se joue. */
  const e = t && t.SubAbility && effetForge(face, forgeSousCapacite(face, t.SubAbility), jetons);
  if (!e || e.modes || e.cibles.length) return false;
  def.ouvertureDeck = {effet: e};
  return true;
})(motCleForge);
forgeSait('kw', 'MayEffectFromOpeningDeck');
effetsOuverture = (g => function* (P) {
  yield* g(P);
  for (const j of ordreApnap(P)) {
    const vus = new Set();
    for (const id of P.joueurs[j].bibliotheque.slice()) {
      const o = obj(P, id), ov = o && o.def.ouvertureDeck;
      if (!ov || vus.has(o.def.nom)) continue;
      vus.add(o.def.nom);
      if ((yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.reveleDuDeck', {carte: o.def.nom}), source: id})) !== 1) continue;
      yield* executeOps(P, ov.effet.ops, {source: id, ctrl: j, cibles: [], trouves: [], x: 0, memo: [], memoJ: []});
    }
  }
})(effetsOuverture);

/* —— Le booster —————————————————————————————————————————————————————————— */

/* Quinze cartes au hasard parmi celles dont l'appareil a le script : il n'en connaît ni l'édition ni la rareté. */
forgeEffet('OuvreBooster', [], function* (P, t, env) {
  const tout = cartesDesScripts().filter(c => !/\b(Plane|Phenomenon|Scheme|Vanguard|Conspiracy|Dungeon)\b/.test(c.types)), noms = new Set(), j = env.ctrl;
  for (let k = 0; tout.length && k < 60 && noms.size < Math.min(15, tout.length); k++) noms.add(tout[entierHasard(P.rng, tout.length)].nom);
  const defs = [...noms].map(defNommee).filter(Boolean);
  if (!defs.length) { jn(P, 'jn.boosterVide'); return; }
  jn(P, 'jn.booster', {jo: P.joueurs[j].nom, cartes: defs.map(d => d.nom).join(', ')});
  const jouables = defs.map(d => d.couverture && d.couverture.etat === 'complete' && !d.types.includes('land') ? d.mv : -1);
  const d = defs[yield* choisitUn(P, j, defs.map(x => x.nom), msg('q.boosterCarte'), jouables.indexOf(Math.max(...jouables)), env.ctx.source)];
  conjure(P, j, d);
  jn(P, 'jn.conjure', {jo: P.joueurs[j].nom, carte: d.nom});
}, (t, op) => { op.op = 'pioche'; op.n = 1; op.hostile = false; });

/* —— Les secteurs ———————————————————————————————————————————————————————— */

const SECTEURS = ['alpha', 'beta', 'gamma'];
const nomsSecteurs = () => SECTEURS.map(s => msg('qv.secteur.' + s));
/* Tant qu'un sculpteur est en jeu, une créature sans secteur en reçoit un de son contrôleur ; les adversaires du sculpteur commencent. */
stabilise = (g => function* (P) {
  const r = yield* g(P);
  if (P.fin) return r;
  const s = P.champ.map(id => obj(P, id)).find(o => o.def.params && o.def.params.sculpteur);
  if (!s) return r;
  const seuls = P.champ.map(id => obj(P, id)).filter(o => o.secteur == null && estCreature(o));
  for (const j of [...adversaires(P, s.ctrl), s.ctrl]) for (const o of seuls.filter(x => x.ctrl === j)) {
    /* Par défaut, le secteur où l'on a le moins de monde : c'est là qu'il manque un bloqueur. */
    const n = SECTEURS.map((_, k) => champDe(P, j).filter(x => x.secteur === k).length);
    o.secteur = yield* choisitUn(P, j, nomsSecteurs(), msg('q.secteurDe', {carte: o.def.nom}), n.indexOf(Math.min(...n)), o.id);
    P.ver++;
  }
  return r;
})(stabilise);
forgeEffet('SecteursEtanches', [], function* (P) { P.secteursEtanches = P.tour; P.ver++; }, (t, op) => { op.op = 'forge'; op.hostile = false; });
peutBloquer = (g => function (P, b, a) {
  return !(P.secteursEtanches === P.tour && b.secteur !== a.secteur) && g(P, b, a);
})(peutBloquer);
forgeEffet('ChooseSector', [], function* (P, t, env) {
  if (!env.src) return;
  /* Le secteur préféré : pour détruire, celui où l'adversaire pèse le plus lourd ; pour des marqueurs, le sien. */
  const detruit = /Destroy/.test(t.SubAbility || '') ? -1 : 1;
  const poids = SECTEURS.map((_, k) => P.champ.map(id => obj(P, id)).filter(o => o.secteur === k && estCreature(o)).reduce((n, o) => n + (o.ctrl === env.ctrl ? detruit : -detruit), 0));
  const k = yield* choisitUn(P, env.ctrl, nomsSecteurs(), msg('q.choisirSecteur'), poids.indexOf(Math.max(...poids)), env.ctx.source);
  choixDe(P, env.src).secteur = k;
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* —— Retirer de la partie ———————————————————————————————————————————————— */

/* La carte passe par l'exil, que les déclencheurs de départ entendent, puis elle n'est plus nulle part. */
function retireDeLaPartie(P, o) {
  const it = P.pile.findIndex(x => x.sort && x.id === o.id);
  if (it >= 0) P.pile.splice(it, 1);
  const id = o.zone === 'exil' || it >= 0 ? o.id : deplace(P, o.id, 'exil'), x = id != null && obj(P, id);
  if (!x) return;
  retireDe(tableauZone(P, x), x.id);
  P.objets.delete(x.id); P.ver++;
  jn(P, 'jn.horsPartie', {carte: P.cartes[x.cid].def.nom});
}
const RETIRE_PARTIE = function* (P, t, env) {
  const l = t.RemoveType ? objetsPartout(P).filter(o => forgeValideObjet(P, o, t.RemoveType, env.src, env.ctrl, env)) : objetsForge(P, t, env);
  l.map(o => o && o.j == null ? obj(P, suit(P, o.id)) : null).filter(Boolean).forEach(o => retireDeLaPartie(P, o));
};
forgeEffet('RemoveFromGame', [], RETIRE_PARTIE, (t, op) => { op.op = 'forge'; op.hostile = false; });
forgeEffet('RemoveFromMatch', ['RemoveType', 'IncludeSideboard', 'RemoveFromInventory', 'LogMessage'], RETIRE_PARTIE, (t, op) => { op.op = 'forge'; op.hostile = false; });
