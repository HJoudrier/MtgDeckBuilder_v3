/* =====================================================================
   js/forge/lecture/forgeParamsU.js — Lot F192 : ce dont le tour se souvient, et des
   propriétés de carte qui se lisent d'un coup d'œil

   - Le combat du tour : une créature qui a été bloquée (Fyndhorn Druid,
     Heat Stroke), celles que la source a bloquées (Defiant Vanguard), ce qui
     bloque la source (Goblin Javelineer), ce qui attaque le même défenseur
     (Kitesail Skirmisher) ;
   - le reste du tour : une carte arrivée en main (Quicksilver Servitor),
     une créature retournée face visible (Kaust), des marqueurs qu'on a posés
     (Kid Loki, La Forge), un adversaire qui a perdu de la vie (Rix Maadi
     Guildmage, Great Unclean One) ;
   - la couleur la plus répandue sur le champ (les Djinns de Homelands) ;
   - ce que porte une carte : une valeur de mana paire (Gyruda), deux types
     ou plus (Rendmaw), du mana hybride ou phyrexian dans son coût, la
     convocation, un présage, la folie payée, une créature dévorée, la place
     au fond du cimetière ;
   - des nombres : le coût de l'équipé (Hedron Matrix), les attaques de la
     partie (Rampaging Ursaguana), les créatures du contrôleur de
     l'enchanté, les symboles d'une couleur dans un coût (Light from Within,
     Fiery Bombardment), les capacités réunies (Odric), le tour d'avant
     (Ephara), l'évasion (Polukranos).
   ===================================================================== */

/* —— Ce que le tour retient ————————————————————————————————————————— */

noteHistorique = (g => function (P, e) {
  g(P, e);
  const h = histoire(P);
  if (e.t === 'retourne') { const o = obj(P, e.id); if (o) o.retourneTour = P.tour; }
  /* La carte arrivée en main se reconnaît encore une fois lancée : la fiche de la carte garde le tour. */
  const enMain = e.t === 'pioche' ? e.id : e.t === 'zone' && e.vers === 'main' ? e.id : null;
  if (enMain != null) { const o = obj(P, enMain); if (o && P.cartes[o.cid]) P.cartes[o.cid].mainTour = P.tour; }
  if (e.t === 'zone' && e.vers === 'champ' && e.id != null) (h.entrees = h.entrees || []).push({de: e.de, id: e.id});
  if (e.t === 'marqueur') {
    const o = obj(P, e.id), s = e.source != null ? passeOuPresent(P, e.source) : null;
    if (o) {
      if (!o.marqRecus || o.marqRecus.tour !== P.tour) o.marqRecus = {tour: P.tour, l: []};
      o.marqRecus.l.push({genre: e.genre, n: e.n || 0, par: s ? (s.j != null ? s.j : s.ctrl) : null});
    }
  }
  if (e.t === 'attaque') { const o = obj(P, e.id); if (o) o.attaquesJeu = (o.attaquesJeu || 0) + 1; }
})(noteHistorique);

/* Le défenseur d'un attaquant, joueur ou planeswalker, sous une forme qu'on compare. */
function defenseurCle(d) { return d ? (d.pw != null ? 'pw' + d.pw : 'j' + d.j) : null; }

