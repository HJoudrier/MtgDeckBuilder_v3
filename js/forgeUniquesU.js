/* =====================================================================
   js/forgeUniquesU.js — D'autres tournures rares, suite de js/forgeUniquesT.js

   Lot F275 : « this turn and next turn » et le joueur qu'on ne peut cibler
   (Peace Talks) ; entrer sous le contrôle d'un adversaire choisi.
   ===================================================================== */

/* —— Ce tour et le suivant ——————————————————————————————————————————————— */

/* Peace Talks : l'effet tient ce tour-ci et le tour suivant, quel que soit
   le joueur actif ; il tombe au nettoyage du tour d'après celui où il est
   posé. */
FORGE_DUREES.ThisTurnAndNextTurn = 'tourSuivant';
finDuTour = (g => function (P) {
  g(P);
  if (!P.effets) return;
  const n = P.effets.length;
  P.effets = P.effets.filter(e => !(e.fin === 'tourSuivant' && P.tour > e.pose));
  if (P.effets.length !== n) P.ver++;
})(finDuTour);

/* —— Un joueur qu'on ne peut pas cibler ———————————————————————————————— */

/* Peace Talks : « players and permanents can't be the targets of spells or
   activated abilities ». `CantTarget` ne protégeait que les objets ; une
   forme de joueur dans `ValidTarget$` protège aussi le joueur. */
function joueurCibleInterdit(P, j, s, ctrl) {
  if (!statiquesMode(P, 'CantTarget').length || !s || s.j != null) return false;
  return !!statiqueQui(P, 'CantTarget', (t, src, env) => String(t.ValidTarget || '').split(',').some(f => /^(Player|You|Opponent)\b/.test(f.trim()) &&
    forgeValideJoueur(P, j, f.trim(), src ? src.ctrl : ctrl, env)) &&
    objetOuRien(P, s, t.ValidSource, src, env) && joueurStatique(P, ctrl, t.Activator, src, env) && saInterdit(t.ValidSA, s));
}
ciblesLegales = (g => function (P, slot, src, ctrl, couleurs) {
  return g(P, slot, src, ctrl, couleurs).filter(c => !(c && typeof c === 'object' && c.j != null && joueurCibleInterdit(P, c.j, src, ctrl)));
})(ciblesLegales);
cibleEncoreLegale = (g => function (P, cand, slot, src, ctrl, couleurs) {
  if (cand && typeof cand === 'object' && cand.j != null && joueurCibleInterdit(P, cand.j, src, ctrl)) return false;
  return g(P, cand, slot, src, ctrl, couleurs);
})(cibleEncoreLegale);

/* —— Entrer chez l'adversaire de son choix ——————————————————————————————— */

/* Captive Audience, Pendant of Prosperity, Abby : « enters under the control
   of an opponent of your choice ». La chaîne de Forge choisit un adversaire,
   puis remet la carte au champ sous son contrôle. Lue en entier ou pas ; à
   l'entrée, celui qui la met en jeu choisit, et l'élu la contrôle. */
function entreeChezAdversaire(face, r) {
  if (r.Event !== 'Moved' || r.Destination !== 'Battlefield' || r.Layer !== 'Control' || !/^Card\.Self$/.test(r.ValidCard || '') || r.Origin) return false;
  const w = forgeSousCapacite(face, r.ReplaceWith), m = w && w.SubAbility && forgeSousCapacite(face, w.SubAbility);
  const fin = m && m.SubAbility ? forgeSousCapacite(face, m.SubAbility) : null;
  return !!w && forgeApi(w) === 'ChoosePlayer' && w.Choices === 'Player.Opponent' && (!w.Defined || w.Defined === 'You') &&
    !!m && forgeApi(m) === 'ChangeZone' && m.Defined === 'ReplacedCard' && m.Destination === 'Battlefield' && m.GainControl === 'ChosenPlayer' &&
    (!m.SubAbility || (!!fin && forgeApi(fin) === 'Cleanup' && !fin.SubAbility));
}
entreeSoiForge = (g => function (def, face, r) {
  if (!entreeChezAdversaire(face, r)) return g(def, face, r);
  (def.entree = def.entree || {}).chezAdversaire = true;
  return true;
})(entreeSoiForge);
forgeSait('param', 'Moved.Layer');
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id), d0 = o && (opts.face || o.def);
  const advs = d0 && d0.entree && d0.entree.chezAdversaire ? adversaires(P, ctrl) : [];
  if (!advs.length) return yield* g(P, id, ctrl, opts);
  const i = yield* choisitUn(P, ctrl, advs.map(j => P.joueurs[j].nom), msg('q.choisirJoueur'), 0, id);
  return yield* g(P, id, advs[i], opts);
})(metEnJeu);
