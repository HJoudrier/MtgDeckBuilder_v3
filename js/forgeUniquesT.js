/* =====================================================================
   js/forgeUniquesT.js — D'autres tournures rares, suite de js/forgeUniquesS.js

   Lot F270 : des propriétés de joueur que le moteur jugeait déjà, mais que
   la couverture ne connaissait que nommément (`lifeGE7`,
   `controlsCreature.White_GE1`) ; la force de la source d'un évènement, les
   marqueurs de la carte retenue, « if it isn't your main phase » ; le
   permanent que son propriétaire ne contrôle pas (Bronze Bombshell).

   Lot F271 : les blessures reçues par les adversaires ce tour, les cartes
   défaussées par le joueur ciblé, la force de la carte révélée, « each player
   other than target player », le permanent activé ce tour, la valeur de mana
   de la carte défaussée, le dégagement des seuls permanents du joueur ciblé.

   Lot F272 : qui a attaqué ce tour, et qui ; le contrôleur de la cible ou de
   la carte de l'évènement ; la couleur de la créature équipée ; une
   propriété de joueur niée.

   Lot F273 : les explorations du tour, le nombre de joueurs ciblés, le
   joueur retenu qui est monarque.
   ===================================================================== */

/* —— Ce qui se lisait déjà ———————————————————————————————————————————————— */

/* js/forgeDefiniC.js lit `life<cmp>N` et `controls<Type>.<filtre>_<cmp>N` par
   motif ; la couverture inscrit chaque forme écrite par un script. */
forgeSait('filtre', 'lifeGE7', 'controlsCreature.White_GE1');
forgeSait('defini', 'Player.controlsCreature.MultiColor');

/* —— Des expressions ———————————————————————————————————————————————————— */

/* `TriggeredSource$CardPower` (Cephalid Constable : la créature qui a infligé
   les blessures), `Remembered$CardCounters.RUST` (Corrosion, dans la boucle sur
   chaque artefact), `Count$InOwnMainPhase.<oui>.<non>` (Dose of Dawnglow). */
exprEtendue = (g => function (P, tete, q, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || {};
  let m;
  if (tete === 'TriggeredSource' && /^Card(Power|Toughness|ManaCost)$/.test(q)) {
    const o = evt.source != null ? obj(P, suit(P, evt.source)) || P.lkis.get(evt.source) : null;
    return caracForge(P, o, q);
  }
  if (tete === 'Remembered' && /^CardCounters\.\w+$/.test(q)) return caracEtendue(P, passeOuPresent(P, (ctx.memo || [])[0]), q, env);
  if (tete === 'Count' && (m = /^InOwnMainPhase\.(\d+)\.(\d+)$/.exec(q))) return P.actif === env.ctrl && /^principale/.test(P.etape || '') ? +m[1] : +m[2];
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'TriggeredSource$CardPower', 'Remembered$CardCounters', 'Count$InOwnMainPhase');

/* —— Le permanent que son propriétaire ne contrôle pas —————————————————— */

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  return p === 'OwnerDoesntControl' ? o.zone === 'champ' && o.prop !== o.ctrl : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'OwnerDoesntControl');

/* —— Lot F271 : la mémoire du tour, encore ————————————————————————————— */

/* Les blessures reçues par chaque joueur ce tour, de toute source, et les
   permanents dont une capacité a été activée ce tour. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  const h = histoire(P);
  if (e.t === 'degatsJoueur' && e.n > 0 && e.joueur != null) (h.blessesRecues = h.blessesRecues || {})[e.joueur] = (h.blessesRecues[e.joueur] || 0) + e.n;
  if (e.t === 'active' && e.id != null) (h.activesTour = h.activesTour || []).push(e.id);
})(noteHistorique);

/* « An opponent has been dealt damage this turn » (Bloodcrazed Goblin,
   Antagonism) : les blessures reçues par les adversaires du joueur nommé. */
