/* =====================================================================
   js/forge/regles/forgeSeuls.js — « Can't attack alone », « can't block alone »

   Lot F126. Trois mots-clés en toutes lettres (Bonded Construct, Ember Beast,
   Craven Hulk) : la créature n'attaque pas si elle est la seule à attaquer,
   ne bloque pas si elle est la seule à bloquer. L'attaque se juge à la
   déclaration (`limiteAttaquants()`), le blocage à la fin des blocs
   (`retireBloqueursSeuls()`, appelé par `declareBloqueurs()`).
   ===================================================================== */

forgeSait('kw', "CARDNAME can't attack alone.", "CARDNAME can't attack or block alone.", "CARDNAME can't block alone.");

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^CARDNAME can't (attack|block|attack or block) alone\.?$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  if (m[1] !== 'block') def.params.attaquePasSeule = true;
  if (m[1] !== 'attack') def.params.bloquePasSeul = true;
  return true;
})(motCleForge);

limiteAttaquants = (g => function (P, choisis) {
  g(P, choisis);
  if (choisis.size === 1) for (const id of [...choisis.keys()]) if (obj(P, id).def.params.attaquePasSeule || statiquesForgeSur(P, obj(P, id)).attaquePasSeule) choisis.delete(id);
})(limiteAttaquants);

function retireBloqueursSeuls(P, cb) {
  const tous = [...cb.bloquesPar.values()].reduce((n, l) => n + l.length, 0);
  if (cb.bloqueurs.size !== 1 || tous !== 1) return;
  const [b, a] = [...cb.bloqueurs.entries()][0], o = obj(P, b);
  if (!o || !o.def.params.bloquePasSeul) return;
  retireBloc(cb, b, a);
  cb.bloquesPar.delete(a);
}
