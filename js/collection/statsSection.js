/* =====================================================================
   js/collection/statsSection.js — La page « Statistiques » de la collection

   Le profil de la collection (js/collection/statsProfil.js) mis en page : les
   archétypes que les thèmes EDHREC y reconnaissent, les rôles, les
   tribus, les mots-clés — puis le bouton du générateur de deck. Sous elle,
   la section des totaux et de la courbe (`renderC()`, js/collection/stats.js).

   Comme l'analyse, la page ne se calcule que sous les yeux : un repeint
   d'ensemble qui la trouve cachée la marque périmée, et `activerOnglet()`
   la rattrape en y arrivant.
   ===================================================================== */

let STATS_PERIME = false;
/* « Voir tout » d'un bloc : un fil de lecture, pas un réglage — rien n'en est
   conservé d'une séance à l'autre. */
const STATS_TOUT = {};
const STATS_COURT = 10;

function renderA() {
  const corps = document.getElementById('bodyA'), indice = document.getElementById('hintA');
  if (!corps) return;
  if (S.onglet !== 'statistiques') { STATS_PERIME = true; return; }
  STATS_PERIME = false;
  const P = profilCollection();
  if (indice) indice.textContent = P.diff ? t('sp.indice', {n: P.diff, ex: P.total}) : '';
  if (!P.diff) {
    corps.innerHTML = `<div class="empty">${t('sp.vide')}</div>`;
    return;
  }
  const ancre = releveAncre();
  poseCorps('bodyA', [
    ['statsTuiles', statsTuiles(P)],
    ['statsArch', statsBlocArchetypes(P)],
    ['statsRoles', statsBlocRoles(P)],
    ['statsTribus', statsBlocListe('tribus', t('sp.tribus'), t('sp.tribusAide'), P.tribus, e => esc(e.cle))],
    ['statsMots', statsBlocListe('motsCles', t('sp.motsCles'), t('sp.motsClesAide'), P.motsCles, e => esc(libelleMotCle(e.cle)))],
    ['statsGen', statsBlocGenerer(P)]
  ]);
  restaureAncre(ancre);
}

/* La page a vieilli pendant qu'on regardait ailleurs : on la repeint avant de
   la montrer, pour que le défilement retrouvé tombe sur la page finale. */
function rattraperStats() {
  if (STATS_PERIME && S.onglet === 'statistiques') renderA();
}

function libelleMotCle(k) {
  const m = MOTS_CLES_ANALYSE.find(([cle]) => cle === k);
  return m ? m[1] : k;
}

function statsTuiles(P) {
  const E = etatThemesStats();
  return `<div class="statgrid">
    ${anaTuile(P.total, t('sp.tuileEx'))}
    ${anaTuile(P.diff, t('sp.tuileDiff'))}
    ${anaTuile(eur(P.valeur), t('sp.tuileValeur'))}
    ${anaTuile(E.etat === 'pret' ? P.archetypes.length : '—', t('sp.tuileArch'))}
  </div>`;
}

/* Les trois états d'EDHREC : rien de chargé, un lot en cours, un profil
   lisible. Chacun dit ce qui manque et ce qu'on peut faire, jamais un blanc. */
function statsBlocArchetypes(P) {
  const E = etatThemesStats();
  let corps;
  if (E.etat === 'chargement') {
    const pct = E.total > 0 ? Math.round(E.fait / E.total * 100) : 0;
    corps = `<div class="small muted" role="status">${t('sp.archChargement', {fait: E.fait, total: E.total || STATS_LOT_TAILLE})}</div>
      <div class="track"><div class="fill" style="width:${pct}%;background:var(--brass)"></div></div>`;
  } else if (E.etat === 'vide' || E.etat === 'erreur') {
    corps = `<div class="empty">${E.etat === 'erreur' ? esc(ARCH_BASE.erreur || t('sp.archErreur')) : (STATS_LOT.echec ? t('sp.archEchec') : t('sp.archVide'))}</div>
      <button type="button" class="btn pri" data-act="statsChargeThemes">${t('sp.archCharger')}</button>`;
  } else {
    const rest = E.tous - E.charges;
    const note = `<div class="small muted mt-2">${t('sp.archEtat', {charges: E.charges, tous: E.tous || E.charges})}
      ${rest > 0 ? `<button type="button" class="btn sm" data-act="statsChargeThemes">${t('sp.archCompleter', {n: Math.min(rest, STATS_LOT_TAILLE)})}</button>` : ''}
      ${STATS_LOT.echec ? `<div class="warnbox">${t('sp.archEchec')}</div>` : ''}</div>`;
    corps = (P.archetypes.length ? statsBarres('archetypes', P.archetypes, e => ({
      label: esc(libelleArchetype(e.cle)),
      texte: e.part != null ? `${e.cartes} · ${pctAna(e.part)}` : String(e.cartes),
      titre: `${libelleArchetype(e.cle)} — ${t('sp.archTitre', {n: e.cartes, ex: e.ex})}${e.taille ? ' ' + t('sp.archTitreTaille', {taille: e.taille}) : ''}`
    })) : `<div class="empty">${t('sp.archAucun')}</div>`) + note;
  }
  return anaBloc('sp-arch', t('sp.arch'), t('sp.archAide'), corps);
}

/* Des barres à l'échelle de la plus longue, coupées à dix avec « voir tout ». */
function statsBarres(cle, liste, fmtLigne) {
  const tout = !!STATS_TOUT[cle];
  const vues = tout ? liste : liste.slice(0, STATS_COURT);
  const max = Math.max(1, ...liste.map(e => e.cartes));
  const barres = `<div class="ana-barres">${vues.map(e => {
    const l = fmtLigne(e);
    return anaBarre(l.label, e.cartes, max, {texte: l.texte, titre: l.titre});
  }).join('')}</div>`;
  const bascule = liste.length > STATS_COURT
    ? `<button type="button" class="btn sm" data-act="statsVoirTout" data-cle="${cle}" aria-expanded="${tout}">${tout ? t('sp.reduire') : t('sp.voirTout', {n: liste.length})}</button>`
    : '';
  return barres + bascule;
}

function statsBlocRoles(P) {
  const tgt = targets();
  const corps = P.roles.length ? statsBarres('roles', P.roles, e => ({
    label: esc(CATLABEL[e.cle] || e.cle),
    texte: String(e.cartes),
    titre: `${CATLABEL[e.cle] || e.cle} — ${t('sp.archTitre', {n: e.cartes, ex: e.ex})}${e.cle in tgt ? ' · ' + t('sp.cibleDeck', {n: tgt[e.cle]}) : ''}`
  })) : `<div class="empty">${t('sp.rolesAucun')}</div>`;
  return anaBloc('sp-roles', t('sp.roles'), t('sp.rolesAide'), corps);
}

function statsBlocListe(cle, titre, aide, liste, nom) {
  const corps = liste.length ? statsBarres(cle, liste, e => ({
    label: nom(e), texte: String(e.cartes), titre: t('sp.archTitre', {n: e.cartes, ex: e.ex})
  })) : `<div class="empty">${t('sp.aucun')}</div>`;
  return anaBloc('sp-' + cle, titre, aide, corps);
}

function statsBlocGenerer(P) {
  return anaBloc('sp-gen', t('sp.generer'), t('sp.genererAide'),
    `<button type="button" class="btn pri" data-act="genOuvre">${t('sp.genererBtn')}</button>`);
}
