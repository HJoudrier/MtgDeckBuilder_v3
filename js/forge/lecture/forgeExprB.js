/* =====================================================================
   js/forge/lecture/forgeExprB.js — Les expressions de Forge, suite : la mémoire, les
   cibles, l'évènement déclencheur

   `Remembered$Valid Creature`, `Targeted$Valid Card.Black`,
   `TriggeredCard$CardCounters.P1P1`, `TriggeredPlayer$CardsInHand`… La
   porte (js/forge/lecture/forgeExpr.js `forgeExpression()`) les demande ici avant de
   rendre zéro : une tête et une question inconnues valent `undefined`.
   ===================================================================== */

/* Une caractéristique de plus que `caracForge()` : les marqueurs, et
   « répond-il au filtre » (1 ou 0). */
function caracEtendue(P, o, q, env) {
  let k;
  if (!o) return 0;
  if (q === 'CardCounters.ALL') return o.j != null ? 0 : Object.values(o.marq || {}).reduce((a, b) => a + b, 0);
  if ((k = /^CardCounters\.(\w+)$/.exec(q))) return o.j != null ? 0 : (o.marq || {})[genreMarqueur(k[1])] || 0;
  if ((k = /^Valid (.+)$/.exec(q))) return o.j == null && forgeValideObjet(P, o, k[1], env.src, env.ctrl, env) ? 1 : 0;
  if (q === 'CardManaCostLKI') return mvDe(o);
  return caracForge(P, o, q);
}

/* La taille de main ou de cimetière, la vie d'un joueur désigné. */
function quantiteJoueur(P, j, q) {
  if (j == null) return 0;
  const J = P.joueurs[j];
  return q === 'CardsInHand' ? J.main.length : q === 'CardsInGraveyard' ? J.cimetiere.length : q === 'LifeTotal' ? J.vie :
    q === 'CardsInLibrary' ? J.bibliotheque.length : 0;
}

function exprEtendue(P, tete, q, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || {};
  let k;
  if (tete === 'Remembered' || tete === 'RememberedLKI') {
    const l = (ctx.memo || []).map(id => passeOuPresent(P, id)).filter(Boolean);
    if ((k = /^Valid ([^$]+)(?:\$(\w+))?$/.exec(q))) return agregeForge(P, l.filter(o => forgeValideObjet(P, o, k[1], env.src, env.ctrl, env)), k[2]);
    /* Plusieurs cartes retenues : le total (« damage equal to their total power », Angrath). */
    if (tete === 'RememberedLKI') return l.length > 1 && /^Card(Power|Toughness|ManaCost)$/.test(q) ? l.reduce((s, o) => s + caracForge(P, o, q), 0) : caracForge(P, l[0], q);
    return undefined;
  }
  if (tete === 'Targeted' && (k = /^Valid ([^$]+)$/.exec(q))) {
    const l = [].concat(...(ctx.cibles || [])).map(c => typeof c === 'object' ? c : passeOuPresent(P, c)).filter(o => o && o.j == null);
    return l.filter(o => forgeValideObjet(P, o, k[1], env.src, env.ctrl, env)).length;
  }
  /* Les marqueurs d'une carte qui quitte le champ se lisent sur son
     instantané : arrivée ailleurs, elle n'en a plus. */
  if (tete === 'TriggeredCard' && (/^CardCounters\./.test(q) || /^Valid /.test(q))) {
    const o = (evt.de === 'champ' || evt.t === 'meurt') && evt.lki ? evt.lki : objetEvt(P, ctx);
    return caracEtendue(P, o, q, env);
  }
  if (tete === 'TriggerCount' && (q === 'LifeAmount' || q === 'CounterAmount')) return evt.n || 0;
  if (tete === 'TriggeredPlayer' || tete === 'TargetedPlayer') {
    const j = tete === 'TriggeredPlayer' ? (evt.joueur != null ? evt.joueur : evt.actif) : (forgeDefinis(P, 'TargetedPlayer', env)[0] || {}).j;
    return quantiteJoueur(P, j, q);
  }
  if (tete === 'TriggeredCard' && q === 'CastTotalManaSpent') { const m = manaDepenseDe(objetEvt(P, ctx)) || {}; return Object.values(m).reduce((a, n) => a + n, 0); }
  if (tete === 'TriggeredSpellAbility') { const d = evt.def; return d && /^CardManaCost/.test(q) ? d.mv || 0 : 0; }
  if (tete === 'ReplaceCount') return (ctx.remplace || {}).n || 0;
  if (tete === 'Count' && q === 'Blessing') return benediction(P, env.ctrl, env.src) ? 1 : 0;
  if (tete === 'Count' && q === 'RememberedSize') return (ctx.memo || []).length + (ctx.memoJ || []).length;
  if (tete === 'Count') { const r = compteDuTour(P, q, env); if (r !== undefined) return r; }
  if (tete === 'PlayerCountOpponents' || tete === 'PlayerCountPlayers') return compteJoueurs(P, tete, q, env);
  if (tete === 'PlayerCountPropertyYou' && (q === 'SacrificedThisTurn' || q === 'CardsDiscardedThisTurn')) {
    const h = histoire(P);
    return q === 'SacrificedThisTurn' ? h.sacrifies[env.ctrl] || 0 : h.defausses[env.ctrl] || 0;
  }
  return exprDesignations(P, tete, q, env);
}

