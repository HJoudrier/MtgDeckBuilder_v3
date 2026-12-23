/* =====================================================================
   js/forge/cartes/forgeDerniersQ.js — L'aura qui saute, le sort devenu créature, l'attaquant prêté

   Lot F370, suite de js/forge/cartes/forgeDerniersP.js :
   - Takklemaggot : la mort de sa victime la fait passer sur une autre, ou
     rester en enchantement qui ronge un joueur ;
   - Magar of the Magic Strings : un rituel posé face cachée, en 3/3 ;
   - Tahngarth, First Mate : prêté à l'attaquant le temps du combat ;
   - Mirrored Lotus (`Reflect`), Priest of Possibility, Experimental Lab.
   ===================================================================== */

FORGE_REECRITURES.push(
  [/^SVar:TrigChoose:DB\$ ChooseCard \| Defined\$ TriggeredCardController \| Choices\$ Creature\.CanBeEnchantedBy \|.*\| SubAbility\$ DBChangeZone(?=[ \n])/m, 'SVar:TrigChoose:DB$$ AuraSauteuse'],
  [/^SVar:TrigUpkeep:Mode\$ Phase \| Phase\$ Upkeep \| ValidPlayer\$ Player\.IsRemembered \| Execute\$ TrigDmg/m, 'SVar:TrigUpkeep:Mode$$ Phase | Phase$$ Upkeep | ValidPlayer$$ Player.Chosen | Execute$$ TrigDmg'],
  [/^SVar:TrigDmg:DB\$ DealDamage \| Defined\$ Remembered \| NumDmg\$ 1/m, 'SVar:TrigDmg:DB$$ DealDamage | Defined$$ Player.Chosen | NumDmg$$ 1'],
  /* Magar : la carte est sous la créature, son nom n'a pas à se retenir ailleurs ; la copie part d'elle. */
  [/FaceDown\$ True \| FaceDownPower\$ 3 \| FaceDownToughness\$ 3 \| FaceDownSetType\$ Creature \| StaticEffect\$ Animate \| RememberChanged\$ True \| SubAbility\$ RememberSpell/,
    'FaceDown$$ True | RememberChanged$$ True | SubAbility$$ RememberSpell'],
  [/^SVar:RememberSpell:DB\$ Animate \| RememberObjects\$ RememberedLKI \| Defined\$ Remembered \| SubAbility\$ DBCleanup/m,
    'SVar:RememberSpell:DB$$ Animate | Defined$$ Remembered | Power$$ 3 | Toughness$$ 3 | Triggers$$ DealsCDTrig | Duration$$ Permanent | SubAbility$$ PartEnExil\nSVar:PartEnExil:DB$$ Pump | Defined$$ Remembered | LeaveBattlefield$$ Exile | Duration$$ Permanent | SubAbility$$ DBCleanup'],
  [/^SVar:TrigPlay:DB\$ Play \| Defined\$ RememberedLKI \| ZoneRegardless\$ True \| CopyCard\$ True/m, 'SVar:TrigPlay:DB$$ Play | Defined$$ TriggeredSource | CopyCard$$ True'],
  [/^(SVar:TrigGainControl:DB\$) GainControl \| Defined\$ Self \| NewController\$ TriggeredAttackingPlayer \| LoseControl\$ EndOfCombat \| RememberControlled\$ True \| SubAbility\$ DBAttack/m, '$1 PreteAuCombat']
);

/* —— Takklemaggot ——————————————————————————————————————————————————————— */

forgeEffet('AuraSauteuse', [], function* (P, t, env) {
  /* L'aura a suivi sa victime avant que l'effet se résolve : c'est la carte qu'on cherche, son objet a changé. */
  const s = env.src && objetsZone(P, 'cimetiere').find(o => o.cid === env.src.cid), e = env.ctx.evt || {};
  if (!s) return;
  const mort = e.lki || passeOuPresent(P, e.ancien != null ? e.ancien : e.id), j = mort ? mort.ctrl : env.ctrl, vraie = P.cartes[s.cid].def;
  const ids = P.champ.filter(id => estCreature(obj(P, id)) && correspondBase(P, obj(P, id), vraie.aura, s, env.ctrl));
  if (ids.length) {
    const [hote] = yield* choisitCartes(P, j, ids, 1, msg('qv.choisir'), 'cartes', 1);
    if (hote != null) return void (yield* metEnJeu(P, s.id, env.ctrl, {attache: hote}));
  }
  /* Plus rien à enchanter : un enchantement ordinaire, qui blesse ce joueur à chaque entretien. */
  const nue = {...vraie, aura: null, sousTypes: vraie.sousTypes.filter(x => x !== 'aura')};
  delete nue._eph; delete nue._ecoute;
  const n = yield* metEnJeu(P, s.id, env.ctrl, {face: nue}), o = n != null && obj(P, n);
  if (!o) return;
  choixDe(P, o).joueur = j;
  animeForge(P, [o], {Duration: 'Permanent'}, {...env, src: o});
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: (t, op) => accordeAnimation({Triggers: 'TrigUpkeep'}, op)});

/* —— Tahngarth ——————————————————————————————————————————————————————————— */

