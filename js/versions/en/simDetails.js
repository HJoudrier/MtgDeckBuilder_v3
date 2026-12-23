/* =====================================================================
   js/versions/en/simDetails.js — Le dictionnaire anglais : la marge d'un gain, la durée d'un lot, les victoires selon le départ
   ===================================================================== */

Object.assign(VERSION_EN, {
  'simMarge.titre': "95% margin",
  'simMarge.deA': "{a} to {b}",
  'simMarge.favorable': "helps",
  'simMarge.defavorable': "hurts",
  'simMarge.incertain': "could be chance",
  'simMarge.aide': "The bar covers the margin of each gain, from −{max} to +{max} pts; if it touches the centre mark, chance alone can explain the difference. Even with no real effect, about one card in twenty will look helpful or harmful.",
  'simDetail.titre': "Length and opening",
  'simDetail.duree': "Table rounds played",
  'simDetail.autres': "losses and draws",
  'simDetail.colonne': "{tours} rounds: {n} games, {v} won",
  'simDetail.dureeAide': "Median length: {v} rounds for a win, {d} for the rest.",
  'simDetail.aucune': "no games",
  'simDetail.parties': {un: "{n} game", plusieurs: "{n} games"},
  'simDetail.ancien': "This batch was played before the simulation kept this count: run it again to get it.",
  'simDetail.selonMull': "Wins by mulligans",
  'simDetail.sansMull': "kept hand",
  'simDetail.unMull': "1 mulligan",
  'simDetail.deuxMull': "2 or more",
  'simDetail.selonT4': "Wins by lands on its 4th turn",
  'simDetail.terrains': "{nb} lands",
  'simDetail.repere': "The vertical mark is the batch's win rate, {pct}; the bar is the 95% margin. In grey: fewer than ten games.",
});
