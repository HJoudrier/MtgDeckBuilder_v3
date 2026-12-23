/* =====================================================================
   js/forge/lecture/forgeDefini.js — Ce que `Defined$` désigne

   Une capacité de Forge qui ne cible pas dit sur quoi elle porte par
   `Defined$` (et ses voisins `DefinedPlayer$`, `DefinedCards$`) : `Self`,
   `You`, `Targeted`, `TargetedController`, `Remembered`, `TriggeredCard`,
   `Enchanted`, `Player.Opponent`… Ce fichier le résout, à la résolution,
   en objets et en joueurs (`{j}`), comme `resous()` le fait pour les
   références du compilateur d'oracle.
   ===================================================================== */

const FORGE_DEFINIS = ['Self', 'You', 'Targeted', 'TargetedPlayer', 'TargetedController', 'TargetedOwner',
  'ParentTarget', 'Remembered', 'RememberedController', 'RememberedOwner', 'TriggeredCard', 'TriggeredCardLKICopy',
  'TriggeredNewCardLKICopy', 'TriggeredCardController', 'TriggeredCardOwner', 'TriggeredPlayer', 'TriggeredTarget',
  'TriggeredAttacker', 'TriggeredDefendingPlayer', 'TriggeredSource', 'TriggeredSourceController', 'Enchanted',
  'Equipped', 'EnchantedController', 'EquippedController', 'Player', 'Opponent', 'Player.Opponent', 'Player.Other',
  'ActivePlayer', 'Valid', 'ValidGraveyard', 'ValidHand', 'TriggeredActivator', 'OppNonTargeted', 'ExiledWith',
  'DelayTriggerRemembered', 'DelayTriggerRememberedLKI', 'TriggeredAttackerLKICopy', 'TriggeredBlocker',
  /* L'objet qu'un remplacement détourne : lu par js/forge/regles/forgeRemplacements.js. */
  'ReplacedCard', 'TriggeredTargetLKICopy', 'TriggeredBlockerLKICopy', 'TriggeredAttackers', 'TriggeredAttackerController',
  'TriggeredBlockerController', 'TriggeredTargetController', 'TriggeredDefender', 'TriggeredSourceLKICopy', 'RememberedLKI', 'Parent',
  'TargetedAndYou', 'ThisTargetedCard', 'ThisTargetedPlayer', 'TriggeredSourceSA', 'ChosenCard', 'ChosenPlayer', 'CorrectedSelf', 'Player.Chosen', 'TriggeredSpellAbility', 'TriggeredSpellAbilityTargeted',
  'RememberedCard'];

/* Les cibles prises par l'emplacement de la capacité en cours, ou de celle
   qu'elle suit. */
function ciblesForge(P, env, parent) {
  const op = env.op || {};
  const i = parent ? op.slotParent : op.slot != null ? op.slot : op.slotParent;
  if (i == null) return [];
  return (env.ctx.cibles[i] || []).map(c => typeof c === 'object' ? c : obj(P, suit(P, c)) || P.lkis.get(c)).filter(Boolean);
}

/* « Destroy target artifact, target creature, target enchantment, and target land » : quatre emplacements, puis un effet qui les nomme tous d'un
   mot. Sans cible à lui, un effet dit « Targeted » de toutes celles de la chaîne — de sa moitié seulement, pour deux moitiés fusionnées. */
function ciblesDeLaChaine(P, env) {
  const op = env.op || {}, l = (env.ctx && env.ctx.cibles) || [];
  if (op.slot != null || op.slotParent == null || l.length < 2) return ciblesForge(P, env, false);
  const [a, b] = op.moitie || [0, l.length], r = [];
  for (let i = a; i < b; i++) ciblesForge(P, {...env, op: {slot: i}}, false).forEach(x => { if (!r.some(y => x.j != null ? y.j === x.j : y === x)) r.push(x); });
  return r;
}

/* Le contrôleur d'un objet, ou le joueur lui-même. */
function joueurDe(x, proprio) { return x.j != null ? x.j : proprio ? x.prop : x.ctrl; }

