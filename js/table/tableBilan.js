/* =====================================================================
   js/table/tableBilan.js — Le bilan d'une partie finie

   Comment la partie a basculé : la vie de chacun tour après tour, les
   moments qui l'ont fait tourner, ce que chaque joueur a infligé, lancé et
   payé. Tout se lit dans la vue (`v.bilan`, js/jeu/jeuBilan.js) : l'invité a
   le même bilan que l'hôte. La fenêtre s'ouvre d'un bouton, pas d'elle-même :
   on veut d'abord voir le dernier coup porter.

   Une seule chose défile : la fenêtre, sous son titre et sa croix qui
   restent en place. Aucune section n'a son propre défilement, dans un sens ni
   dans l'autre ; ce qui ne tenait pas en largeur — un tableau de cinq
   colonnes — est devenu une fiche par joueur. La courbe est dans
   js/table/tableBilanCourbe.js.
   ===================================================================== */

const BILAN_CHUTES = 3, BILAN_BALAYAGES = 2;

function ouvreBilan(oui) {
  Object.assign(TABLE, {bilan: oui, bilanTour: null, bilanChiffres: false});
  renduTable();
}

/* Les joueurs dans l'ordre de lecture : soi d'abord, puis l'ordre du tour. */
const ordreBilan = v => v.joueurs.map((_, k) => v.joueurs[(v.moi + k) % v.joueurs.length]);

/* Les moments qui ont fait tourner la partie : chaque joueur éliminé, les
   plus grosses pertes de vie d'un seul tour, les tours où la table a perdu
   le plus de créatures. Les créatures d'un joueur qui sort ne comptent pas :
   elles partent avec lui. */
function tournantsBilan(v) {
  const b = v.bilan, elims = [], chutes = [], balayages = [];
  b.joueurs.forEach((x, j) => { if (x.elim != null) elims.push({t: x.elim, j, genre: 'elim'}); });
  b.points.forEach((p, k) => {
    const av = k ? b.points[k - 1] : {vie: b.joueurs.map(x => x.depart), crea: b.joueurs.map(() => 0)};
    let mortes = 0;
    b.joueurs.forEach((x, j) => {
      if (x.elim != null && p.t >= x.elim) return;
      const n = av.vie[j] - p.vie[j];
      if (n >= Math.max(5, x.depart * .2)) chutes.push({t: p.t, j, n, genre: 'chute'});
      mortes += Math.max(0, av.crea[j] - p.crea[j]);
    });
    if (mortes >= 4) balayages.push({t: p.t, n: mortes, genre: 'balayage'});
  });
  const plus = (l, n) => l.sort((x, y) => y.n - x.n).slice(0, n);
  return [...elims, ...plus(chutes, BILAN_CHUTES), ...plus(balayages, BILAN_BALAYAGES)].sort((x, y) => x.t - y.t);
}

/* Un tournant, sous le numéro qu'il porte sur la courbe. */
function tournantHTML(m, v, i) {
  const p = v.bilan.points.find(x => x.t === m.t), J = m.j != null ? v.joueurs[m.j] : null;
  const p2 = {n: m.n, nom: J ? J.nom : '', raison: J ? CAUSES[J.raison] || t('raison.' + J.raison) : ''};
  return `<li><i class="tbi-pastille">${i + 1}</i><span><b>${esc(t('bilan.' + m.genre, p2))}</b>
    <small>${esc(t('phase.tour', {n: m.t}))}${p ? ` · ${esc(t('bilan.auTourDe', {nom: v.joueurs[p.a].nom}))}` : ''}</small></span></li>`;
}

/* Les valeurs de la courbe en tableau, un tour par ligne ; replié, car il
   compte autant de lignes que la partie a de tours. */
