/* =====================================================================
   outils/verifLangues.js — Les deux dictionnaires se tiennent-ils ?

   node outils/verifLangues.js            le bilan
   node outils/verifLangues.js js/x.js    les textes encore écrits en dur d'un fichier

   Échoue (code 1) si une clé que le code demande manque à l'une des deux
   langues, ou si une clé n'existe que dans une seule. Signale les clés que
   personne ne demande, et compte, fichier par fichier, les textes français
   encore écrits dans le code hors commentaires : c'est la mesure de ce qui
   reste à traduire. Une clé formée à la volée — t(`onglets.${k}`) — couvre
   toutes les clés de son préfixe.
   ===================================================================== */

import fs from 'fs';
import path from 'path';
import vm from 'vm';
import {fileURLToPath} from 'url';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lis = p => fs.readFileSync(path.join(RACINE, p), 'utf8');

/* Les dictionnaires, chargés comme le navigateur les charge. */
const ctx = {VERSION_FR: {}, VERSION_EN: {}};
vm.createContext(ctx);
for (const l of ['fr', 'en']) {
  const d = path.join(RACINE, 'js/versions', l);
  for (const f of fs.readdirSync(d).sort()) vm.runInContext(fs.readFileSync(path.join(d, f), 'utf8'), ctx, {filename: f});
}
const FR = ctx.VERSION_FR, EN = ctx.VERSION_EN;

/* Ce que le code demande. */
const fichiers = fs.readdirSync(path.join(RACINE, 'js'), {recursive: true}).map(f => f.split(path.sep).join('/'))
  .filter(f => f.endsWith('.js') && !f.startsWith('versions/') && f !== 'socle/langue.js').map(f => 'js/' + f).sort();
const demandees = new Map(), prefixes = new Set();
/* Des chaînes en forme de clé qui n'en sont pas : des chemins de champs
   (`champDeck('budget.total', t(…))`) posés sur une ligne qui traduit. */
const PAS_DES_CLES = new Set(['budget.total', 'budget.perCard']);
const note = (cle, ou) => { if (!PAS_DES_CLES.has(cle) && !demandees.has(cle)) demandees.set(cle, ou); };
/* Une entrée du dictionnaire écrite en fonction peut en demander d'autres
   (« t('manaR.type.' + x) ») : les dictionnaires se lisent aussi. */
const dicos = ['fr', 'en'].flatMap(l => fs.readdirSync(path.join(RACINE, 'js/versions', l)).map(f => `js/versions/${l}/${f}`));
for (const f of [...fichiers, ...dicos, 'index.html']) {
  const s = lis(f);
  for (const m of s.matchAll(/data-t(?:-title|-aria|-placeholder)?="([^"$]+)"/g)) note(m[1], f);
  for (const m of s.matchAll(/\b(?:t|msg)\(\s*`([\w.]+)\$\{/g)) prefixes.add(m[1]);
  /* Sur une ligne qui appelle t() ou msg(), toute chaîne en forme de clé est
     une clé demandée — `t(n > 1 ? 'a.plusieurs' : 'a.un')` ; une chaîne qui
     finit par un point est un préfixe — `t('roles.' + k)`. */
  /* Une table traduite s'écrit souvent sur plusieurs lignes : son préfixe
     tombe alors loin du nom de l'appel. On la lit d'un bloc. */
  const appels = [...s.matchAll(/\b(?:tableTraduite|pairesTraduites)\([\s\S]*?\)/g)].map(m => m[0].replace(/\n/g, ' '));
  for (const ligne of [...s.split('\n'), ...appels]) {
    if (!/\b(?:t|msg|jn|tableTraduite|pairesTraduites)\(/.test(ligne)) continue;
    for (const m of ligne.matchAll(/'([a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)*\.?)'/g)) {
      const k = m[1];
      if (!k.includes('.')) continue;
      if (k.endsWith('.')) prefixes.add(k); else note(k, f);
    }
  }
}

let erreurs = 0;
const manque = (l, D) => [...demandees].filter(([k]) => !(k in D));
for (const [l, D] of [['fr', FR], ['en', EN]]) {
  const m = manque(l, D);
  if (m.length) { erreurs += m.length; console.log(`Clés absentes du dictionnaire ${l} : ${m.length}`); m.slice(0, 40).forEach(([k, f]) => console.log(`  ${k}   (${f})`)); }
}
const seules = [...Object.keys(FR).filter(k => !(k in EN)).map(k => ['fr', k]), ...Object.keys(EN).filter(k => !(k in FR)).map(k => ['en', k])];
if (seules.length) { erreurs += seules.length; console.log(`Clés d'une seule langue : ${seules.length}`); seules.slice(0, 40).forEach(([l, k]) => console.log(`  ${k}   (seulement ${l})`)); }
const inutiles = Object.keys(FR).filter(k => !demandees.has(k) && ![...prefixes].some(p => k.startsWith(p)));
if (inutiles.length) { console.log(`Clés que personne ne demande : ${inutiles.length}`); inutiles.slice(0, 20).forEach(k => console.log('  ' + k)); }

/* Les textes français encore écrits dans le code. */
const FRANCAIS = /[éèêàçùôîû]|\b(le|la|les|des|une|un|du|et|pour|avec|sans|votre|vos|cette|ce|qui|que|pas|est|sont|carte|cartes|partie|tour|aucun|aucune|en|de|au|aux|sur|par|dans|ou|se|ne|plus|tout|rien|masquer|voir|fermer|annuler|ajouter|retirer|supprimer|choisir|lancer|jouer|passer|suivant|valider|appliquer|oui|non)\b/i;
function enDur(f) {
  let s = lis(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const r = [];
  for (const m of s.matchAll(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)) {
    const txt = m[0].slice(1, -1).replace(/<[^>]+>/g, ' ').replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, ' ').trim();
    if (txt.length > 3 && FRANCAIS.test(txt) && !/^[\w-]+(\.[\w-]+)+$/.test(txt)) r.push(txt.replace(/\s+/g, ' ').slice(0, 110));
  }
  return r;
}
if (process.argv[2]) {
  enDur(process.argv[2]).forEach(x => console.log('  ' + x));
} else {
  const restes = fichiers.map(f => [f, enDur(f).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  const total = restes.reduce((s, [, n]) => s + n, 0);
  console.log(`\n${Object.keys(FR).length} clés par langue. Textes encore écrits en dur : ${total}, dans ${restes.length} fichiers.`);
  restes.slice(0, 15).forEach(([f, n]) => console.log(`  ${String(n).padStart(4)}  ${f}`));
}
process.exit(erreurs ? 1 : 0);
