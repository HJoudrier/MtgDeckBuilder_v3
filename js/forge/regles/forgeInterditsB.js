/* =====================================================================
   js/forge/regles/forgeInterditsB.js — Ce qu'on ne peut pas faire, II

   Lot F112. Deux interdictions de plus, et la somme des modes.
   - **`CantTransform`** (Bound by Moonsilver) : la carte visée ne se
     transforme plus, quelle qu'en soit la cause ;
   - **`CantCrew`** (Intercessor's Arrest) : la créature visée n'engage pas
     pour l'équipage d'un véhicule ;
   - un `Mode$ CantAttack,CantBlock,CantTransform` n'est plus une chaîne à
     inscrire une à une : la couverture (js/forge/forgeCouverture.js) le lit comme
     la somme de ses modes, chacun jugeant ses propres paramètres.
   ===================================================================== */

forgeStatique('CantTransform', ['ValidCard'], () => {});
forgeStatique('CantCrew', ['ValidCard'], () => {});

transforme = (g => function (P, o) {
  if (o && o.zone === 'champ' && statiquesMode(P, 'CantTransform').length &&
    statiqueQui(P, 'CantTransform', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env))) return;
  return g(P, o);
})(transforme);

equipiers = (g => function (P, j, o) {
  const l = g(P, j, o);
  return statiquesMode(P, 'CantCrew').length ? l.filter(x => !statiqueQui(P, 'CantCrew', (t, src, env) => objetOuRien(P, x, t.ValidCard, src, env))) : l;
})(equipiers);

/* —— Une statique qui ne vaut que pendant certaines étapes ———————————————
   Zurgo, Thunder's Decree : « during your end step, Warrior tokens you
   control have "this token can't be sacrificed" ». `Phases$ End of Turn` se
   juge avec les autres conditions de la statique, sur l'étape en cours. */

conditionForge = (g => function (P, t, env) {
  if (t.Phases && t.Mode === 'Continuous' && !dansPhases(P, t.Phases)) return false;
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Continuous.Phases');

/* —— Devenir de la couleur choisie ——————————————————————————————————————
   Foraging Wickermaw, Mondo Gecko, Blind Seer… : `Animate | Colors$ ChosenColor`.
   Le choix a été fait plus tôt dans la chaîne (`ChooseColor`) et se range
   sur la source ; l'animation le lit à la résolution et le dit en toutes
   lettres à l'animation ordinaire. */
const NOM_COULEUR_FORGE = {W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green'};
FORGE_API.Animate.prepare = (p => function (t, op) { return p.call(this, t.Colors === 'ChosenColor' ? {...t, Colors: 'White'} : t, op); })(FORGE_API.Animate.prepare);
FORGE_API.Animate.gen = (g => function* (P, t, env) {
  if (t.Colors !== 'ChosenColor') return yield* g(P, t, env);
  const k = env.src ? choixDe(P, env.src).couleur : null;
  if (k) yield* g(P, {...t, Colors: NOM_COULEUR_FORGE[k]}, env);
})(FORGE_API.Animate.gen);
