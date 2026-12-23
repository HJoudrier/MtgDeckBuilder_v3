/* =====================================================================
   js/forge/cartes/forgeDerniersB.js — Lot F362 : ce qu'une seule carte demandait encore, II

   Quatre familles, chacune d'une poignée de cartes :
   - copier une carte qui n'est nulle part : on la nomme, au hasard ou non,
     et un jeton la copie (The Ash Lizard, Who's That Praetor?, The
     Disciple of Nissa, Svega) ;
   - ce que coûte et ce que permet une façon de lancer : le flashback plus
     ou moins cher (Catalyst Stone), les capacités du cimetière
     (Convergence of Dominion), le flash réservé au travail d'équipe
     (Quantum Reduction, Virtual Assistant, Agent Maria Hill) ;
   - la carte qui se permet elle-même d'être jouée, du dessus de la
     bibliothèque (Pearl Lake Warden) ou gratuitement (Qasali Ambusher) ;
   - des marqueurs de plusieurs sortes promis au prochain sort (Tenacious
     Pup), et la prévention selon ce qui inflige (Bronze Horse, Silhouette).
   ===================================================================== */

/* —— Une carte qui n'est nulle part ————————————————————————————————————— */

/* Les planeswalkers connus qui répondent au filtre : un premier tri sur le texte évite de compiler des centaines de scripts pour en garder cinq. */
function planeswalkersNommables(P, j, valid, env) {
  const types = [...new Set((String(valid).match(/Planeswalker\.([A-Z][a-z]+)/g) || []).map(x => x.split('.')[1]))];
  const re = types.length ? new RegExp('^Types:.*\\b(' + types.join('|') + ')\\b', 'm') : null;
  return nomsPlaneswalkers().filter(n => !re || re.test(scriptForgeDe(n) || '')).filter(n => {
    const d = defNommee(n);
    return !!d && forgeValideDef(d, valid, j, j, null, P, env.src, null, env);
  });
}
const NOMME_PLANESWALKER = /^Planeswalker\.[A-Z][a-z]+(\+cmcEQX)?(,Planeswalker\.[A-Z][a-z]+(\+cmcEQX)?)*$/;

/* « Create a token that's a copy of a card named Nissa at random that hasn't been chosen » : plusieurs noms peuvent être retenus avant qu'on s'en serve (`nomsListe`). */
FORGE_API.NameCard.gen = (g => function* (P, t, env) {
  if (!NOMME_PLANESWALKER.test(t.ValidCards || '') || t.ChooseFromList) return yield* g(P, t, env);
  const ch = choixDe(P, env.src), exclut = t.ExcludeChosen === 'True' && env.src;
  if (exclut && (!ch.nomsPris || ch.nomsPris.id !== env.src.id)) ch.nomsPris = {id: env.src.id, noms: []};
  const noms = planeswalkersNommables(P, env.ctrl, t.ValidCards, env).filter(n => !exclut || !ch.nomsPris.noms.includes(n));
  if (!noms.length) return;
  const nom = noms[t.AtRandom === 'True' ? entierHasard(P.rng, noms.length) : yield* choisitUn(P, env.ctrl, noms, msg('q.nommerCarte'), 0, env.ctx.source)];
  ch.nom = nom;
  if (exclut) { ch.nomsPris.noms.push(nom); (ch.nomsListe = ch.nomsListe || []).push(nom); }
  jn(P, 'jn.nommeHasard', {nom});
})(FORGE_API.NameCard.gen);
etendEffet('Cleanup', ['ClearNamedCard'], null, function* (P, t, env) { if (t.ClearNamedCard === 'True') delete choixDe(P, env.src).nomsListe; });

/* `Zone$ None` : le modèle n'entre dans aucune zone. C'est un jeton pour le compte des cartes, que personne ne voit ni ne possède en jeu. */
FORGE_API.MakeCard.gen = (g => function* (P, t, env) {
  if (t.Zone !== 'None') return yield* g(P, t, env);
  const ch = choixDe(P, env.src), noms = t.Name !== 'ChosenName' ? [t.Name] : ch.nomsListe || (ch.nom ? [ch.nom] : []);
  for (const nom of noms) {
    const def = defNommee(nom);
    if (!def) { jn(P, 'jn.sansScript', {carte: nom}); continue; }
    const o = creeObjet(P, nouvelleCarte(P, def, env.ctrl, false, true), env.ctrl, 'neant');
    if (t.RememberMade === 'True') retiensForge(env.ctx, o.id);
  }
})(FORGE_API.MakeCard.gen);
FORGE_API.MakeCard.prepare = (p => (t, op) => {
  if (t.Zone !== 'None') return p(t, op);
  op.op = 'forge'; op.hostile = false;
  return !!t.Name;
})(FORGE_API.MakeCard.prepare);

