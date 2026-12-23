/* =====================================================================
   js/forge/regles/forgeCoutsLies.js — Des coûts dont les cartes se tiennent

   Lot F359. Un coût prend d'ordinaire N cartes qui répondent chacune au
   même filtre. Ceux-ci demandent davantage, et n'étaient pas payables, ou
   l'étaient à trop bon compte :
   - deux morceaux du même genre, `Sac<1/Swamp> Sac<1/Forest>` (Jarad, les
     Hérauts d'Alara, Foil) : le second effaçait le premier ;
   - un lien entre les cartes : « two cards with the same name », « three
     cards with different names », « two cards that share a color », « two
     creatures that share a creature type » ;
   - « remove a +1/+1 counter from a creature you control » (Ghave) : le
     marqueur se retirait de la source ;
   - « the last card you drew this turn » (Jandor's Ring).
   `cout.lot = {champ, slots, lien}` : quel morceau, un descripteur par
   carte à prendre, et ce qui les lie deux à deux.
   ===================================================================== */

/* —— Lire ————————————————————————————————————————————————————————————————— */

const LIENS_COUT = {
  WithSameName: (P, a, b) => a.def.nom === b.def.nom,
  WithDifferentNames: (P, a, b) => a.def.nom !== b.def.nom,
  SameColor: (P, a, b) => (caracsDe(P, a).couleurs || []).some(c => (caracsDe(P, b).couleurs || []).includes(c)),
  sharesCreatureTypeWith: (P, a, b) => PARTAGES.CreatureType(P, caracsDe(P, a), b)
};
const LIEN_ECRIT = /(?:^|[.+])(WithSameName|WithDifferentNames|SameColor|sharesCreatureTypeWith)$/;
const CHAMPS_LIES = {Sac: 'sac', Discard: 'defausse', Reveal: 'revele', tapXType: 'engageAutres'};
const SOI_COUT = /^(CARDNAME|NICKNAME|Self|Card\.Self|OriginalHost)$/;

coutForge = (g => function (txt) {
  let s = String(txt == null ? '' : txt), lot = null, retireSur = null;
  if (!s.includes('<')) return g(txt);
  s = s.replace(/<1\/LastDrawn/g, '<1/Card.LastDrawn');
  s = s.replace(/\bSubCounter<(\d+|X)\/([^/>]+)\/([^/>]+)[^>]*>/, (m, n, genre, type) => {
    if (SOI_COUT.test(type)) return m;
    retireSur = {n: n === 'X' ? 'X' : +n, genre: genre === 'Any' ? null : genreMarqueur(genre), desc: descForge(type)};
    return '';
  });
  for (const nom in CHAMPS_LIES) {
    const l = [...s.matchAll(new RegExp('\\b' + nom + '<(\\d+)/([^/>]+)([^>]*)>', 'g'))].filter(m => !SOI_COUT.test(m[2]));
    const lien = l.length === 1 && LIEN_ECRIT.exec(l[0][2]);
    if (l.length < 2 && !lien) continue;
    const nu = t => t.replace(LIEN_ECRIT, '') || 'Card';
    const desc = t => nom === 'Discard' ? {...descForge(nu(t)), genre: 'carte', zone: 'main'} : descForge(nu(t));
    lot = {champ: CHAMPS_LIES[nom], slots: [].concat(...l.map(m => Array(+m[1]).fill(0).map(() => desc(m[2])))), lien: lien ? lien[1] : null};
    l.forEach((m, i) => { s = s.replace(m[0], i ? '' : `${nom}<${m[1]}/${nu(m[2])}${m[3]}>`); });
    break;
  }
  const r = g(lot || retireSur || s !== txt ? s.trim() || '0' : txt);
  if (r && lot) r.cout.lot = lot;
  if (r && retireSur) r.cout.retireSur = retireSur;
  return r;
})(coutForge);
CHAMPS_X.push(['retireSur', 'n']);
CHAMPS_COUTS_B.push('lot', 'retireSur');

/* —— Payer ————————————————————————————————————————————————————————————————— */

function candidatsLies(P, j, o, champ, desc) {
  if (champ === 'defausse' || champ === 'revele') return P.joueurs[j].main.filter(id => id !== o.id && correspond(P, obj(P, id), desc, o, j));
  return champDe(P, j).filter(x => correspond(P, x, desc, o, j) && (champ === 'sac' ? !sacrificeInterdit(P, x, true) : x.id !== o.id && (champ !== 'engageAutres' || !x.engage))).map(x => x.id);
}

