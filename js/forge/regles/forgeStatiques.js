/* =====================================================================
   js/forge/regles/forgeStatiques.js — Les capacités statiques de Forge

   `S:Mode$ Continuous | Affected$ Creature.YouCtrl | AddPower$ 1 |
   AddToughness$ 1` : une statique est rangée telle quelle dans la
   définition (`{s: 'forge', t, face}`), et lue par le calcul des
   caractéristiques (js/jeu/jeuCaracteristiques.js `car()`), par celui du coût
   d'un sort (js/jeu/jeuLancer.js `coutSort()`) et par le blocage
   (js/jeu/jeuCombat.js `peutBloquer()`).

   Les sujets se jugent sur les caractéristiques **imprimées** et les
   quantités sur une vue sans statiques : sans quoi « +1/+1 pour chaque
   créature » ferait dépendre le calcul de lui-même.
   ===================================================================== */

const FORGE_STATIQUES = {};

/* `Creature,Elemental` ou `Swamp & Forest` → types et sous-types du moteur. */
function typesForge(txt) {
  const r = {types: [], sousTypes: []};
  String(txt || '').split(/\s*[,&]\s*/).filter(Boolean).forEach(m => {
    if (m === 'AllCreatureTypes') return;
    if (FORGE_TYPES_CARTE[m]) r.types.push(FORGE_TYPES_CARTE[m]); else r.sousTypes.push(m.toLowerCase());
  });
  return r;
}

/* `Legendary`, `Snow` → les supertypes du moteur, que `typesForge` prend pour des sous-types. */
function supersForge(txt) {
  return String(txt || '').split(/\s*[,&]\s*/).map(m => FORGE_SUPERS[m]).filter(Boolean);
}

/* `Red`, `Black & Green`, `Colorless` → des couleurs du moteur. */
function couleursMots(txt) {
  return String(txt || '').split(/\s*[,&]\s*|\s+/).map(m => FORGE_COULEURS[m]).filter(Boolean);
}

/* Les valeurs qu'on sait tenir dans une statique. Le type ajouté, le
   contrôle et la perte des capacités passent par la couche des actions
   d'état (js/jeu/jeuCouches.js), que le combat et `estType()` voient. */
