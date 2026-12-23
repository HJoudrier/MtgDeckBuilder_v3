/* =====================================================================
   outils/rapportCouverture.js — La mise en page de doc/couverture-detail.md

   Reçoit les cartes mesurées par outils/genCouverture.js et rend le texte du
   document. Une carte : `n` son nom, `e` son état, `m` les éléments inconnus,
   `t` son type, `multi`, `leg`, `lg` les lignes de son script, `w` son poids
   chez EDHREC, `ed` si elle y figure.
   ===================================================================== */

export const AUTRES = 'Autres (Scheme, Plane, Vanguard, Attraction, Dungeon, Conspiracy…)';
const TYPES = ['Creature', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Battle', AUTRES];
const ETATS = ['complete', 'partielle', 'injouable'];

/* La mesure à laquelle le document se compare, relevée à la main avant que l'outil n'existe. */
const MESURE_AVANT = '| 25 novembre 2026, après le lot F109 | 34 482 | 30 677 (89,0 %) | 2 445 (7,1 %) | 1 360 (3,9 %) |';

const FAMILLES = {
  param: "un paramètre d'effet ou de statique", construction: 'une construction refusée', trig: 'un déclencheur',
  filtre: 'une propriété de filtre', expr: 'une quantité calculée', kw: 'un mot-clé', api: 'un effet entier',
  defini: 'une désignation', kwval: 'une valeur de mot-clé', stat: 'une statique', repl: 'un remplacement', cout: 'un morceau de coût'
};
const RESTE = 'Tout le reste';
const MECANISMES = [
  ['Alchemy (MakeCard, Seek, Draft, Empower, Spellbook…)', /MakeCard|Seek|\bDraft|Empower|Spellbook|Intensi|intensity|Specialize|Perpetual|Heist|DoubleTeam|Conjure|Boon/],
  ['Planechase (ChaosEnsues, PlaneswalkedTo, Planar Die)', /Chaos|Planeswalk(ed|)(To|From)|Planar|RollPlanar|Planeswalk\b/],
  ['Archenemy (SetInMotion, Scheme)', /SetInMotion|Scheme|Abandon/],
  ['Un-sets et attractions (Sticker, Contraption, Attraction)', /Sticker|Contraption|Attraction|kw:Visit|Sprocket|Augment|Host\b/],
  ['Conspiracy (Hidden agenda, choix au draft)', /[Aa]genda|Conspiracy/]
];
const LONGUEURS = [['0–1 ligne', 0, 1], ['2–3 lignes', 2, 3], ['4–6 lignes', 4, 6], ['7 lignes ou plus', 7, Infinity]];

/* —— Les nombres ——————————————————————————————————————————————————————————— */

const nb = k => String(k).replace(/\B(?=(\d{3})+$)/g, ' ');
const pc = (k, n, d = 1) => n ? (100 * k / n).toFixed(d).replace('.', ',') + ' %' : '–';
const entete = a => `| ${a} | Cartes | Complètes | Partielles | Injouables |\n|---|---|---|---|---|`;
const ligne = (nom, l) => `| ${nom} | ${nb(l.length)} | ` + ETATS.map(e => {
  const k = l.filter(c => c.e === e).length;
  return `${nb(k)} (${pc(k, l.length)})`;
}).join(' | ') + ' |';
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

/* Un nom sans accents, casse ni ponctuation : EDHREC et Forge ne les écrivent pas toujours pareil. */
export const cleNom = n => n.normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase().replace(/[^a-z0-9_]+/g, ' ').trim();

/* Combien de cartes par clé ; une carte ne compte qu'une fois par clé. */
function compteCartes(l, cles) {
  const r = new Map();
  l.forEach(c => new Set(cles(c)).forEach(k => r.set(k, (r.get(k) || 0) + 1)));
  return r;
}
const famillesDe = c => c.m.map(m => m.split(':')[0]);
const mecanismeDe = c => { const s = c.m.join(' '); return [(MECANISMES.find(([, r]) => r.test(s)) || [RESTE])[0]]; };

/* Les `k` éléments inconnus que portent le plus de cartes, avec trois exemples. */
function elements(l, k) {
  const d = new Map();
  [...l].sort((a, b) => compare(cleNom(a.n), cleNom(b.n))).forEach(c => c.m.forEach(m => { if (!d.has(m)) d.set(m, []); d.get(m).push(c.n); }));
  return [...d].sort((a, b) => b[1].length - a[1].length || compare(a[0], b[0])).slice(0, k)
    .map(([m, noms]) => `| \`${m}\` | ${noms.length} | ${noms.slice(0, 3).join(' ; ')} |`);
}

/* —— Les parties ——————————————————————————————————————————————————————————— */

function partieToutes(C, {lot, date, commit}) {
  const milliers = Math.floor(C.filter(c => c.e === 'complete').length / 1000) * 1000;
  return [`# Détail de la couverture : toutes les cartes, et celles d'EDHREC

Document généré par \`outils/genCouverture.js\` — ne pas l'éditer à la main.

Mesure du ${date} (dépôt Forge au commit \`${commit}\`, moteur après le lot ${lot}). Chaque carte est lue avec son script Forge
par \`definitionForge()\`, le moteur lui-même ; ce document ne compte que les cartes qui ont un script — ${nb(C.length)} cartes (les jetons, eux,
ont leurs scripts à part). Trois états :

- **complète** : tout le texte de la carte est compris et joué ;
- **partielle** : une partie du texte est jouée, le reste est ignoré — la carte reste jouable, plus faible qu'imprimée, jamais plus forte ;
- **injouable** : ce qui manque est un sort, un remplacement ou une contrepartie (« you lose life », « sacrifice… ») : y jouer sans l'avoir
  lu avantagerait le deck qui la porte, le moteur ne la joue donc pas.

« Complète » dit ce que le moteur *lit* ; les lots ont chacun joué leurs cartes, mais pas les ${nb(milliers)} une à une.

## Sur l'ensemble des cartes
`, entete(''), ligne('**Toutes les cartes**', C), `
### Depuis la mesure précédente
`, entete('Mesure'), MESURE_AVANT, ligne(`${date}, après le lot ${lot}`, C), `
### Par type de carte (un terrain d'abord, une créature ensuite, puis le premier type qui s'applique)
`, entete('Type'), ...TYPES.map(t => ligne(t, C.filter(c => c.t === t))), `
### Par structure
`, entete('Structure'), ligne('Une face', C.filter(c => !c.multi)),
  ligne('Plusieurs faces (transformables, modales, aventures…)', C.filter(c => c.multi)),
  ligne('Légendaires', C.filter(c => c.leg)), ligne('Non légendaires', C.filter(c => !c.leg)), `
### Par longueur du script (nombre de lignes de capacités, déclencheurs, statiques, remplacements et mots-clés)
`, entete('Script'), ...LONGUEURS.map(([nom, a, b]) => ligne(nom, C.filter(c => a <= c.lg && c.lg <= b)))];
}

function partieEdhrec(C, {releve, sans, nbEdhrec}) {
  const ED = C.filter(c => c.ed), manquent = ED.filter(c => c.e !== 'complete').sort((a, b) => b.w - a.w);
  const total = ED.reduce((s, c) => s + c.w, 0);
  const part = e => pc(ED.filter(c => c.e === e).reduce((s, c) => s + c.w, 0), total, 2);
  const retrouvees = sans.length ? `${nb(nbEdhrec - sans.length)}\nretrouvées par leur nom parmi les scripts de Forge (sans script : ${sans.join(', ')}).`
    : 'toutes\nretrouvées par leur nom parmi les scripts de Forge.';
  return [`
## Sur les cartes d'EDHREC

Les cartes des pages des cent premiers commandants de l'année (\`json.edhrec.com\`, relevées le ${releve}) : ${nb(nbEdhrec)} cartes distinctes, ${retrouvees} Le classement a bougé depuis la mesure de novembre (7 336 cartes) : les deux listes se
recoupent largement, sans être identiques.
`, entete(''), ligne("**Cartes d'EDHREC**", ED), ligne('Le reste du pool Forge', C.filter(c => !c.ed)), `
Pondérées par le nombre de decks qui les jouent (additionné sur ces cent pages, ${nb(total)} places de deck) :
**${part('complete')}** des places de deck sont tenues par une carte complète, ${part('partielle')} par une partielle, ${part('injouable')} par une injouable.

### Les cartes d'EDHREC, par type
`, entete('Type'), ...TYPES.map(t => [t, ED.filter(c => c.t === t)]).filter(([, l]) => l.length).map(([t, l]) => ligne(t, l)),
  ...(manquent.length ? [`
### Celles d'EDHREC qui ne sont pas complètes, de la plus jouée à la moins jouée

| Carte | État | Ce qui manque |
|---|---|---|`, ...manquent.map(c => `| ${c.n} | ${c.e} | ${c.m.map(m => '`' + m + '`').join(', ')} |`)] : [])];
}

function partieManques(C) {
  const R = C.filter(c => c.e !== 'complete'), RE = R.filter(c => c.ed);
  const seuls = l => l.filter(c => c.m.length === 1).length;
  const fa = compteCartes(R, famillesDe), fe = compteCartes(RE, famillesDe);
  const ma = compteCartes(R, mecanismeDe), me = compteCartes(RE, mecanismeDe);
  return [`
## Ce qui manque

${nb(seuls(R))} des ${nb(R.length)} cartes non complètes n'ont **qu'un seul élément** inconnu (${pc(seuls(R), R.length)}) ; parmi celles d'EDHREC,
${seuls(RE)} sur ${RE.length}.

### Par famille d'élément (nombre de cartes non complètes qui en portent au moins un)

| Famille | Toutes les cartes | Cartes d'EDHREC | Ce que c'est |
|---|---|---|---|`,
  ...[...fa].sort((a, b) => b[1] - a[1] || compare(a[0], b[0])).map(([k, v]) => `| \`${k}\` | ${nb(v)} | ${fe.get(k) || 0} | ${FAMILLES[k] || '?'} |`), `
### Par mécanisme (cartes non complètes dont au moins un élément relève du mécanisme)

Un même mécanisme apparaît dans plusieurs lignes de la liste ci-dessous (l'effet, ses paramètres, son déclencheur) : une carte compte
pour un seul mécanisme ici.

| Mécanisme | Toutes les cartes | Cartes d'EDHREC |
|---|---|---|`,
  ...[...MECANISMES.map(m => m[0]), RESTE].map(n => `| ${n} | ${nb(ma.get(n) || 0)} | ${me.get(n) || 0} |`), `
Les cartes de l'Alchemy, de Planechase, d'Archenemy, de Conspiracy et des Un-sets ne se jouent pas dans un deck Commander classique : elles font
${nb(R.length - (ma.get(RESTE) || 0))} des ${nb(R.length)} cartes non complètes, et presque rien de celles d'EDHREC.

### Les trente éléments qui bloquent le plus de cartes, toutes cartes confondues

| Élément | Cartes | Exemples |
|---|---|---|`, ...elements(R, 30)];
}

/* Le document entier. */
export function redigeRapport(C, infos) {
  return [...partieToutes(C, infos), ...partieEdhrec(C, infos), ...partieManques(C)].join('\n') + '\n';
}
