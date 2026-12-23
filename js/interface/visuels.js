/* =====================================================================
   js/interface/visuels.js — Le visuel de chaque face, par son nom

   La table nomme une carte par la face qu'elle montre : « Insectile
   Aberration » pour un Delver of Secrets retourné, « Soldier » pour un
   jeton. Ni l'atelier ni l'archive ne rangent un verso sous son propre nom,
   et Scryfall répond par le nom complet : un index par **face** fait le
   lien — chaque face sous son nom, le nom complet et le recto sous l'image
   du recto.

   On le remplit dans l'ordre : la carte de l'atelier, l'archive, puis
   Scryfall par lots de soixante-quinze noms (plus de dix requêtes par
   seconde seraient refusées). Les jetons et les emblèmes, que la collection
   de Scryfall ne trouve pas par leur nom, se cherchent un par un, d'après
   leur couleur et leur force. L'index survit au rechargement
   (js/interface/visuelsLocaux.js), avec les images elles-mêmes.
   ===================================================================== */

/* `index` : nom normalisé d'une face → {n: adresse « normal », fam: les
   clés de toutes les faces de sa carte, vu: date}.
   `rates` : ce que Scryfall n'a pas trouvé pendant cette page, qu'on ne
   redemande pas avant le prochain chargement. */
const VISUELS = {index: new Map(), rates: new Set(), urls: new Map(), sale: false, charge: null};