function statiqueTenable(t) {
  /* Jouer depuis une autre zone : la pioche d'impulsion, le cimetière, le
     dessus de la bibliothèque (js/jeu/jeuPermis.js). */
  if (t.MayPlay) {
    if (t.MayPlay !== 'True' || !/^(Exile|Graveyard|Library|Hand|Stack|Command)(,(Exile|Graveyard|Library|Hand|Stack|Command))*$/.test(t.AffectedZone || '')) return false;
    if ((t.MayPlayAltManaCost && !/^(0|PayLife<ConvertedManaCost>)$/.test(t.MayPlayAltManaCost)) || (t.MayPlayLimit && t.MayPlayLimit !== '1')) return false;
    /* Depuis la main, la permission ne sert que si elle rend le sort gratuit. */
    if (/Hand/.test(t.AffectedZone) && t.MayPlayWithoutManaCost !== 'True' && t.MayPlayAltManaCost !== '0') return false;
    if (t.RaiseCost && !coutForge(t.RaiseCost)) return false;
    /* Tenue par un effet (« mill a card, you may play it this turn ») : la zone de commandement, et les cartes retenues. */
    const parEffet = t.EffectZone === 'Command' && /^Card\.IsRemembered(\+nonLand)?$/.test(t.Affected || '');
    if (t.EffectZone && t.EffectZone !== 'Battlefield' && !parEffet && !(/^(Graveyard|Exile|All|Exile,Graveyard|Graveyard,Exile)$/.test(t.EffectZone) && t.Affected === 'Card.Self')) return false;
    return true;
  }
  /* Regarder le dessus de sa bibliothèque : une information, sans effet sur
     le jeu du moteur. */
  if (t.MayLookAt && !t.AddKeyword && !t.AddPower && !t.AddAbility) return true;
  /* Hors du champ : des mots-clés accordés (js/forge/regles/forgeStatiquesB.js). */
  if (t.AffectedZone && !zoneChamp(t) && !(t.Mode === 'CastWithFlash' && t.AffectedZone === ZONES_LANCEMENT)) return horsChampTenable(t);
  if (t.Mode === 'OptionalCost') return optionnelTenable(t);
  if (t.Mode === 'OptionalAttackCost') return exertTenable(t);
  if (t.Mode === 'RaiseCost' && t.Cost) return hausseTenable(t) || hausseVieTenable(t) || hausseManaVieTenable(t) || exileFacultatif(t);
  /* « The first activated ability of an artifact you activate each turn costs {2} less » (Tezzeret) : js/forge/cartes/forgePlaneswalkers.js. */
  if (t.Mode === 'ReduceCost' && reduitCapaciteTenable(t)) return true;
  if (t.ValidSpell && !(t.Mode === 'ReduceCost' && t.ValidSpell === 'Activated.Equip') && !capacitesLisibles(t)) return false;
  if (t.Mode === 'MustAttack' && t.MustAttack && !/^(Player\.Other|Player|Opponent|EffectSource)$/.test(t.MustAttack)) return false;
  if (t.RemoveType && !typesForge(t.RemoveType).types.length && !supersForge(t.RemoveType).length) return false;
  if (t.AddType && /ChosenType/.test(t.AddType) && t.AddType !== 'ChosenType') return false;
  if (t.AddHiddenKeyword && !t.AddHiddenKeyword.split('&').every(k => CACHES_TENUS[k.trim()])) return false;
  if (t.GainControl && !/^(You|Player\.isMonarch)$/.test(t.GainControl)) return false;
  if (t.Target && /CantAttack/.test(t.Mode) && !t.Target.split(',').every(x => /^(You|Opponent|Player|Planeswalker\.YouCtrl|Player\.CardOwner|Player\.attackedBySourceThisTurn|Planeswalker\.ControlledBy Player\.CardOwner|[A-Z][a-z]+\.YouCtrl|Card\.Self\+AttachedTo Creature)$/.test(x.trim()))) return false;
  if (t.UnlessDefender && !DEFENSEUR_PROPRIETE.test(t.UnlessDefender)) return false;
  if (t.Mode === 'CantAttackUnless' && !/^(\d+|[A-Z]|PayLife<\d+>|WP)$/.test(t.Cost || '')) return false;
  if (t.Mode === 'CastWithFlash' && t.ValidSA && !flashLisible(t.ValidSA)) return false;
  /* Hors du champ, seule la réduction que la carte porte pour elle-même. */
  if (t.Mode === 'AlternativeCost') return alternativeLisible(t);
  /* Les Incarnations : « as long as this card is in your graveyard… ». */
  const cimetiere = t.EffectZone === 'Graveyard' && t.Mode === 'Continuous' && t.Affected && t.Affected !== 'Card.Self';
  /* Une caractéristique qui se définit dans toutes les zones : seul le champ compte ici. */
  if (t.EffectZone === 'All' && t.CharacteristicDefining === 'True' && t.Mode === 'Continuous') return true;
  if (t.EffectZone && t.EffectZone !== 'Battlefield' && !(t.EffectZone === 'Battlefield,Command' && /^(ReduceCost|RaiseCost)$/.test(t.Mode)) && !cimetiere && !(t.Mode === 'ManaRestriction' && t.EffectZone === 'All') && !(/^(ReduceCost|RaiseCost|CastWithFlash|CantBeCast)$/.test(t.Mode) && /^(All|Hand)$/.test(t.EffectZone) && t.ValidCard === 'Card.Self')) return false;
  if ((t.SetColor || t.AddColor) && !couleursMots(t.SetColor || t.AddColor).length && !/^(Colorless|All|ChosenColor)$/.test(t.SetColor || t.AddColor)) return false;
  return true;
}

/* Les mots-clés cachés que le moteur tient : des interdictions. */
const CACHES_TENUS = {"CARDNAME can't block.": {blocage: true}, "CARDNAME can't attack.": {attaque: true},
  "CARDNAME can't attack or block.": {attaque: true, blocage: true}, 'All creatures able to block CARDNAME do so.': {leurre: true},
  'CARDNAME must be blocked if able.': {doitEtreBloque: true}, 'CARDNAME can only attack alone.': {seule: true},
  /* Accordés par une Aura (Sightless Brawler, Stunning Strike) : js/forge/regles/forgeSeuls.js, js/forge/regles/forgeRemplacements.js. */
  "CARDNAME can't attack alone.": {pasSeule: true}, "This card doesn't untap during your next untap step.": {sansDegager: true}};

function forgeStatique(mode, params, f) {
  FORGE_STATIQUES[mode] = f;
  forgeSait('stat', mode);
  forgeSait('param', ...params.map(p => mode + '.' + p));
}

