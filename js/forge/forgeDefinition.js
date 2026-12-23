/* =====================================================================
   js/forge/forgeDefinition.js — D'un script de Forge à une définition de jeu

   La définition a la forme que le moteur connaît déjà (js/oracle/definitions.js) :
   coût, types, force, mots-clés, sort, capacités, statiques, entrée. Seuls
   ses effets changent de nature : chaque table d'une chaîne de Forge
   (`SubAbility$`) devient une opération `forge`, que js/forge/forgeExecute.js
   exécute ; ses emplacements de cible viennent des `ValidTgts$`. Le
   lancement, la pile, l'IA et les tests la traitent comme les autres.

   Une unité qu'on ne sait pas construire — une forme de remplacement, un
   coût, un mot-clé inconnus — est écartée entière, et la couverture le dit
   (`echecs`).
   ===================================================================== */

/* Une table est-elle jouable : son effet est-il connu, et chacun de ses
   paramètres est-il lu par lui ? */
function tableJouable(t) {
  const api = forgeApi(t);
  if (!FORGE_API[api]) return false;
  return Object.keys(t).every(k => k === 'SP' || k === 'AB' || k === 'DB' || FORGE_DESCRIPTIFS.test(k) || FORGE_COMMUNS.has(k) ||
    FORGE_SAIT.param.has(api + '.' + k));
}

/* Le texte d'une capacité, pour la table et le journal. */
function texteForge(face, t) {
  return String(t.SpellDescription || t.TriggerDescription || t.Description || t.StackDescription || '')
    .replace(/CARDNAME|NICKNAME/g, face.nom);
}

/* L'effet d'une table et de sa chaîne : `{ops, cibles, modes}`, ou `null`
   si une table n'est pas jouable. */
let CHAINES_FORGE = 0;

/* `racine` : la table est celle d'un sort ou d'une capacité activée, dont
   le coût se paie au lancement. Ailleurs — la capacité qu'un déclencheur
   exécute, une sous-capacité —, un `Cost$` se propose à la résolution
   (« you may pay {2}; if you do… »). */
function effetForge(face, t0, jetons, racine) {
  if (!t0) return null;
  if (forgeApi(t0) === 'Charm') {
    const opts = String(t0.Choices || '').split(',').map(n => n.trim()).filter(Boolean).map(n => {
      const sub = forgeSousCapacite(face, n), e = sub && effetForge(face, sub, jetons);
      return e && !e.modes ? {texte: texteForge(face, sub) || n, ops: e.ops, cibles: e.cibles} : null;
    });
    if (!opts.length || opts.some(o => !o)) return null;
    /* « Choose one. If you control a commander, choose both » : un plafond calculé au lancement. */
    const maxV = t0.CharmNum && !/^\d+$/.test(t0.CharmNum) ? String(face.svars[t0.CharmNum] || t0.CharmNum) : null;
    /* X payé : lu sur le permanent qui entre (The Ruinous Wrecking Crew), ou annoncé avant les modes d'un sort qui les répète (Doomsday Confluence). */
    const xPaye = !!maxV && /xPaid/.test(maxV), repete = t0.CanRepeatModes === 'True', xLisible = !xPaye || !!t0.DB || (repete && t0.Announce === t0.CharmNum);
    const max = maxV ? (!xLisible || t0.MinCharmNum == null ? null : opts.length) : +(t0.CharmNum || 1);
    /* Un minimum qui se calcule aussi (« choose any number if kicked » : X vaut 0 ou 3). */
    const minV = t0.MinCharmNum != null && !/^\d+$/.test(t0.MinCharmNum) ? String(face.svars[t0.MinCharmNum] || t0.MinCharmNum) : null;
    /* « Choose one. If kicked, choose both » sans minimum écrit : autant que le plafond calculé (`exact`). */
    const exact = !!maxV && t0.MinCharmNum == null && xLisible;
    const min = exact ? 1 : t0.MinCharmNum != null ? (minV ? 0 : +t0.MinCharmNum) : max;
    if ((max == null && !exact) || min == null) return null;
    return {ops: [], cibles: [], modes: {min, max: exact ? opts.length : max, options: opts, restr: t0.ChoiceRestriction || null, ...(exact ? {exact} : {}), ...(repete ? {repete} : {}), ...(t0.Random === 'True' ? {hasard: true} : {}), ...(maxV ? {maxForge: {v: maxV, face}} : {}), ...(minV ? {minForge: {v: minV, face}} : {})}};
  }
  const ops = [], cibles = [], chaine = ++CHAINES_FORGE;
  let t = t0, parent = null, garde = 0;
  while (t && garde++ < 20) {
    if (!tableJouable(t)) return null;
    let slot = null;
    if (t.ValidTgts || t.TargetType) {
      slot = cibles.length;
      cibles.push(emplacementForge(t, face));
    }
    const op = {op: 'forge', forge: true, api: forgeApi(t), t, face, slot, slotParent: parent, jetons, texte: texteForge(face, t),
      chaine, coutInterne: t.Cost && !(racine && t === t0) ? t.Cost : null};
    if (op.coutInterne && !coutForge(op.coutInterne)) return null;
    if (FORGE_API[op.api].prepare && !FORGE_API[op.api].prepare(t, op)) return null;
    FORGE_API[op.api].ia(t, op);
    /* Ce que l'IA lit pour juger une cible (js/bots/iaValeur.js `opsSurCible()`) :
       un effet qui cible vise sa cible, même s'il ne l'a pas dit. */
    if (slot != null && !op.a && !op.qui && !op.b) op.a = {cible: slot};
    ops.push(op);
    if (slot != null) parent = slot;
    const suite = t.SubAbility;
    t = suite ? forgeSousCapacite(face, suite) : null;
    if (suite && !t) return null;
  }
  return {ops, cibles, modes: null};
}

