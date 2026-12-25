/* =====================================================================
   js/decks/decksTrouves.js — Un deck trouvé ailleurs : le montrer, le lire, l'ajouter

   Les préconstruits (js/decks/precons.js) et les decks moyens du cEDH
   (js/decks/topCedh.js) ne sont pas des decks de l'atelier : des listes qu'on
   parcourt. Les deux pages en partagent la vignette, la fenêtre et l'ajout.

   Un deck trouvé : {id, nom, illu, commandants, cartes, reserve, types}, les
   listes en paires [nom, quantité]. `types` dit la catégorie d'une carte quand
   la source la donne. Ajouté, il devient un deck externe comme un autre : il ne
   demande rien à la liste d'achats tant qu'on ne l'a pas dit sien.
   ===================================================================== */

/* Les decks ajoutés pendant la séance : leur bouton mène au deck plutôt que
   d'en faire un second. */
const TROUVES_AJOUTES = new Map();

const totalPaires = l => (l || []).reduce((n, [, q]) => n + q, 0);
const tailleTrouve = d => totalPaires(d.commandants) + totalPaires(d.cartes);

/* « 12 cartes sur 100 dans votre collection », ou rien : zéro répété sur trente
   vignettes ne dirait rien. */
const bilanTrouve = d => { const n = possedeesTrouve(d); return n ? t('trouve.bilan', {n, total: tailleTrouve(d)}) : ''; };

/* Combien de cartes de la liste sont dans la collection. */
const possedeesTrouve = d => [...d.commandants, ...d.cartes].reduce((n, [nom, q]) => n + Math.min(q, quantiteCollection(nom)), 0);

/* Ce que l'archive sait d'une carte qu'on n'a pas dans l'atelier. */
function recTrouve(nom) {
  const m = indexArchive();
  return m ? m.get(norm(nom)) || m.get(norm(frontFace(nom))) || null : null;
}

/* Les couleurs des commandants, ou rien si l'un d'eux est inconnu : une
   identité à moitié lue serait fausse. */
function couleursTrouve(noms) {
  const sel = new Set();
  for (const nom of noms) {
    const c = find(nom), rec = c && !c.unknown ? null : recTrouve(nom);
    if (c && !c.unknown) (c.identity || []).forEach(x => sel.add(x));
    else if (rec) String(rec[CH.ID_COUL] || '').split('').forEach(x => sel.add(x));
    else return [];
  }
  const l = [...sel].filter(x => 'WUBRG'.includes(x));
  return !noms.length ? [] : l.length ? ordonneMana(l).split('') : ['C'];
}

/* La clé du deck de l'atelier né de ce deck trouvé, s'il existe encore. */
function dejaAjoute(id) {
  const cle = TROUVES_AJOUTES.get(id) || cleDeckDraft(id);
  return cle && S.decks[cle] ? cle : null;
}

function boutonAjoutTrouve(id) {
  const cle = dejaAjoute(id);
  return cle ? `<button type="button" class="btn sm" data-act="ouvreTrouve" data-deck="${esc(cle)}">${t('trouve.ouvrir')}</button>`
    : `<button type="button" class="btn sm pri" data-act="ajouteTrouve" data-id="${esc(id)}">${t('trouve.ajouter')}</button>`;
}

/* La vignette : l'illustration à gauche, ce qu'est le deck à droite. `rang`
   et `lignes` changent d'une page à l'autre, le reste non. */
function vignetteTrouve({id, nom, illu, rang, couleurs, lignes}) {
  return `<article class="trouve" aria-label="${esc(nom)}">
    <div class="trouve-illu" data-illu="${esc(illu || '')}" aria-hidden="true">${rang ? `<b class="trouve-rang">${rang}</b>` : ''}</div>
    <div class="trouve-corps"><h4>${esc(nom)}</h4>
      ${couleurs && couleurs.length ? `<div class="trouve-mana" role="img" aria-label="${esc(t('decks.couleurs') + ' : ' + couleurs.join(' '))}">${couleurs.map(c => symIcon(c)).join('')}</div>` : ''}
      ${lignes.filter(Boolean).map(l => `<div class="small muted">${l}</div>`).join('')}</div>
    <div class="trouve-gestes"><button type="button" class="btn sm" data-act="voirTrouve" data-id="${esc(id)}">${t('trouve.voir')}</button>${boutonAjoutTrouve(id)}</div>
  </article>`;
}

/* La catégorie d'une carte : ce que la source en dit, sinon l'atelier, sinon
   l'archive. `null` si personne ne la connaît. */
function categorieTrouve(d, nom) {
  const c = find(nom), rec = c && !c.unknown ? null : recTrouve(nom);
  const type = (c && !c.unknown && c.type) || (rec && rec[CH.TYPE]) || (d.types && d.types.get(nom)) || '';
  return type ? mainType({type}) : null;
}

/* Les cartes rangées par catégorie. Quand presque rien n'est connu — pas
   d'archive, pas de réseau —, une seule liste vaut mieux qu'un « Autre »
   de soixante cartes. */
function groupesTrouve(d) {
  const g = new Map(), rang = GROUPES.type.rang;
  let connues = 0;
  d.cartes.forEach(([nom, q]) => {
    const k = categorieTrouve(d, nom);
    if (k) connues++;
    const cle = k || 'Autre';
    if (!g.has(cle)) g.set(cle, []);
    g.get(cle).push([nom, q]);
  });
  if (connues < d.cartes.length / 2) return [[t('trouve.cartes'), d.cartes]];
  return [...g].sort((a, b) => rang(a[0]) - rang(b[0])).map(([k, l]) => [GROUPES.type.libelle(k), l]);
}

