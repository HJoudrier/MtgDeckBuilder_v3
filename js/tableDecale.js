/* =====================================================================
   js/tableDecale.js — Descendre la ligne de front sur son propre champ

   Une pile haute, un bandeau de question : la zone du centre grandit, et le
   plateau des adversaires, qui prend la place qui reste, se réduit à une
   lucarne. Une poignée en haut de la ligne de front la fait descendre d'un
   glissé, par-dessus son propre champ : le plateau adverse regagne ce
   qu'elle a cédé. Un toucher sur la poignée la descend tout en bas ou la
   remonte.

   Le décalage n'est qu'une marge négative sous la ligne de front : le
   plateau, qui prend la place libre, s'allonge d'autant, et ce qui suit la
   ligne — son champ, sa main — reste où il était, recouvert par le haut.
   Il ne dépasse jamais la hauteur de son champ : la main reste visible. Il
   vit le temps de la page (`TABLE.decale`), comme la page de l'Arène.
   ===================================================================== */

const DECALE = {glisse: null, avale: false};

/* Le plus bas où la ligne peut descendre : la hauteur de son champ. */
function decaleMax(el) {
  const moi = el.querySelector('[data-region="moi"]');
  return moi && !moi.hidden ? Math.max(0, moi.offsetHeight - 6) : 0;
}

/* Le décalage posé sur la table, borné par la hauteur du champ d'à présent. */
function appliqueDecale(el) {
  if (!el) return;
  const d = Math.max(0, Math.min(TABLE.decale || 0, decaleMax(el)));
  el.style.setProperty('--decale', d + 'px');
  el.classList.toggle('decalee', d > 0);
  const p = el.querySelector('.tfr-poignee');
  if (p) p.setAttribute('aria-label', d > 0 ? 'Remonter la ligne de front' : 'Descendre la ligne de front sur votre champ');
}

/* Un toucher sur la poignée, sans glissé : tout en bas, ou tout en haut. */
function basculeDecale() {
  if (DECALE.avale) { DECALE.avale = false; return; }
  const el = document.getElementById('table');
  TABLE.decale = TABLE.decale > 0 ? 0 : decaleMax(el);
  appliqueDecale(el);
  planifieFleches();
}

function decaleDebut(ev) {
  if (!TABLE.ouverte || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
  if (!(ev.target.closest && ev.target.closest('#table .tfr-poignee'))) return;
  DECALE.avale = false;
  DECALE.glisse = {y: ev.clientY, d: TABLE.decale || 0, pid: ev.pointerId, actif: false};
}

/* Le doigt descend : la ligne le suit, jusqu'au bas de son champ. */
function decaleBouge(ev) {
  const g = DECALE.glisse;
  if (!g || ev.pointerId !== g.pid) return;
  const dy = ev.clientY - g.y;
  if (!g.actif) {
    if (Math.abs(dy) < 5) return;
    g.actif = true;
    appuiAnnule();
  }
  const el = document.getElementById('table');
  TABLE.decale = Math.max(0, Math.min(decaleMax(el), g.d + dy));
  appliqueDecale(el);
  planifieFleches();
}

/* Un glissé qui a servi avale le clic qui le termine. */
function decaleFin(ev) {
  const g = DECALE.glisse;
  if (!g || ev.pointerId !== g.pid) return;
  DECALE.glisse = null;
  if (g.actif) DECALE.avale = true;
}
