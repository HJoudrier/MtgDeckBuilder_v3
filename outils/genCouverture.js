#!/usr/bin/env node
/* =====================================================================
   outils/genCouverture.js — Combien de cartes le moteur sait-il jouer ?

   Écrit doc/couverture-detail.md. Chaque carte d'un dépôt de Forge cloné est
   lue par `definitionForge()`, le moteur lui-même : son script seul, sans
   catalogue, pour que deux mesures se comparent. Le poids d'une carte vient
   des pages des cent premiers commandants de l'année chez EDHREC.

   Les sources de l'atelier se chargent dans un `vm` de Node, dans l'ordre
   d'index.html : bien des fichiers en enveloppent un autre, une liste tenue
   ici finirait par mentir.

   Usage : node outils/genCouverture.js <dossier res de Forge> --edhrec=<dossier>
           [--lot=F360] [--date="23 décembre 2026"] [--sortie=fichier.md]
           [--mesure=fichier.json]
   `<dossier res>` contient `cardsfolder/` et `tokenscripts/`
   (forge-gui/res dans le dépôt Card-Forge/forge). `--edhrec` désigne le
   dossier du relevé : ce qui y manque est téléchargé, ce qui y est sert tel
   quel — un dossier neuf refait donc le relevé. Derrière un mandataire, lancer
   avec NODE_USE_ENV_PROXY=1. `--lot` vaut le dernier que nomme le README, et
   `--mesure` garde l'état et les manques de chaque carte, pour comparer.
   ===================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {redigeRapport, cleNom, AUTRES} from './rapportCouverture.js';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOTE_EDHREC = 'https://json.edhrec.com/pages/commanders/';
const NB_COMMANDANTS = 100;
/* Un terrain-créature est un terrain, un artefact-créature une créature. */
const ORDRE_TYPES = ['Land', 'Creature', 'Planeswalker', 'Battle', 'Artifact', 'Enchantment', 'Instant', 'Sorcery'];

const args = process.argv.slice(2);
const opt = n => (args.find(a => a.startsWith('--' + n + '=')) || '').split('=').slice(1).join('=');
const RES = args.find(a => !a.startsWith('--'));
if (!RES || !opt('edhrec')) {
  console.error('Usage : node outils/genCouverture.js <dossier res de Forge> --edhrec=<dossier du relevé> [--lot=Fxxx] [--date=…] [--sortie=f.md] [--mesure=f.json]');
  process.exit(1);
}

/* —— Le moteur ————————————————————————————————————————————————————————————— */

/* Un document qui répond à tout sans rien faire : quelques fichiers touchent la page dès leur chargement. */
function fauxElement() {
  return new Proxy(function () {}, {
    get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} : fauxElement(),
    apply: () => fauxElement(),
    set: () => true
  });
}

function chargeMoteur() {
  const html = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8');
  const sources = [...html.matchAll(/src="(js\/[^"?]+)/g)].map(m => m[1]).filter(f => !/app\.js$|\/demarr/.test(f));
  const ctx = {
    console, performance, structuredClone, URL, TextEncoder, TextDecoder, crypto: globalThis.crypto,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, addEventListener() {},
    localStorage: {getItem: () => null, setItem() {}, removeItem() {}},
    document: fauxElement(), navigator: {language: 'fr'}, location: {search: '', href: '', hash: ''},
    fetch: () => Promise.reject(new Error('hors ligne')), matchMedia: () => ({matches: false, addEventListener() {}})
  };
  ctx.window = ctx.self = ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of sources) vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), ctx, {filename: f});
  return vm.runInContext('({definitionForge, nomsJetonsForge})', ctx);
}

function fichiers(dossier) {
  return fs.readdirSync(dossier, {recursive: true, withFileTypes: true})
    .filter(e => e.isFile() && e.name.endsWith('.txt')).map(e => path.join(e.parentPath, e.name)).sort();
}

/* L'état d'une carte et ce qui lui manque. Une lecture qui échoue arrête tout : elle fausserait la mesure en silence. */
function mesure(moteur, nom, script, jetons) {
  const siens = {};
  moteur.nomsJetonsForge(script).forEach(x => { if (jetons[x]) siens[x] = jetons[x]; });
  try {
    const c = moteur.definitionForge({nom, forge: script, forgeJetons: siens}).couverture;
    return {e: c.etat, m: [...new Set(c.manque)]};
  } catch (err) { throw new Error(nom + ' : ' + err.message, {cause: err}); }
}

