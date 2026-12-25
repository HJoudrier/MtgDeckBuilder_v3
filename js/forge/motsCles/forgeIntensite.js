/* =====================================================================
   js/forge/motsCles/forgeIntensite.js — Lot F214 : l'intensité (Alchemy)

   « Starting intensity N », puis « intensify by N » : un nombre porté par
   la carte elle-même, et perpétuel — il la suit d'une zone à l'autre, comme
   les autres changements perpétuels (`perpetue()`). Il se garde donc sur
   la carte (`P.cartes[cid].intensite`), jamais sur l'objet, qui change à
   chaque déplacement. Tant qu'elle n'a pas intensifié, une carte a
   l'intensité de départ de sa définition.

   `Intensify | AllDefined$` désigne des cartes qu'on possède dans toutes
   les zones (« all cards named Arek in your graveyard, hand and library »,
   « all Chorus cards you own ») : la pile comprise, où le sort qui se
   résout s'intensifie lui-même.
   ===================================================================== */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Starting intensity:(\d+)$/.exec(k.trim());
  if (!m) return g(def, k, face, jetons);
  def.params = {...def.params, intensite0: +m[1]};
  return true;
})(motCleForge);
forgeSait('kw', 'Starting intensity');

/* L'intensité d'un objet : celle de sa carte. */
function intensiteDe(P, o) {
  const k = o && P.cartes[o.cid];
  if (!k) return 0;
  return k.intensite != null ? k.intensite : (k.def.params && k.def.params.intensite0) || 0;
}

/* Tous les objets d'un joueur ou d'une table, où qu'ils soient : le champ, la pile et chaque zone de joueur. */
function objetsPartout(P) {
  const ids = [...P.champ, ...P.pile.filter(it => it.sort).map(it => it.id)];
  ['main', 'bibliotheque', 'cimetiere', 'exil', 'commandement'].forEach(z => porteurs(P, z).forEach(J => ids.push(...(J[z] || []))));
  return ids.map(id => obj(P, id)).filter(Boolean);
}

forgeEffet('Intensify', ['Amount', 'AllDefined'], function* (P, t, env) {
  const n = forgeNombre(P, t.Amount || 1, env);
  const l = t.AllDefined ? objetsPartout(P).filter(o => forgeValideObjet(P, o, t.AllDefined, env.src, env.ctrl, env))
    : forgeDefinis(P, t.Defined || 'Self', env).filter(o => o && o.j == null && !o.lki);
  const vus = new Set();
  for (const o of l) {
    const k = P.cartes[o.cid];
    if (!k || vus.has(o.cid)) continue;
    vus.add(o.cid);
    k.intensite = intensiteDe(P, o) + n;
    jn(P, 'jn.intensite', {carte: k.def.nom, n: k.intensite});
  }
  P.ver++;
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'Intensity') return intensiteDe(P, env.src);
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$Intensity');
