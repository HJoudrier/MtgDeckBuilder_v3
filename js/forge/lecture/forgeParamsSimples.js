/* =====================================================================
   js/forge/lecture/forgeParamsSimples.js — des paramètres que le moteur lisait déjà

   Lot F177. Des paramètres qui n'attendaient que d'être déclarés :
   - `ResolvedLimit$` sur `ChangesZoneAll` et `DamageDone` : js/forge/regles/forgeDeclencheursC.js
     le réécrit en limite d'activation pour tous les modes, ces deux-là ne
     l'avaient pas dans leur liste (Rinoa, Calix) ;
   - `Pump | UnlessAI$` : un conseil pour l'IA de Forge (Barbarian Bully) ; le choix
     de qui paie le coût reste celui de `UnlessCost` ;
   - `ChangeZone | OptionalPrompt$` : le texte de la question posée au joueur ;
   - `Untaps | OneOff$` et `TriggerController$` : js/forge/regles/forgeDeclencheursC.js les juge pour
     tous les modes (Merieke Ri Berit, The Pandorica).
   ===================================================================== */

forgeSait('param', 'ChangesZoneAll.ResolvedLimit', 'DamageDone.ResolvedLimit', 'Pump.UnlessAI', 'ChangeZone.OptionalPrompt', 'Untaps.OneOff', 'Untaps.TriggerController');
