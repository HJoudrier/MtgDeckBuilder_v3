/* =====================================================================
   js/forge/motsCles/forgeSuspensionX.js — la suspension à X variable

   Lot F154. « Suspend X—{X}{B}{B}{B}. X can't be 0 » (Roiling Horror, Aeon
   Chronicler…) : le joueur choisit X au moment d'exiler la carte, et X est le
   nombre de marqueurs de temps. La suspension à nombre fixe (js/jeu/jeuVariantes.js)
   ne portait pas X ; ici on la prolonge sans la réécrire : même exil, même
   décompte à l'entretien, même lancement gratuit au dernier marqueur.
   ===================================================================== */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Suspend:X:XMin1 (X [^:]+)$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  const c = manaSeul(m[1]);
  if (!c) return false;
  def.suspension = {n: 0, cout: c.mana, x: true};
  return true;
})(motCleForge);

/* X ne peut pas être 0 : au moins un X payé suffit à proposer la suspension. */
suspendable = (g => function (P, j, o, rituel) {
  const s = o.def.suspension;
  if (!s || !s.x) return g(P, j, o, rituel);
  return (rituel || estEphemere(o.def)) && !!planPaiement(P, j, s.cout, 1);
})(suspendable);

/* X, le plus grand que le mana permet par défaut : plus de marqueurs, c'est attendre plus longtemps. */
suspend = (g => function* (P, j, a) {
  const o = obj(P, a.id), s = o && o.def.suspension;
  if (!s || !s.x) return yield* g(P, j, a);
  if (o.zone !== 'main') return false;
  const max = maxX(P, j, s.cout);
  if (max < 1) return false;
  const opts = Array.from({length: max}, (_, i) => i + 1);
  const x = opts[yield question(P, j, 'x', opts, {defaut: max - 1, source: o.id})] || 1;
  if (!paieMana(P, j, s.cout, x)) return false;
  const n = obj(P, deplace(P, a.id, 'exil'));
  n.suspendu = true; n.temps = x;
  jn(P, 'jn.suspend', {jo: P.joueurs[j].nom, carte: o.def.nom, n: x});
  return true;
})(suspend);
