/* =====================================================================
   js/cube/cubes.js — Les cubes de l'atelier

   `S.cubes` tient chaque cube sous sa clé : ses noms de cartes, celles qu'on a
   verrouillées, celles qu'on ne veut plus revoir, et les réglages qui l'ont
   composé — on le refait, on le complète, on y remplace une carte sans les
   redire. Un cube n'est pas un deck : il n'a ni format ni commandant, ne demande
   rien à la liste d'achats, et ne s'ouvre pas dans « Construire ».

   Il se sauvegarde et voyage d'un appareil à l'autre, un cube à la fois
   (`fusionneCubes()`). Ce qu'on regarde — `S.cubeVue` — et le draft en cours
   restent sur l'appareil.
   ===================================================================== */

/* Un cube, remis d'aplomb : une sauvegarde abîmée ou d'hier n'en porte pas tous les champs. */
function cubeNeuf(m) {
  m = m || {};
  const cartes = [...new Set((Array.isArray(m.cartes) ? m.cartes : []).filter(n => typeof n === 'string' && n))];
  const cubelet = m.genre === 'cubelet';
  return {
    nom: String(m.nom || 'Cube').slice(0, 80),
    /* À drafter, ou un cubelet (js/cube/cubelet.js), dont la taille est la règle. */
    genre: cubelet ? 'cubelet' : 'draft',
    sobre: m.sobre !== false,
    /* Un cube d'hier avait les cinq ; un cubelet ne les équilibre que si on l'a demandé. */
    couleurs: couleursCube(m).join(''),
    equilibre: cubelet && !!m.equilibre,
    taille: cubelet ? CUBELET_TAILLE : CUBE_TAILLES.includes(m.taille) ? m.taille : 360,
    source: m.source === 'tout' ? 'tout' : 'collection',
    budget: m.budget > 0 ? +m.budget : 0,
    raretes: String(m.raretes || '').replace(/[^curm]/g, ''),
    cartes,
    verrous: (Array.isArray(m.verrous) ? m.verrous : []).filter(n => cartes.includes(n)),
    exclues: (Array.isArray(m.exclues) ? m.exclues : []).filter(n => typeof n === 'string'),
    cree: typeof m.cree === 'number' ? m.cree : Date.now(),
    maj: typeof m.maj === 'number' ? m.maj : Date.now()
  };
}

function restaureCubes(o) {
  S.cubes = {};
  Object.entries(o || {}).forEach(([cle, m]) => { if (m && typeof m === 'object') S.cubes[cle] = cubeNeuf(m); });
}

const clesCubes = () => Object.keys(S.cubes).sort((a, b) => S.cubes[a].cree - S.cubes[b].cree);
const cubeOuvert = () => S.cubes[S.cubeVue.cle] || null;

function nomCubeLibre(base) {
  const pris = new Set(Object.values(S.cubes).map(c => c.nom.toLowerCase()));
  let nom = base;
  for (let n = 2; pris.has(nom.toLowerCase()); n++) nom = `${base} ${n}`;
  return nom;
}

function creerCube(m) {
  const cle = 'c-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  S.cubes[cle] = cubeNeuf({...m, nom: nomCubeLibre(String((m && m.nom) || '').trim() || t('cube.nomDefaut'))});
  return cle;
}

/* Un changement du cube : daté, sauvegardé. */
function toucheCube(c) {
  c.maj = Date.now();
  scheduleSave();
}

/* Verrouiller une carte, ou la rendre : refaire le cube ne touche pas aux verrouillées. */
function basculeVerrouCube(c, nom) {
  c.verrous = c.verrous.includes(nom) ? c.verrous.filter(n => n !== nom) : [...c.verrous, nom];
  toucheCube(c);
}

/* Retirer une carte, et ne plus la proposer : la voir revenir au prochain
   remplacement serait défaire le geste. */
function retireDuCube(c, nom) {
  c.cartes = c.cartes.filter(n => n !== nom);
  c.verrous = c.verrous.filter(n => n !== nom);
  if (!c.exclues.includes(nom)) c.exclues.push(nom);
  toucheCube(c);
}

/* Ajouter des cartes à la main : elles sont choisies, donc verrouillées. Rend ce qui
   est entré, et les noms que personne ne connaît. */
