/* =====================================================================
   js/fenNuage.js — La section « Synchronisation » de la fenêtre des paramètres

   Elle agit au clic, comme le reste de cette fenêtre hormis les deux réglages
   du catalogue : se connecter, tirer, pousser, se déconnecter sont des actes,
   pas des réglages qu'on ajuste avant de valider.

   Elle dit trois choses, dans cet ordre : où en est-on, ce qui s'est passé au
   dernier accord, et ce qui reste en désaccord. La troisième est la seule qui
   compte vraiment — une fusion silencieuse qui tranche à votre place est une
   perte de données polie.
   ===================================================================== */

/* « il y a trois minutes » se lit mieux qu'un horodatage quand on vient de
   cliquer, et une date quand cela remonte à hier. */
function nuageQuand(quand) {
  if (!quand) return t('nuage.jamais');
  const s = Math.round((Date.now() - quand) / 1000);
  if (s < 60) return t('nuage.instant');
  if (s < 3600) return t('nuage.ilYa', {n: Math.round(s / 60)});
  const d = new Date(quand);
  const aujourdhui = new Date().toDateString() === d.toDateString();
  const heure = d.toLocaleTimeString(localeAffichage(), {hour: '2-digit', minute: '2-digit'});
  return aujourdhui ? t('nuage.aujourdhui', {heure}) : t('nuage.leA', {date: d.toLocaleDateString(localeAffichage()), heure});
}

const NUAGE_LISTES = tableTraduite(['collection', 'enCours', 'deck', 'sideboard', 'considering'], 'nuage.liste.');
const NUAGE_CHAMPS = tableTraduite(['commander', 'format', 'custom', 'budget', 'ciblesRoles', 'achats', 'nom', 'statut', 'restrictions', 'exemplairesPropres'], 'nuage.champ.');

/* Un désaccord porte le deck où il a eu lieu : « Sol Ring » ne dit rien si
   l'on en joue dans trois decks. */
function nuageOu(c) {
  return c.deck ? ` <span class="muted">— ${esc(c.deck)}</span>` : '';
}

/* Les désaccords que la fusion n'a pas pu trancher seule. On les nomme : la
   carte, ce que chaque appareil en disait, et ce qui a été retenu. Sans cette
   liste, « synchronisé » serait un mot qui cache une décision. */
function nuageConflits() {
  if (!NUAGE.conflits.length) return '';
  const lignes = NUAGE.conflits.slice(0, 10).map(c => c.nom
    ? `<div class="puce">${esc(c.nom)} <span class="muted">(${esc(NUAGE_LISTES[c.liste] || c.liste)})</span>${nuageOu(c)} :
        ${t('nuage.conflitQte', {local: c.local, distant: c.distant, retenu: c.retenu})}</div>`
    : `<div class="puce">${esc(NUAGE_CHAMPS[c.champ] || c.champ)}${nuageOu(c)} : ${t('nuage.conflitChamp')}</div>`);
  const reste = NUAGE.conflits.length - 10;
  return `<div class="warnbox">
    <b>${t('nuage.desaccords', {n: NUAGE.conflits.length})}</b>
    ${t('nuage.desaccordsAide')}
    ${lignes.join('')}
    ${reste > 0 ? `<div class="small muted">…${t('commun.etAutres', {n: reste})}</div>` : ''}
  </div>`;
}

/* L'état en une ligne, avec sa pastille. */
function nuageEtatLigne() {
  const teintes = {repos: 'muted', marche: '', ok: 'ok-txt', erreur: 'bad-txt'};
  const mots = tableTraduite(['repos', 'marche', 'ok', 'erreur'], 'nuage.etat.');
  const cls = teintes[NUAGE.etat] || 'muted';
  return `<div class="small"><span class="${cls === 'muted' ? 'muted' : ''}"
    style="${cls === 'ok-txt' ? 'color:var(--ok-txt)' : cls === 'bad-txt' ? 'color:var(--bad-txt)' : ''}">
    ${esc(mots[NUAGE.etat] || NUAGE.etat)}</span>${NUAGE.msg ? ` — ${esc(NUAGE.msg)}` : ''}</div>`;
}

/* Ce que Dropbox a répondu mot pour mot, quand il a refusé. Sélectionnable :
   c'est cette phrase-là qu'on recopie pour comprendre, et un résumé tronqué en
   « other/… » n'apprend rien à personne. */
function nuageDetail() {
  if (!NUAGE.detail) return '';
  return `<div class="nuage-detail">${esc(NUAGE.detail)}</div>`;
}

