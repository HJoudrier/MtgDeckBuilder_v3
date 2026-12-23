/* =====================================================================
   js/forge/regles/forgeDeclencheursRares.js — Des gestes que personne n'annonçait

   Lot F351. Des déclencheurs dont l'évènement n'était pas émis :
   - **`Vote`** (Grudge Keeper, Erestor, Model of Unity) : on note chaque voix au passage de la question, quelle
     que soit la forme du vote, et l'évènement les porte toutes une fois le vote joué ;
   - **`Saddled`**, **`BecomesSaddled`** : c'est en s'engageant pour le coût qu'une créature enfourche (702.171c) ;
     un paiement de `Saddle` n'est pas un équipage, et `Crewed` ne doit plus l'entendre ;
   - **`Investigated`**, **`Foretell`**, **`Fight`**, **`CaseSolved`**, **`Stationed`**, **`PayEcho`** ;
   - **`ExcessDamageAll`** : une fois par lot de dégâts (Magmatic Galleon).
   ===================================================================== */

/* —— Voter ————————————————————————————————————————————————————————————————————— */

const QUESTIONS_DE_VOTE = /^(q\.voter|q\.voterJoueur|qv\.voterPermanent)$/;
const noteVoix = (P, j, texte, choix) => { if (P.voixNotees && QUESTIONS_DE_VOTE.test(cleDe(texte) || '')) P.voixNotees.push({j, choix}); };
choisitUn = (g => function* (P, j, options, texte, prefere, source) {
  const i = yield* g(P, j, options, texte, prefere, source);
  /* L'option plutôt que son rang : voter pour un joueur ne propose pas la même liste à chacun. */
  if (P.voixNotees) noteVoix(P, j, texte, JSON.stringify(options[i]));
  return i;
})(choisitUn);
choisitCartes = (g => function* (P, j, ids, n, texte, ...r) {
  const pris = yield* g(P, j, ids, n, texte, ...r);
  if (P.voixNotees && pris.length) noteVoix(P, j, texte, String(pris[0]));
  return pris;
})(choisitCartes);
FORGE_API.Vote.gen = (g => function* (P, t, env) {
  const avant = P.voixNotees, voix = P.voixNotees = [];
  try { yield* g(P, t, env); } finally { P.voixNotees = avant; }
  if (voix.length) emet(P, {t: 'vote', joueur: env.ctrl, voix});
})(FORGE_API.Vote.gen);
forgeMode('Vote', ['List'], (P, t, e) => e.t === 'vote');

/* Les adversaires de `j` qui ont voté pour un choix que `j` a pris aussi, ou au contraire pour un choix qu'il n'a pas pris.
   Avec plusieurs voix, un même joueur peut être des deux côtés. */
function votesAdverses(P, j, e, memes) {
  const miens = new Set((e.voix || []).filter(v => v.j === j).map(v => v.choix)), adv = adversaires(P, j);
  return [...new Set((e.voix || []).filter(v => adv.includes(v.j) && miens.has(v.choix) === memes).map(v => v.j))];
}
definisEtendus = (g => function (P, v, env) {
  const m = /^TriggeredOpponentVoted(Same|Diff)$/.exec(v);
  if (m) return votesAdverses(P, env.ctrl, (env.ctx && env.ctx.evt) || {}, m[1] === 'Same').map(j => ({j}));
  if (v === 'TriggeredFighterLKICopy') { const o = env.ctx && env.ctx.evt ? passeOuPresent(P, env.ctx.evt.id) : null; return o ? [o] : []; }
  return g(P, v, env);
})(definisEtendus);
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'TriggeredPlayersOpponentVotedDiff' && q === 'Amount' ? votesAdverses(P, env.ctrl, (env.ctx && env.ctx.evt) || {}, false).length : g(P, tete, q, env);
})(exprEtendue);
forgeSait('defini', 'TriggeredOpponentVotedSame', 'TriggeredOpponentVotedDiff', 'TriggeredFighterLKICopy');
forgeSait('expr', 'TriggeredPlayersOpponentVotedDiff$Amount');

/* —— Enfourcher, équiper, mettre en station ———————————————————————————————————— */

