/* =====================================================================
   js/decks/decksResume.js — Ce qu'une vignette de deck montre par-dessus son image

   Les couleurs du deck, sa valeur, et ce que l'analyse en dit : le score de
   synergie et le palier du Commander. Son visuel est dit par
   `js/decks/decksIllustration.js`.

   L'analyse ne sait lire que le deck ouvert (`cartesDuDeck()` lit `S`). Les
   autres vignettes montrent donc le dernier résumé rangé dans leur dossier
   (`d.resume`), pris la dernière fois qu'on les a ouverts : un chiffre un peu
   ancien vaut mieux qu'un blanc, et recalculer huit decks à chaque rendu de
   la page ne vaut aucun chiffre.
   ===================================================================== */

/* Les couleurs du deck, dans l'ordre WUBRG : celles de l'identité du
   commandant, sinon celles de toutes ses cartes. L'incolore ne se montre que
   s'il est la seule couleur du deck. */
function couleursDeck(d) {
  const cmd = d.commander ? find(d.commander) : null;
  const sel = new Set();
  if (cmd) (cmd.identity || []).forEach(x => sel.add(x));
  else d.deck.forEach((q, nom) => { const c = find(nom); if (c) (c.identity || []).forEach(x => sel.add(x)); });
  const lettres = ordonneMana([...sel].filter(x => 'WUBRG'.includes(x))).split('');
  return lettres.length ? lettres : ['C'];
}

/* Ce que le deck vaut au prix de la collection, cartes à compléter ou non. */
function valeurDeck(d) {
  let total = 0;
  d.deck.forEach((q, nom) => {
    const c = find(nom);
    if (c && c.price > 0) total += Math.round(c.price * multiplicateurAchat() * 100) / 100 * q;
  });
  return total;
}

/* Une empreinte du contenu du deck : le résumé rangé ne se recalcule que si
   elle a changé. */
function empreinteResume(d) {
  let h = 0;
  const s = [...d.deck].map(([n, q]) => n + '×' + q).sort().join('|') + '#' + (d.commander || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/* Le résumé d'un deck. Pour le deck ouvert, on le recalcule quand l'analyse
   est prête (`NOTES_DECK` rempli) et que le contenu a bougé ; sinon on rend
   celui du dossier. `null` : le deck n'a jamais été analysé. */
function resumeDeck(cle) {
  const d = S.decks[cle];
  if (!d) return null;
  if (cle === S.deckActif && d.deck.size && NOTES_DECK.size) {
    const emp = empreinteResume(d);
    if (!d.resume || d.resume.emp !== emp) {
      try {
        const syn = analyseSynergie().score;
        const palier = d.format === 'edh' ? estimePalier().palier : null;
        d.resume = {emp, syn, palier};
        scheduleSave();
      } catch (e) { /* l'analyse n'est pas prête : le prochain rendu réessaiera */ }
    }
  }
  return d.resume || null;
}
