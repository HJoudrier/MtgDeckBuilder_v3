/* =====================================================================
   js/collection/gestesStats.js — Les gestes de la page Statistiques et du générateur

   Charger les thèmes EDHREC, déplier un bloc, ouvrir la fenêtre du
   générateur et la lancer ; les sélecteurs de cette fenêtre. Un maillon de la
   cascade de `js/socle/app.js`, comme les autres : il rend `true` s'il a traité
   le geste.
   ===================================================================== */

function gestesStats(act, b) {
  if (act === 'statsChargeThemes') { chargerThemesStats(); return true; }
  if (act === 'statsVoirTout') {
    STATS_TOUT[b.dataset.cle] = !STATS_TOUT[b.dataset.cle];
    renderA();
    return true;
  }
  if (act === 'genOuvre') { ouvrirGenere(); return true; }
  if (act === 'genLance') { lancerGenere(); return true; }
  return false;
}

/* Les sélecteurs de la fenêtre du générateur : ils lèvent `change`, et ne
   font que mémoriser le choix — rien n'agit avant le bouton. */
function gestesStatsChange(el) {
  if (!el.dataset.gen) return false;
  reglerGenere(el.dataset.gen, el.value);
  return true;
}
