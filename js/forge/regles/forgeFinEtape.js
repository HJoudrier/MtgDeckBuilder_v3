/* =====================================================================
   js/forge/regles/forgeFinEtape.js — Partir plus tard : quand, et comment

   `AtEOT$` dit deux choses à la fois : le sort (Sacrifice, Exile, Destroy,
   Hand, Library) et l'heure (`…Combat`, `…Upkeep`, `Your…`). On ne lisait
   que le premier mot : le soldat d'un combat vivait jusqu'à l'étape de
   fin, et Rally the Ancestors sacrifiait dans le tour ce que la carte
   n'exile qu'à votre prochain entretien.

   L'objet garde `finEtape` (le sort) et, quand ce n'est pas la prochaine
   étape de fin venue, `finQuand` (l'étape et le joueur dont c'est le tour).
   ===================================================================== */

const SORTS_DE_FIN = {Sacrifice: 'sacrifice', Exile: 'exil', Destroy: 'detruit', Hand: 'main', Library: 'bibliotheque'};

function echeanceForge(v, j) {
  const m = /^(Your)?(Sacrifice|Exile|Destroy|Hand|Library)(Combat|Upkeep|Ctrl)?$/.exec(v || '') || [];
  return {sort: SORTS_DE_FIN[m[2]] || 'sacrifice', etape: m[3] === 'Combat' ? 'finCombat' : m[3] === 'Upkeep' ? 'entretien' : 'fin', j: m[1] && j != null ? j : null};
}

/* L'étape de fin ne prend que ceux dont c'est l'heure ; elle met les autres de côté le temps de passer. */
copiesFin = (g => function (P) {
  const l = P.champ.map(id => obj(P, id)), pasEncore = l.filter(o => o.finEtape && o.finQuand && (o.finQuand.etape !== 'fin' || (o.finQuand.j != null && o.finQuand.j !== P.actif)));
  const gardes = pasEncore.map(o => { const f = o.finEtape; o.finEtape = null; return [o, f]; });
  l.filter(o => !pasEncore.includes(o) && (o.finEtape === 'detruit' || o.finEtape === 'bibliotheque')).forEach(o => partSelonFin(P, o));
  g(P);
  gardes.forEach(([o, f]) => { o.finEtape = f; });
})(copiesFin);

function partSelonFin(P, o) {
  const f = o.finEtape; o.finEtape = null; o.finQuand = null;
  if (obj(P, o.id) !== o || o.zone !== 'champ') return;
  if (f === 'detruit') detruitObjet(P, o);
  else if (f === 'bibliotheque') { deplace(P, o.id, 'dessus'); melangeHasard(P.rng, P.joueurs[o.prop].bibliotheque); }
  else if (f === 'exil' || f === 'main') deplace(P, o.id, f);
  else if (typeof sacrificeInterdit !== 'function' || !sacrificeInterdit(P, o, false)) sacrifie(P, o.id);
}

/* La fin du combat et l'entretien : à l'annonce de l'étape. */
emet = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'etape' || (e.etape !== 'finCombat' && e.etape !== 'entretien')) return;
  P.champ.map(id => obj(P, id)).filter(o => o.finEtape && o.finQuand && o.finQuand.etape === e.etape && (o.finQuand.j == null || o.finQuand.j === e.actif)).forEach(o => partSelonFin(P, o));
})(emet);
