/* =====================================================================
   js/forge/motsCles/forgeMotsCles.js — Les mots-clés de Forge (`K:`)

   `K:Flying`, `K:Protection from red`, `K:Ward:2`, `K:Equip:1 W`,
   `K:Flashback:3 R`, `K:etbCounter:P1P1:2`… Un mot-clé simple devient un
   bit, comme pour le compilateur d'oracle ; ceux qui portent un paramètre
   le rangent à côté, là où le moteur le lit déjà. Une forme que le moteur
   ne sait pas jouer rend `false` : l'unité est écartée, et la couverture
   le dit.
   ===================================================================== */

const FORGE_MOTS_PARAMETRES = ['Protection', 'Ward', 'Equip', 'Enchant', 'Flashback', 'etbCounter', 'Devoid', 'Landwalk',
  'Cycling', 'TypeCycling', 'Kicker', 'Buyback', 'Evoke', 'Echo', 'Foretell', 'Convoke', 'MayFlashCost', 'Delve', 'Affinity', 'Unearth', 'Madness',
  'Suspend', 'AlternateAdditionalCost', 'Partner', 'Chapter', 'Crew', 'Morph', 'Megamorph', 'Disguise', 'ETBReplacement', 'Changeling', 'Cumulative upkeep'];

/* Le cycle : défausser la carte depuis la main, pour piocher — ou, pour un
   cycle de type (`TypeCycling:Plains:2`), chercher une carte de ce type. */
function cycleForge(def, face, jetons, cout, type) {
  const c = coutForge(cout);
  if (!c || c.cout.engage || c.cout.sacSoi) return false;
  const filtre = type == null ? null : type === 'Basic' ? 'Land.Basic' : type.includes('.') ? type : 'Card.' + type;
  const table = filtre ? {DB: 'ChangeZone', Origin: 'Library', Destination: 'Hand', ChangeType: filtre, ChangeNum: '1'}
    : {DB: 'Draw', NumCards: '1'};
  const effet = effetForge(face, table, jetons);
  if (!effet) return false;
  def.capacites.push({genre: 'activee', zone: 'main', cout: {...c.cout, defausseSoi: true}, effet, cycle: true, vitesse: null,
    texte: (type ? type + 'cycling' : 'Cycling') + ' — ' + cout});
  return true;
}

/* Un coût de mot-clé en mana seul (évocation, écho, présage). */
function manaSeul(txt) {
  const c = coutForge(txt);
  return c && !Object.keys(c.cout).some(k => k !== 'mana') ? c.cout : null;
}

const PROTECTIONS_MOTS = {artifacts: 'Artifact', creatures: 'Creature', enchantments: 'Enchantment', everything: 'Card',
  multicolored: 'Card.MultiColor', instants: 'Instant', sorceries: 'Sorcery', planeswalkers: 'Planeswalker', lands: 'Land'};

/* Le filtre d'une protection qui n'est pas de couleur, ou `'couleurs'`
   pour « from each color », ou `null`. */
function protectionFiltre(tete, reste) {
  if (tete === 'Protection' && reste[0] && !/^Card\.(White|Blue|Black|Red|Green)$/.test(reste[0])) return /ChosenColor/.test(reste[0]) ? null : reste[0];
  const m = /^Protection from (.+)$/.exec(tete);
  if (!m) return null;
  if (m[1] === 'each color' || m[1] === 'all colors') return 'couleurs';
  if (PROTECTIONS_MOTS[m[1]]) return PROTECTIONS_MOTS[m[1]];
  const k = /^([A-Z][a-z]+)s$/.exec(m[1]);
  return k ? k[1] : null;
}

