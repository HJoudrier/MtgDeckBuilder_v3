/* =====================================================================
   js/cube/cubeVivier.js — Les cartes où un cube puise, et ce qu'elles valent

   Un cube ne garde que des noms. La carte se retrouve dans l'atelier si on la
   connaît, sinon dans l'archive : ranger cinq cents cartes entières de plus
   dans la sauvegarde locale, qui n'a que quelques mégaoctets, la remplirait
   pour des textes que l'archive porte déjà.

   La valeur d'une carte part de son rang chez EDHREC, seule mesure de l'usage
   que l'atelier ait. Il mesure le Commander, non le draft : on le corrige de ce
   qui compte à deux joueurs — un corps solide, une réponse, le vol — et de ce
   qui n'y sert pas.
   ===================================================================== */

/* Ce qui n'a rien à faire dans un booster : les cartes qui parlent du
   commandant, celles qu'on ne met pas dans un deck, et les formats à part. */
const CUBE_HORS_TEXTE = /\bcommanders?\b|\bpartner\b|choose a background|\bante\b|\bsticker|\battraction/i;
const CUBE_HORS_TYPE = /\b(?:conspiracy|plane|phenomenon|scheme|vanguard|dungeon|token|emblem|stickers|attraction|contraption|hero)\b/i;

/* La carte que porte un nom du cube : celle de l'atelier, sinon celle de
   l'archive, inscrite au passage pour que sa fiche s'ouvre. `null` si personne
   ne la connaît. */
function carteCube(nom) {
  const c = find(nom);
  if (c && !c.unknown) return c;
  const rec = recTrouve(nom);
  return rec ? carteDuCatalogue(rec) : c || null;
}

/* Une carte admise dans un cube. */
function cubeAdmet(type, texte) {
  const tf = String(type || '').split(' // ')[0];
  return !!tf && !/^basic\b/i.test(tf) && !CUBE_HORS_TYPE.test(tf) && !CUBE_HORS_TEXTE.test(String(texte || '').replace(/\([^)]*\)/g, ' '));
}

