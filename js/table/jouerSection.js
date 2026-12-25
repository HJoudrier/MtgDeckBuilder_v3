/* =====================================================================
   js/table/jouerSection.js — La page « Jouer » : une nouvelle partie

   On s'y assoit soi-même à la table : son nom, son deck et ce que le moteur
   en comprend, puis les autres sièges — des joueurs automatiques avec un
   deck de l'atelier, ou des invités à distance qui rejoignent par QR code.
   De là, on commence la partie, on rejoint la table qu'un autre héberge, ou
   l'on reprend une partie interrompue. La partie elle-même s'ouvre en plein
   écran (js/table/tableRendu.js).

   Le salon d'hier était une fenêtre plein écran qui cachait l'atelier ; on
   choisissait son deck sans savoir ce que le moteur en jouerait. La
   couverture du deck se lit désormais à côté de son choix.
   ===================================================================== */

let COUV_JOUER = {cle: null, val: null};

/* Ce que le moteur comprend du deck choisi, gardé sous la signature du deck,
   des comportements écrits à la main et des sources de cartes. */
function couvertureDeMoi() {
  const src = sourceDeMoi(), cub = cubeletDuSalon();
  const cle = [...(cub ? [S.table.cubelet, cub.maj] : [src, signatureSource(src)]), signatureComportements(), CAT.date, CAT.cartes.length, SIM_CARTES.size,
    typeof FORGE !== 'undefined' ? FORGE.textes.size : 0].join('|');
  if (COUV_JOUER.cle !== cle) {
    const siege = cub ? siegeCubelet(cub) : siegeSource(src);
    COUV_JOUER = {cle, val: siege ? siege.couverture : null};
  }
  return COUV_JOUER.val;
}

/* Le bloc de couverture : le taux, le bilan, et les cartes que le moteur ne
   joue qu'en partie ou pas du tout — chacune se décrit à la main. */
function couvertureJouerHTML() {
  const c = couvertureDeMoi();
  if (!c) return '';
  const lignes = c.cartes.slice(0, 60).map(x => `<div class="sim-ligne">
      <span class="sim-etat ${x.etat}">${t('couv.' + x.etat)}</span> ${esc(x.nom)}${x.n > 1 ? ` ×${x.n}` : ''}${x.manuel ? ` <span class="small muted">${t('simSec.mainLibre')}</span>` : ''}
      <span class="sim-gestes"><button type="button" class="btn sm" data-act="simComportement" data-carte="${esc(x.nom)}">${t('simSec.decrire')}</button></span>
    </div>`).join('');
  return `<div class="sim-bloc">
    <h3>${t(cubeletDuSalon() ? 'cubelet.couverture' : 'jouer.couverture')}</h3>
    <div class="row mb-2">${badgeCouverture(c.taux)}
      <span class="small">${t('simSec.bilan', {c: c.complete, p: c.partielle, i: c.injouable})}${c.manquantes.length ? ' · ' + t('simSec.inconnues', {n: c.manquantes.length}) : ''}</span></div>
    ${c.cartes.length ? `<details class="sim-couv"><summary class="small">${t('jouer.voirCartes', {n: c.cartes.length})}</summary>
      <div class="sim-liste">${lignes}</div></details>` : `<div class="small muted">${t('simSec.toutCompris')}</div>`}
  </div>`;
}

/* Les trois issues de la page : commencer, rejoindre, reprendre. */
function actionsJouerHTML() {
  const pret = salonPret();
  return `<div class="row">
      <button type="button" class="btn pri" data-act="tCommencer" ${pret ? '' : 'disabled'}>${t('salon.commencer')}</button>
      <span class="small muted">${t(cubeletDuSalon() ? 'cubelet.commencerAide' : 'salon.commencerAide')}</span>
    </div>
    <div class="row mt-3">
      <button type="button" class="btn" data-act="tRejoindre" title="${t('simSec.rejoindreAide')}">${t('simSec.rejoindre')}</button>
      ${typeof TABLE_SAUVEE !== 'undefined' && TABLE_SAUVEE ? `<button type="button" class="btn" data-act="tReprendre"
        title="${esc(t('simSec.reprendreAide', {date: new Date(TABLE_SAUVEE.date).toLocaleString(localeAffichage())}))}">${t('simSec.reprendre')}</button>` : ''}
    </div>`;
}

function renderP() {
  const corps = document.getElementById('bodyP'), indice = document.getElementById('hintP');
  if (!corps) return;
  if (indice) indice.textContent = t('jouer.indice');
  if (S.onglet !== 'jouer') return;
  /* Une partie en cours a la main : la page attend qu'elle se ferme. */
  if (TABLE.ouverte) return;
  preparerSalon();
  if (!simCartesChargees) { chargeSimCartes().then(() => { COUV_JOUER.cle = null; if (S.onglet === 'jouer') renderP(); }); }
  const sources = sourcesDeDecks();
  const a = releveAncre();
  corps.innerHTML = `<div class="sim-grille">
      <div class="sim-bloc"><h3>${t('jouer.vous')}</h3>${salonMoiHTML(sources)}</div>
      <div class="sim-bloc">${salonSiegesHTML(sources)}</div>
    </div>
    ${couvertureJouerHTML()}
    <div class="sim-bloc">${actionsJouerHTML()}</div>`;
  restaureAncre(a);
}
