/* =====================================================================
   js/cube/epreuveStockage.js — Les épreuves gardées, une par cube

   La dernière de chaque cube, dans IndexedDB : elle a pris des minutes à jouer,
   et pèse trop pour la sauvegarde ordinaire. Elle reste sur l'appareil, comme les
   lots de simulation.
   ===================================================================== */

const IDB_EPREUVES = 'cube-epreuves';
const EPREUVES = {charge: false, par: {}};

/* Relire les épreuves, une fois, puis repeindre. Celles d'un cube disparu ne reviennent pas. */
async function chargeEpreuves() {
  if (EPREUVES.charge) return;
  EPREUVES.charge = true;
  try {
    const d = await idbLire(IDB_EPREUVES);
    if (d && d.par) EPREUVES.par = {...Object.fromEntries(Object.entries(d.par).filter(([cle]) => S.cubes[cle])), ...EPREUVES.par};
  } catch (e) { /* IndexedDB absent : les épreuves ne vivront que le temps de la séance. */ }
  renderS();
}

function ecritEpreuves() { return idbEcrire(IDB_EPREUVES, {v: 1, par: EPREUVES.par}).catch(() => {}); }

function rangeEpreuve(cle, E) { EPREUVES.par[cle] = E; ecritEpreuves(); }

function oublieEpreuve(cle) { if (EPREUVES.par[cle]) { delete EPREUVES.par[cle]; ecritEpreuves(); } }

/* Combien de cartes le cube a changées depuis son épreuve. */
function cartesChangeesEpreuve(E, c) {
  const avant = new Set(E.liste), apres = new Set(c.cartes);
  return Math.max(E.liste.filter(n => !apres.has(n)).length, c.cartes.filter(n => !avant.has(n)).length);
}

/* Le deck d'un bot, sous la forme commune des decks trouvés (js/decks/decksTrouves.js). `id` : e:cube:graine:draft:siège. */
const idDeckEpreuve = (cle, E, d, i) => `e:${cle}:${E.graine}:${d}:${i}`;
function deckTrouveEpreuve(id) {
  const [, cle, graine, d, i] = id.split(':'), E = EPREUVES.par[cle], c = S.cubes[cle];
  if (!E || !c || E.graine !== +graine) return null;
  const x = E.drafts[d].decks[i];
  const phare = x.cartes.map(([n]) => ficheDraft(n)).filter(f => f.section !== 'terrains').sort((a, b) => b.valeur - a.valeur)[0];
  return {id, nom: `${c.nom} — ${t('epreuve.draftN', {n: +d + 1})}, ${t('draft.bot', {n: +i + 1})} (${x.couleurs.join('')})`,
    illu: phare ? phare.nom : '', couleurs: x.couleurs, commandants: [], cartes: x.cartes, reserve: x.reserve};
}
