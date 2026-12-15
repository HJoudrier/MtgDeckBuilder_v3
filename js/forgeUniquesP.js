/* =====================================================================
   js/forgeUniquesP.js — D'autres tournures rares, suite de js/forgeUniquesO.js

   Lot F240 :
   - la taxe d'attaque qui n'est pas du mana (`CantAttackUnless` avec
     `Sac<1/Land>`, `Return<1/Enchantment>`) : Exalted Dragon, Leviathan,
     Floodtide Serpent, Flooded Woodlands, Reclamation. Chaque attaquant
     taxé la paie à la déclaration, ou reste à terre ;
   - « cards in graveyards can't be the targets of spells or abilities »
     (Ground Seal, Silent Gravestone) : `CantTarget` avec `AffectedZone`.

   Lot F241 :
   - « can't attack alone » et « doesn't untap » accordés par une statique
     (Sightless Brawler, Pipsqueak, Stunning Strike), dans js/forgeStatiques.js ;
   - la créature non-jeton qui entre sans avoir été lancée part en exil
     (Containment Priest, Mistcaller).
   ===================================================================== */

/* —— La taxe d'attaque en permanents ————————————————————————————————— */

const TAXE_ATTAQUE_PERMANENTS = /^(Sac|Return)<\d+\/[^>]+>$/;
/* Le coût lisible d'une taxe en permanents, ou rien. */
function taxeEnPermanents(t) {
  if (!TAXE_ATTAQUE_PERMANENTS.test(String(t.Cost || '').trim())) return null;
  const c = coutForge(t.Cost);
  return c && c.cout && !(c.cout.mana && c.cout.mana.total) ? c.cout : null;
}

statiqueTenable = (g => function (t) {
  if (t.Mode === 'CantAttackUnless' && taxeEnPermanents(t)) return g({...t, Cost: '1'});
  return g(t);
})(statiqueTenable);

/* Les coûts en permanents qui frappent cet attaquant. */
function taxesPermanentsDe(P, o, def) {
  const l = [];
  for (const x of statiquesMode(P, 'CantAttackUnless')) {
    const t = x.s.t, c = taxeEnPermanents(t), env = envStatique(x.src, x.s);
    if (c && objetOuRien(P, o, t.ValidCard, x.src, env) && defenseurVise(P, def, t.Target, x.src, env) && conditionForge(P, t, env)) l.push(c);
  }
  return l;
}

paieTaxesAttaque = (g => function* (P, j, choisis) {
  yield* g(P, j, choisis);
  for (const [id, def] of [...choisis]) {
    const o = obj(P, id);
    for (const c of o ? taxesPermanentsDe(P, o, def) : []) {
      if (!choisis.has(id)) break;
      if (!coutAutrePossible(P, j, o, c)) { choisis.delete(id); break; }
      const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.coutAttaque', {carte: nomObj(P, id)}), source: id, extra: {taxeAttaque: 1}});
      if (r !== 1) { choisis.delete(id); break; }
      yield* paieAutre(P, j, o, c);
    }
  }
  /* Un attaquant sacrifié pour payer la taxe d'un autre n'attaque plus. */
  for (const id of [...choisis.keys()]) if (!obj(P, id) || obj(P, id).zone !== 'champ') choisis.delete(id);
})(paieTaxesAttaque);

/* —— Ce qui ne peut être ciblé hors du champ ————————————————————————— */

/* Une statique de zone ne parle que des cartes de cette zone : sur le champ, elle n'interdit rien. */
statiqueTenable = (g => function (t) {
  if (t.Mode === 'CantTarget' && t.AffectedZone) return zonesCibleInterdite(t).every(z => z) && g({...t, AffectedZone: undefined});
  return g(t);
})(statiqueTenable);
forgeSait('param', 'CantTarget.AffectedZone');
/* Les zones où une statique `CantTarget` protège : le champ si elle n'en dit rien (Tomik en nomme deux). */
function zonesCibleInterdite(t) { return t.AffectedZone ? String(t.AffectedZone).split(',').map(z => ZONES_FORGE[z.trim()]) : ['champ']; }

/* —— Entrer sans avoir été lancée ——————————————————————————————————— */

/* « If a nontoken creature would enter and it wasn't cast, exile it instead » (Containment Priest, Mistcaller). Le jeton
   naît sans passer par l'entrée commune (`metEnJeu()`) : seul un filtre qui les écarte (`!token`) se lit. */
formeRemplacement = (g => function (face, r) {
  const f = g(face, r);
  if (f || r.Event !== 'Moved' || r.Destination !== 'Battlefield' || r.Origin || !/!token/.test(r.ValidCard || '') || /\bSelf\b/.test(r.ValidCard)) return f;
  if (r.ActiveZones && r.ActiveZones !== 'Battlefield') return f;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'ChangeZone' && w.Defined === 'ReplacedCard' && w.Destination === 'Exile' && (!w.Origin || w.Origin === 'All') && !w.SubAbility ? 'entreeExilee' : f;
})(formeRemplacement);

metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id);
  const x = o && remplacementsEnJeu(P).find(({src, r}) => r.forme === 'entreeExilee' && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true));
  if (!x) return yield* g(P, id, ctrl, opts);
  deplace(P, id, 'exil');
  jn(P, 'jn.exile', {carte: o.def.nom});
  return null;
})(metEnJeu);
