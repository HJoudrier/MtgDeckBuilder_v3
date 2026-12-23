/* =====================================================================
   js/forge/cartes/forgeRaresM.js — Des échéances et des échanges que peu de cartes demandent

   Lot F337 :
   - « the next spell you cast… » (`ForgetOnCast$`) ne vaut que pour un
     sort : l'effet s'éteint au lancement (Quicken, Xho Cai, Stonehide
     Ancient) ;
   - « at the beginning of the declare attackers step » : l'attaquant
     renvoyé du tour d'avant revient engagé et attaquant (Meandering
     Towershell, Noctis) ;
   - « each player gains control of a permanent controlled by the next
     player », choisi par l'un ou par chacun (Inniaz, Order of Succession) ;
   - le jeton sacrifié à la fin du combat (Phantom Steed), le jeton
     sacrifié à l'entretien (Firion) ;
   - attaquer ou bloquer en engageant une autre créature (Hollow Warrior),
     ou contre un mana compté (Whipgrass Entangler) ;
   - « the next time it would deal damage, double » (Desperate Gambit) ;
   - rien ne se contrecarre, capacités comprises (Spider-Punk) ;
   - qui n'a rien fait à son dernier tour ne se fait pas attaquer (Arboria).
   ===================================================================== */

/* —— Le prochain sort seulement ————————————————————————————————————————————— */

/* `Card.IsRemembered` sans rien de retenu (North Star, « for one spell ») : le premier sort lancé use la faveur. */
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  const f = t.ForgetOnCast && t.ForgetOnCast !== 'False' ? String(t.ForgetOnCast).trim() : null;
  if (!f) return yield* g(P, t, env);
  const avant = new Set((P.effets || []).map(e => e.id));
  yield* g(P, t, env);
  (P.effets || []).filter(e => !avant.has(e.id)).forEach(e => { e.oubliLance = {filtre: f === 'Card.IsRemembered' && !e.memo.length ? 'Card.YouCtrl' : f, face: env.op.face}; });
})(FORGE_API.Effect.gen);

/* Après les capacités « when you cast this spell », que le sort a déjà reçues : la cascade accordée par l'effet joue encore. */
collecteRetardes = (g => function (P, e) {
  if (e.t === 'lance' && P.effets && P.effets.some(x => x.oubliLance)) {
    const s = obj(P, e.id) || P.lkis.get(e.id) || null;
    P.effets.filter(x => x.oubliLance && x.ctrl === e.joueur && s &&
      forgeValideObjet(P, s, x.oubliLance.filtre, x, x.ctrl, envStatique(x, {face: x.oubliLance.face}), true)).forEach(x => finEffet(P, x));
  }
  return g(P, e);
})(collecteRetardes);

/* —— Au début de la déclaration des attaquants ——————————————————————————————— */

FORGE_PHASES['Declare Attackers'] = 'attaquants';
/* L'étape a lieu même si personne n'attaque : ce qui revient attaquant suffit à ouvrir le combat. */
declareAttaquants = (g => function* (P) {
  const n = yield* g(P);
  const attendu = (P.retardes || []).filter(r => r.t.Phase === 'Declare Attackers').length;
  emet(P, {t: 'etape', etape: 'attaquants', actif: P.actif});
  if (!attendu || n) return n;
  collecteDeclencheurs(P);
  return P.retardes.filter(r => r.t.Phase === 'Declare Attackers').length < attendu ? 1 : 0;
})(declareAttaquants);

/* `ThisTurn$` avec un joueur désigné : « on your next turn », et ce tour-là seulement. Le propriétaire
   (`Player.CardOwner`) se lit tout de suite : la carte exilée n'est plus là pour le dire. */