/* Le contexte d'une statique : sa source en est le seul repère. `base` ne vaut que pendant le calcul des
   caractéristiques (js/jeu/jeuCaracteristiques.js `jugeSurImprime()`). */
function envStatique(src, s) {
  return {face: s.face, ctx: {cibles: [], memo: src.memo || [], memoJ: src.memoJ || [], x: 0}, src, ctrl: src.ctrl, op: {}, base: true};
}

/* Le contexte d'une statique qui fixe un coût : le coût se calcule hors
   des couches, si bien que rien n'oblige à juger sur les caractéristiques
   imprimées. Temur Battlecrier compte la créature qu'un marqueur +1/+1 a
   menée à la force 4 ; sur la seule force imprimée, il l'oublierait. */
function envCout(src, s) {
  return {...envStatique(src, s), base: false};
}

/* La statique vise-t-elle cet objet, et ses conditions tiennent-elles ? */
function viseForge(P, src, s, o, cle) {
  const env = envStatique(src, s);
  if (!cle && s.t.AffectedDefined) {
    if (!forgeDefinis(P, s.t.AffectedDefined, env).some(x => x.id === o.id)) return null;
    /* `AffectedDefined$ Self | Affected$ Card.IsMonstrous` : les deux. */
    if (s.t.Affected && !forgeValideObjet(P, o, s.t.Affected, src, src.ctrl, env, true)) return null;
    return conditionForge(P, s.t, env) ? env : null;
  }
  const v = s.t[cle || 'Affected'];
  if (v && !forgeValideObjet(P, o, v, src, src.ctrl, env, true)) return null;
  if (!v && cle !== 'aucun') return null;
  return conditionForge(P, s.t, env) ? env : null;
}

forgeSait('param', 'Continuous.CantHaveKeyword', 'Continuous.EffectZone', 'Continuous.MayPlay', 'Continuous.AffectedZone', 'Continuous.MayPlayWithoutManaCost',
  'Continuous.MayPlayLimit', 'Continuous.MayLookAt');
forgeStatique('Continuous', ['AddType', 'SetColor', 'AddColor', 'Affected', 'AffectedDefined', 'AddPower', 'AddToughness', 'AddKeyword', 'SetPower', 'SetToughness',
  'CharacteristicDefining'], (P, src, s, o, r) => {
  const t = s.t;
  if (t.MayPlay || t.MayLookAt || !zoneChamp(t)) return;
  const cda = t.CharacteristicDefining === 'True' && !t.Affected && !t.AffectedDefined;
  const env = cda ? (src.id === o.id ? envStatique(src, s) : null) : viseForge(P, src, s, o);
  if (cda && env && !conditionForge(P, t, env)) return;
  if (!env) return;
  /* `AffectedX` se compte sur l'objet visé (« P/T equal to its mana
     value »), le reste sur la source. */
  const n = v => forgeNombre(P, v, /^Affected/.test(v) ? {...env, src: o} : env);
  if (t.AddPower) r.f += n(t.AddPower);
  if (t.AddToughness) r.e += n(t.AddToughness);
  if (t.AddKeyword) r.mots |= motsForge(t.AddKeyword);
  if (t.RemoveKeyword) r.retire = (r.retire || 0) | motsForge(t.RemoveKeyword);
  /* « Can't have or gain » : à tout prendre, ce que les autres statiques accordent s'ajoute avant le retrait. */
  if (t.CantHaveKeyword) r.retire = (r.retire || 0) | motsForge(t.CantHaveKeyword);
  if (t.SetPower) r.setF = n(t.SetPower);
  if (t.SetToughness) r.setE = n(t.SetToughness);
  if (t.AddHiddenKeyword) t.AddHiddenKeyword.split('&').forEach(k => {
    const c = CACHES_TENUS[k.trim()] || {};
    if (c.attaque) r.attaque = true; if (c.blocage) r.blocage = true; if (c.leurre) r.leurre = true; if (c.doitEtreBloque) r.doitEtreBloque = true; if (c.seule) r.attaqueSeule = true;
    if (c.pasSeule) r.attaquePasSeule = true; if (c.sansDegager) r.sansDegager = true;
  });
  if (t.AddType === 'ChosenType') { const k = choixDe(P, src).type; if (k) r.sousTypes.push(k); }
  else if (t.AddType === 'ChosenType2') { const k = choixDe(P, src).type2; if (k) r.sousTypes.push(k); }
  else if (t.AddType) { const ty = typesForge(t.AddType); r.types.push(...ty.types); r.sousTypes.push(...ty.sousTypes); }
  if (t.SetColor) r.couleurs = couleursStatique(P, src, t.SetColor);
  if (t.AddColor) r.couleurs = [...new Set([...(r.couleurs || o.def.couleurs), ...couleursStatique(P, src, t.AddColor)])];
});

