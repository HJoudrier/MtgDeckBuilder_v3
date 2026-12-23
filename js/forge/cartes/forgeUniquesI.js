/* =====================================================================
   js/forge/cartes/forgeUniquesI.js — Lot F210 : préparée, portes, permissions de
   terrain, batailles, compagnons, copies attachées

   - `IsPrepared` : la créature préparée (`o.prepare`, js/forge/regles/forgeDurees.js) ;
   - `Count$UnlockedDoors` : les portes ouvertes des Rooms qu'on contrôle,
     deux pour une Room entièrement déverrouillée ;
   - `LandPlayed | ValidSA$ SpellAbility.MayPlaySource` (Serra Paragon) : le
     terrain joué grâce à la permission de cette source ;
   - `AddOrRemoveCounter | RemoveConditionSVar$` (Etched Host Doombringer,
     Portent Tracker) : retirer si la condition vaut, ajouter sinon, sans
     question ; la bataille protégée par un adversaire (`OppProtect`) ;
   - `withDoctor's companion` : le mot-clé imprimé comme filtre ;
   - `CopyPermanent | AttachedTo$` : la copie entre attachée.
   ===================================================================== */

/* —— Filtres ——————————————————————————————————————————————————————————— */

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'IsPrepared') return !!o.prepare;
  /* Le protecteur d'une bataille (js/forge/motsCles/forgeBatailles.js) : un adversaire de qui juge. */
  if (p === 'OppProtect') return o.zone === 'champ' && o.protecteur != null && o.protecteur !== ctrl;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
MOTS_FILTRE["Doctor's companion"] = "Doctor's companion";
forgeSait('filtre', 'IsPrepared', 'OppProtect', "withDoctor's companion");

/* —— Les portes ouvertes ——————————————————————————————————————————————— */

function portesOuvertes(P, j) {
  return champDe(P, j).reduce((n, o) => {
    const k = P.cartes[o.cid];
    if (!k || !k.def.dos || !k.def.sousTypes.includes('room')) return n;
    return n + (o.def === k.roomOuverte ? 2 : 1);
  }, 0);
}
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'UnlockedDoors') return portesOuvertes(P, env.ctrl);
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$UnlockedDoors');

/* —— Le terrain joué par permission ———————————————————————————————————— */

/* La source de la permission se note à la pose (`permisSrc`, js/forge/regles/forgeDeclencheursC.js) ; un terrain joué de la main l'efface. */
joueTerrain = (g => function* (P, j, a) {
  const k = obj(P, a.id) && P.cartes[obj(P, a.id).cid];
  if (k && !a.depuis) delete k.permisSrc;
  return yield* g(P, j, a);
})(joueTerrain);
FORGE_MODES.LandPlayed = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (t.ValidSA !== 'SpellAbility.MayPlaySource') return !t.ValidSA;
  const o = obj(P, e.id), k = o && P.cartes[o.cid];
  return e.depuis !== 'main' && !!k && k.permisSrc === s.id;
})(FORGE_MODES.LandPlayed);
forgeSait('param', 'LandPlayed.ValidSA');

/* —— Ajouter ou retirer selon une condition ———————————————————————————— */

FORGE_API.AddOrRemoveCounter.gen = (g => function* (P, t, env) {
  if (!t.RemoveConditionSVar) return yield* g(P, t, env);
  const retire = forgeNombre(P, t.RemoveConditionSVar, env) > 0, genre = genreMarqueur(t.CounterType), n = forgeNombre(P, t.CounterNum || 1, env);
  for (const o of objetsForge(P, t, env, 'Targeted').filter(x => x && x.j == null && x.zone === 'champ' && !x.lki)) {
    if (!retire) { poseMarqueurs(P, o, genre, n, env.src); continue; }
    const k = Math.min(n, o.marq[genre] || 0);
    if (!k) continue;
    o.marq[genre] -= k;
    emet(P, {t: 'marqueurRetire', id: o.id, genre, n: k});
    P.ver++;
  }
})(FORGE_API.AddOrRemoveCounter.gen);
forgeSait('param', 'AddOrRemoveCounter.RemoveConditionSVar');

/* —— La copie attachée ————————————————————————————————————————————————— */

etendEffet('CopyPermanent', ['AttachedTo'], null, function* (P, t, env, touches, nouveaux) {
  if (!t.AttachedTo) return;
  const h = forgeDefinis(P, t.AttachedTo, env).map(x => x && x.j == null && x.zone === 'champ' && !x.lki ? obj(P, x.id) : null).find(Boolean);
  if (!h) return;
  for (const o of nouveaux.filter(x => x.def.aura || (x.def.sousTypes || []).includes('equipment'))) { o.att = h.id; P.ver++; }
});
