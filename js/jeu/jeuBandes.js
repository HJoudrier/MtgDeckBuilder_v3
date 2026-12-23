/* =====================================================================
   js/jeu/jeuBandes.js — Le regroupement (règle 702.22)

   Lot F342. Trente-cinq cartes anciennes portent ou accordent le
   regroupement, qui tient en trois règles :
   - en déclarant ses attaquants, le joueur actif réunit en une bande autant
     de créatures à regroupement qu'il veut et au plus une qui ne l'a pas ;
     « bands with other X » réunit, elle, autant de X qu'on veut. Toutes
     attaquent le même défenseur ;
   - bloquer un membre de la bande, c'est la bloquer toute — sans que le vol
     ou la menace des autres y change rien ;
   - quand une créature à regroupement est mêlée au combat, c'est son camp
     qui répartit les dégâts de ce qu'elle affronte.
   La bande tient jusqu'à la fin du combat, même si le mot-clé se perd.
   Un joueur automatique ne forme pas de bande, mais répartit les dégâts
   qu'il subit.
   ===================================================================== */

/* Les qualités de « bands with other X » que porte cette créature. */
function bandesAvec(P, o) {
  if (o.mods.some(m => m.sansBandesAvec)) return [];
  const r = (o.def.params.bandesAvec || []).slice();
  for (const {src, s} of statiquesEnJeu(P)) {
    if (s.s !== 'forge' || !/Continuous/.test(s.t.Mode) || !/Bands with other:/.test(s.t.AddKeyword || '') || !viseForge(P, src, s, o)) continue;
    r.push(...s.t.AddKeyword.split('&').map(k => /^\s*Bands with other:([^:]+)/.exec(k)).filter(Boolean).map(m => m[1].trim()));
  }
  return r;
}
const estDeQualite = (P, o, f) => forgeValideObjet(P, o, f, o, o.ctrl, null, true);

/* Ceux qui peuvent rejoindre la bande que mène `m`, et si le nombre des étrangers au mot-clé y est compté. */
function recruesDe(P, m, libres) {
  const autres = libres.filter(o => o !== m);
  if (aMot(P, m, MOT.REGROUPEMENT)) return {l: autres, compte: true};
  const f = bandesAvec(P, m).find(q => estDeQualite(P, m, q) && autres.some(o => estDeQualite(P, o, q)));
  return {l: f ? autres.filter(o => estDeQualite(P, o, f)) : [], compte: false};
}

/* Former les bandes, défenseur par défenseur. Le choix se corrige de lui-même : un second étranger au regroupement reste dehors. */
function* formeBandes(P, j, choisis) {
  const cb = P.combat, groupes = new Map();
  cb.bandes = [];
  for (const [id, d] of choisis) { const k = d.j != null ? 'j' + d.j : 'p' + d.pw; groupes.set(k, [...(groupes.get(k) || []), obj(P, id)]); }
  for (const g of groupes.values()) {
    let libres = g;
    for (const m of g) {
      if (!libres.includes(m)) continue;
      const {l, compte} = recruesDe(P, m, libres);
      if (!l.length) continue;
      const r = yield question(P, j, 'cartes', l.map(o => o.id), {min: 0, max: l.length, multi: true, defaut: [], source: m.id,
        texte: msg(compte ? 'qv.bande' : 'qv.bandeAvec', {carte: m.def.nom})});
      let etranger = false;
      const pris = (Array.isArray(r) ? r : []).map(i => l[i]).filter(o => {
        if (!o || !compte || aMot(P, o, MOT.REGROUPEMENT)) return !!o;
        if (etranger) return false;
        return (etranger = true);
      });
      if (!pris.length) continue;
      const bande = [m, ...pris];
      cb.bandes.push(bande.map(o => o.id));
      libres = libres.filter(o => !bande.includes(o));
      jn(P, 'jn.bande', {cartes: bande.map(o => nomObj(P, o.id)).join(', ')});
    }
  }
}

/* Les autres membres, encore au combat, de la bande de cet attaquant. */
function compagnonsDe(P, id) {
  const cb = P.combat, b = cb && cb.attaquants.has(id) && (cb.bandes || []).find(x => x.includes(id));
  return b ? b.filter(x => x !== id && cb.attaquants.has(x) && obj(P, x)) : [];
}

/* Qui bloque un membre bloque toute la bande (702.22h). */
function etendBlocs(P) {
  const cb = P.combat;
  if (!(cb.bandes || []).length) return;
  for (const [a, bs] of [...cb.bloquesPar].map(([x, l]) => [x, l.slice()])) for (const m of compagnonsDe(P, a)) {
    const l = cb.bloquesPar.get(m) || cb.bloquesPar.set(m, []).get(m);
    for (const b of bs) if (!l.includes(b)) {
      l.push(b);
      (cb.blocsSup.get(b) || cb.blocsSup.set(b, []).get(b)).push(m);
    }
  }
}