/* Ce qu'une carte vaut dans un draft, de 0 à une dizaine. */
function qualiteCube(card, rang, texte) {
  let q = rang > 0 && rang < 999999 ? Math.max(0, 10 * (1 - Math.log10(rang + 20) / Math.log10(40000))) : 2;
  if (card.isCreature) {
    q += 0.5;
    if (card.force != null && card.endurance != null)
      q += 0.5 * Math.max(-1.5, Math.min(1.5, (card.force + card.endurance) / 2 - card.cmc * 0.9));
    if (/\bflying\b|\bmenace\b|can't be blocked/.test(texte)) q += 0.4;
  }
  if (card.cats.has('interaction')) q += 1.2;
  if (card.cats.has('pioche')) q += 0.4;
  if (card.cats.has('stax')) q -= 0.7;
  if (/\bopponents\b/.test(texte)) q -= 0.5;
  if (card.cmc >= 7) q -= 1;
  return Math.max(0, q);
}

/* Le portrait d'une carte tel que le cube et le draft la lisent : sa section,
   sa paire, sa courbe, les archétypes qu'elle sert, sa valeur. Gardé sur la
   carte tant que ni elle ni l'archive ne changent. */
const CUBE_FICHES = new WeakMap();
function ficheCube(card) {
  const cle = CAT.cartes.length + '|' + card.text.length + '|' + card.cmc + '|' + (card.identity || []).join('') + '|' + card.price;
  const vu = CUBE_FICHES.get(card);
  if (vu && vu.cle === cle) return vu.f;
  const section = sectionCube(card), x = cubeTexte(card), rec = recTrouve(card.name);
  const couleurs = section === 'terrains' ? couleursTerrainCube(card) : (card.identity || []).filter(c => CUBE_COULEURS.includes(c));
  const f = {
    nom: card.name, card, section, couleurs,
    paire: couleurs.length === 2 ? pairePour(couleurs[0], couleurs[1]) : null,
    tranche: trancheCube(card.cmc), creature: !!card.isCreature,
    reponse: card.cats.has('interaction') || card.cats.has('wipe'),
    archetypes: section === 'terrains' ? [] : CUBE_PAIRES.filter(p => couleurs.every(c => p.includes(c)) && CUBE_ARCHETYPES[p].sert(card, x)),
    valeur: qualiteCube(card, rec ? rec[CH.RANG] : 0, x),
    prix: card.price || (rec && rec[CH.PRIX]) || 0
  };
  CUBE_FICHES.set(card, {cle, f});
  return f;
}

/* L'initiale de rareté d'une carte, ou rien si personne ne la connaît. */
function rareteCube(card) {
  const rec = card.rarete ? null : recTrouve(card.name);
  return card.rarete || (rec && rec[CH.RARETE]) || '';
}

/* `raretes` : les initiales admises, collées (« cu ») ; vide, toutes. */
const rareteCubeOK = (r, raretes) => !raretes || (!!r && raretes.includes(r));

/* Les cartes de la collection qui peuvent entrer dans le cube. */
function vivierCollection(o) {
  const admet = admissionCube(o), couleurs = couleursCube(o);
  return collectionCards().filter(({card, qty}) => qty > 0 && !card.unknown && !card.isToken
    && admet(card.type, card.text) && rareteCubeOK(rareteCube(card), o.raretes) && carteDansCouleurs(card, couleurs)).map(({card}) => card);
}

/* Les cartes de l'archive : analyser les trente mille prendrait une minute, et
   la plupart n'ont aucune chance. On ne bâtit que les mieux classées de chaque
   section, et de chaque paire pour les multicolores et les terrains. */
function vivierArchive(plan, o) {
  const {raretes, budget, taille} = o, admet = admissionCube(o), couleurs = couleursCube(o);
  const paquets = new Map();
  /* Un plafond large : la composition, elle, tient le budget au centime. */
  const plafond = budget > 0 ? Math.max(0.5, budget / taille * 8) : Infinity;
  for (const rec of CAT.cartes) {
    if (!rec || rec.length <= CH.LEGAL || rec[CH.NUMERIQUE] === 1) continue;
    /* Légale en Commander : ce qui écarte d'un coup les cartes pour rire et les mises. */
    if (statutLegal(rec[CH.LEGAL] || '', 'c') !== 'legale') continue;
    if (!rareteCubeOK(rec[CH.RARETE], raretes) || !admet(rec[CH.TYPE], rec[CH.TEXTE])) continue;
    const prix = rec[CH.PRIX] * multiplicateurAchat();
    if (budget > 0 && (!(prix > 0) || prix > plafond)) continue;
    const terrain = /\bland\b/i.test(String(rec[CH.TYPE]).split(' // ')[0]);
    const id = String(rec[CH.ID_COUL] || ''), prod = String(rec[CH.MANA_PROD] || '').replace('C', '');
    if (terrain && prod.length < 2 && !/search your library for an? [^.]*(?:plains|island|swamp|mountain|forest|basic)/i.test(rec[CH.TEXTE])) continue;
    /* Trois couleurs ne se draftent pas ; elles se jouent très bien quand toute carte est un terrain de n'importe laquelle. */
    if (!terrain && id.length > 2 && !plan.tout) continue;
    if (couleurs.length < 5 && !dansCouleurs((terrain ? prod : id).split(''), couleurs, terrain)) continue;
    const cle = terrain ? 'terrains' + prod : id.length > 1 ? 'multi' + id : id || 'C';
    if (!paquets.has(cle)) paquets.set(cle, []);
    paquets.get(cle).push(rec);
  }
  const out = new Set(), part = budget / taille / multiplicateurAchat();
  paquets.forEach((l, cle) => {
    const quota = plan.tout ? (cle.startsWith('multi') ? 0 : plan.tout / 5) : plan[cle] || Math.ceil((plan[cle.startsWith('multi') ? 'multi' : 'terrains'] || 0) / Math.max(1, plan.paires));
    const n = Math.max(40, quota * 8);
    l.sort((a, b) => a[CH.RANG] - b[CH.RANG]);
    l.slice(0, n).forEach(r => out.add(r));
    /* Sous un budget serré, les mieux classées sont trop chères : il en faut autant qui coûtent moins que leur part. */
    if (budget > 0) l.filter(r => r[CH.PRIX] <= part / 2).slice(0, n).forEach(r => out.add(r));
  });
  return [...out];
}
