/* =====================================================================
   js/forge/motsCles/forgeTribut.js — Tribute

   Lot F127. « Tribute N » : en entrant, la créature laisse un adversaire
   au choix y mettre N marqueurs +1/+1. Le texte « when it enters, if
   tribute wasn't paid » est un déclencheur d'entrée ordinaire, que Forge
   écrit en SVar `TrigNotTribute`. Le tribut se paie dans `metEnJeu()`,
   avant l'émission de l'entrée, donc avant tout déclencheur.

   Limite assumée : « tribute wasn't paid » se lit à l'absence de marqueur
   +1/+1 sur la créature, ce qui est exact pour toutes les cartes à tribut
   (aucune n'entre avec d'autres marqueurs de ce genre).
   ===================================================================== */

forgeSait('kw', 'Tribute');

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Tribute:(\d+)$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  def.tribut = +m[1];
  const sv = face.svars && face.svars.TrigNotTribute;
  if (!sv) return true;
  return synthese(def, face, jetons, 'TrigNotTribute', {...ENTRE, CheckSVar: 'TributNul', SVarCompare: 'EQ0'}, sv,
    {TributNul: 'Count$CardCounters.P1P1'});
})(motCleForge);

function* tribut(P, o) {
  const adv = adversaires(P, o.ctrl);
  if (!adv.length) return;
  let j = adv[0];
  if (adv.length > 1) {
    const noms = adv.map(i => P.joueurs[i].nom);
    j = adv[yield* choisitUn(P, o.ctrl, noms, msg('q.tribut', {n: o.def.tribut, carte: nomAffiche(o.def.nom)}), 0, o.id)];
  }
  const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.tribut', {n: o.def.tribut, carte: nomAffiche(o.def.nom)}), source: o.id});
  if (r === 1) poseMarqueurs(P, o, '+1/+1', o.def.tribut, o);
}