FORGE_API.DelayedTrigger.gen = (g => function* (P, t, env) {
  if (t.Phase !== 'Declare Attackers') return yield* g(P, t, env);
  const prochain = t.ThisTurn === 'True' && !!t.DelayedTriggerDefinedPlayer, R = durees(P).retardes, n = R.length;
  yield* g(P, {...t, ThisTurn: prochain ? undefined : t.ThisTurn, ValidPlayer: undefined}, env);
  const r = durees(P).retardes[n];
  if (!r) return;
  if (prochain) { r.apresTour = P.tour; r.seulTour = true; }
  else if (t.ValidPlayer) r.joueurCible = /CardOwner/.test(t.ValidPlayer) && env.src ? env.src.prop : env.ctrl;
})(FORGE_API.DelayedTrigger.gen);
finDuTour = (g => function (P) {
  if (P.retardes) P.retardes = P.retardes.filter(r => !(r.seulTour && P.tour > r.apresTour && P.actif === r.joueurCible));
  return g(P);
})(finDuTour);

/* —— Donner au voisin ——————————————————————————————————————————————————————— */

const DON_CHOISI = /^Choose(FromPlayerToTheirRight|NextPlayerInChosenDirection)$/;
FORGE_API.GainControlVariant.prepare = (p => (t, op) => (DON_CHOISI.test(t.ChangeController || '') ? !!t.AllValid : p(t, op)))(FORGE_API.GainControlVariant.prepare);
/* Tous les choix d'abord, à partir de l'auteur, puis tous les changements de main ensemble. */
FORGE_API.GainControlVariant.gen = (g => function* (P, t, env) {
  if (!DON_CHOISI.test(t.ChangeController || '')) return yield* g(P, t, env);
  const droite = t.ChangeController === 'ChooseFromPlayerToTheirRight', sens = droite ? -1 : choixDe(P, env.src).sens || 1;
  const dons = [];
  for (let k = 0, j = env.ctrl; k < vivants(P).length; k++, j = voisinDansLeSens(P, j, sens)) {
    const chez = voisinDansLeSens(P, j, sens);
    if (chez === j) continue;
    const ids = champDe(P, chez).filter(o => forgeValideObjet(P, o, t.AllValid, env.src, env.ctrl, env)).map(o => o.id);
    const [id] = yield* choisitCartes(P, droite ? env.ctrl : j, ids, 1, msg('q.donAu', {jo: P.joueurs[j].nom}), 'cartes', 1);
    if (id != null) dons.push([id, j]);
  }
  dons.forEach(([id, j]) => { const o = obj(P, id); if (o && o.zone === 'champ' && o.ctrl !== j) { o.ctrl = j; o.pret = false; P.ver++; } });
})(FORGE_API.GainControlVariant.gen);

/* —— Le jeton d'un combat, le jeton d'un tour ————————————————————————————————— */

const ECHEANCES_JETON = {SacrificeCombat: 'sacCombat', SacrificeUpkeep: 'sacEntretien'};
const sansEcheance = t => (ECHEANCES_JETON[t.AtEOT] ? {...t, AtEOT: undefined} : t);
FORGE_API.CopyPermanent.prepare = (p => function (t, op) { return p.call(this, sansEcheance(t), op); })(FORGE_API.CopyPermanent.prepare);
FORGE_API.CopyPermanent.gen = (g => function* (P, t, env) {
  const fin = ECHEANCES_JETON[t.AtEOT], ote = t.RemoveKeywords === 'Soulbond';
  if (!fin && !ote) return yield* g(P, t, env);
  const avant = new Set(P.champ);
  yield* g(P, sansEcheance(t), env);
  P.champ.filter(id => !avant.has(id)).map(id => obj(P, id)).filter(o => o.jeton).forEach(o => {
    if (fin) o.echeance = {genre: fin, j: env.ctrl, tour: P.tour};
    /* « … and loses soulbond » : il ne s'apparie plus de lui-même. */
    if (ote) o.def = {...o.def, capacites: o.def.capacites.filter(k => !(k.effet && k.effet.ops.some(x => x.api === 'Apparier')))};
    P.ver++;
  });
})(FORGE_API.CopyPermanent.gen);
forgeSait('param', 'CopyPermanent.AddStaticAbilities', 'CopyPermanent.RemoveKeywords');
forgeValeurs('CopyPermanent.RemoveKeywords', ['Soulbond']);
finCombat = (g => function (P) {
  const r = g(P);
  P.champ.filter(id => (obj(P, id).echeance || {}).genre === 'sacCombat').forEach(id => sacrifie(P, id));
  return r;
})(finCombat);
/* « At the beginning of your next upkeep », joué dès l'ouverture du tour. */
debutDuTour = (g => function (P) {
  P.champ.filter(id => { const e = obj(P, id).echeance; return !!e && e.genre === 'sacEntretien' && e.j === P.actif && P.tour > e.tour; }).forEach(id => sacrifie(P, id));
  return g(P);
})(debutDuTour);
FORGE_API.Animate.prepare = (p => function (t, op) { return p.call(this, t.AtEOT === 'SacrificeCtrl' ? {...t, AtEOT: 'Sacrifice'} : t, op); })(FORGE_API.Animate.prepare);

