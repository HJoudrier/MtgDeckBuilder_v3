/* =====================================================================
   js/forge/cartes/forgeUniquesX.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesW.js

   Lot F287 : les marqueurs de la créature retenue (Parting Thoughts) ;
   l'exhumation comme propriété (Meticulous Excavation) ; la vie gagnée par
   les adversaires ce tour (Needlebite Trap) ; les dégâts reçus ce tour d'un
   genre de source (Reverse Polarity) ; l'équipement attaché (Pariah's
   Shield) ; la créature arrivée depuis la fin de votre dernier tour
   (Premature Burial) ; la source incolore (Lithomancer's Focus) ; la
   carte remplacée telle qu'elle était (Ravenous Slime, Ugin's Nexus, qui
   se remplace lui-même) ; lancé de la main, marchandé (See the Truth, Torch
   the Tower) ; le deuxième sort du tour (Second Guess) ; les défausses du
   tour (The Raven Man) ; la valeur de mana du permanent enchanté (Soul
   Tithe).

   Lot F288 : le cyclage à part (Abandoned Sarcophagus) ; l'autre parité
   (Ashling's Prerogative) ; sans pourriture (Wilhelt) ; attaquer le joueur
   de l'évènement (Namor) ; la pompe suivie d'un sacrifice (Tears of Rage) ;
   les adversaires qui contrôlent un permanent retenu (Sudden Salvation).

   Lot F289 : les types de la carte du déclencheur réflexe (Mount Velus
   Manticore) ; la vitesse maximale comme quantité (Surge of Acclaim,
   Hazoret) ; la cible du parent filtrée (Sygg's Command) ; la cible jugée
   contre la précédente (Puca's Mischief, Spawnbroker).

   Lot F290 : la copie qui vise sa source (Ivy, Gleeful Spellthief).
   ===================================================================== */

/* —— Ce que la carte retenue portait ———————————————————————————————————— */

/* Parting Thoughts : « X is the number of counters on that creature » — la
   créature détruite, retenue telle qu'elle était, tous genres confondus. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'RememberedLKI' || q !== 'CardCounters.ALL') return g(P, tete, q, env);
  const o = ((env.ctx || {}).memo || []).map(id => passeOuPresent(P, id)).find(x => x && x.j == null);
  return o ? Object.values(o.marq || {}).reduce((s, n) => s + (n || 0), 0) : 0;
})(exprEtendue);
forgeSait('expr', 'RememberedLKI$CardCounters');

/* —— Les propriétés ————————————————————————————————————————————————————— */

/* Meticulous Excavation : « if it has unearth » — la capacité d'exhumation,
   imprimée ou accordée. Pariah's Shield : « as long as it's attached to a
   creature » (`equipping`). Premature Burial : « that entered since your
   last turn ended » — après le dernier tour fini de ce joueur, que
   l'histoire garde jusqu'au suivant (js/forge/lecture/forgeParamsZ.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'withUnearth') return !!P && o.j == null && (o.zone === 'champ' || o.zone === 'cimetiere') && capacitesDe(P, o).some(k => k.effet && k.effet.ops.some(x => x.op === 'exhume'));
  if (p === 'equipping') return !!P && o.zone === 'champ' && o.att != null && (o.def.sousTypes || []).includes('equipment') && !!obj(P, o.att);
  /* Lithomancer's Focus : « damage dealt by colorless sources ». */
  if (p === 'ColorlessSource') return !(c.couleurs || []).length;
  if (p === 'EnteredSinceYourLastTurn') {
    const dernier = ((P && P.tourDe) || {})[ctrl];
    return !!P && o.zone === 'champ' && o.entreTour != null && o.entreTour > (dernier ? dernier.tour : -1);
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'withUnearth', 'equipping', 'EnteredSinceYourLastTurn', 'ColorlessSource');

/* —— Ce que le tour a laissé ———————————————————————————————————————————— */

