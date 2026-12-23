/* =====================================================================
   js/forge/cartes/forgeDerniersN.js — Les grimoires, et les cartes tirées de toutes celles qui existent

   Lot F369. Ce que `MakeCard` disait encore et que rien ne lisait
   (js/forge/motsCles/forgeConjure.js) :
   - `Filter$ Card.cmcEQX` : le grimoire, réduit aux cartes qui répondent
     (Tajic, Brazen Boarding) ;
   - `SpellbookAmount$ N` : N cartes différentes du grimoire (Swine
     Rebellion, Stormkeld Curator) ;
   - `WithCounter$`, `AttachedTo$` : la carte arrive marquée ou attachée
     (Volatile Orbit, Perforator Crocodile).
   Puis « a random creature card with mana value X » (Pool of Vigorous
   Growth, Variable Solutions) : au hasard parmi les scripts de l'appareil.
   ===================================================================== */

/* Les définitions du grimoire que retient la conjuration : filtrées, puis tirées. */
function* tireGrimoire(P, t, env, j) {
  let defs = listeNoms(t.Spellbook || t.Choices || t.Name).map(defNommee).filter(Boolean);
  /* La valeur se compte ici, avec les variables de la résolution (l'excédent de Brazen Boarding), que le filtre d'une carte ne verrait pas. */
  const filtre = t.Filter && t.Filter.replace(/cmcEQ(.+)$/, (_, x) => 'cmcEQ' + forgeNombre(P, x, env));
  if (filtre) defs = defs.filter(d => forgeValideDef(d, filtre, env.ctrl, j, null, P, env.src, null, env));
  const n = Math.min(defs.length, t.SpellbookAmount ? Math.max(0, forgeNombre(P, t.SpellbookAmount, env)) : 1);
  if (t.AtRandom === 'True' || t.Filter || n >= defs.length) return melangeHasard(P.rng, defs.slice()).slice(0, n);
  const pris = [];
  while (pris.length < n) {
    const reste = defs.filter(d => !pris.includes(d));
    pris.push(reste[yield* choisitUn(P, j, reste.map(d => d.nom), msg('q.nommerCarte'), 0, env.ctx.source)]);
  }
  return pris;
}

const GRIMOIRE_FIN = t => !!(t.Filter || t.SpellbookAmount || t.WithCounter || t.AttachedTo);
FORGE_API.MakeCard.gen = (g => function* (P, t, env) {
  if (!GRIMOIRE_FIN(t)) return yield* g(P, t, env);
  for (const j of joueursForge(P, t, env)) for (const def of yield* tireGrimoire(P, t, env, j)) {
    let hote = null;
    if (t.AttachedTo) {
      const cands = P.champ.filter(id => forgeValideObjet(P, obj(P, id), t.AttachedTo, env.src, env.ctrl, env));
      hote = (yield* choisitCartes(P, j, cands, 1, msg('qv.attacher'), 'cartes', 1))[0];
      if (hote == null) continue;
    }
    const o = conjure(P, j, def);
    jn(P, 'jn.conjure', {jo: P.joueurs[j].nom, carte: def.nom});
    let id;
    if (hote != null) { id = yield* metEnJeu(P, o.id, j, {attache: hote}); if (id != null && t.RememberMade === 'True') retiensForge(env.ctx, id); }
    else id = yield* placeConjuree(P, j, o, t, env);
    if (id != null && t.WithCounter) poseMarqueurs(P, obj(P, id), genreMarqueur(t.WithCounter), forgeNombre(P, t.WithCounterNum || 1, env), env.src);
  }
})(FORGE_API.MakeCard.gen);
FORGE_API.MakeCard.prepare = (p => (t, op) => {
  const {Filter, SpellbookAmount, ...reste} = t;
  if (t.AttachedTo && t.Zone && t.Zone !== 'Battlefield') return false;
  return p(reste, op) !== false && (op.op = 'forge', op.hostile = false, true);
})(FORGE_API.MakeCard.prepare);
forgeSait('param', 'MakeCard.Filter', 'MakeCard.SpellbookAmount', 'MakeCard.SpellbookName', 'MakeCard.WithCounter', 'MakeCard.WithCounterNum', 'MakeCard.AttachedTo',
  'MakeCard.AdditionalActivationZone');
/* « Creature.OppCtrl » n'est pas une désignation mais un filtre : c'est `AttachedTo$` qui l'emploie ainsi. */
forgeSait('defini', 'Creature.OppCtrl');
forgeSait('filtre', 'Death of a Thousand Stings', 'Lethal Sting', 'Stinging Shot');

/* —— Une créature au hasard ——————————————————————————————————————————————— */