/* —— Attaquer et bloquer contre un prix ————————————————————————————————————— */

const TAXE_ENGAGE = /^tapXType<1\/Creature\.!(attacking|blocking)>$/;
/* Le prix écrit en SVar (« {1} for each Cleric ») se compte comme un X. */
statiqueForge = (g => function (face, t, jetons) {
  if (!/^Cant(Attack|Block)Unless$/.test(t.Mode || '')) return g(face, t, jetons);
  if (TAXE_ENGAGE.test(t.Cost || '') && t.Mode === 'CantBlockUnless') return g(face, t, jetons);
  if (!/^\w{2,}$/.test(t.Cost || '') || /^\d+$/.test(t.Cost) || !face.svars[t.Cost]) return g(face, t, jetons);
  const s = g(face, {...t, Cost: 'X'}, jetons);
  return s && {...s, t};
})(statiqueForge);

/* Le temps de payer, les attaquants choisis comptent comme attaquants : ils ne s'engagent pas les uns pour les autres. */
paieTaxesAttaque = (g => function* (P, j, choisis) {
  if (!P.combat || !statiquesMode(P, 'CantAttackUnless').some(x => TAXE_ENGAGE.test(x.s.t.Cost || ''))) return yield* g(P, j, choisis);
  for (const [id, d] of choisis) P.combat.attaquants.set(id, d);
  yield* g(P, j, choisis);
  P.combat.attaquants.clear();
})(paieTaxesAttaque);
taxeBlocage = (g => function (P, o, vie) {
  const L = statiquesMode(P, 'CantBlockUnless');
  return L.length && L.every(x => TAXE_ENGAGE.test(x.s.t.Cost || '')) ? 0 : g(P, o, vie);
})(taxeBlocage);
/* La plus faible des créatures dégagées qui ne bloquent pas s'engage ; sans elle, le bloqueur renonce. */
retireBloqueursSeuls = (g => function (P, cb) {
  for (const b of [...cb.bloqueurs.keys()]) {
    const o = obj(P, b);
    const du = o && statiquesMode(P, 'CantBlockUnless').some(x => TAXE_ENGAGE.test(x.s.t.Cost || '') && objetOuRien(P, o, x.s.t.ValidCard, x.src, envStatique(x.src, x.s)));
    if (!du) continue;
    const aide = champDe(P, o.ctrl).filter(x => estCreature(x) && !x.engage && x.id !== b && !cb.bloqueurs.has(x.id))
      .sort((x, y) => car(P, x).force + car(P, x).endurance - car(P, y).force - car(P, y).endurance)[0];
    if (aide) engageObjet(P, aide); else retireBloqueur(cb, b);
  }
  return g(P, cb);
})(retireBloqueursSeuls);

/* —— « The next time » : un doublement qui ne sert qu'une fois ————————————————— */