function uniquesJ(liste) {
  const vus = new Set();
  return liste.filter(j => j != null && !vus.has(j) && vus.add(j)).map(j => ({j}));
}

/* « Return ~ to its owner's hand » dit par une source qui a quitté le champ depuis (`Origin$ Graveyard`) : la carte, là où elle est
   tombée du champ, non son dernier instantané, qu'on ne saurait déplacer. */
function sourcePartie(P, src, env) {
  const t = env.op && env.op.t, zones = t && t.Origin ? String(t.Origin).split(',').map(z => ZONES_FORGE[z.trim()]).filter(z => z === 'cimetiere' || z === 'exil') : [];
  return zones.map(z => objetsZone(P, z).find(o => o.cid === src.cid && o.venuDe === 'champ')).find(Boolean) || null;
}

/* Résoudre une valeur de `Defined$`. Plusieurs se joignent par ` & `. */
function forgeDefinis(P, val, env) {
  const v = String(val || '').trim();
  if (!v) return [];
  if (v.includes(' & ')) return [].concat(...v.split(' & ').map(x => forgeDefinis(P, x, env)));
  const ctx = env.ctx, ctrl = env.ctrl, src = env.src;
  const evt = ctx.evt || {};
  let m;
  if ((m = /^Valid(Graveyard|Hand|Exile)? (.+)$/.exec(v))) {
    const zone = {Graveyard: 'cimetiere', Hand: 'main', Exile: 'exil'}[m[1]] || 'champ';
    return objetsZone(P, zone).filter(o => forgeValideObjet(P, o, m[2], src, ctrl, env));
  }
  switch (v) {
    case 'Self': case 'CorrectedSelf': { const o = src && !src.lki ? obj(P, suit(P, src.id)) : src && sourcePartie(P, src, env) || src; return o ? [o] : []; }
    case 'You': return [{j: ctrl}];
    case 'Targeted': return ciblesDeLaChaine(P, env);
    case 'ThisTargetedCard': return ciblesForge(P, env, false).filter(x => x.j == null);
    case 'ThisTargetedPlayer': return ciblesForge(P, env, false).filter(x => x.j != null);
    case 'TargetedAndYou': return [...ciblesForge(P, env, false), ...(ciblesForge(P, env, false).some(x => x.j === ctrl) ? [] : [{j: ctrl}])];
    /* Le sort lui-même, sur la pile (« shuffle this spell into its owner's
       library »). */
    case 'Parent': { const o = src && !src.lki ? obj(P, suit(P, src.id)) : null; return o ? [o] : []; }
    case 'TriggeredSourceSA': { const o = evt.source != null ? obj(P, suit(P, evt.source)) : null; return o ? [o] : []; }
    case 'ParentTarget': return ciblesForge(P, env, true);
    case 'TargetedPlayer': return ciblesForge(P, env, false).filter(x => x.j != null);
    case 'TargetedController': return uniquesJ(ciblesForge(P, env, false).map(x => joueurDe(x)));
    case 'TargetedOwner': return uniquesJ(ciblesForge(P, env, false).map(x => joueurDe(x, true)));
    /* Ce qu'un déclencheur retardé a retenu en naissant : sa mémoire est
       celle du contexte (js/jeu/jeuDurees.js). */
    case 'DelayTriggerRemembered': case 'DelayTriggerRememberedLKI': case 'RememberedCard': case 'RememberedLKI':
    case 'Remembered': return [...(ctx.memo || []).map(id => obj(P, suit(P, id)) || P.lkis.get(id)).filter(Boolean),
      ...(ctx.memoJ || []).map(j => ({j}))];
    case 'RememberedController': return uniquesJ((ctx.memo || []).map(id => passeOuPresent(P, id)).filter(Boolean).map(o => o.ctrl));
    case 'RememberedOwner': return uniquesJ((ctx.memo || []).map(id => passeOuPresent(P, id)).filter(Boolean).map(o => o.prop));
    /* Le combat : l'attaquant et le bloqueur d'un blocage, les attaquants
       d'une déclaration, le défenseur d'une attaque. */
    case 'TriggeredBlocker': case 'TriggeredBlockerLKICopy': case 'TriggeredBlockerController': {
      const l = evt.t === 'bloquePar' ? [obj(P, evt.bloqueur)] : evt.t === 'estBloque' && P.combat ? (P.combat.bloquesPar.get(evt.id) || []).map(id => obj(P, id))
        : [objetEvt(P, ctx)];
      return v === 'TriggeredBlockerController' ? uniquesJ(l.filter(Boolean).map(o => o.ctrl)) : l.filter(Boolean);
    }
    case 'TriggeredAttackers': return /^attaquants/.test(evt.t) ? evt.ids.map(id => obj(P, id)).filter(Boolean) : [objetEvt(P, ctx)].filter(Boolean);
    case 'TriggeredAttackerController': { const o = objetEvt(P, ctx); return o ? [{j: o.ctrl}] : evt.joueur != null ? [{j: evt.joueur}] : []; }
    case 'TriggeredTargetController': { const o = evt.id == null ? null : evt.t === 'cible' ? obj(P, evt.id) : evt.t === 'degatsObjet' ? passeOuPresent(P, evt.id) : null; return o ? [{j: o.ctrl}] : evt.joueur != null ? [{j: evt.joueur}] : []; }
    case 'TriggeredDefender': {
      const d = evt.defenseur;
      if (d == null) return [];
      return typeof d === 'object' ? (d.j != null ? [{j: d.j}] : [obj(P, d.pw)].filter(Boolean)) : [{j: d}];
    }
    case 'TriggeredSourceLKICopy': { const o = evt.source != null ? passeOuPresent(P, evt.source) : null; return o ? [o] : []; }
    case 'TriggeredCard': case 'TriggeredCardLKICopy': case 'TriggeredNewCardLKICopy': case 'TriggeredAttacker':
    case 'TriggeredAttackerLKICopy':
    case 'TriggeredSource': {
      const o = v === 'TriggeredSource' ? (evt.source != null ? obj(P, suit(P, evt.source)) : null) : objetEvt(P, ctx);
      return o ? [o] : [];
    }
    case 'TriggeredCardController': case 'TriggeredSourceController': {
      const o = v === 'TriggeredSourceController' ? (evt.source != null ? passeOuPresent(P, evt.source) : null) : objetEvt(P, ctx);
      return o ? [{j: o.ctrl}] : evt.ctrl != null ? [{j: evt.ctrl}] : [];
    }
    case 'TriggeredCardOwner': { const o = objetEvt(P, ctx); return o ? [{j: o.prop}] : []; }
    case 'TriggeredTarget': case 'TriggeredTargetLKICopy': if (evt.t === 'cible' && evt.id != null) return [obj(P, evt.id)].filter(Boolean);
      /* La créature qu'on vient de blesser (Stinkweed Imp, Kashi-Tribe Reaver). */
      if (evt.t === 'degatsObjet' && evt.id != null) return [passeOuPresent(P, evt.id)].filter(Boolean);
      /* L'hôte auquel un attachement vient de se poser (js/forge/regles/forgeAttaches.js). */
      if (evt.t === 'attache') { const h = passeOuPresent(P, evt.hote); return h ? [h] : []; }
      return evt.joueur != null ? [{j: evt.joueur}] : [];
    /* Le joueur d'une étape (« at the beginning of each player's upkeep ») est le joueur actif. */
    case 'TriggeredPlayer': case 'TriggeredActivator': return evt.joueur != null ? [{j: evt.joueur}] : evt.t === 'etape' && evt.actif != null ? [{j: evt.actif}] : [];
    case 'TriggeredDefendingPlayer': {
      const d = evt.defenseur;
      if (d == null) return [];
      const j = typeof d === 'object' ? defenseurDe(P, d) : d;
      return j != null ? [{j}] : [];
    }
    case 'Enchanted': case 'Equipped': { const a = src && src.att != null ? obj(P, src.att) : null; return a ? [a] : []; }
    case 'EnchantedController': case 'EquippedController': { const a = src && src.att != null ? obj(P, src.att) : null; return a ? [{j: a.ctrl}] : []; }
    case 'Player': return vivants(P).map(J => ({j: J.i}));
    case 'Opponent': case 'Player.Opponent': case 'Player.Other': return adversaires(P, ctrl).map(j => ({j}));
    case 'OppNonTargeted': { const t = ciblesForge(P, env, false).map(x => joueurDe(x)); return adversaires(P, ctrl).filter(j => !t.includes(j)).map(j => ({j})); }
    case 'ActivePlayer': return [{j: P.actif}];
    case 'TriggeredSpellAbility': { const o = evt.t === 'lance' && evt.id != null ? obj(P, evt.id) : null; return o && o.zone === 'pile' ? [o] : []; }
    case 'TriggeredSpellAbilityTargeted': return evt.t === 'lance' ? ciblesDuSort(P, evt.id) : [];
    case 'ChosenCard': return cartesChoisies(P, env).map(id => obj(P, id)).filter(Boolean);
    case 'ChosenPlayer': case 'Player.Chosen': { const j = choixDe(P, src).joueur; return j != null ? [{j}] : []; }
    case 'ExiledWith': {
      const k = src && P.cartes[src.cid];
      return ((k && k.exilees) || []).map(id => obj(P, id)).filter(o => o && o.zone === 'exil');
    }
  }
  return definisEtendus(P, v, env);
}

