/* =====================================================================
   js/cartes/cartes.js — La base de cartes et ses index

   Une carte est un objet enrichi à mesure : bâtie par `buildCard()`, analysée,
   rangée dans `DB` et dans trois index — le nom normalisé, le nom réduit aux
   lettres, le recto d'une carte à deux faces. `find()` les interroge dans cet
   ordre, du plus strict au plus tolérant, parce qu'un import écrit les noms
   comme il veut.
   ===================================================================== */

/* Base de données & indexation */
const DB = [];
const BY_NAME = {};
const LOOSE = {};
const FRONT = {};

function norm(s) { return String(s).toLowerCase().replace(/[\u2018\u2019`]/g,"'").replace(/\s+/g,' ').trim(); }
function loose(s) { return norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,''); }

function buildCard(name, cost, type, price, text) {
  const pc = parseCost(cost);
  const card = {name, cost:cost==='—'?'':cost, type:type||'Inconnu', price:parseFloat(price)||0, text:text||'',
    cmc:pc.cmc, symbols:pc.symbols, colors:[...pc.colors]};
  const idc = new Set(card.colors);
  (card.text.match(/\{[^}]+\}/g)||[]).forEach(x => x.slice(1,-1).split('/').forEach(pp => { if ('WUBRG'.includes(pp)) idc.add(pp); }));
  if (/^basic land/i.test(card.type)) idc.clear();
  card.identity = [...idc];
  const pt = (card.text||'').match(/(?:^|\s)(\d+)\/(\d+)(?![^.]{0,40}token)/);
  card.force = pt ? +pt[1] : null;
  card.endurance = pt ? +pt[2] : null;
  card.sousTypes = ((card.type||'').split('—')[1]||'').toLowerCase().split(/\s+/).filter(Boolean);
  const tf = String(card.type).split(' // ')[0];
  card.isToken = /\btoken\b/i.test(tf);
  card.typesSort = ['creature','instant','sorcery','artifact','enchantment','planeswalker','battle','land']
    .filter(t => new RegExp(t,'i').test(tf));
  card.isCreature = /creature/i.test(tf) && !card.isToken;
  card.isLand = /land/i.test(tf) && !card.isToken;
  /* « Legendary Enchantment Creature » (The Mindskinner, les dieux de Théros),
     « Legendary Artifact Creature », « Legendary Snow Creature » : un mot
     s'intercale entre les deux, donc pas de recherche d'un seul bloc. Les
     sous-types, après le tiret, ne comptent pas. */
  const types = tf.split('—')[0];
  card.isLegendaryCreature = /\blegendary\b/i.test(types) && /\bcreature\b/i.test(types) && !card.isToken;
  return reanalyser(card);
}

/* La base intégrée ne garde qu'un résumé du texte des cartes : dès qu'une
   source officielle (Scryfall ou catalogue local) fournit le texte oracle
   complet, il remplace le résumé et l'analyse est refaite. Le drapeau
   `textFull` évite de redemander un texte déjà complet. */
function majTexteOracle(card, texte) {
  if (!card) return false;
  const t = String(texte == null ? '' : texte).replace(/\n/g, ' // ').trim();
  if (!t) return false;
  const identique = card.text === t;
  card.textFull = true;
  if (identique) return false;
  card.text = t;
  if (!/^basic land/i.test(card.type || '')) {
    const idc = new Set(card.identity && card.identity.length ? card.identity : (card.colors || []));
    (t.match(/\{[^}]+\}/g) || []).forEach(x => x.slice(1, -1).split('/')
      .forEach(pp => { if ('WUBRG'.includes(pp)) idc.add(pp); }));
    card.identity = [...idc];
  }
  reanalyser(card);
  return true;
}

function indexCard(card) {
  BY_NAME[norm(card.name)] = card;
  LOOSE[loose(card.name)] = card;
  if (card.name.includes(' // ')) {
    const f = loose(card.name.split(' // ')[0]);
    if (f && !FRONT[f]) FRONT[f] = card;
  }
}

function unindexCard(card) {
  delete BY_NAME[norm(card.name)];
  delete LOOSE[loose(card.name)];
  if (card.name.includes(' // ')) {
    const f = loose(card.name.split(' // ')[0]);
    if (FRONT[f] === card) delete FRONT[f];
  }
}

function registerCard(card) {
  const k = norm(card.name);
  if (BY_NAME[k]) return BY_NAME[k];
  DB.push(card);
  indexCard(card);
  return card;
}

function find(name) {
  if (!name) return null;
  const n = norm(name);
  const avant = n.split(' // ')[0].trim();
  return BY_NAME[n] || BY_NAME[avant] || LOOSE[loose(n)] || LOOSE[loose(avant)]
      || FRONT[loose(n)] || FRONT[loose(avant)] || null;
}

/* Une créature légendaire, une carte qui le dit (« can be your commander »), ou
   — règle de 2025 — un Véhicule ou un Vaisseau légendaire qui a force et
   endurance. La force se lit à l'appel : l'archive la pose après la création
   de la carte. */
function peutCommander(c, f = fmt()) {
  if (!c) return false;
  if (f.chef === 'peuCommune') return typeChefPauper(c) && (!c.rarete || c.rarete === 'u');
  if (f.chef === 'brawl' && !c.isToken && /^legendary\b.*\bplaneswalker\b/i.test(String(c.type || '').split(' // ')[0])) return true;
  if (c.isLegendaryCreature || /can be your commander/i.test(c.text || '')) return true;
  const tf = String(c.type || '').split(' // ')[0];
  return !c.isToken && /\blegendary\b/i.test(tf.split('—')[0]) && /\b(?:vehicle|spacecraft)\b/i.test(tf)
    && c.force != null && c.endurance != null;
}

/* En Pauper Commander : une créature, un Véhicule ou un Vaisseau peu commun,
   légendaire ou non. L'archive ne connaît la rareté que d'une édition, et c'est
   assez d'avoir été peu commune une fois : le type seul empêche de désigner, la
   rareté se signale (`legality()`). */
function typeChefPauper(c) {
  return !c.isToken && !c.isLand && /\b(?:creature|vehicle|spacecraft)\b/i.test(String(c.type || '').split(' // ')[0]);
}

/* Qu'on puisse la désigner, même si sa rareté reste à vérifier : l'étoile des tuiles. */
const peutEtreDesignee = c => peutCommander(c) || (fmt().chef === 'peuCommune' && typeChefPauper(c));

/* Le commandant du deck, si le format en a un. Un deck passé du Commander au
   Modern garde le sien en mémoire, mais n'a plus à suivre son identité. */
function commandantActif() {
  return fmt().commander && S.commander ? find(S.commander) : null;
}

function commandantsPossibles() {
  return deckEntries().map(e => e.card).filter(c => peutCommander(c));
}

/* Les commandants principaux du deck. Un seul se désigne aujourd'hui — l'étoile
   de l'onglet Deck, `S.commander` —, mais la liste en attend plusieurs : deux
   cartes liées par « Partner » commandent ensemble, et c'est ici, en un seul
   endroit, qu'elles s'ajouteraient. Tout ce qui les affiche parcourt donc une
   liste, non une carte. */
function commandantsPrincipaux() {
  const c = S.commander ? find(S.commander) : null;
  return c ? [c] : [];
}

/* Toutes les cartes du deck qui pourraient commander, les commandants
   principaux mis à part : la liste que l'onglet EDHREC affiche, cochées ou
   non. */
function commandantsSecondairesPossibles() {
  return deckEntries().map(e => e.card).filter(c => peutCommander(c) && (!S.commander || c.name !== S.commander));
}

/* Celles qu'on traite effectivement comme commandants secondaires : les autres
   ont été décochées dans l'onglet EDHREC (`S.secondairesOff`). Tout ce qui
   croise l'atelier avec EDHREC passe par ici — les statistiques demandées, les
   étiquettes des vignettes, l'empreinte de la notation. */
function commandantsSecondaires() {
  return commandantsSecondairesPossibles().filter(c => !S.secondairesOff.has(c.name));
}

function mainType(c) {
  const t = c.type.toLowerCase().split(' // ')[0];
  if (c.isToken || /\btoken\b/.test(t)) return 'Jeton';
  if (t.includes('land')) return 'Terrain';
  if (t.includes('creature')) return 'Créature';
  if (t.includes('instant')) return 'Éphémère';
  if (t.includes('sorcery')) return 'Rituel';
  if (t.includes('artifact')) return 'Artefact';
  if (t.includes('enchantment')) return 'Enchantement';
  if (t.includes('planeswalker')) return 'Planeswalker';
  return 'Autre';
}

const TYPE_ORDER = ['Créature','Éphémère','Rituel','Artefact','Enchantement','Planeswalker','Terrain','Jeton','Autre'];

/* Le nom d'un type principal à l'affichage : `mainType()` rend un identifiant
   (sa forme française d'origine), qui sert de clé aux groupes et aux tris. */
const nomType = id => t('types.' + id);

/* Une ligne de la base livrée devient une carte. Le sixième champ, facultatif,
   porte la force et l'endurance : le texte n'est qu'un résumé, et ce que
   `buildCard()` y devine se trompe dès qu'un jeton est décrit (Wurmcoil y
   lisait 3/3) ou manque tout court (Llanowar Elves) — or le moteur de jeu
   fait combattre ces nombres-là. */
function carteLivree(line) {
  const [name, cost, type, price, text, pt] = line.split('|');
  if (!name) return null;
  const card = buildCard(name, cost, type, price, text);
  const m = /^(\d+)\/(\d+)$/.exec(pt || '');
  if (m) { card.force = +m[1]; card.endurance = +m[2]; reanalyser(card); }
  return registerCard(card);
}

/* Peuplement initial */
RAW.split('\n').forEach(carteLivree);

const BUILTIN = new Set(DB.map(c => norm(c.name)));

function initBuiltin() {
  if (DB.length === 0) {
    RAW.split('\n').forEach(carteLivree);
  }
}

function frontFace(n) {
  return String(n||'').split(' // ')[0].trim();
}

function mergeInto(card, canonical) {
  const q = S.collection.get(card.name) || 0, d = S.deck.get(card.name) || 0;
  if (q) { S.collection.set(canonical.name, (S.collection.get(canonical.name) || 0) + q); deplaceDates(card.name, canonical.name); }
  if (d) S.deck.set(canonical.name, (S.deck.get(canonical.name) || 0) + d);
  S.collection.delete(card.name);
  S.collectionDates.delete(card.name);
  S.deck.delete(card.name);
  /* La réserve et l'étude portent les mêmes noms : elles suivent la fusion,
     sans quoi la carte y resterait sous un nom que la base ne connaît plus. */
  CLES_ANNEXES.forEach(cle => {
    const l = annexeListe(cle), n = l.get(card.name) || 0;
    if (!n) return;
    l.set(canonical.name, (l.get(canonical.name) || 0) + n);
    l.delete(card.name);
  });
  const i = DB.indexOf(card);
  if (i >= 0) DB.splice(i, 1);
  unindexCard(card);
  if (S.commander === card.name) S.commander = canonical.name;
  return canonical;
}

function renameCard(card, newName) {
  if (card.name === newName) return card;
  const existing = BY_NAME[norm(newName)];
  if (existing && existing !== card) return mergeInto(card, existing);
  const old = card.name;
  unindexCard(card);
  card.name = newName;
  indexCard(card);
  [S.collection, S.deck, ...CLES_ANNEXES.map(annexeListe)].forEach(m => {
    if (m.has(old)) {
      m.set(newName, (m.get(newName) || 0) + m.get(old));
      m.delete(old);
    }
  });
  if (S.commander === old) S.commander = newName;
  return card;
}
