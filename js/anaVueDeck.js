/* =====================================================================
   js/anaVueDeck.js — La synthèse, la courbe et les types, le prix

   Les trois blocs qui décrivent le deck tel qu'il est, sans hasard : ce qu'il
   contient, à quel coût, pour quelle valeur. Tous lisent le contexte que
   `renderN()` bâtit une fois (js/anaSection.js) et ne recalculent rien.
   ===================================================================== */

/* La synthèse : les chiffres qu'on vient chercher, chacun renvoyant au bloc
   qui le détaille plus bas. */
function anaSynthese(A) {
  const f = fmt(), msgs = legality();
  const tuiles = [];
  tuiles.push(anaTuile(`${A.taille}<span class="ana-sur">/${f.size}</span>`, t('ana.cartes'),
    {sous: msgs.length ? t('ana.points', {n: msgs.length}) : t('ana.conforme'),
     col: msgs.length ? 'var(--warn)' : 'var(--ok)'}));
  if (A.palier) tuiles.push(anaTuile(`${A.palier.palier === 2 && !A.palier.raisons.length ? '1–2' : A.palier.palier}${A.palier.competitif ? '<span class="ana-sur">→5</span>' : ''}`,
    t('ana.palierEstime'), {sous: PALIERS[A.palier.palier].nom + (A.palier.inconnu ? ' · ' + t('ana.gcInconnus') : ''),
      titre: PALIERS[A.palier.palier].aide}));
  tuiles.push(anaTuile(`${A.syn.score}<span class="ana-sur">/100</span>`, t('ana.synergie'),
    {sous: verdictSynergie(A.syn.score).mot, col: verdictSynergie(A.syn.score).col}));
  tuiles.push(anaTuile(nombreAna(A.cmcMoyen), t('ana.coutMoyen'), {sous: t('ana.mediane', {n: nombreAna(A.cmcMedian, 1)})}));
  tuiles.push(anaTuile(String(A.terrains), t('ana.terrains'),
    {sous: t('ana.duDeck', {pct: pctAna(A.taille ? A.terrains / A.taille : 0), n: A.accelerateurs})}));
  if (A.mains) tuiles.push(anaTuile(pctAna(A.mains.gardable), t('ana.mainGardable'),
    {sous: t('ana.bornes', {a: A.mains.bornes[0], b: A.mains.bornes[1]}), titre: t('ana.probaExacte')}));
  if (A.sim.parties) tuiles.push(anaTuile(A.sim.atteint4 ? nombreAna(A.sim.tour4 / A.sim.atteint4, 1) : '—', t('ana.quatreMana'),
    {sous: t('ana.enMoyenne', {pct: pctAna(partAtteinteAuTour(A.sim.premier4, 4, A.sim.parties))})}));
  tuiles.push(anaTuile(String(A.interaction.total), t('ana.interaction'),
    {sous: t('ana.interactionSous', {rapide: A.interaction.rapide, masse: A.interaction.masse})}));
  tuiles.push(anaTuile(eur(A.valeur), t('commun.valeur'), {sous: A.aAcheter ? t('ana.aAcheter', {prix: eur(A.aAcheter)}) : t('ana.toutPossede')}));
  return `<div class="statgrid ana-synthese">${tuiles.join('')}</div>`;
}

/* La courbe, coupée entre créatures et autres sorts — la part qui tient la
   table et celle qui répond —, puis les types et leur coût moyen. */