const LETTRES_COULEUR = {white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G'};

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  const blocs = P ? histoire(P).blocs || [] : [];
  switch (p) {
    case 'gotBlockedThisTurn': case 'blockedByThisTurn': return blocs.some(b => b.att === o.id);
    case 'blockedBySourceThisTurn': return !!src && blocs.some(b => b.blq === src.id && b.att === o.id);
    case 'blockingSelf': return !!P && !!P.combat && !!src && (P.combat.bloqueurs.get(o.id) === src.id || (P.combat.blocsSup.get(o.id) || []).includes(src.id));
    case 'attackingSame': {
      if (!P || !P.combat || !src) return false;
      const a = P.combat.attaquants.get(o.id), b = P.combat.attaquants.get(src.id);
      return !!a && !!b && defenseurCle(a) === defenseurCle(b);
    }
    case 'ThisTurnEnteredYourHand': return !!P && (P.cartes[o.cid] || {}).mainTour === P.tour && o.prop === ctrl;
    case 'turnedFaceUpThisTurn': return !!P && o.retourneTour === P.tour;
    case 'CostsHybridMana': return !!(o.def.cout && o.def.cout.hybrides && o.def.cout.hybrides.length);
    case 'CostsPhyrexianMana': return ((o.def.cout && o.def.cout.sym) || []).some(s => /\/P\}$/.test(s));
    case 'hasKeywordConvoke': return !!o.def.params.convocation;
    case 'foretold': return o.zone === 'exil' && o.presageTour != null;
    case 'madness': return o.varianteLance === 'folie';
    case 'HasDevoured': return (o.devores || 0) > 0;
    case 'BottomGraveyard': return !!P && o.zone === 'cimetiere' && P.joueurs[o.prop].cimetiere[0] === o.id;
  }
  /* « Black is the most common color among all permanents or is tied » : la couleur la plus répandue, égalité comprise. */
  if ((m = /^MostProminentColor (white|blue|black|red|green)$/.exec(p))) {
    if (!P) return false;
    const n = {W: 0, U: 0, B: 0, R: 0, G: 0};
    P.champ.forEach(id => { const x = obj(P, id); (car(P, x).couleurs || []).forEach(k => { if (n[k] != null) n[k]++; }); });
    const k = LETTRES_COULEUR[m[1]];
    return n[k] > 0 && n[k] >= Math.max(...Object.values(n));
  }
  /* `cmcM20` : la valeur de mana modulo 2 vaut 0, paire ; `cmcM21`, impaire. */
  if ((m = /^cmcM2([01])$/.exec(p))) return mvDe(o) % 2 === +m[1];
  if ((m = /^numTypes(GE|LE|GT|LT|EQ|NE)(\d+)$/.exec(p))) return compareForge((c.types || []).filter(t => TYPES_PARTAGES.includes(t)).length, m[1], +m[2]);
  /* « Each creature you control that you've put one or more +1/+1 counters on this turn ». */
  if ((m = /^countersReceivedThisTurn_(GE|LE|GT|LT|EQ|NE)(\d+)_(\w+)_(You|Any)$/.exec(p))) {
    const r = P && o.marqRecus && o.marqRecus.tour === P.tour ? o.marqRecus.l : [];
    const genre = m[3] === 'Any' ? null : genreMarqueur(m[3]);
    const n = r.filter(x => (!genre || x.genre === genre) && (m[4] === 'Any' || x.par === ctrl)).reduce((s, x) => s + x.n, 0);
    return compareForge(n, m[1], +m[2]);
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* Un joueur qui a perdu de la vie ce tour. */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'LostLifeThisTurn') return (histoire(P).perdu[j] || 0) > 0;
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

/* Les symboles d'une couleur dans un coût de mana, hybrides compris. */
function chromaDe(o, lettre) { return ((o && o.def && o.def.cout && o.def.cout.sym) || []).filter(s => s.includes(lettre)).length; }

