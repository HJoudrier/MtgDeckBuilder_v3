/* =====================================================================
   js/forge/regles/forgeInterdits.js — Ce que les statiques de Forge interdisent,
   imposent ou permettent aux joueurs

   « Players can't cast more than one spell each turn », « you may cast
   creature spells as though they had flash », « activated abilities of
   artifacts can't be activated », « ~ attacks each combat if able »,
   « creatures can't attack you unless their controller pays {2} »… Ces
   statiques ne changent pas ce qu'est un objet, comme celles que lit
   `car()` : elles changent ce qu'un joueur a le droit de faire. Chaque règle
   du moteur qu'elles touchent les interroge ici, par une fonction à elle.

   Une statique de ces modes ne fait rien dans `car()` : elle s'inscrit avec
   une fonction vide, pour que la couverture la sache comprise.
   ===================================================================== */

/* Les statiques de Forge en jeu d'un mode, relevées une fois par version. */
function statiquesMode(P, mode) {
  if (P._modesV !== P.ver) { P._modes = new Map(); P._modesV = P.ver; }
  let r = P._modes.get(mode);
  if (!r) {
    r = statiquesEnJeu(P).filter(x => x.s.s === 'forge' && String(x.s.t.Mode).split(',').some(m => m.trim() === mode));
    P._modes.set(mode, r);
  }
  return r;
}

/* Parcourir les statiques d'un mode dont la condition tient : rend la
   première pour laquelle `f` est vraie. `o`, s'il est donné, ajoute celles
   que la carte porte pour elle-même hors du champ (`EffectZone$ All`). */
function statiqueQui(P, mode, f, o) {
  const siennes = o && o.zone !== 'champ' ? o.def.statiques.filter(s => s.s === 'forge' && s.t.Mode === mode && s.t.EffectZone && s.t.EffectZone !== 'Battlefield')
    .map(s => ({src: o, s})) : [];
  for (const x of siennes.length ? [...statiquesMode(P, mode), ...siennes] : statiquesMode(P, mode)) {
    const env = envStatique(x.src, x.s);
    if (f(x.s.t, x.src, env) && conditionForge(P, x.s.t, env)) return x;
  }
  return null;
}

function joueurStatique(P, j, v, src, env) { return !v || forgeValideJoueur(P, j, v, src.ctrl, env); }
function objetOuRien(P, o, v, src, env) { return !v || (!!o && forgeValideObjet(P, o, v, src, src.ctrl, env, true)); }
function zoneOuRien(v, zone) { return !v || v.split(',').some(z => ZONES_FORGE[z.trim()] === zone); }

[['MustAttack', ['ValidCreature']], ['MustBlock', ['ValidCreature']], ['CantBeCast', ['ValidCard', 'Caster', 'Origin', 'NumLimitEachTurn', 'OnlySorcerySpeed', 'Phases', 'cmcGT']],
  ['CastWithFlash', ['ValidCard', 'ValidSA', 'Caster', 'AffectedZone']], ['CantBeActivated', ['ValidCard', 'ValidSA', 'Activator', 'AffectedZone']],
  ['CanAttackDefender', ['ValidCard']], ['MinMaxBlocker', ['ValidCard', 'Min', 'Max']], ['CombatDamageToughness', ['ValidCard']],
  ['CantGainLife', ['ValidPlayer']], ['CantPreventDamage', ['ValidSource', 'IsCombat']],
  ['CantTarget', ['ValidTarget', 'ValidSource', 'ValidSA', 'Activator', 'AffectedZone']],
  ['Panharmonicon', ['ValidCard', 'ValidMode', 'ValidCause', 'Destination', 'Origin']], ['CantAttackUnless', ['ValidCard', 'Target', 'Cost']],
  ['AssignNoCombatDamage', ['ValidCard']], ['AssignCombatDamageAsUnblocked', ['ValidCard', 'Optional']], ['CantRegenerate', ['ValidCard']],
  ['CantPlayLand', ['Player', 'ValidCard', 'Origin']], ['UntapOtherPlayer', ['ValidCard', 'ValidPlayer']],
  /* Le coût alternatif d'une carte se lit dans js/jeu/jeuVariantesB.js. */
  ['AlternativeCost', ['ValidSA', 'ValidCard', 'ValidPlayer', 'Cost', 'EffectZone']]]
  .forEach(([mode, params]) => forgeStatique(mode, params, () => {}));
forgeSait('stat', 'CantAttack,CantBlock,CantBeActivated');
forgeSait('param', 'CantAttack,CantBlock,CantBeActivated.ValidCard', 'CantBlock,CantAttack.ValidCard');

