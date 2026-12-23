/* =====================================================================
   js/forge/regles/forgeProtegeAttaches.js — Ce que la protection fait tomber

   Une protection interdisait de cibler, de bloquer et de blesser, mais laissait en place ce qui était
   déjà attaché : Pacifism tenait bon sur une créature devenue protégée du blanc. La règle 702.16c et d
   défait l'aura (au cimetière) et l'équipement (détaché, il reste en jeu).

   « This effect doesn't remove this Aura » (Black Ward, Flickering Ward, Spectra Ward) est le quatrième
   champ du mot-clé chez Forge : cette protection-là, et elle seule, épargne ce qu'il désigne.
   ===================================================================== */

/* L'aura de la carte elle-même, ou toute aura ou tout équipement du même contrôleur (Spectra Ward), ou toute aura. */
function epargnee(P, x, a) {
  return x.sauf.split(',').some(v => v === 'Card.CardUID_HostCardUID' ? a.id === x.de.id
    : / Player\.PlayerUID_HostCardControllerUID$/.test(v) ? a.ctrl === x.de.ctrl && (/^Aura/.test(v) ? !!a.def.aura : !a.def.aura)
      : forgeValideObjet(P, a, v, x.de, x.de.ctrl, null, true));
}

/* L'hôte est-il protégé contre ce qui lui est attaché ? */
function rejetteAttache(P, a, h) {
  if (!(car(P, h).mots & MOT.PROTECTION)) return false;
  const coul = car(P, a).couleurs, sauves = (h._statSauf || []).filter(x => epargnee(P, x, a));
  const avant = [h._statProt, h._statProtF];
  /* On retire, le temps de juger, une fois chaque couleur et chaque filtre des protections qui l'épargnent :
     une autre protection de la même couleur le fait tomber quand même. */
  if (sauves.length) {
    const reste = (h._statProt || []).slice();
    sauves.forEach(x => x.couleurs.forEach(c => { const i = reste.indexOf(c); if (i >= 0) reste.splice(i, 1); }));
    h._statProt = reste;
    h._statProtF = (h._statProtF || []).filter(f => !sauves.some(x => x.filtres.includes(f)));
  }
  const r = protectionsDe(h).some(k => coul.includes(k)) || protegeFiltre(P, h, a);
  [h._statProt, h._statProtF] = avant;
  return r;
}

auraOrpheline = (g => function (P, o) {
  const h = o.att != null && o.attJoueur == null ? obj(P, o.att) : null;
  if (!h || h.zone !== 'champ' || !rejetteAttache(P, o, h)) return g(P, o);
  /* Une créature de bestow ne meurt pas : elle redevient créature, comme quand son hôte s'en va. */
  if (o.def.bestowDe) { o.att = null; return g(P, o); }
  return true;
})(auraOrpheline);

appliqueSBA = (g => function (P) {
  let change = false;
  for (const id of P.champ) {
    const o = obj(P, id), h = o.att != null && !o.def.aura ? obj(P, o.att) : null;
    if (h && h.zone === 'champ' && rejetteAttache(P, o, h)) { o.att = null; P.ver++; change = true; jn(P, 'jn.detache', {carte: o.def.nom}); }
  }
  return g(P) || change;
})(appliqueSBA);
