/* =====================================================================
   js/jeu/jeuVue.js — Ce qu'un joueur voit de la partie

   L'état d'une partie (`P`) sait tout : l'ordre des bibliothèques, la main
   de chacun. Un joueur humain n'en reçoit qu'une **vue** : le champ de
   bataille, la pile, les cimetières, l'exil et la zone de commandement de
   tout le monde, sa propre main, et pour le reste des nombres. Rien d'un
   objet caché d'autrui ne la traverse — ni son nom, ni son identifiant :
   les identifiants d'une bibliothèque suivent l'ordre de la liste, et une
   carte piochée garde le sien ; l'envoyer trahirait sa place.

   La vue est un objet ordinaire, sérialisable tel quel : c'est elle qui
   part vers le téléphone d'un invité, et elle que la table locale peint.
   ===================================================================== */

/* La fiche d'affichage d'une carte : ce qu'un humain lit sur elle. */
function ficheVue(def) {
  return {cout: def.coutTexte || '', type: def.typeLigne || '', texte: def.texteOracle || '',
    f: def.force, e: def.endurance, l: def.loyaute, couv: def.couverture ? def.couverture.etat : '', src: def.jeton ? '' : def.source || ''};
}

/* L'autre face d'une carte à deux faces — verso d'une carte transformable ou modale, aventure, ou recto quand c'est le verso qui est
   montré —, nommée, et sa fiche jointe à la vue : la loupe de la table peut ainsi montrer les deux. Rien d'une carte face cachée, dont
   la vraie face est un secret, ni d'une copie ou d'un jeton, dont la face n'est pas celle de la carte. */
function autreFaceDeJeu(P, o, cartes) {
  const k = o && !o.faceCachee && !o.jeton ? P.cartes[o.cid] : null, devant = k && k.def, derriere = devant && devant.dos;
  const autre = !derriere ? null : o.def === devant ? derriere : o.def === derriere ? devant : null;
  if (!autre || !autre.nom || autre.nom === o.def.nom) return null;
  if (!cartes[autre.nom]) cartes[autre.nom] = ficheVue(autre);
  return autre.nom;
}

/* Un permanent tel qu'on le voit : ses caractéristiques du moment, son
   état, sa place dans le combat. */
function objetVue(P, o, cartes) {
  const c = car(P, o), cb = P.combat;
  if (!cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def);
  const att = cb && cb.attaquants.get(o.id);
  return {id: o.id, nom: o.def.nom, dos: autreFaceDeJeu(P, o, cartes), ctrl: o.ctrl, prop: o.prop, engage: o.engage, types: o.def.types,
    f: c.force, e: c.endurance, bless: o.bless, marq: {...o.marq}, att: o.att, jeton: o.jeton, cmd: o.cmd,
    /* Ce que la partie lui a donné : ses mots-clés du moment que la carte ne porte pas d'origine. */
    mots: c.mots, gagnes: c.mots & ~(o.def.mots || 0), malade: estCreature(o) && !o.pret && !(c.mots & MOT.CELERITE),
    attaque: att ? (att.j != null ? {j: att.j} : {pw: att.pw}) : null,
    bloque: cb && cb.bloqueurs.has(o.id) ? cb.bloqueurs.get(o.id) : null,
    /* Bloqué une fois, un attaquant le reste, même si son bloqueur est mort. */
    bloquee: !!(cb && cb.bloque.has(o.id))};
}

/* Une carte d'une zone publique, ou de sa propre main. */
function carteVue(P, id, cartes) {
  const o = obj(P, id);
  if (!cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def);
  return {id, nom: o.def.nom, dos: autreFaceDeJeu(P, o, cartes)};
}

/* Le libellé d'une cible ou d'un joueur. */
function libelleRef(P, c) {
  if (c && typeof c === 'object') return c.j != null ? P.joueurs[c.j].nom : '?';
  const o = obj(P, c);
  return o ? o.def.nom : '?';
}

