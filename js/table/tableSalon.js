/* =====================================================================
   js/table/tableSalon.js — Le salon : qui s'assoit à la table, avec quel deck

   Il se peint dans la page « Jouer » (js/table/jouerSection.js), et non plus en
   plein écran par-dessus l'atelier : on y voit en même temps ce que le
   moteur comprend de son deck.

   Avant la partie, l'hôte choisit son nom et son deck, puis les autres
   sièges : un joueur automatique avec n'importe quel deck de l'atelier, le sien ou
   un deck externe, ou un invité qui rejoindra par QR code avec un
   deck de sa propre application (js/table/tableLiaison.js). Le salon se souvient
   de la dernière table (`S.table`), qu'on rejoue souvent telle quelle.
   ===================================================================== */

function sourcesDeDecks() {
  return clesDecks().map(k => ['d:' + k, S.decks[k].nom + (S.decks[k].externe ? ' ' + t('simSrc.externe') : '')]);
}

function nomDeSource(src) {
  return (S.decks[cleDeSource(src)] || {}).nom;
}

/* Le deck de l'hôte, en source (`d:clé`) : n'importe quel deck de l'atelier, le sien ou un externe.
   Une clé nue — celle d'hier — est un deck. */
function sourceDeMoi() {
  const cle = cleDeSource(S.table.deck);
  return 'd:' + (S.decks[cle] ? cle : S.deckActif);
}

/* La clé de deck que l'invité envoie : toujours un deck de l'atelier. */
function cleDeckDeMoi() {
  const s = sourceDeMoi();
  return /^d:/.test(s) ? s.slice(2) : S.deckActif;
}

/* Les sièges du salon, tels que `commenceTable()` les attend. */
function siegesDuSalon() {
  const tb = S.table, cub = cubeletDuSalon();
  const moi = {mode: 'moi', nom: tb.nom || t('salon.moi'), ...(cub ? {cubelet: tb.cubelet} : {deck: sourceDeMoi()})};
  const autres = tb.sieges.map((s, i) => s.mode === 'distant' ? (TABLE.distants && TABLE.distants[s.cle]) || {mode: 'distant', nom: t('salon.invite'), attendu: true}
    : cub ? {mode: 'ia', nom: t('salon.automateN', {n: i + 1}), fiches: fichesSansCarte()}
    : {mode: 'ia', nom: nomDeSource(s.deck) || t('salon.automate'), deck: s.deck});
  return [moi, ...autres];
}

/* Le salon est prêt quand chaque autre siège a son deck : un automate
   toujours, un invité une fois qu'il a envoyé le sien. */
function salonPret() {
  const tb = S.table;
  return tb.sieges.length >= 1 && tb.sieges.length <= siegesEnPlusMax() && tb.sieges.every(s => s.mode !== 'distant' || (TABLE.distants && TABLE.distants[s.cle] && TABLE.distants[s.cle].fiches));
}

/* Soi-même : son nom et son deck. */
function salonMoiHTML(sources) {
  const tb = S.table, cub = cubeletDuSalon();
  return `<div class="row">
      <label class="sim-champ">${t('salon.votreNom')} <input type="text" data-tsalon="nom" value="${esc(tb.nom || '')}" placeholder="${t('salon.moi')}"></label>
      ${cub ? '' : `<label class="sim-champ">${t('salon.votreDeck')} <select data-tsalon="monDeck">${optionsHTML(sources, sourceDeMoi())}</select></label>`}
    </div>${cub ? salonCubeletHTML(cub) : ''}`;
}

/* Les autres sièges : des automates avec un deck de l'atelier, ou des
   invités qui rejoignent par QR code. */
function salonSiegesHTML(sources) {
  const tb = S.table, cub = cubeletDuSalon(), plein = tb.sieges.length >= siegesEnPlusMax() ? 'disabled' : '';
  const siegeHTML = (s, i) => {
    if (s.mode === 'distant') return typeof siegeDistantHTML === 'function' ? siegeDistantHTML(s, i) : '';
    return `<div class="sim-ligne"><span class="pill">${t('salon.joueurAuto')}</span>
      ${cub ? `<b>${t('salon.automateN', {n: i + 1})}</b>` : `<select data-tsalon="deck" data-i="${i}">${optionsHTML(sources, s.deck)}</select>`}
      <span class="sim-gestes"><button type="button" class="btn sm" data-act="tSupprSiege" data-i="${i}">${t('commun.retirer')}</button></span></div>`;
  };
  return `<h3>${t('salon.autresSieges')}</h3>
      <div class="sim-liste">${tb.sieges.map(siegeHTML).join('') || `<div class="small muted">${t('salon.personne')}</div>`}</div>
      <div class="row mt-2">
        <button type="button" class="btn sm" data-act="tAjoutIA" ${plein}>+ ${t('salon.joueurAutoMaj')}</button>
        ${typeof siegeDistantHTML === 'function' ? `<button type="button" class="btn sm" data-act="tAjoutInvite" ${plein}>+ ${t('salon.inviteQR')}</button>` : ''}
      </div>
    ${cub && tb.sieges.some(s => s.mode === 'distant') ? `<div class="small muted mt-2">${t('cubelet.inviteAide')}</div>` : ''}
    ${tb.sieges.some(s => s.mode === 'distant') && !adressePublique() ? `<div class="small mt-2">${t('salon.fichier')}
      <input type="url" data-tsalon="adresse" value="${esc(tb.adresse || '')}" placeholder="https://…github.io/MtgDeckBuilder_v3/" class="tb-code"></div>` : ''}`;
}