const blessuresAdverses = (P, j) => j == null ? 0 : adversaires(P, j).reduce((s, a) => s + ((histoire(P).blessesRecues || {})[a] || 0), 0);
const JOUEUR_DE_TETE = {
  PlayerCountPropertyYou: (P, env) => env.ctrl,
  TriggeredPlayer: (P, env) => { const e = (env.ctx || {}).evt || {}; return e.joueur != null ? e.joueur : e.actif; },
  TargetedPlayer: (P, env) => (forgeDefinis(P, 'TargetedPlayer', env)[0] || {}).j
};
exprEtendue = (g => function (P, tete, q, env) {
  if (q === 'DamageToOppsThisTurn') {
    if (tete === 'PlayerCountOpponents') return adversaires(P, env.ctrl).reduce((s, a) => s + blessuresAdverses(P, a), 0);
    if (JOUEUR_DE_TETE[tete]) return blessuresAdverses(P, JOUEUR_DE_TETE[tete](P, env));
  }
  /* « Return up to X cards, where X is the number of cards that player discarded this turn » (Dream Salvage). */
  if (tete === 'TargetedPlayer' && q === 'CardsDiscardedThisTurn') { const j = JOUEUR_DE_TETE.TargetedPlayer(P, env); return j == null ? 0 : (histoire(P).defausses || {})[j] || 0; }
  /* La force de la carte révélée pour payer (Charge of the Forever-Beast). */
  if (tete === 'Revealed' && /^Card(Power|Toughness)$/.test(q)) {
    const cp = (env.ctx && env.ctx.coutPaye) || (env.src && env.src.lance && env.src.lance.coutPaye) || {};
    return (cp.reveles || []).map(id => obj(P, id)).filter(Boolean).reduce((s, x) => s + caracForge(P, x, q), 0);
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'PlayerCountPropertyYou$DamageToOppsThisTurn', 'TriggeredPlayer$DamageToOppsThisTurn', 'PlayerCountOpponents$DamageToOppsThisTurn',
  'TargetedPlayer$DamageToOppsThisTurn', 'TargetedPlayer$CardsDiscardedThisTurn', 'Revealed$CardPower', 'Revealed$CardToughness');

/* « Each player other than target player » (Death by Dragons). */
forgeDefinis = (g => function (P, val, env) {
  if (String(val || '').trim() !== 'NonTargeted') return g(P, val, env);
  const t = ciblesForge(P, env, false).map(x => joueurDe(x));
  return vivants(P).map(J => J.i).filter(j => !t.includes(j)).map(j => ({j}));
})(forgeDefinis);
forgeSait('defini', 'NonTargeted');

/* « Target planeswalker that was activated this turn » (Cut Short) ; « a card
   with the same mana value as the discarded card » (Disciple of Deceit). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'activated') return (histoire(P).activesTour || []).includes(o.id);
  if (p === 'SharesCMCWith Discarded') {
    const cp = (env && env.ctx && env.ctx.coutPaye) || {};
    return objetsDeIds(P, cp.defausses || []).some(x => mvDe(x) === mvDe(o));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'activated', 'SharesCMCWith Discarded');

/* « Target player untaps all basic lands they control » (Early Harvest) :
   un dégagement ciblant des joueurs ne touche que leurs permanents. */
FORGE_API.UntapAll.gen = (g => function* (P, t, env) {
  const qui = env.op.slot != null ? ciblesForge(P, env, false).map(x => joueurDe(x)).filter(j => j != null) : null;
  if (!qui) return yield* g(P, t, env);
  objetsZone(P, 'champ').filter(o => qui.includes(o.ctrl) && forgeValideObjet(P, o, t.ValidCards || 'Permanent', env.src, env.ctrl, env)).forEach(o => degageObjet(P, o));
})(FORGE_API.UntapAll.gen);
forgeSait('param', 'UntapAll.ControllerUntaps');

/* —— Lot F272 : qui a attaqué, qui contrôle la cible ————————————————————— */

/* Les attaques du tour : qui a déclaré des attaquants, et chaque créature
   avec les joueurs qu'elle a attaqués (non les planeswalkers ni les batailles). */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'attaquants') return;
  const h = histoire(P);
  (h.attaquantsDe = h.attaquantsDe || {})[e.joueur] = true;
  const vise = h.attaqueJoueurs = h.attaqueJoueurs || {};
  (e.ids || []).forEach((id, i) => { const d = (e.defs || [])[i]; if (d && d.j != null) (vise[id] = vise[id] || []).push(d.j); });
})(noteHistorique);

