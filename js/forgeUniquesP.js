/* =====================================================================
   js/forgeUniquesP.js — D'autres tournures rares, suite de js/forgeUniquesO.js

   Lot F240 :
   - la taxe d'attaque qui n'est pas du mana (`CantAttackUnless` avec
     `Sac<1/Land>`, `Return<1/Enchantment>`) : Exalted Dragon, Leviathan,
     Floodtide Serpent, Flooded Woodlands, Reclamation. Chaque attaquant
     taxé la paie à la déclaration, ou reste à terre ;
   - « cards in graveyards can't be the targets of spells or abilities »
     (Ground Seal, Silent Gravestone) : `CantTarget` avec `AffectedZone`.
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