/* —— Lancer et activer ——————————————————————————————————————————— */

/* Un sort que `j` ne peut pas lancer depuis `depuis` (Rule of Law, « your
   opponents can't cast spells during your turn »). */
function sortInterdit(P, j, o, depuis, d) {
  return !!statiqueQui(P, 'CantBeCast', (t, src, env) => {
    if (!joueurStatique(P, j, t.Caster, src, env) || !zoneOuRien(t.Origin, depuis)) return false;
    if (t.ValidCard && !forgeValideDef(d, t.ValidCard, src.ctrl, j, o.id, P, src, depuis, env)) return false;
    if (t.OnlySorcerySpeed === 'True' && enPhasePrincipale(P, j)) return false;
    /* Marisi : pas de sort pendant le combat. Lavinia : pas de sort plus cher que le nombre de terrains du lanceur. */
    if (t.Phases && !dansPhases(P, t.Phases)) return false;
    if (t.cmcGT && mvDe(o) <= (t.cmcGT === 'Land' ? champDe(P, j).filter(l => estType(l, 'land')).length : forgeNombre(P, t.cmcGT, env))) return false;
    if (t.NumLimitEachTurn) {
      const deja = P.joueurs[j].sortsTour.filter(x => !t.ValidCard || forgeValideDef(x, t.ValidCard, src.ctrl, j, null, P, src, null, env)).length;
      if (deja < forgeNombre(P, t.NumLimitEachTurn, env)) return false;
    }
    return true;
  }, o);
}

/* « You may cast creature spells as though they had flash ». */
function flashAccorde(P, j, o, d) {
  return !!statiqueQui(P, 'CastWithFlash', (t, src, env) => joueurStatique(P, j, t.Caster, src, env) &&
    (!t.ValidCard || forgeValideDef(d, t.ValidCard, src === o ? j : src.ctrl, j, o.id, P, src, null, env)), o);
}

/* Quelqu'un peut-il recevoir le flash d'une statique, d'un permanent ou
   d'une carte de sa main ? Le raccourci de la passe rapide
   (js/jeu/jeuLancer.js `actionsPossibles()`) le demande. */
function flashPossible(P, j) {
  return statiquesMode(P, 'CastWithFlash').some(x => joueurStatique(P, j, x.s.t.Caster, x.src, envStatique(x.src, x.s))) ||
    P.joueurs[j].main.some(id => obj(P, id).def.statiques.some(s => s.s === 'forge' && s.t.Mode === 'CastWithFlash'));
}

/* La capacité `k` de `o` répond-elle au filtre `ValidSA` d'une statique ?
   `Activated`, `Activated.!ManaAbility`, `Activated.!Loyalty`. */
function capaciteVisee(v, k) {
  if (!v) return true;
  return v.split(',').some(alt => {
    const [tete, ...props] = alt.trim().split(/[.+]/);
    if (tete !== 'Activated' && tete !== 'Ability') return false;
    return props.every(p => ({'!ManaAbility': k.genre !== 'mana', ManaAbility: k.genre === 'mana', '!Loyalty': k.genre !== 'loyaute',
      Loyalty: k.genre === 'loyaute'})[p] === true);
  });
}

/* Null Rod, Pithing Needle, Arrest : la capacité ne s'active pas. */
function activationInterdite(P, j, o, k) {
  if ((o.detenu && detenu(P, o)) || palierInterdit(o, k)) return true;
  return statiquesMode(P, 'CantBeActivated').length > 0 && !!statiqueQui(P, 'CantBeActivated', (t, src, env) =>
    objetOuRien(P, o, t.ValidCard, src, env) && joueurStatique(P, j, t.Activator, src, env) && capaciteVisee(t.ValidSA, k) &&
    zoneOuRien(t.AffectedZone, o.zone));
}

/* —— Le combat ————————————————————————————————————————————————— */

function doitAttaquer(P, o) { return goadActif(P, o) || goadStatique(P, o) || attaqueForcee(P, o) || !!statiqueQui(P, 'MustAttack', (t, src, env) => objetOuRien(P, o, t.ValidCreature, src, env)); }
function doitBloquer(P, o) { return !!statiqueQui(P, 'MustBlock', (t, src, env) => objetOuRien(P, o, t.ValidCreature, src, env)); }
function defenseurAttaque(P, o) { return !!statiqueQui(P, 'CanAttackDefender', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)); }
function degatsParEndurance(P, o) { return !!statiqueQui(P, 'CombatDamageToughness', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)); }

