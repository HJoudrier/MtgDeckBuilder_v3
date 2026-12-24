/* =====================================================================
   js/table/tableFaisceaux.js — Les flèches du combat, réunies

   Neuf attaquants faisaient neuf flèches dont les pointes tombaient toutes
   au même endroit : on ne comptait plus rien. Ceux d'un même joueur vers une
   même cible se rejoignent maintenant en un seul tronc, qui porte leur
   nombre et s'épaissit avec lui.

   Un attaquant bloqué quitte le faisceau : il ne frappera pas ce qu'il
   visait. Un trait le relie à son bloqueur, un bouclier posé contre lui. Celui
   qui piétine garde en plus un fil pointillé vers sa cible — l'excédent
   passera. Un choix pas encore validé se dessine en tirets, dans les mêmes
   formes : à la validation, le trait se remplit sans changer de place.

   Le calque du combat passe sous la ligne de front quand la pile s'y
   remplit. Le nœud où les branches se rejoignent, et son nombre, se posent
   donc avant elle, jamais dessous.
   ===================================================================== */

/* Le nœud d'un faisceau se tient à cette distance de la cible, au plus. */
const RECUL_NOEUD = 54;
const ECU_BLOCAGE = 'M0-9L8-6V1C8 5 4 8 0 10C-4 8-8 5-8 1V-6Z';

const centreBoite = r => ({x: (r.l + r.r) / 2, y: (r.t + r.b) / 2});

/* Le point du bord d'une boîte qui regarde vers `p`, avec un peu d'air. */
function bordVers(r, p, air = 2) {
  const c = centreBoite(r), dx = p.x - c.x, dy = p.y - c.y;
  if (!dx && !dy) return c;
  const k = Math.min(1, Math.min(dx ? ((r.r - r.l) / 2 + air) / Math.abs(dx) : Infinity, dy ? ((r.b - r.t) / 2 + air) / Math.abs(dy) : Infinity));
  return {x: c.x + dx * k, y: c.y + dy * k};
}

/* Les attaques, réunies par cible, et les blocages. Une carte qu'on tient
   sous le doigt (js/table/tableLoupe.js) n'en laisse voir que les siens. */
function faisceauxTable(v) {
  const c = combatTable(v), par = new Map(), garde = (...ids) => APPUI.isole == null || ids.includes(APPUI.isole);
  c.attaques.forEach(({o, a, projet}) => {
    if (!garde(o.id, a.id)) return;
    const arrete = c.arretes.has(o.id);
    if (arrete && !((o.mots || 0) & MOT.PIETINEMENT)) return;
    const cle = `${arrete ? 'deborde' : 'attaque'}:${o.ctrl}>${cleRefTrait(a)}`;
    const f = par.get(cle) || par.set(cle, {cle, a, des: [], projet, deborde: arrete, pour: a.j === v.moi || (a.j == null && (v.champ.find(x => x.id === a.id) || {}).ctrl === v.moi) ? 'moi' : o.ctrl === v.moi ? 'mien' : 'autrui'}).get(cle);
    f.des.push(o.id);
  });
  return {faisceaux: [...par.values()], blocs: c.blocs.filter(l => garde(l.de, l.a))};
}

/* Où les branches se rejoignent : près de la cible, sur la ligne qui y mène
   depuis le milieu des attaquants — mais jamais sur la ligne de front. */
function noeudFaisceau(g, T, front) {
  const d = Math.hypot(T.x - g.x, T.y - g.y), r = Math.min(RECUL_NOEUD, d * .4);
  const n = {x: T.x - (T.x - g.x) / d * r, y: T.y - (T.y - g.y) / d * r};
  if (!front || n.y < front.top - 14 || n.y > front.bottom + 14) return n;
  const y = g.y < front.top - 14 ? front.top - 14 : g.y > front.bottom + 14 ? front.bottom + 14 : null;
  return y == null ? n : {x: g.x + (T.x - g.x) * (y - g.y) / (T.y - g.y), y};
}

/* Les tracés d'un faisceau : ses branches, son tronc, et la place du nombre.
   Les attaquants cachés au même endroit — sur une autre page de l'Arène —
   n'ont qu'une branche. */