/* Sans origine http, la connexion est impossible : Dropbox n'accepte de
   revenir que sur une adresse qu'il a pu enregistrer, et `file://` n'en est
   pas une. On le dit avant le bouton plutôt que de laisser l'utilisateur
   buter sur une erreur réseau. */
function nuageAvertissementOrigine() {
  if (location.protocol !== 'file:') return '';
  return `<div class="warnbox">
    ${t('nuage.fichierLocal')}
    <div class="puce">${t('nuage.githubPages')}</div>
    <div class="puce">${t('nuage.serveurLocal')}</div>
    ${t('nuage.resteFonctionne')}
  </div>`;
}

/* Non connecté : la clé de l'application, et de quoi la créer. La clé n'est
   demandée que si le code n'en porte pas (`NUAGE_DBX_CLE`) — une fois
   inscrite là, les deux appareils n'ont plus qu'à cliquer. */
function nuageCorpsDeconnecte() {
  const cle = NUAGE.appKey || '';
  return `${nuageAvertissementOrigine()}
    <div class="small muted">${t('nuage.aucunServeur')}</div>
    ${NUAGE_DBX_CLE ? '' : `<div class="field">
      <label class="lab" for="nuageCle">${t('nuage.cle')}</label>
      <input id="nuageCle" type="text" value="${esc(cle)}" data-act="nuageCle"
             placeholder="abcdef1234567890" autocomplete="off" spellcheck="false">
      <div class="small muted">${t('nuage.creerCle', {uri: esc(location.origin + location.pathname.replace(/index\.html$/, ''))})}</div>
    </div>`}
    <div class="row" style="gap:6px;margin-top:6px">
      <button type="button" class="btn sm pri" data-act="nuageConnecter"
        ${(NUAGE_DBX_CLE || cle) ? '' : 'disabled'}>${t('nuage.connecter')}</button>
    </div>`;
}

/* Connecté : qui, quand, combien, et les gestes. */
function nuageCorpsConnecte() {
  return `<div class="small">${t('nuage.compte')} <b>${esc(NUAGE.compte || t('nuage.connecte'))}</b></div>
    <div class="field">
      <label class="lab" for="nuageNom">${t('nuage.nomAppareil')}</label>
      <input id="nuageNom" type="text" value="${esc(NUAGE.appareil)}" data-act="nuageNom"
             style="width:220px" autocomplete="off">
      <div class="small muted">${t('nuage.nomAide')}</div>
    </div>
    ${nuageEtatLigne()}
    <div class="small muted">${t('nuage.dernier')} ${esc(nuageQuand(NUAGE.dernier))}${
      NUAGE.dernierPar && NUAGE.dernierPar !== NUAGE.appareil
        ? ', ' + esc(t('nuage.ecritPar', {nom: NUAGE.dernierPar})) : ''}${
      NUAGE.octets ? ` · ${esc(nuagePoids(NUAGE.octets))}` : ''}</div>
    ${nuageDetail()}
    ${nuageConflits()}
    <label class="row small" style="gap:8px;margin-top:6px">
      <input type="checkbox" id="nuageAuto" ${NUAGE.auto ? 'checked' : ''} data-act="nuageAuto">
      ${t('nuage.auto')}
    </label>
    <div class="small muted">${t('nuage.autoAide')}</div>
    <div class="row" style="gap:6px;margin-top:6px">
      <button type="button" class="btn sm pri" data-act="nuageMaintenant"
        ${NUAGE.enCours ? 'disabled' : ''}>${t('nuage.maintenant')}</button>
      <button type="button" class="btn sm" data-act="nuageVersions"
        ${NUAGE.enCours ? 'disabled' : ''}>${t('nuage.versions')}</button>
      <button type="button" class="btn sm" data-act="nuageTester"
        ${NUAGE.enCours ? 'disabled' : ''}>${t('nuage.tester')}</button>
      <button type="button" class="btn sm danger" data-act="nuageDeconnecter">${t('gnuage.deconnecter')}</button>
    </div>
    <div class="small muted">${t('nuage.versionsAide')}</div>
    <div class="small muted">${t('nuage.testerAide')}</div>
    <div class="small muted">${t('nuage.deconnecterAide')}</div>`;
}

function corpsNuage() {
  return `<div id="blocNuage">${nuageConnecte() ? nuageCorpsConnecte() : nuageCorpsDeconnecte()}</div>`;
}