/* Une interdiction qui dépend du défenseur se juge à la déclaration
   (js/forge/regles/forgeInterdits.js `attaquePermise()`). */
forgeStatique('CantAttack', ['ValidCard'], (P, src, s, o, r) => { if (!s.t.Target && !s.t.UnlessDefender && !s.t.DefenderNotNearestToYouInChosenDirection && viseForge(P, src, s, o, 'ValidCard')) r.attaque = true; });
forgeStatique('CantBlock', ['ValidCard'], (P, src, s, o, r) => { if (viseForge(P, src, s, o, 'ValidCard')) r.blocage = true; });
/* « Can't attack or block », écrit en un seul mode. */
forgeSait('stat', 'CantAttack,CantBlock');
forgeSait('param', 'CantAttack,CantBlock.ValidCard');
forgeStatique('CantBlockBy', ['ValidAttacker', 'ValidBlocker', 'ValidDefender'], (P, src, s, o, r) => {
  if (!viseForge(P, src, s, o, 'ValidAttacker')) return;
  /* Nightkin Ambusher : le défenseur est un joueur (« as long as defending player has a rad counter »). */
  if (s.t.ValidDefender) (r.pasPar = r.pasPar || []).push({v: s.t.ValidDefender, src, joueur: true});
  else if (!s.t.ValidBlocker) r.mots |= MOT.IMBLOCABLE;
  else (r.pasPar = r.pasPar || []).push({v: s.t.ValidBlocker, src});
});
forgeStatique('ReduceCost', ['ValidCard', 'Type', 'Activator', 'Amount', 'EffectZone'], () => {});
forgeStatique('RaiseCost', ['ValidCard', 'Type', 'Activator', 'Amount'], () => {});

/* Les interdictions, que `car()` pose une fois la force connue. */
const MODES_INTERDITS = new Set(['CantAttack', 'CantBlock', 'CantBlockBy']);

/* Parcourir les statiques de Forge pour un objet : les interdictions, ou tout le reste. */
function parcourtStatiques(P, o, r, interdits) {
  for (const {src, s} of statiquesEnJeu(P)) {
    if (s.s !== 'forge') continue;
    String(s.t.Mode).split(',').forEach(m => {
      const mode = m.trim(), f = FORGE_STATIQUES[mode];
      /* « Creatures with power 2 or less can't block » s'écrit en mot-clé caché : lue aux deux passages. */
      if (f && (MODES_INTERDITS.has(mode) === interdits || (interdits && s.t.AddHiddenKeyword))) f(P, src, s, o, r);
    });
  }
  return r;
}

const releveVide = () => ({f: 0, e: 0, mots: 0, setF: null, setE: null, attaque: false, blocage: false, pasPar: null, types: [], sousTypes: [], couleurs: null});

/* Ce que les statiques interdisent à un objet : attaquer, bloquer, être bloqué. */
function interditsForgeSur(P, o) { return parcourtStatiques(P, o, releveVide(), true); }

/* Ce que les statiques de Forge font à un objet : bonus, mots-clés,
   force fixée. Appelé par `car()` une fois par version de l'état. */
function statiquesForgeSur(P, o) {
  const r = releveVide();
  if (P._forgeProfondeur > 2) return r;
  P._forgeProfondeur = (P._forgeProfondeur || 0) + 1;
  try {
    jugeSurImprime(P, () => parcourtStatiques(P, o, r, false));
  } finally { P._forgeProfondeur--; }
  return r;
}

/* D'où l'on lance ce sort : la zone où il est, ou celle d'où il est venu sur la pile (« spells you cast from exile cost {1} less »). */
const zoneDeLancement = o => o.zone === 'pile' ? (o.lance || {}).depuis || null : o.zone;

/* Les réductions et les hausses de coût de Forge pour un sort que `j`
   lance : `[plus, moins]`. */
