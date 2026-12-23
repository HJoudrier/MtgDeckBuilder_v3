/* =====================================================================
   js/decks/decksSection.js — Les sections « Mes decks » et « Decks externes »

   Une vignette par deck : son illustration, avec par-dessus son statut, sa
   synergie, son palier et sa valeur, son nom en bandeau ; dessous ses
   couleurs, ce qu'il pèse, ce qu'il possède, ce qu'il reste à acheter, son
   budget et ses restrictions. On y choisit celui sur lequel on
   travaille, on en crée, on en duplique, on en supprime.

   Un deck est à soi ou externe (`d.externe`) : les externes — de tournoi,
   d'un ami, trouvés en ligne — ont leur section, et chaque vignette porte la
   bascule de l'une à l'autre. Les deux sections s'utilisent de la même façon ;
   seule la liste d'achats les distingue (js/collection/achats.js).

   Les chiffres sont lus sur chaque dossier (`bilanDeck()`, js/decks/decks.js) et non
   sur `S` : la page montre huit decks sans avoir à basculer sur chacun, ce
   qu'un recalcul complet suivrait à chaque ligne.
   ===================================================================== */

/* Ce que coûte encore un deck, sans passer par `aAcheter()` : on ne veut pas
   d'une estimation d'offre par carte manquante pour chacun des huit decks à
   chaque rendu de la page. Le prix de tendance ajusté suffit à en donner
   l'ordre de grandeur, et la liste d'achats donne le compte exact. */
function coutDeck(cle) {
  const d = S.decks[cle];
  let total = 0, inconnues = 0;
  d.deck.forEach((q, nom) => {
    const c = find(nom); if (!c) return;
    const manque = Math.max(0, q - quantiteCollection(nom) - quantiteEnCours(nom));
    if (!manque) return;
    if (c.price > 0) total += Math.round(c.price * multiplicateurAchat() * 100) / 100 * manque;
    else inconnues += manque;
  });
  return {total, inconnues};
}

function puceStatut(d) {
  const st = DECK_STATUTS[d.statut] || DECK_STATUTS.construction;
  return `<span class="pill statut-${esc(d.statut)}" title="${esc(st.aide)}">${esc(st.label)}</span>`;
}