/* « You may cast a copy of that card without paying its mana cost » (Svega) : la copie se lance de la main, où elle ne reste pas si on y renonce. */
FORGE_API.Play.gen = (g => function* (P, t, env) {
  if (t.ValidZone !== 'None') return yield* g(P, t, env);
  for (const m of (env.ctx.memo || []).map(id => obj(P, id)).filter(o => o && o.zone === 'neant')) {
    const o = conjure(P, env.ctrl, m.def);
    const ok = yield* lanceDepuisEffet(P, env.ctrl, o, true);
    if (!ok && obj(P, o.id) && obj(P, o.id).zone === 'main') deplace(P, o.id, 'exil');
  }
})(FORGE_API.Play.gen);

/* —— Les façons de lancer —————————————————————————————————————————————— */

/* « Flashback costs you pay cost {2} less », « … your opponents pay cost {2} more » : les autres sorts n'y sont pour rien,
   et le mode à part empêche les réductions de sorts de s'en saisir. */
const coutFlashback = t => /^(ReduceCost|RaiseCost)$/.test(t.Mode) && t.ValidSpell === 'Spell.Flashback' && /^\d+$/.test(t.Amount || '') && !t.Cost && !t.ValidTarget;
forgeStatique('CoutFlashback', ['ValidCard', 'Activator', 'Amount'], () => {});
statiqueForge = (g => function (face, t, jetons) {
  return coutFlashback(t) ? {s: 'forge', t: {...t, Mode: 'CoutFlashback', signe: t.Mode === 'ReduceCost' ? -1 : 1}, face, jetons: jetons || {}} : g(face, t, jetons);
})(statiqueForge);
coutSort = (g => function (P, j, o, depuis, imprime, ...r) {
  const c = g(P, j, o, depuis, imprime, ...r);
  if (depuis !== 'cimetiere' || imprime || !c || !(o.def.flashback || flashbackAccorde(P, o))) return c;
  let n = 0;
  for (const {src, s} of statiquesMode(P, 'CoutFlashback')) {
    if ((s.t.Activator === 'You' && j !== src.ctrl) || (s.t.Activator === 'Opponent' && j === src.ctrl)) continue;
    n += s.t.signe * +s.t.Amount;
  }
  const generique = Math.max(0, c.generique + n);
  return n ? {...c, generique, total: c.total - c.generique + generique} : c;
})(coutSort);

/* « Activated abilities of cards in your graveyard cost {2} less » (Convergence of Dominion) : au cimetière, et nulle part ailleurs. */
const reduitAuCimetiere = t => t.Mode === 'ReduceCost' && t.Type === 'Ability' && t.AffectedZone === 'Graveyard' && !t.ValidSpell;
horsChampTenable = (g => function (t) { return reduitAuCimetiere(t) || g(t); })(horsChampTenable);
viseCapacite = (g => function (P, t, src, j, o, k) { return (!reduitAuCimetiere(t) || o.zone === 'cimetiere') && g(P, t, src, j, o, k); })(viseCapacite);

/* « You may cast this spell as though it had flash if you cast it using teamwork » ; Qasali Ambusher n'a le flash que gratuite. Le flash
   ne vaut alors que pour cette façon de lancer : les autres attendent la phase principale. */
flashLisible = (g => v => v === 'Spell.Teamwork' || g(v))(flashLisible);
const flashEquipe = o => !!o.def.travailEquipe && o.def.statiques.some(s => s.s === 'forge' && s.t.Mode === 'CastWithFlash' && s.t.ValidSA === 'Spell.Teamwork');
const flashSoiPermis = o => o.def.statiques.some(s => s.s === 'forge' && s.t.MayPlayWithFlash === 'True' && s.t.EffectZone);
let FLASH_RESERVE = null;
flashAccorde = (g => function (P, j, o, d) {
  if (FLASH_RESERVE) return g(P, j, o, d) && !(flashSoiPermis(o) && !statiquesPermis(P).some(x => x.s.t.MayPlayWithFlash === 'True' && viseForge(P, x.src, x.s, o)));
  return g(P, j, o, d) || flashEquipe(o);
})(flashAccorde);
variantesSort = (g => function (P, j, o, depuis) {
  const r = g(P, j, o, depuis), equipe = flashEquipe(o);
  if (depuis !== 'main' || o.lanceEffet || !(equipe || flashSoiPermis(o)) || estEphemere(o.def) || enPhasePrincipale(P, j)) return r;
  FLASH_RESERVE = true;
  try { return flashAccorde(P, j, o, o.def) ? r : r.filter(v => v.variante === (equipe ? 'teamwork' : 'permis')); } finally { FLASH_RESERVE = null; }
})(variantesSort);
flashPossible = (g => function (P, j) { return g(P, j) || P.joueurs[j].main.some(id => flashSoiPermis(obj(P, id))); })(flashPossible);

