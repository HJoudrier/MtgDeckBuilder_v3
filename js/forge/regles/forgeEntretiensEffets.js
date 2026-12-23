/* =====================================================================
   js/forge/regles/forgeEntretiensEffets.js — L'écho et l'entretien cumulatif qui ne se paient pas en mana

   Lot F235 :
   - `Echo:Discard<1/Card>`, `Echo:Sac<2/Land>` : l'écho se paie comme un
     coût d'activation, avec ce que `paieAutre()` sait prendre ; un coût
     qu'on ne peut payer fait sacrifier, comme le mana qui manque ;
   - `Cumulative upkeep` dont le coût est un effet, joué une fois par
     marqueur d'âge comme ceux de js/forge/motsCles/forgeEntretienCumulatif.js : un
     marqueur -1/-1 sur soi (Aboroth), pile ou face (Karplusan Minotaur),
     un marqueur +1/+1 sur une créature adverse (Sheltering Ancient),
     prendre le contrôle d'un terrain qu'on ne contrôle pas (Herald of
     Leshrac). Ce qui ne peut se faire autant de fois — pas de créature
     adverse, trop peu de terrains à prendre — fait sacrifier d'office.
   ===================================================================== */

/* —— L'écho ———————————————————————————————————————————————————————— */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Echo:([^:]+)(?::.*)?$/.exec(k);
  const c = m && !manaSeul(m[1]) ? coutForge(m[1]) : null, autre = c && autresCout(c.cout);
  if (!autre || Object.keys(autre).some(x => !/^(defausse|sac)$/.test(x))) return g(def, k, face, jetons);
  def.echo = c.cout;
  def.capacites.push(CAP_ECHO);
  return true;
})(motCleForge);

OPS.echo = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), autre = s && s.def.echo && !s.def.echo.sym ? autresCout(s.def.echo) : null;
  if (!autre) return yield* g(P, op, ctx);
  if (s.lki || s.zone !== 'champ' || !s.echoDu) return;
  s.echoDu = false;
  const mana = s.def.echo.mana || coutManaVide();
  if (planPaiement(P, ctx.ctrl, mana, 0) && coutAutrePossible(P, ctx.ctrl, s, autre)) {
    const r = yield question(P, ctx.ctrl, 'oui', ['non', 'oui'], {texte: msg('q.echo', {carte: s.def.nom}), source: s.id,
      extra: {saufForge: {contre: false}}});
    if (r === 1 && paieMana(P, ctx.ctrl, mana, 0)) { yield* paieAutre(P, ctx.ctrl, s, autre); return; }
  }
  sacrifie(P, s.id);
})(OPS.echo);

/* —— L'entretien cumulatif qui est un effet ————————————————————————— */

/* Chaque forme : l'effet d'un paiement, écrit en Forge, et ce qu'il faut sur la table pour en faire `k`. */
const CUMUL_EFFETS_B = [
  {re: /^AddCounter<1\/M1M1>$/, genre: 'MarqueurSoi', svars: {CoutCumul: 'DB$ PutCounter | Defined$ Self | CounterType$ M1M1 | CounterNum$ 1'}},
  {re: /^FlipCoin<1>$/, genre: 'PileOuFace', svars: {CoutCumul: 'DB$ FlipCoin'}},
  {re: /^AddCounter<1\/P1P1\/Creature\.OppCtrl\/[^>]*>$/, genre: 'MarqueurAdverse',
    svars: {CoutCumul: 'DB$ ChooseCard | Defined$ You | Choices$ Creature.OppCtrl | Mandatory$ True | SubAbility$ CoutCumulSuite',
      CoutCumulSuite: 'DB$ PutCounter | Defined$ ChosenCard | CounterType$ P1P1 | CounterNum$ 1'}},
  {re: /^GainControl<1\/Land\.YouDontCtrl\/[^>]*>$/, genre: 'PrendTerrain',
    svars: {CoutCumul: 'DB$ ChooseCard | Defined$ You | Choices$ Land.YouDontCtrl | Mandatory$ True | SubAbility$ CoutCumulSuite',
      CoutCumulSuite: 'DB$ GainControl | Defined$ ChosenCard'}}
];

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Cumulative upkeep:([^:]+)(?::.*)?$/.exec(k), f0 = m && CUMUL_EFFETS_B.find(x => x.re.test(m[1]));
  if (!f0) return g(def, k, face, jetons);
  const f = {...face, svars: {...face.svars, ...f0.svars}};
  const e = effetForge(f, forgeSousCapacite(f, 'CoutCumul'), jetons);
  if (!e || e.cibles.length || e.modes) return false;
  def.cumulEffet = {ops: e.ops, genre: f0.genre};
  def.capacites.push(CAP_CUMUL);
  return true;
})(motCleForge);

/* Combien de fois l'effet peut se faire : `Infinity` quand rien ne le borne. */
function cumulFaisable(P, s, genre, j) {
  const autres = o => o.ctrl !== j;
  if (genre === 'MarqueurAdverse') return P.champ.some(id => autres(obj(P, id)) && estCreature(obj(P, id))) ? Infinity : 0;
  if (genre === 'PrendTerrain') return P.champ.filter(id => autres(obj(P, id)) && estType(obj(P, id), 'land')).length;
  return Infinity;
}

cumulEffetJoue = (g => function* (P, ctx, s, e) {
  if (e.genre !== 'MarqueurAdverse' && e.genre !== 'PrendTerrain') return yield* g(P, ctx, s, e);
  /* Le marqueur d'âge se pose avant de juger : c'est lui qui dit combien de fois payer. */
  if (cumulFaisable(P, s, e.genre, ctx.ctrl) < (s.marq.age || 0) + 1) {
    s.marq.age = (s.marq.age || 0) + 1; P.ver++;
    sacrifie(P, s.id);
    return;
  }
  yield* g(P, ctx, s, e);
})(cumulEffetJoue);