/* « Until end of combat » : le contrôle se rend à la fin du combat, avant la seconde phase principale. */
forgeEffet('PreteAuCombat', [], function* (P, t, env) {
  const o = env.src && obj(P, env.src.id), cb = P.combat;
  if (!o || o.zone !== 'champ' || !cb || P.actif === o.ctrl) return;
  const avant = o.ctrl, vus = new Map();
  cb.attaquants.forEach(d => vus.set(d.j != null ? 'j' + d.j : 'p' + d.pw, d));
  const l = [...vus.values()];
  if (!l.length) return;
  const nom = d => d.j != null ? P.joueurs[d.j].nom : (obj(P, d.pw) || {def: {}}).def.nom || '';
  const pref = Math.max(0, l.findIndex(d => d.j !== env.ctrl));
  const d = l.length > 1 ? l[yield* choisitUn(P, env.ctrl, l.map(nom), msg('q.queAttaque', {carte: o.def.nom}), pref, env.ctx.source)] : l[0];
  yield* FORGE_API.GainControl.gen(P, {DB: 'GainControl', Defined: 'Self', NewController: 'TriggeredAttackingPlayer'}, env);
  if (o.ctrl === avant || o.zone !== 'champ') return;
  o.preteCombat = avant;
  cb.attaquants.set(o.id, d); P.ver++;
  jn(P, 'jn.attaque', {carte: o.def.nom, jo: nom(d)});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
finCombat = (g => function (P) {
  const r = g(P);
  P.champ.map(id => obj(P, id)).filter(o => o && o.preteCombat != null).forEach(o => {
    const j = o.preteCombat; delete o.preteCombat;
    if (P.joueurs[j] && !P.joueurs[j].elimine) { o.ctrl = j; P.ver++; }
  });
  return r;
})(finCombat);
forgeSait('param', 'AttackersDeclared.PresentDefined');

/* —— Reflect ————————————————————————————————————————————————————————————— */

/* « Reflect {0} : as this enters, each opponent may pay {0}. When they do, they create a token copy of this except it lacks this ability ». */
motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Reflect:(.+)$/.exec(k), c = m && coutForge(m[1]);
  if (!c) return g(def, k, face, jetons);
  def.capacites.push({genre: 'declenchee', reflet: true, texte: 'Reflect ' + m[1], ecoutes: [{evt: 'entre', sujet: 'soi'}],
    effet: {ops: [{op: 'reflet', cout: c.cout.mana, hostile: false}], cibles: [], modes: null}});
  return true;
})(motCleForge);
forgeSait('kw', 'Reflect');
forgeSait('kwval', 'reflect');
OPS.reflet = function* (P, op, ctx) {
  const s = sourceCtx(P, ctx);
  if (!s) return;
  const d = defJetonCopie(s.def, {capacites: s.def.capacites.filter(k => !k.reflet)});
  for (const j of adversaires(P, ctx.ctrl)) {
    if (!planPaiement(P, j, op.cout, 0)) continue;
    if ((yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.lancerCopie', {carte: s.def.nom}), source: s.id})) !== 1) continue;
    if (op.cout.total) yield* paieMana(P, j, op.cout, 0);
    yield* creeJetonsForge(P, [d], 1, [j], false, null, false);
  }
};

/* —— Priest of Possibility, Experimental Lab ——————————————————————————————— */

/* Les mots des cartes regardées, gagnés pour toujours ; une protection se prend telle qu'elle est écrite sur la carte. */
const motsVusPerpetuels = t => t.Duration === 'Perpetual' && !!t.SharedKeywordsZone;
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (!motsVusPerpetuels(t)) return yield* g(P, t, env);
  const s = env.src && obj(P, env.src.id);
  if (!s) return;
  const vues = objetsZone(P, ZONES_FORGE[t.SharedKeywordsZone]).filter(o => forgeValideObjet(P, o, t.SharedRestrictions || 'Card', env.src, env.ctrl, env));
  const mots = String(t.KW).split('&').map(k => k.trim()), pris = mots.filter(k => k !== 'Protection' && vues.some(o => ((o.def.mots || 0) & motsForge(k)) !== 0));
  if (pris.length) perpetue(P, s, {mots: motsForge(pris.join(' & '))});
  if (mots.includes('Protection')) accordeMotsValeur(P, [s], [...new Set(vues.flatMap(o => (o.def.motsForge || []).filter(k => /^Protection from /.test(k))))], true);
})(FORGE_API.Pump.gen);
FORGE_API.Pump.prepare = (p => function (t, op) { return motsVusPerpetuels(t) || !p || p.call(this, t, op); })(FORGE_API.Pump.prepare);
forgeSait('param', 'Pump.SharedKeywordsZone', 'Pump.SharedRestrictions');
forgeSait('kwval', 'protection');

forgeSait('filtre', 'canReceiveCounters P1P1', 'canBeTurnedFaceUp');
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'canReceiveCounters P1P1') return o.zone === 'champ' && !o.lki;
  /* Une carte manifestée qui n'est pas un permanent reste face cachée. */
  if (p === 'canBeTurnedFaceUp') return !!o.faceCachee && !!o.vraieDef && !o.vraieDef.types.some(x => x === 'instant' || x === 'sorcery');
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* Jetfire : le X d'un mana qui passe par la pile a un plancher, et se décrit. */
forgeSait('param', 'ManaRestreintPile.XMin', 'ManaRestreintPile.AmountDesc');