function vignetteDeck(cle) {
  const b = bilanDeck(cle);
  const d = b.deck;
  const actif = cle === S.deckActif;
  const cout = coutDeck(cle);
  const plafond = d.budget.total || 0;
  const depasse = plafond > 0 && cout.total > plafond;
  const {pct, col} = remplissageJauge(b.cartes, b.format.size);
  /* Les restrictions d'un deck ne se lisent que pour le deck ouvert — elles
     dépendent de son commandant quand elles le suivent, et `restrictionsDuDeck()`
     ne connaît que le dossier ouvert. Pour les autres, on annonce leur nombre. */
  const rest = actif ? restrictionsActives()
    : (() => {
        const n = filtresActifs(d.restrictions).length
                + (d.restrictions.suitCommandant || d.restrictions.couleurs ? 1 : 0);
        return n ? [{texte: t('decks.nRestrictions', {n})}] : [];
      })();

  const resume = resumeDeck(cle);
  const nomIllu = illustrationDeck(cle);
  const couleurs = couleursDeck(d);
  const valeur = valeurDeck(d);
  const puce = (aide, libelle) => `<span class="deck-puce" title="${esc(aide)}">${libelle}</span>`;

  return `<article class="deck-carte${actif ? ' actif' : ''}" aria-label="${esc(d.nom)}">
    <div class="deck-visuel" data-illu="${esc(nomIllu || '')}" role="img"
         aria-label="${esc(nomIllu ? t('decks.illustration', {carte: nomAffiche(nomIllu)}) : t('decks.sansIllustration'))}">
      <div class="deck-sur deck-sur-haut">
        <div class="deck-puces">
          ${puceStatut(d)}
          <span class="pill">${esc(b.format.label)}</span>
          ${d.externe ? `<span class="pill" title="${t('decks.externeInfo')}">${t('decks.externe')}</span>` : ''}
          ${!d.externe && d.exemplairesPropres === false ? `<span class="pill" title="${t('decks.partagesInfo')}">${t('decks.partages')}</span>` : ''}
        </div>
        <div class="deck-puces deck-puces-fin">
          ${resume && typeof resume.syn === 'number' ? puce(t('decks.synergieInfo'), `${t('decks.synergie')} <b>${resume.syn}</b>`) : ''}
          ${resume && PALIERS[resume.palier] ? puce(`${PALIERS[resume.palier].anglais} — ${PALIERS[resume.palier].nom}`, `${t('decks.bracket')} <b>${resume.palier}</b>`) : ''}
          ${valeur ? puce(t('decks.valeurInfo'), `≈ <b>${esc(eur(valeur))}</b>`) : ''}
        </div>
      </div>
      <div class="deck-titre">
        <h4>${esc(d.nom)}</h4>
        ${actif ? `<span class="deck-ouvert">${t('decks.ouvert')}</span>` : ''}
      </div>
    </div>
    <div class="deck-mana" role="img" aria-label="${esc(t('decks.couleurs') + ' : ' + couleurs.join(' '))}">${couleurs.map(c => symIcon(c)).join('')}</div>
    <div class="deck-corps">
      <div class="track" title="${esc(t('decks.cartesSur', {n: b.cartes, taille: b.format.size}))}"><div class="fill" style="width:${pct}%;background:${col}"></div></div>
    <div class="small muted deck-chiffres">
      <span class="mono">${b.cartes}/${b.format.size}</span> ${t('decks.cartes', {n: b.cartes})} ·
      ${t('decks.possedees', {n: b.possede})} ·
      ${d.externe ? (b.manque ? t('decks.horsCollection', {n: b.manque}) : t('decks.toutesCollection'))
        : `${b.manque ? `<b>${t('decks.nAAcheter', {n: b.manque})}</b>` : t('decks.aucuneAAcheter')}
      ${cout.total ? ` · ≈ ${eur(cout.total)}` : ''}
      ${cout.inconnues ? ` · ${t('decks.sansPrix', {n: cout.inconnues})}` : ''}`}
      ${b.annexes ? ` · ${t('decks.annexes', {n: b.annexes})}` : ''}
      ${d.commander ? ` · ${t('decks.commandant')} ${esc(d.commander)}` : ''}
    </div>
    ${plafond > 0 && !d.externe ? `<div class="small ${depasse ? '' : 'muted'}">${depasse
        ? t('decks.budgetDepasse', {budget: eur(plafond), trop: eur(cout.total - plafond)})
        : t('decks.budgetReste', {budget: eur(plafond), reste: eur(plafond - cout.total)})}</div>` : ''}
    ${rest.length ? `<div class="small muted">${t('decks.restrictions')} ${esc(rest.map(a => a.texte).join(' · '))}</div>` : ''}
    </div>
    <div class="row deck-gestes">
      ${actif
        ? `<button type="button" class="btn sm" data-act="ongletDeck">${t('decks.ouvrirOnglet')}</button>`
        : `<button type="button" class="btn sm pri" data-act="activerDeck" data-deck="${esc(cle)}">${t('decks.travailler')}</button>`}
      <button type="button" class="btn sm" data-act="configDeck" data-deck="${esc(cle)}">${t('decks.configurer')}</button>
      <button type="button" class="btn sm" data-act="basculeExterne" data-deck="${esc(cle)}" title="${d.externe ? t('decks.versMiensInfo') : t('decks.versExternesInfo')}">${d.externe ? t('decks.cestLeMien') : t('decks.marquerExterne')}</button>
      <button type="button" class="btn sm" data-act="dupliquerDeck" data-deck="${esc(cle)}" title="${t('decks.dupliquerInfo')}">${t('decks.dupliquer')}</button>
      <button type="button" class="btn sm" data-act="supprimerDeck" data-deck="${esc(cle)}"
        ${clesDecks().length <= 1 ? `disabled title="${t('decks.dernierInfo')}"` : `title="${t('decks.supprimerInfo')}"`}>${t('commun.supprimer')}</button>
    </div>
  </article>`;
}

function renderI() {
  const corps = document.getElementById('bodyI');
  const indice = document.getElementById('hintI');
  if (!corps) return;
  const cles = clesDecks();
  const miens = cles.filter(c => !S.decks[c].externe), externes = cles.filter(c => S.decks[c].externe);
  if (indice) {
    const montes = miens.filter(c => S.decks[c].deck.size).length;
    indice.textContent = t('decks.nDecks', {n: miens.length})
      + (montes < miens.length ? ' · ' + t('decks.encoreVides', {n: miens.length - montes}) : '');
  }
  corps.innerHTML = `
    <div class="row mb-3">
      <button type="button" class="btn pri" data-act="nouveauDeck">${t('decks.nouveau')}</button>
      <span class="small muted">${t('decks.aide')}</span>
    </div>
    ${miens.length ? `<div class="decks-grille">${miens.map(vignetteDeck).join('')}</div>`
      : `<div class="empty">${t('decks.aucunMien')}</div>`}`;
  majIllustrations(corps);
  renderM(externes);
}

/* La section « Decks externes » : les decks qu'on étudie sans les avoir montés. */
function renderM(externes) {
  const corps = document.getElementById('bodyM');
  const indice = document.getElementById('hintM');
  if (!corps) return;
  externes = externes || clesDecks().filter(c => S.decks[c].externe);
  if (indice) indice.textContent = t('decks.nDecks', {n: externes.length});
  corps.innerHTML = `
    <div class="row mb-3">
      <button type="button" class="btn" data-act="nouveauDeckExterne">${t('decks.nouveauExterne')}</button>
      <span class="small muted">${t('decks.externesAide')}</span>
    </div>
    ${externes.length ? `<div class="decks-grille">${externes.map(vignetteDeck).join('')}</div>`
      : `<div class="small muted">${t('decks.aucunExterne')}</div>`}`;
  majIllustrations(corps);
}
