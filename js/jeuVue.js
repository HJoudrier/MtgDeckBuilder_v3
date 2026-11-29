/* =====================================================================
   js/jeuVue.js — Ce qu'un joueur voit de la partie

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
    f: def.force, e: def.endurance, l: def.loyaute, couv: def.couverture ? def.couverture.etat : ''};
}

/* Un permanent tel qu'on le voit : ses caractéristiques du moment, son
   état, sa place dans le combat. */
function objetVue(P, o, cartes) {
  const c = car(P, o), cb = P.combat;
  if (!cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def);
  const att = cb && cb.attaquants.get(o.id);
  return {id: o.id, nom: o.def.nom, ctrl: o.ctrl, prop: o.prop, engage: o.engage, types: o.def.types,
    f: c.force, e: c.endurance, bless: o.bless, marq: {...o.marq}, att: o.att, jeton: o.jeton, cmd: o.cmd,
    mots: c.mots, malade: estCreature(o) && !o.pret && !(c.mots & MOT.CELERITE),
    attaque: att ? (att.j != null ? {j: att.j} : {pw: att.pw}) : null,
    bloque: cb && cb.bloqueurs.has(o.id) ? cb.bloqueurs.get(o.id) : null};
}

/* Une carte d'une zone publique, ou de sa propre main. */
function carteVue(P, id, cartes) {
  const o = obj(P, id);
  if (!cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def);
  return {id, nom: o.def.nom};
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
    cmd: J.commandement.map(id => carteVue(P, id, cartes)), degatsCmd: {...J.degatsCmd},
    elimine: J.elimine, raison: J.raison, pool: {...J.pool}, manuel: !!J.manuel,
    /* Le mana qui ne paie pas n'importe quoi, et ce qu'il paie (js/forgeManaRestreintB.js). */
    poolR: (J.poolR || []).map(e => ({l: e.l, pour: libelleRestriction(e.valid)}))}));
  const pile = P.pile.map(it => descriptionPile(P, it));
  /* L'élément qu'on est en train de résoudre : plus sur la pile, mais ce dont parlent les questions. */
  const resolvant = resolvantDe(P) ? descriptionPile(P, resolvantDe(P)) : null;
  P.pile.forEach(it => { if (it.sort && !cartes[it.def.nom]) cartes[it.def.nom] = ficheVue(it.def); });
  return {moi: j, tour: P.tour, etape: P.etape, actif: P.actif, joueurs, pile, resolvant,
    champ: P.champ.map(id => objetVue(P, obj(P, id), cartes)),
    main: P.joueurs[j].main.map(id => carteVue(P, id, cartes)),
    fin: P.fin ? {gagnant: P.fin.gagnant, nulle: !!P.fin.nulle, raison: P.fin.raison} : null, cartes};
}

/* Les façons de lancer qui se nomment d'un mot. Deux boutons « Lancer
   Cyclonic Rift » ne disent pas lequel surcharge : chaque variante que
   produit un `essaie()` des fichiers de lancement a ici son nom. */
const NOMS_VARIANTES = {kicker: 'kicker', rachat: 'rachat', evocation: 'évocation', folie: 'folie', suspension: 'suspension',
  morph: 'face cachée', dash: 'dash', spectacle: 'spectacle', surge: 'surge', escape: 'escape', retrace: 'retrace',
  jumpstart: 'jump-start', disturb: 'disturb', aftermath: 'aftermath', prototype: 'prototype', fuse: 'fuse',
  entwine: 'entwine', casualty: 'casualty', offspring: 'offspring', blitz: 'blitz', warp: 'warp', optionnel: 'coût facultatif',
  surcharge: 'overload', eveil: 'awaken', sneak: 'sneak', gift: 'gift', bargain: 'bargain', conspire: 'conspire',
  mayhem: 'mayhem', harmonie: 'harmonize', toile: 'web-slinging', courseLibre: 'freerunning', imminence: 'impending',
  prowl: 'prowl', cleave: 'cleave', bestow: 'bestow', airbend: 'airbend', gratuit: 'sans payer son coût',
  convertie: 'convertie', complot: 'complot'};

/* Ce qu'ajoute au nom d'un sort la façon de le lancer : la zone d'où il
   part, puis la variante. Une variante sans nom connu se nomme d'après sa
   clé plutôt que de laisser deux boutons jumeaux. */
