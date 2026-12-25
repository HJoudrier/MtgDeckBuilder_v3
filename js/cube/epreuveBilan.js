/* =====================================================================
   js/cube/epreuveBilan.js — Ce qu'une épreuve retient, et ce qu'on en déduit

   Une épreuve garde ses drafts — les decks, et le score de chaque duel —, plus un
   décompte par carte. Le reste se calcule à la lecture : une couleur se juge
   contre les decks qui ne la jouent pas, car deux decks rouges face à face font
   toujours une victoire et une défaite, et n'apprennent rien du rouge.

   Les parties d'un même deck se ressemblent. Les compter comme autant d'avis
   indépendants ferait crier au déséquilibre au bout d'un draft : l'écart se
   mesure donc d'un deck à l'autre (`tauxGroupe()`).
   ===================================================================== */

function epreuveNeuve(c, reglages, graine) {
  return {date: Date.now(), graine, reglages, couleurs: c.couleurs, liste: c.cartes.slice(), arrete: false, drafts: [], cartes: {}, incompletes: {},
    parties: 0, nulles: 0, erreurs: 0, rondes: 0, premier: [0, 0], couverture: [0, 0]};
}

/* Le décompte d'une carte : decks qui la jouent, prises, somme des rangs de prise, parties où elle a été en main, dont gagnées. */
const compteCarteEpreuve = (E, nom) => E.cartes[nom] || (E.cartes[nom] = [0, 0, 0, 0, 0]);

/* Un draft fini : ses decks, ses duels à jouer, et le rang auquel chaque carte est partie. */
function noteDraftEpreuve(E, d, decks) {
  d.sieges.forEach(s => s.choix.forEach((nom, k) => { const c = compteCarteEpreuve(E, nom); c[1]++; c[2] += k % DRAFT_CARTES + 1; }));
  decks.forEach(x => x.cartes.forEach(([nom]) => { if (E.cartes[nom]) E.cartes[nom][0]++; }));
  const duels = [];
  decks.forEach((_, i) => { for (let j = i + 1; j < decks.length; j++) duels.push([i, j, 0, 0, 0]); });
  E.drafts.push({decks: decks.map(({couleurs, cartes, reserve}) => ({couleurs, cartes, reserve})), duels});
}

/* Ce que le moteur sait jouer d'un deck. Une carte qu'il joue à moitié fausse son propre chiffre : elle est nommée. */
function noteCouvertureEpreuve(E, {siege, noms}) {
  E.couverture[0] += siege.couverture.taux;
  E.couverture[1]++;
  siege.couverture.cartes.forEach(c => { E.incompletes[noms.get(c.nom) || c.nom] = c.etat; });
  siege.manquantes.forEach(n => { E.incompletes[n] = 'injouable'; });
}

/* Une partie finie. `ordre` : les decks du duel dans l'ordre des sièges ; `noms` : pour chacun, le nom que le cube donne à ses cartes. */
function notePartieEpreuve(E, P, duel, ordre, noms) {
  const f = P.fin || {};
  E.parties++;
  if (f.erreur) { E.erreurs++; return; }
  E.rondes += Math.ceil(P.tour / P.nb);
  if (f.nulle || f.gagnant == null) { E.nulles++; duel[4]++; return; }
  E.premier[0]++;
  if (f.gagnant === 0) E.premier[1]++;
  duel[ordre[f.gagnant] === duel[0] ? 2 : 3]++;
  P.cartes.forEach(k => {
    const nom = !k.jeton && k.st.piochee ? noms[k.prop].get(k.nom) : null;
    if (!nom || !E.cartes[nom]) return;
    E.cartes[nom][3]++;
    if (k.prop === f.gagnant) E.cartes[nom][4]++;
  });
}

/* Ce qu'un deck a gagné et perdu dans son draft : {v, d, nul}. */
function scoreDeckEpreuve(d, i) {
  const s = {v: 0, d: 0, nul: 0};
  d.duels.forEach(([a, b, va, vb, nul]) => {
    if (a !== i && b !== i) return;
    s.v += a === i ? va : vb; s.d += a === i ? vb : va; s.nul += nul;
  });
  return s;
}

/* Le coefficient de Student à 95 %, par degrés de liberté : avec quatre decks, la marge est large et doit se voir. */
const STUDENT_95 = [12.71, 4.30, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23];
const student95 = ddl => STUDENT_95[ddl - 1] || (ddl < 30 ? 2.1 : 2);
/* En deçà, rien ne se dit d'un groupe de decks. */
const EPREUVE_DECKS_MIN = 3;

