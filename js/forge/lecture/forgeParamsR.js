/* =====================================================================
   js/forge/lecture/forgeParamsR.js — Lot F189 : des lots qui se mesurent, des dégâts
   qui se souviennent

   - Ce qu'un lot pèse au plus, ou en valeurs distinctes : les attaquants du
     déclencheur (Aloy, Shriekwood Devourer), les cartes qui quittent un
     cimetière (Amzu), les cartes exilées avec la source (All Good Things,
     Azor's Gateway), les créatures qui ont convoqué (Ancient Imperiosaur),
     les cartes retenues (Shadowgrange Archfiend) ;
   - l'équipage d'un véhicule ce tour, filtré (Adrestia : « if an Assassin
     crewed it ») ;
   - les cartes de groupe (`Party` : Clerc, Gredin, Guerrier, Sorcier) ;
   - les adversaires sous la moitié de leur vie de départ (Anya) ;
   - partager un type ou un nom avec la carte empreinte, ou retenue, qui est
     encore exilée avec la source (Cemetery Protector, Circle of
     Confinement), et le nombre de types qu'un sort partage avec elles
     (Cemetery Prowler) ;
   - les dégâts reçus d'une source au long de la partie (Diseased Vermin,
     The Fallen), et ce tour, en montant (Blazing Effigy) ;
   - la carte qu'on a exilée soi-même (Evelyn, Haldan) ;
   - la source de la couleur choisie (Prismatic Circle, Story Circle).
   ===================================================================== */

/* Les objets qu'une tête d'expression rassemble, ou rien si elle n'est pas
   de ce lot. Les attaquants se lisent comme `TriggerObjectsAttackers$CardPower`
   (js/forge/lecture/forgeExprC.js) ; les retenus, dans leur dernier état connu. */
function lotDeTete(P, tete, env) {
  const src = env.src, ctx = env.ctx || {};
  if (tete === 'TriggerObjectsAttackers') {
    const e = ctx.evt, ids = e && e.idsValides && src ? e.idsValides[src.id] : e && e.ids;
    return (ids || []).map(id => obj(P, id)).filter(Boolean);
  }
  if (tete === 'TriggerObjectsCards') { const l = lotDe(env); return l ? objetsDeIds(P, l.ids) : []; }
  if (tete === 'ExiledWith') return src ? ((P.cartes[src.cid] || {}).exilees || []).map(id => obj(P, id)).filter(o => o && o.zone === 'exil') : [];
  if (tete === 'Convoked') return ((src && src.convoquees) || []).map(id => passeOuPresent(P, id)).filter(Boolean);
  if (tete === 'RememberedLKI') return (ctx.memo || []).map(id => passeOuPresent(P, id)).filter(Boolean);
  return null;
}

/* « If all cards exiled with this Saga share a card type » : Forge compare
   ce nombre à celui des cartes exilées ; il vaut donc ce nombre quand un
   type de carte leur est commun à toutes, et zéro sinon. */
function partagentUnType(P, l) {
  const types = l.map(o => typesDe(P, o).filter(t => TYPES_PARTAGES.includes(t)));
  return types.length && TYPES_PARTAGES.some(t => types.every(ts => ts.includes(t))) ? l.length : 0;
}

/* Le sort dont on calcule le coût, pour qu'une réduction puisse se mesurer
   à lui (Cemetery Prowler : « for each card type they share »). */
coutsForge = (g => function (P, j, o, ...r) {
  const avant = P.sortCoute;
  P.sortCoute = o;
  try { return g(P, j, o, ...r); } finally { P.sortCoute = avant; }
})(coutsForge);