const COULEURS_FORGE_LETTRE = {White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G'};

/* La dévotion : les symboles de ces couleurs dans les coûts des
   permanents qu'on contrôle, hybrides compris. */
function devotion(P, j, lettres) {
  return champDe(P, j).reduce((s, o) => {
    const c = o.def.cout || {};
    const purs = lettres.reduce((n, k) => n + ((c.couleurs || {})[k] || 0), 0);
    const hyb = (c.hybrides || []).filter(h => lettres.some(k => String(h).includes(k))).length;
    return s + purs + hyb;
  }, 0);
}

/* « a.b » : `a` si la condition tient, `b` sinon. */
function siAlors(P, q, vrai, env) { const [, a, b] = q.split('.'); return forgeNombre(P, vrai ? a : b, env); }

function compteDuTour(P, q, env) {
  const j = env.ctrl, J = P.joueurs[j], h = histoire(P), src = env.src;
  let k;
  if ((k = /^(Devotion|DevotionDual)\.(.+)$/.exec(q))) return devotion(P, j, k[2].split('.').map(c => COULEURS_FORGE_LETTRE[c]).filter(Boolean));
  if (q === 'Party') return ['cleric', 'rogue', 'warrior', 'wizard'].filter(t => champDe(P, j).some(o => estCreature(o) && (car(P, o).sousTypes.includes(t) || car(P, o).changelin))).length;
  if (q === 'Converge' || q === 'CastTotalManaSpent') {
    const m = manaDepenseDe(src) || {};
    return q === 'Converge' ? ['W', 'U', 'B', 'R', 'G'].filter(c => m[c] > 0).length : Object.values(m).reduce((s, n) => s + n, 0);
  }
  /* « Adamant » : trois mana de la couleur ; `Adamant_2` en demande deux (les Incarnations d'Évoque : « if {G}{G} was spent »). */
  if ((k = /^Adamant(?:_(\d+))?\.(\w+)\.(.+)$/.exec(q))) {
    const m = manaDepenseDe(src) || {}, lettre = k[2] === 'Colorless' ? 'C' : COULEURS_FORGE_LETTRE[k[2]];
    return siAlors(P, 'x.' + k[3], (m[lettre] || 0) >= (k[1] ? +k[1] : 3), env);
  }
  if (q === 'YouDrewThisTurn') return J.piochesTour || 0;
  /* Evolve : la créature qui entre a-t-elle plus de force ou d'endurance ? */
  if (q === 'EvolveTest') {
    const o = objetEvt(P, env.ctx), s = src && !src.lki ? obj(P, src.id) : null;
    if (!o || !s || o.zone !== 'champ') return 0;
    const a = car(P, o), b = car(P, s);
    return a.force > b.force || a.endurance > b.endurance ? 1 : 0;
  }
  if (q === 'LifeOppsLostThisTurn') return adversaires(P, j).reduce((s, i) => s + (h.perdu[i] || 0), 0);
  if (q === 'ResolvedThisTurn') return h.resolus[src ? src.id : -1] || 0;
  if (q === 'CountersAddedThisTurn') return h.marqueurs;
  /* `Count$Blessing.0.1` : 0 avec la bénédiction de la cité, 1 sans. */
  if ((k = /^Blessing\.(.+)$/.exec(q))) return siAlors(P, q, benediction(P, j, src), env);
  if ((k = /^Delirium\.(.+)$/.exec(q))) return siAlors(P, q, new Set([].concat(...J.cimetiere.map(id => obj(P, id).def.types))).size >= 4, env);
  if ((k = /^Threshold\.(.+)$/.exec(q))) return siAlors(P, q, J.cimetiere.length >= 7, env);
  if ((k = /^Void\.(.+)$/.exec(q))) return siAlors(P, q, h.vide, env);
  /* Les trois terrains d'Urza : `Count$UrzaLands.3.1`, trois ensemble, un seul sinon. */
  if ((k = /^UrzaLands\.(.+)$/.exec(q))) return siAlors(P, q, ["Urza's Mine", "Urza's Power Plant", "Urza's Tower"].every(n => champDe(P, j).some(o => o.def.nom === n)), env);
  if ((k = /^LeftGraveyardThisTurn (.+)$/.exec(q))) return h.quitteCimetiere.filter(o => o && forgeValideObjet(P, o, k[1], src, j, env, true)).length;
  if ((k = /^ValidBattlefield (.+)$/.exec(q))) return objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, k[1], src, j, env)).length;
  if ((k = /^MostProminentCreatureType (.+)$/.exec(q))) {
    const n = new Map();
    objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, k[1], src, j, env)).forEach(o => car(P, o).sousTypes.forEach(t => n.set(t, (n.get(t) || 0) + 1)));
    return Math.max(0, ...n.values());
  }
  return undefined;
}

