/* =====================================================================
   js/jeu/jeuCoutsB.js — Les morceaux de coût de plus

   Meuler, exiler le dessus de sa bibliothèque ou une carte d'un
   cimetière quelconque, retirer un marqueur de n'importe quel type,
   exert, blight, collecter des indices, rendre des cartes exilées au
   cimetière, « behold », remettre des cartes du cimetière sous la
   bibliothèque. Lus par js/forge/regles/forgeCout.js (`COUTS_B`), jugés et payés ici,
   à la suite de `coutAutrePossible()` et de `paieAutre()`.
   ===================================================================== */

const CHAMPS_COUTS_B = ['meule', 'exileDessus', 'exileTousCim', 'retireAny', 'exerce', 'fletrit', 'indices', 'exilVersCim', 'contemple', 'versBib'];

/* Un coût porte-t-il l'un de ces morceaux ? Une capacité de mana qui en
   porte n'est pas une source gratuite (js/jeu/jeuMana.js). */
function coutSpecial(c) { return CHAMPS_COUTS_B.some(k => c[k]); }

/* Les cartes du cimetière dont la valeur totale paie : toutes, ou celles que le coût nomme (The Capitoline Triad). */
function indicesPossibles(P, j, o, c) {
  return P.joueurs[j].cimetiere.filter(id => id !== o.id && (!c.indicesDesc || correspond(P, obj(P, id), c.indicesDesc, o, j)));
}

function marqueursRetirables(P, j, o, c) {
  const r = c.retireAny;
  const l = r.soi ? [o] : champDe(P, j).filter(x => correspond(P, x, r.desc, o, j));
  return l.reduce((s, x) => s + Object.entries(x.marq || {}).filter(([g, n]) => n > 0 && (!r.genre || g === r.genre) && (g !== 'loyaute' || r.genre === 'loyaute')).reduce((a, [, n]) => a + n, 0), 0);
}

function coutAutrePossibleB(P, j, o, c) {
  const J = P.joueurs[j];
  if (c.meule && J.bibliotheque.length < c.meule) return false;
  if (c.exileDessus && J.bibliotheque.length < c.exileDessus) return false;
  if (c.exileTousCim && porteurs(P, 'cimetiere').reduce((s, K) => s + K.cimetiere.filter(id => id !== o.id && correspond(P, obj(P, id), c.exileTousCim.desc, o, j)).length, 0) < c.exileTousCim.n) return false;
  if (c.retireAny && marqueursRetirables(P, j, o, c) < c.retireAny.n) return false;
  if (c.exerce && (o.zone !== 'champ' || o.exerce)) return false;
  if (c.fletrit && !champDe(P, j).some(estCreature)) return false;
  if (c.indices && indicesPossibles(P, j, o, c).reduce((s, id) => s + mvDe(obj(P, id)), 0) < c.indices) return false;
  if (c.exilVersCim && exilesPourCout(P, j, o, c).length < c.exilVersCim.n) return false;
  if (c.contemple && [...champDe(P, j).map(x => x.id), ...J.main].filter(id => id !== o.id && correspond(P, obj(P, id), c.contemple.desc, o, j)).length < c.contemple.n) return false;
  if (c.versBib && J.cimetiere.filter(id => id !== o.id && correspond(P, obj(P, id), c.versBib.desc, o, j)).length < c.versBib.n) return false;
  return coutAutrePossibleX(P, j, o, c);
}

/* Les cartes exilées que le coût peut renvoyer au cimetière : de son propre
   exil, ou, pour « a card exiled with ~ » et « a card an opponent owns », de l'exil de chacun. */
function exilesPourCout(P, j, o, c) {
  const ids = c.exilVersCim.avecSource ? [].concat(...P.joueurs.map(J => J.exil)) : P.joueurs[j].exil;
  return ids.filter(id => correspond(P, obj(P, id), c.exilVersCim.desc, o, j));
}

function* paieAutreB(P, j, o, c) {
  const J = P.joueurs[j];
  if (c.meule) for (let k = 0; k < c.meule && J.bibliotheque.length; k++) deplace(P, J.bibliotheque[J.bibliotheque.length - 1], 'cimetiere');
  if (c.exileDessus) {
    const partis = [];
    for (let k = 0; k < c.exileDessus && J.bibliotheque.length; k++) partis.push(deplace(P, J.bibliotheque[J.bibliotheque.length - 1], 'exil'));
    /* « Where X is the exiled card's mana value » (Phyrexian Devourer). */
    P.coutPaye = {...(P.coutPaye || {}), exiles: [...((P.coutPaye || {}).exiles || []), ...partis]};
  }
  if (c.exileTousCim) {
    const ids = [].concat(...porteurs(P, 'cimetiere').map(K => K.cimetiere)).filter(id => id !== o.id && correspond(P, obj(P, id), c.exileTousCim.desc, o, j));
    (yield* choisitCartes(P, j, ids, c.exileTousCim.n, msg('qv.exilerUnCimetiere'))).forEach(id => deplace(P, id, 'exil'));
  }
  if (c.retireAny) {
    let reste = c.retireAny.n;
    const l = c.retireAny.soi ? [o] : champDe(P, j).filter(x => correspond(P, x, c.retireAny.desc, o, j));
    for (const x of l) for (const g of Object.keys(x.marq || {})) {
      while (reste > 0 && x.marq[g] > 0 && (g !== 'loyaute' || c.retireAny.genre === 'loyaute') && (!c.retireAny.genre || g === c.retireAny.genre)) { x.marq[g]--; reste--; P.ver++; }
    }
  }
  /* Exert : il ne se dégagera pas au prochain dégagement (js/jeu/jeuTour.js). */
  if (c.exerce) { o.exerce = true; P.ver++; }
  if (c.fletrit) {
    const l = champDe(P, j).filter(estCreature).map(x => x.id);
    const pris = yield* choisitCartes(P, j, l, 1, 'Blight', 'cartes', 1);
    pris.forEach(id => poseMarqueurs(P, obj(P, id), '-1/-1', c.fletrit, o));
  }
  if (c.indices) {
    /* Les moins chères d'abord, jusqu'à la valeur demandée. */
    let total = 0;
    indicesPossibles(P, j, o, c).sort((a, b) => mvDe(obj(P, a)) - mvDe(obj(P, b))).forEach(id => {
      if (total < c.indices) { total += mvDe(obj(P, id)); (o.collectees = o.collectees || []).push(deplace(P, id, 'exil')); }
    });
    /* Un total demandé à certaines cartes seulement n'est pas « collect evidence ». */
    if (!c.indicesDesc) emet(P, {t: 'indices', joueur: j, id: o.id});
  }
  if (c.exilVersCim) {
    const ids = exilesPourCout(P, j, o, c);
    /* Ce qui est parti au cimetière, que la capacité relit (`MovedToGrave`, Jester's Scepter). */
    o.versCimPaye = (yield* choisitCartes(P, j, ids, c.exilVersCim.n, msg('qv.exilVersCimetiere'))).map(id => deplace(P, id, 'cimetiere'));
  }
  if (c.versBib) {
    const ids = J.cimetiere.filter(id => id !== o.id && correspond(P, obj(P, id), c.versBib.desc, o, j));
    (yield* choisitCartes(P, j, ids, c.versBib.n, msg('qv.sousBibliotheque'))).forEach(id => deplace(P, id, 'dessous'));
  }
  yield* paieAutreX(P, j, o, c);
}
