/* =====================================================================
   js/fenetres/fenEditions.js — La fenêtre des éditions d'une carte

   La fiche ne montre qu'un visuel, celui que la carte porte. Sous lui, un
   bouton dit combien d'exemplaires on possède, et mène ici : une grille de
   toutes les éditions que Scryfall publie ; sous chacune, « 2x ECL n°241 »
   dit combien on en possède. Les cartes y ont la taille de celles de la grille
   d'où l'on vient (`largeurCarteGrille()`, js/interface/ficheVisuel.js), et leur prix
   d'achat estimé sous la légende, selon les préférences du budget.
   Toucher une édition la retient : son illustration devient celle de la carte
   (`choisirVersion()`, js/cloud/versions.js), et son halo doré passe de l'une à
   l'autre sans que la grille soit réécrite, pour que le lecteur ne perde pas
   sa place au milieu de quarante vignettes.

   « Griser » efface les éditions qu'on ne possède pas, pour faire ressortir
   les autres. Le réglage se range dans `S.versionsGrisees`.

   Les éditions publiées se cherchent à l'ouverture, une fois par carte ;
   la grille s'écrit d'abord avec ce qu'on possède, puis se complète.
   ===================================================================== */

/* L'éditions dont la fenêtre est ouverte : une réponse tardive de Scryfall ne
   doit repeindre que la fenêtre qui l'attend, jamais une autre. */
let EDITIONS_VUE = '';

function editionsOuvertes(nom) {
  const g = document.querySelector('#dlgBody .eds[data-eds]');
  return !!g && g.getAttribute('data-eds') === nom;
}

/* Les éditions à montrer : toutes celles que Scryfall publie, puis celles de
   la collection qu'il n'a pas rapportées — une impression importée peut
   manquer à sa liste, et la masquer ferait croire qu'on ne la possède pas. */
function editionsDeCarte(card) {
  const vues = new Set(), out = [];
  const ajoute = v => { const c = cleVersion(v); if (c && !vues.has(c)) { vues.add(c); out.push(v); } };
  (card.editionsEtat === 'ok' ? card.editions || [] : []).forEach(ajoute);
  versionsCarte(card).forEach(ajoute);
  return out;
}

/* Exemplaires possédés d'une édition. */
function possedeVersion(card, cle) {
  const v = versionsCarte(card).find(x => cleVersion(x) === cle);
  return v ? (v.qty || 0) : 0;
}

/* Le visuel d'une édition : porté par elle, ou rapporté pour une impression
   possédée. Rien si Scryfall ne la connaît pas. */
function visuelEdition(card, v) {
  const u = (v.imgN || v.img) ? v : (card.visuels || {})[cleVersion(v)];
  return u && !u.ko && (u.img || u.imgN) ? u : null;
}

/* Le prix de tendance d'une édition, ajusté aux préférences d'achat de la fenêtre Budget — état, langue, type et
   pays du vendeur. Il vient de l'édition elle-même ; à défaut, de l'édition que la carte porte. */
function prixEdition(card, v) {
  const cle = cleVersion(v);
  const base = v.price || ((card.visuels || {})[cle] || {}).price
            || (cle === cleImpression(card.set, card.num) ? card.price : 0) || 0;
  return estimeAchat(base);
}

