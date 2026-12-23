/* =====================================================================
   js/forge/regles/forgeCommandantsRares.js — Une ligne manquante, une carte

   Lot F352, la suite de js/forge/regles/forgeCopiesFormes.js : des paramètres que ne portent qu'une ou deux
   cartes, presque toutes légendaires.
   ===================================================================== */

/* —— Des marqueurs partagés ————————————————————————————————————————————————————— */

/* Kathril, Indominus Rex : un marqueur de chaque mot-clé que porte l'une des cartes désignées. */
FORGE_API.PutCounter.prepare = (p => function (t, op) { return !p || p.call(this, t.SharedKeywords ? {...t, CounterType: 'Flying'} : t, op); })(FORGE_API.PutCounter.prepare);
FORGE_API.PutCounter.gen = (g => function* (P, t, env) {
  if (!t.SharedKeywords) return yield* g(P, t, env);
  const cartes = t.SharedKeywordsDefined ? forgeDefinis(P, t.SharedKeywordsDefined, env).filter(o => o && o.j == null)
    : objetsZone(P, ZONES_FORGE[t.SharedKeywordsZone] || 'champ').filter(o => forgeValideObjet(P, o, t.SharedRestrictions || 'Creature', env.src, env.ctrl, env));
  const mots = t.SharedKeywords.split('&').map(k => k.trim()).filter(k => cartes.some(o => (o.lki ? o.mots || 0 : car(P, o).mots) & motsForge(k)));
  const total = k => objetsZone(P, 'champ').reduce((s, o) => s + (o.marq[genreMarqueur(k)] || 0), 0);
  let poses = 0;
  for (const k of mots) {
    const avant = total(k);
    yield* g(P, {...t, SharedKeywords: undefined, RememberAmount: undefined, CounterType: k}, env);
    poses += Math.max(0, total(k) - avant);
  }
  if (t.RememberAmount === 'True') env.ctx.nombre = poses;
})(FORGE_API.PutCounter.gen);
forgeSait('param', ...['SharedKeywords', 'SharedKeywordsDefined', 'SharedKeywordsZone', 'SharedRestrictions'].map(x => 'PutCounter.' + x));

/* —— Des déclencheurs plus précis ————————————————————————————————————————————————— */

/* Eriette : le permanent enchanté, jugé d'après l'aura qui s'y pose. */
FORGE_MODES.Attached = (g => (P, t, e, s, env) => g(P, t, e, s, env) && (!t.TargetRelativeToSource ||
  (!!obj(P, e.hote) && forgeValideObjet(P, obj(P, e.hote), t.TargetRelativeToSource, obj(P, e.id), s.ctrl, {...env, src: obj(P, e.id)}))))(FORGE_MODES.Attached);
forgeSait('param', 'Attached.TargetRelativeToSource');
/* Le contrôle dure autant que l'aura qui l'a donné : l'évènement qui la détache le rend. */
const sousAura = t => t.LoseControl === 'UntilSourceUnattached';
FORGE_API.GainControl.prepare = (p => function (t, op) { return !p || p.call(this, sousAura(t) ? {...t, LoseControl: undefined} : t, op); })(FORGE_API.GainControl.prepare);
FORGE_API.GainControl.gen = (g => function* (P, t, env) {
  if (!sousAura(t)) return yield* g(P, t, env);
  const e = (env.ctx && env.ctx.evt) || {}, o = obj(P, e.hote), avant = o && o.ctrl, a = obj(P, e.id);
  /* L'aura partie avant la résolution, il n'y a plus de durée : rien ne change de mains. */
  if (!o || !a || a.att !== o.id) return;
  yield* g(P, {...t, LoseControl: undefined}, env);
  if (o.ctrl !== avant) o.controleAura = {aura: e.id, ctrl: avant};
})(FORGE_API.GainControl.gen);
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'detache') return;
  P.champ.map(id => obj(P, id)).filter(o => o.controleAura && (o.controleAura.aura === e.id || o.controleAura.aura === e.ancien)).forEach(o => {
    o.ctrl = o.controleAura.ctrl; o.controleAura = null; o.pret = false; P.ver++;
  });
})(noteHistorique);

/* « Enters without being played » (Deep Gnome Terramancer) : le terrain qu'on joue marque les évènements de son arrivée. */
joueTerrain = (g => function* (P, j, a) {
  const avant = P.terrainEnJeu;
  P.terrainEnJeu = (obj(P, a.id) || {}).cid;
  try { return yield* g(P, j, a); } finally { P.terrainEnJeu = avant; }
})(joueTerrain);
emet = (g => function (P, e) {
  if (P.terrainEnJeu != null && (e.t === 'zone' || e.t === 'entre') && (obj(P, e.id) || {}).cid === P.terrainEnJeu) e.terrainJoue = true;
  return g(P, e);
})(emet);
FORGE_MODES.ChangesZoneAll = (g => (P, t, e, s, env) => t.InvertValidCause === 'True' ? !e.terrainJoue && g(P, {...t, ValidCause: undefined, InvertValidCause: undefined}, e, s, env)
  : g(P, t, e, s, env))(FORGE_MODES.ChangesZoneAll);