/* Verser un mot-clé dans une définition. Rend vrai s'il est compris. */
function motCleForge(def, k, face, jetons) {
  const [tete, ...reste] = k.split(':');
  const bit = MOTS_ANGLAIS[tete.toLowerCase()];
  if (bit != null && !reste.length) { def.mots |= bit; return true; }
  let m;
  if ((m = /^Protection from (white|blue|black|red|green)(?: and from (white|blue|black|red|green))?$/i.exec(tete))) {
    def.mots |= MOT.PROTECTION;
    def.params.protection = [...(def.params.protection || []), ...[m[1], m[2]].filter(Boolean).map(c => COULEURS_ANGLAIS[c.toLowerCase()])];
    return true;
  }
  /* La même, écrite en filtre (`Protection:Card.White:white`, White Ward). */
  if (tete === 'Protection' && (m = /^Card\.(White|Blue|Black|Red|Green)$/.exec(reste[0]))) return motCleForge(def, 'Protection from ' + m[1].toLowerCase(), face, jetons);
  /* La protection contre autre chose qu'une couleur : un filtre de Forge
     (`K:Protection:Artifact`, `Protection from creatures`), que
     js/jeu/jeuCibles.js `protegeContre()` juge contre la source. */
  const pf = protectionFiltre(tete, reste);
  if (pf) {
    def.mots |= MOT.PROTECTION;
    if (pf === 'couleurs') def.params.protection = ['W', 'U', 'B', 'R', 'G'];
    else def.params.protectionFiltres = [...(def.params.protectionFiltres || []), pf];
    return true;
  }
  switch (tete) {
    /* La garde : du mana générique, et ce qu'on paie d'autre (« Ward—Discard a
       card », « Ward—{2}, Pay 2 life ») — js/jeu/jeuCoutsX.js `gardeAutre()`. */
    case 'Ward': {
      const c = reste.length === 1 ? coutForge(reste[0]) : null, autre = c && autresCout(c.cout);
      if (!c || c.cout.mana.total !== c.cout.mana.generique || c.cout.mana.x || aCoutX(c.cout) ||
        (autre && Object.keys(autre).some(k => !/^(vie|defausse|sac)$/.test(k)))) return false;
      def.mots |= MOT.GARDE; def.params.garde = c.cout.mana.generique;
      if (autre) def.params.gardeAutre = autre;
      return true;
    }
    case 'Equip': {
      const c = coutForge(reste[0]);
      if (!c) return false;
      def.equipe = c.cout.mana;
      /* Le reste du coût (« Equip—Discard a card », « {2}, pay 2 life ») se paie avec le mana (js/jeu/jeuActions.js `equipe()`). */
      const autre = autresCout(c.cout);
      if (autre) def.equipeAutre = autre;
      return true;
    }
    /* « Flashback—Sacrifice three creatures », « {1}{U}, Pay 3 life » : le
       reste du coût se paie avec le mana (js/jeu/jeuVariantes.js). */
    case 'Flashback': {
      const c = coutForge(reste[0]), autre = c && autresCout(c.cout);
      if (!c || (autre && Object.keys(autre).some(k => !/^(sac|vie|defausse|engageAutres|contemple|exileCimetiere|retireAny)$/.test(k)))) return false;
      def.flashback = c.cout.mana;
      if (autre) def.flashbackAutre = autre;
      return true;
    }
    case 'etbCounter': {
      const g = genreMarqueur(reste[0]), n = reste[1] === 'X' ? 'X' : /^\d+$/.test(reste[1] || '') ? +reste[1] : null;
      if (n != null && reste.length <= 2) { def.entree = Object.assign(def.entree || {}, {marqueurs: n, genre: g}); return true; }
      /* Un nombre calculé (`Y`, une SVar), ou une condition (`CheckSVar$
         WasKicked`) : lus à l'entrée par js/jeu/jeuOpsB.js `metEnJeu()`. */
      if (!reste[1] || reste.length > 4) return false;
      const cond = reste[2] ? forgeTable(reste[2]) : null;
      if (cond && Object.keys(cond).some(k => !/^(CheckSVar|SVarCompare|ValidCard|IsPresent|PresentCompare|Adamant|Revolt)$/.test(k))) return false;
      def.entree = Object.assign(def.entree || {}, {marqueursForge: {genre: g, n: reste[1], cond, face}}); return true;
    }
    case 'Devoid': def.couleurs = []; return true;
    case 'Cycling': return reste.length === 1 && cycleForge(def, face, jetons, reste[0], null);
    case 'TypeCycling': return reste.length >= 2 && /^[A-Z][a-z]+(\.[A-Z][a-z]+)?$/.test(reste[0]) && cycleForge(def, face, jetons, reste[1], reste[0]);
    case 'Kicker': case 'Buyback': {
      const c = reste.length === 1 ? coutForge(reste[0]) : null;
      if (!c || c.cout.sacSoi || c.cout.exileSoi) return false;
      def[tete === 'Kicker' ? 'kicker' : 'rachat'] = c.cout; return true;
    }
    case 'Evoke': case 'Echo': case 'Foretell': {
      /* « Evoke—Exile a green card from your hand » (Endurance). */
      const ce = tete === 'Evoke' && reste.length === 1 ? coutForge(reste[0]) : null;
      const c = ce && !Object.keys(ce.cout).some(k => k !== 'mana' && k !== 'defausse' && k !== 'vie') ? ce.cout : reste.length === 1 ? manaSeul(reste[0]) : null;
      if (!c) return false;
      if (tete === 'Evoke') def.evocation = c;
      else if (tete === 'Foretell') def.presage = c.mana;
      else { def.echo = c; def.capacites.push(CAP_ECHO); }
      return true;
    }
    case 'Unearth': {
      const c = reste.length === 1 ? coutForge(reste[0]) : null;
      if (!c || c.cout.engage || c.cout.sacSoi) return false;
      def.capacites.push({genre: 'activee', zone: 'cimetiere', vitesse: 'rituel', cout: c.cout, texte: msg('cap.exhumation', {cout: reste[0]}),
        effet: {ops: [{op: 'exhume', hostile: false}], cibles: [], modes: null}});
      return true;
    }
    case 'Madness': { const cf = reste.length === 1 ? coutForge(reste[0]) : null, c = cf && !Object.keys(cf.cout).some(k => k !== 'mana' && k !== 'vie') ? cf.cout : null; if (!c) return false; def.folie = c; return true; }
    case 'Suspend': {
      const c = reste.length === 2 && /^\d+$/.test(reste[0]) ? manaSeul(reste[1]) : null;
      if (!c) return false;
      def.suspension = {n: +reste[0], cout: c.mana}; return true;
    }
    case 'Convoke': def.params.convocation = true; return !reste.length;
    /* « You may cast this spell as though it had flash if you pay {2} more » : un coût de plus pour la vitesse d'un éphémère (js/forge/cartes/forgeRituels.js). */
    case 'MayFlashCost': { const c = reste.length === 1 ? coutForge(reste[0]) : null; if (!c) return false; def.mayFlashCost = c.cout; return true; }
    /* Des coûts additionnels, l'un ou l'autre (js/jeu/jeuVariantes.js) ; un seul, et c'est lui qui est dû (Dusk Rose Reliquary). */
    case 'AlternateAdditionalCost': {
      const cs = reste.map(x => coutForge(x));
      if (reste.length > 3 || cs.some(c => !c || c.cout.sacSoi || c.cout.exileSoi)) return false;
      def.coutsAuChoix = cs.map((c, i) => ({cout: c.cout, texte: reste[i]})); return true;
    }
    /* Le partenaire ne joue qu'à la construction du deck. */
    case 'Partner': def.params.partenaireLibre = true; return true;
    case 'ETBReplacement': return entreeForgeMotCle(def, face, jetons, reste);
    case 'Changeling': def.params.changelin = true; return !reste.length;
    /* L'entretien cumulatif : du mana, ou des points de vie, un sacrifice
       (`PayLife<1>:Pay 1 life.`), payés une fois par marqueur d'âge. */
    case 'Cumulative upkeep': {
      /* Un adversaire gagne de la vie, ou on ajoute du mana : un coût qui ne se refuse jamais, jugé dans `OPS.cumul`. */
      const sp = reste.length >= 1 && reste.length <= 2 ? /^(GainLife|AddMana)<(\d+)\/(Player\.Opponent|[WUBRG])>$/.exec(reste[0]) : null;
      if (sp && (sp[1] === 'GainLife') === (sp[3] === 'Player.Opponent')) {
        def.cumulFx = {genre: sp[1] === 'GainLife' ? 'viePourAdv' : 'mana', n: +sp[2], couleur: sp[3]};
        def.capacites.push(CAP_CUMUL); return true;
      }
      const c = reste.length >= 1 && reste.length <= 2 ? coutForge(reste[0]) : null, autre = c && autresCout(c.cout);
      if (!c || (autre && (c.cout.mana.total || Object.keys(autre).some(k => !/^(vie|sac)$/.test(k))))) return false;
      if (autre) def.cumulAutre = autre; else def.cumul = c.cout.mana;
      def.capacites.push(CAP_CUMUL); return true;
    }
    /* Une saga : un effet par chapitre (js/jeu/jeuFaces.js `ajouteLore()`). */
    case 'Chapter': {
      const ch = String(reste[1] || '').split(',').map(n => effetForge(face, forgeSousCapacite(face, n.trim()), jetons));
      if (!ch.length || ch.some(e => !e) || ch.length !== +reste[0]) return false;
      def.chapitres = ch; return true;
    }
    case 'Crew': {
      if (!/^\d+$/.test(reste[0] || '')) return false;
      def.capacites.push({genre: 'activee', cout: {mana: coutManaVide(), equipage: +reste[0]}, texte: msg('cap.equipage', {n: reste[0]}),
        effet: {ops: [{op: 'equipage', hostile: false}], cibles: [], modes: null}});
      return true;
    }
    case 'Morph': case 'Megamorph': case 'Disguise': {
      const c = reste.length === 1 ? manaSeul(reste[0]) : null;
      if (!c) return false;
      def.morph = {cout: c.mana, mega: tete === 'Megamorph', garde: tete === 'Disguise'}; return true;
    }
    case 'Delve': def.params.delve = true; return !reste.length;
    case 'Affinity': if (!reste[0]) return false; def.params.affinite = reste[0]; return true;
  }
  /* La traversée (`Landwalk:Swamp`, `Landwalk:Land.Legendary`) : un filtre
     de terrain, que js/jeu/jeuCombat.js juge chez le défenseur. */
  if (tete === 'Landwalk' && reste[0]) {
    def.params.passage = [...(def.params.passage || []), reste[0]];
    return true;
  }
  /* « Enchant creature » : ce que l'aura peut enchanter, donc ce que son
     sort cible. Une aura qui enchante un joueur n'est pas jouée. */
  if ((m = /^Enchant(?: (\w+))?$/.exec(tete))) {
    const v = m[1] ? m[1][0].toUpperCase() + m[1].slice(1) : reste[0];
    if (!v) return false;
    /* « Enchant creature card in a graveyard » (Animate Dead) : la cible
       est dans un cimetière (js/forge/forgeMemoire.js `auraOrpheline()`). */
    const cim = /\.inZoneGraveyard$/.test(v);
    def.aura = cim ? descForge(v.replace(/\.inZoneGraveyard$/, ''), 'Graveyard') : descForge(v);
    return true;
  }
  /* La traîne (js/forge/regles/forgeTraine.js). */
  const t = motCleTraine(def, k, face, jetons, tete, reste);
  if (t != null) return t;
  const t2 = motCleTraineB(def, k, face, jetons, tete, reste);
  if (t2 != null) return t2;
  const t3 = motCleLancement(def, k, face, jetons, tete, reste);
  if (t3 != null) return t3;
  const t4 = motClePermanent(def, k, face, jetons, tete, reste);
  if (t4 != null) return t4;
  const t5 = motClePioche(def, tete, reste);
  if (t5 != null) return t5;
  const t6 = motClePalier(def, tete, reste, face, jetons);
  if (t6 != null) return t6;
  const t7 = motCleLancementB(def, face, jetons, tete, reste);
  if (t7 != null) return t7;
  const t8 = motCleAura(def, tete, reste);
  if (t8 != null) return t8;
  return false;
}

forgeSait('kw', ...Object.keys(MOTS_ANGLAIS).map(k => k.replace(/(^|\s)([a-z])/g, (_, s, l) => s + l.toUpperCase())),
  ...FORGE_MOTS_PARAMETRES);
