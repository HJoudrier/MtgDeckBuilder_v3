/* =====================================================================
   js/forge/cartes/forgeCommanderRestes.js — Les dernières cartes des decks Commander

   Lot F355. Ce qui restait, une ligne par carte, parmi les cartes que les
   cent premiers commandants d'EDHREC jouent :
   - Gollum retient, pour toute la partie, qui il a blessé ;
   - Gogo : « this ability can't be copied » ;
   - Tamiyo : « while you're the monarch » ;
   - Master of the Wild Hunt : la proie rend ses coups, partagés entre les
     loups que son contrôleur choisit ;
   - Rebbec : la protection contre chaque valeur de mana parmi ses artefacts ;
   - Ghostly Dancers : ouvrir une porte fermée d'une Room au choix ;
   - Deification : un planeswalker que les dégâts videraient garde un
     marqueur ;
   - Hela : une seconde face qui ne se lance que du cimetière ;
   - Mila, Gonti : des précisions que le moteur n'a pas à lire.
   ===================================================================== */

/* `sVars$` redonne à l'emblème une variable qu'il lit déjà sur sa carte ; `DefinedExiler$` et `ForceReveal$` disent qui regarde la
   carte exilée, ce que la permission qui suit accorde de toute façon ; la limite par résolution est réécrite par
   js/forge/regles/forgeDeclencheursC.js. */
forgeSait('param', 'Effect.sVars', 'Dig.DefinedExiler', 'Dig.ForceReveal', 'LifeLost.ResolvedLimit', 'CantAttackUnless.RememberingAttacker',
  'DamageDoneOnce.CheckDefinedPlayer', 'DamageDoneOnce.NoResolvingCheck', 'Effect.RememberLKI');

/* —— Gollum ———————————————————————————————————————————————————————————— */

/* « Each opponent dealt combat damage this game by a creature named ~ » : Forge pose chez le joueur blessé un effet qui ne fait que
   porter un nom. Le nom, écrit sur le joueur, suffit. */
const effetNomme = t => t.Unique === 'True' && t.Duration === 'Permanent' && !!t.Name && !t.StaticAbilities && !t.Triggers && !t.ReplacementEffects;
forgeSait('param', 'Effect.Unique');
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!effetNomme(t)) return yield* g(P, t, env);
  for (const j of forgeDefinis(P, t.EffectOwner || 'You', env).map(x => joueurDe(x)).filter(j => j != null)) {
    const J = P.joueurs[j];
    if (!(J.effetsNommes || []).includes(t.Name)) { J.effetsNommes = [...(J.effetsNommes || []), t.Name]; P.ver++; }
  }
})(FORGE_API.Effect.gen);
const PORTE_EFFET = /^Opponent\.HasCardsInCommand_Effect\.named(.+)_GE1$/;
forgeDefinis = (g => function (P, v, env) {
  const m = PORTE_EFFET.exec(v || ''), nom = m && m[1].replace(/;/g, ',');
  return m ? adversaires(P, env.ctrl).filter(j => (P.joueurs[j].effetsNommes || []).includes(nom)).map(j => ({j})) : g(P, v, env);
})(forgeDefinis);
forgeSait('defini', 'Opponent.HasCardsInCommand_Effect.namedDamaged');

/* —— Tamiyo ————————————————————————————————————————————————————————————— */

/* « Deal combat damage to you while you're the monarch » : ces mêmes dégâts lui prennent la couronne ; on juge le monarque d'avant
   les coups, que l'évènement porte (`roi`, js/jeu/jeuHistorique.js). */
declencheurForge = (g => function (def, face, t, jetons) {
  if (t.Mode !== 'DamageDoneOnce' || t.CheckDefinedPlayer !== 'You.isMonarch') return g(def, face, t, jetons);
  const {CheckDefinedPlayer, NoResolvingCheck, ...u} = t;
  return g(def, face, {...u, RoiBlesse: 'True'}, jetons);
})(declencheurForge);
FORGE_MODES.DamageDoneOnce = (m => (P, t, e, s, env) => m(P, t, e, s, env) && (t.RoiBlesse !== 'True' || e.roi === s.ctrl))(FORGE_MODES.DamageDoneOnce);
forgeSait('param', 'DamageDoneOnce.RoiBlesse');

/* Gogo : js/forge/regles/forgeCopiesAbilite.js `incopiable()`. */
forgeSait('param', 'CopySpellAbility.CantCopy');