/* Une cible ou une source qu'on peut montrer du doigt : un joueur, ou un
   objet d'une zone publique. L'identifiant d'un objet caché ne sort pas. */
const ZONES_PUBLIQUES = ['champ', 'pile', 'cimetiere', 'exil', 'commandement'];
function refPublique(P, c) {
  if (c && typeof c === 'object') return c.j != null ? {j: c.j} : null;
  const o = c != null ? obj(P, c) : null;
  return o && ZONES_PUBLIQUES.includes(o.zone) ? {id: c} : null;
}

/* La vue du joueur `j`. */
function vue(P, j) {
  const cartes = {};
  const joueurs = P.joueurs.map(J => ({
    i: J.i, nom: J.nom, vie: J.vie, poison: J.poison, energie: J.energie || 0, main: J.main.length, bib: J.bibliotheque.length,
    cim: J.cimetiere.map(id => carteVue(P, id, cartes)), exil: J.exil.map(id => carteVue(P, id, cartes)),
    cmd: J.commandement.map(id => carteVue(P, id, cartes)), degatsCmd: {...J.degatsCmd}, seuilCmd: J.seuilCmd,
    /* Le même compte, commandant par commandant : vingt et un d'un seul font perdre, pas leur somme. */
    degatsDe: Object.entries(J.degatsCmd).map(([cid, n]) => ({nom: P.cartes[cid].nom, j: P.cartes[cid].prop, n})), marqueurs: {...J.marqueurs},
    elimine: J.elimine, raison: J.raison, pool: {...J.pool}, manuel: !!J.manuel,
    /* Le mana qui ne paie pas n'importe quoi, et ce qu'il paie (js/forge/regles/forgeManaRestreintB.js). */
    poolR: (J.poolR || []).map(e => ({l: e.l, pour: libelleRestriction(e.valid)}))}));
  const pile = P.pile.map(it => { const d = descriptionPile(P, it); if (it.sort) d.dos = autreFaceDeJeu(P, obj(P, it.id), cartes); return d; });
  /* L'élément qu'on est en train de résoudre : plus sur la pile, mais ce dont parlent les questions. */
  const resolvant = resolvantDe(P) ? descriptionPile(P, resolvantDe(P)) : null;
  P.pile.forEach(it => { if (it.sort && !cartes[it.def.nom]) cartes[it.def.nom] = ficheVue(it.def); });
  return {moi: j, commun: !!P.commun, tour: P.tour, etape: P.etape, actif: P.actif, joueurs, pile, resolvant,
    champ: P.champ.map(id => objetVue(P, obj(P, id), cartes)),
    main: P.joueurs[j].main.map(id => carteVue(P, id, cartes)),
    fin: P.fin ? {gagnant: P.fin.gagnant, nulle: !!P.fin.nulle, raison: P.fin.raison} : null, bilan: bilanDe(P), cartes};
}

/* Les façons de lancer qui se nomment d'un mot. Deux boutons « Lancer
   Cyclonic Rift » ne disent pas lequel surcharge : chaque variante que
   produit un `essaie()` des fichiers de lancement a ici son nom. */
const NOMS_VARIANTES = tableTraduite(['kicker', 'rachat', 'evocation', 'folie', 'suspension', 'morph', 'dash', 'spectacle', 'surge', 'escape', 'retrace', 'jumpstart', 'disturb', 'aftermath', 'prototype', 'fuse', 'entwine', 'casualty', 'offspring', 'blitz', 'warp', 'optionnel', 'surcharge', 'eveil', 'sneak', 'gift', 'bargain', 'conspire', 'mayhem', 'harmonie', 'toile', 'courseLibre', 'imminence', 'prowl', 'cleave', 'bestow', 'airbend', 'gratuit', 'convertie', 'complot', 'profane', 'enVie'], 'variante.');