/* Needlebite Trap : « if an opponent gained life this turn » ; Reverse
   Polarity : « the damage dealt to you so far this turn by artifacts »
   (`Count$DamageThisTurn Artifact You`), d'après les dégâts reçus par
   source (`degatsJoueurPar`, js/forge/lecture/forgeParamsX.js), la source jugée telle
   qu'elle est ou qu'elle était. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'PlayerCountOpponents' && q === 'LifeGainedThisTurn') return adversaires(P, env.ctrl).reduce((s, j) => s + (P.joueurs[j].vieTour || 0), 0);
  const m = tete === 'Count' && /^DamageThisTurn (\S+) (You|Opponent|Player)$/.exec(q);
  if (!m) return g(P, tete, q, env);
  const qui = m[2] === 'You' ? [env.ctrl] : m[2] === 'Opponent' ? adversaires(P, env.ctrl) : P.joueurs.map(J => J.i);
  const par = histoire(P).degatsJoueurPar || {};
  return qui.reduce((s, j) => s + Object.entries(par[j] || {}).reduce((t, [id, n]) => {
    const o = passeOuPresent(P, +id);
    return t + (o && o.j == null && forgeValideObjet(P, o, m[1], env.src, env.ctrl, env) ? n : 0);
  }, 0), 0);
})(exprEtendue);
forgeSait('expr', 'PlayerCountOpponents$LifeGainedThisTurn', 'Count$DamageThisTurn');

/* —— La carte remplacée, telle qu'elle était ————————————————————————————— */

/* Ravenous Slime : « put a number of +1/+1 counters on this creature equal
   to that creature's power » — la créature qui allait mourir, jugée avant
   son exil (l'instantané de l'évènement), non la carte dans l'exil. */
/* Ugin's Nexus : « if this would be put into a graveyard from the
   battlefield, instead exile it and take an extra turn » — la carte se
   remplace elle-même, cas que js/forge/regles/forgeRemplacementsD.js écarte pour les
   remplacements qui visent d'autres cartes. */
destinationRemplacee = (g => function (P, o, depuis, vers) {
  if (vers !== 'cimetiere') return g(P, o, depuis, vers);
  const x = remplacementsEnJeu(P).find(x => x.r.forme === 'exilSuite' && x.src.id === o.id && x.r.t.ValidCard === 'Card.Self' && (!x.r.t.Origin || ZONES_FORGE[x.r.t.Origin] === depuis));
  if (!x) return g(P, o, depuis, vers);
  suiteRemplacement(P, infoRemp(x.r.face, x.r.t.ReplaceWith).suite.ops, ctxRemplacement(x.src, o, o, 0));
  return 'exil';
})(destinationRemplacee);
destinationRemplacee = (g => function (P, o, depuis, vers) {
  const n = (P.suitesRemp || []).length, r = g(P, o, depuis, vers);
  const s = (P.suitesRemp || [])[n];
  if (s && depuis === 'champ' && s.ctx.evt && s.ctx.evt.remCible === o) s.ctx.evt.lki = instantane(P, o);
  return r;
})(destinationRemplacee);
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'ReplacedCardLKI' || !/^Card(Power|Toughness|ManaCost)$/.test(q)) return g(P, tete, q, env);
  const e = (env.ctx || {}).evt || {};
  return caracForge(P, e.lki || objetEvt(P, env.ctx), q);
})(exprEtendue);
forgeSait('expr', 'ReplacedCardLKI$CardPower', 'ReplacedCardLKI$CardToughness', 'ReplacedCardLKI$CardManaCost');

/* —— Ce que le sort lancé savait de lui —————————————————————————————————— */

/* See the Truth : « if this spell was cast from your hand, put all three » ;
   Torch the Tower : « if this spell was bargained, 3 damage instead » (les
   formes `Count$<condition>.<si>.<sinon>`). Soul Tithe : la valeur de
   mana du permanent enchanté. The Raven Man : « if a player discarded a
   card this turn ». */
