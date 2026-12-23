/* =====================================================================
   js/forge/cartes/forgeUniquesZ.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesY.js

   Lot F293 : la couleur du dernier sort lancé (Mana Maze) ; le plus gros
   dégât d'une source ce tour (Impact Resonance) ; deux cartes défaussées
   qui partagent un type (Rowdy Crew) ; votre domaine (Path to the
   Festival) ; le coût « unless » payé dans une couleur (Cyclone).

   Lot F294 : des conditions de déclencheur (Screeching Silcaw, Deadeye
   Brawler, Persistent Marshstalker) ; le sacrifice de soi (Wormfang
   Drake) ; le plus gros total de combat reçu (Sidequest: Play Blitzball) ;
   la créature qui a blessé une créature au combat (Thirsting Axe) ;
   l'attaque ou le blocage depuis le dernier entretien (Shape of the
   Wiitigo) ; trois terrains ou moins (Sheltering Prayers).

   Lot F295 : bloqué par la cible retenue (Trial // Error) ; la bataille
   que protège le joueur (Rampaging Raptor) ; la plus petite valeur de mana
   retenue (Stronghold Gambit) ; la capacité d'épuisement (Sala) ; le
   filtre cherché partout (Spy Network) ; un nombre libre (Volcano
   Hellion) ; la meule qui ne choisit rien (Vicious Rumors).

   Lot F296 : bloqué par la cible du parent (Glyph of Reincarnation) ; le
   nom de la carte exilée interdit (Ixalan's Binding) ; l'adversaire à
   gauche (Barroom Brawl) ; le contrôleur d'avant (Kharn the Betrayer) ; le
   joueur de l'entretien aux commandes (Free-for-All).
   ===================================================================== */

/* —— Le dernier sort lancé ce tour ———————————————————————————————————————— */

/* Mana Maze : « spells that share a color with the spell most recently cast
   this turn ». Le sort est lu tel qu'il est s'il reste sur la pile ou au
   champ, sinon par sa définition. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'SharesColorWith LastCastThisTurn') return g(P, o, p, c, src, ctrl, env);
  const l = P ? histoire(P).lances || [] : [], d = l[l.length - 1];
  if (!d) return false;
  const x = d.id != null ? obj(P, d.id) : null;
  const siennes = x && !x.lki ? car(P, x).couleurs : d.def.couleurs || [];
  const miennes = (c && c.couleurs) || car(P, o).couleurs || [];
  return siennes.some(k => miennes.includes(k));
})(proprieteDesignee);
forgeSait('filtre', 'SharesColorWith LastCastThisTurn');

/* `sortInterdit()` juge le filtre sans la partie ; celui-ci ne se lit
   qu'avec elle, comme celui de Cornered Market (js/forge/cartes/forgeUniquesV.js). */
sortInterdit = (g => function (P, j, o, depuis, d) {
  return g(P, j, o, depuis, d) || !!statiqueQui(P, 'CantBeCast', (t, src, env) => /SharesColorWith LastCastThisTurn/.test(t.ValidCard || '') &&
    joueurStatique(P, j, t.Caster, src, env) && zoneOuRien(t.Origin, depuis) && forgeValideDef(d, t.ValidCard, src.ctrl, j, o.id, P, src, depuis));
})(sortInterdit);

/* —— Le plus gros dégât du tour ———————————————————————————————————————————— */