/* —— Master of the Wild Hunt ————————————————————————————————————————————— */

/* Le partage est égal entre ceux qu'il choisit, comme partout où le moteur partage (js/forge/regles/forgeEffetsO.js). */
forgeSait('param', 'DealDamage.DividerOnResolution');
FORGE_API.DealDamage.gen = (g => function* (P, t, env) {
  if (!t.DividerOnResolution) return yield* g(P, t, env);
  const src = forgeDefinis(P, t.DamageSource || 'Self', env)[0], total = forgeNombre(P, t.NumDmg, env);
  const j = src ? forgeDefinis(P, t.DividerOnResolution, env).map(x => joueurDe(x))[0] : null;
  const ids = forgeDefinis(P, t.Defined, env).filter(o => o && o.j == null && !o.lki && o.zone === 'champ').map(o => o.id);
  if (j == null || total <= 0 || !ids.length) return;
  const pris = yield* choisitCartes(P, j, ids, Math.min(total, ids.length), msg('qv.repartir'), 'cartes', 0);
  pris.forEach((id, i) => { const o = obj(P, id); if (o) infligeDegats(P, src, o, Math.floor(total / pris.length) + (i < total % pris.length ? 1 : 0)); });
})(FORGE_API.DealDamage.gen);

/* —— Rebbec ————————————————————————————————————————————————————————————— */

propObjet = (g => function (P, o, c, p, src, ctrl, env) {
  return p === 'valeurParmiArtefacts' ? champDe(P, ctrl).some(a => estType(a, 'artifact') && mvDe(a) === mvDe(o)) : g(P, o, c, p, src, ctrl, env);
})(propObjet);
forgeSait('filtre', 'valeurParmiArtefacts');

/* —— Ghostly Dancers ———————————————————————————————————————————————————— */

propObjet = (g => function (P, o, c, p, src, ctrl, env) {
  return p === 'FullyUnlocked' ? estRoom(P, o) && cotesOuverts(o, P.cartes[o.cid]).length === 2 : g(P, o, c, p, src, ctrl, env);
})(propObjet);
forgeSait('filtre', 'FullyUnlocked');
forgeSait('param', 'UnlockDoor.Choices');
FORGE_API.UnlockDoor.gen = (g => function* (P, t, env) {
  if (!t.Choices) return yield* g(P, t, env);
  const ids = P.champ.filter(id => estRoom(P, obj(P, id)) && forgeValideObjet(P, obj(P, id), t.Choices, env.src, env.ctrl, env));
  const [id] = yield* choisitCartes(P, env.ctrl, ids, 1, msg('q.porte'), 'cartes', 1);
  if (id != null) yield* g(P, {...t, Choices: undefined, Defined: 'Remembered'}, {...env, ctx: {...env.ctx, memo: [id], memoJ: []}});
})(FORGE_API.UnlockDoor.gen);

/* —— Deification ———————————————————————————————————————————————————————— */

forgeSait('param', 'RemoveCounter.Result', 'RemoveCounter.IsDamage', 'RemoveCounter.ReplaceWith');
formeRemplacement = (g => function (face, r) {
  if (r.Event !== 'RemoveCounter' || r.IsDamage !== 'True' || r.Result !== 'LT1' || r.ValidCounterType !== 'LOYALTY') return g(face, r);
  const w = forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'ReplaceEffect' && w.VarName === 'Result' && w.VarValue === '1' && !w.SubAbility ? 'loyauteRetenue' : null;
})(formeRemplacement);
loyauteApresDegats = (g => function (P, o, reste) {
  const n = g(P, o, reste);
  return n < 1 && remplacementsEnJeu(P).some(({src, r}) => r.forme === 'loyauteRetenue' && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r)) &&
    conditionForge(P, r.t, envRemplacement(src, r))) ? 1 : n;
})(loyauteApresDegats);

/* —— Hela ——————————————————————————————————————————————————————————————— */

/* « Cast only from your graveyard. Then exile it » : c'est ce que fait une conséquence (aftermath), sur l'autre face. */
definitionAFaces = (g => function (s, fiche, jetons) {
  const av = g(s, fiche, jetons);
  if (s.mode === 'Vengeance' && av.def.dos) av.def.dos.params.aftermath = true;
  return av;
})(definitionAFaces);
