/* =====================================================================
   js/collection/statsThemes.js — Charger un lot de thèmes EDHREC, pour les statistiques

   Les archétypes d'une collection ne se lisent que si les cartes de chaque
   thème sont connues. Les filtres ne les chargent qu'un à un, à la demande ;
   la page des statistiques, elle, en charge un lot d'un geste, avec un
   compteur. EDHREC en publie plusieurs centaines : un lot prend les plus
   populaires — la liste est déjà dans cet ordre —, et le bouton en offre la
   suite par tranches, plutôt qu'une attente de plusieurs minutes.

   Pendant le lot, `ARCH_BASE.lot` coupe la sauvegarde et le repeint que
   `chargerThemeEdhrec()` fait à chaque thème : quatre-vingts écritures dans
   IndexedDB et quatre-vingts rendus d'ensemble n'apporteraient rien. Une
   seule sauvegarde, à la fin.
   ===================================================================== */

const STATS_LOT = {actif: false, fait: 0, total: 0, echec: false};
const STATS_LOT_TAILLE = 60;     // thèmes par lot
const STATS_LOT_ECHECS = 5;      // échecs d'affilée qui interrompent le lot

/* Les thèmes à aller chercher : ceux qu'EDHREC publie et dont nous n'avons
   pas les cartes. Un thème tombé en erreur est retenté — `chargerThemeEdhrec()`
   refuse de rien faire pour un thème déjà inscrit, d'où l'oubli de l'échec. */
function themesAChargerStats(max) {
  const slugs = (ARCH_BASE.liste || []).map(x => x.slug).filter(slug => {
    const th = ARCH_BASE.themes[slug];
    return (!th || th.erreur) && !ARCH_BASE.enCours.has(slug);
  });
  return max ? slugs.slice(0, max) : slugs;
}

async function chargerThemesStats() {
  if (STATS_LOT.actif) return;
  STATS_LOT.actif = true;
  STATS_LOT.fait = 0; STATS_LOT.total = 0; STATS_LOT.echec = false;
  ARCH_BASE.lot = true;
  renderA();
  try {
    /* La liste des thèmes d'abord : sans elle, rien à charger. */
    if (!ARCH_BASE.liste.length) await chargerArchetypesEdhrec();
    const slugs = themesAChargerStats(STATS_LOT_TAILLE);
    STATS_LOT.total = slugs.length;
    let echecs = 0;
    for (const slug of slugs) {
      /* Un thème en erreur est oublié pour être retenté au prochain lot ;
         `chargerThemeEdhrec()` refuse de rien faire pour un thème inscrit. */
      const th = ARCH_BASE.themes[slug];
      if (th && th.erreur) delete ARCH_BASE.themes[slug];
      await chargerThemeEdhrec(slug);
      STATS_LOT.fait++;
      echecs = ARCH_BASE.themes[slug] && ARCH_BASE.themes[slug].erreur ? echecs + 1 : 0;
      if (echecs >= STATS_LOT_ECHECS) { STATS_LOT.echec = true; break; }
      /* Le compteur se rafraîchit par paliers : repeindre la page à chaque
         thème ferait trembler la lecture. */
      if (STATS_LOT.fait % 6 === 0) renderA();
      await pauseEdhrec();
    }
  } finally {
    ARCH_BASE.lot = false;
    STATS_LOT.actif = false;
    if (typeof sauverArchetypesEdhrec === 'function') sauverArchetypesEdhrec();
    renderAll();
  }
}