function ajouteAuCube(c, noms) {
  const dedans = new Set(c.cartes.map(norm)), inconnus = [];
  let ajoutees = 0, deja = 0;
  noms.forEach(n => {
    const card = carteCube(n);
    if (!card || card.unknown) { inconnus.push(n); return; }
    if (dedans.has(norm(card.name))) { deja++; return; }
    if (/^basic\b/i.test(card.type)) return;
    dedans.add(norm(card.name));
    c.cartes.push(card.name);
    c.verrous.push(card.name);
    c.exclues = c.exclues.filter(x => norm(x) !== norm(card.name));
    ajoutees++;
  });
  toucheCube(c);
  return {ajoutees, deja, inconnus};
}

/* Les cartes des cubes que l'archive ne connaît pas : elles seules entrent dans la
   sauvegarde (`snapshot()`), les autres se relisent dans l'archive. */
function cartesDeCubesARanger() {
  const noms = new Set();
  Object.values(S.cubes).forEach(c => c.cartes.forEach(n => { if (!recTrouve(n)) noms.add(norm(n)); }));
  return noms;
}

/* Composer un cube avec ses propres réglages, en gardant `gardees`. */
const composeAvec = (c, gardees, progres, plus) => composeCube({genre: c.genre, sobre: c.sobre, couleurs: c.couleurs, equilibre: c.equilibre, taille: c.taille, source: c.source, budget: c.budget, raretes: c.raretes,
  gardees, exclues: c.exclues, graine: Date.now() >>> 0, ...plus}, progres);

/* Tout refaire, sauf les cartes verrouillées. */
async function refaitCube(c, progres) {
  const r = await composeAvec(c, c.verrous, progres);
  c.cartes = [...c.verrous, ...r.noms];
  toucheCube(c);
  return r;
}

/* Remplir les places vides, sans rien ôter. */
async function completeCube(c, progres) {
  const r = await composeAvec(c, c.cartes, progres);
  c.cartes = [...c.cartes, ...r.noms];
  toucheCube(c);
  return r;
}

/* Remplacer une carte par une autre de la même section, ou n'importe laquelle si le cube n'en a pas le compte. Rend le nom de la
   nouvelle, ou `null` : le cube est alors laissé tel quel. */
async function remplaceDansCube(c, nom) {
  const card = carteCube(nom);
  const section = card && !card.unknown && planCube(c)[sectionCube(card)] ? sectionCube(card) : null;
  const r = await composeAvec(c, c.cartes.filter(n => n !== nom), undefined,
    {exclues: [...c.exclues, nom], max: 1, taille: c.taille, ...(section ? {section} : {})});
  if (!r.noms.length) return null;
  const i = c.cartes.indexOf(nom);
  if (i < 0) return null;
  c.cartes[i] = r.noms[0];
  c.verrous = c.verrous.filter(n => n !== nom);
  if (!c.exclues.includes(nom)) c.exclues.push(nom);
  toucheCube(c);
  return r.noms[0];
}

/* Ce qu'un cube contient : ses cartes par section, ce qu'on en possède, ce
   que le reste coûterait, et combien de cartes servent chaque archétype. */
function bilanCube(c) {
  const b = {sections: {}, comptes: comptesCube(), plan: planCube(c), manquantes: [], cout: 0, sansPrix: 0, inconnues: [], archetypes: {}};
  CUBE_SECTIONS.forEach(s => { b.sections[s] = []; });
  CUBE_PAIRES.forEach(p => { b.archetypes[p] = 0; });
  c.cartes.forEach(nom => {
    const card = carteCube(nom);
    if (quantiteCollection(nom) <= 0) b.manquantes.push(nom);
    if (!card || card.unknown) { b.inconnues.push(nom); return; }
    const f = ficheCube(card);
    b.sections[f.section].push(f);
    compteCarteCube(b.comptes, f);
    if (f.couleurs.length) f.archetypes.forEach(p => { b.archetypes[p]++; });
    b.cout += coutCube(f);
    if (quantiteCollection(nom) <= 0 && !(f.prix > 0)) b.sansPrix++;
  });
  b.sansPrix += b.inconnues.filter(n => quantiteCollection(n) <= 0).length;
  return b;
}