function geometrieFaisceau(boites, b, front) {
  const vues = new Map(boites.map(r => [Math.round(r.l) + ',' + Math.round(r.t), r])), l = [...vues.values()];
  const cs = l.map(centreBoite), g = {x: cs.reduce((s, c) => s + c.x, 0) / cs.length, y: cs.reduce((s, c) => s + c.y, 0) / cs.length};
  const T = bordVers(b, g), d = Math.hypot(T.x - g.x, T.y - g.y);
  if (d < 12) return null;
  if (l.length === 1) {
    const s = bordVers(l[0], T), dx = T.x - s.x, dy = T.y - s.y, q = {x: (s.x + T.x) / 2 - dy * .12, y: (s.y + T.y) / 2 + dx * .12};
    const m = noeudFaisceau(s, T, front);
    return {branches: '', tronc: `M${f1(s.x)} ${f1(s.y)}Q${f1(q.x)} ${f1(q.y)} ${f1(T.x)} ${f1(T.y)}`, noeud: boites.length > 1 ? m : null};
  }
  const n = noeudFaisceau(g, T, front), ux = (T.x - g.x) / d, uy = (T.y - g.y) / d;
  return {noeud: n, tronc: `M${f1(n.x)} ${f1(n.y)}L${f1(T.x)} ${f1(T.y)}`, branches: l.map(r => {
    const s = bordVers(r, n), k = Math.hypot(n.x - s.x, n.y - s.y) * .45;
    return `M${f1(s.x)} ${f1(s.y)}Q${f1(n.x - ux * k)} ${f1(n.y - uy * k)} ${f1(n.x)} ${f1(n.y)}`;
  }).join('')};
}

/* Une flèche du combat, prête à recevoir ses tracés. */
const CORPS_FAISCEAU = '<path class="tf-fond"/><path class="tf-branches"/><path class="tf-tronc" marker-end="url(#tf-attaque)"/>'
  + '<g class="tf-nombre"><circle r="11"/><text text-anchor="middle" dy=".36em"></text></g>';

function poseFaisceau(g, geo, n) {
  const [fond, branches, tronc] = g.querySelectorAll('path'), nb = g.querySelector('.tf-nombre');
  fond.setAttribute('d', geo.branches + geo.tronc);
  branches.setAttribute('d', geo.branches);
  tronc.setAttribute('d', geo.tronc);
  tronc.style.strokeWidth = f1(Math.min(6, 1.8 + n * .45));
  nb.style.display = n > 1 && geo.noeud ? '' : 'none';
  if (n > 1 && geo.noeud) { nb.setAttribute('transform', `translate(${f1(geo.noeud.x)} ${f1(geo.noeud.y)})`); nb.querySelector('text').textContent = n; }
}

/* Tracer le combat : chaque trait garde son nœud d'un tracé à l'autre. */
function traceCombat(calque, v, vus) {
  const {faisceaux, blocs} = faisceauxTable(v), ligne = document.querySelector('#table [data-region="front"]');
  const front = ligne && ligne.getBoundingClientRect();
  faisceaux.forEach(f => {
    const boites = f.des.map(id => ancreDe({id}, v)).filter(Boolean), b = ancreDe(f.a, v);
    const geo = boites.length && b ? geometrieFaisceau(boites, b, front) : null;
    if (!geo) return;
    const t = traitGarde(f.cle, calque, CORPS_FAISCEAU, vus);
    t.g.setAttribute('class', `fl attaque ${f.pour}${f.projet ? ' projet' : ''}${f.deborde ? ' deborde' : ''}${t.neuf ? ' neuf' : ''}`);
    poseFaisceau(t.g, geo, f.des.length);
  });
  blocs.forEach(l => {
    const a = ancreDe({id: l.de}, v), b = ancreDe({id: l.a}, v);
    if (!a || !b) return;
    const s = bordVers(a, centreBoite(b)), e = bordVers(b, centreBoite(a), 6);
    const t = traitGarde(`bloque:${l.de}>${l.a}`, calque, `<path class="tf-fond"/><path class="tf-tronc"/><path class="tf-bouclier" d="${ECU_BLOCAGE}"/>`, vus);
    t.g.setAttribute('class', `fl bloque${l.projet ? ' projet' : ''}${t.neuf ? ' neuf' : ''}`);
    const [fond, trait, ecu] = t.g.querySelectorAll('path'), d = `M${f1(s.x)} ${f1(s.y)}L${f1(e.x)} ${f1(e.y)}`;
    fond.setAttribute('d', d); trait.setAttribute('d', d);
    ecu.setAttribute('transform', `translate(${f1(e.x)} ${f1(e.y)})`);
  });
}
