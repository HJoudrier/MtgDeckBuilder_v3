/* =====================================================================
   js/forgeUniquesX.js — D'autres tournures rares, suite de js/forgeUniquesW.js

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
   l'histoire garde jusqu'au suivant (js/forgeParamsZ.js). */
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
   source (`degatsJoueurPar`, js/forgeParamsX.js), la source jugée telle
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
   remplace elle-même, cas que js/forgeRemplacementsD.js écarte pour les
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
   retient (js/forgeUniquesW.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'SecondSpellCastThisTurn') return g(P, o, p, c, src, ctrl, env);
  const l = (P && histoire(P).lances) || [];
  return o.zone === 'pile' && !!l[1] && l[1].id === o.id;
})(proprieteDesignee);
forgeSait('filtre', 'SecondSpellCastThisTurn');