/* Le taux de victoire d'un groupe de decks, et sa marge. `decks` : un [victoires, parties] par deck. La marge vient de l'écart d'un
   deck à l'autre, sans descendre sous celle de parties toutes indépendantes. `verdict` : fort, faible, marge, ou peu. */
function tauxGroupe(decks) {
  const l = decks.filter(x => x[1] > 0), v = l.reduce((s, x) => s + x[0], 0), n = l.reduce((s, x) => s + x[1], 0);
  if (!n) return {n: 0, taux: null, verdict: 'peu'};
  const p = v / n, m = l.length;
  let [bas, haut] = wilson(v, n);
  if (m < EPREUVE_DECKS_MIN) return {n, taux: p, verdict: 'peu'};
  const marge = student95(m - 1) * Math.sqrt(m / (m - 1) * l.reduce((s, x) => s + (x[0] - p * x[1]) ** 2, 0)) / n;
  bas = Math.max(0, Math.min(bas, p - marge)); haut = Math.min(1, Math.max(haut, p + marge));
  return {n, taux: p, bas, haut, verdict: bas > 0.5 ? 'fort' : haut < 0.5 ? 'faible' : 'marge'};
}

/* Les decks qui remplissent une condition, jugés contre ceux qui ne la remplissent pas. */
function groupeEpreuve(E, dedans) {
  const scores = [];
  let decks = 0;
  E.drafts.forEach(d => {
    const l = d.decks.map(x => dedans(x) ? [0, 0] : null);
    l.forEach(x => { if (x) decks++; });
    d.duels.forEach(([i, j, vi, vj]) => {
      if (!l[i] === !l[j]) return;
      const x = l[i] || l[j];
      x[0] += l[i] ? vi : vj; x[1] += vi + vj;
    });
    scores.push(...l.filter(Boolean));
  });
  return {decks, ...tauxGroupe(scores)};
}

/* Les couleurs en jeu : celles du cube, et celles d'une carte ajoutée à la main qu'un deck aurait suivie. */
function couleursEnJeuEpreuve(E) {
  const cube = couleursCube(E);
  return CUBE_COULEURS.filter(c => cube.includes(c) || E.drafts.some(d => d.decks.some(x => x.couleurs.includes(c))));
}

const couleursEpreuve = E => couleursEnJeuEpreuve(E).map(c => ({cle: c, couleurs: [c], ...groupeEpreuve(E, x => x.couleurs.includes(c))}));

/* Les paires du cube — une paire que personne n'a draftée est une nouvelle —, puis les decks d'une ou de trois couleurs, s'il y en a. */
function pairesEpreuve(E) {
  const cle = x => (x.couleurs.length === 2 && pairePour(...x.couleurs)) || x.couleurs.join('');
  const paires = pairesCube(couleursEnJeuEpreuve(E));
  const autres = [...new Set(E.drafts.flatMap(d => d.decks.map(cle)))].filter(k => !paires.includes(k)).sort((a, b) => a.length - b.length);
  return [...paires, ...autres].map(k => ({cle: k, couleurs: k.split(''), ...groupeEpreuve(E, x => cle(x) === k)}));
}

/* Le nombre de parties en main sous lequel le chiffre d'une carte n'est que du bruit. */
const EPREUVE_MAINS_MIN = 10;

/* Les cartes assez vues, de la meilleure à la pire. Le tri tire les petits nombres vers la moitié : neuf victoires sur dix ne passent pas devant soixante sur quatre-vingts. */
function cartesEpreuve(E) {
  return Object.entries(E.cartes).map(([nom, [decks, prises, rangs, n, v]]) => ({nom, decks, prises, rang: rangs / prises, n, taux: n ? v / n : null, note: (v + 10) / (n + 20)}))
    .filter(c => c.n >= EPREUVE_MAINS_MIN).sort((a, b) => b.note - a.note);
}

/* Les cartes qu'aucun deck n'a jouées, les dernières prises d'abord. Il faut trois drafts pour que cela veuille dire quelque chose. */
function delaisseesEpreuve(E) {
  if (E.drafts.length < 3) return [];
  return Object.entries(E.cartes).filter(([, c]) => !c[0] && c[1] >= 3).map(([nom, c]) => ({nom, prises: c[1], rang: c[2] / c[1]})).sort((a, b) => b.rang - a.rang);
}