/* Les cartes qu'on peut prendre à cette place sans empêcher de remplir les suivantes. */
function choixLies(P, lot, cands, pris) {
  const i = pris.length;
  return cands[i].filter(id => {
    if (pris.includes(id) || (lot.lien && pris.some(p => !LIENS_COUT[lot.lien](P, obj(P, id), obj(P, p))))) return false;
    return i + 1 === cands.length || choixLies(P, lot, cands, [...pris, id]).length > 0;
  });
}

const portentMarqueurs = (P, j, o, r) => champDe(P, j).filter(x => correspond(P, x, r.desc, o, j) &&
  Object.entries(x.marq || {}).reduce((s, [g, n]) => s + (g === r.genre || (!r.genre && g !== 'loyaute') ? n : 0), 0) >= r.n).map(x => x.id);

coutAutrePossible = (g => function (P, j, o, c) {
  if (!c || (!c.lot && !c.retireSur)) return g(P, j, o, c);
  if (c.lot && !choixLies(P, c.lot, c.lot.slots.map(d => candidatsLies(P, j, o, c.lot.champ, d)), []).length) return false;
  if (c.retireSur && typeof c.retireSur.n === 'number' && !portentMarqueurs(P, j, o, c.retireSur).length) return false;
  const reste = {...c}; delete reste.lot; delete reste.retireSur;
  return g(P, j, o, reste);
})(coutAutrePossible);

const TEXTE_LIE = {sac: ['qv.sacrifier', 'sacrifice'], defausse: ['qv.defausser', 'defausse'], revele: ['qv.reveler', 'cartes'], engageAutres: ['qv.engager', 'cartes']};
paieAutre = (g => function* (P, j, o, c) {
  if (!c || (!c.lot && !c.retireSur)) return yield* g(P, j, o, c);
  const reste = {...c}; delete reste.lot; delete reste.retireSur;
  if (c.retireSur && c.retireSur.n > 0) {
    const r = c.retireSur, id = (yield* choisitCartes(P, j, portentMarqueurs(P, j, o, r), 1, msg('qv.choisir'), 'cartes', 1))[0], x = id != null && obj(P, id);
    let n = x ? r.n : 0;
    for (const k of r.genre ? [r.genre] : Object.keys(x.marq || {}).filter(k => k !== 'loyaute')) {
      const m = Math.min(n, x.marq[k] || 0);
      if (!m) continue;
      x.marq[k] -= m; n -= m; P.ver++;
      emet(P, {t: 'marqueurRetire', id: x.id, genre: k, n: m});
    }
  }
  if (c.lot) {
    const cands = c.lot.slots.map(d => candidatsLies(P, j, o, c.lot.champ, d)), pris = [], [cle, q] = TEXTE_LIE[c.lot.champ];
    while (pris.length < cands.length) {
      const id = (yield* choisitCartes(P, j, choixLies(P, c.lot, cands, pris), 1, msg(cle), q, 1))[0];
      if (id == null) break;
      pris.push(id);
    }
    P.lotChoisi = pris;
  }
  try { return yield* g(P, j, o, reste); } finally { P.lotChoisi = null; }
})(paieAutre);
/* Les cartes déjà choisies une à une sont celles que le paiement prend. */
choisitCartes = (g => function* (P, j, ids, ...r) {
  const l = P.lotChoisi;
  if (!l || !l.length || !ids.includes(l[0])) return yield* g(P, j, ids, ...r);
  P.lotChoisi = null;
  return l;
})(choisitCartes);

/* —— « The last card you drew this turn » ————————————————————————————————— */

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'pioche') P.joueurs[e.joueur].dernierePioche = {id: e.id, tour: P.tour};
})(noteHistorique);
proprieteDesignee = (g => function (P, o, p, ...r) {
  if (p !== 'LastDrawn') return g(P, o, p, ...r);
  const d = P && P.joueurs[o.prop].dernierePioche;
  return !!d && d.id === o.id && d.tour === P.tour;
})(proprieteDesignee);
forgeSait('filtre', 'LastDrawn');
