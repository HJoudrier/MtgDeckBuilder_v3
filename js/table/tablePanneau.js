/* =====================================================================
   js/table/tablePanneau.js — Ce que disent les petits nombres, en mots

   Les compteurs d'un joueur et les points de la ligne de front s'expliquent
   par une infobulle, que seule une souris fait paraître : sur un téléphone,
   rien ne disait ce qu'est « ☠3 » ni quelle étape vient après celle-ci. Les
   toucher ouvre un panneau qui les écrit en toutes lettres.

   `TABLE.panneau` dit lequel est ouvert : le numéro d'un joueur, ou
   « etapes ». Le nom d'un joueur l'ouvre aussi, sauf quand une question
   attend un joueur pour cible — le nom sert alors à le désigner, et ses
   compteurs restent le chemin vers le panneau.
   ===================================================================== */

function ouvrePanneau(quoi) {
  TABLE.panneau = quoi;
  renduTable();
}

/* Une ligne du panneau : ce que c'est, combien, et une précision. */
const lignePanneau = (nom, valeur, note = '') => `<div class="tp-ligne"><span>${esc(nom)}${note ? ` <small class="muted">${esc(note)}</small>` : ''}</span><b>${valeur}</b></div>`;

/* Un total qui fait perdre la partie à partir d'un seuil : la jauge montre
   ce qu'il en reste, le nombre le dit. */
function ligneSeuil(nom, n, seuil, note) {
  return `<div class="tp-seuil">${lignePanneau(nom, t('panneau.sur', {n, max: seuil}), note)}
    <span class="track"><span class="fill${n >= seuil * .75 ? ' danger' : ''}" style="width:${Math.min(100, Math.round(n / seuil * 100))}%"></span></span></div>`;
}

/* Une zone publique, qu'un toucher déplie en cartes. */
const ligneZone = (J, z, n) => n ? `<button type="button" class="tp-ligne tp-zone" data-act="tZone" data-j="${J.i}" data-z="${z}"><span>${esc(NOMS_ZONES[z])}</span><b>${n} ›</b></button>`
  : lignePanneau(NOMS_ZONES[z], 0);

/* Tout ce qu'on sait d'un joueur. */
function panneauJoueur(J, v) {
  const mana = reserveHTML(J);
  const autres = Object.entries(J.marqueurs || {}).filter(([, n]) => n > 0);
  return `${J.elimine ? `<div class="small tp-elimine">${esc(t('tj.elimine', {raison: CAUSES[J.raison] || J.raison || ''}))}</div>` : ''}
    ${lignePanneau(t('panneau.vie'), J.vie)}
    ${J.seuilCmd === 0 ? '' : degatsParCommandant(J, v).map(d => ligneSeuil(t('panneau.cmd'), d.n, J.seuilCmd || 21, t('panneau.cmdDe', {carte: nomAffiche(d.nom), nom: d.qui}))).join('')}
    ${J.poison ? ligneSeuil(t('panneau.poison'), J.poison, 10) : ''}
    ${lignePanneau(t('panneau.main'), J.main)}
    ${lignePanneau(t(v.commun ? 'panneau.bibCommune' : 'panneau.bib'), J.bib)}
    ${ligneZone(J, 'cim', J.cim.length)}${ligneZone(J, 'exil', J.exil.length)}
    ${J.energie ? lignePanneau(t('panneau.energie'), J.energie) : ''}
    ${autres.map(([k, n]) => lignePanneau(t('panneau.marqueurs', {quoi: NOMS_MARQUEURS[k] || k}), n)).join('')}
    ${mana ? lignePanneau(t('panneau.mana'), mana) : ''}`;
}

/* Les étapes d'un tour, dans l'ordre, celle en cours marquée. */
function panneauEtapes(v) {
  return `<ol class="tp-etapes">${PHASES_TOUR.flatMap(p => Object.entries(p.etapes)).map(([k, nom]) =>
    `<li${k === v.etape ? ' aria-current="step"' : ''}>${esc(nom)}${k === v.etape ? ` <small>${t('panneau.enCours')}</small>` : ''}</li>`).join('')}</ol>
    <div class="small"><b>${t('front.jusquaMonTour')}</b> — ${t('front.jusquaMonTourAide')}.</div>
    <div class="small"><b>${t('menu.arrets')}</b> — ${t('panneau.arretsAide')}</div>
    <div class="row"><button type="button" class="btn" data-act="tArrets">${t('menu.arrets')}</button></div>`;
}

function panneauHTML(v) {
  const q = TABLE.panneau;
  if (q == null || !v) return '';
  const J = q === 'etapes' ? null : v.joueurs[q];
  if (q !== 'etapes' && !J) return '';
  const titre = J ? J.nom : t('panneau.etapes');
  return `<div class="tl-voile" data-act="tFermePanneau"></div>
    <div class="tm tp" role="dialog" aria-label="${esc(titre)}"><div class="row"><b>${esc(titre)}</b>
      <button type="button" class="btn sm ml-auto" data-act="tFermePanneau" aria-label="${t('commun.fermer')}">✕</button></div>
      ${J ? panneauJoueur(J, v) : panneauEtapes(v)}</div>`;
}