/* Les définitions des jetons qu'un script crée, d'après leurs scripts. */
function jetonsForge(textes) {
  const r = {};
  Object.entries(textes || {}).forEach(([nom, txt]) => {
    const s = lisScriptForge(txt);
    if (s.faces.length) r[nom] = definitionDepuisScript(s, {nom: s.faces[0].nom.replace(/ Token$/, ''), jeton: true}, {}).def;
  });
  return r;
}

/* Une capacité `A:` de Forge, versée dans la définition. Rend vrai si elle
   est comprise. */
function capaciteForge(def, face, t, jetons) {
  const c = coutForge(t.Cost);
  if (!c) return false;
  const api = forgeApi(t);
  if (t.SP) {
    if (api === 'Attach' || /^Permanent(Creature|Noncreature)$/.test(api)) return sortPermanentForge(def, t, c);
    if (def.sort) return false;
    const e = effetForge(face, t, jetons, true);
    if (!e) return false;
    def.sort = e;
    const rs = restrictionSort(t);
    if (rs) def.restrictionsSort = rs;
    const autre = Object.keys(c.cout).filter(k => k !== 'mana');
    if (autre.length) def.coutSup = c.cout;
    return true;
  }
  /* Depuis la main ou le cimetière : js/jeu/jeuLancer.js les propose aussi. */
  const zone = {Hand: 'main', Graveyard: 'cimetiere', Command: 'commandement', Exile: 'exil'}[t.ActivationZone] || null;
  if (t.ActivationZone && t.ActivationZone !== 'Battlefield' && !zone) return false;
  if (zone && (api === 'Mana' || t.Planeswalker === 'True' || c.cout.engage)) return false;
  /* Une condition d'activation inconnue écarte la capacité (js/forge/regles/forgeActivations.js). */
  if (t.Activation && !FORGE_CONDITIONS[t.Activation]) return false;
  const cond = t.Activation ? {activation: t.Activation} : {};
  /* « Add one mana of any color a land you control could produce »
     (Reflecting Pool, Exotic Orchard) : les couleurs se lisent au moment
     de payer (js/jeu/jeuMana.js `manaReflete()`). */
  if (api === 'ManaReflected' && !t.SubAbility && t.Valid && !/^Defined/.test(t.Valid)) {
    def.capacites.push({genre: 'mana', cout: c.cout, options: [], reflete: {valid: t.Valid, type: t.ColorOrType === 'Type'}, texte: texteForge(face, t), ...cond});
    return true;
  }
  /* « It doesn't untap during your next untap step » (Cinder Marsh) : un
     drapeau de la source, que le paiement pose (js/jeu/jeuMana.js). */
  const resteEngage = api === 'Mana' && t.SubAbility && /^DB\$ Effect \| ReplacementEffects\$ DontUntap \| RememberObjects\$ Self\b/.test(face.svars[t.SubAbility] || '');
  /* Le planificateur de paiement ne sait ni choisir X ni payer ces morceaux. */
  /* Un coût que le solveur ne sait pas payer ne sert pas au paiement automatique : la capacité se joue à la main
     (js/jeu/jeuManaAutre.js) — sauf si son mana est restreint : la réserve ne porte pas de restriction, la capacité vaudrait plus. */
  /* Passer par la pile le garde pourtant : le mana restreint de l'effet va à la réserve restreinte (Slobad, Iron Goblin), non au solveur. */
  const parLaPile = api === 'Mana' && t.RestrictValid && typeof manaSansSolveur === 'function' && manaSansSolveur(c.cout);
  if (parLaPile && !FORGE_API.Mana) return false;
  /* Une capacité de loyauté qui ajoute du mana n'est pas une capacité de mana : elle utilise la pile, et la loyauté se paie (Chandra, Jaya Ballard). */
  if (api === 'Mana' && !parLaPile && t.Planeswalker !== 'True' && (!t.SubAbility || resteEngage)) {
    /* Le mana de l'identité du commandant : calculé par le moteur, qui
       sait qui commande (js/jeu/jeuMana.js). */
    if (/^Combo ColorIdentity$/.test(t.Produced || '') && (t.Amount || '1') === '1' && tableJouable(t)) {
      def.capacites.push({genre: 'mana', cout: c.cout, options: [], identite: true, texte: texteForge(face, t), ...cond});
      return true;
    }
    /* La couleur choisie (« add one mana of the chosen color »), une
       quantité calculée : js/jeu/jeuMana.js les lit au moment de payer. */
    const choisie = t.Produced === 'Chosen' || t.Produced === 'Combo Chosen';
    /* « For each color among permanents you control, add one mana of that color ». */
    const parmi = (/^Special EachColorAmong_(?:Valid )?(.+)$/.exec(t.Produced || '') || [])[1];
    const n = /^\d+$/.test(t.Amount || '1') ? +(t.Amount || 1) : 1;
    const options = choisie || parmi ? [] : optionsMana(t.Produced, n);
    if ((!options.length && !choisie && !parmi) || !tableJouable(t)) return false;
    def.capacites.push({genre: 'mana', cout: c.cout, options, texte: texteForge(face, t), ...(t.RestrictValid ? {restreint: t.RestrictValid} : {}),
      ...(t.SorcerySpeed === 'True' ? {vitesse: 'rituel'} : {}),
      ...(choisie ? {choisie: true} : {}), ...(t.Produced === 'Combo Chosen' ? {combo: true} : {}), ...(/^\d+$/.test(t.Amount || '1') ? {} : {montant: t.Amount, face}),
      ...(parmi ? {couleursParmi: parmi} : {}), ...(resteEngage ? {resteEngage: true} : {}), ...cond});
    return true;
  }
  /* `Activation$ Delirium` : « activate only if… », jugé par FORGE_CONDITIONS ; une
     condition inconnue laisse la capacité écartée (js/forge/regles/forgeActivations.js). */
  if (t.Activation && !FORGE_CONDITIONS[t.Activation]) return false;
  const effet = effetForge(face, t, jetons, true);
  if (!effet) return false;
  if (t.Planeswalker === 'True') {
    if (c.loyaute == null) return false;
    def.capacites.push({genre: 'loyaute', delta: c.loyaute, effet, texte: texteForge(face, t)});
  } else def.capacites.push({genre: 'activee', cout: c.cout, effet, vitesse: t.SorcerySpeed === 'True' ? 'rituel' : null,
    unefois: !!t.ActivationLimit, ...(/^\d+$/.test(t.GameActivationLimit || '') ? {limitePartie: +t.GameActivationLimit} : {}), texte: texteForge(face, t), ...(zone ? {zone} : {}), ...(t.ActivationPhases ? {phases: t.ActivationPhases} : {}),
    ...(t.ReduceCost ? {reduit: t.ReduceCost, face} : {}), ...(t.Activation ? {activation: t.Activation} : {}),
    ...(t.ActivationGameTypes ? {jeux: t.ActivationGameTypes} : {}), ...(restrictionSort(t) ? {restr: restrictionSort(t)} : {})});
  return true;
}