/* Le nombre de bloqueurs permis contre un attaquant : `{min, max}`. */
function bornesBlocage(P, a) {
  let min = 1, max = Infinity;
  for (const x of statiquesMode(P, 'MinMaxBlocker')) {
    const t = x.s.t, env = envStatique(x.src, x.s);
    if (!objetOuRien(P, a, t.ValidCard, x.src, env) || !conditionForge(P, t, env)) continue;
    if (t.Min) min = Math.max(min, +t.Min);
    if (t.Max) max = Math.min(max, +t.Max);
  }
  return {min, max};
}

/* Le défenseur visé par une attaque répond-il à `Target$` (« can't attack
   you or planeswalkers you control ») ? */
function defenseurVise(P, def, v, src, env) {
  if (!v) return true;
  return v.split(',').some(x => {
    x = x.trim();
    /* Le propriétaire de la source (« can't attack its owner ») ; ce qu'elle a déjà attaqué ce tour (Bloodthirster). */
    if (def.j != null && x === 'Player.CardOwner') return def.j === src.prop;
    if (def.j != null && x === 'Player.attackedBySourceThisTurn') return !!src.cibleTour && src.cibleTour.tour === P.tour && src.cibleTour.l.includes(def.j);
    if (def.j == null && x === 'Planeswalker.ControlledBy Player.CardOwner') { const w = obj(P, def.pw); return !!w && w.ctrl === src.prop; }
    if (def.j != null) return x === 'You' ? def.j === src.ctrl : x === 'Opponent' ? def.j !== src.ctrl : x === 'Player';
    const pw = obj(P, def.pw);
    return !!pw && x !== 'You' && x !== 'Player' && forgeValideObjet(P, pw, x, src, src.ctrl, env, true);
  });
}

/* « … unless defending player controls an Island » : une propriété du
   joueur qui défend, jugée pour l'attaquant. */
const DEFENSEUR_PROPRIETE = /^(!)?(?:controls(\w+)(\..+)?|hasFewerCreaturesInPlayThanYou)$/;
function proprieteDefenseur(P, d, prop, o) {
  const m = DEFENSEUR_PROPRIETE.exec(prop);
  if (!m) return false;
  let r;
  if (m[2]) r = champDe(P, d).some(x => forgeValideObjet(P, x, m[2] + (m[3] || ''), o, o.ctrl, null, true));
  else r = champDe(P, d).filter(estCreature).length < champDe(P, o.ctrl).filter(estCreature).length;
  return m[1] ? !r : r;
}

/* `o` peut-il attaquer ce défenseur (`{j}` ou `{pw}`) ? */
function attaquePermise(P, o, def) {
  const d = defenseurDe(P, def);
  return !statiqueQui(P, 'CantAttack', (t, src, env) => (!!t.Target || !!t.UnlessDefender) && objetOuRien(P, o, t.ValidCard, src, env) &&
    defenseurVise(P, def, t.Target, src, env) && !(t.UnlessDefender && d != null && proprieteDefenseur(P, d, t.UnlessDefender, o)));
}

/* La taxe d'attaque (Ghostly Prison, Propaganda) : le mana générique que
   coûte `o` attaquant ce défenseur. */
function taxeAttaque(P, o, def) {
  let n = 0;
  for (const x of statiquesMode(P, 'CantAttackUnless')) {
    const t = x.s.t, env = envStatique(x.src, x.s);
    /* Sacrifier, renvoyer : un coût en permanents, payé à part (js/forge/cartes/forgeUniquesP.js). */
    if (/^PayLife/.test(t.Cost || '') || t.Cost === 'WP' || TAXE_ATTAQUE_PERMANENTS.test(t.Cost || '')) continue;
    if (!objetOuRien(P, o, t.ValidCard, x.src, env) || !defenseurVise(P, def, t.Target, x.src, env) || !conditionForge(P, t, env)) continue;
    /* « {X}, where X is the number of counters on that creature » (Nils) : le nombre se compte sur l'attaquant. */
    n += forgeNombre(P, t.Cost, t.RememberingAttacker === 'True' ? {...env, ctx: {...env.ctx, memo: [o.id]}} : env);
  }
  return n;
}

/* —— Vie, dégâts, cibles ————————————————————————————————————————— */

function vieBloquee(P, j) { return !!statiqueQui(P, 'CantGainLife', (t, src, env) => joueurStatique(P, j, t.ValidPlayer, src, env)); }

function preventionInterdite(P, s, combat) {
  return !!statiqueQui(P, 'CantPreventDamage', (t, src, env) => (t.IsCombat !== 'True' || combat) && objetOuRien(P, s, t.ValidSource, src, env));
}

