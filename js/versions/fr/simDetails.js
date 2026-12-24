/* =====================================================================
   js/versions/fr/simDetails.js — Le dictionnaire français : la marge d'un gain, la durée d'un lot, les victoires selon le départ
   ===================================================================== */

Object.assign(VERSION_FR, {
  'simMarge.titre': "Marge à 95 %",
  'simMarge.deA': "de {a} à {b}",
  'simMarge.favorable': "favorable",
  'simMarge.defavorable': "défavorable",
  'simMarge.incertain': "hasard possible",
  'simMarge.aide': "Le trait couvre la marge de chaque gain, de −{max} à +{max} pts ; s'il touche le repère central, le hasard suffit à expliquer l'écart. Même sans aucun effet réel, une carte sur vingt environ paraîtra favorable ou défavorable.",
  'simDetail.titre': "Durée et départ",
  'simDetail.duree': "Tours de table joués",
  'simDetail.autres': "défaites et nulles",
  'simDetail.colonne': "{tours} tours : {n} parties, dont {v} gagnées",
  'simDetail.dureeAide': "Durée médiane : {v} tours pour une victoire, {d} pour le reste.",
  'simDetail.aucune': "aucune partie",
  'simDetail.parties': {un: "{n} partie", plusieurs: "{n} parties"},
  'simDetail.ancien': "Ce lot a été joué avant que la simulation ne retienne ce décompte : relancez-le pour l'obtenir.",
  'simDetail.selonMull': "Victoires selon les mulligans",
  'simDetail.sansMull': "main gardée",
  'simDetail.unMull': "1 mulligan",
  'simDetail.deuxMull': "2 ou plus",
  'simDetail.selonT4': "Victoires selon les terrains à son 4e tour",
  'simDetail.terrains': "{nb} terrains",
  'simDetail.repere': "Le repère vertical est le taux de victoire du lot, {pct} ; le trait, la marge à 95 %. En gris : moins de dix parties.",
});
