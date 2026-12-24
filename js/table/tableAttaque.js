/* =====================================================================
   js/table/tableAttaque.js — Attaquer en tirant une créature vers sa cible

   Toucher ses créatures suffit pour attaquer, mais contre plusieurs
   adversaires il fallait d'abord choisir dans une puce vers qui elles
   partent. On peut maintenant tirer une créature : une flèche la suit
   jusqu'au doigt, et on la lâche sur l'adversaire — n'importe où dans son
   camp, sur son nom, sur son onglet quand il est sur une autre page — ou
   sur un de ses planeswalkers. Lâchée ailleurs, rien ne change.

   Les évènements sont écoutés dans js/socle/app.js, comme ceux du blocage
   (js/table/tableBloque.js), et pour la même raison la table n'est pas
   repeinte pendant le geste. Le doigt qui part de côté fait défiler la
   rangée : seul un départ vers le haut ou vers le bas est une attaque.
   ===================================================================== */

const ATTAQUE = {id: null, i: -1, el: null, x: 0, y: 0, pid: null, actif: false, g: null};

function attaqueDebut(ev) {
  attaqueNettoie();
  const q = TABLE.ouverte && TABLE.question;
  if (!q || q.q !== 'attaquants' || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
  const el = ev.target.closest && ev.target.closest('#table [data-region="moi"] .tc[data-id]');
  const i = el ? q.options.findIndex(o => o.id === +el.dataset.id) : -1;
  if (i >= 0) Object.assign(ATTAQUE, {id: +el.dataset.id, i, el, x: ev.clientX, y: ev.clientY, pid: ev.pointerId});
}

/* Les éléments où l'on peut lâcher la créature, défenseur par défenseur. */
function ciblesAttaque(q) {
  return q.defenseurs.flatMap((d, i) => [...document.querySelectorAll(d.j != null
    ? `#table [data-region="adv"] :is([data-camp="${d.j}"],[data-ancre-j="${d.j}"])` : `#table [data-region="adv"] .tc[data-id="${d.pw}"]`)].map(el => ({el, i})));
}

/* Le défenseur sous le doigt : le planeswalker avant le camp qui l'entoure. */
function defenseurSous(ev, q) {
  const e = document.elementFromPoint(ev.clientX, ev.clientY);
  if (!e || !e.closest) return -1;
  const pw = e.closest('#table [data-region="adv"] .tc[data-id]'), ip = pw ? q.defenseurs.findIndex(d => d.pw === +pw.dataset.id) : -1;
  if (ip >= 0) return ip;
  const n = e.closest('#table [data-region="adv"] :is([data-ancre-j],[data-camp])');
  return n ? q.defenseurs.findIndex(d => d.j === +(n.dataset.ancreJ || n.dataset.camp)) : -1;
}

function attaqueBouge(ev) {
  const a = ATTAQUE;
  if (a.id == null || ev.pointerId !== a.pid) return;
  const q = TABLE.question;
  if (!q || q.q !== 'attaquants') return attaqueNettoie();
  if (!a.actif) {
    const dx = ev.clientX - a.x, dy = ev.clientY - a.y;
    if (Math.hypot(dx, dy) < 10) return;
    if (Math.abs(dx) > Math.abs(dy) && ev.pointerType !== 'mouse') return attaqueNettoie();
    const calque = document.querySelector('#table .tf-or');
    if (!calque) return attaqueNettoie();
    a.actif = true;
    appuiAnnule();
    a.g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    a.g.setAttribute('class', 'fl attaque geste');
    a.g.innerHTML = CORPS_FAISCEAU;
    calque.appendChild(a.g);
    document.body.classList.add('en-blocage');
    ciblesAttaque(q).forEach(c => c.el.classList.add('att-cible'));
  }
  const r = a.el.getBoundingClientRect(), d = defenseurSous(ev, q), p = {l: ev.clientX - 1, r: ev.clientX + 1, t: ev.clientY - 1, b: ev.clientY + 1};
  const geo = geometrieFaisceau([{l: r.left, t: r.top, r: r.right, b: r.bottom}], p, null);
  if (geo) poseFaisceau(a.g, geo, 1);
  a.g.classList.toggle('vers-rien', d < 0);
  if (d === a.vers) return;
  a.vers = d;
  if (d >= 0) { sonTable('cran'); vibreTable('cran'); }
  ciblesAttaque(q).forEach(c => c.el.classList.toggle('att-survol', c.i === d));
}

function attaqueFin(ev) {
  const a = ATTAQUE;
  if (a.id == null || ev.pointerId !== a.pid) return;
  const q = TABLE.question, actif = a.actif, i = a.i;
  const d = actif && ev.type !== 'pointercancel' && q && q.q === 'attaquants' ? defenseurSous(ev, q) : -1;
  attaqueNettoie();
  if (!actif) return;
  APPUI.ouvert = Date.now();
  if (d < 0) return;
  selDe(q).paires.set(i, d);
  vibreTable('valide');
  renduTable();
}

function attaqueNettoie() {
  if (ATTAQUE.g) { ATTAQUE.g.remove(); document.body.classList.remove('en-blocage'); }
  if (ATTAQUE.actif) document.querySelectorAll('#table :is(.att-cible,.att-survol)').forEach(e => e.classList.remove('att-cible', 'att-survol'));
  Object.assign(ATTAQUE, {id: null, i: -1, el: null, pid: null, actif: false, g: null, vers: null});
}