/* Ce qu'ajoute au nom d'un sort la façon de le lancer : la zone d'où il
   part, puis la variante. Une variante sans nom connu se nomme d'après sa
   clé plutôt que de laisser deux boutons jumeaux. Le tout est un message
   codé, que l'écran de chaque joueur traduit (js/socle/langue.js). */
function suffixeLancer(P, o, a) {
  const v = a.variante || '', d = o && o.def, dos = d && d.dos ? d.dos.nom : '';
  const zone = a.depuis === 'commandement' ? msg('act.zone.commandant') : a.depuis === 'cimetiere' && !v ? msg('act.zone.flashback')
    : v === 'permis' ? msg('act.depuis', {zone: msg('zone.depuis.' + a.depuis)})
    : a.depuis === 'exil' && !(v in NOMS_VARIANTES) ? msg(o && o.warpTour != null ? 'variante.warp' : 'act.zone.presage') : '';
  if (!v || v === 'permis') return zone ? msg('act.suffixe', {z: zone}) : '';
  const n = /\d+$/.exec(v), base = n ? v.slice(0, n.index) : v;
  const nomV = /^choix[ABC]$/.test(v) && d && d.coutsAuChoix ? d.coutsAuChoix['ABC'.indexOf(v[5])].texte
    : v === 'omen' || v === 'dos' || v === 'aventure' ? dos
    : v === 'prepare' ? (dos ? msg('act.prepareNom', {nom: dos}) : msg('act.prepare'))
    : /^(replicate|squad|multikicker)$/.test(base) && n ? `${base} ×${n[0]}`
    /* Un coût alternatif de la carte elle-même (`alt<i>`, l'indice de sa statique) : à zéro, il se dit. */
    : base === 'alt' && n && d && d.statiques && d.statiques[+n[0]] && d.statiques[+n[0]].t && d.statiques[+n[0]].t.Cost === '0' ? msg('variante.gratuit')
    : base === 'alt' || base === 'altX' ? msg('act.coutAlternatif')
    : base === 'exile' && n ? msg('act.exilantBleues', {n: +n[0]})
    : base === 'emerge' && n && obj(P, +n[0]) ? msg('act.emerge', {nom: obj(P, +n[0]).def.nom})
    : v in NOMS_VARIANTES ? msg('variante.' + v) : v;
  return zone || nomV ? msg('act.suffixe', {z: zone, v: nomV}) : '';
}

/* Le libellé d'une action de priorité, en message codé : l'hôte le calcule,
   chaque joueur le lit dans sa langue. */
function libelleAction(P, a) {
  if (a.k === 'passer') return msg('act.passer');
  const o = obj(P, a.id), nom = o ? o.def.nom : '?';
  if (a.k === 'terrain') return msg('act.jouer', {nom: a.variante === 'dos' && o ? o.def.dos.nom : nom,
    suffixe: a.variante === 'cache' ? msg('act.suffixe', {z: msg('act.enTerrain')}) : a.depuis ? msg('act.suffixe', {z: msg('act.depuis', {zone: msg('zone.depuis.' + a.depuis)})}) : ''});
  if (a.k === 'mana') return msg(a.sac ? 'act.sacrifierMana' : 'act.engagerMana', {nom, mana: msg('jn.mana', {o: a.option})});
  if (a.k === 'manaFiltre') { const k = o && capacitesDe(P, o)[a.i]; return msg('act.engagerFiltre', {nom, cout: (k && k.cout.mana && k.cout.mana.sym.join('')) || ''}); }
  if (a.k === 'manaAutre') { const k = o && capacitesDe(P, o)[a.i]; return msg('act.manaAutre', {nom, texte: (k && k.texte) || msg('act.capaciteMana')}); }
  if (a.k === 'reglage') return msg(a.manuel ? 'act.payerMain' : 'act.payerAuto');
  if (a.k === 'retourner') return msg('act.retourner', {nom: o && o.vraieDef ? o.vraieDef.nom : nom});
  if (['equiper', 'presager', 'comploter', 'suspendre'].includes(a.k)) return msg('act.' + a.k, {nom});
  if (a.k === 'lancer') return msg('act.lancer', {nom, suffixe: suffixeLancer(P, o, a)});
  const k = o && capacitesDe(P, o)[a.i];
  return msg('act.capacite', {nom, texte: (k && k.texte) || msg('act.capaciteMot')});
}

