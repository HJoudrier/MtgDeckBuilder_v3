/* =====================================================================
   js/forge/motsCles/forgeMotsClesK.js — Amplify, Ripple

   Lot F135.
   - **Amplify N** : en entrant, la créature prend N marqueurs +1/+1 par
     carte de la main qu'on révèle et qui partage un de ses types de
     créature. Révéler ne coûte rien : on révèle toutes les cartes qui
     conviennent, sans poser de question. Le réglage se fait dans
     `metEnJeu()`, avant l'entrée, comme le tribut ;
   - **Ripple N** : quand on lance ce sort, on peut révéler les N cartes du
     dessus et lancer gratuitement celles de même nom — le mécanisme déjà
     joué pour Thrumming Stone (js/forge/cartes/forgeArtefactsE.js `OPS.ripple`), posé
     ici sur le sort même.
   ===================================================================== */

forgeSait('kw', 'Amplify', 'Ripple');

motCleForge = (g => function (def, k, face, jetons) {
  let m;
  if ((m = /^Amplify:(\d+)$/.exec(k))) { def.amplify = +m[1]; return true; }
  if ((m = /^Ripple:(\d+)$/.exec(k))) { def.ondulation = +m[1]; return true; }
  return g(def, k, face, jetons);
})(motCleForge);

function amplifieEntree(P, o) {
  const types = o.def.sousTypes || [];
  const n = P.joueurs[o.ctrl].main.filter(id => id !== o.id && (obj(P, id).def.sousTypes || []).some(t => types.includes(t))).length;
  if (n > 0) poseMarqueurs(P, o, '+1/+1', n * o.def.amplify, o);
}

noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'lance') return;
  const s = obj(P, e.id);
  if (s && s.def.ondulation) P.enAttente.push({src: s.id, ctrl: e.joueur, cap: CAP_RIPPLE(s.def.ondulation), evt: e});
})(noteHistorique);