function mesureToutes(res) {
  const moteur = chargeMoteur(), jetons = {}, cartes = new Map();
  fichiers(path.join(res, 'tokenscripts')).forEach(f => { jetons[path.basename(f, '.txt')] = fs.readFileSync(f, 'utf8'); });
  for (const f of fichiers(path.join(res, 'cardsfolder'))) {
    const script = fs.readFileSync(f, 'utf8'), nom = (/^Name:(.*)/m.exec(script) || [])[1];
    if (!nom) continue;
    const types = ((/^Types:(.*)/m.exec(script.split('\nALTERNATE')[0]) || [])[1] || '').split(/\s+/);
    cartes.set(nom.trim(), {
      n: nom.trim(), ...mesure(moteur, nom.trim(), script, jetons),
      t: ORDRE_TYPES.find(t => types.includes(t)) || AUTRES,
      multi: script.includes('\nAlternateMode:'), leg: types.includes('Legendary'),
      lg: (script.match(/^[ATSRK]:/gm) || []).length,
      noms: [...script.matchAll(/^Name:(.*)|FlavorName:(.*)/gm)].map(m => m[1] || m[2]),
      w: 0, ed: false
    });
  }
  return [...cartes.values()];
}

/* —— EDHREC ———————————————————————————————————————————————————————————————— */

async function pageEdhrec(dossier, fichier, page) {
  const f = path.join(dossier, fichier);
  if (!fs.existsSync(f)) {
    const r = await fetch(HOTE_EDHREC + page + '.json');
    if (!r.ok) throw new Error('EDHREC, ' + page + ' : HTTP ' + r.status);
    fs.writeFileSync(f, await r.text());
  }
  return JSON.parse(fs.readFileSync(f, 'utf8')).container.json_dict.cardlists;
}

/* Le nombre de decks qui jouent chaque carte, additionné sur les cent pages. Une carte
   citée dans plusieurs listes d'une même page n'y compte qu'une fois. */
async function poidsEdhrec(dossier) {
  fs.mkdirSync(dossier, {recursive: true});
  const poids = new Map();
  const commandants = (await pageEdhrec(dossier, 'year.json', 'year'))[0].cardviews.slice(0, NB_COMMANDANTS).map(c => c.sanitized);
  for (const s of commandants) {
    const vues = new Map();
    for (const l of await pageEdhrec(dossier, 'c_' + s + '.json', s))
      for (const c of l.cardviews) vues.set(c.name, Math.max(vues.get(c.name) || 0, c.num_decks || c.inclusion || 0));
    vues.forEach((n, nom) => poids.set(nom, (poids.get(nom) || 0) + n));
  }
  return poids;
}

/* Verser les poids sur les cartes ; rend les noms qui n'ont pas de script. Le nom
   propre passe avant celui d'une autre face ou d'une réédition rebaptisée. */
function pesePar(cartes, poids) {
  const propres = new Map(), autres = new Map(), sans = [];
  const pose = (m, k, c) => { if (!m.has(k)) m.set(k, c); };
  cartes.forEach(c => { pose(propres, cleNom(c.n), c); c.noms.forEach(n => pose(autres, cleNom(n), c)); });
  poids.forEach((w, nom) => {
    const k = cleNom(nom.split(' // ')[0]), c = propres.get(k) || autres.get(k);
    if (!c) sans.push(nom); else { c.ed = true; c.w += w; }
  });
  return sans;
}

/* —— Écrire ———————————————————————————————————————————————————————————————— */

const enClair = d => d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});

function dernierLot() {
  const l = [...fs.readFileSync(path.join(RACINE, 'README.md'), 'utf8').matchAll(/après le lot (F\d+)/g)].map(m => m[1]);
  return l.sort((a, b) => a.slice(1) - b.slice(1)).pop();
}

const cartes = mesureToutes(RES);
const poids = await poidsEdhrec(opt('edhrec'));
const sans = pesePar(cartes, poids);
const sortie = opt('sortie') || path.join(RACINE, 'doc', 'couverture-detail.md');
fs.writeFileSync(sortie, redigeRapport(cartes, {
  sans, nbEdhrec: poids.size,
  lot: opt('lot') || dernierLot(),
  date: opt('date') || enClair(new Date()),
  releve: enClair(fs.statSync(path.join(opt('edhrec'), 'year.json')).mtime),
  commit: execFileSync('git', ['-C', RES, 'rev-parse', '--short=8', 'HEAD'], {encoding: 'utf8'}).trim()
}));
if (opt('mesure')) fs.writeFileSync(opt('mesure'), JSON.stringify(Object.fromEntries(cartes.map(c => [c.n, {e: c.e, m: c.m}]))));
const etats = e => cartes.filter(c => c.e === e).length;
console.log(`${sortie} : ${cartes.length} cartes, ${etats('complete')} complètes, ${etats('partielle')} partielles, ${etats('injouable')} injouables.`);
if (sans.length) console.log('Sans script : ' + sans.join(', '));
