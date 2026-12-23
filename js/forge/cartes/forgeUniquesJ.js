/* =====================================================================
   js/forge/cartes/forgeUniquesJ.js — Lot F211 : l'exil au lieu du cimetière, le X
   minimal d'un mana, la zone du clone, le Panharmonicon d'une cible

   - `Play | ReplaceGraveyardValid$` (Bilbo, Scholar of the Lost Trove) :
     seuls les sorts que le filtre désigne partent en exil ;
   - `Continuous | MayPlay$ True | ReplaceGraveyard$ Exile` (Kess, Maestros'
     Ascendancy) : le sort lancé grâce à la permission s'exile ;
   - `Mana | XMin$ 1` : déjà tenu, une capacité de mana dont le X vaut 0
     ne s'active pas (js/jeu/jeuManaAutre.js) ;
   - `Clone | CloneZone$ Battlefield` : ce qui devient la copie est déjà
     cherché au champ (js/forge/regles/forgeCopies.js) ;
   - `Panharmonicon | ValidTarget$` (Valiant Emberkin, Wayta) : l'objet visé
     ou blessé par l'évènement passe le filtre.
   ===================================================================== */

/* —— L'exil au lieu du cimetière ————————————————————————————————————— */

/* Le filtre du lancement en cours : `lanceDepuisEffet` ôte la marque d'exil à ce qu'il refuse. */
let filtreExilPlay = null;
FORGE_API.Play.gen = (g => function* (P, t, env) {
  if (!t.ReplaceGraveyardValid) return yield* g(P, t, env);
  const avant = filtreExilPlay;
  filtreExilPlay = {v: t.ReplaceGraveyardValid, env};
  try { return yield* g(P, t, env); } finally { filtreExilPlay = avant; }
})(FORGE_API.Play.gen);
lanceDepuisEffet = (g => function* (P, j, o, gratuit, mana) {
  const f = filtreExilPlay;
  if (f && o && o._exilApres && !forgeValideObjet(P, o, f.v, f.env.src, f.env.ctrl, f.env)) delete o._exilApres;
  return yield* g(P, j, o, gratuit, mana);
})(lanceDepuisEffet);
forgeSait('param', 'Play.ReplaceGraveyardValid');

/* La permission est notée juste avant que le sort passe sur la pile (js/jeu/jeuActions.js), qui en recopie la marque. */
permisUtilise = (g => function (P, j, o) {
  const x = o && permisDeJouer(P, j, o);
  if (x && x.s.t.ReplaceGraveyard === 'Exile') o.exilApres = true;
  return g(P, j, o);
})(permisUtilise);
statiqueTenable = (g => function (t) {
  return t.ReplaceGraveyard && (t.ReplaceGraveyard !== 'Exile' || t.MayPlay !== 'True') ? false : g(t);
})(statiqueTenable);
forgeSait('param', 'Continuous.ReplaceGraveyard');

/* —— Déjà tenus ———————————————————————————————————————————————————— */

FORGE_API.Clone.prepare = (p => (t, op) => (!t.CloneZone || t.CloneZone === 'Battlefield') && p(t, op))(FORGE_API.Clone.prepare);
forgeSait('param', 'Mana.XMin', 'Clone.CloneZone');

/* —— Panharmonicon : la cible de l'évènement ————————————————————————— */

/* L'évènement en cours de jugement, que `conditionForge` lit pour `ValidTarget$`. */
let evtPanharmonicon = null;
declenchementsEnPlus = (g => function (P, s, cap, e) {
  const avant = evtPanharmonicon;
  evtPanharmonicon = e;
  try { return g(P, s, cap, e); } finally { evtPanharmonicon = avant; }
})(declenchementsEnPlus);
conditionForge = (g => function (P, t, env) {
  const e = evtPanharmonicon;
  if (e && t && t.Mode === 'Panharmonicon' && t.ValidTarget) {
    if (e.joueur != null && e.t !== 'degatsObjet' && (e.t === 'cible' || e.t === 'degatsJoueur')) {
      if (!forgeValideJoueur(P, e.joueur, t.ValidTarget, env.src ? env.src.ctrl : env.ctrl, env)) return false;
    } else if (!objetOuRien(P, e.id != null ? passeOuPresent(P, e.id) : null, t.ValidTarget, env.src, env) || e.id == null) return false;
  }
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Panharmonicon.ValidTarget');
