/* =====================================================================
   js/forgeUniquesF.js — Lot F205 : bloquer, garder ses blessures, conjurer

   - « Can't block unless its controller pays {3} » (Oppressive Rays,
     Qal Sisma Behemoth) : la taxe se paie une fois les bloqueurs posés ;
     ceux qu'on ne peut pas payer ne bloquent pas ;
   - « can block creatures with shadow as though they didn't have
     shadow » (Aether Web, Heartwood Dryad) ;
   - « damage isn't removed during cleanup steps » (Ancient Adamantoise,
     Patient Zero) et la créature blessée (`isDamaged`) ;
   - les créatures à mue, mue majeure ou déguisement (`withMorph`) ;
   - « whenever you conjure one or more cards » (`ConjureAll`).
   ===================================================================== */

/* —— La taxe de blocage ——————————————————————————————————————————————— */

forgeStatique('CantBlockUnless', ['ValidCard', 'Cost'], () => {});
function taxeBlocage(P, o) {
  let n = 0;
  for (const x of statiquesMode(P, 'CantBlockUnless')) {
    const t = x.s.t, env = envStatique(x.src, x.s);
    if (!objetOuRien(P, o, t.ValidCard, x.src, env) || !conditionForge(P, t, env)) continue;
    n += forgeNombre(P, t.Cost, {...env, src: x.src});
  }
  return n;
}
function retireBloqueur(cb, b) {
  for (const [a, bs] of [...cb.bloquesPar]) {
    if (!bs.includes(b)) continue;
    retireBloc(cb, b, a);
    const reste = bs.filter(x => x !== b);
    if (reste.length) cb.bloquesPar.set(a, reste); else cb.bloquesPar.delete(a);
  }
}
/* Le défenseur a choisi ses bloqueurs : il paie leur taxe d'un bloc, les
   plus chers renonçant d'abord tant qu'il ne peut pas payer le total. */
retireBloqueursSeuls = (g => function (P, cb) {
  const parJoueur = new Map();
  for (const b of cb.bloqueurs.keys()) {
    const o = obj(P, b), n = o ? taxeBlocage(P, o) : 0;
    if (n > 0) (parJoueur.get(o.ctrl) || parJoueur.set(o.ctrl, []).get(o.ctrl)).push([b, n]);
  }
  const cout = n => ({...coutManaVide(), generique: n, total: n});
  for (const [j, taxes] of parJoueur) {
    taxes.sort((a, b) => a[1] - b[1]);
    let total = taxes.reduce((s, x) => s + x[1], 0);
    while (taxes.length && !planPaiement(P, j, cout(total), 0)) { const [b, n] = taxes.pop(); retireBloqueur(cb, b); total -= n; }
    if (taxes.length && !paieMana(P, j, cout(total), 0)) taxes.forEach(([b]) => retireBloqueur(cb, b));
  }
  return g(P, cb);
})(retireBloqueursSeuls);

/* —— L'ombre ignorée ——————————————————————————————————————————————————— */

forgeStatique('CanBlockIfShadow', ['ValidAttacker', 'ValidBlocker'], () => {});
/* Le bloqueur reçoit l'ombre le temps de juger, comme js/forgeMotsAccordes.js le fait des mots accordés. */
peutBloquer = (g => function (P, b, a) {
  const ombre = o => !!(o.def.params.ombre || o.mods.some(m => m.ombre));
  if (!ombre(a) || ombre(b) || !statiqueQui(P, 'CanBlockIfShadow', (t, src, env) => objetOuRien(P, a, t.ValidAttacker, src, env) && objetOuRien(P, b, t.ValidBlocker, src, env))) return g(P, b, a);
  const pb = b.def.params, avant = pb.ombre;
  pb.ombre = true;
  try { return g(P, b, a); } finally { pb.ombre = avant; }
})(peutBloquer);

/* —— Les blessures qui restent ————————————————————————————————————————— */

forgeStatique('NoCleanupDamage', ['ValidCard'], () => {});
nettoyage = (g => function* (P) {
  const gardes = P.champ.map(id => obj(P, id)).filter(o => o.bless > 0 && statiqueQui(P, 'NoCleanupDamage', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)))
    .map(o => [o, o.bless]);
  const r = yield* g(P);
  gardes.forEach(([o, n]) => { if (o.zone === 'champ' && !o.bless) { o.bless = n; P.ver++; } });
  return r;
})(nettoyage);

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'isDamaged') return o.zone === 'champ' && (o.bless || 0) > 0;
  /* La mue imprimée (`def.morph`, js/forgeMotsCles.js) : la mue majeure en est une, le déguisement non. */
  if (p === 'withMorph') return !!(o.def.morph && !o.def.morph.garde);
  if (p === 'withMegamorph') return !!(o.def.morph && o.def.morph.mega);
  if (p === 'withDisguise') return !!(o.def.morph && o.def.morph.garde);
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'isDamaged', 'withMorph', 'withMegamorph', 'withDisguise');

/* —— Conjurer ———————————————————————————————————————————————————————— */

conjure = (g => function (P, j, def) {
  const o = g(P, j, def);
  if (o) emet(P, {t: 'conjure', id: o.id, joueur: j});
  return o;
})(conjure);
forgeMode('ConjureAll', ['ValidPlayer', 'ValidCard'], (P, t, e, s, env) => e.t === 'conjure' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env) &&
  valideOuRien(P, passeOuPresent(P, e.id), t.ValidCard, s, env));
MODES_PAR_LOT.add('ConjureAll');
