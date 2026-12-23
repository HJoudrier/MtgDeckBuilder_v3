/* =====================================================================
   js/forge/motsCles/forgeConjure.js — Conjurer une carte qu'on désigne, ou une parmi plusieurs

   Lot F122. `MakeCard` ne lisait que `Name$` ; les cartes d'Alchemy en
   disent bien plus :
   - `DefinedName$ Targeted | TriggeredCard | Remembered…` : un double
     d'une carte du jeu, conjuré chez le joueur (Kithkin Brinefarer) ; un
     nom qui n'en est pas un (`DefinedName$ Black Lotus`) se lit comme `Name$` ;
   - `Names$ A,B,C` : toutes ces cartes ; `Spellbook$` et `Choices$` : une
     seule, choisie par le joueur ou au hasard (`AtRandom$ True`) ;
   - `Amount$ N` : autant d'exemplaires ;
   - `Zone$ Library|Graveyard|Exile|Hand|Battlefield`, avec
     `LibraryPosition$` (0 : dessus, -1 : dessous, N : sous N cartes).
   `Booster$`, `Filter$` et `SpellbookAmount$` ne sont pas lus : la carte
   reste partielle.
   ===================================================================== */

const DEFINIS_DE_CARTE = /^(Targeted|TargetedSource|ThisTargetedCard|Remembered|Imprinted|ChosenCard|TriggeredCards?|TriggeredCardLKICopy|TriggeredSource|TriggeredEnlisted|DelayTriggerRemembered|Self|Enchanted|Equipped)$/;

/* Les cartes de la liste, séparées par des virgules ; une virgule du nom s'écrit « ; ». */
const listeNoms = txt => String(txt || '').split(',').map(x => x.trim().replace(/;/g, ',')).filter(Boolean);

/* Où va la carte conjurée : la main d'abord (`conjure()`), puis la zone dite. */
function* placeConjuree(P, j, o, t, env) {
  const zone = t.Zone || 'Hand';
  let id = o.id;
  if (zone === 'Exile') id = deplace(P, id, 'exil');
  else if (zone === 'Graveyard') id = deplace(P, id, 'cimetiere');
  else if (zone === 'Library') {
    const pos = t.LibraryPosition == null ? 0 : forgeNombre(P, t.LibraryPosition, env);
    id = deplace(P, id, pos < 0 ? 'dessous' : 'dessus');
    const lib = P.joueurs[j].bibliotheque;
    if (id != null && pos > 0) { lib.pop(); lib.splice(Math.max(0, lib.length - pos), 0, id); P.ver++; }
  } else if (zone === 'Battlefield') id = yield* metEnJeu(P, id, j, {engage: t.Tapped === 'True'});
  if (id != null) {
    if (t.RememberMade === 'True') retiensForge(env.ctx, id);
    if (t.ImprintMade === 'True') (choixDe(P, env.src).imprimees = choixDe(P, env.src).imprimees || []).push(id);
  }
  return id;
}

FORGE_API.MakeCard.gen = (g => function* (P, t, env) {
  const nouveau = t.DefinedName || t.Names || t.Spellbook || t.Choices || t.Amount || t.Tapped === 'True' || /^(Library|Graveyard)$/.test(t.Zone || '');
  if (!nouveau) return yield* g(P, t, env);
  const joueurs = t.Defined ? [...new Set(forgeDefinis(P, t.Defined, env).map(x => joueurDe(x)))].filter(j => j != null && P.joueurs[j]) : [env.ctrl];
  for (const j of joueurs) {
    let defs = [];
    if (t.DefinedName && DEFINIS_DE_CARTE.test(t.DefinedName)) {
      const sources = t.ValidTgts && env.op && env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.DefinedName, env);
      defs = sources.filter(x => x && x.j == null && x.def).map(x => x.def);
    } else if (t.DefinedName) { const d = defNommee(t.DefinedName.trim()); if (d) defs = [d]; }
    else if (t.Names) defs = listeNoms(t.Names).map(defNommee).filter(Boolean);
    else {
      const noms = listeNoms(t.Spellbook || t.Choices || t.Name);
      let nom = null;
      if (noms.length === 1) nom = noms[0];
      else if (noms.length && (t.AtRandom === 'True' || !t.Choices)) nom = noms[entierHasard(P.rng, noms.length)];
      else if (noms.length) nom = noms[yield* choisitUn(P, j, noms, msg('q.nommerCarte'), 0, env.ctx.source)];
      const d = nom ? defNommee(nom) : null;
      if (d) defs = [d];
    }
    const n = t.Amount ? Math.max(0, forgeNombre(P, t.Amount, env)) : 1;
    if (!defs.length) { jn(P, 'jn.sansScript', {carte: t.DefinedName || t.Names || t.Spellbook || t.Choices || '?'}); continue; }
    for (let i = 0; i < n; i++) for (const def of defs) {
      const o = conjure(P, j, def);
      jn(P, 'jn.conjure', {jo: P.joueurs[j].nom, carte: def.nom});
      yield* placeConjuree(P, j, o, t, env);
    }
  }
})(FORGE_API.MakeCard.gen);

FORGE_API.MakeCard.prepare = (p => (t, op) => {
  if (t.Booster || t.Filter || t.SpellbookAmount) return false;
  if (!(t.DefinedName || t.Names || t.Spellbook || t.Choices || t.Amount || /^(Library|Graveyard)$/.test(t.Zone || ''))) return p ? p(t, op) : true;
  if (!/^(Hand|Battlefield|Exile|Library|Graveyard)$/.test(t.Zone || 'Hand')) return false;
  op.op = 'forge'; op.hostile = false;
  return true;
})(FORGE_API.MakeCard.prepare);
forgeSait('param', 'MakeCard.DefinedName', 'MakeCard.Tapped', 'MakeCard.Names', 'MakeCard.Spellbook', 'MakeCard.Choices', 'MakeCard.AtRandom', 'MakeCard.Amount', 'MakeCard.LibraryPosition',
  'MakeCard.ImprintMade', 'MakeCard.Reveal');
