/* =====================================================================
   js/jeu/jeuEquipe.js — Équiper

   Une capacité à vitesse de rituel, qui vise une créature et lui attache
   l'équipement. Séparée du reste des actions (js/jeu/jeuActions.js), qui
   ne tenait plus en un fichier.
   ===================================================================== */

/* Équiper : une capacité à vitesse de rituel qui attache l'équipement. */
function* equipe(P, j, a) {
  const o = obj(P, a.id);
  const slot = {desc: {genre: 'objet', types: ['creature'], non: [], sousTypes: [], couleurs: [], filtres: [], zone: 'champ', mots: 0, ctrl: 'vous', autre: true}, min: 1, max: 1};
  const c = yield* choisitCibles(P, j, o, [slot], o.def.couleurs, {equipe: true});
  if (!c || !c[0].length || (o.def.equipeAutre && !coutAutrePossible(P, j, o, o.def.equipeAutre)) || !paieMana(P, j, coutEquipement(P, j, o), 0, {capacite: o, equip: true})) return false;
  if (o.def.equipeAutre) yield* paieAutre(P, j, o, o.def.equipeAutre);
  emet(P, {t: 'active', id: o.id, joueur: j, equip: true, loyaute: false, lki: instantane(P, o)});
  P.pile.push({id: P.prochainId++, capacite: true, source: o.id, ctrl: j, x: 0, nom: o.def.nom, texte: msg('cap.equiper'),
    effets: [{ops: [{op: 'attache', a: {cible: 0}}], slots: [slot], cibles: c}]});
  return true;
}

OPS.attache = function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), h = resous(P, op.a, ctx)[0];
  if (!s || s.lki || s.zone !== 'champ' || !h || h.j != null || h.zone !== 'champ' || s.ctrl !== ctx.ctrl) return;
  s.att = h.id;
  P.ver++;
};