/* « Target player who declared an attacking creature this turn » (Fire and
   Brimstone) ; « other than the token's controller » (Lucy MacLean) : le
   contrôleur de la carte de l'évènement, lu aussi pendant le choix des cibles. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'attackedWithCreaturesThisTurn') return !!(histoire(P).attaquantsDe || {})[j];
  if (p === 'TriggeredCardController') {
    const e = (env && env.ctx && env.ctx.evt) || P.evtCible || {};
    const o = e.id != null ? obj(P, e.id) || e.lki || P.lkis.get(e.id) : e.lki;
    return !!o && (o.zone === 'champ' || o.lki ? o.ctrl : o.prop) === j;
  }
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
forgeSait('filtre', 'attackedWithCreaturesThisTurn', 'TriggeredCardController');

/* Une propriété de joueur niée (`Player.!TriggeredCardController`) : la
   négation n'était lue que pour les objets, et valait faux pour un joueur. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  return p[0] === '!' ? !forgeValideJoueur(P, j, 'Player.' + p.slice(1), ctrl, env) : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

/* « Creature that attacked you this turn » (Jabari's Influence) ; « creatures
   that share a color with equipped creature » (Konda's Banner). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'attackedYouThisTurn') return ((histoire(P).attaqueJoueurs || {})[o.id] || []).includes(ctrl);
  if (p === 'SharesColorWith Equipped') {
    const e = src && src.att != null ? obj(P, src.att) : null;
    return !!e && (car(P, e).couleurs || []).some(k => (c.couleurs || []).includes(k));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'attackedYouThisTurn', 'SharesColorWith Equipped');

/* `ValidPlayers$ TargetedController` (Friendly Fire) : un filtre de joueur qui
   n'est qu'une désignation ; « each player other than that permanent's
   controller » (Fractured Identity) : `NonTargetedController`. */
forgeValideJoueur = (g => function (P, j, valid, ctrl, env) {
  if (String(valid || '').trim() === 'TargetedController' && env) return !P.joueurs[j].elimine && forgeDefinis(P, 'TargetedController', env).some(x => x.j === j);
  return g(P, j, valid, ctrl, env);
})(forgeValideJoueur);
forgeDefinis = (g => function (P, val, env) {
  if (String(val || '').trim() !== 'NonTargetedController') return g(P, val, env);
  const t = g(P, 'TargetedController', env).map(x => x.j);
  return vivants(P).map(J => J.i).filter(j => !t.includes(j)).map(j => ({j}));
})(forgeDefinis);
forgeSait('filtre', 'TargetedController');
forgeSait('defini', 'NonTargetedController');

/* —— Lot F273 : explorer, joueurs ciblés, joueur retenu monarque ————————— */

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'explore' && e.joueur != null) { const h = histoire(P); (h.explorations = h.explorations || {})[e.joueur] = (h.explorations[e.joueur] || 0) + 1; }
})(noteHistorique);

/* « If a permanent you controlled explored this turn » (Herald's Reveille) ;
   « for each of those opponents » (Hollow Marauder : le nombre de joueurs
   ciblés) ; « as long as that player is the monarch » (Garland, Royal
   Kidnapper : le joueur que l'effet retient). */
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'PlayerCountPropertyYou' && q === 'ExploredThisTurn') return (histoire(P).explorations || {})[env.ctrl] || 0;
  if (tete === 'TargetedPlayer' && q === 'Amount') return forgeDefinis(P, 'TargetedPlayer', env).filter(x => x && x.j != null).length;
  if (tete === 'PlayerCountRememberedPlayer' && q === 'HasPropertyisMonarch') {
    const memoJ = (env.ctx && env.ctx.memoJ && env.ctx.memoJ.length ? env.ctx.memoJ : (env.src && env.src.memoJ)) || [];
    return memoJ.filter(j => P.monarque === j).length;
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'PlayerCountPropertyYou$ExploredThisTurn', 'TargetedPlayer$Amount', 'PlayerCountRememberedPlayer$HasPropertyisMonarch');
