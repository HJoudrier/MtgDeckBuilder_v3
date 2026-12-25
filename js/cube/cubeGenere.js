/* =====================================================================
   js/cube/cubeGenere.js — Composer un cube

   Carte après carte, on sert la section la plus en retard sur son quota, et
   l'on y prend la carte dont le cube a le plus besoin : ce qu'elle vaut, plus
   ce qui manque à la courbe, aux créatures, aux réponses et aux archétypes des
   paires de cette couleur, plus ses liens avec les cartes déjà posées
   (js/cube/cubeSynergie.js). Servir les sections à tour de rôle, et non l'une
   après l'autre, partage le budget entre elles : sans quoi le blanc prendrait
   les cartes chères et le vert les restes.

   Refaire, compléter et remplacer une carte sont la même composition : des
   cartes gardées, d'autres écartées, et des places à remplir.
   ===================================================================== */

/* Ce qui manque à une cible, de -1 (deux fois trop) à 1 (tout). */
const manqueCube = (cible, compte) => cible > 0 ? Math.max(-1, (cible - compte) / cible) : 0;

/* Ce qu'une carte coûterait à acheter : rien si on l'a, zéro aussi si personne n'en sait le prix. */
const coutCube = f => quantiteCollection(f.nom) > 0 ? 0 : estimeAchat(f.prix) || 0;

/* L'état d'un cube qu'on remplit : ce que chaque section contient déjà. */
function comptesCube() {
  const c = {total: 0, sections: {}, paires: {}, terrains: {}, soutien: {}};
  /* `tout` : l'ensemble, qu'une composition libre regarde seul. */
  [...CUBE_SECTIONS, 'tout'].forEach(s => { c.sections[s] = {n: 0, creatures: 0, reponses: 0, courbe: [0, 0, 0, 0, 0, 0]}; });
  CUBE_PAIRES.forEach(p => { c.paires[p] = 0; c.terrains[p] = 0; CUBE_COULEURS.forEach(k => { if (p.includes(k)) c.soutien[p + k] = 0; }); });
  return c;
}

function compteCarteCube(c, f) {
  c.total++;
  [c.sections[f.section], c.sections.tout].forEach(s => {
    s.n++; s.courbe[f.tranche]++;
    if (f.creature) s.creatures++;
    if (f.reponse) s.reponses++;
  });
  if (f.paire) (f.section === 'terrains' ? c.terrains : c.paires)[f.paire]++;
  if (f.couleurs.length === 1 && f.section !== 'terrains') f.archetypes.forEach(p => { c.soutien[p + f.couleurs[0]]++; });
}

/* Combien de cartes une paire peut prendre dans sa section. Les terrains
   gardent quelques places à ceux qui donnent trois couleurs ou plus. */
function placesPaire(plan, section) {
  const paires = Math.max(1, plan.paires);
  return section === 'multi' ? plan.multi / paires : Math.max(1, Math.floor(plan.terrains * 0.85 / paires));
}

/* La part d'incolores d'une composition libre : ce sont les mieux classées de toutes, et un cubelet rouge en serait fait aux deux tiers. */
const CUBELET_INCOLORES = 0.2;

/* Une carte de plus dans sa paire en ferait-elle trop ? Ou, sans quotas, une incolore de plus ? */
function paireComble(f, c, plan) {
  if (plan.tout) return f.section === 'C' && c.sections.C.n >= plan.tout * CUBELET_INCOLORES;
  if (f.section !== 'multi' && f.section !== 'terrains') return false;
  if (!f.paire) return f.section === 'multi' || f.couleurs.length < 2;
  return (f.section === 'terrains' ? c.terrains : c.paires)[f.paire] >= placesPaire(plan, f.section);
}

/* Le besoin que le cube a d'une carte. */
function besoinCube(f, c, plan, cubelet) {
  const cle = plan.tout ? 'tout' : f.section, s = c.sections[cle], quota = plan[cle];
  if (f.section === 'terrains')
    return f.valeur + (f.paire ? 5 * manqueCube(placesPaire(plan, 'terrains'), c.terrains[f.paire]) : f.couleurs.length > 2 ? 1 : -3);
  let n = f.valeur + 3 * manqueCube(CUBE_COURBE[f.tranche] * quota, s.courbe[f.tranche]);
  const mc = manqueCube(CUBE_CREATURES[cle] * quota, s.creatures);
  n += f.creature ? 3 * mc : -3 * mc;
  if (f.reponse) n += 2 * manqueCube(CUBE_REPONSES[cle] * quota, s.reponses);
  if (plan.tout) return n;
  if (f.section === 'multi') n += (f.paire ? 5 * manqueCube(placesPaire(plan, 'multi'), c.paires[f.paire]) : -4) + (f.archetypes.length ? 2 : 0);
  else if (f.section !== 'C' && !cubelet) f.archetypes.forEach(p => { n += 2.2 * Math.max(0, manqueCube(CUBE_SOUTIEN * quota, c.soutien[p + f.section])); });
  return n;
}

/* Les candidates, section par section, sans celles qu'on garde ou qu'on
   écarte. L'archive se bâtit par lots, pour que la progression se peigne. */
