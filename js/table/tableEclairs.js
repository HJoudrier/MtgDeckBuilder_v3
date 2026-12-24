/* =====================================================================
   js/table/tableEclairs.js — Les liens d'or, en arcs électriques

   Un lien de la pile n'est pas une corde mais un arc de magie : deux
   éclairs dorés se tordent autour du trajet que js/table/tableFleches.js a
   calculé, crachent de courtes ramifications, et se retordent sans cesse.
   Le trajet lisse reste dessous, en lueur, pour que l'œil suive où va
   l'arc même quand l'éclair zigzague.

   L'éclair se fond dans le halo d'or des cartes qu'il relie : il rayonne
   du même flou que leur ombre lumineuse, et autour de la carte visée il
   se calme, ne frémit plus qu'à peine, pour se perdre dans son halo
   plutôt que d'y tracer un cadre.

   Le trajet n'est relevé en points qu'à son changement — un repeint, un
   défilement — ; l'éclair, lui, se refait de ces points à chaque
   crépitement, sans relire la géométrie.

   Un arc qui crépite tout le temps lasse, et retient l'œil sur ce qui
   attend. Il claque donc à l'arrivée du sort, puis se calme en un filet de
   lumière immobile, et ne se réveille que lorsque le sort se résout. Le menu
   de la table (`S.table.liens`) le garde toujours vif, ou le réduit à un
   simple trait. Le camp se lit à la couleur et à la forme : un arc double
   pour ses propres sorts, un arc plus nerveux et une pointe pour ce qui vise
   soi ou ses cartes, un arc seul, puis des tirets, pour le reste. Mouvements coupés (réglage de
   la table, ou préférence du système), l'éclair reste figé : tordu une
   fois, il ne crépite plus.
   ===================================================================== */

const LIENS_TABLE = ['vif', 'calme', 'trait'];
const styleLiens = () => LIENS_TABLE.includes(S.table.liens) ? S.table.liens : 'calme';

/* Le temps que dure le claquement d'un lien qui vient de naître. */
const CLAQUE_MS = 1100;

/* Ce lien crépite-t-il en ce moment ? */
function lienVif(t) {
  const style = styleLiens();
  if (style === 'trait' || t.projet) return false;
  return style === 'vif' || (mouvementsActifs() && (!!t.enCours || performance.now() < t.vifJusqua));
}

const classeVif = t => lienVif(t) ? '' : ' calme' + (styleLiens() === 'trait' ? ' simple' : '');

/* L'écart entre deux coudes de l'éclair, en pixels du trajet. */
const PAS_ECLAIR = 11;

/* Les flous du calque d'or : le rayonnement de l'éclair, et le voile du
   trajet lisse — tous deux du même or que le halo des cartes. */
const LUEURS_ECLAIR = '<filter id="tf-lueur" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="f"/>'
  + '<feMerge><feMergeNode in="f"/><feMergeNode in="f"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
  + '<filter id="tf-voile" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="4.5"/></filter>';

/* Le trajet lisse relevé en points serrés, seulement s'il a changé : la
   lueur, qui ne porte pas de pathLength, se mesure en vraie longueur. */
function eclairBase(t, d) {
  if (t.base === d) return;
  t.base = d;
  const p = t.g.querySelector('.lien-flux');
  const L = p.getTotalLength(), n = Math.max(2, Math.round(L / PAS_ECLAIR));
  /* Où commence le tour de la carte visée : au premier segment droit
     après la courbe. */
  const iL = d.indexOf('L');
  if (iL > 0) { p.setAttribute('d', d.slice(0, iL)); t.iTour = Math.round(p.getTotalLength() / L * n); p.setAttribute('d', d); }
  else t.iTour = n;
  t.pts = [];
  for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); t.pts.push([q.x, q.y]); }
  zebreLien(t);
}

/* Un éclair le long des points : chaque coude s'écarte au hasard de la
   normale, d'autant moins qu'il est près du départ — l'arc jaillit de la
   carte de la pile, il ne la frôle pas — et presque plus autour de la
   carte visée, où il se fond dans son halo. */
function zebre(pts, amp, iTour) {
  const n = pts.length - 1, coudes = [];
  let d = '';
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n, i + 1)];
    const tx = bx - ax, ty = by - ay, l = Math.hypot(tx, ty) || 1;
    const k = i >= iTour ? .3 : Math.min(1, i / 3, .3 + (iTour - i) / 4);
    const e = (i === 0 || i === n) ? 0 : (Math.random() * 2 - 1) * amp * k;
    const px = x - ty / l * e, py = y + tx / l * e;
    coudes.push([px, py, -ty / l, tx / l]);
    d += `${i ? 'L' : 'M'}${f1(px)} ${f1(py)}`;
  });
  return {d, coudes};
}

/* Deux ou trois ramifications : de courts zigzags qui partent d'un coude
   de l'éclair et meurent dans le vide, d'un côté ou de l'autre. */
function ramifications(coudes, iTour) {
  let d = '';
  const fin = Math.max(3, Math.min(coudes.length - 2, iTour - 1)), nb = fin < 8 ? 1 : 2 + (Math.random() < .4 ? 1 : 0);
  for (let k = 0; k < nb; k++) {
    const [x, y, nx, ny] = coudes[2 + Math.floor(Math.random() * (fin - 2))] || coudes[0];
    const s = Math.random() < .5 ? -1 : 1;
    let cx = x, cy = y;
    d += `M${f1(cx)} ${f1(cy)}`;
    for (let j = 0; j < 3; j++) {
      const lg = 4 + Math.random() * 5, dev = (Math.random() * 2 - 1) * .9;
      cx += (nx * s + ny * dev) * lg; cy += (ny * s - nx * dev) * lg;
      d += `L${f1(cx)} ${f1(cy)}`;
    }
  }
  return d;
}

/* Retord un lien : ses deux éclairs, ses ramifications. Celui qui relie
   une carte à sa propre capacité crépite plus bas. */
function zebreLien(t) {
  if (!t.pts) return;
  const amp = (t.g.classList.contains('active') ? 2.2 : 3.4) * (t.camp === 'contre' ? 1.5 : 1);
  const a = zebre(t.pts, amp, t.iTour), b = zebre(t.pts, amp * .75, t.iTour);
  t.g.querySelector('.lien-arc').setAttribute('d', a.d);
  t.g.querySelector('.lien-arc2').setAttribute('d', b.d);
  t.g.querySelector('.lien-branches').setAttribute('d', ramifications(a.coudes, t.iTour));
}

/* Le crépitement : tant que la table est ouverte et qu'un lien y est vif,
   chaque éclair vif se retord — les autres se calment —, à un rythme un peu irrégulier pour ne
   pas battre comme une horloge. */
let crepitement = 0;
function crepiteEclairs() {
  const liens = () => [...TRAITS.values()].filter(t => t.dore && t.g.isConnected);
  if (crepitement || !mouvementsActifs() || !liens().some(lienVif)) return;
  const tour = () => {
    const vifs = [];
    liens().forEach(t => { const vif = lienVif(t); t.g.classList.toggle('calme', !vif); if (vif) vifs.push(t); });
    if (!TABLE.ouverte || !vifs.length || !mouvementsActifs()) { crepitement = 0; return; }
    vifs.forEach(zebreLien);
    crepitement = setTimeout(tour, 70 + Math.random() * 60);
  };
  crepitement = setTimeout(tour, 70);
}