exprEtendue = (g => function (P, tete, q, env) {
  const s = env.src && (obj(P, env.src.id) || env.src);
  if (tete === 'Count' && /^wasCastFromYourHand\.[^.]+\.[^.]+$/.test(q)) return siSinon(P, q, !!s && !!s.lance && s.lance.depuis === 'main' && s.lance.par === env.ctrl, env);
  if (tete === 'Count' && /^Bargain\.[^.]+\.[^.]+$/.test(q)) return siSinon(P, q, !!s && (!!s.marchande || s.varianteLance === 'bargain'), env);
  if (tete === 'Enchanted' && q === 'CardManaCost') return caracForge(P, s && s.att != null ? obj(P, s.att) : null, q);
  if (tete === 'PlayerCountPlayers' && q === 'CardsDiscardedThisTurn') return Object.values(histoire(P).defausses || {}).reduce((a, n) => a + (n || 0), 0);
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$wasCastFromYourHand', 'Count$Bargain', 'Enchanted$CardManaCost', 'PlayerCountPlayers$CardsDiscardedThisTurn');

/* Ugin's Nexus : « take an extra turn after this one » — le contrôleur de la
   carte remplacée, tel qu'elle était avant son exil. */
forgeDefinis = (g => function (P, val, env) {
  if (val !== 'ReplacedCardLKIController') return g(P, val, env);
  const e = ((env || {}).ctx || {}).evt || {}, o = e.lki || e.remCible || objetEvt(P, env.ctx);
  return o && o.ctrl != null ? [{j: o.ctrl}] : [];
})(forgeDefinis);
forgeSait('defini', 'ReplacedCardLKIController');

/* Second Guess : « target spell that's the second spell cast this turn » —
   l'ordre des lancements du tour, tous joueurs confondus, que l'histoire
   retient (js/forge/cartes/forgeUniquesW.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'SecondSpellCastThisTurn') return g(P, o, p, c, src, ctrl, env);
  const l = (P && histoire(P).lances) || [];
  return o.zone === 'pile' && !!l[1] && l[1].id === o.id;
})(proprieteDesignee);
forgeSait('filtre', 'SecondSpellCastThisTurn');

/* —— Le cyclage, à part ———————————————————————————————————————————————— */

/* Abandoned Sarcophagus : « if a card that has a cycling ability would be
   put into your graveyard from anywhere other than the battlefield, exile it
   instead », sauf quand on la cycle (`Cycling$ False`). Le temps d'une
   activation de cyclage, ces remplacements se taisent ; seule la carte cyclée
   bouge pendant que la capacité se paie. */
activeCapacite = (g => function* (P, j, a) {
  const o = obj(P, a.id), k = o && capacitesDe(P, o)[a.i];
  if (!k || !k.cycle) return yield* g(P, j, a);
  const avant = P.cyclage;
  P.cyclage = true;
  try { return yield* g(P, j, a); } finally { P.cyclage = avant; }
})(activeCapacite);
remplacementsEnJeu = (g => function (P) {
  const l = g(P);
  return P.cyclage ? l.filter(x => !(x.r && x.r.t && x.r.t.Cycling === 'False')) : l;
})(remplacementsEnJeu);
forgeSait('param', 'Moved.Cycling');

/* Allied Strategies : le domaine du joueur ciblé, que js/forge/cartes/forgeUniquesM.js
   calcule déjà comme celui du joueur de l'évènement. */
forgeSait('expr', 'TargetedPlayer$DomainPlayer');

/* Ashling's Prerogative : « each creature without mana value of the chosen
   quality enters tapped » — l'autre parité ; rien tant qu'aucune n'est choisie. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'cmcNotChosenEvenOdd') return g(P, o, p, c, src, ctrl, env);
  const k = P && src && choixDe(P, src).parite;
  return !!k && (mvDe(o) % 2 === 1) !== (k === 'impair');
})(proprieteDesignee);
forgeSait('filtre', 'cmcNotChosenEvenOdd');
/* Ce « enters tapped » d'un autre permanent se juge sur la définition de
   l'arrivant (js/forge/regles/forgeRemplacements.js), sans la partie ni la source : la
   parité choisie, que la source retient, restait introuvable. On les donne. */
entreeEngageeParAutre = (g => function (P, d, ctrl, o) {
  return g(P, d, ctrl, o) || remplacementsEnJeu(P).some(({src, r}) => r.forme === 'engagee' && /ChosenEvenOdd/.test(r.t.ValidCard || '') && forgeValideDef(d, r.t.ValidCard, src.ctrl, ctrl, o.id, P, src));
})(entreeEngageeParAutre);

/* —— Encore des propriétés ———————————————————————————————————————————————— */

/* Wilhelt : « if it didn't have decayed » ; Namor : « other creatures you
   control attacking that player » (`attacking TriggeredDefender`). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'withoutDecayed') return !(o.def && o.def.params && o.def.params.decayed) && !(o.mods || []).some(m => m.decayed);
  if (p === 'attacking TriggeredDefender') {
    const d = P && P.combat && P.combat.attaquants.get(o.id), e = (env && env.ctx && env.ctx.evt) || {}, v = e.defenseur;
    if (!d || v == null) return false;
    return typeof v === 'object' ? (v.j != null ? d.j === v.j : d.pw === v.pw) : d.j === v;
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'withoutDecayed', 'attacking TriggeredDefender');

/* Wake the Dead, Nettling Imp : « cast [activate] only during an opponent's
   turn » — la restriction que js/forge/regles/forgeEffetsL.js `restrictionSort()` lit
   déjà sur toute capacité ou tout sort. */
forgeSait('param', 'ChangeZone.OpponentTurn', 'Animate.OpponentTurn');

/* Tears of Rage : « sacrifice those creatures at the beginning of the next
   end step » — celles que la pompe a touchées, relevées avant elle. */
FORGE_API.PumpAll.gen = (g => function* (P, t, env) {
  if (t.AtEOT !== 'Sacrifice') return yield* g(P, t, env);
  const vises = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards || 'Creature', env.src, env.ctrl, env)).map(o => o.id);
  yield* g(P, {...t, AtEOT: undefined}, env);
  vises.forEach(id => { const o = obj(P, id); if (o && o.zone === 'champ') o.finEtape = 'sacrifice'; });
})(FORGE_API.PumpAll.gen);
forgeSait('param', 'PumpAll.AtEOT');
forgeValeurs('PumpAll.AtEOT', ['Sacrifice']);