/* —— Les dégâts ————————————————————————————————————————————————————————————————— */

/* Le partage le moins douloureux pour celui qui le subit : tout sur une créature qui y survit, sinon juste assez peu sur chacune
   pour n'en perdre aucune, sinon tout sur celle qui vaut le moins. */
function partageSubi(P, a, l, force) {
  const mortel = l.map(b => mortelPour(P, a, b)), r = l.map(() => 0);
  const solide = mortel.findIndex(n => n > force);
  if (solide >= 0) { r[solide] = force; return r; }
  let reste = force;
  mortel.forEach((n, i) => { r[i] = Math.min(reste, Math.max(0, n - 1)); reste -= r[i]; });
  if (!reste) return r;
  const vil = l.map((b, i) => i).sort((x, y) => valeurObjet(P, l[x]) - valeurObjet(P, l[y]))[0];
  return l.map((b, i) => i === vil ? force : 0);
}

/* Cette bande de bloqueurs répartit-elle ce qu'elle subit ? Un seul regroupement suffit, ou deux X dont l'une a « bands with other X ». */
function campRepartit(P, l) {
  return l.some(o => aMot(P, o, MOT.REGROUPEMENT)) ||
    (l.length > 1 && l.some(o => bandesAvec(P, o).some(f => estDeQualite(P, o, f) && l.some(x => x !== o && estDeQualite(P, x, f)))));
}

repartition = (g => function* (P, a, bs, force, cible) {
  if (!bs.length || !campRepartit(P, bs)) return yield* g(P, a, bs, force, cible);
  const piet = aMot(P, a, MOT.PIETINEMENT) && !!cible, prevu = partageSubi(P, a, bs, force);
  const parts = bs.map((b, i) => ({nom: b.def.nom, defaut: prevu[i], mortel: mortelPour(P, a, b)}));
  if (piet) parts.push({nom: nomCibleDegats(P, cible), defaut: 0, mortel: 0});
  const vals = yield* repartitDegats(P, bs[0].ctrl, a.def.nom, force, parts, {piet});
  return parts.map((p, i) => [i < bs.length ? bs[i] : null, vals[i]]).filter(x => x[1] > 0);
})(repartition);

repartitionBloqueur = (g => function* (P, b, a, force) {
  const l = attaquantsBloques(P, b);
  if (l.length < 2 || !campRepartit(P, l)) return yield* g(P, b, a, force);
  const prevu = partageSubi(P, b, l, force);
  const vals = yield* repartitDegats(P, l[0].ctrl, b.def.nom, force, l.map((x, i) => ({nom: x.def.nom, defaut: prevu[i]})));
  return l.map((x, i) => [b, x, vals[i]]).filter(c => c[2] > 0);
})(repartitionBloqueur);

/* Un effet qui fait bloquer un membre fait bloquer la bande (702.22i). */
degatsCombat = (g => function* (P, passe) {
  for (const l of P.combat.bandes || []) if (l.some(id => P.combat.bloque.has(id))) l.forEach(id => { if (P.combat.attaquants.has(id)) P.combat.bloque.add(id); });
  yield* g(P, passe);
})(degatsCombat);

/* —— Ce que les cartes en lisent ———————————————————————————————————————————————— */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Bands with other:([^:]+)/.exec(k);
  if (!m) return g(def, k, face, jetons);
  def.params.bandesAvec = [...(def.params.bandesAvec || []), m[1].trim()];
  return true;
})(motCleForge);
forgeSait('kw', 'Bands with other');

/* « Creatures banded with ~ » (Camel) ; « another Wall is blocking that creature » (Wall of Caltrops). */
proprieteDesignee = (g => function (P, o, p, c, src, ...r) {
  if (p === 'attackersBandedWith') return !!src && !!P && compagnonsDe(P, src.id).includes(o.id);
  if (p === 'sharesBlockingAssignmentWith')
    return !!src && !!P && !!P.combat && o.id !== src.id && [...P.combat.bloquesPar.values()].some(l => l.includes(o.id) && l.includes(src.id));
  return g(P, o, p, c, src, ...r);
})(proprieteDesignee);
forgeSait('filtre', 'attackersBandedWith', 'sharesBlockingAssignmentWith');

/* Shelkin Brownie : perdre « bands with other » n'ôte pas le regroupement. */
FORGE_API.Debuff.gen = (g => function* (P, t, env) {
  if (/Bands with other/.test(t.Keywords || '')) objetsForge(P, t, env, 'Targeted').filter(o => o.zone === 'champ' && !o.lki)
    .forEach(o => { o.mods.push({f: 0, e: 0, mots: 0, sansBandesAvec: true, fin: 'tour'}); P.ver++; });
  yield* g(P, t, env);
})(FORGE_API.Debuff.gen);