/* Le plus grand (ou le plus petit) d'un compte, joueur par joueur :
   « the greatest number of lands an opponent controls ». */
function compteJoueurs(P, tete, q, env) {
  const qui = tete === 'PlayerCountOpponents' ? adversaires(P, env.ctrl) : vivants(P).map(J => J.i);
  let k;
  if (q === 'Amount') return qui.length;
  const max = f => Math.max(0, ...qui.map(f)), min = f => Math.min(...qui.map(f));
  /* `HighestValidGraveyard,Library,Exile Card.IsRemembered+YouOwn` (Windfall) :
     les zones se comptent ensemble, pour chaque joueur. */
  if ((k = /^(Highest|Lowest)Valid((?:Graveyard|Hand|Library|Exile)(?:,(?:Graveyard|Hand|Library|Exile))*)? (.+)$/.exec(q))) {
    const zones = k[2] ? k[2].split(',').map(z => ZONES_FORGE[z]) : ['champ'];
    const compte = i => zones.reduce((n, z) => n + objetsZone(P, z).filter(o => forgeValideObjet(P, o, k[3], env.src, i, env)).length, 0);
    /* « Lowest » : la plus petite bibliothèque de la table (Shelldock Isle). */
    return k[1] === 'Lowest' ? min(compte) : max(compte);
  }
  if ((k = /^HighestCounters\.(\w+)$/.exec(q))) return max(i => k[1] === 'Poison' ? P.joueurs[i].poison : 0);
  if (q === 'HighestCardsInGraveyard') return max(i => P.joueurs[i].cimetiere.length);
  if (q === 'HighestLifeTotal') return max(i => P.joueurs[i].vie);
  if (q === 'LowestLifeTotal') return min(i => P.joueurs[i].vie);
  if (q === 'HighestCardsInHand') return max(i => P.joueurs[i].main.length);
  return undefined;
}

forgeSait('expr', 'Count$Devotion', 'Count$DevotionDual', 'Count$Party', 'Count$Converge', 'Count$CastTotalManaSpent', 'Count$Adamant',
  'Count$YouDrewThisTurn', 'Count$LifeOppsLostThisTurn', 'Count$ResolvedThisTurn', 'Count$CountersAddedThisTurn', 'Count$Delirium',
  'Count$Threshold', 'Count$Void', 'Count$LeftGraveyardThisTurn', 'Count$ValidBattlefield', 'Count$MostProminentCreatureType',
  'PlayerCountOpponents$HighestValid', 'PlayerCountOpponents$HighestValidGraveyard', 'PlayerCountPlayers$HighestValidGraveyard', 'Count$UrzaLands', 'PlayerCountOpponents$HighestCounters',
  'PlayerCountOpponents$HighestCardsInGraveyard', 'PlayerCountPlayers$Amount', 'PlayerCountPlayers$LowestLifeTotal', 'PlayerCountPlayers$LowestValidLibrary', '$CreatureType',
  'PlayerCountPlayers$HighestLifeTotal', 'PlayerCountOpponents$HighestLifeTotal', 'PlayerCountOpponents$HighestCardsInHand',
  'PlayerCountPropertyYou$SacrificedThisTurn', 'PlayerCountPropertyYou$CardsDiscardedThisTurn', 'TriggeredCard$CastTotalManaSpent',
  '$GreatestCardPower', '$GreatestCardToughness', '$GreatestCardManaCost', '$DifferentCardPower', '$DifferentCardToughness',
  '$DifferentCardManaCost', '$DifferentCardNames', '$Colors');

forgeSait('expr', 'Remembered$Valid', 'RememberedLKI$Valid', 'RememberedLKI$CardPower', 'RememberedLKI$CardToughness', 'RememberedLKI$CardManaCost',
  'Targeted$Valid', 'TriggeredCard$CardCounters', 'TriggeredCard$Valid', 'TriggerCount$LifeAmount', 'TriggerCount$CounterAmount',
  'TriggeredPlayer$CardsInHand', 'TargetedPlayer$CardsInHand', 'TriggeredPlayer$LifeTotal', 'TargetedPlayer$LifeTotal',
  'TriggeredPlayer$CardsInGraveyard', 'TargetedPlayer$CardsInGraveyard', 'TriggeredSpellAbility$CardManaCostLKI',
  'TriggeredSpellAbility$CardManaCost', 'Count$RememberedSize', 'SVar$Y', 'SVar$Z', 'SVar$A', 'SVar$B');