/* Sudden Salvation : « each opponent who controls one or more of those
   permanents draws… » se compte comme les adversaires qui contrôlent un
   permanent retenu. */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'PlayerCountOpponents' || q !== 'HasPropertycontrolsPermanent.IsRemembered') return g(P, tete, q, env);
  const ctrl = ((env.ctx || {}).memo || []).map(id => obj(P, suit(P, id))).filter(o => o && o.zone === 'champ').map(o => o.ctrl);
  return adversaires(P, env.ctrl).filter(j => ctrl.includes(j)).length;
})(exprEtendue);
forgeSait('expr', 'PlayerCountOpponents$HasPropertycontrolsPermanent');

/* —— Encore des quantités ————————————————————————————————————————————————— */

/* Mount Velus Manticore : « damage equal to the number of card types of the
   discarded card » — la carte que le déclencheur réflexe a retenue.
   Shimian Specter : la bibliothèque du joueur frappé. Surge of Acclaim,
   Hazoret : « if you have max speed ». */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'TriggerRemembered' && q === 'CardTypes') return agregeForge(P, ((env.ctx || {}).memo || []).map(id => passeOuPresent(P, id)).filter(o => o && o.j == null), 'CardTypes');
  if (tete === 'TriggeredTarget' && q === 'CardsInLibrary') {
    const j = forgeDefinis(P, tete, env).map(x => joueurDe(x)).find(x => x != null);
    return j != null ? P.joueurs[j].bibliotheque.length : 0;
  }
  if (tete === 'Count' && /^MaxSpeed\.[^.]+\.[^.]+$/.test(q)) return siSinon(P, q, FORGE_CONDITIONS.MaxSpeed(P, {ctrl: env.ctrl}), env);
  if (tete === 'PlayerCountPropertyYou' && q === 'HasPropertyMaxSpeed') return FORGE_CONDITIONS.MaxSpeed(P, {ctrl: env.ctrl}) ? 1 : 0;
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'TriggerRemembered$CardTypes', 'TriggeredTarget$CardsInLibrary', 'Count$MaxSpeed', 'PlayerCountPropertyYou$HasPropertyMaxSpeed');