/* Une question telle qu'un humain la reçoit : des libellés, des
   références, des bornes — et rien de ce que le moteur garde pour lui
   (définitions, opérations, descripteurs). Les cartes d'une recherche ne
   vont qu'au joueur qui cherche : c'est à lui seul que la question est posée. */
function questionPourUI(P, q) {
  const base = {n: q.n, q: q.q, joueur: q.joueur, min: q.min, max: q.max, multi: q.multi, texte: q.texte || '',
    source: q.source && obj(P, q.source) ? q.source : null,
    /* La carte dont il s'agit, nommée : « Le faire ? » ne dit pas quoi. */
    sourceNom: q.source && obj(P, q.source) ? obj(P, q.source).def.nom : '',
    /* La carte et la capacité qui posent la question, même si elle a déjà quitté le champ. */
    contexte: contexteQuestion(P, q)};
  /* Une capacité sur la pile se nomme par sa source ; `capacite` le dit à la table (js/forge/lecture/forgeCiblesPile.js). */
  const ref = c => (c && typeof c === 'object') ? {j: c.j, label: libelleRef(P, c)}
    : {id: c, label: libelleRef(P, c), ...(typeof capacitePile === 'function' && capacitePile(P, c) ? {capacite: true} : {})};
  switch (q.q) {
    case 'priorite': return {...base, options: q.options.map(a => ({k: a.k, id: a.id, i: a.i, depuis: a.depuis, label: libelleAction(P, a),
      ...(a.k === 'mana' ? {option: a.option} : a.k === 'reglage' ? {manuel: a.manuel} : {})}))};
    case 'cibles': return {...base, options: q.options.map(ref), aura: !!(q.extra && q.extra.aura)};
    case 'attaquants': return {...base, options: q.options.map(ref),
      defenseurs: q.extra.defenseurs.map(d => d.j != null ? {j: d.j, label: P.joueurs[d.j].nom} : {pw: d.pw, label: libelleRef(P, d.pw)})};
    case 'bloqueurs': {
      const atts = q.extra.attaquants;
      return {...base, options: q.options.map(id => ({...ref(id), legaux: atts.map((a, i) => peutBloquer(P, obj(P, id), obj(P, a)) ? i : -1).filter(i => i >= 0)})),
        attaquants: atts.map(a => ({...ref(a), menace: aMot(P, obj(P, a), MOT.MENACE)}))};
    }
    case 'mulligan': return {...base, options: q.options, mulligans: q.extra ? q.extra.n : 0};
    case 'modes': case 'x': return {...base, options: q.options.map(o => estMessage(o) ? o : String(o))};
    /* La part qu'on propose d'abord : celle que le moteur jugerait la plus utile. */
    case 'repartit': return {...base, options: q.options.map(String), defaut: q.defaut};
    case 'oui': {
      const cartes = {}, revelees = q.extra && q.extra.revelees ? q.extra.revelees.map(id => { const o = obj(P, id); if (o && !cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def); return ref(id); }) : null;
      return {...base, options: q.options.map(o => estMessage(o) ? o : String(o)), ...(revelees ? {revelees, cartes} : {})};
    }
  }
  const cartes = {};
  const opts = q.options.map(id => { const o = obj(P, id); if (o && !cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def); return ref(id); });
  /* Tout ce qui a été révélé, dont on ne peut prendre qu'une part (js/jeu/jeuRevelations.js). */
  const revelees = q.extra && q.extra.revelees ? q.extra.revelees.map(id => { const o = obj(P, id); if (o && !cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def); return ref(id); }) : null;
  return {...base, options: opts, cartes, ...(revelees ? {revelees} : {})};
}
