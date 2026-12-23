/* =====================================================================
   js/table/tableJoueurs.js — Ce qu'on sait d'un joueur, d'un coup d'œil

   Les points de vie en grand ; en nombres, ce qu'on ne voit pas — les
   cartes en main, la bibliothèque — et ce qu'on ne déplie qu'à la demande :
   le cimetière, l'exil. Poison, énergie, dégâts de commandant et mana
   flottant n'apparaissent que lorsqu'ils comptent.
   ===================================================================== */

/* Le mana qu'un joueur a en réserve, en symboles. */
function reserveHTML(J) {
  const p = J.pool || {};
  const s = 'WUBRGC'.split('').filter(c => p[c] > 0);
  const ordinaire = s.length ? `<span class="tj-reserve" title="${t('tj.reserve')}">${s.map(c => symIcon(c, 'sm') + (p[c] > 1 ? `<small>${p[c]}</small>` : '')).join('')}</span>` : '';
  /* Le mana restreint, groupé par ce qu'il paie. */
  const r = new Map();
  (J.poolR || []).forEach(e => { const m = r.get(e.pour) || {}; m[e.l] = (m[e.l] || 0) + 1; r.set(e.pour, m); });
  const restreint = [...r].map(([pour, m]) => `<span class="tj-reserve restreint" title="${esc(t('tj.reservePour', {pour}))}">${Object.keys(m).map(c => symIcon(c, 'sm') + (m[c] > 1 ? `<small>${m[c]}</small>` : '')).join('')}<small class="tj-pour">${esc(pour.replace(/ (seulement|only)$/, ''))}</small></span>`).join('');
  return ordinaire + restreint;
}

/* Les compteurs d'un joueur. Le cimetière et l'exil s'ouvrent d'un toucher. */
function compteursHTML(J) {
  const cmd = Math.max(0, ...Object.values(J.degatsCmd || {}));
  return `${J.poison ? `<span class="tj-c poison" title="${t('tj.poison')}">☠${J.poison}</span>` : ''}
    ${cmd ? `<span class="tj-c cmd" title="${t('tj.cmd')}">★${cmd}</span>` : ''}
    ${J.energie ? `<span class="tj-c" title="${t('tj.energie')}">⚡${J.energie}</span>` : ''}
    <span class="tj-c" title="${t('tj.main')}"><i class="tj-dos"></i>${J.main}</span>
    <span class="tj-c" title="${t('tj.bib')}"><i class="tj-dos pile"></i>${J.bib}</span>
    <button type="button" class="tj-c tj-zone" data-act="tZone" data-j="${J.i}" data-z="cim" title="${t('tj.cim')}">${t('tj.cimCourt')} ${J.cim.length}</button>
    ${J.exil.length ? `<button type="button" class="tj-c tj-zone" data-act="tZone" data-j="${J.i}" data-z="exil" title="${t('tj.exil')}">${t('tj.exil')} ${J.exil.length}</button>` : ''}
    ${reserveHTML(J)}`;
}

/* Le cartouche d'un joueur. Toucher son nom le désigne, quand une question
   attend un joueur pour cible. */
function cartouche(J, v, classe = '') {
  const etat = etatJoueur(J.i);
  const vie = J.vie <= 5 ? ' bas' : J.vie <= 10 ? ' moyen' : '';
  return `<div class="tj${v.actif === J.i ? ' actif' : ''}${v.prio === J.i ? ' prio' : ''}${J.elimine ? ' elimine' : ''} ${classe}">
    <button type="button" class="tj-nom${etat ? ' ' + etat : ''}" data-act="tJoueur" data-j="${J.i}" data-ancre-j="${J.i}">
      <span class="tj-vie${vie}" title="${t('tj.vie')}">${J.vie}</span><b>${esc(J.nom)}</b>${v.prio === J.i ? `<span class="tj-prio">${t('tj.priorite')}</span>` : ''}</button>
    <span class="tj-compteurs">${J.elimine ? `<span class="tj-c">${esc(t('tj.elimine', {raison: CAUSES[J.raison] || J.raison || ''}))}</span>` : compteursHTML(J)}</span>
  </div>`;
}

const NOMS_ZONES = tableTraduite(['cim', 'exil'], 'tj.zone.');

/* Le cimetière ou l'exil d'un joueur, déplié en cartes entières. Ses cartes
   se touchent comme celles du champ : une cible s'y choisit. */
function zoneHTML(v) {
  const z = TABLE.zone;
  if (!z || !v || !v.joueurs[z.j]) return '';
  const J = v.joueurs[z.j], cartes = z.z === 'exil' ? J.exil : J.cim;
  return `<div class="tl-voile" data-act="tFermeZone"></div>
    <div class="tz" role="dialog" aria-label="${esc(NOMS_ZONES[z.z])}">
      <div class="tz-tete"><b>${esc(t('tj.zoneDe', {zone: NOMS_ZONES[z.z], nom: J.nom}))}</b> <span class="muted">${cartes.length}</span>
        <button type="button" class="btn sm" data-act="tFermeZone">✕</button></div>
      <div class="tz-cartes">${cartes.slice().reverse().map(c => tuile(c, v)).join('') || `<span class="small muted">${t('tj.vide')}</span>`}</div>
    </div>`;
}