/* Impact Resonance : « the greatest amount of damage dealt by a source to a
   permanent or player this turn ». Chaque évènement de dégâts est le fait
   d'une source envers un destinataire : le plus gros d'entre eux. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if ((e.t === 'degatsObjet' || e.t === 'degatsJoueur') && e.n > 0) histoire(P).degatMax = Math.max(histoire(P).degatMax || 0, e.n);
})(noteHistorique);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'SingleMaxDamageThisTurn') return histoire(P).degatMax || 0;
  /* Path to the Festival : « if there are three or more basic land types among lands you control ». */
  if (tete === 'PlayerCountPropertyYou' && q === 'DomainPlayer') return domaineDe(P, env.ctrl);
  /* Rowdy Crew : « if two cards that share a card type are discarded this
     way » — le nombre de cartes retenues quand toutes ont un type en
     commun, zéro sinon. */
  if (tete === 'Remembered' && q === 'SharesCardTypes') {
    const l = forgeDefinis(P, 'Remembered', env).filter(o => o && o.j == null);
    if (l.length < 2) return 0;
    const types = o => (o.lki ? o.types : car(P, o).types) || o.def.types;
    return types(l[0]).some(t => l.every(o => types(o).includes(t))) ? l.length : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$SingleMaxDamageThisTurn', 'PlayerCountPropertyYou$DomainPlayer', 'Remembered$SharesCardTypes');

/* —— Le coût « unless » d'une couleur ————————————————————————————————————— */

/* Cyclone : « sacrifice ~ unless you pay {G} for each wind counter on it »
   (`UnlessCost$ Y | UnlessColor$ G`) : le nombre devient autant de symboles
   de la couleur, au lieu de mana générique. */
paieUnlessForge = (g => function* (P, t, env) {
  if (!t.UnlessColor || !/^[WUBRG]$/.test(t.UnlessColor) || !/^\w+$/.test(t.UnlessCost || '') || /^\d+$/.test(t.UnlessCost)) return yield* g(P, t, env);
  const n = Math.max(0, forgeNombre(P, t.UnlessCost, env));
  return yield* g(P, {...t, UnlessCost: n ? Array(n).fill(t.UnlessColor).join(' ') : '0', UnlessColor: undefined}, env);
})(paieUnlessForge);
forgeSait('param', 'Sacrifice.UnlessColor');

/* —— Lot F294 : des conditions de déclencheur ———————————————————————————— */

/* Screeching Silcaw (métallurgie), Deadeye Brawler (bénédiction de la
   cité), Persistent Marshstalker (seuil) : la condition écrite en paramètre
   du déclencheur, que js/forge/regles/forgeDeclencheursE.js juge déjà pour tout mode. */
forgeSait('param', 'DamageDone.Metalcraft', 'DamageDone.Blessing', 'AttackersDeclared.Threshold');

/* Wormfang Drake : « sacrifice it » écrit `Defined$ Card.Self`. */
forgeDefinis = (g => function (P, val, env) { return g(P, val === 'Card.Self' ? 'Self' : val, env); })(forgeDefinis);
forgeSait('defini', 'Card.Self');

/* —— Des mémoires de combat —————————————————————————————————————————————— */

/* Sidequest: Play Blitzball : « if a player was dealt 6 or more combat
   damage this turn » — le plus gros total de combat reçu par un joueur.
   Thirsting Axe : « if equipped creature didn't deal combat damage to a
   creature this turn ». Shape of the Wiitigo : « if it attacked or
   blocked since your last upkeep » — chaque attaque ou blocage prend un
   rang, et chaque entretien retient le rang atteint. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  const h = histoire(P);
  if (e.t === 'degatsJoueur' && e.combat && e.n > 0) plusUn(h.combatRecu = h.combatRecu || {}, e.joueur, e.n);
  if (e.t === 'degatsObjet' && e.combat && e.n > 0 && obj(P, e.id) && estCreature(obj(P, e.id))) (h.combatSurCreature = h.combatSurCreature || new Set()).add(e.source);
  if ((e.t === 'attaque' || e.t === 'bloque') && obj(P, e.id)) obj(P, e.id).rangCombat = P.rangCombat = (P.rangCombat || 0) + 1;
  if (e.t === 'etape' && e.etape === 'entretien') {
    const l = (P.entretiensRang = P.entretiensRang || {})[e.actif] || [0, 0];
    P.entretiensRang[e.actif] = [l[1], P.rangCombat || 0];
  }
})(noteHistorique);

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'MaxCombatDamageThisTurn') return Math.max(0, ...Object.values(histoire(P).combatRecu || {}));
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$MaxCombatDamageThisTurn');

/* Pendant l'entretien de ce joueur, « your last upkeep » est le précédent. */
const depuisEntretien = (P, j) => {
  const l = (P.entretiensRang || {})[j] || [0, 0];
  return P.actif === j && P.etape === 'entretien' ? l[0] : l[1];
};
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  switch (p) {
    case 'dealtCombatDamageThisTurn Creature': return !!P && (histoire(P).combatSurCreature || new Set()).has(o.id);
    case 'attackedOrBlockedSinceYourLastUpkeep': return !!P && (o.rangCombat || 0) > depuisEntretien(P, src ? src.ctrl : ctrl);
    /* Sheltering Prayers : « as long as that player controls three or fewer lands ». */
    case 'ControllerControlsLand_LE3': return !!P && champDe(P, o.ctrl).filter(x => estType(x, 'land')).length <= 3;
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'dealtCombatDamageThisTurn Creature', 'attackedOrBlockedSinceYourLastUpkeep', 'ControllerControlsLand_LE3');

/* —— Lot F295 : des filtres de combat et de mémoire ——————————————————————— */

/* Trial // Error : « return all creatures blocking or blocked by target
   creature ». Rampaging Raptor : « battle that player protects ». Stronghold
   Gambit : la créature retenue de plus petite valeur de mana. Sala : une
   créature qui porte une capacité d'épuisement (`epuisable()`,
   js/forge/regles/forgeEffetsI.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  switch (p) {
    case 'isBlockedByRemembered': {
      if (!P || !P.combat) return false;
      return memoObjets(P, env).some(b => P.combat.bloqueurs.get(b.id) === o.id || (P.combat.blocsSup.get(b.id) || []).includes(o.id));
    }
    case 'ProtectedBy TriggeredTarget': {
      const j = P ? forgeDefinis(P, 'TriggeredTarget', env || {}).map(x => x && x.j).find(x => x != null) : null;
      return j != null && estType(o, 'battle') && protecteurDeBataille(P, o) === j;
    }
    case 'lowestRememberedCMC': {
      const l = P ? memoObjets(P, env) : [];
      return l.some(x => x.id === o.id) && mvDe(o) === Math.min(...l.map(mvDe));
    }
    case 'hasAbility Activated.Exhaust': return !!P && capacitesDe(P, o).some(k => k.genre === 'activee' && epuisable(k));
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'isBlockedByRemembered', 'ProtectedBy TriggeredTarget', 'lowestRememberedCMC', 'hasAbility Activated.Exhaust');

/* Spy Network : « the top card of that player's library » (`ValidAll`) —
   le filtre cherché dans toutes les zones. */
forgeDefinis = (g => function (P, val, env) {
  const m = /^ValidAll (.+)$/.exec(val || '');
  if (!m) return g(P, val, env);
  return ['Valid', 'ValidHand', 'ValidGraveyard', 'ValidExile', 'ValidLibrary', 'ValidStack'].flatMap(z => g(P, z + ' ' + m[1], env));
})(forgeDefinis);
forgeSait('defini', 'ValidAll');

/* Volcano Hellion : « an amount of damage of your choice ». Les autres
   `ChooseAnyNumber$` sont une quantité de mana à payer, bornée par le mana
   disponible (js/forge/cartes/forgePlaneswalkersC.js) ; celui-ci est un nombre libre,
   que l'automate prend au plus bas. */
FORGE_API.ChooseNumber.gen = (g => function* (P, t, env) {
  if (t.ChooseAnyNumber !== 'True' || /mana/i.test(t.ListTitle || 'mana')) return yield* g(P, t, env);
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  const options = Array.from({length: 31}, (_, k) => String(k));
  choixDe(P, env.src).nombre = yield* choisitUn(P, j, options, msg('q.choisirNombre'), t.AILogic === 'Min' ? 0 : 1, env.ctx.source);
})(FORGE_API.ChooseNumber.gen);

/* Volcano Hellion : les dégâts réunis par `DamageMap$` sont déjà infligés à
   mesure, chacun avec son propre `NoPrevention$` (js/forge/regles/forgeRemplacementsC.js).
   Vicious Rumors : `Mode$ TgtChoose` sur une meule, que Forge ignore aussi —
   la meule ne choisit rien. */
forgeSait('param', 'DamageResolve.NoPrevention', 'Mill.Mode');
forgeValeurs('Mill.Mode', ['TgtChoose']);

/* —— Lot F296 : bloqué par la cible du parent ———————————————————————————— */

/* Glyph of Reincarnation, Glyph of Delusion : « creatures that were blocked
   by target Wall this turn ». Les blocages du tour sont déjà notés
   (`histoire(P).blocs`, js/forge/lecture/forgeFiltresE.js). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'blockedByValidThisTurn ParentTarget') return g(P, o, p, c, src, ctrl, env);
  const murs = P && env ? forgeDefinis(P, 'ParentTarget', env).map(x => x && x.id).filter(x => x != null) : [];
  return murs.length > 0 && (histoire(P).blocs || []).some(b => b.att === o.id && murs.includes(b.blq));
})(proprieteDesignee);
forgeSait('filtre', 'blockedByValidThisTurn ParentTarget');

/* Ixalan's Binding : « spells with the same name as the exiled card ». Le
   filtre ne se lit qu'avec la partie : `sortInterdit()` le rejuge avec elle,
   comme pour Mana Maze plus haut. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'sharesNameWith ExiledWith') return g(P, o, p, c, src, ctrl, env);
  if (!P || !src) return false;
  return forgeDefinis(P, 'ExiledWith', {ctx: {cibles: [], memo: [], memoJ: []}, src, ctrl: src.ctrl, op: {}}).some(x => x && x.def && x.def.nom === o.def.nom);
})(proprieteDesignee);
forgeSait('filtre', 'sharesNameWith ExiledWith');
sortInterdit = (g => function (P, j, o, depuis, d) {
  return g(P, j, o, depuis, d) || !!statiqueQui(P, 'CantBeCast', (t, src, env) => /sharesNameWith ExiledWith/.test(t.ValidCard || '') &&
    joueurStatique(P, j, t.Caster, src, env) && zoneOuRien(t.Origin, depuis) && forgeValideDef(d, t.ValidCard, src.ctrl, j, o.id, P, src, depuis));
})(sortInterdit);

/* —— Qui contrôle, qui suit ——————————————————————————————————————————————— */

/* Barroom Brawl : « the opponent to your left » — le prochain adversaire
   encore en jeu dans l'ordre des sièges. Kharn the Betrayer : « when you
   lose control of ~, draw two cards » — le contrôleur d'avant le changement
   (`de`, js/forge/cartes/forgeArtefactsG.js) contrôle le déclencheur. */
forgeDefinis = (g => function (P, val, env) {
  if (val === 'NextOpponentToYourLeft') {
    const n = P.joueurs.length;
    for (let k = 1; k < n; k++) { const J = P.joueurs[(env.ctrl + k) % n]; if (!J.elimine) return [{j: J.i}]; }
    return [];
  }
  if (val === 'TriggeredOriginalController') { const e = env.ctx && env.ctx.evt; return e && e.de != null ? [{j: e.de}] : []; }
  return g(P, val, env);
})(forgeDefinis);
forgeSait('defini', 'NextOpponentToYourLeft', 'TriggeredOriginalController');

/* Free-for-All : « that player chooses a card exiled with ~ » — le joueur
   de l'entretien contrôle le déclencheur, comme pour les autres modes
   (js/forge/regles/forgeDeclencheursC.js). */
forgeSait('param', 'Phase.TriggerController', 'ChangesController.TriggerController');
