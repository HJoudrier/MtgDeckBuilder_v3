/* =====================================================================
   js/forgeUniquesN.js — Des tournures qui ne reviennent que sur deux ou trois cartes

   Lot F233 :
   - `ChooseCard | EachBasicType$ True` (Global Ruin, Planar Overlay,
     Sundering Titan) : un terrain de chaque type de base, au choix de
     chacun. Un terrain qui porte deux types peut répondre aux deux ;
   - `ChangeZone | SameNameAsEach$` (Clarion Ultimatum, Doubling Chant,
     Dichotomancy) : pour chaque permanent dit, une carte du même nom
     cherchée dans la bibliothèque ;
   - `Play | ManaConversion$ AnyType->AnyType` (Tinybones, Quistis Trepe) :
     le sort lancé ainsi se paie avec du mana de n'importe quel type ;
   - `CopySpellAbility | TargetValidTargeting$` : le sort visé doit viser ce
     qu'on dit, comme pour Counter (js/forgeEffetsI.js) ;
   - `LookAt` : regarder une créature face cachée. Le journal est commun à la
     table : ce que l'on y lit, l'adversaire le lit aussi ;
   - `ChangeZoneAll | Imprint$ True` (Glimpse of Tomorrow, Warp World,
     Moonring Mirror) : ce qui a bougé s'imprime sur la source.
   ===================================================================== */

/* —— Un terrain de chaque type de base ——————————————————————————————— */

/* Les clés sont écrites en entier : le vérificateur des langues ne lit que des clés littérales. */
const QUESTION_TYPE_DE_BASE = {Plains: msg('q.choisirPlaine'), Island: msg('q.choisirIle'), Swamp: msg('q.choisirMarais'),
  Mountain: msg('q.choisirMontagne'), Forest: msg('q.choisirForet')};

FORGE_API.ChooseCard.gen = (g => function* (P, t, env) {
  if (t.EachBasicType !== 'True') return yield* g(P, t, env);
  const tous = [], choix = String(t.Choices || 'Land');
  for (const j of joueursForge(P, t, env)) {
    /* `ControlledByPlayer$ Chooser` : chacun parmi les siens ; sinon parmi tous les terrains. */
    const siens = !!t.ControlledByPlayer;
    for (const type of Object.keys(QUESTION_TYPE_DE_BASE)) {
      const ids = objetsZone(P, 'champ').filter(o => (!siens || o.ctrl === j) && forgeValideObjet(P, o, choix, env.src, env.ctrl, env)
        && (car(P, o).sousTypes || []).includes(type.toLowerCase())).map(o => o.id);
      const pris = yield* choisitCartes(P, j, ids, 1, QUESTION_TYPE_DE_BASE[type], 'cartes', 1);
      pris.forEach(id => { if (!tous.includes(id)) tous.push(id); });
    }
  }
  if (env.src) choixDe(P, env.src).cartes = tous;
  if (t.RememberChosen === 'True') tous.forEach(id => retiensForge(env.ctx, id));
})(FORGE_API.ChooseCard.gen);
forgeSait('param', 'ChooseCard.EachBasicType');

/* —— Une carte du même nom que chacun ————————————————————————————————— */

/* Les permanents dont on cherche le nom : les cartes choisies plus tôt, ou `Valid <filtre>`. */
function modelesDuNom(P, t, env) {
  const m = /^Valid (.+)$/.exec(t.SameNameAsEach);
  if (m) return objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, m[1], env.src, env.ctrl, env));
  return forgeDefinis(P, t.SameNameAsEach, env).filter(o => o && o.j == null && o.zone === 'champ');
}

FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  if (!t.SameNameAsEach) return yield* g(P, t, env);
  const dest = zoneForge(t.Destination);
  /* Dichotomancy cherche dans la bibliothèque de l'adversaire visé ; les autres, dans la sienne. */
  const vise = ciblesForge(P, env, false).find(x => x && x.j != null);
  const j = vise ? vise.j : env.ctrl;
  if (!dest || j == null) return;
  /* Les noms sont relevés d'abord : ce qui arrive ensuite ne compte pas parmi les modèles. */
  const noms = modelesDuNom(P, t, env).map(o => o.def.nom);
  const B = P.joueurs[j].bibliotheque, pris = [];
  for (const nom of noms) {
    const ids = B.filter(id => !pris.includes(id) && obj(P, id).def.nom === nom
      && forgeValideObjet(P, obj(P, id), t.ChangeType || 'Card', env.src, env.ctrl, env));
    pris.push(...yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.chercher'), 'cartes', 0));
  }
  const opts = {engage: t.Tapped === 'True', ctrl: t.GainControl === 'True' ? env.ctrl : null};
  for (const id of pris) {
    const n = obj(P, id) ? yield* deplaceForge(P, obj(P, id), dest, env, opts) : null;
    if (n != null && t.RememberChanged === 'True') retiensForge(env.ctx, n);
  }
  melangeHasard(P.rng, P.joueurs[j].bibliotheque);
})(FORGE_API.ChangeZone.gen);
forgeSait('param', 'ChangeZone.SameNameAsEach');

/* —— Payer avec du mana de n'importe quel type ———————————————————————— */

/* Le temps du lancement, la carte que l'effet lance — par sa carte, l'objet change en montant sur la pile : son paiement prend toute source pour toute couleur, et pour l'incolore. */
sourcesMana = (g => function (P, j, pour) {
  const r = g(P, j, pour);
  if (!(pour && pour.sort && P.lanceToutMana != null && pour.sort.cid === P.lanceToutMana)) return r;
  return r.map(s => {
    const c = sourceConvertie(s), longueurs = [...new Set(s.options.map(o => o.length))];
    longueurs.forEach(n => { if (!c.options.includes('C'.repeat(n))) c.options.push('C'.repeat(n)); });
    return c;
  });
})(sourcesMana);

FORGE_API.Play.gen = (g => function* (P, t, env) {
  if (t.ManaConversion !== 'AnyType->AnyType') return yield* g(P, t, env);
  /* L'effet choisit puis lance : on ne sait quel objet il lance qu'au lancement, d'où le relais par lanceDepuisEffet. */
  const avant = P.convertitLancements;
  P.convertitLancements = true;
  try { return yield* g(P, t, env); } finally { P.convertitLancements = avant; }
})(FORGE_API.Play.gen);
lanceDepuisEffet = (g => function* (P, j, o, gratuit, ...reste) {
  if (!P.convertitLancements || !o) return yield* g(P, j, o, gratuit, ...reste);
  const avant = P.lanceToutMana;
  P.lanceToutMana = o.cid;
  try { return yield* g(P, j, o, gratuit, ...reste); } finally { P.lanceToutMana = avant; }
})(lanceDepuisEffet);
forgeSait('param', 'Play.ManaConversion');
forgeValeurs('Play.ManaConversion', ['AnyType->AnyType']);

/* —— Le sort visé doit viser ce qu'on dit —————————————————————————————— */

forgeSait('param', 'CopySpellAbility.TargetValidTargeting');

/* —— Regarder une créature face cachée ———————————————————————————————— */

forgeEffet('LookAt', [], function* (P, t, env) {
  const objets = t.Defined ? forgeDefinis(P, t.Defined, env) : objetsForge(P, t, env, 'Targeted');
  for (const o of objets.filter(x => x && x.j == null && x.faceCachee && x.vraieDef))
    jn(P, 'jn.regardeFaceCachee', {jo: P.joueurs[env.ctrl].nom, carte: o.vraieDef.nom});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* —— Imprimer ce qui a bougé ————————————————————————————————————————— */

FORGE_API.ChangeZoneAll.gen = (g => function* (P, t, env) {
  if (t.Imprint !== 'True') return yield* g(P, t, env);
  /* Ce qui bouge se lit dans la mémoire de la résolution, qu'on rend ensuite telle qu'elle était si la carte ne demandait pas à retenir. */
  const memo = env.ctx.memo, k = memo.length;
  yield* g(P, {...t, RememberChanged: 'True'}, env);
  const bouges = memo.slice(k);
  if (t.RememberChanged !== 'True') memo.splice(k);
  const e = empreinteDe(P, env.ctx, env.src);
  bouges.forEach(id => retiensEmpreinte(e, id));
})(FORGE_API.ChangeZoneAll.gen);
forgeSait('param', 'ChangeZoneAll.Imprint');
