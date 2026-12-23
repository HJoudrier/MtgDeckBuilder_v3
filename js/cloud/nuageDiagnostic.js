/* =====================================================================
   js/cloud/nuageDiagnostic.js — Éprouver la connexion, étape par étape

   « La synchronisation a échoué » ne se répare pas : un tour touche le jeton,
   le compte, la lecture et l'écriture, et chacun échoue pour des raisons
   différentes — une permission oubliée dans la console Dropbox se voit à
   l'écriture seule, un jeton révoqué dès la première étape.

   Ce diagnostic les fait dans l'ordre et **poursuit après un refus** : que la
   lecture échoue pendant que l'écriture passe désigne une permission accordée
   à moitié, ce qu'un arrêt au premier échec aurait caché. Seul un jeton mort
   interrompt tout, les étapes suivantes n'ayant alors plus de sens. Chaque
   refus rend la phrase entière de Dropbox plutôt que son résumé tronqué.

   Le fichier témoin déposé est effacé aussitôt, et porte un nom qui ne peut
   pas heurter celui des données.
   ===================================================================== */

const NUAGE_TEMOIN = '/atelier-essai-connexion.txt';

/* Une étape : son nom, et ce qu'elle a donné. L'erreur porte déjà son détail
   (`dbxErreur`) ; on n'y ajoute que ce que l'étape savait d'elle-même. */
async function nuageEtape(nom, faire) {
  try {
    const dit = await faire();
    return {nom, ok: true, dit: dit || t('diag.reussi')};
  } catch(err) {
    return {nom, ok: false, dit: err.message || String(err),
            detail: err.detail || (err.reseau ? t('nuage.cors') : '')};
  }
}

/* Supprimer le témoin. C'est une étape à part : elle demande la même
   permission d'écriture que le dépôt, et son échec isolé dirait que
   `files.content.write` a été accordée à moitié. */
async function nuageEffaceTemoin() {
  const r = await dbxAppel(`${DBX_API}/files/delete_v2`,
    {'Content-Type': 'application/json'}, JSON.stringify({path: NUAGE_TEMOIN}));
  const j = await dbxJson(r);
  if (!r.ok) throw dbxErreur(r, j, t('diag.suppressionTemoin'));
  return t('diag.temoinEfface');
}

async function nuageDiagnostic() {
  const etapes = [];
  etapes.push(await nuageEtape(t('diag.jeton'), async () => {
    await dbxJetonValide();
    const reste = Math.round((NUAGE.expire - Date.now()) / 60000);
    return t(NUAGE.rafraichir ? 'diag.valideRenouvelable' : 'diag.valide', {n: reste});
  }));

  if (etapes[0].ok) {
    etapes.push(await nuageEtape(t('diag.compte'), async () => {
      const nom = await dbxCompte();
      NUAGE.compte = nom;
      nuageEcrire();
      return nom || t('diag.compteJoint');
    }));

    etapes.push(await nuageEtape(t('diag.lecture', {chemin: NUAGE.chemin}), async () => {
      const d = await dbxLire(NUAGE.chemin);
      return d ? t('diag.lu', {poids: nuagePoids(d.octets), rev: d.rev})
               : t('diag.aucunFichier');
    }));

    etapes.push(await nuageEtape(t('diag.ecriture'), async () => {
      const octets = new TextEncoder().encode('essai ' + new Date().toISOString());
      const e = await dbxEcrire(NUAGE_TEMOIN, octets, '');
      return t('diag.depose', {rev: e.rev});
    }));

    /* Si le témoin existait déjà — un diagnostic interrompu la fois d'avant —,
       sa création est refusée en conflit : on l'efface tout de même. */
    if (etapes[3].ok || /conflict/.test(etapes[3].dit))
      etapes.push(await nuageEtape(t('diag.suppression'), nuageEffaceTemoin));
  }

  /* L'historique est une permission à part (`files.metadata.read`) : qu'elle
     manque ne gêne pas la synchronisation, mais empêche de revenir en arrière. */
  if (etapes[0].ok) etapes.push(await nuageEtape(t('diag.historique'), async () => {
    const l = await dbxVersions(NUAGE.chemin);
    return l.length ? t('diag.versions', {n: l.length}) : t('diag.aucuneVersion');
  }));

  const rate = etapes.find(e => !e.ok);
  NUAGE.etat = rate ? 'erreur' : 'ok';
  NUAGE.msg = rate ? `${rate.nom} : ${rate.dit}` : t('diag.bout');
  NUAGE.detail = etapes.map(e => `${e.ok ? '✓' : '✗'} ${e.nom} — ${e.dit}`
    + (e.detail ? '\n' + e.detail.split('\n').map(l => '    ' + l).join('\n') : '')).join('\n');
  majFenetreParametres();
  toast(rate ? t('diag.echecEtape', {nom: rate.nom}) : t('diag.toutRepond'));
}
