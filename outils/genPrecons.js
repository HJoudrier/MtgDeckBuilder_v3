#!/usr/bin/env node
/* =====================================================================
   outils/genPrecons.js — Écrire donnees/precons.js, les decks vendus par Wizards

   La source est le relevé public de taw (decks_v2.json, dépôt GitHub
   « magic-preconstructed-decks-data »), près de trente mégaoctets : un par
   exemplaire de carte, avec son édition et son numéro. L'atelier n'en veut que
   les noms et les quantités, et doit les lire sans réseau : ce script garde les
   vrais decks et les écrit au plus court, chaque nom de carte une seule fois.

   Usage : node outils/genPrecons.js [decks_v2.json]
   Sans fichier, le relevé est téléchargé ; derrière un mandataire, lancer avec
   NODE_USE_ENV_PROXY=1. À relancer quand une extension sort.
   ===================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = 'https://raw.githubusercontent.com/taw/magic-preconstructed-decks-data/master/decks_v2.json';

/* Les produits qui sont des decks à jouer. Le relevé porte aussi des lots de
   cartes (Secret Lair Drop, Jumpstart, lots de terrains, coffrets) et ce qui
   n'existe que sur Arena ou Magic Online : une liste de ce qu'on garde plutôt
   que de ce qu'on écarte, pour qu'un produit nouveau ne s'invite pas seul. */
const GARDES = new Set(['Commander Deck', 'Theme Deck', 'Intro Pack', 'Welcome Deck', 'Duel Deck', 'Planeswalker Deck',
  'World Championship Deck', 'Pro Tour Deck', 'Event Deck', 'Modern Event Deck', 'Challenger Deck', 'Pioneer Challenger Deck',
  'Starter Deck', 'Enhanced Deck', 'Advanced Deck', 'Game Night Deck', 'Planechase Deck', 'Archenemy Deck', 'Starter Kit',
  'Spellslinger Starter Kit', 'Guild Kit', 'Clash Pack', 'Brawl Deck', 'Premium Deck', 'Dandan Deck']);
const BASES = new Set(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Wastes']);

async function lisSource() {
  if (process.argv[2]) return JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const r = await fetch(SOURCE);
  if (!r.ok) throw new Error('HTTP ' + r.status + ' sur ' + SOURCE);
  return r.json();
}

/* Deux impressions d'une même carte ne font qu'une ligne. */
function comptes(cartes) {
  const m = new Map();
  (cartes || []).forEach(c => m.set(c.name, (m.get(c.name) || 0) + c.count));
  return m;
}

/* La carte qui illustre un deck sans commandant : celle qu'il montre en
   premium — la vedette de la boîte —, sinon sa première carte en un seul
   exemplaire. Les terrains de base n'illustrent rien. */
function vedette(d) {
  const l = d.cards.filter(c => !BASES.has(c.name));
  return (l.find(c => c.foil) || l.find(c => c.count === 1) || l[0] || d.cards[0]).name;
}

const source = await lisSource();
const gardes = source.filter(d => GARDES.has(d.type) && d.cards.length);
/* La même liste vendue deux fois dans la même extension — l'édition
   « Collector's » d'un deck Commander — ne se montre qu'une fois. */
const vues = new Set();
const decks = gardes.map(d => ({d, cmd: comptes(d.commander), cartes: comptes(d.cards), res: comptes(d.sideboard)})).filter(x => {
  const cle = x.d.set_code + '|' + [...x.cmd, ...x.cartes].map(([n, q]) => q + n).sort().join(',');
  return !vues.has(cle) && vues.add(cle);
});
decks.sort((a, b) => b.d.release_date.localeCompare(a.d.release_date) || a.d.set_name.localeCompare(b.d.set_name) || a.d.name.localeCompare(b.d.name));

const noms = [...new Set(decks.flatMap(x => [...x.cmd.keys(), ...x.cartes.keys(), ...x.res.keys()]))].sort();
const rang = new Map(noms.map((n, i) => [n, i]));
const types = [...new Set(decks.map(x => x.d.type))].sort();
const extensions = [...new Map(decks.map(x => [x.d.set_code, x.d.set_name]))];
const rangExt = new Map(extensions.map(([c], i) => [c, i]));
/* Une liste à plat : rang du nom, quantité, rang du nom, quantité… */
const plat = m => [...m].flatMap(([n, q]) => [rang.get(n), q]);

const lignes = decks.map(({d, cmd, cartes, res}) => JSON.stringify([d.name, types.indexOf(d.type), rangExt.get(d.set_code), d.release_date,
  rang.get([...cmd.keys()][0] || vedette(d)), plat(cmd), plat(cartes), plat(res)]));
const sortie = path.join(RACINE, 'donnees/precons.js');
fs.mkdirSync(path.dirname(sortie), {recursive: true});
fs.writeFileSync(sortie, `/* Les decks vendus par Wizards. Généré par outils/genPrecons.js : ne pas l'éditer à la main.
   Source : github.com/taw/magic-preconstructed-decks-data. Lu à la demande par js/decks/precons.js.
   Un deck : [nom, rang du type, rang de l'extension, sortie, rang de la carte qui l'illustre, commandants, cartes, réserve] ;
   une liste va à plat, rang du nom puis quantité. */
var DONNEES_PRECONS = {
"types":${JSON.stringify(types)},
"extensions":${JSON.stringify(extensions)},
"noms":${JSON.stringify(noms)},
"decks":[
${lignes.join(',\n')}
]};
`);
console.log(`donnees/precons.js : ${decks.length} decks, ${extensions.length} extensions, ${noms.length} cartes, ${Math.round(fs.statSync(sortie).size / 1024)} Ko ; du ${decks[decks.length - 1].d.release_date} au ${decks[0].d.release_date}.`);