const cleVisuel = nom => norm(String(nom || ''));
/* L'illustration seule, sur le même chemin du CDN de Scryfall. */
const artDe = u => String(u || '').replace(/\/(small|normal|large|png)\//, '/art_crop/');

function noteVisuel(nom, u, fam) {
  if (!nom || !u) return;
  const cle = cleVisuel(nom), e = VISUELS.index.get(cle), f = fam && fam.length > 1 ? fam : undefined;
  if (e && e.n === u && String(e.fam) === String(f)) return;
  VISUELS.index.set(cle, {...(e || {}), n: u, fam: f, sn: e && e.n === u ? e.sn : false, sa: e && e.n === u ? e.sa : false});
  VISUELS.sale = true;
}

/* Les clés d'une carte entière : son nom, et chacune de ses faces. */
const familleVisuel = (nom, faces) => [...new Set([nom, ...String(nom).split(' // '), ...(faces || [])].map(cleVisuel))];

/* Les faces d'un nom complet et leurs images : le recto prête la sienne au
   nom entier et aux faces qui n'en ont pas (cartes scindées, aventures). */
function noteFaces(nom, recto, verso) {
  if (!recto) return false;
  const faces = String(nom).split(' // '), fam = familleVisuel(nom);
  noteVisuel(nom, recto, fam);
  faces.forEach((f, i) => noteVisuel(f, i === 1 && verso ? verso : recto, fam));
  return true;
}

/* Ce que l'atelier ou l'archive sait d'un nom, sans réseau. */
function facesLocales(nom) {
  const c = typeof find === 'function' ? find(nom) : null;
  if (c && (c.imgN || c.img)) return noteFaces(c.name || nom, c.imgN || c.img, c.imgB || '');
  const m = typeof indexArchive === 'function' ? indexArchive() : null;
  const rec = m && (m.get(cleVisuel(nom)) || m.get(cleVisuel(String(nom).split(' // ')[0])));
  if (rec && rec[CH.IMG]) return noteFaces(rec[CH.NOM], CDN + 'normal/' + rec[CH.IMG], rec[CH.VERSO] ? CDN + 'normal/' + rec[CH.VERSO] : '');
  return false;
}

/* Une réponse de Scryfall, versée face par face. */
function noteScryfall(sc) {
  const faces = sc.card_faces || [], img = x => x && x.image_uris && x.image_uris.normal;
  const recto = img(sc) || img(faces[0]) || '';
  if (!recto) return;
  const fam = familleVisuel(sc.name, faces.map(f => f.name));
  noteVisuel(sc.name, recto, fam);
  faces.forEach(f => noteVisuel(f.name, img(f) || recto, fam));
  if (!faces.length) noteVisuel(String(sc.name).split(' // ')[0], recto, fam);
}

/* Les noms dont on n'a encore aucun visuel : l'atelier et l'archive
   d'abord, Scryfall pour le reste. Rend quand tout est rangé. */
async function resousVisuels(noms) {
  const reste = [...new Set(noms.filter(Boolean))].filter(n => !VISUELS.index.has(cleVisuel(n)) && !facesLocales(n) && !VISUELS.rates.has(cleVisuel(n)));
  for (let i = 0; i < reste.length; i += 75) {
    const lot = reste.slice(i, i + 75);
    try {
      const r = await fetch('https://api.scryfall.com/cards/collection', {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({identifiers: lot.map(n => ({name: String(n).split(' // ')[0]}))})});
      if (r.ok) ((await r.json()).data || []).forEach(noteScryfall);
    } catch (e) { /* hors ligne : les cadres de texte restent */ }
    lot.forEach(n => { if (!VISUELS.index.has(cleVisuel(n))) VISUELS.rates.add(cleVisuel(n)); });
    if (i + 75 < reste.length) await new Promise(ok => setTimeout(ok, 110));
  }
}

/* La requête d'un jeton : son nom exact, sa couleur, sa force et son
   endurance quand elles sont fixes. Un emblème se cherche par le nom du
   planeswalker qui le donne. */
function requeteJeton(j) {
  if (j.embleme) return `t:emblem name:"${j.embleme}"`;
  const coul = (j.couleurs || []).join('').toLowerCase() || 'c';
  const pt = Number.isInteger(j.force) && Number.isInteger(j.endurance) ? ` pow=${j.force} tou=${j.endurance}` : '';
  return `t:token !"${j.nom}" c=${coul}${pt}`;
}

/* Les jetons et les emblèmes, un par un : le plus récent qui répond à la
   requête, puis, à défaut, n'importe quel jeton de ce nom. */
async function resousJetons(jetons) {
  const reste = jetons.filter(j => j && j.nom && !VISUELS.index.has(cleVisuel(j.nom)) && !VISUELS.rates.has(cleVisuel(j.nom)));
  const vus = new Set();
  for (const j of reste) {
    const cle = cleVisuel(j.nom);
    if (vus.has(cle)) continue;
    vus.add(cle);
    const essais = j.embleme ? [requeteJeton(j)] : [requeteJeton(j), `t:token !"${j.nom}"`];
    for (const q of essais) {
      try {
        const r = await fetch('https://api.scryfall.com/cards/search?include_extras=true&order=released&dir=desc&q=' + encodeURIComponent(q));
        const sc = r.ok ? ((await r.json()).data || [])[0] : null;
        if (sc) {
          const faces = sc.card_faces || [], u = (sc.image_uris && sc.image_uris.normal) || (faces[0] && faces[0].image_uris && faces[0].image_uris.normal);
          if (u) { noteVisuel(j.nom, u); break; }
        }
      } catch (e) { break; }
      await new Promise(ok => setTimeout(ok, 110));
    }
    if (!VISUELS.index.has(cle)) VISUELS.rates.add(cle);
    await new Promise(ok => setTimeout(ok, 110));
  }
}

/* Les jetons et les emblèmes qu'une fiche peut faire naître : les scripts
   de jetons joints à son script Forge, et les emblèmes que celui-ci nomme
   (« Name$ Emblem - Karn, Living Legacy »). Lu une fois par fiche : la
   tournée des decks repasse souvent. */
const JETONS_FICHES = new Map();
function jetonsDeFiche(f) {
  if (!f) return [];
  const memo = f.nom + '|' + Object.keys(f.forgeJetons || {}).join(',') + '|' + (f.forge ? f.forge.length : 0);
  if (!JETONS_FICHES.has(memo)) JETONS_FICHES.set(memo, lisJetonsDeFiche(f));
  return JETONS_FICHES.get(memo);
}

function lisJetonsDeFiche(f) {
  const l = [];
  if (f && f.forgeJetons && Object.keys(f.forgeJetons).length && typeof jetonsForge === 'function') {
    try { Object.values(jetonsForge(f.forgeJetons)).forEach(d => l.push({nom: d.nom, couleurs: d.couleurs, force: d.force, endurance: d.endurance})); } catch (e) { /* un script illisible ne prive que de son visuel */ }
  }
  if (f && f.forge) for (const m of String(f.forge).matchAll(/Name\$ ?(Emblem - ([^|\n]+?))\s*(?:\||$)/gm)) l.push({nom: m[1].trim(), embleme: m[2].trim()});
  return l;
}
