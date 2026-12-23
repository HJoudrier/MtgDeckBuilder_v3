/* =====================================================================
   js/forge/regles/forgeMarqueursD.js — Déplacer des marqueurs vers une créature qu'on choisit

   Lot F120. `MoveCounter | Source$ Self | ValidDefined$ Creature.Other |
   CounterNum$ Any` (Forgotten Ancient : « move any number of +1/+1 counters
   from this onto other creatures ») : la destination n'est pas désignée, elle
   se choisit parmi les objets qui répondent au filtre, puis on dit combien
   de marqueurs partent. Une seule créature reçoit les marqueurs : « onto
   other creatures » les répartirait, simplification annoncée.
   ===================================================================== */

forgeSait('param', 'MoveCounter.ValidDefined');

FORGE_API.MoveCounter.gen = (g => function* (P, t, env) {
  if (!t.ValidDefined || !t.Source) return yield* g(P, t, env);
  const src = forgeDefinis(P, t.Source, env)[0];
  if (!src || src.j != null || src.zone !== 'champ' || src.lki) return;
  const genre = genreMarqueur(t.CounterType), dispo = src.marq[genre] || 0;
  const cands = objetsZone(P, 'champ').filter(o => o.id !== src.id && forgeValideObjet(P, o, t.ValidDefined, env.src, env.ctrl, env)).map(o => o.id);
  if (!dispo || !cands.length) return;
  const [id] = yield* choisitCartes(P, env.ctrl, cands, 1, msg('qv.deplacerMarqueursVers'));
  const d = id != null ? obj(P, id) : null;
  if (!d) return;
  const max = /^(All|Any)$/.test(t.CounterNum || '') ? dispo : Math.min(dispo, forgeNombre(P, t.CounterNum || 1, env));
  const i = max > 1 ? yield* choisitUn(P, env.ctrl, Array.from({length: max + 1}, (_, k) => String(k)), msg('q.combienMarqueurs'), max, env.ctx.source) : max;
  if (!i) return;
  src.marq[genre] = dispo - i; P.ver++;
  poseMarqueurs(P, d, genre, i, env.src);
})(FORGE_API.MoveCounter.gen);