/* Un déclencheur `T:`. */
function declencheurForge(def, face, t, jetons) {
  if (!FORGE_MODES[t.Mode] || !phaseConnue(t)) return false;
  /* Hors du champ, la carte écoute depuis son cimetière, la zone de
     commandement (« eminence ») ou l'exil ; « when you cycle ~ » écoute à
     travers l'instantané de la carte cyclée (js/jeu/jeuActions.js). */
  const cycle = t.Mode === 'Cycled' && /^(Hand|Graveyard)$/.test(t.TriggerZones || '');
  const zones = !t.TriggerZones || cycle ? null : t.TriggerZones.split(',').map(z => ZONES_FORGE[z.trim()]);
  if (zones && zones.some(z => !['champ', 'cimetiere', 'commandement', 'exil'].includes(z))) return false;
  const exe = forgeSousCapacite(face, t.Execute);
  const effet = effetForge(face, exe, jetons);
  if (!effet) return false;
  if (t.OptionalDecider && effet.ops[0]) effet.ops[0] = {...effet.ops[0], t: {...effet.ops[0].t, OptionalDecider: t.OptionalDecider}, declencheurFacultatif: true};
  def.capacites.push({genre: 'declenchee', ecoutes: [{evt: 'forge', t, face, uid: ++FORGE_UID}], effet, texte: texteForge(face, t),
    zones: zones && !(zones.length === 1 && zones[0] === 'champ') ? zones : null});
  return true;
}
let FORGE_UID = 0;

