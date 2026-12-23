/* =====================================================================
   js/forge/regles/forgeReflexeChaque.js — un déclencheur réflexe par objet retenu

   Lot F174. `ImmediateTrigger | RememberObjects$ Remembered | RememberEach$ True`
   (Dain Iron Foot, Forum Filibuster, Ratonhnhaké:ton) : « create a token. When
   you do, attach it… » — le déclencheur réflexe porte le jeton comme mémoire, et
   `DelayTriggerRememberedLKI` le désigne à sa résolution. Sans `RememberEach`, un
   seul déclencheur retient tous les objets.

   La mémoire est posée sur chaque entrée d'attente neuve : js/jeu/jeuPile.js la
   recopie dans le contexte de la capacité quand elle monte sur la pile.
   ===================================================================== */

FORGE_API.ImmediateTrigger.gen = (g => function* (P, t, env) {
  if (!t.RememberObjects) return yield* g(P, t, env);
  const vus = forgeDefinis(P, t.RememberObjects, env).filter(Boolean);
  const ids = vus.filter(x => x.j == null).map(x => x.id), joueurs = vus.filter(x => x.j != null).map(x => x.j);
  const groupes = t.RememberEach === 'True' ? ids.map(id => ({ids: [id], joueurs: []})).concat(joueurs.map(j => ({ids: [], joueurs: [j]}))) : [{ids, joueurs}];
  for (const gr of groupes) {
    const n0 = P.enAttente.length;
    yield* g(P, {...t, TriggerAmount: undefined, RememberEach: undefined, RememberObjects: undefined}, env);
    P.enAttente.slice(n0).forEach(x => { x.memo = gr.ids.slice(); x.memoJ = gr.joueurs.slice(); });
  }
})(FORGE_API.ImmediateTrigger.gen);
forgeSait('param', 'ImmediateTrigger.RememberEach', 'ImmediateTrigger.RememberObjects');
