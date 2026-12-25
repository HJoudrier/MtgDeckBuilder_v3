/* =====================================================================
   js/table/tableJoueurs.js — Ce qu'on sait d'un joueur, d'un coup d'œil

   Les points de vie en grand ; en nombres, ce qu'on ne voit pas — les
   cartes en main, la bibliothèque — et ce qu'on ne déplie qu'à la demande :
   le cimetière, l'exil. Poison, énergie, dégâts de commandant et mana
   flottant n'apparaissent que lorsqu'ils comptent. Un toucher sur ces nombres
   les explique (js/table/tablePanneau.js).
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

/* Les dégâts de commandant reçus, le plus menaçant d'abord, chacun avec le
   joueur dont il vient — ou le commandant, si ce joueur en a deux. */
function degatsParCommandant(J, v) {
  const l = (J.degatsDe || []).filter(d => d.n > 0).sort((a, b) => b.n - a.n);
  const nomDe = j => j === v.moi ? t('phase.vous') : v.joueurs[j] ? v.joueurs[j].nom : '';
  return l.map(d => ({...d, qui: nomDe(d.j), court: l.filter(x => x.j === d.j).length > 1 ? nomAffiche(d.nom) : nomDe(d.j)}));
}

/* Sous le cartouche, et seulement s'il y en a : de qui viennent les dégâts
   de commandant. Le plus haut seul ne disait pas de qui se garder. */
function lignesCmdHTML(J, v) {
  const l = J.elimine ? [] : degatsParCommandant(J, v);
  return l.length ? `<button type="button" class="tj-cmds" data-act="tPanneau" data-j="${J.i}" aria-label="${esc(l.map(d => t('tj.cmdDe', {n: d.n, qui: d.qui})).join(', '))}">${
    l.map(d => `<span class="tj-c cmd${d.n >= 16 ? ' danger' : ''}">★${d.n} <span>${esc(d.court)}</span></span>`).join('')}</button>` : '';
}

/* Les compteurs d'un joueur : un toucher les écrit en toutes lettres
   (js/table/tablePanneau.js). Le cimetière et l'exil s'ouvrent, eux, en cartes. */
function compteursHTML(J) {
  return `<button type="button" class="tj-detail" data-act="tPanneau" data-j="${J.i}" aria-label="${esc(t('tj.detail', {nom: J.nom}))}">${J.poison ? `<span class="tj-c poison" title="${t('tj.poison')}">☠${J.poison}</span>` : ''}
    ${J.energie ? `<span class="tj-c" title="${t('tj.energie')}">⚡${J.energie}</span>` : ''}
    <span class="tj-c" title="${t('tj.main')}"><i class="tj-dos"></i>${J.main}</span>
    <span class="tj-c" title="${t('tj.bib')}"><i class="tj-dos pile"></i>${J.bib}</span></button>
    <button type="button" class="tj-c tj-zone" data-act="tZone" data-j="${J.i}" data-z="cim" title="${t('tj.cim')}">${t('tj.cimCourt')} ${J.cim.length}</button>
    ${J.exil.length ? `<button type="button" class="tj-c tj-zone" data-act="tZone" data-j="${J.i}" data-z="exil" title="${t('tj.exil')}">${t('tj.exil')} ${J.exil.length}</button>` : ''}
    ${reserveHTML(J)}`;
}

/* Le cartouche d'un joueur. Toucher son nom le désigne quand une question
   attend un joueur pour cible, et ouvre sinon son panneau. */
function cartouche(J, v, classe = '') {
  const etat = etatJoueur(J.i);
  const vie = J.vie <= 5 ? ' bas' : J.vie <= 10 ? ' moyen' : '';
  return `<div class="tj${v.actif === J.i ? ' actif' : ''}${v.prio === J.i ? ' prio' : ''}${J.elimine ? ' elimine' : ''} ${classe}">
    <button type="button" class="tj-nom${etat ? ' ' + etat : ''}" data-act="tJoueur" data-j="${J.i}" data-ancre-j="${J.i}">
      <span class="tj-vie${vie}" title="${t('tj.vie')}">${J.vie}</span><b>${esc(J.nom)}</b>${v.prio === J.i ? `<span class="tj-prio">${t('tj.priorite')}</span>` : ''}</button>
    <span class="tj-compteurs">${J.elimine ? `<span class="tj-c">${esc(t('tj.elimine', {raison: CAUSES[J.raison] || J.raison || ''}))}</span>` : compteursHTML(J)}</span>
  </div>${lignesCmdHTML(J, v)}`;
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
      <div class="tz-tete"><b>${esc(v.commun && z.z === 'cim' ? t('tj.cimCommun') : t('tj.zoneDe', {zone: NOMS_ZONES[z.z], nom: J.nom}))}</b> <span class="muted">${cartes.length}</span>
        <button type="button" class="btn sm" data-act="tFermeZone">✕</button></div>
      <div class="tz-cartes">${cartes.slice().reverse().map(c => tuile(c, v)).join('') || `<span class="small muted">${t('tj.vide')}</span>`}</div>
    </div>`;
}