/* Un remplacement `R:`. Deux formes seulement, les plus courantes : la
   carte entre engagée (sauf si l'on contrôle tel terrain, ou en payant de
   la vie), ou avec des marqueurs. */
function remplacementForge(def, face, r) {
  if (entreeForge(def, face, r) || entreeSoiForge(def, face, r)) return true;
  const forme = formeRemplacement(face, r);
  if (!forme) return false;
  (def.remplacements = def.remplacements || []).push({forme, t: r, face});
  return true;
}

/* L'entrée sur le champ remplacée : engagée, ou avec des marqueurs. */
function entreeForge(def, face, r) {
  const v = /^(Card|Permanent|Creature|Land)\.Self(\+kicked)?$/.exec(r.ValidCard || '');
  if (r.Event !== 'Moved' || r.Destination !== 'Battlefield' || !v) return false;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  /* `Defined$ ReplacedCard` désigne ici le terrain lui-même : Loch Larent réutilise le nom de SVar `ETBTapped` pour son effet, que le dernier écrit l'emporte. */
  if (!w || (w.Defined !== 'Self' && w.Defined !== 'ReplacedCard') || w.ETB !== 'True') return false;
  const ent = def.entree = def.entree || {};
  /* « Enters tapped if it was played from your hand » (Fetching Garden) : seul le terrain posé l'est (js/forge/regles/forgeEntreesC.js). */
  if (r.ValidCause) {
    if (r.ValidCause !== 'LandAbility.YouCtrl' || r.Origin !== 'Hand' || w.DB !== 'Tap' || w.UnlessCost || w.SubAbility || w.ConditionCheckSVar || v[2]) return false;
    ent.siJouee = true;
    return true;
  }
  if (w.DB === 'Tap' && !v[2]) {
    ent.engagee = true;
    if (w.UnlessCost) {
      const m = /^PayLife<(\d+)>$/.exec(w.UnlessCost), r = /^Reveal<1\/([^>]+)>$/.exec(w.UnlessCost);
      if (m) ent.payeVie = +m[1]; else if (r) ent.saufRevele = descForge(r[1].replace(/\.Other$|\+Other$/, '')); else return false;
    }
    if (r.CheckSVar || w.ConditionCheckSVar) {
      const sv = face.svars[r.CheckSVar || w.ConditionCheckSVar] || '', cmp = r.SVarCompare || w.ConditionSVarCompare;
      const m = /^Count\$Valid (.+)$/.exec(sv.trim());
      if (m && /^(EQ0|LT1)$/.test(cmp)) ent.sauf = [descForge(m[1])];
      /* Toute autre condition (« unless a player has 13 or less life ») :
         engagée si elle tient, jugée à l'entrée. */
      else ent.condForge = {t: {CheckSVar: r.CheckSVar || w.ConditionCheckSVar, SVarCompare: cmp || 'GE1'}, face};
    }
    /* Une présence comptée : les terrains lents (« unless you control two or more other lands », LT2), rapides
       (GT2), à vérification (EQ0), les châteaux. Le terrain n'est pas encore sur le champ quand on la juge. */
    if (w.ConditionPresent) ent.condForge = {t: {...(ent.condForge || {}).t, ConditionPresent: w.ConditionPresent,
      ConditionCompare: w.ConditionCompare || 'GE1', ConditionZone: w.ConditionZone}, face};
    return true;
  }
  if (w.DB === 'PutCounter' && /^\d+$/.test(w.CounterNum || '1')) {
    ent.marqueurs = +(w.CounterNum || 1); ent.genre = genreMarqueur(w.CounterType); ent.siKicke = !!v[2]; return true;
  }
  return false;
}