/* « Whenever you cast a spell using teamwork » (Virtual Assistant). */
SA_VARIANTES['Spell.Teamwork'] = 'teamwork';

/* « Whenever ~ becomes tapped for teamwork » (Agent Maria Hill) : l'engagement dit qu'il a payé le lancement d'un sort. */
paieEquipage = (g => function* (P, j, o, n) {
  if (!o.def.travailEquipe || o.zone === 'champ') return yield* g(P, j, o, n);
  P.travailEnCours = true;
  try { return yield* g(P, j, o, n); } finally { delete P.travailEnCours; }
})(paieEquipage);
emet = (g => function (P, e) { return g(P, P.travailEnCours && e.t === 'engage' ? {...e, travail: true} : e); })(emet);
FORGE_MODES.Taps = (g => (P, t, e, s, env) => g(P, t, e, s, env) && (t.Teamwork !== 'True' || !!e.travail))(FORGE_MODES.Taps);
forgeSait('param', 'Taps.Teamwork');

/* —— La carte qui se permet elle-même ————————————————————————————————————— */

/* « You may cast this card from the top of your library » : la permission suit la carte, non le champ. */
statiqueTenable = (g => function (t) {
  return g(t.MayPlay === 'True' && t.EffectZone === 'All' && t.Affected === 'Card.Self+TopLibrary' ? {...t, Affected: 'Card.Self'} : t);
})(statiqueTenable);

/* « If a creature is attacking you and you control a Forest and a Plains, you may cast ~ without paying its mana cost » : le script sous-entend la main. */
FORGE_REECRITURES.push([/^S:Mode\$ Continuous \| CharacteristicDefining\$ True \| (CheckSVar\$ [^\n]*MayPlayWithoutManaCost\$ True \|)/m,
  'S:Mode$$ Continuous | Affected$$ Card.Self | AffectedZone$$ Hand | EffectZone$$ All | $1']);

/* —— Des marqueurs de plusieurs sortes ————————————————————————————————————— */

/* « That creature enters with an additional +1/+1 counter, a trample counter, and a vigilance counter on it » : une sorte à la fois, le reste est à js/forge/regles/forgeEntreesB.js. */
const sortesPromises = (face, r) => {
  const w = r && r.Event === 'Moved' && r.ValidCard === 'Card.IsRemembered' && r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'PutCounter' && w.CounterTypes && !w.CounterType ? w.CounterTypes.split(',').map(x => x.trim()) : null;
};
formeRemplacement = (g => function (face, r) {
  const l = sortesPromises(face, r);
  if (!l) return g(face, r);
  const nom = r.ReplaceWith, une = {...face, svars: {...face.svars, [nom]: face.svars[nom].replace(/CounterTypes\$ [^|]+/, 'CounterType$$ ' + l[0] + ' ')}};
  return g(une, r) === 'entreAvec' ? 'entreAvecSortes' : null;
})(formeRemplacement);
entreAvecPrevu = (g => function (P, id) {
  const l = g(P, id);
  for (const {src, r} of remplacementsEnJeu(P)) {
    if (r.forme !== 'entreAvecSortes' || !(src.memo || []).includes(id)) continue;
    const n = forgeNombre(P, forgeSousCapacite(r.face, r.t.ReplaceWith).CounterNum || 1, envRemplacement(src, r));
    if (n > 0) sortesPromises(r.face, r.t).forEach(s => l.push({genre: genreMarqueur(s), n}));
  }
  return l;
})(entreAvecPrevu);

/* —— Prévenir selon ce qui inflige ————————————————————————————————————————— */

/* « Prevent all damage that would be dealt to ~ by spells that target it » (Bronze Horse) ; « … by spells or abilities » (Silhouette) : ce
   qui se résout vise-t-il celui qui serait blessé ? Le combat, qui n'est la résolution de rien, n'est jamais prévenu ainsi. */
const CAUSES_PREVENUES = {'Spell.IsTargeting Self': {sort: true}, 'SpellAbility.IsTargeting Remembered': {}};
relatifALaSource = (g => function (P, r, src, cible, env) {
  const c = CAUSES_PREVENUES[r.t.ValidCause];
  if (c) {
    const it = P.itemRes;
    if (cible.j != null || !it || !it.effets || (c.sort && it.capacite && !it.copie)) return false;
    if (![].concat(...it.effets.map(ef => [].concat(...ef.cibles))).includes(cible.id) || !conditionForge(P, {IsPresent: r.t.IsPresent}, env)) return false;
  }
  return g(P, r, src, cible, env);
})(relatifALaSource);
forgeValeurs('DamageDone.ValidCause', (avant => v => avant.includes(v) || !!CAUSES_PREVENUES[v])(FORGE_VALEURS['DamageDone.ValidCause']));
forgeSait('param', 'DamageDone.CauseIsSource');
forgeSait('filtre', 'IsTargeting Self');