async function candidatesCube(plan, o, progres) {
  const hors = new Set([...o.gardees, ...o.exclues].map(norm));
  const vues = new Set(), par = {}, couleurs = couleursCube(o);
  (plan.tout ? ['tout'] : CUBE_SECTIONS).forEach(s => { par[s] = []; });
  const range = card => {
    const k = norm(card.name);
    if (hors.has(k) || vues.has(k) || !card.cats || !carteDansCouleurs(card, couleurs)) return;
    vues.add(k);
    const f = ficheCube(card);
    /* Une carte possédée passe devant sa pareille à acheter. */
    par[plan.tout ? 'tout' : f.section].push({f, cout: coutCube(f), possedee: quantiteCollection(card.name) > 0});
  };
  vivierCollection(o).forEach(range);
  if (o.source === 'tout') {
    const recs = vivierArchive(plan, o);
    for (let i = 0; i < recs.length; i++) {
      range(getCardOrAnalyzedRec(recs[i]));
      if (i % 250 === 249) { progres(t('cube.prog.vivier'), i + 1, recs.length); await genAttente(); }
    }
  }
  return par;
}

/* La meilleure candidate d'une section, ou `null`. `reste` : ce que le budget
   laisse, `places` : ce qu'il reste à remplir. Une carte ne prend pas plus de
   quatre parts du budget restant, et laisse toujours de quoi remplir les
   autres places au prix des moins chères (`plancher`). */
function meilleureCube(liste, c, plan, {budget, reste, places, plancher, st, strict, cubelet, liens}) {
  const plafond = budget > 0 ? Math.max(0, Math.min(reste - (places - 1) * plancher, Math.max(plancher, reste / Math.max(1, places) * 4))) : Infinity;
  const voisines = new Map();
  let mieux = null, note = -Infinity;
  for (const e of liste) {
    if (e.pris || e.cout > plafond || (budget > 0 && !e.possedee && !(e.cout > 0))) continue;
    if (strict && paireComble(e.f, c, plan)) continue;
    const cle = e.f.couleurs.join('');
    if (!voisines.has(cle)) voisines.set(cle, voisinesCube(liens, e.f));
    const n = besoinCube(e.f, c, plan, cubelet) + noteLiensCube(liens, e.f, voisines.get(cle)) + (e.possedee ? 0.6 : 0) + tireHasard(st) * 1.2;
    if (n > note) { note = n; mieux = e; }
  }
  return mieux;
}

/* Ce que coûte une place au plus juste : la moyenne des moins chères de chaque
   section, un peu relevée — toutes ne conviendront pas. */
function plancherCube(par, plan) {
  let somme = 0, n = 0;
  Object.keys(par).forEach(s => par[s].map(e => e.cout).filter((x, i) => x > 0 || par[s][i].possedee).sort((a, b) => a - b)
    .slice(0, plan[s] || 0).forEach(x => { somme += x; n++; }));
  return n ? somme / n * 1.4 : 0;
}

/* Composer. `o` : {genre ('cubelet' ou rien), sobre, couleurs (« WUB »), equilibre, taille, source ('collection' ou 'tout'), budget (0 : sans
   limite), raretes, gardees, exclues, graine, section, max}. `section` et `max`
   ne remplissent que là, et pas plus : c'est ainsi qu'une carte se remplace.
   Rend les noms posés et ce que chaque section attend encore. */
async function composeCube(o, progres = () => {}) {
  o = {gardees: [], exclues: [], raretes: '', budget: 0, graine: 1, max: Infinity, ...o};
  const plan = planCube(o), c = comptesCube(), st = etatHasard(o.graine);
  const gardees = [];
  let reste = o.budget;
  o.gardees.forEach(nom => {
    const card = carteCube(nom);
    if (!card || card.unknown) { c.total++; return; }
    const f = ficheCube(card);
    gardees.push(f);
    compteCarteCube(c, f);
    reste -= coutCube(f);
  });
  const par = await candidatesCube(plan, o, progres);
  const liens = indexLiensCube(Object.values(par).flat().map(e => e.f), estCubelet(o));
  gardees.forEach(f => compteLiensCube(liens, f));
  const plancher = o.budget > 0 ? plancherCube(par, plan) : 0;
  const ouvertes = new Set(o.section ? [o.section] : Object.keys(par).filter(s => c.sections[s].n < plan[s]));
  const strict = {multi: true, terrains: true, tout: true}, noms = [];
  while (ouvertes.size && (o.section || c.total < o.taille) && noms.length < o.max) {
    const s = [...ouvertes].sort((a, b) => c.sections[a].n / plan[a] - c.sections[b].n / plan[b])[0];
    const e = meilleureCube(par[s], c, plan, {budget: o.budget, reste, places: o.taille - c.total, plancher, st, strict: strict[s], cubelet: estCubelet(o), liens});
    if (!e) {
      /* Une paire sans carte de plus : ses places vont aux autres paires plutôt que de rester vides. */
      if (strict[s]) strict[s] = false; else ouvertes.delete(s);
      continue;
    }
    e.pris = true;
    reste -= e.cout;
    noms.push(e.f.nom);
    compteCarteCube(c, e.f);
    compteLiensCube(liens, e.f);
    if (!o.section && c.sections[s].n >= plan[s]) ouvertes.delete(s);
    if (noms.length % 60 === 0) { progres(t('cube.prog.compose'), c.total, o.taille); await genAttente(); }
  }
  return {noms, plan, comptes: c};
}
