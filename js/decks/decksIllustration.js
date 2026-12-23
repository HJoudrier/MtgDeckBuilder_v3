/* =====================================================================
   js/decks/decksIllustration.js — L'illustration d'un deck

   Chaque deck a une image : l'illustration d'une de ses cartes (le cadrage
   `art_crop` de Scryfall, sans le cadre ni le texte). Ce qu'on choisit
   — `d.illustration`, le nom de la carte — l'emporte ; sans choix, c'est
   le commandant, qui est le visage d'un deck de commandant ; et à défaut de
   commandant, la carte phare : la plus chère des cartes qui ne sont pas des
   terrains, à égalité la première par ordre alphabétique, de quoi donner à
   un deck de soixante cartes une image qui ne change pas d'un rendu à
   l'autre.

   Un choix qui n'est plus dans le deck — la carte a été retirée — se tait :
   le défaut reprend, sans rien effacer, et la carte revenue retrouve son
   rôle. L'image, elle, vient de l'index des visuels (js/table/tableImages.js) :
   inconnue d'abord, elle se demande, et `majIllustrations()` la pose sur les
   éléments qui l'attendent quand elle arrive, sans repeindre la page.
   ===================================================================== */

/* Une carte du deck, de sa réserve, de ses pistes, ou son commandant. */
function carteDuDeck(d, nom) {
  return !!nom && !!find(nom) && (d.commander === nom || d.deck.has(nom) || CLES_ANNEXES.some(k => d[k].has(nom)));
}

/* La carte phare d'un deck sans commandant. */
function cartePhare(d) {
  let phare = null;
  d.deck.forEach((q, nom) => {
    const c = find(nom);
    if (!c || c.isLand || c.isToken) return;
    if (!phare || c.cmc > phare.cmc || (c.cmc === phare.cmc && nom < phare.name)) phare = c;
  });
  return phare ? phare.name : null;
}

/* Ce qui illustre un deck quand on n'a rien choisi. */
function illustrationParDefaut(d) {
  return d.commander && find(d.commander) ? d.commander : cartePhare(d);
}

/* La carte qui illustre le deck `cle`, ou `null` d'un deck vide. */
function illustrationDeck(cle) {
  const d = S.decks[cle];
  if (!d) return null;
  return carteDuDeck(d, d.illustration) ? d.illustration : illustrationParDefaut(d);
}

/* Les cartes qu'on peut choisir : le commandant d'abord, puis la liste, puis les annexes, chacune une fois. */
function cartesIllustrables(d) {
  const noms = [d.commander, ...[...d.deck.keys()].sort(), ...CLES_ANNEXES.flatMap(k => [...d[k].keys()].sort())];
  return [...new Set(noms)].filter(n => n && find(n) && !find(n).isToken);
}

/* Poser sur chaque élément qui attend une illustration (`data-illu`, le nom de la carte) l'image que l'on connaît. Appelée
   après chaque rendu, et à l'arrivée d'une image (`chercheImagesTable()`, js/table/tableImages.js) : l'élément est mis à jour là
   où il est, la page n'est pas réécrite. */
function majIllustrations(racine) {
  (racine || document).querySelectorAll('[data-illu]').forEach(el => {
    const nom = el.dataset.illu;
    const u = nom ? imageCarte(nom, 'art_crop') : null;
    if (u && el.dataset.illuUrl !== u) {
      el.style.backgroundImage = `url('${u}')`;
      el.dataset.illuUrl = u;
      el.classList.add('illu-ok');
    } else if (!u && el.dataset.illuUrl) {
      el.style.backgroundImage = '';
      delete el.dataset.illuUrl;
      el.classList.remove('illu-ok');
    }
  });
}
