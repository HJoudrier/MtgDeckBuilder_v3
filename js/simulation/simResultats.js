/* =====================================================================
   js/simulation/simResultats.js — Les résultats d'un lot, l'historique, le classement

   Un taux de victoire seul ne dit rien : il se lit à côté de son intervalle
   de confiance, de l'attendu d'une table de N joueurs, et de la fiabilité
   que donne la couverture des decks. Le reste — places, durée, causes de
   défaite, mana, cartes — dit pourquoi.
   ===================================================================== */

const pct = x => x == null ? '—' : pctAna(x);
const un = x => x == null ? '—' : nombreAna(x, 1);
const CAUSES = tableTraduite(['vie', 'poison', 'commandant', 'bibliotheque'], 'causes.');
const FIABILITE = tableTraduite(['bonne', 'moyenne', 'faible'], 'fiabilite.');

/* Des barres horizontales, une par ligne. */
function barresHTML(lignes) {
  const max = Math.max(1, ...lignes.map(l => l[1]));
  return `<div class="sim-barres">${lignes.map(([lib, v, txt]) => `<div class="sim-barre">
    <span class="small">${esc(lib)}</span>
    <span class="track"><span class="fill" style="width:${Math.round(v / max * 100)}%"></span></span>
    <span class="small mono">${esc(txt != null ? txt : String(v))}</span></div>`).join('')}</div>`;
}

/* Le tableau des cartes du deck testé. */
function cartesHTML(r) {
  const cartes = r.cartes.filter(c => !c.terrain);
  if (!cartes.length) return '';
  /* La marge de chaque gain, sur une échelle commune (js/simulation/simIncertitude.js). */
  const {e, max} = ecartsCartes(cartes);
  return `<details class="sim-bloc"><summary><b>${t('simRes.cartes')}</b>
    <span class="small muted">— ${t('simRes.cartesAide')}</span></summary>
    <div class="scroll"><table class="tbl"><thead><tr><th>${t('simRes.carte')}</th><th>${t('simRes.piochee')}</th><th>${t('anaMana.enMain')}</th><th>${t('simRes.gain')}</th><th>${t('simMarge.titre')}</th><th>${t('simRes.lancee')}</th><th>${t('simRes.morte')}</th></tr></thead>
    <tbody>${cartes.map(c => `<tr class="${c.piochee < 10 ? 'sim-maigre' : ''}">
      <td>${esc(c.nom)}</td><td>${c.piochee}</td><td>${pct(c.gih)}</td>
      ${gainHTML(e.get(c.nom), max)}
      <td>${c.piochee ? un(c.lancee / c.piochee) : '—'}</td><td>${pct(c.partMorte)}</td></tr>`).join('')}</tbody></table></div>
    <div class="small muted">${t('simMarge.aide', {max: Math.round(max * 100)})} ${t('simRes.gris')}</div>
  </details>`;
}

/* Les parties d'un lot, pour en revoir une. */
function partiesHTML(lot) {
  const RES = tableTraduite(['v', 'd', 'n', 'e'], 'simRes.res.');
  return `<details class="sim-bloc"><summary><b>${t('simRes.revoir')}</b>
    <span class="small muted">— ${t('simRes.revoirAide')}</span></summary>
    <div class="sim-parties">${lot.parties.slice(0, 120).map((p, k) => `<button type="button" class="btn sm sim-res-${p[2]}"
      data-act="simRevoir" data-lot="${esc(lot.id)}" data-k="${k}" title="${esc(t('simRes.partieTitre', {n: p[0] + 1, res: RES[p[2]], place: p[1] + 1, tours: p[4]}))}">${p[0] + 1}</button>`).join('')}</div>
  </details>`;
}

