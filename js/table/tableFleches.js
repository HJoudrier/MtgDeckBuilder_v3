/* =====================================================================
   js/table/tableFleches.js — Ce qui vise quoi : les liens d'or, et les traits gardés

   Un lien d'or part de chaque objet de la pile, rejoint ce qu'il vise et
   s'enroule autour : l'arc électrique arrive (js/table/tableEclairs.js), puis
   fait le tour de la carte ou du cartouche, et des étincelles y courent. Un autre relie la carte qui s'active
   à la capacité qu'elle a mise sur la pile, et s'enroule autour de la
   carte. Seuls brillent les liens de l'objet qu'on regarde dans le tunnel
   (js/table/tablePile.js) : les autres pâlissent, et l'écran d'un téléphone ne
   devient pas un écheveau. Ce qu'il y a à relier se lit dans
   js/table/tableLiens.js ; les flèches du combat, sur un calque à part, sous la
   ligne de front, sont de js/table/tableFaisceaux.js.

   Les traits se gardent d'un tracé à l'autre, rangés par ce qu'ils relient :
   le calque est retracé à chaque repeint, à chaque défilement et pendant
   que les cartes du tunnel glissent, mais un lien ne se dessine qu'une fois,
   à sa naissance. Une carte hors de vue — sur une autre page de l'Arène, au
   bout d'une rangée — est remplacée par le cartouche de son joueur. Les
   couleurs passent par des classes : un attribut SVG ne lit pas les
   variables du thème.
   ===================================================================== */

/* Le rectangle d'un élément, s'il se voit : ni hors de l'écran, ni caché
   par le bord d'une rangée qui défile. */
function rectVisible(el) {
  let r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  let box = {l: r.left, t: r.top, r: r.right, b: r.bottom};
  for (let p = el.parentElement; p && p.id !== 'table'; p = p.parentElement) {
    if (!p.hasAttribute('data-defile')) continue;
    const q = p.getBoundingClientRect();
    box = {l: Math.max(box.l, q.left), t: Math.max(box.t, q.top), r: Math.min(box.r, q.right), b: Math.min(box.b, q.bottom)};
  }
  if (box.r - box.l < 8 || box.b - box.t < 8) return null;
  return box;
}

/* L'élément visible qui représente une référence : la carte, sinon le
   cartouche ou l'onglet de son joueur. La main et les choix de la
   question ne comptent pas : on vise ce qui est sur la table. */
function ancreDe(ref, v) {
  const t = document.getElementById('table');
  const essaie = sel => { for (const el of t.querySelectorAll(sel)) { if (el.closest('[data-region="question"], [data-region="main"], [data-region="couche"]')) continue; const r = rectVisible(el); if (r) return r; } return null; };
  /* La carte dont parle la question n'est que dans son bandeau (js/table/tableQuestions.js). */
  if (ref.id === ID_CONTEXTE) { const c = t.querySelector(`[data-region="question"] [data-loupe="${ID_CONTEXTE}"]`); return c && rectVisible(c); }
  if (ref.j != null) return essaie(`[data-ancre-j="${ref.j}"]`);
  /* Une carte fondue dans un groupe de jumelles est là où est le groupe. */
  const r = essaie(`[data-loupe="${ref.id}"]`) || essaie(`[data-groupe~="${ref.id}"]`);
  if (r) return r;
  const o = v.champ.find(x => x.id === ref.id) || elementsPile(v).map(e => e.it).find(x => x.id === ref.id);
  return o ? essaie(`[data-ancre-j="${o.ctrl}"]`) : null;
}

const f1 = x => x.toFixed(1);

/* Le tour d'un rectangle arrondi, dans le sens des aiguilles, en partant
   du point de son bord où le lien arrive et en y revenant. */
function tourDe(E, rr, px, py) {
  const {l, t, r, b} = E;
  const ecarts = [Math.abs(py - t), Math.abs(px - r), Math.abs(py - b), Math.abs(px - l)];
  const e = ecarts.indexOf(Math.min(...ecarts));
  const cx = Math.max(l + rr, Math.min(r - rr, px)), cy = Math.max(t + rr, Math.min(b - rr, py));
  const p0 = [[cx, t], [r, cy], [cx, b], [l, cy]][e];
  const fins = [[r - rr, t], [r, b - rr], [l + rr, b], [l, t + rr]], arcs = [[r, t + rr], [r - rr, b], [l, b - rr], [l + rr, t]];
  let d = '';
  for (let i = 0; i < 4; i++) {
    const k = (e + i) % 4;
    d += `L${f1(fins[k][0])} ${f1(fins[k][1])}A${f1(rr)} ${f1(rr)} 0 0 1 ${f1(arcs[k][0])} ${f1(arcs[k][1])}`;
  }
  return {p0, d: d + `L${f1(p0[0])} ${f1(p0[1])}`};
}

/* Un lien d'or : de l'objet de la pile `a` jusqu'au bord de `b`, élargi de
   `marge` — un deuxième lien vers la même carte l'entoure d'un peu plus
   loin —, puis le tour de `b`. Un joueur s'entoure en pilule. */