exprEtendue = (g => function (P, tete, q, env) {
  let k;
  const src = env.src, ctx = env.ctx || {};
  if (tete === 'Equipped' && q === 'CardManaCost') return caracForge(P, src && src.att != null ? obj(P, src.att) : null, 'CardManaCost');
  if (tete === 'TriggeredCardLKI' && q === 'CardManaCost') return caracForge(P, (ctx.evt && ctx.evt.lki) || objetEvt(P, ctx), 'CardManaCost');
  if (tete === 'TriggerObjectsCards' && q === 'CardTypes') { const l = lotDe(env); return l ? agregeForge(P, objetsDeIds(P, l.ids), 'CardTypes') : 0; }
  /* `PlayerCountOpponents$HasPropertyLostLifeThisTurn` : les joueurs qui ont la propriété. */
  if ((k = /^PlayerCount(Opponents|RegisteredOpponents|Players)$/.exec(tete)) && q === 'HasPropertyLostLifeThisTurn')
    return (k[1] === 'Players' ? vivants(P).map(J => J.i) : adversaires(P, env.ctrl)).filter(j => (histoire(P).perdu[j] || 0) > 0).length;
  if (tete === 'Sacrificed' && (k = /^ChromaSource\.(\w+)$/.exec(q)) && LETTRE_COULEUR[k[1]])
    return chromaDe((ctx.sacrifies || (ctx.coutPaye && ctx.coutPaye.sacrifies) || [])[0], LETTRE_COULEUR[k[1]]);
  if (tete !== 'Count') return g(P, tete, q, env);
  if ((k = /^ChromaSource\.(\w+)$/.exec(q)) && LETTRE_COULEUR[k[1]]) return chromaDe(src, LETTRE_COULEUR[k[1]]);
  if (/^Escaped\./.test(q)) return siSinon(P, q, !!src && (!!src.escaped || src.varianteLance === 'escape'), env);
  if (q === 'EnchantedControllerCreatures') { const h = src && src.att != null ? obj(P, src.att) : null; return h ? champDe(P, h.ctrl).filter(estCreature).length : 0; }
  if (q === 'CardNumAttacksThisGame') return (src && src.attaquesJeu) || 0;
  if (q === 'LifeYourTeamGainedThisTurn') return P.joueurs[env.ctrl].vieTour || 0;
  /* Ephara : ce qui est entré au tour d'avant. */
  if ((k = /^LastTurnEntered_Battlefield_(.+)$/.exec(q)))
    return ((P.histPrec && P.histPrec.entrees) || []).map(x => passeOuPresent(P, x.id)).filter(o => o && forgeValideObjet(P, o, k[1], src, env.ctrl, env, true)).length;
  /* Odric : les capacités de la liste que l'une au moins de nos créatures a. */
  if ((k = /^AbilityYouCtrl (.+)$/.exec(q))) {
    const mots = champDe(P, env.ctrl).filter(estCreature).reduce((s, o) => s | car(P, o).mots, 0);
    return k[1].split(',').map(x => MOTS_ANGLAIS[x.trim().toLowerCase()]).filter(b => b != null && (mots & b)).length;
  }
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('filtre', 'gotBlockedThisTurn', 'blockedByThisTurn', 'blockedBySourceThisTurn', 'blockingSelf', 'attackingSame', 'ThisTurnEnteredYourHand',
  'turnedFaceUpThisTurn', 'CostsHybridMana', 'CostsPhyrexianMana', 'hasKeywordConvoke', 'foretold', 'madness', 'HasDevoured', 'BottomGraveyard',
  'MostProminentColor white', 'MostProminentColor blue', 'MostProminentColor black', 'MostProminentColor red', 'MostProminentColor green',
  'cmcM20', 'cmcM21', 'numTypesGE2', 'countersReceivedThisTurn_GE1_P1P1_You', 'countersReceivedThisTurn_GE1_Any_You', 'LostLifeThisTurn');
forgeSait('expr', 'Equipped$CardManaCost', 'TriggeredCardLKI$CardManaCost', 'TriggerObjectsCards$CardTypes', 'PlayerCountOpponents$HasPropertyLostLifeThisTurn',
  'PlayerCountRegisteredOpponents$HasPropertyLostLifeThisTurn', 'Sacrificed$ChromaSource', 'Count$ChromaSource', 'Count$Escaped', 'Count$EnchantedControllerCreatures',
  'Count$CardNumAttacksThisGame', 'Count$LifeYourTeamGainedThisTurn', 'Count$LastTurnEntered', 'Count$AbilityYouCtrl');
