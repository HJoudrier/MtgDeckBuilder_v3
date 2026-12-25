/* =====================================================================
   js/forge/lecture/forgeParamsW.js — Lot F194 : partager avec un filtre, ce que le
   combat a vu, et quelques désignations

   - Partager un nom, un type de créature ou de terrain avec un objet qu'un
     filtre trouve, sur le champ, en exil ou dans la bibliothèque (Pattern
     Matcher, Mindreaver, Menagerie Curator, Hiveheart Shaman) ;
   - partager un type de créature avec l'attaquant du déclencheur
     (Invasion of New Capenna) ; être équipé d'un équipement qui répond à un
     filtre (Kassandra) ; être juste au-dessus dans le cimetière (Krovikan
     Horror) ;
   - le combat : les créatures qui ont bloqué la source ce tour (Joven's
     Ferrets), un joueur attaqué ce tour par un Assassin (Ramses), la
     première fois qu'une source blesse un joueur au combat ce tour
     (Raphael), les adversaires attaqués ce tour (Militant Angel) ;
   - les bloqueurs d'un attaquant, le dessous de sa bibliothèque, la source
     elle-même filtrée (`Self.nonCreature`) ;
   - la force du sacrifié d'un Exploit (Henry Wu), les fois qu'un sort
     déclencheur a été kické (Rumbling Aftershocks), les coûts de mana
     exacts distincts au cimetière (Embodiment of Agonies), les types de
     permanents sacrifiés ce tour (Korvold, Gleeful Glutton).
   ===================================================================== */

const ZONES_VALID = {'': 'champ', Exile: 'exil', Library: 'bibliotheque', Graveyard: 'cimetiere', Hand: 'main'};

/* Les types de terrain d'un objet, pour « shares a land type ». */
function typesTerrain(P, x) { return (caracsDe(P, x).sousTypes || []).filter(t => SOUSTYPES_TERRAIN_F.has(t)); }

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if ((m = /^shares(CardType|CreatureType|Name|LandType)With Valid(Exile|Library|Graveyard|Hand)? (.+)$/.exec(p))) {
    if (!P) return false;
    const l = objetsZone(P, ZONES_VALID[m[2] || '']).filter(x => x.id !== o.id && forgeValideObjet(P, x, m[3], src, ctrl, env));
    const cc = {...c, nom: o.def.nom};
    if (m[1] === 'LandType') { const mes = (c.sousTypes || []).filter(t => SOUSTYPES_TERRAIN_F.has(t)); return l.some(x => typesTerrain(P, x).some(t => mes.includes(t))); }
    return l.some(x => PARTAGES[m[1]](P, cc, x));
  }
  if (p === 'sharesCreatureTypeWith TriggeredAttackerLKICopy') {
    const x = P && env ? forgeDefinis(P, 'TriggeredAttackerLKICopy', {...env, src: src || env.src}).find(y => y && y.j == null) : null;
    return !!x && PARTAGES.CreatureType(P, c, x);
  }
  if ((m = /^EquippedByValid (.+)$/.exec(p)))
    return !!P && P.champ.some(id => { const x = obj(P, id); return x && x.att === o.id && forgeValideObjet(P, x, m[1], src, ctrl, env); });
  /* Krovikan Horror : la carte posée juste au-dessus de la source dans le même cimetière. */
  if (p === 'DirectlyAbove') {
    if (!P || !src || o.zone !== 'cimetiere' || src.zone !== 'cimetiere' || o.prop !== src.prop) return false;
    const C = P.joueurs[o.prop].cimetiere;
    return C.indexOf(o.id) === C.indexOf(src.id) + 1;
  }
  /* Joven's Ferrets : ce qui a bloqué la source ce tour. */
  if ((m = /^blockedValidThisTurn (.+)$/.exec(p)))
    return !!P && (histoire(P).blocs || []).some(b => b.blq === o.id && (m[1] === 'Card.StrictlySelf' ? !!src && b.att === src.id : (x => x && forgeValideObjet(P, x, m[1], src, ctrl, env, true))(passeOuPresent(P, b.att))));
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  let m;
  /* Ramses : un joueur qu'une créature répondant au filtre a attaqué ce tour. */
  if ((m = /^wasAttackedThisTurnBy (.+)$/.exec(p))) {
    const src = env && env.src;
    return [...P.champ, ...porteurs(P, 'cimetiere').flatMap(J => J.cimetiere)].map(id => obj(P, id))
      .some(o => o && o.cibleTour && o.cibleTour.tour === P.tour && o.cibleTour.l.includes(j) && forgeValideObjet(P, o, m[1], src, ctrl, env, true));
  }
  /* Raphael : combien de fois la source a blessé ce joueur au combat ce tour. */
  if ((m = /^wasDealtCombatDamageThisTurnBySourceTimes (GE|LE|GT|LT|EQ|NE)(\d+)$/.exec(p))) {
    const src = env && env.src;
    const n = src ? ((histoire(P).degatsCombatPar || {})[j] || []).filter(s => s === src.id).length : 0;
    return compareForge(n, m[1], +m[2]);
  }
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

