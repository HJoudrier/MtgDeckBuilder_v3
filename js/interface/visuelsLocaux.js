/* =====================================================================
   js/interface/visuelsLocaux.js — Les visuels gardés sur l'appareil, et chargés d'avance

   Chaque face des cartes de ses decks — les siens comme les decks externes —
   est téléchargée une fois, en grand et en illustration seule, et rangée
   dans IndexedDB : la table les montre sans attendre le réseau, et même
   sans lui. Une partie charge, dès son début, les visuels de tous les decks
   assis à la table, ceux des adversaires venus d'ailleurs compris, avec
   leurs jetons et leurs emblèmes ; l'hôte en envoie la liste à ses invités
   (js/table/tableLiaison.js).

   L'index (`visuels-index`) dit pour chaque face son adresse, si ses deux
   images sont là (`sn`, `sa`) et quand une partie s'en est servie (`vu`).
   Les images dorment sous `visuel:<face>:n` et `visuel:<face>:a`. Une face
   qui n'est plus dans aucun deck et qu'aucune partie n'a montrée depuis
   trente jours est oubliée.
   ===================================================================== */

const IDB_VISUELS = 'visuels-index';
const VISUELS_OUBLI = 30 * 864e5;

/* Relire l'index, une seule fois : deux appels pressés attendent la même lecture. */
function chargeVisuels() {
  if (!VISUELS.charge) VISUELS.charge = idbLire(IDB_VISUELS).then(o => {
    Object.entries(o || {}).forEach(([cle, e]) => { if (!VISUELS.index.has(cle)) VISUELS.index.set(cle, e); });
  }).catch(() => {});
  return VISUELS.charge;
}

let visuelsEcriture = null;
function sauveVisuels() {
  if (!VISUELS.sale || visuelsEcriture) return;
  visuelsEcriture = setTimeout(() => {
    visuelsEcriture = null;
    VISUELS.sale = false;
    idbEcrire(IDB_VISUELS, Object.fromEntries(VISUELS.index)).catch(() => {});
  }, 1500);
}

/* L'image gardée d'une face, si elle est déjà relue : 'n' le grand format,
   'a' l'illustration. */
function visuelLocal(nom, v) { return VISUELS.urls.get(cleVisuel(nom) + ':' + v) || null; }

/* Relire les images gardées de ces faces, et en faire des adresses que la
   page peut montrer. */
async function relisVisuels(cles) {
  for (const cle of cles) {
    const e = VISUELS.index.get(cle);
    if (!e) continue;
    for (const v of ['n', 'a']) {
      const k = cle + ':' + v;
      if (!e['s' + v] || VISUELS.urls.has(k)) continue;
      const b = await idbLire('visuel:' + k).catch(() => null);
      if (b instanceof Blob && b.size) VISUELS.urls.set(k, URL.createObjectURL(b));
      else { e['s' + v] = false; VISUELS.sale = true; }
    }
  }
}

/* Télécharger ce qui manque, quatre à la fois : le CDN de Scryfall n'a pas
   la limite de son API. Une image refusée (hors ligne, adresse morte) reste
   à télécharger la prochaine fois. */
