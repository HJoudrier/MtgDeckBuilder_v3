/* =====================================================================
   js/forge/lecture/forgeChoix.js — Les choix de Forge : une couleur, un type, une
   carte, un joueur, un nombre, un mode ; et ce qui se fait « en entrant »

   Un choix appartient à la carte qui l'a fait (`P.cartes[cid].choix`),
   comme dans Forge : « creatures of the chosen type get +1/+1 » le relit
   aussi longtemps que la carte reste (`ChosenType`, js/forge/lecture/forgeValide.js).
   Le joueur répond par une question « modes » ; le joueur automatique y
   prend ce que le moteur lui a désigné (`extra.prefere`).
   ===================================================================== */

/* Des messages codés : la question part chez un joueur qui la lit dans sa langue. */
const NOMS_COULEURS = {W: msg('couleur.W'), U: msg('couleur.U'), B: msg('couleur.B'), R: msg('couleur.R'), G: msg('couleur.G')};

/* La mémoire des choix d'une carte. */
function choixDe(P, src) {
  const k = src && P.cartes[src.cid];
  return k ? (k.choix || (k.choix = {})) : {};
}

/* Poser une question à choix unique. Rend l'indice choisi. */
function* choisitUn(P, j, options, texte, prefere, source) {
  if (options.length <= 1) return 0;
  const r = yield question(P, j, 'modes', options, {min: 1, max: 1, multi: true, texte, source,
    extra: {options: options.map(t => ({texte: t, ops: []})), prefere: prefere >= 0 ? prefere : 0}});
  const i = Array.isArray(r) ? r[0] : r;
  return i >= 0 && i < options.length ? i : 0;
}

/* Les couleurs des cartes d'un ou de plusieurs joueurs, la plus fréquente
   d'abord : ce que l'IA choisit, chez elle ou chez l'adversaire. */
function couleursFrequentes(P, joueurs) {
  const n = {W: 0, U: 0, B: 0, R: 0, G: 0};
  P.cartes.forEach(k => { if (joueurs.includes(k.prop)) k.def.couleurs.forEach(c => { if (n[c] != null) n[c]++; }); });
  return Object.keys(n).sort((a, b) => n[b] - n[a]);
}

/* Les types de créature les plus fréquents chez un joueur. */
function typesFrequents(P, j) {
  const n = new Map();
  P.cartes.forEach(k => { if (k.prop === j && k.def.types.includes('creature')) k.def.sousTypes.forEach(s => n.set(s, (n.get(s) || 0) + 1)); });
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
}

const majuscule = s => s.charAt(0).toUpperCase() + s.slice(1);