const estMonture = o => !!o && !!(o.def.params && o.def.params.selle);
for (const mode of ['Crewed', 'BecomesCrewed']) {
  FORGE_MODES[mode] = (g => (P, t, e, s, env) => !(e.t === 'equipe' && estMonture(obj(P, e.id))) && (!t.Phase || dansPhases(P, t.Phase)) && g(P, t, e, s, env))(FORGE_MODES[mode]);
}
forgeMode('Saddled', ['ValidCrew', 'Phase'], (P, t, e, s, env) => e.t === 'equipe' && estMonture(obj(P, e.id)) && (!t.Phase || dansPhases(P, t.Phase)) &&
  (e.ids || []).some(id => valideOuRien(P, obj(P, id), t.ValidCrew, s, env)));
forgeMode('BecomesSaddled', ['ValidSaddled', 'FirstTimeSaddled'], (P, t, e, s, env) => e.t === 'enfourche' && valideOuRien(P, obj(P, e.id), t.ValidSaddled, s, env) &&
  (t.FirstTimeSaddled !== 'True' || e.rang === 1));
forgeSait('param', 'Crewed.Phase');

forgeMode('Stationed', ['ValidCard', 'ValidCrew'], (P, t, e, s, env) => e.t === 'station' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env) &&
  e.ids.some(id => valideOuRien(P, obj(P, id), t.ValidCrew, s, env)));
OPS.station = (g => function* (P, op, ctx) {
  yield* g(P, op, ctx);
  const s = sourceCtx(P, ctx);
  if (s && !s.lki && (ctx.engages || []).length) emet(P, {t: 'station', id: s.id, ids: ctx.engages.slice()});
})(OPS.station);

/* —— Enquêter, présager, se battre, résoudre ———————————————————————————————————— */

/* `rang` : la combientième enquête du joueur ce tour. */
function emetEnquetes(P, j, n) {
  const J = P.joueurs[j], k = J.enquetes && J.enquetes.tour === P.tour ? J.enquetes : (J.enquetes = {tour: P.tour, n: 0});
  for (let i = 0; i < n; i++) emet(P, {t: 'enquete', joueur: j, rang: ++k.n});
}
forgeMode('Investigated', ['ValidPlayer', 'FirstTime'], (P, t, e, s, env) => e.t === 'enquete' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env) &&
  (t.FirstTime !== 'True' || e.rang === 1));

presage = (g => function* (P, j, a) {
  const r = yield* g(P, j, a);
  if (r) emet(P, {t: 'presage', joueur: j});
  return r;
})(presage);
forgeMode('Foretell', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'presage' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));

/* « Whenever a creature you control fights » : chaque combattante pour son compte. */
FORGE_API.Fight.gen = (g => function* (P, t, env) {
  const n = P.evts.length;
  yield* g(P, t, env);
  P.evts.slice(n).filter(e => e.t === 'duel').forEach(e => e.ids.forEach(id => emet(P, {t: 'seBat', id})));
})(FORGE_API.Fight.gen);
forgeMode('Fight', ['ValidCard'], (P, t, e, s, env) => e.t === 'seBat' && valideOuRien(P, passeOuPresent(P, e.id), t.ValidCard, s, env));

forgeMode('CaseSolved', ['ValidPlayer', 'ValidCard'], (P, t, e, s, env) => e.t === 'resolue' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env) &&
  valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));

/* —— L'écho payé ——————————————————————————————————————————————————————————————— */

OPS.echo = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx), du = !!s && !s.lki && !!s.echoDu;
  yield* g(P, op, ctx);
  if (du && !s.echoDu) emet(P, {t: 'echo', id: s.id, paye: P.champ.includes(s.id)});
})(OPS.echo);
forgeMode('PayEcho', ['ValidCard', 'Paid'], (P, t, e, s, env) => e.t === 'echo' && (!t.Paid || e.paye === (t.Paid === 'True')) && valideOuRien(P, passeOuPresent(P, e.id), t.ValidCard, s, env));

/* —— Des dégâts de trop, en une fois —————————————————————————————————————————————— */

forgeMode('ExcessDamageAll', ['ValidTarget', 'CombatDamage', 'ValidSource'], (P, t, e, s, env) => FORGE_MODES.ExcessDamage(P, t, e, s, env));
MODES_PAR_LOT.add('ExcessDamageAll');