/* « ~ can't be the target of spells your opponents control » : une
   statique qui interdit à cette source de cibler cet objet. Sans zone dite,
   elle parle du champ ; « cards in graveyards can't be the targets » (Ground
   Seal) nomme la sienne. */
function cibleInterdite(P, o, s, ctrl) {
  if (!statiquesMode(P, 'CantTarget').length || !s || s.j != null) return false;
  return !!statiqueQui(P, 'CantTarget', (t, src, env) => zonesCibleInterdite(t).includes(o.zone) && objetOuRien(P, o, t.ValidTarget, src, env) &&
    objetOuRien(P, s, t.ValidSource, src, env) && joueurStatique(P, ctrl, t.Activator, src, env) && saInterdit(t.ValidSA, s));
}

/* `ValidSA$ Spell,Activated` : chaque forme compte. Un sort se reconnaît sur
   la pile, ou dans la main pendant qu'on le lance et qu'on juge ses cibles. */
function saInterdit(v, s) {
  if (!v) return true;
  const sort = s.zone === 'pile' || (s.zone === 'main' && !!s.def && !!(s.def.sort || s.def.aura));
  return String(v).split(',').some(f => /^Spell/.test(f.trim()) ? sort : !sort);
}

/* —— Déclencher deux fois ————————————————————————————————————————— */

/* Le mode de Forge d'une écoute, pour `ValidMode$`. */
const MODES_ECOUTE = {entre: 'ChangesZone', meurt: 'ChangesZone', quitte: 'ChangesZone', attaque: 'Attacks', lance: 'SpellCast',
  degatsJoueur: 'DamageDone', gagneVie: 'LifeGained', pioche: 'Drawn', etape: 'Phase', sacrifie: 'Sacrificed'};

/* Le mouvement que décrit un évènement, pour `Origin$`, `Destination$` et
   `ValidCause$`. */
function mouvementEvt(P, e) {
  if (e.t === 'zone') return {de: e.de, vers: e.vers, o: objetZone(P, e)};
  if (e.t === 'entre') return {de: null, vers: 'champ', o: obj(P, e.id)};
  if (e.t === 'meurt') return {de: 'champ', vers: 'cimetiere', o: e.lki};
  if (e.t === 'attaque') return {o: obj(P, e.id)};
  return {};
}

/* Panharmonicon : combien de fois de plus la capacité `cap` de `s` se
   déclenche pour l'évènement `e`. */
function declenchementsEnPlus(P, s, cap, e) {
  const L = statiquesMode(P, 'Panharmonicon');
  if (!L.length || s.lki || s.zone !== 'champ') return 0;
  const modes = new Set(cap.ecoutes.map(ec => ec.evt === 'forge' ? ec.t.Mode : MODES_ECOUTE[ec.evt]));
  let n = 0;
  for (const {src, s: st} of L) {
    const t = st.t, env = envStatique(src, st), mv = mouvementEvt(P, e);
    if (!objetOuRien(P, s, t.ValidCard, src, env)) continue;
    if (t.ValidMode && !t.ValidMode.split(',').some(m => modes.has(m.trim()) || (m.trim() === 'ChangesZoneAll' && modes.has('ChangesZone')))) continue;
    if ((t.Destination && !zoneOuRien(t.Destination, mv.vers)) || (t.Origin && !zoneOuRien(t.Origin, mv.de))) continue;
    if (t.ValidCause && !objetOuRien(P, mv.o, t.ValidCause, src, env)) continue;
    /* « If you casting … » / « if you gaining life » : le joueur de l'évènement. */
    const qui = e.joueur != null ? e.joueur : e.ctrl;
    if ((t.ValidActivator && !(qui != null && forgeValideJoueur(P, qui, t.ValidActivator, src.ctrl, env))) ||
        (t.ValidPlayer && !(qui != null && forgeValideJoueur(P, qui, t.ValidPlayer, src.ctrl, env)))) continue;
    if (conditionForge(P, t, env)) n++;
  }
  return n;
}

/* —— Les joueurs : main maximale, terrains du tour ————————————————— */

/* Les statiques `Continuous` qui visent ce joueur (`Affected$ You`). */
function statiquesJoueur(P, j, cle) {
  return statiquesMode(P, 'Continuous').filter(x => x.s.t[cle] != null && (() => {
    const env = envStatique(x.src, x.s);
    return forgeValideJoueur(P, j, x.s.t.Affected || 'You', x.src.ctrl, env) && conditionForge(P, x.s.t, env);
  })());
}