function cheminLien(a, b, marge, rang, pilule) {
  const E = {l: b.l - marge, t: b.t - marge, r: b.r + marge, b: b.b + marge};
  const rr = pilule ? (E.b - E.t) / 2 : Math.min(9, (E.r - E.l) / 2, (E.b - E.t) / 2);
  const x1 = (a.l + a.r) / 2, y1 = (a.t + a.b) / 2, x2 = (E.l + E.r) / 2, y2 = (E.t + E.b) / 2;
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
  if (d < 12) return null;
  const ux = dx / d, uy = dy / d, bord = (w, h) => Math.min(ux ? Math.abs(w / 2 / ux) : Infinity, uy ? Math.abs(h / 2 / uy) : Infinity);
  const ta = bord(a.r - a.l, a.b - a.t), tb = bord(E.r - E.l, E.b - E.t);
  const sx = x1 + ux * ta, sy = y1 + uy * ta;
  const tour = tourDe(E, rr, x2 - ux * tb, y2 - uy * tb), [ex, ey] = tour.p0;
  const k = (rang % 2 ? -1 : 1) * (.14 + .06 * Math.floor(rang / 2));
  const cx = (sx + ex) / 2 - (ey - sy) * k, cy = (sy + ey) / 2 + (ex - sx) * k;
  return `M${f1(sx)} ${f1(sy)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}` + tour.d;
}

const MARQUES_FLECHES = '<marker id="tf-attaque" class="attaque" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker>';

/* Les traits tracés, par ce qu'ils relient : ils survivent aux repeints. */
const TRAITS = new Map();
const cleRefTrait = r => r.j != null ? 'j' + r.j : String(r.id);

/* Le trait de cette clé, gardé du tracé d'avant ou créé sur son calque ;
   `neuf` vaut tant qu'il vit : il paraît d'un geste, une seule fois. */
function traitGarde(cle, calque, corps, vus) {
  vus.add(cle);
  let t = TRAITS.get(cle);
  if (t && t.g.isConnected) return t;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.innerHTML = corps;
  calque.appendChild(g);
  t = {g, neuf: mouvementsActifs()};
  TRAITS.set(cle, t);
  return t;
}

/* Un lien d'or. Les chemins lisses reçoivent le tracé ; les éclairs se
   tordent à part (js/table/tableEclairs.js). */
const CORPS_LIEN = '<path class="lien-halo" filter="url(#tf-voile)"/><path class="lien-fond" pathLength="1"/><g class="lien-eclair" filter="url(#tf-lueur)">'
  + '<path class="lien-arc" pathLength="1"/><path class="lien-arc2" pathLength="1"/><path class="lien-branches"/></g><path class="lien-flux"/><path class="lien-trait"/>'
  + '<path class="lien-pointe" d="M0 0L-15-8L-10 0L-15 8Z"/>';

function traceLiens(calque, v, vus) {
  const autour = new Map(), isole = APPUI.isole;
  [...liensPile(v), ...liensCiblage()].forEach(l => {
    const a = ancreDe(l.de, v), b = ancreDe(l.a, v);
    if (!a || !b) return;
    const cleB = cleRefTrait(l.a), n = autour.get(cleB) || 0, d = cheminLien(a, b, 4 + n * 4, n, l.a.j != null);
    if (!d) return;
    autour.set(cleB, n + 1);
    const t = traitGarde(`${l.genre}:${cleRefTrait(l.de)}>${cleB}`, calque, CORPS_LIEN, vus);
    if (!t.dore) Object.assign(t, {dore: true, vifJusqua: t.neuf ? performance.now() + CLAQUE_MS : 0});
    Object.assign(t, {camp: l.camp, enCours: l.enCours, projet: l.projet});
    t.g.setAttribute('class', `tf-lien ${l.genre} ${l.camp}${classeVif(t)}${t.neuf ? ' neuf' : ''}${l.faible ? ' faible' : ''}${l.projet ? ' projet' : ''}${isole != null && l.de.id !== isole && l.a.id !== isole ? ' cache' : ''}`);
    t.g.querySelectorAll('.lien-halo, .lien-fond, .lien-flux, .lien-trait').forEach(p => p.setAttribute('d', d));
    const [, , cx, cy, ex, ey] = d.slice(0, d.indexOf('L')).match(/-?[\d.]+/g).map(Number);
    t.g.querySelector('.lien-pointe').setAttribute('transform', `translate(${f1(ex)} ${f1(ey)}) rotate(${f1(Math.atan2(ey - cy, ex - cx) * 180 / Math.PI)})`);
    eclairBase(t, d);
  });
}

function traceFleches() {
  const t0 = document.getElementById('table');
  const or = t0 && t0.querySelector('.tf-or'), combat = t0 && t0.querySelector('.tf-combat'), v = TABLE.vue;
  if (!or || !combat || !v) return;
  if (!combat.querySelector('defs')) { combat.innerHTML = `<defs>${MARQUES_FLECHES}</defs>`; or.innerHTML = `<defs>${LUEURS_ECLAIR}</defs>`; TRAITS.clear(); }
  const vus = new Set();
  traceLiens(or, v, vus);
  traceCombat(combat, v, vus);
  for (const [cle, t] of TRAITS) if (!vus.has(cle)) { t.g.remove(); TRAITS.delete(cle); }
  crepiteEclairs();
}

/* Un défilement ou un changement de taille : un seul tracé par image. */
let flechesPrevues = false;
function planifieFleches() {
  if (flechesPrevues || !TABLE.ouverte) return;
  flechesPrevues = true;
  requestAnimationFrame(() => { flechesPrevues = false; traceFleches(); });
}

/* Pendant qu'une carte glisse — le tunnel qui change de cran, une carte
   qui voyage —, les liens la suivent image par image. */
let flechesJusqua = 0;
function suisFleches(ms) {
  const fin = performance.now() + ms, enCours = flechesJusqua > performance.now();
  flechesJusqua = Math.max(flechesJusqua, fin);
  if (enCours) return;
  const pas = () => {
    if (!TABLE.ouverte) return;
    traceFleches();
    if (performance.now() < flechesJusqua) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
