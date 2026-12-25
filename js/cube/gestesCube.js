/* =====================================================================
   js/cube/gestesCube.js — Les gestes du cube et du draft

   Un maillon de la cascade de `js/socle/app.js` : il rend `true` s'il a traité le
   geste.
   ===================================================================== */

function gestesCube(act, b) {
  if (!act || !/^(?:cube|draft|epreuve)/.test(act)) return false;
  if (act === 'cubeListe') { vueCube('liste'); return true; }
  if (act === 'cubeOuvre') { vueCube('cube', b.dataset.cube); return true; }
  if (act === 'cubeNouveau') { ouvreFenCube(''); return true; }
  if (act === 'cubeLance') { lanceCube(); return true; }
  if (act === 'cubeletJoue') { joueCubelet(b.dataset.cube); return true; }
  if (act === 'cubeletQuitte') { quitteCubelet(); return true; }
  if (act.startsWith('draft')) return gestesDraft(act, b);
  if (act.startsWith('epreuve')) return gestesEpreuve(act, b.dataset.cube);

  /* Les gestes qui suivent portent sur le cube ouvert. */
  const c = cubeOuvert(), nom = b.dataset.nom;
  if (!c || CUBE_EN_COURS) return true;
  if (act === 'cubeRefaire') ouvreFenCube(S.cubeVue.cle);
  else if (act === 'cubeComplete') travailCube(async () => {
    const r = await completeCube(c);
    toast(r.noms.length ? t('cube.completees', {n: r.noms.length}) : t('cube.rienAAjouter'));
  });
  else if (act === 'cubeVerrou') { basculeVerrouCube(c, nom); repeintCube(act, nom); }
  else if (act === 'cubeRetire') { retireDuCube(c, nom); renderS(); toast(t('cube.retiree', {nom: nomAffiche(nom)})); }
  else if (act === 'cubeRemplace') {
    let neuve = null;
    travailCube(async () => { neuve = await remplaceDansCube(c, nom); }).then(() => {
      if (neuve) repeintCube(act, neuve);
      toast(neuve ? t('cube.remplacee', {nom: nomAffiche(nom), par: nomAffiche(neuve)}) : t('cube.sansRemplacante', {nom: nomAffiche(nom)}));
    });
  }
  else if (act === 'cubeAjoute') ouvreAjoutCube();
  else if (act === 'cubeAjouteOui') verseAjoutCube(c);
  else if (act === 'cubeExporte') ouvreExportCube(c, b.dataset.quoi === 'achats');
  else if (act === 'cubeCopie') navigator.clipboard.writeText(document.getElementById('cubeTexte').value).then(() => toast(t('cube.copie')));
  else if (act === 'cubeTelecharge') telechargeCube(c);
  else if (act === 'cubeSupprime') ouvreSuppressionCube(c);
  else if (act === 'cubeSupprimeOui') {
    oublieEpreuve(S.cubeVue.cle);
    delete S.cubes[S.cubeVue.cle];
    if (S.table.cubelet === S.cubeVue.cle) S.table.cubelet = '';
    closeDialog();
    vueCube('liste');
    toast(t('cube.supprime', {nom: c.nom}));
  }
  return true;
}

function gestesEpreuve(act, cle) {
  if (act === 'epreuveArrete') arreteEpreuve();
  else if (!S.cubes[cle]) return true;
  else if (act === 'epreuvePrepare') ouvreFenEpreuve(cle);
  else if (act === 'epreuveVoir') vueCube('epreuve', cle);
  else if (act === 'epreuveLance') { closeDialog(); lanceEpreuve(cle, {...EPREUVE_CHOIX}); }
  return true;
}

function gestesDraft(act, b) {
  if (act === 'draftPrepare') { if (S.cubes[b.dataset.cube]) ouvrePrepareDraft(b.dataset.cube); return true; }
  if (act === 'draftCommence') {
    const n = document.getElementById('draftJoueurs');
    if (n && ouvreDraft(b.dataset.cube, +n.value)) { closeDialog(); vueCube('draft'); }
    return true;
  }
  if (!S.draft) return true;
  if (act === 'draftReprend') vueCube('draft');
  else if (act === 'draftChoisit') { if (DRAFT_CHOISIE === b.dataset.nom) prendEtMontre(b.dataset.nom); else choisitCarteDraft(b.dataset.nom); }
  else if (act === 'draftPrend') prendEtMontre(DRAFT_CHOISIE);
  else if (act === 'draftAbandonne') ouvreAbandonDraft();
  else if (act === 'draftTermine') {
    const cle = S.draft.cube;
    S.draft = null;
    closeDialog();
    vueCube(S.cubes[cle] ? 'cube' : 'liste', cle);
  }
  else if (act === 'draftMonDeck') {
    const cle = rangeDeckDraft(0);
    activerDeck(cle);
    activerOnglet('deck');
  }
  else if (act === 'draftJoue') joueContreDraft(b.dataset.i);
  return true;
}

/* Prendre la carte, et montrer le booster suivant depuis le haut. */
function prendEtMontre(nom) {
  if (!prendDraft(nom)) return;
  DRAFT_CHOISIE = '';
  renderS();
  const haut = document.getElementById('secS');
  if (haut && haut.getBoundingClientRect().top < 0) allerVersSection('secS');
  const premiere = document.querySelector('.draft-carte');
  if (premiere) premiere.focus({preventScroll: true});
}