function anaCourbe(A) {
  const parCout = Array.from({length:8}, () => ({cre:0, autre:0}));
  A.entries.forEach(e => {
    if (e.card.isLand) return;
    const k = Math.min(7, e.card.cmc);
    parCout[k][e.card.isCreature ? 'cre' : 'autre'] += e.qty;
  });
  const cols = parCout.map((x, i) => ({
    label: i === 7 ? '7+' : String(i), v: x.cre + x.autre,
    titre: t('ana.colonne', {cout: i === 7 ? t('ana.septPlus') : i, cre: x.cre, autre: x.autre}),
    segments: [{v:x.autre, couleur:'var(--edh)'}, {v:x.cre, couleur:'var(--brass)'}]
  }));
  const sorts = A.entries.filter(e => !e.card.isLand);
  const qte = sorts.reduce((a, e) => a + e.qty, 0);
  const bas = sorts.filter(e => e.card.cmc <= 3).reduce((a, e) => a + e.qty, 0);
  const total = sorts.reduce((a, e) => a + e.card.cmc * e.qty, 0);
  const avecX = sorts.filter(e => (e.card.symbols || []).some(s => /^\{X\}$/i.test(s))).reduce((a, e) => a + e.qty, 0);

  const parType = {};
  A.entries.forEach(e => {
    const ty = mainType(e.card);
    parType[ty] = parType[ty] || {q:0, cmc:0};
    parType[ty].q += e.qty;
    parType[ty].cmc += e.card.cmc * e.qty;
  });
  const types = TYPE_ORDER.filter(ty => parType[ty]);
  const maxT = Math.max(1, ...types.map(ty => parType[ty].q));
  const tribus = sousTypesDuDeck(10);

  return `<div class="ana-legende small"><span><i style="background:var(--brass)"></i>${t('ana.creatures')}</span><span><i style="background:var(--edh)"></i>${t('ana.autresSorts')}</span></div>
    ${anaColonnes(cols)}
    <div class="statgrid ana-mini">
      ${anaTuile(pctAna(qte ? bas / qte : 0), t('ana.sorts3'))}
      ${anaTuile(String(total), t('ana.coutTotal'))}
      ${anaTuile(nombreAna(A.taille ? total / A.taille : 0), t('ana.coutMoyenTerrains'))}
      ${anaTuile(String(avecX), t('ana.sortsX'))}
    </div>
    <h4 class="ana-h4">${t('ana.types')}</h4>
    <div class="ana-barres">${types.map(ty => anaBarre(esc(nomType(ty)), parType[ty].q, maxT, {
      texte:`${parType[ty].q} · ${pctAna(parType[ty].q / Math.max(1, A.taille))}${ty !== 'Terrain' ? ' · ' + t('ana.cout', {n: nombreAna(parType[ty].cmc / parType[ty].q, 1)}) : ''}`})).join('')}</div>
    ${tribus.length ? `<h4 class="ana-h4">${t('ana.typesCreatures')}</h4>
      <div class="ana-puces">${tribus.map(x => `<span class="pill">${esc(x.t)} <b>${x.n}</b></span>`).join('')}</div>` : ''}`;
}

/* Le prix : la valeur, sa répartition par tranche, les cartes qui la font, et
   la part qui reste à acheter. */
const TRANCHES_PRIX = [[0, 1, 'moins1'], [1, 5, 'de1a5'], [5, 20, 'de5a20'], [20, 50, 'de20a50'], [50, Infinity, 'plus50']];

function anaPrix(A) {
  const chiffrees = A.entries.filter(e => e.card.price > 0);
  const tranches = TRANCHES_PRIX.map(([a, b, cle]) => ({label: t('ana.tranche.' + cle),
    q: chiffrees.filter(e => e.card.price >= a && e.card.price < b).reduce((x, e) => x + e.qty, 0)}));
  const maxQ = Math.max(1, ...tranches.map(tr => tr.q));
  const cheres = [...chiffrees].sort((a, b) => b.card.price - a.card.price).slice(0, 10);
  const inconnues = A.entries.filter(e => !(e.card.price > 0) && !/^basic land/i.test(e.card.type)).length;
  const qC = chiffrees.reduce((x, e) => x + e.qty, 0);
  return `<div class="statgrid ana-mini">
      ${anaTuile(eur(A.valeur), t('ana.valeurDeck'))}
      ${anaTuile(eur(qC ? A.valeur / qC : 0), t('ana.prixMoyen'))}
      ${anaTuile(eur(medianePonderee(chiffrees.map(e => [e.card.price, e.qty]))), t('ana.prixMedian'))}
      ${anaTuile(eur(A.aAcheter), t('deck.aAcheter'), {sous: t('ana.horsCollection', {n: A.nbAAcheter})})}
    </div>
    <h4 class="ana-h4">${t('ana.parTranche')}</h4>
    <div class="ana-barres">${tranches.map(tr => anaBarre(tr.label, tr.q, maxQ)).join('')}</div>
    ${cheres.length ? `<h4 class="ana-h4">${t('ana.plusCheres')}</h4>
      <div class="list">${cheres.map(e => `<div class="lrow"><span class="dot" style="background:${stripeColor(e.card)}"></span>
        <span class="cname">${anaNom(e.card)}</span><span class="mono small">${eur(e.card.price)}${e.qty > 1 ? ` ×${e.qty}` : ''}</span></div>`).join('')}</div>` : ''}
    ${inconnues ? `<div class="small muted" style="margin-top:6px">${t('ana.sansPrix', {n: inconnues})}</div>` : ''}`;
}