/* La taille maximale de la main au nettoyage (Reliquary Tower). */
function tailleMainMax(P, j) {
  let max = 7, plus = 0;
  for (const x of statiquesJoueur(P, j, 'SetMaxHandSize')) {
    if (x.s.t.SetMaxHandSize === 'Unlimited') return Infinity;
    max = forgeNombre(P, x.s.t.SetMaxHandSize, envStatique(x.src, x.s));
  }
  for (const x of statiquesJoueur(P, j, 'RaiseMaxHandSize')) plus += forgeNombre(P, x.s.t.RaiseMaxHandSize, envStatique(x.src, x.s));
  return Math.max(0, max + plus);
}

/* Le nombre de terrains que `j` peut jouer ce tour (Exploration, Azusa). */
function terrainsParTour(P, j) {
  if (terrainsInterdits(P, j)) return 0;
  let n = 1;
  for (const x of statiquesJoueur(P, j, 'AdjustLandPlays')) {
    if (x.s.t.AdjustLandPlays === 'Unlimited') return Infinity;
    n += forgeNombre(P, x.s.t.AdjustLandPlays, envStatique(x.src, x.s));
  }
  return n;
}

forgeSait('param', 'Continuous.SetMaxHandSize', 'Continuous.RaiseMaxHandSize', 'Continuous.AdjustLandPlays', 'Continuous.GainControl',
  'Continuous.RemoveAllAbilities', 'Continuous.RemoveCardTypes', 'Continuous.RemoveCreatureTypes', 'Continuous.AddHiddenKeyword',
  'CantAttack.Target', 'CantAttack.UnlessDefender', 'ReduceCost.ValidTarget', 'RaiseCost.ValidTarget', 'CastWithFlash.EffectZone',
  'CantBeCast.EffectZone', 'Continuous.RemoveLandTypes', 'Continuous.AddAllCreatureTypes');

/* —— Combat et dégagement, suite (lot F24) ———————————————————————— */

function sansDegatsDeCombat(P, o) { return !!statiqueQui(P, 'AssignNoCombatDamage', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)); }
function commeNonBloque(P, o) { return !!statiqueQui(P, 'AssignCombatDamageAsUnblocked', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)); }
function sansRegenerationStat(P, o) { return !!statiqueQui(P, 'CantRegenerate', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)); }
/* Plus aucun terrain : seule une statique sans `ValidCard$` ni `Origin$` ferme tout ; les autres se jugent terrain par terrain. */
function terrainsInterdits(P, j) { return !!statiqueQui(P, 'CantPlayLand', (t, src, env) => !t.ValidCard && !t.Origin && joueurStatique(P, j, t.Player, src, env)); }

/* Ce terrain-là, joué d'où il est (« can't play land cards from graveyards », Cornered Market). */
function terrainInterdit(P, j, o, depuis) {
  return !!o && !!statiqueQui(P, 'CantPlayLand', (t, src, env) => joueurStatique(P, j, t.Player, src, env) && zoneOuRien(t.Origin, depuis) &&
    (!t.ValidCard || forgeValideObjet(P, o, t.ValidCard, src, src.ctrl, env, true)));
}

/* Seedborn Muse : ses permanents se dégagent au dégagement des autres. */
function degageAussi(P) {
  for (const x of statiquesMode(P, 'UntapOtherPlayer')) {
    const env = envStatique(x.src, x.s);
    if (!conditionForge(P, x.s.t, env)) continue;
    P.champ.map(id => obj(P, id)).filter(o => o.ctrl !== P.actif && o.engage && objetOuRien(P, o, x.s.t.ValidCard, x.src, env)).forEach(o => degageObjet(P, o));
  }
}

/* Une statique qui incite (« enchanted creature is goaded »). */
function goadStatique(P, o) {
  return statiquesMode(P, 'Continuous').some(x => x.s.t.Goad && !!viseForge(P, x.src, x.s, o));
}
forgeSait('param', 'Continuous.Goad', 'Continuous.RemoveKeyword', 'Continuous.AddStaticAbility', 'Continuous.MayPlayIgnoreColor');

const ZONES_LANCEMENT = 'Exile,Graveyard,Hand,Library,Command';
/* « You may cast creature spells as though they had flash » vaut de toute zone d'où l'on lance (Winding Canyons) : les cinq zones
   listées en sont le tout. Une zone seule (Exile) restreindrait — elle reste inconnue. */
forgeSait('param', 'CastWithFlash.AffectedZone');
forgeValeurs('CastWithFlash.AffectedZone', [ZONES_LANCEMENT]);