/* Les noms des créatures d'une valeur de mana, parmi les scripts de l'appareil : l'index se relève une fois, une seconde carte ne relit rien. */
let NOMS_CREATURES = null;
function nomsCreatures(mv) {
  if (!NOMS_CREATURES || NOMS_CREATURES.taille !== FORGE.textes.size) {
    const m = new Map();
    FORGE.textes.forEach((txt, ch) => {
      if (ch.startsWith('jetons/')) return;
      const tete = txt.split(/^ALTERNATE/m)[0];
      if (!/^Types:.*\bCreature\b/m.test(tete)) return;
      const c = (/^ManaCost:(.*)$/m.exec(tete) || [])[1] || '';
      if (!c || c.trim() === 'no cost') return;
      const v = c.trim().split(/\s+/).reduce((s, x) => s + (/^\d+$/.test(x) ? +x : /^[XYZ]$/.test(x) ? 0 : /^2\/?[WUBRG]$/.test(x) ? 2 : 1), 0);
      if (!m.has(v)) m.set(v, []);
      m.get(v).push((/^Name:(.*)$/m.exec(tete) || [])[1]);
    });
    m.forEach(l => l.sort());
    NOMS_CREATURES = {taille: FORGE.textes.size, m};
  }
  return NOMS_CREATURES.m.get(mv) || [];
}

/* Une créature au hasard qu'on sait définir : un script que le compilateur refuserait tout entier est écarté, et l'on tire de nouveau. */
function creatureAuHasard(P, mv) {
  const l = nomsCreatures(mv);
  for (let k = 0; l.length && k < 8; k++) { const d = defNommee(l[entierHasard(P.rng, l.length)]); if (d) return d; }
  return null;
}
const CREATURE_DE_VM = /^Creature\.cmcEQ(\w+)$/;

FORGE_API.NameCard.gen = (g => function* (P, t, env) {
  const m = t.AtRandom === 'True' && CREATURE_DE_VM.exec(t.ValidCards || '');
  if (!m) return yield* g(P, t, env);
  const d = creatureAuHasard(P, forgeNombre(P, m[1], env));
  if (!d) { delete choixDe(P, env.src).nom; return; }
  choixDe(P, env.src).nom = d.nom;
  jn(P, 'jn.nommeHasard', {nom: d.nom});
})(FORGE_API.NameCard.gen);

/* « Create a token that's a copy of a random creature card with mana value X » : le modèle n'entre dans aucune zone. */
FORGE_API.CopyPermanent.gen = (g => function* (P, t, env) {
  const m = CREATURE_DE_VM.exec(t.ValidSupportedCopy || '');
  if (!m) return yield* g(P, t, env);
  const {ValidSupportedCopy, RandomCopied, RandomNum, ...reste} = t, avant = env.ctx.memo;
  for (let k = 0; k < forgeNombre(P, RandomNum || 1, env); k++) {
    const d = creatureAuHasard(P, forgeNombre(P, m[1], env));
    if (!d) return;
    const o = creeObjet(P, nouvelleCarte(P, d, env.ctrl, false, true), env.ctrl, 'neant');
    try { env.ctx.memo = [o.id]; yield* g(P, {...reste, Defined: 'Remembered'}, env); } finally { env.ctx.memo = avant; }
  }
})(FORGE_API.CopyPermanent.gen);
FORGE_API.CopyPermanent.prepare = (p => (t, op) => t.ValidSupportedCopy ? t.RandomCopied === 'True' && CREATURE_DE_VM.test(t.ValidSupportedCopy) : !p || p(t, op))(FORGE_API.CopyPermanent.prepare);
forgeSait('param', 'CopyPermanent.ValidSupportedCopy', 'CopyPermanent.RandomCopied', 'CopyPermanent.RandomNum');

/* « Cast a copy of one of the following cards chosen at random » (Tibalt the Chaotic). */
FORGE_API.Play.gen = (g => function* (P, t, env) {
  const m = /^Names:(.+)$/.exec(t.AnySupportedCard || '');
  if (!m) return yield* g(P, t, env);
  const noms = listeNoms(m[1]), def = noms.length ? defNommee(noms[entierHasard(P.rng, noms.length)]) : null, j = env.ctrl;
  if (!def) return;
  const cid = nouvelleCarte(P, def, j, false, true);
  P.cartes[cid].copieSort = true;
  const c = creeObjet(P, cid, j, 'main');
  P.joueurs[j].main.push(c.id);
  if (!(yield* lanceDepuisEffet(P, j, c, true))) { retireDe(P.joueurs[j].main, c.id); P.objets.delete(c.id); P.ver++; }
})(FORGE_API.Play.gen);
FORGE_API.Play.prepare = (p => (t, op) => t.AnySupportedCard ? /^Names:/.test(t.AnySupportedCard) && t.RandomCopied === 'True' && t.WithoutManaCost === 'True' : p(t, op))(FORGE_API.Play.prepare);
forgeSait('param', 'Play.AnySupportedCard', 'Play.RandomCopied', 'Play.CopyCard');