forgeSait('param', 'ChangesZoneAll.InvertValidCause');

/* Panoptic Projektor : ce qui vient de se retourner. */
conditionForge = (g => function (P, t, env) {
  const e = evtPanharmonicon;
  if (e && t && t.Mode === 'Panharmonicon' && t.ValidTurned && (e.t !== 'retourne' || !objetOuRien(P, obj(P, e.id), t.ValidTurned, env.src, env))) return false;
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Panharmonicon.ValidTurned');

/* —— Le premier présage du tour ———————————————————————————————————————————————————— */

presage = (g => function* (P, j, a) {
  const r = yield* g(P, j, a);
  if (r) P.joueurs[j].presageAu = P.tour;
  return r;
})(presage);
coutPresager = (g => function (P, j) {
  const n = P.joueurs[j].presageAu === P.tour ? 0 : statiquesMode(P, 'ReduceCost').filter(({src, s}) => s.t.FirstForetell === 'True' && src.ctrl === j)
    .reduce((x, {src, s}) => x + forgeNombre(P, s.t.Amount || 1, envCout(src, s)), 0);
  return n ? moinsGenerique(g(P, j), n) : g(P, j);
})(coutPresager);
forgeSait('param', 'ReduceCost.FirstForetell');

/* —— Des effets à une ligne près ——————————————————————————————————————————————————— */

/* Tovolar : en transformer autant qu'on veut. */
forgeSait('param', 'SetState.MinAmount', 'SetState.Amount');
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) { return p === 'CanTransform' ? !!o.def.dos && !o.faceCachee : g(P, o, p, c, src, ctrl, env); })(proprieteDesignee);
forgeSait('filtre', 'CanTransform');
FORGE_API.SetState.gen = (g => function* (P, t, env) {
  if (!t.Choices || t.MinAmount == null) return yield* g(P, t, env);
  const ids = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  const pris = ids.length ? yield* choisitCartes(P, env.ctrl, ids, Math.min(ids.length, forgeNombre(P, t.Amount || 1, env)), t.ChoiceTitle || msg('qv.choisir'), 'cartes', forgeNombre(P, t.MinAmount, env)) : [];
  pris.map(id => obj(P, id)).filter(Boolean).forEach(o => transforme(P, o));
})(FORGE_API.SetState.gen);

/* Lagrella : ce qui revient de son exil sous le contrôle du joueur déclenche une capacité. */
FORGE_API.ChangeZone.prepare = (p => function (t, op) {
  if (p && !p.call(this, t, op)) return false;
  if (!t.ReturnAbility) return true;
  const sub = forgeSousCapacite(op.face, t.ReturnAbility);
  op.auRetour = sub && effetForge(op.face, sub, op.jetons);
  return !!op.auRetour && !op.auRetour.cibles.length && t.ReturnValid === 'Card.IsTriggerRemembered+YouCtrl';
})(FORGE_API.ChangeZone.prepare);
FORGE_API.ChangeZone.gen = (g => function* (P, t, env) {
  const n = durees(P).retours.length;
  yield* g(P, t, env);
  if (env.op.auRetour) durees(P).retours.slice(n).forEach(r => { r.auRetour = {effet: env.op.auRetour, ctrl: env.ctrl}; });
})(FORGE_API.ChangeZone.gen);
hotePart = (g => function (P, id) {
  const l = (P.retours || []).filter(r => r.hote === id && r.auRetour).flatMap(r => r.ids.map(x => ({r: r.auRetour, cid: (obj(P, x) || {}).cid})));
  g(P, id);
  for (const {r, cid} of l) {
    const n = P.champ.find(x => obj(P, x).cid === cid);
    if (n != null && obj(P, n).ctrl === r.ctrl) P.enAttente.push({src: id, ctrl: r.ctrl, cap: {genre: 'declenchee', ecoutes: [], texte: '', effet: r.effet}, evt: {t: 'entre', id: n, ctrl: r.ctrl}});
  }
})(hotePart);
forgeSait('param', 'ChangeZone.ReturnAbility', 'ChangeZone.ReturnValid');

