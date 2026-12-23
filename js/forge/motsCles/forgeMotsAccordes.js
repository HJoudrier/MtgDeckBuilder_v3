/* =====================================================================
   js/forge/motsCles/forgeMotsAccordes.js — Des évasions accordées pour le tour

   Lot F122. Une pompe qui donne la traversée d'un type de terrain
   (`KW$ Landwalk:Forest`, Elvish Pathcutter), l'ombre (`KW$ Shadow`,
   Dauthi Trapper) ou la cavalerie (`KW$ Horsemanship`) : le moteur ne
   lisait que ces mots posés sur la carte (`def.params`), pas ceux qu'un
   effet accorde. Le bonus du tour les porte (`passage`, `ombre`,
   `cavalerie`) et le blocage les lit à côté des mots imprimés.
   ===================================================================== */

const TERRAINS_ACCORDES = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
forgeSait('kwval', ...TERRAINS_ACCORDES.map(x => 'landwalk:' + x.toLowerCase()), 'shadow', 'horsemanship');

pompeForge = (g => function (P, objets, t, env) {
  g(P, objets, t, env);
  const kw = String(t.KW || '').split('&').map(k => k.trim());
  const passage = kw.map(k => /^Landwalk:(\w+)$/.exec(k)).filter(m => m && TERRAINS_ACCORDES.includes(m[1])).map(m => m[1]);
  const ombre = kw.some(k => /^Shadow$/i.test(k)), cavalerie = kw.some(k => /^Horsemanship$/i.test(k));
  if (!passage.length && !ombre && !cavalerie) return;
  const fd = finForge(t, env) || finForge({Duration: 'EndOfTurn'}, env);
  objets.filter(o => o.zone === 'champ' && !o.lki).forEach(o => {
    o.mods.push({f: 0, e: 0, mots: 0, ...(passage.length ? {passage} : {}), ...(ombre ? {ombre: true} : {}), ...(cavalerie ? {cavalerie: true} : {}), ...fd});
    P.ver++;
  });
})(pompeForge);

/* L'ombre se juge des deux côtés (une créature à ombre ne bloque et n'est bloquée que par l'ombre) et la cavalerie d'un seul : un mot accordé compte comme un mot imprimé.
   Le paramètre imprimé est posé le temps du jugement, sur la définition partagée de la carte, puis rendu. */
peutBloquer = (g => function (P, b, a) {
  const ombre = o => !!(o.def.params.ombre || o.mods.some(m => m.ombre)), cav = o => !!(o.def.params.cavalerie || o.mods.some(m => m.cavalerie));
  const sa = ombre(a), sb = ombre(b), ca = cav(a), cb = cav(b);
  if (sa !== sb || (ca && !cb)) return false;
  const pa = a.def.params, pb = b.def.params;
  if (pa === pb || (!!pa.ombre === sa && !!pb.ombre === sb && !!pa.cavalerie === ca && !!pb.cavalerie === cb)) return g(P, b, a);
  const sauve = [pa.ombre, pb.ombre, pa.cavalerie, pb.cavalerie];
  pa.ombre = sa; pb.ombre = sb; pa.cavalerie = ca; pb.cavalerie = cb;
  try { return g(P, b, a); } finally { [pa.ombre, pb.ombre, pa.cavalerie, pb.cavalerie] = sauve; }
})(peutBloquer);