function groupeTrouveHTML(titre, l) {
  const tri = [...l].sort((a, b) => nomAffiche(a[0]).localeCompare(nomAffiche(b[0])));
  return `<section class="trouve-groupe"><h4>${esc(titre)} <small class="muted">${totalPaires(l)}</small></h4>
    <ul>${tri.map(([nom, q]) => {
    const p = Math.min(q, quantiteCollection(nom));
    return `<li class="${p >= q ? 'acquise' : ''}"><span class="mono">${q}</span> <span data-card-name="${esc(nom)}">${esc(nomAffiche(nom))}</span>${
      p ? `<small>✓ ${p >= q ? t('trouve.possedee') : t('trouve.possedeeSur', {n: p, total: q})}</small>` : ''}</li>`;
  }).join('')}</ul></section>`;
}

/* La fenêtre qui montre la liste, et ce qu'on en possède déjà. */
function ouvreListeTrouve(d) {
  const cmd = d.commandants.length ? [[t('trouve.commandants', {n: d.commandants.length}), d.commandants]] : [];
  const res = d.reserve && d.reserve.length ? [[ANNEXES.sideboard.titre, d.reserve]] : [];
  openDialog(d.nom, `<p class="small muted">${d.aide ? esc(d.aide) + ' ' : ''}${t('trouve.bilan', {n: possedeesTrouve(d), total: tailleTrouve(d)})}</p>
    <div class="trouve-liste">${[...cmd, ...groupesTrouve(d), ...res].map(([titre, l]) => groupeTrouveHTML(titre, l)).join('')}</div>`,
  `<button type="button" class="btn" data-act="closeDialog">${t('commun.fermer')}</button>${boutonAjoutTrouve(d.id).replace('btn sm', 'btn')}`, true);
}

/* La fiche d'une carte citée par une liste : celle de l'atelier, ou une
   inconnue que l'archive puis Scryfall compléteront, comme à l'import. */
function carteCitee(nom) {
  const c = find(nom);
  if (c) return c;
  const neuve = registerCard(buildCard(nom, '—', 'Inconnu', 0, ''));
  neuve.unknown = true;
  return neuve;
}

/* Du plus étroit au plus large : le premier qui admet toutes les cartes est celui que le deck visait. */
const FORMATS_TROUVES = ['standard', 'pioneer', 'modern', 'legacy', 'vintage'];

/* Le format d'un deck trouvé. Un commandant fait un deck Commander, ou Standard
   Brawl à soixante cartes ; quarante cartes font un deck de limité. Sinon, le
   format le plus étroit qui admette les cartes dont on connaît la légalité ; sans
   rien en savoir, Standard. */
function formatTrouve(d) {
  if (d.commandants.length) return tailleTrouve(d) <= 60 ? 'standardbrawl' : 'edh';
  if (tailleTrouve(d) <= 45) return 'limite';
  const cartes = [...d.cartes, ...(d.reserve || [])].map(([n, q]) => [find(n), q]).filter(([c]) => c && !estTerrainDeBase(c));
  let juge = false;
  const convient = FORMATS_TROUVES.find(k => {
    const connus = cartes.map(([c, q]) => [statutLegal(c.legal, FORMATS[k].legal), q]).filter(([s]) => s !== null);
    if (connus.length) juge = true;
    return connus.length && connus.every(([s, q]) => s === 'legale' || (s === 'restreinte' && q <= 1));
  });
  return convient || (juge && !archiveSansFormats() ? 'vintage' : 'standard');
}

/* Les cartes que l'archive ne connaît pas se demandent à Scryfall un peu après
   l'ajout, tous decks de la séance ensemble : la demande annonce ses progrès, et
   couvrirait sinon le message qui dit où le deck est rangé. */
let minuterieTrouves = null;
function completeTrouves() {
  const noms = new Set();
  TROUVES_AJOUTES.forEach(cle => { const d = S.decks[cle]; if (d) [...d.deck.keys(), ...d.sideboard.keys()].forEach(n => { const c = find(n); if (c && c.unknown) noms.add(n); }); });
  if (noms.size && !S.enriching) completeUnknown([...noms]);
}

/* Le deck trouvé entre dans l'atelier, parmi les externes. On ne le bascule
   pas : on en ajoute souvent plusieurs à la suite. */
function ajouteTrouve(d) {
  const paires = l => { const m = new Map(); (l || []).forEach(([nom, q]) => { const c = carteCitee(nom); m.set(c.name, (m.get(c.name) || 0) + q); }); return m; };
  const deck = paires([...d.commandants, ...d.cartes]), reserve = paires(d.reserve);
  const format = formatTrouve(d);
  deck.forEach((q, nom) => {
    const n = placeEnReserve(find(nom), reserve.get(nom) || 0, q, FORMATS[format]);
    if (n) reserve.set(nom, n); else reserve.delete(nom);
  });
  const cle = creerDeck(d.nom, {format, externe: true, deck, sideboard: reserve,
    commander: d.commandants.length ? find(d.commandants[0][0]).name : null, illustration: d.illu && find(d.illu) ? find(d.illu).name : null});
  TROUVES_AJOUTES.set(d.id, cle);
  completeInconnuesDepuisArchive();
  invaliderAchats();
  renderAll();
  toast(t('trouve.ajoute', {nom: S.decks[cle].nom}));
  clearTimeout(minuterieTrouves);
  minuterieTrouves = setTimeout(completeTrouves, 3000);
  return cle;
}
