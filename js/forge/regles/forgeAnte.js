/* =====================================================================
   js/forge/regles/forgeAnte.js — « Remove CARDNAME from your deck before playing if you're not playing for ante »

   Lot F153. Une phrase de construction de paquet : sans mise, la carte
   reste dans le paquet. Elle ne change rien au jeu ; la lire permet aux
   autres lignes de la carte de décider de son état.
   ===================================================================== */

const TEXTE_ANTE = "Remove CARDNAME from your deck before playing if you're not playing for ante.";
forgeSait('kw', TEXTE_ANTE);

motCleForge = (g => function (def, k, face, jetons) { return k.trim() === TEXTE_ANTE ? true : g(def, k, face, jetons); })(motCleForge);