forgeSait('repl', 'Moved');
forgeSait('param', 'Moved.ValidCard', 'Moved.Destination', 'Moved.ReplaceWith', 'Moved.ReplacementResult', 'Tap.ETB');

/* Les couleurs d'un `Colors:black,green` de jeton. */
function couleursForge(txt) {
  const k = {white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G'};
  return String(txt).split(',').map(c => k[c.trim().toLowerCase()]).filter(Boolean);
}

/* La définition d'un script lu, avec ce qui n'a pas pu être construit :
   `echecs`, l'indice de l'unité (dans l'ordre de `unitesForge()`) et la
   raison. */
function definitionDepuisScript(s, fiche, jetons) {
  if (s.faces.length > 1) return definitionAFaces(s, fiche, jetons);
  const face = s.faces[0];
  const typeLigne = forgeLigneType(face.types), ti = lisTypeLigne(typeLigne);
  const cout = coutMana(face.cout) || coutManaVide();
  /* Une étoile d'un côté, un chiffre de l'autre (Adeline) : le chiffre vaut ce qu'il dit, l'étoile se calcule. */
  const pt = /^([^/]+)\/(.+)$/.exec(face.pt || ''), moitie = v => /^-?\d+$/.test(v) ? +v : null;
  const def = {nom: fiche.nom || face.nom, cout, mv: valeurMana(cout), types: ti.types, sousTypes: ti.sousTypes, supers: ti.supers,
    couleurs: face.couleurs ? couleursForge(face.couleurs) : couleursDe(cout, {}), force: pt ? moitie(pt[1]) : null,
    endurance: pt ? moitie(pt[2]) : null, loyaute: /^\d+$/.test(face.loyaute || '') ? +face.loyaute : null, defense: /^\d+$/.test(face.defense || '') ? +face.defense : null, mots: 0, params: {},
    sort: null, capacites: [], statiques: [], entree: null, aura: null, equipe: null, kicker: null, flashback: null, cycling: null,
    jeton: !!fiche.jeton, couverture: null, coutTexte: face.cout, typeLigne, texteOracle: face.oracle.replace(/\n/g, ' // '), source: 'forge'};
  if (def.types.includes('creature') && (def.force == null || def.endurance == null)) {
    def.forceVariable = true;
    if (def.force == null) def.force = 0;
    if (def.endurance == null) def.endurance = Math.max(1, def.force);
  }
  const echecs = new Map();
  let i = 0;
  const essaie = (ok, raison) => { if (!ok) echecs.set(i, 'construction:' + raison); i++; };
  face.a.forEach(t => essaie(capaciteForge(def, face, t, jetons), forgeApi(t)));
  face.t.forEach(t => essaie(declencheurForge(def, face, t, jetons), t.Mode));
  face.s.forEach(t => {
    const st = statiqueForge(face, t, jetons);
    if (st) def.statiques.push(st);
    essaie(!!st, t.Mode);
  });
  face.r.forEach(t => essaie(remplacementForge(def, face, t), t.Event));
  hausseDeCout(def);
  face.k.forEach(k => essaie(motCleForge(def, k, face, jetons), k.split(':')[0]));
  def.kickerUtile = !!def.kicker && /Kicked|kicked/.test(JSON.stringify([face.a, face.t, face.svars]));
  capacitesImplicites(def, fiche);
  /* Une aura qui nuit à ce qu'elle enchante : l'IA la pose chez l'adversaire. */
  if (def.aura && (face.svars.AttachAILogic === 'Curse' || face.a.some(t => t.AILogic === 'Curse' || t.IsCurse === 'True'))) def.auraHostile = true;
  const c = couvertureForge(s, echecs);
  def.couverture = {lignes: c.unites.map(u => ({texte: u.texte || u.genre, etat: u.manque.length ? 'ignore' : 'compris', rates: u.manque})),
    etat: c.etat, taux: c.taux, manuel: false, directive: null, source: 'forge', manque: c.manque};
  if (def.forceVariable && c.etat === 'complete' && !def.statiques.length) def.couverture.etat = 'partielle';
  return {def, echecs};
}

/* La définition Forge d'une fiche qui porte son script (`fiche.forge`), ou
   `null`. Les jetons qu'elle crée viennent avec (`fiche.forgeJetons`). */
function definitionForge(fiche) {
  const s = lisScriptForge(fiche.forge);
  if (!s.faces.length) return null;
  return definitionDepuisScript(s, fiche, jetonsForge(fiche.forgeJetons)).def;
}

/* Les noms des jetons qu'un script crée, pour les joindre à sa fiche. */
function nomsJetonsForge(texte) {
  const n = new Set();
  for (const m of String(texte || '').matchAll(/TokenScript\$\s*([\w,]+)/g)) m[1].split(',').forEach(x => n.add(x.trim()));
  if (/\$ Investigate\b/.test(texte || '')) n.add('c_a_clue_draw');
  return [...n];
}

/* Les modes de cartes à deux faces que le moteur sait jouer : la face
   arrière d'une carte modale, partagée ou à aventure se lance ; celle d'une
   carte transformable n'est jouée que si un effet la transforme. */
const FORGE_FACES = ['Modal', 'Split', 'Adventure', 'DoubleFaced', 'Flip', 'Omen', 'Prepare', 'Meld', 'Vengeance'];

/* Une carte à deux faces : la définition de chacune, la face arrière
   rangée dans `def.dos`. La carte n'est complète que si les deux le sont,
   et que le moteur sait passer de l'une à l'autre. */
function definitionAFaces(s, fiche, jetons) {
  const av = definitionDepuisScript({faces: [s.faces[0]], mode: ''}, fiche, jetons);
  const ar = definitionDepuisScript({faces: [s.faces[1]], mode: ''}, {nom: s.faces[1].nom, jeton: fiche.jeton}, jetons);
  const def = av.def, c = def.couverture;
  const brut = JSON.stringify(s.faces.map(f => [f.a, f.t, f.svars, f.k]));
  /* Une carte transformable est jouée si quelque chose la transforme : un
     effet, le jour et la nuit, disturb, craft, ou un retour « transformed ». */
  const tenu = FORGE_FACES.includes(s.mode) && (!/^(DoubleFaced|Flip)$/.test(s.mode) || /SetState|Daybound|Nightbound|Disturb|Craft|Transformed\$ True|"Transformed":"True"/.test(brut) || s.faces[0].defense != null);
  if (tenu) { def.dos = ar.def; def.modeFaces = s.mode; portesRoom(def); }
  /* Eddie Brock, Peter Parker : on choisit leur face en les lançant, et l'une d'elles se transforme quand même en l'autre. */
  if (s.mode === 'Modal' && /"Mode":"Transform"|Mode\$ Transform/.test(brut)) def.modaleTransformable = true;
  const manque = tenu ? ar.def.couverture.manque.filter(e => !c.manque.includes(e)) : ['construction:' + (s.mode || 'faces')];
  if (c.etat === 'complete' && (manque.length || ar.def.couverture.etat !== 'complete')) c.etat = 'partielle';
  c.manque = c.manque.concat(manque);
  return av;
}