async function telechargeVisuels(cles) {
  const taches = [];
  cles.forEach(cle => { const e = VISUELS.index.get(cle); if (e && e.n) ['n', 'a'].forEach(v => { if (!e['s' + v]) taches.push([cle, v, v === 'n' ? e.n : artDe(e.n)]); }); });
  let i = 0, echecs = 0;
  const ouvrier = async () => {
    while (i < taches.length && echecs < 8) {
      const [cle, v, u] = taches[i++];
      try {
        const r = await fetch(u, {mode: 'cors'});
        const b = r.ok ? await r.blob() : null;
        if (!b || !/^image\//.test(b.type)) { echecs++; continue; }
        await idbEcrire('visuel:' + cle + ':' + v, b);
        const e = VISUELS.index.get(cle);
        if (e) { e['s' + v] = true; VISUELS.sale = true; }
        VISUELS.urls.set(cle + ':' + v, URL.createObjectURL(b));
      } catch (e) { echecs++; }
    }
  };
  await Promise.all([ouvrier(), ouvrier(), ouvrier(), ouvrier()]);
  return taches.length;
}

/* Les faces qu'un nom recouvre, une fois l'index rempli : le deck dit
   « Delver of Secrets », la table montrera aussi « Insectile Aberration ». */
function clesDeNom(nom) {
  const l = [nom, ...String(nom).split(' // ')].map(cleVisuel).filter(c => VISUELS.index.has(c));
  return [...new Set(l.flatMap(c => VISUELS.index.get(c).fam || [c]))].filter(c => VISUELS.index.has(c));
}

/* Résoudre, relire, télécharger : tout ce que ces noms et ces jetons
   montreront. `partie` marque les faces comme vues aujourd'hui. */
async function prechargeVisuels(noms, jetons = [], partie = false) {
  await chargeVisuels();
  await resousVisuels(noms);
  await resousJetons(jetons);
  const cles = [...new Set([...noms.flatMap(clesDeNom), ...jetons.map(j => cleVisuel(j.nom)).filter(c => VISUELS.index.has(c))])];
  if (partie) cles.forEach(c => { VISUELS.index.get(c).vu = Date.now(); VISUELS.sale = true; });
  await relisVisuels(cles);
  if (typeof renduTable === 'function' && TABLE.ouverte) renduTable();
  const n = await telechargeVisuels(cles);
  sauveVisuels();
  if (n && typeof renduTable === 'function' && TABLE.ouverte) renduTable();
  return cles;
}

/* Les noms de tous ses decks, les externes compris, commandants et
   réserves avec — le deck ouvert aussi, que l'atelier tient à part. */
function nomsDesDecks() {
  const n = new Set(), verse = m => { if (m instanceof Map) for (const k of m.keys()) n.add(k); };
  [...Object.values(S.decks || {}), S].forEach(d => {
    if (!d) return;
    verse(d.deck); verse(d.sideboard);
    if (d.commander) n.add(d.commander);
  });
  return [...n];
}

/* Les visuels de ses decks, au calme : quelques secondes après le
   démarrage ou après qu'un deck a changé, une seule tournée à la fois. */
let visuelsDecksMinuterie = null, visuelsDecksEnCours = false;
function planifieVisuelsDecks(ms = 12000) {
  clearTimeout(visuelsDecksMinuterie);
  visuelsDecksMinuterie = setTimeout(async () => {
    if (visuelsDecksEnCours) return planifieVisuelsDecks(ms);
    visuelsDecksEnCours = true;
    try {
      const noms = nomsDesDecks(), fiches = noms.map(n => typeof ficheParNom === 'function' ? ficheParNom(n) : null);
      const gardes = new Set(await prechargeVisuels(noms, fiches.flatMap(jetonsDeFiche)));
      oublieVisuels(gardes);
    } finally { visuelsDecksEnCours = false; }
  }, ms);
}

/* Oublier les faces sorties de tous les decks et qu'aucune partie n'a
   montrées depuis un mois. */
function oublieVisuels(gardes) {
  const seuil = Date.now() - VISUELS_OUBLI;
  for (const [cle, e] of VISUELS.index) {
    if (gardes.has(cle) || (e.vu || 0) > seuil) continue;
    ['n', 'a'].forEach(v => { if (e['s' + v]) idbOublier('visuel:' + cle + ':' + v); const u = VISUELS.urls.get(cle + ':' + v); if (u) { URL.revokeObjectURL(u); VISUELS.urls.delete(cle + ':' + v); } });
    VISUELS.index.delete(cle);
    VISUELS.sale = true;
  }
  sauveVisuels();
}

/* Ce qu'une partie montrera : les cartes et commandants de chaque siège,
   et les jetons et emblèmes qu'ils savent créer. */
function visuelsDePartie(sources) {
  const fiches = sources.flatMap(s => s.fiches ? [...s.fiches.cartes.map(([f]) => f), ...s.fiches.commandants, ...(s.fiches.reserve || []).map(([f]) => f)] : []);
  return {noms: [...new Set(fiches.map(f => f.nom))], jetons: fiches.flatMap(jetonsDeFiche)};
}

/* Au début d'une partie, sans la retenir : ce qui est déjà gardé se relit
   tout de suite, le reste arrive pendant les premiers tours. La liste reste
   sur la table, pour les invités qui la rejoignent. */
function prechargeVisuelsTable(sources) {
  TABLE.visuels = visuelsDePartie(sources);
  prechargeVisuels(TABLE.visuels.noms, TABLE.visuels.jetons, true).catch(() => {});
}

/* Une tournée de deck après chaque sauvegarde : un deck importé, une carte
   ajoutée. La minuterie absorbe les rafales. */
scheduleSave = (g => function () { const r = g.apply(this, arguments); planifieVisuelsDecks(); return r; })(scheduleSave);