exprEtendue = (g => function (P, tete, q, env) {
  let k;
  const l = /^(Greatest|Least|Different)Card\w+$|^SharesCardTypes$|^Amount$/.test(q) ? lotDeTete(P, tete, env) : null;
  if (l) return q === 'SharesCardTypes' ? partagentUnType(P, l) : agregeForge(P, l, q === 'Amount' ? null : q);
  /* « If an Assassin crewed it this turn » : les équipiers de ce tour. */
  if (tete === 'Crewed' && (k = /^Valid (.+)$/.exec(q))) {
    const e = env.src && env.src.equipeTour;
    if (!e || e.tour !== P.tour) return 0;
    return e.ids.map(id => passeOuPresent(P, id)).filter(x => x && forgeValideObjet(P, x, k[1], env.src, env.ctrl, env, true)).length;
  }
  /* Anya : un adversaire dont la vie est sous la moitié, arrondie en dessous, de sa vie de départ. */
  if (tete === 'PlayerCountOpponents' && q === 'ConditionLTZ LifeTotal')
    return adversaires(P, env.ctrl).filter(j => P.joueurs[j].vie < Math.floor((P.joueurs[j].vieDepart || 20) / 2)).length;
  /* Cemetery Prowler : les types du sort qu'on lance, présents parmi les cartes exilées avec la source. */
  if (tete === 'Count' && (k = /^TypesSharedWith ValidExile (.+)$/.exec(q))) {
    const s = P.sortCoute;
    if (!s) return 0;
    const exilees = objetsZone(P, 'exil').filter(o => forgeValideObjet(P, o, k[1], env.src, env.ctrl, env));
    return TYPES_PARTAGES.filter(t => s.def.types.includes(t) && exilees.some(o => o.def.types.includes(t))).length;
  }
  /* Blazing Effigy : les dégâts reçus ce tour des sources qui répondent au filtre. */
  if (tete === 'Count' && (k = /^TotalDamageThisTurn (.+)$/.exec(q))) {
    const d = env.src && env.src.degatsTour;
    if (!d || d.tour !== P.tour) return 0;
    return d.l.filter(x => { const s = passeOuPresent(P, x.source); return s && forgeValideObjet(P, s, k[1], env.src, env.ctrl, env, true); }).reduce((s, x) => s + x.n, 0);
  }
  return g(P, tete, q, env);
})(exprEtendue);

/* Les dégâts qu'on garde : de qui, toute la partie, et combien, ce tour. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'degatsJoueur' && e.source != null) {
    const J = P.joueurs[e.joueur];
    if (J && !(J.blessesParJeu = J.blessesParJeu || []).includes(e.source)) J.blessesParJeu.push(e.source);
  }
  if (e.t === 'degatsObjet') {
    const o = obj(P, e.id);
    if (!o) return;
    if (!(o.blesseParJeu = o.blesseParJeu || []).includes(e.source)) o.blesseParJeu.push(e.source);
    if (!o.degatsTour || o.degatsTour.tour !== P.tour) o.degatsTour = {tour: P.tour, l: []};
    o.degatsTour.l.push({source: e.source, n: e.n || 0});
  }
})(noteHistorique);

/* Qui a exilé la carte : le contrôleur de l'effet qui l'y a mise. */
deplaceForge = (g => function* (P, o, dest, env, ...r) {
  const n = yield* g(P, o, dest, env, ...r);
  if (n != null && dest === 'exil' && env && env.ctrl != null && obj(P, n)) obj(P, n).exilePar = env.ctrl;
  return n;
})(deplaceForge);

const GROUPE = ['cleric', 'rogue', 'warrior', 'wizard'];

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if (p === 'Party') return !!c.changelin || GROUPE.some(t => (c.sousTypes || []).includes(t));
  if (p === 'ExiledByYou') return o.zone === 'exil' && o.exilePar != null && o.exilePar === ctrl;
  /* « A source of your choice of the chosen color » : une source de cette couleur. */
  if (p === 'ChosenColorSource') { const k = P && src && choixDe(P, src).couleur; return !!k && (c.couleurs || []).includes(k); }
  /* Un permanent que la source a blessé, cette partie (The Fallen). */
  if (p === 'wasDealtDamageByThisGame') return !!src && (o.blesseParJeu || []).includes(src.id);
  /* La carte empreinte, ou retenue, encore exilée avec la source. */
  if ((m = /^shares(CardType|CreatureType|Name)With ((?:Imprinted|Remembered)\.\w+)$/.exec(p))) {
    if (!P || !env) return false;
    const l = forgeDefinis(P, m[2], {...env, src: src || env.src});
    const cc = {...c, nom: o.def.nom};
    return l.some(x => x && x.j == null && x.id !== o.id && PARTAGES[m[1]](P, cc, x));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* Un joueur que la source a blessé, cette partie (Diseased Vermin). */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'wasDealtDamageThisGameBy Self') return !!(env && env.src) && (P.joueurs[j].blessesParJeu || []).includes(env.src.id);
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

forgeSait('expr', 'TriggerObjectsAttackers$GreatestCardPower', 'TriggerObjectsCards$GreatestCardManaCost', 'Convoked$Amount',
  'ExiledWith$SharesCardTypes', 'ExiledWith$DifferentCardManaCost', 'RememberedLKI$GreatestCardPower', 'Crewed$Valid',
  'PlayerCountOpponents$ConditionLTZ', 'Count$TypesSharedWith', 'Count$TotalDamageThisTurn');
forgeSait('filtre', 'Party', 'ExiledByYou', 'ChosenColorSource', 'wasDealtDamageByThisGame', 'wasDealtDamageThisGameBy Self',
  'sharesCardTypeWith Imprinted.ExiledWithSource', 'sharesNameWith Remembered.ExiledWithSource');
