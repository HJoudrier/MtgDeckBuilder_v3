/* =====================================================================
   js/forge/regles/forgeActiveurs.js — « Any player may activate this ability »

   Lot F148. `Activator$ Player` (Aether Storm, Excavation, les Glittering,
   Casey Jones…) : la capacité d'un permanent s'active par n'importe quel
   joueur, `Activator$ Player.Opponent` (Oft-Nabbed Goat) par ses seuls
   adversaires. Celui qui active en est le contrôleur sur la pile : le
   moteur y met déjà `j`, non le contrôleur du permanent, si bien que
   « you » désigne l'activateur et que le coût se paie de ses ressources.
   - la capacité compilée porte `activateur`, que `actionsLegales()`
     (js/jeu/jeuLancer.js) lit pour proposer l'action au joueur qui n'est pas
     le contrôleur ;
   - un coût qui engage ou dégage le permanent reste à son contrôleur :
     la règle 602.2 ne laisse payer {T} qu'à qui le contrôle ;
   - l'IA ne s'en sert jamais sur le permanent d'un autre (js/bots/iaActiveurs.js).
   ===================================================================== */

const ACTIVEURS_FORGE = ['Player', 'Player.Opponent', 'Player.EnchantedController'];

/* Un effet qui lisait déjà `Activator$` à sa manière (« Activate only if it's not your turn ») garde sa lecture, à laquelle s'ajoutent
   ces deux valeurs ; celui qui l'ignorait tout net la lit désormais. */
for (const api of Object.keys(FORGE_API)) {
  const nom = api + '.Activator', avant = FORGE_VALEURS[nom];
  if (FORGE_SAIT.param.has(nom) && !avant) continue;
  forgeSait('param', nom);
  forgeValeurs(nom, avant ? (v => ACTIVEURS_FORGE.includes(v) || (typeof avant === 'function' ? avant(v) : avant.includes(v))) : ACTIVEURS_FORGE);
}

capaciteForge = (g => function (def, face, t, jetons) {
  const n = def.capacites.length, ok = g(def, face, t, jetons);
  if (!ok || !t.Activator || !ACTIVEURS_FORGE.includes(t.Activator)) return ok;
  const k = def.capacites[n];
  /* Seule une capacité activée, sans {T} ni dégagement, se laisse activer par un autre. */
  if (def.capacites.length === n + 1 && k.genre === 'activee' && k.cout && !k.cout.engage && !k.cout.degage) { k.activateur = t.Activator; return true; }
  def.capacites.length = n;
  return false;
})(capaciteForge);

/* Le joueur j peut-il activer cette capacité sur un permanent qu'il ne contrôle pas ? */
function activeParAutrui(k, j, o) {
  return !!k && !!k.activateur && o.ctrl !== j && ACTIVEURS_FORGE.includes(k.activateur);
}
/* « Only enchanted creature's controller may activate this ability » (Merseine) : lui seul, qu'il contrôle l'aura ou non. */
activationInterdite = (g => function (P, j, o, k) {
  if (k.activateur === 'Player.EnchantedController' && (obj(P, o.att) || {}).ctrl !== j) return true;
  return g(P, j, o, k);
})(activationInterdite);
