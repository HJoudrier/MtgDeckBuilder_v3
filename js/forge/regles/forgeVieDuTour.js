/* =====================================================================
   js/forge/regles/forgeVieDuTour.js — Les joueurs que la vie perdue ce tour désigne

   Davros, Dalek Creator : « each opponent who lost 3 or more life this
   turn faces a villainous choice ». Forge le dit par un `Defined$` qui
   filtre un groupe de joueurs sur la vie qu'ils ont perdue :
   `Opponent.LostLifeThisTurn GE3`. La vie perdue se lit dans l'historique
   du tour (`quantiteJoueur()`, js/forge/lecture/forgeExprD.js) ; le seuil est facultatif
   (`Opponent.LostLifeThisTurn` : au moins un point).
   ===================================================================== */

definisEtendus = (g => function (P, v, env) {
  const m = /^(You|Opponent|Player|Player\.Opponent)\.LostLifeThisTurn(?: (GE|LE|GT|LT|EQ|NE)(\d+))?$/.exec(v);
  if (!m) return g(P, v, env);
  const groupe = m[1] === 'You' ? [env.ctrl] : m[1] === 'Player' ? vivants(P).map(J => J.i) : adversaires(P, env.ctrl);
  return groupe.filter(j => !P.joueurs[j].elimine && compareForge(quantiteJoueur(P, j, 'LifeLostThisTurn'), m[2] || 'GE', m[2] ? +m[3] : 1)).map(j => ({j}));
})(definisEtendus);
forgeSait('defini', 'You.LostLifeThisTurn', 'Opponent.LostLifeThisTurn', 'Player.LostLifeThisTurn', 'Player.Opponent.LostLifeThisTurn');
