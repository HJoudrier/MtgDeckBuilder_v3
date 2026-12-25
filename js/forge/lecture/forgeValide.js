/* =====================================================================
   js/forge/lecture/forgeValide.js — Le langage de filtres de Forge

   Forge désigne les objets et les joueurs par une petite grammaire :
   `Creature.nonToken+YouCtrl,Planeswalker.OppCtrl` — des alternatives
   séparées par des virgules, chacune une tête (un type, un sous-type,
   `Card`, `Permanent`, `Player`…) et des propriétés jointes par `+`. Ce
   fichier la compile une fois par texte et la juge pendant la partie.

   Une propriété inconnue ne laisse rien passer : un filtre mal compris
   doit rendre la carte plus faible, jamais plus forte. Chaque propriété
   connue s'inscrit au registre (`filtre:…`) : la couverture d'une carte
   sait ainsi si ses filtres sont lus jusqu'au bout.
   ===================================================================== */

const FORGE_TYPES_CARTE = {Creature: 'creature', Artifact: 'artifact', Enchantment: 'enchantment', Land: 'land',
  Planeswalker: 'planeswalker', Instant: 'instant', Sorcery: 'sorcery', Battle: 'battle', Kindred: 'kindred', Tribal: 'kindred'};
const FORGE_COULEURS = {White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G'};
const FORGE_SUPERS = {Legendary: 'legendary', Basic: 'basic', Snow: 'snow'};
const FORGE_TETES_JOUEUR = new Set(['Player', 'Opponent', 'You', 'OppNonTriggeredTarget']);
const FORGE_FILTRES = new Map();

/* Les sous-types qui ne sont pas des types de créature : un changelin ne
   les a pas. */
const SOUSTYPES_NON_CREATURE = new Set(['plains', 'island', 'swamp', 'mountain', 'forest', 'equipment', 'aura', 'vehicle', 'saga',
  'treasure', 'clue', 'food', 'gate', 'desert', 'lair', 'locus', 'mine', 'tower', 'shrine', 'curse', 'cartouche', 'class', 'role',
  'rune', 'background', 'shard', 'case', 'room', 'blood', 'gold', 'incubator', 'powerstone', 'map', 'fortification', 'cave', 'sphere']);

/* Les propriétés que ce fichier sait juger : les autres ne laissent rien
   passer. */
const FORGE_PROPS = ['TopLibrary', 'enchanted', 'equipped', 'Historic', 'ChosenColor', 'ChosenType', 'IsNotChosenType', 'ChosenCard', 'NamedCard', 'IsRenowned', 'escaped', 'IsSaddled', 'ChosenCtrl', 'IsCommander', 'kicked', 'StrictlyOther', 'YouCtrl', 'OppCtrl', 'YouOwn', 'OppOwn', 'YouDontCtrl', 'Other', 'Self', 'StrictlySelf', 'token',
  'nonToken', 'Colorless', 'MultiColor', 'MonoColor', 'tapped', 'untapped', 'attacking', 'blocking', 'unblocked',
  'EnchantedBy', 'EquippedBy', 'AttachedBy', 'IsRemembered', 'IsNotRemembered', 'TargetedPlayerCtrl', 'ActivePlayerCtrl',
  'Opponent', 'You', 'Active', 'NonActive', 'nonColorless', 'Permanent', 'Card', 'Spell', 'ExiledWithSource', 'EffectSource', 'IsTriggerRemembered',
  'DefenderCtrl', 'faceDown', 'faceUp', 'YouDontOwn', 'RememberedPlayerCtrl', 'EnchantedControllerCtrl', 'EnchantedController', 'ControlledBy', 'OwnedBy',
  'ThisTurnEntered', 'wasDealtDamageThisTurn', 'DamagedBy', 'wasCast', 'wasCastByYou', 'wasCastFromYourHand', 'wasCastFromYourHandByYou',
  'wasCastFromYourGraveyard', 'wasCastFromExile', 'wasCastFromGraveyard', 'wasCastFromHand', 'wasNotCast', 'HasCounters', 'modified',
  'attackedThisTurn', 'blockingSource', 'blockedBySource', 'blocked', 'sameName', 'Outlaw', 'hasXCost', 'suspended', 'AdventureCard',
  'YourTeamCtrl', 'hasKeywordFlash', 'WhiteSource', 'BlueSource', 'BlackSource', 'RedSource', 'GreenSource'];

/* Compiler un filtre : un tableau d'alternatives `{tete, props}`. */
function forgeFiltre(txt) {
  const cle = String(txt || '');
  let f = FORGE_FILTRES.get(cle);
  if (f) return f;
  /* Un nom peut porter sa virgule (« Card.namedBaru, Fist of Krosa ») : elle ne sépare pas deux filtres. */
  f = cle.replace(/(named[^,+]*), ([^,.+]*)(?=$|[,+])/g, '$1; $2').split(',').map(s => s.trim()).filter(Boolean).map(alt => {
    const i = alt.indexOf('.');
    const tete = i < 0 ? alt : alt.slice(0, i);
    const props = i < 0 ? [] : alt.slice(i + 1).split('+').map(s => s.trim()).filter(Boolean);
    return {tete, props, joueur: FORGE_TETES_JOUEUR.has(tete)};
  });
  FORGE_FILTRES.set(cle, f);
  return f;
}

/* Les propriétés d'un filtre, pour la couverture : `filtre:YouCtrl`… Les
   propriétés à seuil (`powerGE3`) et à mot-clé (`withFlying`) se rangent
   sous leur famille. */
function famillesFiltre(txt) {
  const r = [];
  /* « EACH Aura & Equipment » : chaque morceau est un filtre (js/forge/regles/forgeChaque.js). */
  if (/^EACH /.test(txt || '')) return [].concat(...txt.slice(5).split(/\s*&\s*/).map(famillesFiltre));
  forgeFiltre(txt).forEach(a => {
    if (!teteConnue(a.tete)) r.push('filtre:' + a.tete);
    a.props.forEach(p => {
      r.push('filtre:' + familleProp(p));
      const m = /^!?(?:ControlledBy|OwnedBy) (\S+)/.exec(p);
      if (m) r.push('defini:' + m[1].split('.')[0]);
    });
  });
  return r;
}

/* Des mots en capitale qui ne sont pas des sous-types : lus comme tels,
   ils ne laisseraient rien passer ; ils restent inconnus. */
const FORGE_PAS_SOUSTYPES = new Set(['Enchanted', 'Equipped', 'Historic', 'Modified', 'Outlaw', 'Paired', 'Party', 'Commander',
  'Saddled', 'Suspected', 'Exploited', 'Defending', 'Attacking', 'Blocking', 'Blocked', 'Unblocked', 'Cloned', 'Kicked',
  'Foretold', 'Renowned', 'Monstrous', 'Transformed', 'Bargained', 'Harnessed', 'Solved', 'Unearthed', 'Hellbent',
  'Attached', 'Remembered', 'Imprinted', 'Chosen', 'Token', 'Creatures', 'Permanents', 'Cards']);

/* Les sous-types qui ne s'écrivent pas en un mot simple : un trait d'union (Assembly-Worker) ou une espace (Time Lord). */
const SOUSTYPES_COMPOSES = new Set(['Assembly-Worker', 'Time Lord']);

function sousTypeProbable(p) {
  if (SOUSTYPES_COMPOSES.has(p)) return true;
  return /^[A-Z][a-z]+(?:'s)?$/.test(p) && !FORGE_PAS_SOUSTYPES.has(p) && FORGE_TYPES_CARTE[p] == null && FORGE_COULEURS[p] == null &&
    FORGE_SUPERS[p] == null && !FORGE_PROPS.includes(p);
}

function familleProp(p) {
  if (p[0] === '!') return familleProp(p.slice(1));
  if (sousTypeProbable(p)) return 'Soustype';
  if (/^non/.test(p) && sousTypeProbable(p.slice(3))) return 'nonSoustype';
  const m = /^(power|toughness|cmc)(GE|LE|GT|LT|EQ|NE)/.exec(p);
  if (m) return m[1] + 'XX';
  const b = /^(basePower|baseToughness)(GE|LE|GT|LT|EQ|NE)/.exec(p);
  if (b) return b[1] + 'XX';
  if (/^totalPT_(GE|LE|GT|LT|EQ|NE)\d+$/.test(p)) return 'totalPT_XX';
  if (/^counters_/.test(p)) return 'counters';
  if (/^with(out)?/.test(p)) return p;
  if (/^named/.test(p)) return 'named';
  if (/^(ControlledBy|OwnedBy|AttachedTo) /.test(p)) return p.split(' ')[0];
  if (/^in(Real)?Zone(Battlefield|Graveyard|Hand|Exile|Library|Stack)$/.test(p)) return 'inZone';
  return p;
}

function teteConnue(t) {
  return t === 'Card' || t === 'TargetedCard' || t === 'Permanent' || t === 'Spell' || t === 'SpellAbility' || t === 'Any' || FORGE_TETES_JOUEUR.has(t) ||
    FORGE_TYPES_CARTE[t] != null || sousTypeProbable(t);
}

function compareForge(v, op, n) {
  switch (op) {
    case 'GE': return v >= n; case 'LE': return v <= n; case 'GT': return v > n;
    case 'LT': return v < n; case 'EQ': return v === n; case 'NE': return v !== n;
  }
  return false;
}

/* Un objet, une carte ou un instantané a-t-il ce type, ce sous-type, cette
   couleur ou ce supertype ? */
function aQualite(c, mot) {
  if (FORGE_TYPES_CARTE[mot]) return c.types.includes(FORGE_TYPES_CARTE[mot]);
  if (FORGE_COULEURS[mot]) return c.couleurs.includes(FORGE_COULEURS[mot]);
  if (FORGE_SUPERS[mot]) return (c.supers || []).includes(FORGE_SUPERS[mot]);
  if (mot === 'Permanent') return c.types.some(t => TYPES_PERMANENTS.includes(t));
  if (sousTypeProbable(mot)) return (c.sousTypes || []).includes(mot.toLowerCase()) || (!!c.changelin && !SOUSTYPES_NON_CREATURE.has(mot.toLowerCase()));
  return null;
}

function teteObjet(t, c, o) {
  if (t === 'Card' || t === 'SpellAbility') return true;
  if (t === 'Spell') return o.zone === 'pile';
  if (t === 'Any') return c.types.includes('creature') || c.types.includes('planeswalker') || c.types.includes('battle');
  return aQualite(c, t) === true;
}

/* Une propriété d'objet. `env` porte la face et le contexte de la
   résolution en cours, pour `IsRemembered`, `TargetedPlayerCtrl` et les
   seuils écrits en SVar (`cmcLEX`). */
function propObjet(P, o, c, p, src, ctrl, env) {
  if (p[0] === '!') return !propObjet(P, o, c, p.slice(1), src, ctrl, env);
  /* Un effet (la zone de commandement) n'a pas de propriétaire : son contrôleur le tient. */
  const tient = o.zone === 'champ' || o.zone === 'pile' || o.zone === 'effet' || o.lki ? o.ctrl : o.prop;
  switch (p) {
    case 'YouCtrl': return tient === ctrl || estCommune(P, o);
    case 'OppCtrl': case 'YouDontCtrl': return tient !== ctrl || estCommune(P, o);
    case 'YouOwn': return o.prop === ctrl || estCommune(P, o);
    case 'OppOwn': return o.prop !== ctrl || estCommune(P, o);
    case 'Other': case 'StrictlyOther': return !src || o.id !== src.id;
    /* Une source partie (dernier état connu) reste la même carte : elle se reconnaît à son identifiant de carte, où qu'elle soit allée. */
    case 'Self': case 'StrictlySelf': return !!src && (o.id === src.id || (P && suit(P, src.id) === o.id) || (!!src.lki && src.cid != null && o.cid === src.cid));
    case 'token': return !!o.jeton;
    case 'kicked': return !!o.kicked;
    case 'IsCommander': return !!o.cmd;
    case 'TopLibrary': { const B = P && o.zone === 'bibliotheque' ? P.joueurs[o.prop].bibliotheque : null; return !!B && B[B.length - 1] === o.id; }
    case 'enchanted': return attachesDe(P, o).some(a => !!a.def.aura);
    case 'equipped': return attachesDe(P, o).some(a => !a.def.aura);
    case 'Historic': return c.types.includes('artifact') || (c.supers || []).includes('legendary') || (c.sousTypes || []).includes('saga');
    case 'ChosenColor': { const k = P && src && choixDe(P, src).couleur; return !!k && c.couleurs.includes(k); }
    case 'ChosenType': { const k = P && src && choixDe(P, src).type; return !!k && ((c.sousTypes || []).includes(k) || (c.types || []).includes(k) || !!c.changelin); }
    /* Sans type choisi, tout passe : le choix précède toujours la lecture du filtre. */
    case 'IsNotChosenType': { const k = P && src && choixDe(P, src).type; return !k || !((c.sousTypes || []).includes(k) || !!c.changelin); }
    case 'IsRenowned': return !!o.renomme;
    case 'escaped': return !!o.escaped;
    case 'IsSaddled': return !!P && o.enfourche === P.tour;
    case 'NamedCard': { const k = P && src && choixDe(P, src).nom; return !!k && o.def.nom === k; }
    /* Un effet garde la carte choisie à sa naissance (js/forge/regles/forgeRemplacementsC.js). */
    case 'ChosenCard': case 'ChosenCardStrict': return !!(P && src && (src.choisies || choixDe(P, src).cartes || []).includes(o.id));
    case 'ChosenCtrl': return !!(P && src && choixDe(P, src).joueur === tient);
    case 'EnchantedPlayerCtrl': return !!src && src.attJoueur != null && tient === src.attJoueur;
    case 'EnchantedPlayerOwn': return !!src && src.attJoueur != null && o.prop === src.attJoueur;
    case 'Attached': return o.att != null || o.attJoueur != null;
    case 'nonToken': return !o.jeton;
    case 'Colorless': return !c.couleurs.length;
    case 'nonColorless': return c.couleurs.length > 0;
    case 'MultiColor': return c.couleurs.length > 1;
    case 'MonoColor': return c.couleurs.length === 1;
    case 'tapped': return !!o.engage;
    case 'untapped': return !o.engage;
    case 'attacking': return !!P && etatCombat(P, o, 'attaquant');
    case 'blocking': return !!P && etatCombat(P, o, 'bloquant');
    case 'unblocked': return !!P && !!P.combat && P.combat.attaquants.has(o.id) && !(P.combat.bloquesPar.get(o.id) || []).length;
    /* Un porteur parti n'est plus attaché à rien : c'est sa dernière information connue qui dit ce qu'il portait (Skullclamp). */
    case 'EnchantedBy': case 'EquippedBy': case 'AttachedBy': return !!src && (src.att === o.id || (!!o.lki && (o.attaches || []).includes(src.id)));
    case 'IsRemembered': return !!(env && env.ctx && (env.ctx.memo || []).some(x => x === o.id || (P && suit(P, x) === o.id)));
    case 'IsNotRemembered': return !(env && env.ctx && (env.ctx.memo || []).some(x => x === o.id));
    case 'TargetedPlayerCtrl': return !!(env && env.ctx && ciblesJoueurs(env).includes(tient));
    case 'ActivePlayerCtrl': return !!P && tient === P.actif;
    /* Ce que la source a exilé (`P.cartes[cid].exilees`), la source d'un
       effet, la mémoire d'un déclencheur retardé. */
    case 'ExiledWithSource': { const k = P && src && P.cartes[src.cid]; return !!k && (k.exilees || []).some(x => x === o.id || suit(P, x) === o.id); }
    case 'EffectSource': return !!src && (src.srcId === o.id || src.id === o.id);
    case 'IsTriggerRemembered': return propObjet(P, o, c, 'IsRemembered', src, ctrl, env);
    case 'DefenderCtrl': return !!P && !!P.combat && !!src && P.combat.attaquants.has(src.id) && defenseurDe(P, P.combat.attaquants.get(src.id)) === tient;
    case 'faceDown': return !!o.faceCachee;
    case 'faceUp': return !o.faceCachee;
    case 'YouDontOwn': return o.prop !== ctrl || estCommune(P, o);
    case 'RememberedPlayerCtrl': return !!(env && env.ctx && (env.ctx.memoJ || []).includes(tient));
    /* L'historique du tour (js/jeu/jeuHistorique.js). */
    case 'ThisTurnEntered': return !!P && o.entreTour === P.tour;
    case 'wasDealtDamageThisTurn': return !!P && o.blesseTour === P.tour;
    case 'DamagedBy': return !!P && !!src && o.blesseTour === P.tour && (o.blessePar || []).includes(src.id);
    case 'attackedThisTurn': return !!P && o.attaqueTour === P.tour;
    case 'wasCast': case 'wasCastByYou': case 'wasCastFromYourHand': case 'wasCastFromYourHandByYou': case 'wasCastFromYourGraveyard':
    case 'wasCastFromExile': case 'wasCastFromGraveyard': case 'wasCastFromHand': {
      const L = o.lance;
      if (!L) return false;
      if (/ByYou|Your/.test(p) && L.par !== ctrl) return false;
      const d = /Hand/.test(p) ? 'main' : /Graveyard/.test(p) ? 'cimetiere' : /Exile/.test(p) ? 'exil' : null;
      return !d || L.depuis === d;
    }
    case 'wasNotCast': return !o.lance;
    case 'HasCounters': return Object.values(o.marq || {}).some(n => n > 0);
    case 'modified': return Object.values(o.marq || {}).some(n => n > 0) || (!!P && P.champ.some(id => obj(P, id).att === o.id && (!obj(P, id).def.aura || obj(P, id).ctrl === tient)));
    case 'blockingSource': return !!P && !!P.combat && !!src && P.combat.bloqueurs.get(o.id) === src.id;
    case 'blockedBySource': return !!P && !!P.combat && !!src && P.combat.bloqueurs.get(src.id) === o.id;
    case 'blocked': return !!P && !!P.combat && P.combat.bloque.has(o.id);
    case 'sameName': return !!src && !!src.def && o.def.nom === src.def.nom;
    case 'Outlaw': return ['assassin', 'mercenary', 'pirate', 'rogue', 'warlock'].some(t => (c.sousTypes || []).includes(t)) || !!c.changelin;
    case 'hasXCost': return !!(o.def.cout && o.def.cout.x);
    case 'suspended': return o.zone === 'exil' && !!o.suspendu;
    case 'AdventureCard': return o.def.modeFaces === 'Adventure';
    case 'YourTeamCtrl': return tient === ctrl;
    case 'hasKeywordFlash': return (c.mots & MOT.FLASH) !== 0;
    case 'WhiteSource': case 'BlueSource': case 'BlackSource': case 'RedSource': case 'GreenSource':
      return c.couleurs.includes(FORGE_COULEURS[p.replace('Source', '')]);
    case 'EnchantedControllerCtrl': { const h = P && src && src.att != null ? obj(P, src.att) : null; return !!h && h.ctrl === tient; }
  }
  /* Monstrueux, incité, ombre (js/forge/lecture/forgeDesignations.js). */
  const pd = proprieteDesignee(P, o, p, c, src, ctrl, env);
  if (pd !== undefined) return pd;
  let m;
  if ((m = /^(ControlledBy|OwnedBy) (.+)$/.exec(p))) {
    if (!P || !env) return false;
    const qui = forgeDefinis(P, m[2], {...env, src: src || env.src}).map(x => joueurDe(x));
    return qui.includes(m[1] === 'OwnedBy' ? o.prop : tient);
  }
  if ((m = /^(power|toughness|cmc)(GE|LE|GT|LT|EQ|NE)(.+)$/.exec(p))) {
    const v = m[1] === 'cmc' ? mvDe(o) : m[1] === 'power' ? c.force : c.endurance;
    /* Au choix des cibles, X vient d'être annoncé sur le sort (`xAnnonce`, js/forge/cartes/forgeInstantsG.js) : « creature cards with mana value X or less » (Agadeem's Awakening). */
    const xAnnonce = src && src.xAnnonce != null ? src.xAnnonce : 0;
    const n = /^-?\d+$/.test(m[3]) ? +m[3] : env ? (m[3] === 'X' && !(env.ctx && env.ctx.x) && !(env.face && env.face.svars.X) ? xAnnonce : forgeNombre(P, m[3], env)) : m[3] === 'X' ? xAnnonce : 0;
    return compareForge(v, m[2], n);
  }
  if ((m = /^counters_(GE|LE|GT|LT|EQ|NE)(\d+)_(\w+)$/.exec(p))) return compareForge((o.marq || {})[genreMarqueur(m[3])] || 0, m[1], +m[2]);
  if ((m = /^with(out)?(.+)$/.exec(p))) {
    const bit = MOTS_ANGLAIS[m[2].replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()];
    if (bit == null) return false;
    return m[1] ? (c.mots & bit) === 0 : (c.mots & bit) !== 0;
  }
  /* Une virgule du nom s'écrit « ; » dans un filtre (« Bruna; the Fading Light »), et parfois une espace « _ » (`namedBlazing_Effigy`). */
  if ((m = /^named(.+)$/.exec(p))) return o.def.nom === m[1].replace(/;/g, ',').replace(/_/g, ' ');
  if ((m = /^in(?:Real)?Zone(\w+)$/.exec(p))) return ZONES_FORGE[m[1]] === (o.lki ? 'champ' : o.zone);
  if ((m = /^AttachedTo (.+)$/.exec(p))) { const h = P && o.att != null ? obj(P, o.att) : null; return !!h && forgeValideObjet(P, h, m[1], src, ctrl, env); }
  if ((m = /^non(.+)$/.exec(p))) {
    const q = aQualite(c, m[1]);
    if (q !== null) return !q;
    if (m[1] === 'Token') return !o.jeton;
    return false;
  }
  return aQualite(c, p) === true;
}

/* Les joueurs ciblés par la capacité en cours, ou par celle qu'elle suit. */
function ciblesJoueurs(env) {
  const cs = env.ctx.cibles || [];
  return [].concat(...cs).filter(x => x && typeof x === 'object' && x.j != null).map(x => x.j);
}

/* Un objet répond-il à un filtre Forge ? */
function forgeValideObjet(P, o, valid, src, ctrl, env, base) {
  if (!o) return false;
  base = !!P && surImprime(P) && (base || !!(env && env.base));
  const c = o.lki ? o : P && !base ? caracsJugees(P, o, false) : caracsJugees(P, o, true);
  return forgeFiltre(valid).some(a => !a.joueur && (a.tete === 'TargetedCard' ? ciblesObjets(P, env).some(id => id === o.id || (P && suit(P, id) === o.id)) : teteObjet(a.tete, c, o)) &&
    a.props.every(p => propObjet(P, o, c, p, a.tete === 'TargetedCard' ? o : src, ctrl, env)));
}

/* Les objets que la capacité en cours a ciblés (`TargetedCard.Self`, Maelstrom Pulse). */
function ciblesObjets(P, env) {
  return env && env.ctx ? [].concat(...(env.ctx.cibles || [])).filter(x => typeof x === 'number') : [];
}

/* Un joueur répond-il à un filtre Forge ? */
function forgeValideJoueur(P, j, valid, ctrl, env) {
  if (P.joueurs[j].elimine) return false;
  return forgeFiltre(valid).some(a => {
    if (!a.joueur && a.tete !== 'Any') return false;
    if (a.tete === 'Opponent' && j === ctrl) return false;
    if (a.tete === 'You' && j !== ctrl) return false;
    /* « Each other opponent » : ni vous, ni le joueur que le déclencheur vise. */
    if (a.tete === 'OppNonTriggeredTarget' && (j === ctrl || (env && env.ctx && env.ctx.evt && env.ctx.evt.joueur === j))) return false;
    return a.props.every(p => {
      switch (p) {
        case 'Opponent': return j !== ctrl;
        case 'You': return j === ctrl;
        case 'Other': return j !== ctrl;
        case 'Active': return j === P.actif;
        case 'NonActive': return j !== P.actif;
        case 'IsRemembered': return !!(env && env.ctx && (env.ctx.memoJ || []).includes(j));
        case 'Chosen': case 'ChosenPlayer': return !!(env && env.src && choixDe(P, env.src).joueur === j);
        case 'EnchantedBy': return !!(env && env.src && env.src.attJoueur === j);
        case 'EnchantedController': { const h = env && env.src && env.src.att != null ? obj(P, env.src.att) : null; return !!h && h.ctrl === j; }
      }
      /* Les propriétés de joueur de plus (js/forge/lecture/forgeFiltresD.js). */
      return typeof proprieteJoueurEtendue === 'function' && proprieteJoueurEtendue(P, j, p, ctrl, env);
    });
  });
}