function tableVieHTML(v, joueurs) {
  const bouton = `<button type="button" class="btn tbi-chiffres" data-act="tBilanChiffres" aria-expanded="${!!TABLE.bilanChiffres}">${t(TABLE.bilanChiffres ? 'bilan.cacher' : 'bilan.chiffres')}</button>`;
  if (!TABLE.bilanChiffres) return bouton;
  const pts = joueurs.map(J => new Map(vieBilan(v.bilan, J.i).map(p => [p.t, p.vie])));
  return bouton + `<table class="tbl tbi-table"><thead><tr><th>${t('bilan.tour')}</th>${joueurs.map(J => `<th>${esc(J.nom)}</th>`).join('')}</tr></thead>
    <tbody>${[0, ...v.bilan.points.map(p => p.t)].map(k => `<tr><td>${k || t('bilan.depart')}</td>${pts.map(m => `<td>${m.has(k) ? formatNombre(m.get(k)) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

/* Une mesure d'un joueur : son nom, sa valeur, et une barre qui la compare
   aux autres — ou, pour le mana, à ce qu'il aurait pu dépenser. */
const mesureBilan = (nom, valeur, part) => `<div class="tbi-mesure"><dt>${nom}</dt><dd>${valeur}<span class="track"><span class="fill" style="width:${Math.round(100 * Math.min(1, part || 0))}%"></span></span></dd></div>`;

/* La fiche de chaque joueur : ce qu'il a infligé, reçu, lancé et payé, et la
   carte qui a le plus frappé pour lui. */
function joueursBilanHTML(v, joueurs) {
  const l = v.bilan.joueurs, max = k => Math.max(1, ...l.map(x => x[k])), md = max('degats'), mr = max('recus'), ms = max('sorts');
  return `<div class="tbi-fiches">${joueurs.map((J, i) => {
    const x = l[J.i], mana = x.manaDispo ? x.manaDepense / x.manaDispo : 0;
    return `<section class="tbi-fiche ss-s${i}"><h4>${traitJoueur(i)}<span class="tbi-nom">${esc(J.nom)}</span><small>${v.fin.gagnant === J.i ? `♛ ${t('bilan.gagnant')}` : x.elim != null ? t('bilan.sortiTour', {n: x.elim}) : ''}</small></h4>
      <dl>${mesureBilan(t('bilan.infliges'), x.degats, x.degats / md)}${mesureBilan(t('bilan.recus'), x.recus, x.recus / mr)}${mesureBilan(t('bilan.sorts'), x.sorts, x.sorts / ms)}${
        mesureBilan(t('bilan.mana'), `${x.manaDepense} <small>/ ${x.manaDispo}</small>`, mana)}</dl>
      ${x.carte ? `<div class="tbi-carte"><small>${t('bilan.carte')}</small> <b>${esc(nomAffiche(x.carte.nom))}</b> <small>${esc(t('bilan.blessures', {n: x.carte.n}))}</small></div>` : ''}</section>`;
  }).join('')}</div>`;
}

function bilanHTML(v) {
  if (!TABLE.bilan || !v || !v.fin || !v.bilan) return '';
  const joueurs = ordreBilan(v), moments = tournantsBilan(v);
  return `<div class="tl-voile" data-act="tFermeBilan"></div>
    <div class="tm tbi" role="dialog" aria-label="${t('bilan.titre')}" data-defile="bilan">
      <header class="tbi-tete"><div><b class="tbi-resultat">${esc(resultatFin(v))}</b><small>${t('bilan.duree', {n: v.tour})}</small></div>
        <button type="button" class="btn tbi-ferme" data-act="tFermeBilan" aria-label="${t('commun.fermer')}">✕</button></header>
      <section><h3>${t('bilan.vie')}</h3>${legendeVieHTML(v, joueurs)}${Object.keys(FORMATS_COURBE).map(f => courbeVieHTML(v, joueurs, moments, f)).join('')}${tableVieHTML(v, joueurs)}</section>
      ${moments.length ? `<section><h3>${t('bilan.tournants')}</h3><ol class="tbi-tournants">${moments.map((m, i) => tournantHTML(m, v, i)).join('')}</ol></section>` : ''}
      <section><h3>${t('bilan.joueurs')}</h3>${joueursBilanHTML(v, joueurs)}<p class="small muted">${t('bilan.manaAide')}</p></section></div>`;
}