const ETATS_INVITE = tableTraduite(['preparation', 'attente', 'connexion', 'relie', 'pret', 'absent', 'perdu'], 'salon.etat.');

/* Le siège d'un invité au salon : son QR tant qu'il n'a pas répondu, puis
   son nom et son deck. */
function siegeDistantHTML(e, i) {
  const s = TABLE.distants[e.cle];
  if (!s) return '';
  const qr = s.etat === 'attente' && s.paquet ? qrSVG(qrEcrit(texteOffre(s)), t('salon.qrInvite')) : '';
  const deck = s.fiches && !cubeletDuSalon() ? ` · ${esc(s.fiches.nom)} (${t('commun.nCartes', {n: s.fiches.cartes.reduce((n0, [, n]) => n0 + n, 0) + s.fiches.commandants.length})})` : '';
  return `<div class="sim-ligne tb-invite"><span class="pill">${t('salon.inviteMin')}</span> <b>${esc(s.nom)}</b>
    <span class="small muted">${esc(ETATS_INVITE[s.etat] || s.etat)}${deck}</span>
    <span class="sim-gestes"><button type="button" class="btn sm" data-act="tSupprSiege" data-i="${i}">${t('commun.retirer')}</button></span>
    ${qr ? `<div class="tb-qr-bloc">${qr}
      <div class="small">${t('salon.etape1')}<br>
        ${t('salon.etape2')}<br>
        ${t('salon.sansCamera')} <input type="text" data-tsalon="code" data-cle="${esc(e.cle)}" placeholder="${t('salon.codeInvite')}" class="tb-code">
        <button type="button" class="btn sm" data-act="tRelier" data-cle="${esc(e.cle)}">${t('salon.relier')}</button></div></div>` : ''}
  </div>`;
}

/* Pendant la partie, chez l'hôte : les invités qui ne répondent plus. */
function alertesInvitesHTML() {
  if (TABLE.role !== 'hote') return '';
  return Object.values(TABLE.distants).filter(s => (s.etat === 'perdu' || s.etat === 'absent' || s.etat === 'attente') && TABLE.sieges.includes(s)).map(s =>
    `<div class="tb-alerte small"><b>${esc(s.nom)}</b> — ${esc(ETATS_INVITE[s.etat])}${s.confie ? ' · ' + t('salon.joueParAutomate') : ''}
      ${s.etat === 'attente' && s.paquet ? `<div class="tb-qr-bloc">${qrSVG(qrEcrit(texteOffre(s)))}<span>${esc(t('salon.qrRepriseAide', {nom: s.nom}))}</span></div>` : ''}
      <button type="button" class="btn sm" data-act="tReprise" data-cle="${esc(s.cle)}">${t('salon.qrReprise')}</button>
      ${s.confie ? '' : `<button type="button" class="btn sm" data-act="tConfier" data-cle="${esc(s.cle)}">${t('salon.confier')}</button>`}</div>`).join('');
}

/* Le salon n'est plus une fenêtre plein écran : c'est la page « Jouer »
   (js/table/jouerSection.js). L'ouvrir, c'est y aller ; la table ne passe en plein
   écran qu'une fois la partie commencée. */
function preparerSalon() {
  if (!S.table.sieges.length) S.table.sieges = [{mode: 'ia', deck: (sourcesDeDecks().map(x => x[0]).find(k => k !== sourceDeMoi()) || sourceDeMoi())}];
  if (!TABLE.ouverte) Object.assign(TABLE, {phase: 'salon', role: 'hote'});
}

function ouvreSalon() {
  preparerSalon();
  activerOnglet('jouer');
  renderP();
}

/* Un champ de texte du salon ne repeint rien pendant qu'on tape : la page
   réécrite recréait le champ, et le curseur partait à chaque lettre. */
function reglageSalon(el) {
  const c = el.dataset.tsalon;
  if (c === 'nom') { S.table.nom = el.value.trim(); scheduleSave(); return; }
  if (c === 'adresse') { S.table.adresse = el.value.trim(); scheduleSave(); return; }
  if (c === 'monDeck') S.table.deck = el.value;
  else if (c === 'deck') S.table.sieges[+el.dataset.i].deck = el.value;
  else if (c === 'vieCubelet') S.table.cubeletVie = +el.value;
  else if (c === 'code') return;
  else if (typeof reglageInvite === 'function' && reglageInvite(c, el)) return;
  scheduleSave();
  renduTable();
}

function ajouteSiegeIA() {
  if (S.table.sieges.length >= siegesEnPlusMax()) return;
  S.table.sieges.push({mode: 'ia', deck: sourcesDeDecks()[0][0]});
  scheduleSave();
  renduTable();
}

function retireSiege(i) {
  const s = S.table.sieges[i];
  if (s && s.mode === 'distant' && typeof oublieDistant === 'function') oublieDistant(s.cle);
  S.table.sieges.splice(i, 1);
  scheduleSave();
  renduTable();
}

/* La table passe en plein écran dès le bouton, sur son écran de
   préparation : les cartes à chercher chez Scryfall peuvent prendre un
   moment. Si un siège est vide, on revient à la page. */
async function commenceDepuisSalon() {
  TABLE.sieges = siegesDuSalon();
  Object.assign(TABLE, {ouverte: true, vue: null});
  renduTable();
  await commenceTable();
  if (TABLE.phase !== 'partie') { TABLE.ouverte = false; renduTable(); }
}