function suffixeLancer(P, o, a) {
  const v = a.variante || '', d = o && o.def, dos = d && d.dos ? d.dos.nom : '';
  const zone = a.depuis === 'commandement' ? ' (commandant)' : a.depuis === 'cimetiere' && !v ? ' (flashback)'
    : v === 'permis' ? ` (depuis ${ZONES_DEPUIS[a.depuis]})`
    : a.depuis === 'exil' && !NOMS_VARIANTES[v] ? (o && o.warpTour != null ? ' (warp)' : ' (présage)') : '';
  if (!v || v === 'permis') return zone;
  const n = /\d+$/.exec(v), base = n ? v.slice(0, n.index) : v;
  const nomV = (v === 'choixA' || v === 'choixB') && d && d.coutsAuChoix ? d.coutsAuChoix[v === 'choixA' ? 0 : 1].texte
    : v === 'omen' || v === 'dos' || v === 'aventure' ? dos
    : v === 'prepare' ? (dos ? dos + ', préparé' : 'préparé')
    : /^(replicate|squad|multikicker)$/.test(base) && n ? `${base} ×${n[0]}`
    /* Un coût alternatif de la carte elle-même (`alt<i>`, l'indice de sa statique) : à zéro, il se dit. */
    : base === 'alt' && n && d && d.statiques && d.statiques[+n[0]] && d.statiques[+n[0]].t && d.statiques[+n[0]].t.Cost === '0' ? 'sans payer son coût'
    : base === 'alt' || base === 'altX' ? 'coût alternatif'
    : base === 'exile' && n ? `en exilant ${n[0]} carte${n[0] > 1 ? 's' : ''} bleue${n[0] > 1 ? 's' : ''}`
    : base === 'emerge' && n && obj(P, +n[0]) ? `emerge, en sacrifiant ${obj(P, +n[0]).def.nom}`
    : NOMS_VARIANTES[v] || v;
  return zone + (nomV ? ` (${nomV})` : '');
}

/* Le libellé d'une action de priorité. */
function libelleAction(P, a) {
  if (a.k === 'passer') return 'Passer';
  const o = obj(P, a.id), nom = o ? o.def.nom : '?';
  if (a.k === 'terrain') return 'Jouer ' + (a.variante === 'dos' && o ? o.def.dos.nom : nom) + (a.depuis ? ` (depuis ${ZONES_DEPUIS[a.depuis]})` : '');
  if (a.k === 'mana') return (a.sac ? 'Sacrifier ' : 'Engager ') + nom + ' : mana ' + libelleManaOption(a.option);
  if (a.k === 'manaFiltre') { const k = o && capacitesDe(P, o)[a.i]; return 'Engager ' + nom + ' : ' + ((k && k.cout.mana && k.cout.mana.sym.join('')) || '') + ' → mana'; }
  if (a.k === 'manaAutre') { const k = o && capacitesDe(P, o)[a.i]; return 'Mana : ' + nom + ' — ' + ((k && k.texte) || 'capacité de mana'); }
  if (a.k === 'reglage') return a.manuel ? 'Payer le mana à la main' : 'Payer le mana automatiquement';
  if (a.k === 'retourner') return 'Retourner ' + (o && o.vraieDef ? o.vraieDef.nom : nom);
  if (a.k === 'equiper') return 'Équiper : ' + nom;
  if (a.k === 'presager') return 'Présager ' + nom;
  if (a.k === 'comploter') return 'Comploter ' + nom;
  if (a.k === 'suspendre') return 'Suspendre ' + nom;
  if (a.k === 'lancer') return 'Lancer ' + nom + suffixeLancer(P, o, a);
  const k = o && capacitesDe(P, o)[a.i];
  return nom + ' — ' + ((k && k.texte) || 'capacité');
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
  /* Une capacité sur la pile se nomme par sa source ; `capacite` le dit à la table (js/forgeCiblesPile.js). */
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
    case 'modes': case 'x': return {...base, options: q.options.map(String)};
    case 'oui': {
      const cartes = {}, revelees = q.extra && q.extra.revelees ? q.extra.revelees.map(id => { const o = obj(P, id); if (o && !cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def); return ref(id); }) : null;
      return {...base, options: q.options.map(String), ...(revelees ? {revelees, cartes} : {})};
    }
  }
  const cartes = {};
  const opts = q.options.map(id => { const o = obj(P, id); if (o && !cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def); return ref(id); });
  /* Tout ce qui a été révélé, dont on ne peut prendre qu'une part (js/jeuRevelations.js). */
  const revelees = q.extra && q.extra.revelees ? q.extra.revelees.map(id => { const o = obj(P, id); if (o && !cartes[o.def.nom]) cartes[o.def.nom] = ficheVue(o.def); return ref(id); }) : null;
  return {...base, options: opts, cartes, ...(revelees ? {revelees} : {})};
}
