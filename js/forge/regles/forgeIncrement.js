/* =====================================================================
   js/forge/regles/forgeIncrement.js — Increment : le mana dépensé contre la plus petite mesure

   Lot F110. « Whenever you cast a spell, if the amount of mana you spent is
   greater than this creature's power or toughness, put a +1/+1 counter on
   it » : dix cartes de Forge, dont cinq demandées (Berta, Fractal Tender,
   Hungry Graffalon, Pensive Professor, Textbook Tabulator).

   Être plus grand que la force **ou** que l'endurance, c'est être plus grand
   que la plus petite des deux : une seule écoute suffit, jamais deux qui
   partiraient ensemble. La mesure s'écrit `Count$CardMinPT`, lue sur la
   source au moment du lancement — le marqueur ajouté fait grandir la
   créature, donc remonter le seuil, sans qu'on garde rien.
   ===================================================================== */

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'CardMinPT') return Math.min(caracForge(P, env.src, 'CardPower'), caracForge(P, env.src, 'CardToughness'));
  return g(P, tete, q, env);
})(exprEtendue);

motCleLancementB = (g => function (def, face, jetons, tete, reste) {
  if (tete === 'Increment') return !reste.length && synthese(def, face, jetons, 'Increment',
    {Mode: 'SpellCast', ValidCard: 'Card', ValidActivatingPlayer: 'You', ValidSA: 'Spell.ManaSpent GTX'},
    'DB$ PutCounter | Defined$ Self | CounterType$ P1P1 | CounterNum$ 1', {X: 'Count$CardMinPT'});
  return g(def, face, jetons, tete, reste);
})(motCleLancementB);

forgeSait('kw', 'Increment');
forgeSait('expr', 'Count$CardMinPT');
