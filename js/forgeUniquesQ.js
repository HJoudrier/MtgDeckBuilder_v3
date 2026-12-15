/* =====================================================================
   js/forgeUniquesQ.js — D'autres tournures rares, suite de js/forgeUniquesP.js

   Lot F248 :
   - le cleave des autres sorts (Fierce Retribution, Wash Away, Path of
     Peril…) : la seconde capacité de sort porte `NonBasicSpell$`, que
     js/forgeInstantsE.js lit déjà pour la pioche ;
   - « if it wasn't the first land you played this turn » (Fastbond).
   ===================================================================== */

/* —— Cleave ———————————————————————————————————————————————————————— */

/* Seul le cleave écrit `NonBasicSpell$ True` dans les scripts : le paramètre ne dit rien d'autre que « seconde façon de lancer ». */
forgeSait('param', ...['AddTurn', 'Discard', 'Destroy', 'DealDamage', 'DestroyAll', 'Counter'].map(a => a + '.NonBasicSpell'));

/* —— Le terrain qui n'est pas le premier ——————————————————————————————— */

/* Le compte des terrains joués monte avant l'évènement (js/jeuActions.js) : le premier terrain du tour le porte à un. */
FORGE_MODES.LandPlayed = (j => (P, t, e, s, env) => j(P, t, e, s, env) &&
  (t.NotFirstLand !== 'True' || (P.joueurs[e.joueur] || {}).terrainsJoues > 1))(FORGE_MODES.LandPlayed);
forgeSait('param', 'LandPlayed.NotFirstLand');
