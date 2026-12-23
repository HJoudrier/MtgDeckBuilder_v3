/* =====================================================================
   js/decks/archetypesLibelles.js — Le nom français des thèmes EDHREC

   La liste des thèmes et l'appartenance des cartes viennent d'EDHREC
   (js/suggestions/edhrecThemes.js) ; les deux tables ci-dessous ne servent qu'à
   l'affichage : un libellé pour les thèmes les plus courants, et une phrase
   disant ce que l'archétype fait. Leurs textes vivent dans les dictionnaires
   (`arch.label.*`, `arch.resume.*`, js/versions) ; ces tables n'en gardent
   que les clés.
   ===================================================================== */

const ARCH_LABELS = tableTraduite(["aristocrats", "+1-+1-counters", "tokens", "spellslinger", "flying", "combat", "blink", "reanimator", "landfall", "voltron", "lifegain", "artifacts", "enchantments", "control", "mill", "sacrifice", "graveyard", "equipment", "auras", "lands-matter", "counters", "ramp", "card-draw", "treasure", "theft", "extra-turns", "extra-combats", "discard", "burn", "go-wide"], 'arch.label.');

/* Résumés de fonctionnement affichés dans la liste déroulante. Un thème
   absent de cette table s'affiche avec le nombre de decks qu'EDHREC lui
   compte. Ils viennent de ma connaissance du jeu, pas d'une source. */
const ARCH_RESUMES = tableTraduite(["aristocrats", "+1-+1-counters", "tokens", "spellslinger", "flying", "combat", "blink", "reanimator", "landfall", "voltron", "lifegain", "artifacts", "enchantments", "control", "mill", "sacrifice", "graveyard", "group-hug", "wheels", "chaos", "infect", "superfriends", "vehicles", "clones", "politics", "storm", "pillowfort", "stax", "ramp", "big-mana", "card-draw", "lands-matter", "counters", "equipment", "auras", "theft", "combo", "burn", "lifeloss", "discard", "treasure", "energy", "monarch", "extra-turns", "extra-combats", "defenders", "power-matters", "untap", "flash", "populate", "proliferate", "go-wide", "aggro", "toolbox"], 'arch.resume.');
