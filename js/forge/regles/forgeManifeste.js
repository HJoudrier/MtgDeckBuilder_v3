/* =====================================================================
   js/forge/regles/forgeManifeste.js — Retourner une carte manifestée pour son coût de mana

   Lot F371. « Any time you could take a special action, you may turn a
   manifested permanent face up by paying its mana cost if it's a creature
   card » (règles 701.34 et 701.58) : le jeu ne connaissait que le coût de mue, et une
   carte manifestée ou camouflée restait face cachée jusqu'à la fin. Une
   carte qui a aussi une mue garde les deux façons : la mue d'abord,
   son coût de mana si elle ne se paie pas.
   ===================================================================== */

function noteManifeste(P, n) {
  const o = n != null && obj(P, n);
  if (o && o.faceCachee) o.manifestee = true;
  return n;
}

/* Le coût de mana d'une créature manifestée, taxé et réduit comme une mue ; `null` si elle ne se retourne pas ainsi. */
function coutManifeste(P, o) {
  const d = o.manifestee && o.faceCachee && o.vraieDef;
  return d && d.cout && d.types.includes('creature') && !d.types.includes('land') ? morphTaxe(P, {...o, vraieDef: {...d, morph: {cout: d.cout}}}) : null;
}
const manifesteRetournable = (P, j, o) => {
  if (o.ctrl !== j || resteCachee(P, o)) return false;
  const c = coutManifeste(P, o);
  return !!c && !!planPaiement(P, j, c, 0, {retourne: o});
};
retournable = (g => function (P, j, o) { return !!g(P, j, o) || (!!o.manifestee && manifesteRetournable(P, j, o)); })(retournable);
retourne = (g => function* (P, j, a) {
  const o = obj(P, a.id);
  if (!o || !o.manifestee || (o.vraieDef.morph && !!planPaiement(P, j, morphTaxe(P, o), 0, {retourne: o}) && (!o.vraieDef.morph.autre || coutAutrePossible(P, j, o, o.vraieDef.morph.autre)))) return yield* g(P, j, a);
  if (!manifesteRetournable(P, j, o) || !paieMana(P, j, coutManifeste(P, o), 0, {retourne: o})) return false;
  retourneFace(P, o);
  if (P.suitesRemp && P.suitesRemp.length) yield* joueSuitesRemplacement(P);
  return true;
})(retourne);
/* « This permanent costs {2} less to turn face up » (Harrowing Swarm). */
morphTaxe = (g => function (P, o) {
  const c = g(P, o);
  return o.retourneMoins ? moinsGenerique(c, o.retourneMoins) : c;
})(morphTaxe);