const DEFINIS_AVANT_CIBLE = /^(You|TargetedAndYou|ThisTargetedPlayer|Player|Player\.\w+|Opponent)$/;
/* Les joueurs d'une capacité : ceux qu'elle cible, sinon ceux que
   `Defined$` nomme, sinon son contrôleur. */
function joueursForge(P, t, env, cle = 'Defined') {
  let l;
  /* « Target opponent » qui ne sert qu'à compter, ou « you and target opponent each draw » : les joueurs nommés passent avant la cible. */
  if (env.op && env.op.slot != null && !DEFINIS_AVANT_CIBLE.test(t[cle] || '')) l = ciblesForge(P, env, false);
  else if (t[cle]) {
    l = forgeDefinis(P, t[cle], env);
    /* Un joueur et des cartes visés ensemble : c'est au joueur que l'effet s'adresse (Suffer the Past). */
    if (t[cle] === 'Targeted' && l.some(x => x && x.j != null)) l = l.filter(x => x && x.j != null);
  }
  else return [env.ctrl];
  /* `env.seuls` : ceux qui ont accepté un effet facultatif (js/forge/forgeExecute.js). */
  return [...new Set(l.map(x => joueurDe(x)))].filter(j => j != null && P.joueurs[j] && !P.joueurs[j].elimine && (!env.seuls || env.seuls.includes(j)));
}

/* Les objets d'une capacité : ceux qu'elle cible, sinon ceux que
   `Defined$` nomme, sinon sa source. */
function objetsForge(P, t, env, defaut = 'Self') {
  let l;
  if (env.op && env.op.slot != null) {
    l = ciblesForge(P, env, false);
    /* Une cible qui est un joueur et un `Defined$` qui désigne des objets (« goad each creature target player
       controls ») : ce sont les objets que l'effet touche, le joueur n'est que le moyen de les choisir. */
    if (t.Defined && l.length && l.every(x => x && x.j != null) && !/^(Targeted|You|Player|Opponent)/.test(t.Defined)) l = forgeDefinis(P, t.Defined, env);
  } else l = forgeDefinis(P, t.Defined || defaut, env);
  return avecDefinisEnPlus(P, t, env, l).filter(x => x && x.j == null);
}

forgeSait('defini', ...FORGE_DEFINIS);