/* Territorial Hellkite : une suite quand un joueur est choisi, une autre quand aucun ne peut l'être. */
FORGE_API.ChoosePlayer.prepare = (p => function (t, op) { return (!p || p.call(this, t, op)) && (!(t.ChooseSubAbility || t.CantChooseSubAbility) || sousEffets(op, [t.ChooseSubAbility, t.CantChooseSubAbility])); })(FORGE_API.ChoosePlayer.prepare);
FORGE_API.ChoosePlayer.gen = (g => function* (P, t, env) {
  if (!t.ChooseSubAbility && !t.CantChooseSubAbility) return yield* g(P, t, env);
  const possible = vivants(P).some(J => !t.Choices || forgeValideJoueur(P, J.i, t.Choices, env.ctrl, env));
  if (possible) yield* g(P, t, env);
  const suite = possible ? t.ChooseSubAbility : t.CantChooseSubAbility;
  if (suite) yield* joueSous(P, env, suite);
})(FORGE_API.ChoosePlayer.gen);
forgeSait('param', 'ChoosePlayer.ChooseSubAbility', 'ChoosePlayer.CantChooseSubAbility');

/* Goldberry : a-t-on déplacé quelque chose ? Les marqueurs choisis partent tous, donc au moins un (`NonZero$`). */
FORGE_API.MoveCounter.gen = (g => function* (P, t, env) {
  const cible = t.RememberPut === 'True' ? ciblesForge(P, env, false).find(x => x && x.j == null) : null;
  const total = () => cible ? Object.values(cible.marq).reduce((a, n) => a + n, 0) : 0, avant = total();
  /* « Each kind not on ~ » : un de chaque genre que la destination ne porte pas encore. */
  if (t.CounterType === 'EachNotOn') {
    const de = ciblesForge(P, env, false).find(x => x && x.j == null), vers = forgeDefinis(P, t.Defined || 'Self', env)[0];
    if (de && vers) for (const k of Object.keys(de.marq).filter(k => de.marq[k] > 0 && !(vers.marq[k] > 0))) yield* g(P, {...t, CounterType: k}, env);
  } else yield* g(P, t, env);
  if (cible && total() > avant) retiensForge(env.ctx, cible.id);
})(FORGE_API.MoveCounter.gen);
forgeSait('param', 'MoveCounter.RememberPut', 'MoveCounter.NonZero');

/* Namor : les symboles bleus du coût d'un sort. */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) { return p === 'ManaCostPartialBlue' ? chromaDe(o, 'U') > 0 : g(P, o, p, c, src, ctrl, env); })(proprieteDesignee);
forgeSait('filtre', 'ManaCostPartialBlue');
exprEtendue = (g => function (P, tete, q, env) {
  const m = tete === 'TriggeredCard' && /^ChromaSource\.(\w+)$/.exec(q);
  return m && LETTRE_COULEUR[m[1]] ? chromaDe(objetEvt(P, env.ctx), LETTRE_COULEUR[m[1]]) : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'TriggeredCard$ChromaSource');

/* The Valeyard : combien de fois de plus ce joueur fait face au même choix cruel (js/forge/cartes/forgeArtefactsI.js). */
function choixCruelsEnPlus(P, j) {
  return statiquesMode(P, 'Continuous').reduce((n, {src, s}) => n + (s.t.AdditionalVillainousChoice && forgeValideJoueur(P, j, s.t.Affected || 'You', src.ctrl, envCout(src, s)) ? +s.t.AdditionalVillainousChoice || 0 : 0), 0);
}
forgeSait('param', 'Continuous.AdditionalVillainousChoice');

/* High Fae Prankster : deux forces de base échangées, pour toujours. */
FORGE_API.ExchangePower.prepare = (p => function (t, op) { return (t.BasePower === 'True' && t.Duration === 'Perpetual') || p.call(this, t, op); })(FORGE_API.ExchangePower.prepare);
FORGE_API.ExchangePower.gen = (g => function* (P, t, env) {
  if (t.BasePower !== 'True') return yield* g(P, t, env);
  const l = ciblesForge(P, env, false).filter(x => x && x.j == null && !x.lki && x.zone === 'champ');
  if (l.length !== 2) return;
  const base = l.map(o => { const a = (o.anime || []).filter(x => x.force != null).pop(); return a ? a.force : +o.def.force || 0; });
  l.forEach((o, i) => animeForge(P, [o], {Power: String(base[1 - i]), Duration: 'Perpetual'}, {...env, op: {}}));
})(FORGE_API.ExchangePower.gen);
forgeSait('param', 'ExchangePower.BasePower');

/* Indominus Rex : défausser en entrant, puis les marqueurs. */
API_ENTREE_CHOIX.add('Discard');
/* Megatron : l'excédent renvoyé, retenu par js/forge/regles/forgeEffetsB.js. */
forgeSait('param', 'DealDamage.RememberRedirectedExcess');
/* Kentaro : « you may pay {X}, where X is that spell's mana value » (js/forge/regles/forgeCoutsC.js). */
forgeSait('param', 'AlternativeCost.XAlternative');
