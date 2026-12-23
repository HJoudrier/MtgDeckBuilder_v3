/* =====================================================================
   js/bots/iaActiveurs.js — L'IA et les capacités que tout joueur peut activer

   Lot F148. L'IA ne sait pas juger ce qu'une pompe, une pioche ou une
   destruction donne à son adversaire quand elle active la capacité de
   son permanent à lui (Aether Storm, Excavation…) : elle ne s'en sert
   jamais. Sur ses propres permanents, rien ne change
   (js/forge/regles/forgeActiveurs.js).
   ===================================================================== */

impactCapacite = (g => function (P, j, o, k, ag) { return o && o.ctrl !== j && k && k.activateur ? -1 : g(P, j, o, k, ag); })(impactCapacite);