/* Sygg's Command : « tap target creature, put a stun counter on it » — la
   cible du parent, filtrée (`ParentTarget.Creature`). */
forgeDefinis = (g => function (P, val, env) {
  const m = /^ParentTarget\.(\w+)$/.exec(val || '');
  if (!m || !/^(Creature|Artifact|Land|Permanent|Planeswalker)$/.test(m[1])) return g(P, val, env);
  return forgeDefinis(P, 'ParentTarget', env).filter(o => o && o.j == null && forgeValideObjet(P, o, m[1], env.src, env.ctrl, env));
})(forgeDefinis);
forgeSait('defini', 'ParentTarget.Creature');

/* —— Une cible jugée contre la précédente ——————————————————————————————— */

/* Puca's Mischief : « with mana value less than or equal to that
   permanent's » ; Spawnbroker : « with power less than or equal to that
   creature's » (`TargetsWithRelatedProperty$ LECMC | LEPower`). La
   référence est la cible de l'emplacement d'avant, au moment du choix. */
const PROPRIETES_RELATIVES = {LECMC: (P, o) => mvDe(o), LEPower: (P, o) => car(P, o).force};
emplacementForge = (g => function (t, face) {
  const r = g(t, face);
  return PROPRIETES_RELATIVES[t.TargetsWithRelatedProperty] && r ? {...r, relatif: t.TargetsWithRelatedProperty} : r;
})(emplacementForge);
candidatsDuControleur = (g => function (P, sl, cands, src, j, extra, choix) {
  const l = g(P, sl, cands, src, j, extra, choix);
  if (!sl.relatif) return l;
  const f = PROPRIETES_RELATIVES[sl.relatif];
  const refs = ((choix || [])[choix.length - 1] || []).filter(c => typeof c === 'number').map(id => obj(P, id)).filter(Boolean);
  if (!refs.length) return [];
  const plafond = Math.min(...refs.map(o => f(P, o)));
  return l.filter(c => typeof c === 'number' && obj(P, c) && f(P, obj(P, c)) <= plafond);
})(candidatsDuControleur);
forgeSait('param', 'ExchangeControl.TargetsWithRelatedProperty');
forgeValeurs('ExchangeControl.TargetsWithRelatedProperty', ['LECMC', 'LEPower']);

/* —— La copie qui vise la source ———————————————————————————————————————— */

/* Ivy : « copy that spell. The copy targets Ivy » (`DefinedTarget$ Self`).
   La copie garde ses cibles, puis l'unique cible de chaque emplacement
   devient la source, si le sort pouvait la viser ; sinon la cible reste. */
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  if (t.DefinedTarget !== 'Self') return yield* g(P, t, env);
  const n = P.pile.length, s = env.src && obj(P, env.src.id);
  yield* g(P, {...t, DefinedTarget: undefined, MayChooseTarget: undefined}, env);
  if (!s || s.zone !== 'champ') return;
  for (const it of P.pile.slice(n)) {
    const so = obj(P, it.source) || it.lki;
    for (const ef of it.effets || []) (ef.slots || []).forEach((sl, i) => {
      if ((ef.cibles[i] || []).length !== 1 || !so) return;
      if (ciblesLegales(P, sl, so, it.ctrl, (so.def && so.def.couleurs) || []).includes(s.id)) { ef.cibles[i] = [s.id]; P.ver++; }
    });
  }
})(FORGE_API.CopySpellAbility.gen);
forgeSait('param', 'CopySpellAbility.DefinedTarget');
forgeValeurs('CopySpellAbility.DefinedTarget', ['Self']);