function coutsForge(P, j, o) {
  let plus = 0, moins = 0;
  /* « This spell costs {1} less for each… » : la statique de la carte
     elle-même, où qu'elle soit. */
  /* Celles qu'elle a reçues pour toujours (Lumbering Lightshield) la suivent dans sa main. */
  const recues = o.zone === 'champ' ? [] : (o.anime || []).flatMap(a => a.statiques || []);
  const siennes = o.def.statiques.concat(recues).filter(s => s.s === 'forge' && s.t.EffectZone && s.t.EffectZone !== 'Battlefield').map(s => ({src: o, s}));
  for (const {src, s} of [...statiquesEnJeu(P).filter(x => x.src.id !== o.id || !x.s.t || !x.s.t.EffectZone), ...siennes]) {
    if (s.s !== 'forge' || (s.t.Mode !== 'ReduceCost' && s.t.Mode !== 'RaiseCost')) continue;
    const t = s.t;
    /* Une réduction de mana de couleur se juge à part (js/forge/cartes/forgeInstantsC.js `coutSort()`). */
    /* `Relative$ True` (Damping Sphere) : un coût qui dépend des sorts déjà lancés par celui qui lance (js/forge/cartes/forgeArtefactsJ.js). */
    if ((t.Type && t.Type !== 'Spell') || t.ValidTarget || t.Cost || t.Color || t.Relative === 'True' || (t.ValidSpell && !/^Spell/.test(t.ValidSpell))) continue;
    if (t.Activator === 'You' && j !== src.ctrl) continue;
    if (t.Activator === 'Opponent' && j === src.ctrl) continue;
    if (t.ValidCard && !forgeValideDef(o.def, t.ValidCard, src.ctrl, j, o.id, P, src, zoneDeLancement(o), envCout(src, s))) continue;
    /* « The first creature spell you cast each turn » : aucun sort pareil lancé avant. */
    if (t.OnlyFirstSpell === 'True' && P.joueurs[j].sortsTour.some(d => !t.ValidCard || forgeValideDef(d, t.ValidCard, src.ctrl, j, null, P, src, null, envCout(src, s)))) continue;
    const env = envCout(src, s);
    if (!conditionForge(P, t, env)) continue;
    const n = forgeNombre(P, t.Amount || 1, env);
    if (t.Mode === 'ReduceCost') moins += n; else plus += n;
  }
  return [plus, moins];
}

/* « This spell costs {2} less to cast if it targets a creature you
   control » : la réduction se juge une fois les cibles prises
   (js/jeu/jeuActions.js `lanceSort()`). */
function reductionParCibles(P, j, o, effets) {
  const cibles = [].concat(...effets.map(ef => [].concat(...ef.cibles))).map(c => typeof c === 'number' ? obj(P, c) : c).filter(Boolean);
  if (!cibles.length) return 0;
  const siennes = o.def.statiques.filter(s => s.s === 'forge').map(s => ({src: o, s}));
  let n = 0;
  for (const {src, s} of [...statiquesEnJeu(P).filter(x => x.src.id !== o.id), ...siennes]) {
    const t = s.t;
    if (s.s !== 'forge' || (t.Mode !== 'ReduceCost' && t.Mode !== 'RaiseCost') || !t.ValidTarget || t.UnlessValidTarget || t.Cost || (t.Type && t.Type !== 'Spell')) continue;
    if ((t.Activator === 'You' && j !== src.ctrl) || (t.Activator === 'Opponent' && j === src.ctrl)) continue;
    if (t.ValidCard && !forgeValideDef(o.def, t.ValidCard, src.ctrl, j, o.id, P, src, zoneDeLancement(o), envCout(src, s))) continue;
    const env = envCout(src, s);
    if (!cibles.some(c => c.j != null ? forgeValideJoueur(P, c.j, t.ValidTarget, src.ctrl, env) : forgeValideObjet(P, c, t.ValidTarget, src, src.ctrl, env, true))) continue;
    if (conditionForge(P, t, env)) n += (t.Mode === 'ReduceCost' ? 1 : -1) * forgeNombre(P, t.Amount || 1, env);
  }
  return n;
}

/* La plus grande réduction selon la cible qu'un sort peut espérer : une
   cible qui la donne est en jeu. */
function reductionPossible(P, j, o) {
  let n = 0;
  for (const s of o.def.statiques) {
    const t = s.t;
    if (s.s !== 'forge' || !t || t.Mode !== 'ReduceCost' || !t.ValidTarget || (t.Type && t.Type !== 'Spell')) continue;
    const env = envCout(o, s);
    const existe = P.champ.some(id => forgeValideObjet(P, obj(P, id), t.ValidTarget, o, j, env, true)) ||
      P.joueurs.some(J => !J.elimine && forgeValideJoueur(P, J.i, t.ValidTarget, j, env));
    if (existe) n += forgeNombre(P, t.Amount || 1, env);
  }
  return n;
}
