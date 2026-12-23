/* =====================================================================
   js/forge/motsCles/forgeEntretienCumulatif.js — Cumulative upkeep : les coûts qui sont
   des effets, et le déclencheur « PayCumulativeUpkeep »

   Lot F128. Le moteur sait payer l'entretien cumulatif en mana, en vie, en
   sacrifices (js/jeu/jeuVariantes.js `OPS.cumul`). Reste :
   - le mana et la vie ensemble (Infernal Darkness : B et 1 vie) ;
   - le coût qui est un effet : piocher (Psychic Vortex), défausser
     (Vexing Sphinx), exiler le dessus de la bibliothèque (Thought Lash).
     L'effet se compile une fois et se joue autant de fois que de marqueurs
     d'âge, après un « payer ? » ; ce qu'on ne peut pas faire d'autant de
     fois (défausser plus de cartes qu'on n'en a) se refuse d'office ;
   - le déclencheur `PayCumulativeUpkeep`, avec `Paid$ True` ou `False`.
     Il part pendant que la carte est encore sur le champ : pour un
     entretien refusé, l'évènement précède le sacrifice.
   ===================================================================== */

const COUTS_CUMUL_EFFET = {
  Draw: 'DB$ Draw | Defined$ You | NumCards$ 1',
  Discard: 'DB$ Discard | Defined$ You | NumCards$ 1 | Mode$ TgtChoose',
  ExileFromTop: 'DB$ Dig | Defined$ You | DigNum$ 1 | ChangeNum$ All | DestinationZone$ Exile | NoReveal$ True'
};

forgeMode('PayCumulativeUpkeep', ['ValidCard', 'Paid'], (P, t, e, s, env) => e.t === 'cumulPaye' &&
  valideOuRien(P, obj(P, e.id), t.ValidCard, s, env) && (t.Paid == null || (t.Paid === 'True') === e.paye));

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Cumulative upkeep:(?:([^:]*?) )?(PayLife<(\d+)>|(Draw|Discard|ExileFromTop)<(\d+)\/(?:You|Card)>)(?::.*)?$/.exec(k);
  /* La vie seule reste au moteur d'avant. */
  if (!m || (!m[1] && !m[4])) return g(def, k, face, jetons);
  if (m[4]) {
    if (m[1] || +m[5] !== 1) return false;
    const f = {...face, svars: {...face.svars, CoutCumul: COUTS_CUMUL_EFFET[m[4]]}};
    const e = effetForge(f, forgeSousCapacite(f, 'CoutCumul'), jetons);
    if (!e || e.cibles.length || e.modes) return false;
    def.cumulEffet = {ops: e.ops, genre: m[4]};
    def.capacites.push(CAP_CUMUL);
    return true;
  }
  const c = m[1] ? manaSeul(m[1]) : null;
  if (!c) return false;
  def.cumulMixte = {mana: c.mana, vie: +m[3]};
  def.capacites.push(CAP_CUMUL);
  return true;
})(motCleForge);

/* L'état de l'entretien en cours est porté par la partie (`P.cumulEn`), pas par une substitution
   de fonction qui survivrait à une question restée sans réponse. */
sacrifie = (g => function (P, id) {
  const c = P.cumulEn;
  /* Collecté sur-le-champ : une fois la carte au cimetière, elle n'écoute plus. */
  if (c && c.id === id && c.paye) { c.paye = false; emet(P, {t: 'cumulPaye', id, ctrl: c.ctrl, paye: false}); collecteDeclencheurs(P); }
  return g(P, id);
})(sacrifie);

/* Payer ou sacrifier : l'évènement du résultat part avant le sacrifice. */
OPS.cumul = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx);
  if (!s || s.lki || s.zone !== 'champ') return;
  const mixte = s.def.cumulMixte, eff = s.def.cumulEffet;
  if (!mixte && !eff && !(s.def.cumul || s.def.cumulAutre || s.def.cumulFx)) return;
  const etat = P.cumulEn = {id: s.id, ctrl: ctx.ctrl, paye: true};
  P.cumulMana = null;
  try {
    if (mixte) yield* cumulMixte(P, ctx, s, mixte);
    else if (eff) yield* cumulEffetJoue(P, ctx, s, eff);
    else yield* g(P, op, ctx);
  } finally { if (P.cumulEn === etat) P.cumulEn = null; }
  if (etat.paye && obj(P, s.id)) emet(P, {t: 'cumulPaye', id: s.id, ctrl: ctx.ctrl, paye: true, mana: P.cumulMana || null});
})(OPS.cumul);

function* cumulMixte(P, ctx, s, m) {
  s.marq.age = (s.marq.age || 0) + 1; P.ver++;
  const k = s.marq.age;
  let c = coutManaVide();
  for (let i = 0; i < k; i++) c = sommeMana(c, m.mana);
  if (planPaiement(P, ctx.ctrl, c, 0, {cumul: true}) && P.joueurs[ctx.ctrl].vie > m.vie * k) {
    const r = yield question(P, ctx.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.entretien', {carte: s.def.nom, k}), source: s.id, extra: {saufForge: {contre: false}}});
    if (r === 1 && paieMana(P, ctx.ctrl, c, 0, {cumul: true})) { yield* paieAutre(P, ctx.ctrl, s, {vie: m.vie * k}); return; }
  }
  sacrifie(P, s.id);
}

function* cumulEffetJoue(P, ctx, s, e) {
  s.marq.age = (s.marq.age || 0) + 1; P.ver++;
  const k = s.marq.age, J = P.joueurs[ctx.ctrl];
  const faisable = e.genre === 'Discard' ? J.main.length >= k : e.genre === 'ExileFromTop' ? J.bibliotheque.length >= k : true;
  if (faisable) {
    const r = yield question(P, ctx.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.entretien', {carte: s.def.nom, k}), source: s.id, extra: {saufForge: {contre: false}}});
    if (r === 1) { for (let i = 0; i < k; i++) yield* executeOps(P, e.ops, ctx); return; }
  }
  sacrifie(P, s.id);
}
