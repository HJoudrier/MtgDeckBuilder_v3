/* =====================================================================
   js/fenetres/fenParametres.js — Fenêtre « Paramètres »

   Ouverte par l'engrenage de l'en-tête. Des réglages généraux vivaient dans
   deux fenêtres ouvertes par des étiquettes qu'on ne devinait pas cliquables :
   la sauvegarde locale, l'apparence et le catalogue sont désormais trois
   sections d'une seule fenêtre.

   Elle mêle deux natures, et le dit : les réglages du catalogue attendent
   « Appliquer » — filtrer coûte près d'une seconde sur un grand catalogue —,
   tandis que les actions — enregistrer, exporter, mettre à jour, effacer —
   agissent au clic. Différer « effacer l'archive » derrière un bouton de
   validation serait déroutant.
   ===================================================================== */

/* Une section de la fenêtre : un titre, une phrase qui dit ce qu'elle règle,
   et son contenu. */
function sectionParametres(titre, chapeau, corps) {
  return `<div class="param-sec">
    <h4>${esc(titre)}</h4>
    ${chapeau ? `<div class="small muted param-chapeau">${chapeau}</div>` : ''}
    ${corps}
  </div>`;
}

/* L'apparence : le thème sombre, le dessin d'origine de l'atelier, ou le
   papier clair. La case agit au clic — un thème se juge à l'œil, et le faire
   attendre « Appliquer » obligerait à fermer la fenêtre pour voir ce qu'on
   essaie. */
function corpsApparence() {
  return `<label class="choix">
      <input type="checkbox" data-act="modeSombre" ${S.sombre ? 'checked' : ''}>
      ${t('parametres.modeSombre')}
    </label>
    <div class="small muted">${t('parametres.modeSombreAide')}</div>`;
}

/* La langue : deux boutons radio qui agissent au clic, comme le thème — une
   langue se juge à l'œil (js/socle/langue.js). */
function corpsLangue() {
  const l = langue();
  return `<div class="row" role="radiogroup" aria-label="${esc(t('parametres.langue'))}">
      ${Object.entries(LANGUES).map(([k, nom]) => `<label class="choix">
        <input type="radio" name="langue" value="${k}" data-act="langue" ${k === l ? 'checked' : ''}> ${esc(nom)}
      </label>`).join('')}
    </div>
    <div class="small muted">${t('parametres.langueAide')}</div>
    <div class="field">
      <label class="choix">
        <input type="checkbox" data-act="surcouche" ${S.surcouche !== false ? 'checked' : ''}>
        ${t('parametres.surcouche')}
      </label>
      <div class="small muted">${t('parametres.surcoucheAide')}</div>
    </div>`;
}

function corpsCatalogue() {
  return avecBrouillon(() => `<div class="field">
      <label class="lab" for="catMax">${t('parametres.catMax')}</label>
      <input id="catMax" type="number" min="100" step="1000" value="${S.candidatsMax}" data-cand style="width:120px">
      <div class="small muted">${t('parametres.catMaxAide')}</div>
    </div>
    <div class="field">
      <label class="choix">
        <input type="checkbox" data-act="catNumeriques" ${S.catalogueNumeriques ? 'checked' : ''} style="width:auto;margin:0">
        ${t('parametres.numeriques')}
      </label>
      <div class="small muted">${t('parametres.numeriquesAide')}</div>
    </div>
    <div class="warnbox">${t('parametres.attendAppliquer')}</div>
    ${blocCatalogue()}`);
}

/* Le corps entier, les trois sections à la suite. La sauvegarde vient en
   tête : c'est d'elle que dépend tout ce qui suit.

   Une section « Collection » y tenait le décompte des cartes, des exemplaires
   et leur valeur, avec trois boutons : les chiffres, la section Collection les
   donne déjà et mieux — sa phrase de causes dit en plus ce que chaque filtre
   écarte —, et les trois boutons sont ceux de sa barre. Deux endroits pour une
   même chose, dont l'un obligeait à ouvrir une fenêtre pour lire ce qui était
   affiché derrière. */
function corpsParametres() {
  return `<div class="params">
    ${sectionParametres(t('parametres.secSauvegarde'), t('parametres.secSauvegardeAide'), corpsSauvegarde())}
    ${sectionParametres(t('parametres.secSynchro'), t('parametres.secSynchroAide'), corpsNuage())}
    ${sectionParametres(t('parametres.langue'), t('parametres.langueChapeau'), corpsLangue())}
    ${sectionParametres(t('parametres.secApparence'), t('parametres.secApparenceAide'), corpsApparence())}
    ${sectionParametres(t('parametres.secCatalogue'), t('parametres.secCatalogueAide'), corpsCatalogue())}
    ${sectionParametres(t('parametres.secForge'), t('parametres.secForgeAide'), corpsForge() + couvertureCollectionHTML())}
  </div>`;
}

/* La fenêtre reste ouverte pendant qu'une archive se charge ou qu'un réglage
   change : son corps est réécrit sur place, le défilement gardé, et les
   champs de fichier rebranchés — l'ancien HTML emportait leurs écouteurs. */
function majFenetreParametres() {
  const dlg = document.getElementById('dlg');
  if (!dlg || !dlg.open) return;
  const corps = document.getElementById('dlgBody');
  if (!corps || !document.getElementById('blocCatalogue')) return;
  const y = corps.scrollTop;
  corps.innerHTML = corpsParametres();
  corps.scrollTop = y;
  brancherParametres();
}

function brancherParametres() {
  if (typeof brancherSauvegarde === 'function') brancherSauvegarde();
  if (typeof brancherRestauration === 'function') brancherRestauration();
  if (typeof brancherCatalogue === 'function') brancherCatalogue();
}

async function appliquerParametres() {
  verseBrouillon();
  await filtrerAvecProgression();
  closeDialog();
}

function openParametresModal() {
  openDialog(t('parametres.titre'), corpsParametres(),
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.fermer')}</button>
     <button type="button" class="btn pri" data-act="appliquerParametres">${t('commun.appliquer')}</button>
     ${zoneProgression()}`, true);
  ouvreBrouillon(['candidatsMax', 'catalogueNumeriques'], majFenetreParametres);
  brancherParametres();
  /* La couverture de la collection a pu attendre les cartes du mode de jeu. */
  if (typeof majCouvertureCollection === 'function') majCouvertureCollection();
}

/* « Appliquer » verse le brouillon puis recalcule, comme pour les filtres :
   changer de format reprend l'atelier tout autant qu'un critère. */
async function appliquerFormat() {
  verseBrouillon();
  await filtrerAvecProgression();
  closeDialog();
}

