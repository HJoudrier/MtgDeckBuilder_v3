/* =====================================================================
   js/forge/motsCles/forgeAvecMots.js — Les mots-clés imprimés comme filtre, et des
   restrictions d'activation déjà jugées

   Lot F178.
   - `withCascade`, `withFlanking`, `withModular`, `withCycling`… : « creature
     cards with cycling », « each creature you control with modular ». Le
     moteur range chaque mot-clé à sa façon (un champ de `def.params`, une
     capacité, un coût) ; on garde donc aussi la tête de chaque ligne `K:` du
     script (`def.motsForge`), et le filtre la lit. Un mot-clé accordé en
     cours de partie n'y est pas : seuls ceux qu'imprime la carte comptent ;
   - `Boast`, `ActivationFirstCombat` et `Forecast` sont lus au niveau de la
     capacité (js/forge/regles/forgeEffetsP.js, js/forge/regles/forgeEffetsL.js, js/forge/cartes/forgeRituelsE.js) :
     seuls leurs emplois sur ces effets-ci manquaient au registre ;
   - les filtres `surged`, `copiedSpell`, `blockingEquipped`,
     `blockingEnchanted`, `DamagedBy Equipped`, `hasKeywordEnchant:Creature`,
     `ControllerControlsIsland`, `hasNonManaActivatedAbility`,
     `notExertedThisTurn` et `EnteredUnder You`.
   ===================================================================== */

/* Le filtre et la tête de ligne `K:` qu'il cherche. */
const MOTS_FILTRE = {Cascade: 'Cascade', Flanking: 'Flanking', Convoke: 'Convoke', Modular: 'Modular', Awaken: 'Awaken',
  Freerunning: 'Freerunning', Augment: 'Augment', Fading: 'Fading', Skulk: 'Skulk', 'Level up': 'Level up', Cycling: 'Cycling',
  TypeCycling: 'TypeCycling', Megamorph: 'Megamorph', Kicker: 'Kicker', Multikicker: 'Multikicker', Foretell: 'Foretell',
  Embalm: 'Embalm', Eternalize: 'Eternalize'};

/* La tête de chaque ligne `K:` reste sur la définition, que le mot-clé ait été compris ou non : le filtre
   ne dit que la présence du mot imprimé. */
motCleForge = (g => function (def, k, face, jetons) {
  const r = g(def, k, face, jetons);
  (def.motsForge = def.motsForge || []).push(String(k).split(':')[0].trim());
  return r;
})(motCleForge);

/* La créature à laquelle la source est attachée, si elle est au champ. */
const porteurDe = (P, src) => P && src && src.att != null ? obj(P, src.att) : null;

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = /^with(out)?(.+)$/.exec(p);
  if (m && MOTS_FILTRE[m[2]]) {
    const a = (o.def.motsForge || []).includes(MOTS_FILTRE[m[2]]);
    return m[1] ? !a : a;
  }
  switch (p) {
    case 'surged': return o.varianteLance === 'surge';
    case 'copiedSpell': return !!P && !!(P.cartes[o.cid] && P.cartes[o.cid].copieSort);
    case 'blockingEquipped': case 'blockingEnchanted': {
      const h = porteurDe(P, src);
      return !!h && !!P.combat && P.combat.bloqueurs.get(o.id) === h.id;
    }
    case 'DamagedBy Equipped': {
      const h = porteurDe(P, src);
      return !!h && o.blesseTour === P.tour && (o.blessePar || []).includes(h.id);
    }
    case 'hasKeywordEnchant:Creature': return !!o.def.aura && o.def.aura.forge === 'Creature';
    case 'ControllerControlsIsland': return !!P && champDe(P, o.ctrl).some(x => (car(P, x).sousTypes || []).includes('island'));
    case 'hasNonManaActivatedAbility': return (o.zone === 'champ' && P ? capacitesDe(P, o) : o.def.capacites).some(k => k.genre === 'activee');
    /* Exercée en attaquant : seulement ce tour, puisque l'exercice se décide à la déclaration. */
    case 'notExertedThisTurn': return !(o.exerce && P && o.attaqueTour === P.tour);
    /* Arrivée sous mon contrôle : celui qui la contrôle aujourd'hui, faute de mémoire de l'arrivée. */
    case 'EnteredUnder You': return o.zone === 'champ' && o.ctrl === (ctrl != null ? ctrl : (src || {}).ctrl);
  }
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

forgeSait('filtre', ...Object.keys(MOTS_FILTRE).map(k => 'with' + k), 'surged', 'copiedSpell', 'blockingEquipped', 'blockingEnchanted',
  'DamagedBy Equipped', 'hasKeywordEnchant:Creature', 'ControllerControlsIsland', 'hasNonManaActivatedAbility', 'notExertedThisTurn', 'EnteredUnder You');

forgeSait('param', 'Animate.Boast', 'Untap.Boast', 'Play.Boast', 'PumpAll.Boast', 'LoseLife.Boast', 'Sacrifice.Boast', 'Pump.Boast',
  'Tap.Boast', 'Dig.Boast', 'Draw.ActivationFirstCombat', 'GainLife.ActivationFirstCombat', 'Animate.ActivationFirstCombat',
  'Fog.ActivationFirstCombat', 'TargetOnly.ActivationFirstCombat', 'Tap.Forecast', 'Pump.Forecast', 'ChooseColor.Forecast',
  'Token.Forecast', 'ChangeZone.Forecast');