/* L'effet du commandement qui s'exile lui-même. */
function effetSExile(face, nom) {
  const w = nom && forgeSousCapacite(face, nom);
  return !!w && w.DB === 'ChangeZone' && w.Defined === 'Self' && w.Origin === 'Command' && w.Destination === 'Exile' && !w.SubAbility;
}
formeRemplacement = (g => function (face, r) {
  const f = g(face, r);
  if (f) return f;
  if (r.Event === 'Counter' && r.Layer === 'CantHappen' && r.ValidSA === 'Spell,Activated,Triggered' && !r.ValidCard) return 'contreTout';
  const w = r.Event === 'DamageDone' && r.ReplaceWith && !r.Optional ? forgeSousCapacite(face, r.ReplaceWith) : null;
  return w && w.DB === 'ReplaceEffect' && w.VarName === 'DamageAmount' && effetSExile(face, w.SubAbility) ? 'quantite' : null;
})(formeRemplacement);
/* Après la quantité refaite, l'effet qui a servi s'en va. */
quantiteRemplacee = (g => function (P, evenement, n, quoi) {
  const seuls = evenement === 'DamageDone' && n > 0 ? remplacementsEnJeu(P).filter(({src, r}) => r.forme === 'quantite' && r.t.Event === 'DamageDone' && src.zone === 'effet' &&
    effetSExile(r.face, (forgeSousCapacite(r.face, r.t.ReplaceWith) || {}).SubAbility)) : [];
  const r = g(P, evenement, n, quoi);
  seuls.filter(({src, r: x}) => quoi.src && (x.t.IsCombat !== 'True' || quoi.combat) && forgeValideObjet(P, quoi.src, x.t.ValidSource || 'Card', src, src.ctrl, envRemplacement(src, x), true))
    .forEach(x => finEffet(P, x.src));
  return r;
})(quantiteRemplacee);

/* —— Rien ne se contrecarre ————————————————————————————————————————————————— */

const contreInterdit = P => remplacementsEnJeu(P).some(x => x.r.forme === 'contreTout');
incontrecarrable = (g => function (P, o) { return contreInterdit(P) || g(P, o); })(incontrecarrable);
contreElement = (g => function (P, it, env, dest) { return contreInterdit(P) ? null : g(P, it, env, dest); })(contreElement);

/* —— Les joueurs restés tranquilles ————————————————————————————————————————— */

noteHistorique = (g => function (P, e) {
  g(P, e);
  if ((e.t === 'lance' && e.joueur === P.actif) || (e.t === 'entre' && !e.jeton && e.ctrl === P.actif)) histoire(P).agi = true;
})(noteHistorique);
/* Arboria retient les joueurs qui ont agi ; le moteur garde déjà le dernier tour de chacun (js/forge/lecture/forgeParamsZ.js). */
const PLEINE_PAIX = 'Player.!IsRemembered';
statiqueTenable = (g => function (t) { return t.Mode === 'CantAttack' && t.Target === PLEINE_PAIX ? g({...t, Target: 'Player'}) : g(t); })(statiqueTenable);
defenseurVise = (g => function (P, def, v, src, env) {
  return v === PLEINE_PAIX ? def.j != null && !((P.tourDe || {})[def.j] || {}).agi : g(P, def, v, src, env);
})(defenseurVise);
/* Une permission de jouer « un sort » (`ValidSA$ Spell`, World War Hulk) n'ajoute rien : les cartes non-terrain qu'elle vise ne se jouent pas autrement. */
statiqueTenable = (g => function (t) { return g(t.MayPlay && t.ValidSA === 'Spell' && /nonLand/.test(t.Affected || '') ? {...t, ValidSA: undefined} : t); })(statiqueTenable);

/* « Destroy all untapped creatures that didn't attack, except for creatures that couldn't » (Season of the Witch) : se juge juste après la déclaration. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  /* « The top two cards of your graveyard » (Phyrexian Grimoire), « if that Equipment was attached to a creature » (Unforge). */
  if (p === 'TopGraveyard2') return !!P && P.joueurs[o.prop].cimetiere.slice(-2).includes(o.id);
  if (p === 'EquippedByTargeted') return !!P && !!env && forgeDefinis(P, 'Targeted', env).some(x => x && x.j == null && x.att === o.id);
  if (p !== 'couldAttackButNotAttacking') return g(P, o, p, c, src, ctrl, env);
  return !!P && !!P.combat && o.zone === 'champ' && o.ctrl === P.actif && !P.combat.attaquants.has(o.id) && peutAttaquer(P, o) &&
    adversaires(P, o.ctrl).some(j => attaquePermise(P, o, {j}) && !taxeAttaque(P, o, {j}));
})(proprieteDesignee);
forgeSait('filtre', 'couldAttackButNotAttacking', 'TopGraveyard2', 'EquippedByTargeted');