forgeEffet('ChooseColor', ['Exclude', 'Random', 'InstantSpeed', 'TwoColors', 'UpTo', 'ColorsFrom'], function* (P, t, env) {
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  /* « Choose up to two colors from among cards in your hand » (Desert Cenote) : jusqu'à deux couleurs que la main porte. */
  if (t.TwoColors === 'True') {
    const J = P.joueurs[j], dans = c => J.main.some(id => (obj(P, id).def.couleurs || []).includes(c));
    const choisies = [];
    for (let k = 0; k < 2; k++) {
      const dispo = ['W', 'U', 'B', 'R', 'G'].filter(c => !choisies.includes(c) && dans(c));
      if (!dispo.length) break;
      const i = yield* choisitUn(P, j, [...dispo.map(c => NOMS_COULEURS[c]), msg('qv.aucuneDePlus')], msg('q.couleurMain'), 0, env.ctx.source);
      if (i >= dispo.length) break;
      choisies.push(dispo[i]);
    }
    const c = choixDe(P, env.src); c.couleurs = choisies; c.couleur = choisies[0];
    return;
  }
  /* « Choose a color at random » (Gem Bazaar) : le hasard décide, pas le joueur. */
  if (t.Random === 'True') { choixDe(P, env.src).couleur = ['W', 'U', 'B', 'R', 'G'][entierHasard(P.rng, 5)]; return; }
  /* « MostProminentAttackers » : la couleur de qui attaque, l'adversaire. */
  const pourAdv = /Human|Opp|Attackers/.test(t.AILogic || '');
  const ordre = couleursFrequentes(P, pourAdv ? adversaires(P, j) : [j]);
  /* « Choose a color other than green » (les terrains Thriving) : `Exclude$`. */
  const exclus = String(t.Exclude || '').split(',').map(c => FORGE_COULEURS[majuscule(c.trim())]).filter(Boolean);
  const options = ['W', 'U', 'B', 'R', 'G'].filter(c => !exclus.includes(c));
  const i = yield* choisitUn(P, j, options.map(c => NOMS_COULEURS[c]), msg('q.choisirCouleur'), Math.max(0, options.indexOf(ordre.find(c => options.includes(c)))), env.ctx.source);
  choixDe(P, env.src).couleur = options[i];
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

forgeEffet('ChooseType', ['Type'], function* (P, t, env) {
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  /* Un type de terrain de base : celui que l'on joue le plus, ou
     l'adversaire pour une malédiction. */
  if (/Land/.test(t.Type || '')) {
    const qui = /Opp|Human|Curse/.test(t.AILogic || '') ? adversaires(P, j) : [j], n = {};
    P.cartes.forEach(k => { if (qui.includes(k.prop)) (k.def.sousTypes || []).forEach(s => { if (MANA_DES_TYPES[s]) n[s] = (n[s] || 0) + 1; }); });
    const opts = ['plains', 'island', 'swamp', 'mountain', 'forest'].sort((a, b) => (n[b] || 0) - (n[a] || 0));
    choixDe(P, env.src).type = opts[yield* choisitUn(P, j, opts.map(majuscule), msg('q.typeTerrainBase'), 0, env.ctx.source)];
    return;
  }
  const types = /Opp|Human/.test(t.AILogic || '') ? adversaires(P, j).flatMap(x => typesFrequents(P, x)) : typesFrequents(P, j);
  const options = (types.length ? types : ['human']).slice(0, 12);
  const i = yield* choisitUn(P, j, options.map(majuscule), msg('q.typeCreature'), 0, env.ctx.source);
  choixDe(P, env.src).type = options[i];
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: t => !t.Type || /^(Creature|Basic Land|Land)$/.test(t.Type)});

forgeEffet('ChoosePlayer', ['Choices'], function* (P, t, env) {
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  const cands = vivants(P).map(J => J.i).filter(x => !t.Choices || forgeValideJoueur(P, x, t.Choices, env.ctrl, env));
  if (!cands.length) return;
  /* L'IA désigne l'adversaire le plus faible. */
  const pref = cands.reduce((b, x, i) => (P.joueurs[x].vie < P.joueurs[cands[b]].vie && x !== j ? i : b), Math.max(0, cands.findIndex(x => x !== j)));
  const i = yield* choisitUn(P, j, cands.map(x => P.joueurs[x].nom), msg('q.choisirJoueur'), pref, env.ctx.source);
  choixDe(P, env.src).joueur = cands[i];
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

forgeEffet('ChooseNumber', ['Max', 'Min'], function* (P, t, env) {
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  const min = forgeNombre(P, t.Min || 0, env), max = Math.min(forgeNombre(P, t.Max || 0, env), min + 30);
  const options = Array.from({length: Math.max(1, max - min + 1)}, (_, k) => String(min + k));
  choixDe(P, env.src).nombre = min + (yield* choisitUn(P, j, options, msg('q.choisirNombre'), options.length - 1, env.ctx.source));
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

forgeEffet('ChooseCard', ['Choices', 'ChoiceZone', 'Amount', 'Mandatory', 'RememberChosen', 'MinAmount'], function* (P, t, env) {
  /* « Choose target creature card in a graveyard » (Command the Dreadhorde) : la cible est le choix. Sans `Choices$`, rien d'autre
     n'est à prendre ; redemander parmi le champ de bataille offrirait des permanents que la carte ne vise pas. */
  if (t.ValidTgts && !t.Choices) {
    const pris = ciblesForge(P, env, false).filter(x => x && x.j == null && x.id != null).map(x => x.id);
    choixDe(P, env.src).cartes = pris;
    if (t.RememberChosen === 'True') pris.forEach(id => retiensForge(env.ctx, id));
    return;
  }
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  const zone = ZONES_FORGE[t.ChoiceZone] || 'champ';
  const ids = objetsZone(P, zone).filter(o => forgeValideObjet(P, o, t.Choices || 'Card', env.src, env.ctrl, env)).map(o => o.id);
  const n = forgeNombre(P, t.Amount || 1, env);
  /* `MinAmount$ 0` : « jusqu'à N » — on peut en choisir moins. */
  const min = t.MinAmount != null ? Math.min(n, forgeNombre(P, t.MinAmount, env)) : n;
  const pris = yield* choisitCartes(P, j, ids, n, msg('qv.choisir'), 'cartes', min);
  choixDe(P, env.src).cartes = pris;
  if (t.RememberChosen === 'True') pris.forEach(id => retiensForge(env.ctx, id));
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* Un choix de mode à la résolution, fait par le joueur désigné (« target
   opponent chooses one — »). Les modes ne ciblent pas : construits
   d'avance. */
forgeEffet('GenericChoice', ['Choices', 'ShowChoice', 'TempRemember'], function* (P, t, env) {
  const j = joueursForge(P, t, env)[0];
  if (j == null) return;
  /* Un choix que sa propre condition écarte (« unlock a locked door of a Room you control », sans Room) ne se propose pas. */
  const tenus = env.op.modes.filter(m => { const t0 = m.effet.ops[0] && m.effet.ops[0].t; return !t0 || !t0.IsPresent || conditionForge(P, t0, env); });
  const modes = tenus.length ? tenus : env.op.modes;
  /* Celui qui choisit pour un adversaire prend ce qui le gêne le moins. */
  /* Un mode qu'on doit payer pour qu'il ait lieu, et qu'on ne peut pas
     payer, ne vaut rien. */
  const payable = m => {
    const t0 = m.effet.ops[0] && m.effet.ops[0].t;
    if (!t0 || t0.UnlessSwitched !== 'True') return true;
    const c = coutForge(t0.UnlessCost), autre = c && autresCout(c.cout);
    return !!c && !!planPaiement(P, j, c.cout.mana, 0) && (!autre || coutAutrePossible(P, j, {id: -1, zone: '', marq: {}}, autre));
  };
  const notes = modes.map(m => payable(m) ? scoreEffet(P, env.ctrl, m.effet, env.src) : -Infinity);
  const pref = j === env.ctrl ? notes.indexOf(Math.max(...notes)) : notes.indexOf(Math.min(...notes));
  const i = yield* choisitUn(P, j, modes.map(m => m.texte), msg('qv.choisir'), pref, env.ctx.source);
  /* Le mode choisi lit la cible d'avant le choix (« ParentTarget ») comme une sous-capacité. */
  const parent = env.op.slot != null ? env.op.slot : env.op.slotParent, ops = modes[i].effet.ops;
  yield* executeOps(P, parent == null ? ops : ops.map(o => o.slot == null && o.slotParent == null ? {...o, slotParent: parent} : o), env.ctx);
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {
  prepare(t, op) {
    op.modes = String(t.Choices || '').split(',').map(n => n.trim()).filter(Boolean).map(n => {
      const sub = forgeSousCapacite(op.face, n), effet = sub && effetForge(op.face, sub, op.jetons);
      return effet && !effet.cibles.length && !effet.modes ? {texte: texteForge(op.face, sub) || n, effet} : null;
    });
    return op.modes.length > 0 && op.modes.every(Boolean);
  }
});

/* « As ~ enters, choose… », « you may have ~ enter as a copy… » : l'effet
   se joue au moment où l'objet arrive, avant que quiconque le voie
   (js/jeu/jeuOpsB.js `metEnJeu()`). `K:ETBReplacement:Other:SVar[:Optional]`. */
function entreeForgeMotCle(def, face, jetons, reste) {
  const [genre, nom, mode, zone, valid] = reste;
  if ((genre !== 'Other' && genre !== 'Copy') || reste.length > 5 || (mode && !/^(Optional|Mandatory)$/.test(mode))) return false;
  const effet = effetForge(face, forgeSousCapacite(face, nom), jetons);
  if (!effet || effet.cibles.length || effet.modes) return false;
  /* `…:Battlefield:Creature.Other+YouCtrl` : pour les autres qui entrent
     (js/forge/regles/forgeEntrees.js). Sans zone, une condition sur soi (`Card.Self+kicked`). */
  if (zone) return zone === 'Battlefield' && !!valid && entreeAutres(def, effet, valid, mode === 'Optional');
  const ent = def.entree = def.entree || {};
  (ent.forge = ent.forge || []).push({effet, optionnel: mode === 'Optional', ...(valid ? {valid} : {})});
  return true;
}

/* Jouer les effets d'entrée d'un objet qui vient d'arriver. */
function* effetsEntree(P, no) {
  const l = no.def.entree && no.def.entree.forge;
  if (!l) return;
  for (const e of l) {
    if (e.valid && !forgeValideObjet(P, no, e.valid, no, no.ctrl, null, true)) continue;
    /* « If you attacked this turn, you may have… » : la condition se juge à l'entrée (js/forge/cartes/forgeRaresG.js). */
    if (e.si && !conditionForge(P, e.si.t, {face: e.si.face, src: no, ctrl: no.ctrl, op: {}, ctx: {cibles: [], memo: [], memoJ: []}})) continue;
    if (e.optionnel) {
      const r = yield question(P, no.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.carteLeFaire', {carte: no.def.nom}), source: no.id});
      if (r !== 1) continue;
    }
    yield* executeOps(P, e.effet.ops, {source: no.id, ctrl: no.ctrl, cibles: [], trouves: [], x: no.x || 0, evt: {t: 'entre', id: no.id}});
  }
}