/* Sous la carte, ce qu'on en possède : « 2x ECL n°241 ». Pas de pastille posée sur l'image : elle en cachait un coin. */
function tuileEdition(card, v, retenue, grand) {
  const cle = cleVersion(v), qte = possedeVersion(card, cle), u = visuelEdition(card, v);
  const nom = `${v.set}${v.num ? ' n°' + v.num : ''}`;
  const aide = [nom, u && u.setName, qte ? t('acq.nEx', {n: qte}) : t('edit.nonPossedee')].filter(Boolean).join(' — ');
  const prix = prixEdition(card, v);
  /* Une édition qu'on possède n'est pas à acheter : son prix ne se compare pas au plafond. */
  const trop = !qte && prix !== null && S.budget.perCard > 0 && prix > S.budget.perCard;
  const src = u ? (grand ? (u.imgN || u.img) : (u.img || u.imgN)) : '';
  return `<button type="button" class="ver-tuile ${qte ? 'possedee' : 'hors'}${cle === retenue ? ' choisie' : ''}"
      data-act="choisirVersion" data-grille="1" data-name="${esc(card.name)}" data-cle="${esc(cle)}"
      aria-pressed="${cle === retenue}" title="${esc(aide)}" ${u ? '' : 'disabled'}>
    <span class="ver-img">${u ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`
                              : `<span class="ver-vide">${esc(v.set)}</span>`}</span>
    <span class="ver-leg">${qte ? `<b>${t('edit.nExemplaires', {n: qte})}</b> ` : ''}${esc(nom)}</span>
    <span class="ver-prix${trop ? ' trop' : ''}"${trop ? ` title="${esc(t('edit.depasse', {plafond: eur(S.budget.perCard)}))}"` : ''}>${
      prix === null ? `<span title="${esc(t('edit.prixInconnu'))}">—</span>` : '≈ ' + esc(eur(prix))}</span>
  </button>`;
}

function corpsEditions(card) {
  const larg = largeurCarteGrille();
  const vs = editionsDeCarte(card);
  const retenue = versionRetenue(card);
  const total = quantiteCollection(card.name);
  const attribue = versionsCarte(card).some(v => (v.qty || 0) > 0);
  const possedees = vs.filter(v => possedeVersion(card, cleVersion(v)) > 0).length;
  const enCours = card.editionsEtat === 'chargement';
  const grise = S.versionsGrisees && attribue;
  const etat = enCours ? `<div class="small muted">${t('visuel.recherche')}</div>`
    : card.editionsEtat === 'erreur'
      ? `<div class="small eds-ko">${esc(t('visuel.indispo', {raison: card.editionsErreur || t('vers.echec')}))}
          <button type="button" class="btn sm" data-act="editionsRetente" data-name="${esc(card.name)}">${t('edit.reessayer')}</button></div>`
    : card.editionsEtat === 'ok' && !vs.length ? `<div class="small muted">${t('visuel.aucunePapier')}</div>` : '';
  return `<div class="eds" data-eds="${esc(card.name)}" style="--ver-w:${larg}px">
    <div class="eds-barre">
      <div class="small ${total ? 'eds-ok' : 'eds-ko'}"><b>${total ? t('edit.nCollection', {n: total}) : t('edit.horsCollection')}</b>
        · ${t('edit.nEditions', {n: vs.length})}${attribue ? ` · ${t('edit.nPossedees', {n: possedees})}` : ''}</div>
      <button type="button" class="vers-s eds-griser" data-act="versionsGriser" aria-pressed="${!!S.versionsGrisees}"
        ${attribue ? '' : `disabled title="${esc(t('edit.griserImpossible'))}"`}>${t('edit.griser')}</button>
    </div>
    <div class="small muted" title="${esc(t('edit.prixAide'))}">${t('edit.prixPour', {criteres: esc(resumeCriteresAchat())})}</div>
    ${total && !attribue ? `<div class="small muted">${t('edit.sansEdition')}</div>` : ''}
    ${etat}
    <div class="eds-grille${grise ? ' grise' : ''}" role="group" aria-label="${esc(t('edit.aria'))}">
      ${vs.map(v => tuileEdition(card, v, retenue, larg > 150)).join('')}
    </div>
  </div>`;
}

/* Écrire la fenêtre, ou la réécrire sur place : le défilement est repris, la
   grille ne revient pas au début quand une réponse arrive. */
function ecritEditions(card) {
  const corps = document.getElementById('dlgBody');
  if (!editionsOuvertes(card.name)) {
    openDialog(t('edit.titre', {nom: nomAffiche(card.name)}), corpsEditions(card),
      `<button type="button" class="btn pri foot-g" data-act="ficheDepuisEditions" data-name="${esc(card.name)}">${t('edit.retourFiche')}</button>
       <button type="button" class="btn" data-act="closeDialog">${t('commun.fermer')}</button>`, true);
    return;
  }
  const y = corps.scrollTop;
  corps.innerHTML = corpsEditions(card);
  corps.scrollTop = y;
}

function ouvrirEditions(nom) {
  const card = find(nom); if (!card) return;
  semeVisuelVersion(card);
  const rouvre = () => { if (editionsOuvertes(card.name)) ecritEditions(card); };
  /* La liste publiée d'abord : c'est elle qui remplit la grille. Les visuels des
     impressions possédées viennent après, d'une seule requête. */
  const publiee = chercheToutesEditions(card);
  chercheImpressions(card).then(rouvre);
  ecritEditions(card);
  publiee.then(rouvre);
}

/* Le halo suit le choix sans réécrire la grille. */
function majHaloEditions(card) {
  const retenue = versionRetenue(card);
  document.querySelectorAll('#dlgBody .eds[data-eds] .ver-tuile').forEach(b => {
    const choisie = b.dataset.cle === retenue;
    b.classList.toggle('choisie', choisie);
    b.setAttribute('aria-pressed', choisie);
  });
}

function basculeGriser() {
  S.versionsGrisees = !S.versionsGrisees;
  scheduleSave();
  const g = document.querySelector('#dlgBody .eds-grille');
  if (g) g.classList.toggle('grise', S.versionsGrisees);
  const b = document.querySelector('#dlgBody .eds-griser');
  if (b) b.setAttribute('aria-pressed', S.versionsGrisees);
}