definisEtendus = (g => function (P, v, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || P.evtCible || {};
  let m;
  /* Les bloqueurs d'un attaquant (Godsend, Half-Heart) : ceux de l'évènement, sinon ceux du combat. */
  if (v === 'TriggeredBlockers') {
    if (!P.combat) return [];
    const a = evt.id != null ? evt.id : evt.ids && evt.ids[0];
    return a != null ? (P.combat.bloquesPar.get(a) || []).map(id => obj(P, id)).filter(Boolean) : [];
  }
  if (v === 'BottomOfLibrary') { const B = P.joueurs[env.ctrl].bibliotheque; return B.length ? [obj(P, B[0])] : []; }
  if ((m = /^Self\.(.+)$/.exec(v))) return env.src && forgeValideObjet(P, env.src, 'Card.' + m[1], env.src, env.ctrl, env) ? [env.src] : [];
  return g(P, v, env);
})(definisEtendus);

/* Les types de permanents sacrifiés ce tour, par joueur. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'sacrifie' && e.lki) {
    const h = histoire(P), s = (h.typesSacrifies = h.typesSacrifies || {});
    s[e.joueur] = [...new Set([...(s[e.joueur] || []), ...(e.lki.types || e.lki.def.types || []).filter(t => TYPES_PERMANENTS.includes(t))])];
  }
})(noteHistorique);

exprEtendue = (g => function (P, tete, q, env) {
  let k;
  const ctx = env.ctx || {}, evt = ctx.evt || {};
  if (tete === 'TriggeredExploited' && /^Card(Power|Toughness)$/.test(q)) return evt.lki ? caracForge(P, evt.lki, q) : 0;
  if (tete === 'TriggeredSpellAbility' && q === 'TimesKicked') {
    const o = objetEvt(P, ctx);
    if (!o) return 0;
    return o.varianteLance === 'kicker' ? 1 : foisKicke({ctx: {}, src: o});
  }
  if (tete === 'PlayerCountPropertyYou' && q === 'OpponentsAttackedThisTurn')
    return new Set(((histoire(P).attaques || {})[env.ctrl] || []).filter(j => j !== env.ctrl)).size;
  if (tete === 'PlayerCountPropertyYou' && q === 'SacrificedPermanentTypesThisTurn') return ((histoire(P).typesSacrifies || {})[env.ctrl] || []).length;
  /* « For each different mana cost among nonland cards in your graveyard » : les coûts écrits pareil ne comptent qu'une fois. */
  if (tete === 'Count' && (k = /^ExactManaCostGraveyard (.+)$/.exec(q)))
    return new Set(objetsZone(P, 'cimetiere').filter(o => o.def.cout && forgeValideObjet(P, o, k[1], env.src, env.ctrl, env)).map(o => o.def.cout.sym.join(''))).size;
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('filtre', 'sharesNameWith Valid Creature.YouCtrl', 'sharesNameWith ValidExile Card.ExiledWithSource', 'sharesCreatureTypeWith ValidLibrary Creature.YouOwn',
  'sharesLandTypeWith Valid Land.YouCtrl', 'sharesCreatureTypeWith TriggeredAttackerLKICopy', 'EquippedByValid Equipment.Legendary', 'DirectlyAbove',
  'blockedValidThisTurn Card.StrictlySelf', 'wasAttackedThisTurnBy Assassin.YouCtrl', 'wasDealtCombatDamageThisTurnBySourceTimes EQ1');
forgeSait('defini', 'TriggeredBlockers', 'BottomOfLibrary', 'Self.nonCreature');
forgeSait('expr', 'TriggeredExploited$CardPower', 'TriggeredExploited$CardToughness', 'TriggeredSpellAbility$TimesKicked', 'PlayerCountPropertyYou$OpponentsAttackedThisTurn',
  'PlayerCountPropertyYou$SacrificedPermanentTypesThisTurn', 'Count$ExactManaCostGraveyard');