/* Le résumé d'un lot. */
function lotHTML(lot) {
  const r = lot.resume, perime = lotPerime(lot);
  const noms = [lot.deckNom, ...lot.advNoms];
  return `<div class="sim-bloc">
    <h3>${esc(t('simRes.contre', {deck: lot.deckNom, adv: lot.advNoms.join(', ')}))}</h3>
    <div class="small muted">${new Date(lot.date).toLocaleString(localeAffichage())} · ${t('simRes.parties', {n: r.n, joueurs: lot.nbJoueurs, graine: lot.graine})}
      ${lot.arrete ? ' · ' + t('simRes.arrete') : ''}${perime ? ` · <b>${t('simRes.perime')}</b> ${esc(t('simRes.changeDepuis', {quoi: t('simRes.quoi.' + perime)}))}` : ''}</div>
    <div class="sim-tuiles">
      <div class="sim-tuile"><span class="small muted">${t('simRes.victoires')}</span><b>${pct(r.taux)}</b>
        <span class="small">${r.v} / ${r.n} · ${t('simRes.ic')} ${pct(r.bas)}–${pct(r.haut)}</span></div>
      <div class="sim-tuile" title="${esc(t('simRes.indiceAide', {n: lot.nbJoueurs, un: nombreAna(1, 1)}))}">
        <span class="small muted">${t('simRes.indice')}</span><b>${nombreAna(r.indice, 2)}</b>
        <span class="small">${nombreAna(r.indiceBas, 2)}–${nombreAna(r.indiceHaut, 2)}</span></div>
      <div class="sim-tuile"><span class="small muted">${t('simRes.duree')}</span><b>${un(r.rondes)}</b><span class="small">${t('simRes.dureeAide')}</span></div>
      <div class="sim-tuile"><span class="small muted">${t('simRes.fiabilite')}</span><b class="sim-badge ${lot.fiabilite.niveau}">${FIABILITE[lot.fiabilite.niveau]}</b>
        <span class="small">${t('simRes.couverture', {pct: pct(lot.fiabilite.taux)})}</span></div>
    </div>
    ${r.nul || r.erreurs ? `<div class="small muted">${t('simRes.nulles', {n: r.nul})}${r.erreurs ? ' · ' + esc(t('simRes.erreurs', {n: r.erreurs, exemple: r.exempleErreur || ''})) : ''}</div>` : ''}
    <div class="sim-grille">
      <div><h4>${t('simRes.quiGagne')}</h4>${barresHTML(noms.map((nm, i) => [nm, r.victoiresPar[i], `${r.victoiresPar[i]} (${pct(r.n ? r.victoiresPar[i] / r.n : 0)})`]))}</div>
      <div><h4>${t('simRes.selonPlace')}</h4>${barresHTML(r.parPlace.map((p, i) => [t(i ? 'simRes.niemeAJouer' : 'simRes.premierAJouer', {n: i + 1}), p.n ? p.v / p.n : 0, t('simRes.pctSur', {pct: pct(p.n ? p.v / p.n : 0), n: p.n})]))}</div>
      <div><h4>${t('simRes.commentPerd')}</h4>${Object.keys(r.causes).length ? barresHTML(Object.keys(r.causes).map(k => [CAUSES[k] || k, r.causes[k]])) : '<div class="small muted">—</div>'}</div>
      <div><h4>${t('simRes.tempo')}</h4><div class="small">
        ${t('simRes.tempoVictoire', {v: un(r.tourVictoire), d: un(r.tourDefaite)})}<br>
        ${t('simRes.tempoMulligans', {n: un(r.mulligans), pct: pct(r.partMull)})}<br>
        ${t('simRes.tempoManque', {pct: pct(r.manque)})}<br>
        ${t('simRes.tempoEfficacite', {pct: pct(r.efficacite)})}<br>
        ${r.tourCmd != null ? t('simRes.tempoCmd', {n: un(r.tourCmd), pct: pct(r.partCmd)}) + '<br>' : ''}
        ${t('simRes.tempoDegats', {n: un(r.degats)})}</div></div>
    </div>
  </div>
  ${detailsLotHTML(lot)}
  ${seriesHTML(lot)}
  ${cartesHTML(r)}
  ${partiesHTML(lot)}`;
}

/* L'historique des lots et le classement des decks sur la table choisie. */
function historiqueHTML(cfg) {
  if (!SIM_RES.lots.length) return '';
  const table = cleTableDe(cfg.nbJoueurs, cfg.niveau, cfg.sieges);
  const cl = classement(table);
  return `<div class="sim-grille">
    <div class="sim-bloc"><h3>${t('simRes.classement')}</h3>
      ${cl.length ? `<table class="tbl"><thead><tr><th>Deck</th><th>${t('simRes.indiceCourt')}</th><th>${t('simRes.victoires')}</th><th>${t('simRes.partiesCourt')}</th></tr></thead><tbody>
        ${cl.map(l => `<tr><td>${esc(l.deckNom)}${lotPerime(l) ? ` <span class="small muted">(${t('simRes.perime')})</span>` : ''}</td>
          <td>${nombreAna(l.resume.indice, 2)}</td><td>${pct(l.resume.taux)}</td><td>${l.resume.n}</td></tr>`).join('')}</tbody></table>`
        : `<div class="small muted">${t('simRes.aucunLot')}</div>`}
      <div class="small muted">${t('simRes.graineNote')}</div>
    </div>
    <div class="sim-bloc"><h3>${t('simRes.historique')}</h3><div class="sim-liste">${SIM_RES.lots.map(l => `<div class="sim-ligne${SIM_RES.vu === l.id ? ' actif' : ''}">
      <span class="small">${new Date(l.date).toLocaleDateString(localeAffichage())}</span> <b>${esc(l.deckNom)}</b>
      <span class="small muted">vs ${esc(l.advNoms.join(', '))} · ${pct(l.resume.taux)} · ${t('simRes.indiceN', {n: nombreAna(l.resume.indice, 2)})}</span>
      <span class="sim-gestes"><button type="button" class="btn sm" data-act="simVoirLot" data-lot="${esc(l.id)}">${t('simRes.voir')}</button>
        <button type="button" class="btn sm" data-act="simSupprLot" data-lot="${esc(l.id)}" title="${t('simRes.supprimer')}">✕</button></span>
    </div>`).join('')}</div></div>
  </div>`;
}

function resultatsHTML(cfg) {
  const lot = (SIM_RES.vu && lotParId(SIM_RES.vu)) || SIM_RES.lots[0];
  return (lot ? lotHTML(lot) : '') + historiqueHTML(cfg);
}
