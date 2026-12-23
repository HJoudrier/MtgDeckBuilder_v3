/* =====================================================================
   js/forge/forgeExecute.js — La porte des effets de Forge : `executeForge()`

   Une table de Forge, résolue : les conditions, le coût payé en route, le
   « may », le « unless pays » et la suite qu'il conditionne, la mémoire de la
   carte source (`Remembered`), puis l'effet lui-même. Séparée de
   js/forge/regles/forgeEffetsA.js, qui porte le registre des effets et les zones.
   ===================================================================== */

/* La question d'un coût qu'on offre de payer. Un coût qui n'est qu'un sacrifice se dit par ce qu'on
   sacrifie (« Sacrifier une autre créature ? ») : le jeton brut `Sac<1/Creature.Other/…>` ne
   disait rien au joueur, qui ne savait pas ce qu'on lui demandait avant d'avoir répondu. */
function questionPayer(cout) {
  const m = /^Sac<\d+\/[^\/>]+\/([^>\/]+)>$/.exec(String(cout).trim());
  return m ? msg('q.payerSac', {desc: m[1]}) : msg('q.payer', {cout});
}

/* « Unless … pays » : rend vrai si le payeur a payé. Le mana, la vie, un
   sacrifice, une défausse se proposent ; s'engager, non. Se sacrifier
   soi-même (« unless you sacrifice it », Withercrown) se propose au seul
   contrôleur d'une source encore sur le champ. */
function* paieUnlessForge(P, t, env) {
  const payeurs = forgeDefinis(P, t.UnlessPayer || (env.op.slot != null ? 'TargetedController' : 'You'), env).map(x => joueurDe(x));
  const c = coutUnless(P, t.UnlessCost, env);
  const surChamp = !!env.src && !env.src.lki && env.src.zone === 'champ';
  if (!c || c.cout.engage || (c.cout.sacSoi && !surChamp) || c.cout.defausseSoi || c.cout.exileSoi || c.cout.renvoieSoi) return false;
  const autre = autresCout(c.cout), porteur = env.src && !env.src.lki ? env.src : {id: -1, zone: '', marq: {}};
  for (const j of payeurs) {
    if (j == null || P.joueurs[j].elimine) continue;
    if (c.cout.vie && P.joueurs[j].vie <= c.cout.vie) continue;
    if (c.cout.sacSoi && porteur.ctrl !== j) continue;
    if (autre && !coutAutrePossible(P, j, porteur, autre)) continue;
    if (!planPaiement(P, j, c.cout.mana, 0)) continue;
    const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: questionPayer(t.UnlessCost), source: env.ctx.source,
      extra: {saufForge: {contre: t.UnlessSwitched !== 'True'}}});
    if (r === 1 && paieMana(P, j, c.cout.mana, 0)) { if (autre) yield* paieAutre(P, j, porteur, autre); return true; }
  }
  return false;
}

/* La mémoire de la carte source : les objets et les joueurs retenus. */
function memoireForge(P, ctx, src) {
  if (ctx.memo) return;
  const k = src && P.cartes[src.cid];
  ctx.memo = k ? (k.memo || (k.memo = [])) : [];
  ctx.memoJ = k ? (k.memoJ || (k.memoJ = [])) : [];
}

function retiensForge(ctx, x) {
  if (x == null) return;
  if (typeof x === 'object' && x.j != null) { if (!ctx.memoJ.includes(x.j)) ctx.memoJ.push(x.j); }
  else {
    const id = typeof x === 'object' ? x.id : x;
    if (!ctx.memo.includes(id)) ctx.memo.push(id);
    if (ctx.retenusEnRoute) ctx.retenusEnRoute.add(id);
  }
}

/* La porte : une table de Forge, résolue. */
function* executeForge(P, op, ctx) {
  const src = sourceCtx(P, ctx);
  memoireForge(P, ctx, src);
  const env = {face: op.face, ctx, src, ctrl: ctx.ctrl, op};
  const t = op.t, api = FORGE_API[op.api];
  if (ctx.coupe === op.chaine) return;
  if (!api || !conditionForge(P, t, env)) return;
  /* Un coût à la résolution : refusé ou impayable, la capacité s'arrête
     là, sous-capacités comprises. */
  if (op.coutInterne) {
    const c = coutUnless(P, op.coutInterne, env), porteur = src && !src.lki ? src : {id: -1, zone: '', marq: {}};
    /* « You may pay {X}{R} » : X se choisit au moment de payer, et nourrit
       `Count$xPaid` pour le reste de la chaîne. Le coût se juge d'abord avec
       X à zéro, le plus petit qu'on puisse payer. */
    let autre = autresCout(c.cout);
    const brut = coutForge(op.coutInterne), payeX = !!brut && !!brut.cout.mana && brut.cout.mana.x > 0 && /Count\$xPaid/.test((op.face.svars.X || ''));
    const decl = c.cout.exileDeclencheur ? objetEvt(P, ctx) : null;
    /* « You may tap X untapped Myr », « sacrifice any number of Foods » : ce X-là n'est pas du mana, et se choisit de même.
       `StoreSVar` le demande lui-même (js/forge/cartes/forgeRaresG.js). */
    const autreX = !!brut && op.api !== 'StoreSVar' && !(brut.cout.mana && brut.cout.mana.x) && aCoutX(brut.cout) && /Count\$xPaid/.test(op.face.svars.X || '');
    const maxAutre = autreX ? maxXAutre(P, ctx.ctrl, porteur, brut.cout) : 0;
    const ok = (!autreX || maxAutre > 0) && planPaiement(P, ctx.ctrl, c.cout.mana, 0) && (!autre || coutAutrePossible(P, ctx.ctrl, porteur, autre)) &&
      (!c.cout.exileDeclencheur || (!!decl && decl.zone === 'cimetiere'));
    /* `Mandatory` : le coût se paie sans qu'on le demande, s'il le peut. */
    const r = !ok ? 0 : /\bMandatory\b/.test(op.coutInterne) ? 1
      : yield question(P, ctx.ctrl, 'oui', ['non', 'oui'], {texte: questionPayer(op.coutInterne), source: ctx.source, extra: {ops: [op]}});
    if (r === 1 && payeX) {
      /* « X can't be greater than the amount of life you lost this turn » (`XMax$`). */
      const max = Math.min(maxX(P, ctx.ctrl, brut.cout.mana), t.XMax ? Math.max(0, forgeNombre(P, t.XMax, env)) : Infinity), opts = Array.from({length: max + 1}, (_, i) => i);
      ctx.x = opts[(yield question(P, ctx.ctrl, 'x', opts, {defaut: max, source: ctx.source}))] || 0;
    }
    if (r === 1 && autreX) {
      ctx.x = yield* choisitXAutre(P, ctx.ctrl, porteur, brut.cout, maxAutre, ctx.source);
      autre = autresCout(coutResolu(brut.cout, ctx.x, porteur));
    }
    /* Le X du mana se paie par `paieMana()` lui-même : le coût garde son X. */
    /* Le coût résolu a déjà lu X (encore nul) : le X choisi se paie sur le coût brut, qui garde son symbole. */
    if (r !== 1 || !paieMana(P, ctx.ctrl, payeX ? brut.cout.mana : c.cout.mana, payeX ? ctx.x : 0)) { ctx.coupe = op.chaine; return; }
    P.coutPaye = null;
    if (autre) yield* paieAutre(P, ctx.ctrl, porteur, autre);
    /* Ce que le coût interne a sacrifié ou défaussé se lit ensuite (`Sacrificed`, `Discarded`). */
    if (P.coutPaye && P.coutPaye.sacrifies) ctx.sacrifies = [...(ctx.sacrifies || []), ...P.coutPaye.sacrifies];
    if (P.coutPaye) ctx.coutPaye = {...(ctx.coutPaye || {}), ...P.coutPaye};
    P.coutPaye = null;
    if (decl) { const n = deplace(P, decl.id, 'exil'); ctx.coutPaye = {...(ctx.coutPaye || {}), exiles: [...((ctx.coutPaye || {}).exiles || []), n]}; }
  }
  /* Le joueur choisi décide lui-même, par sa propre question (js/forge/regles/forgeChoisisseur.js). */
  if ((t.Optional === 'True' || t.OptionalDecider) && !api.optionnel && t.Chooser !== 'ChosenPlayer') {
    /* Celui qui décide est nommé, jamais déduit des cibles. `OptionalDecider$ True` :
       chaque joueur que l'effet touche décide pour lui-même (« each player may draw a card »). */
    const chacun = t.OptionalDecider === 'True';
    /* « That opponent may cast the exiled card » : sans décideur nommé, celui qui
       lancerait (`Controller$` d'un `Play`) décide, comme Forge le lui demande. */
    const decideur = t.OptionalDecider || (forgeApi(t) === 'Play' && t.Controller) || null;
    const qui = chacun ? joueursForge(P, t, env) : [decideur ? forgeDefinis(P, decideur, env).map(x => joueurDe(x)).find(x => x != null) : ctx.ctrl];
    /* Ce qu'on a révélé juste avant (Etali : les cartes exilées) se montre avec la question (js/jeu/jeuRevelations.js). */
    const rev = revelationPour(P, null), oui = [];
    for (const j of qui.filter(x => x != null)) {
      const r = yield question(P, j, 'oui', ['non', 'oui'], {texte: op.texte || msg('q.leFaire'), source: ctx.source, extra: {ops: [op], ...(rev ? {revelees: rev} : {})}});
      if (r === 1) oui.push(j);
    }
    /* Refuser un déclencheur facultatif (« you may … ») le saute en entier, comme Forge : sa suite ne se joue pas. */
    if (!oui.length) { if (op.declencheurFacultatif) ctx.coupe = op.chaine; return; }
    if (chacun) env.seuls = oui;
  }
  if (t.UnlessCost) {
    const paye = yield* paieUnlessForge(P, t, env);
    /* « If they do, you create a Lander » : la suite ne se joue que si le coût
       a été payé (`WhenPaid`), ou que s'il ne l'a pas été (`WhenNotPaid`). */
    if ((t.UnlessResolveSubs === 'WhenPaid' && !paye) || (t.UnlessResolveSubs === 'WhenNotPaid' && paye)) ctx.coupe = op.chaine;
    if (paye === (t.UnlessSwitched !== 'True')) return;
  }
  /* Oublier avant de retenir : « forget all other remembered ». */
  /* Un effet de masse qui filtre sur la mémoire (`Card.IsRemembered`) l'oublie lui-même, une fois ses objets trouvés (js/forge/cartes/forgeInstantsE.js). */
  /* Un effet qui déplace la mémoire elle-même (`Defined$ Remembered`, Revival Experiment) la lit d'abord : vidée avant, il ne
     trouverait plus rien. Il ne garde ensuite que ce qu'il a retenu en route (`RememberChanged`). */
  const oublie = t.ForgetOtherRemembered === 'True' || t.ForgetOtherTargets === 'True';
  const parmiRetenus = !api.oubliApres && (/IsRemembered/.test(t.ChangeType || '') || /IsRemembered/.test(t.Choices || ''));
  const litMemoire = oublie && t.ForgetOtherRemembered === 'True' && (/^Remembered/.test(t.Defined || '') || parmiRetenus);
  if (oublie && !litMemoire && !(api.oubliApres && /IsRemembered/.test(t.ChangeType || ''))) { ctx.memo.length = 0; ctx.memoJ.length = 0; }
  const memo0 = litMemoire ? ctx.memo.slice() : null;
  if (t.RememberObjects) forgeDefinis(P, t.RememberObjects, env).forEach(x => retiensForge(ctx, x));
  if (t.RememberTargets) ciblesForge(P, env, false).forEach(x => retiensForge(ctx, x));
  /* « Remember the destroyed / the damaged / the countered » : ce qui a
     quitté sa place, ou ce que l'effet a touché, se retient après coup. */
  const retenir = RETENIR_APRES.find(k => t[k] === 'True');
  const avant = retenir ? cibleOuDefinis(P, t, env) : null;
  /* Une carte choisie parmi les retenues (Shadow Kin) peut être retenue à nouveau : on note ce qui l'est en route, plutôt que de comparer deux listes. */
  const enRoute = ctx.retenusEnRoute;
  if (memo0) ctx.retenusEnRoute = new Set();
  yield* api.gen(P, t, env);
  if (memo0) { const garde = ctx.memo.filter(id => ctx.retenusEnRoute.has(id) || !memo0.includes(id)); ctx.retenusEnRoute = enRoute; ctx.memo.length = 0; ctx.memo.push(...garde); ctx.memoJ.length = 0; }
  if (retenir) avant.filter(x => x.j != null || retenir === 'RememberDamaged' || retenir === 'RememberControlled' || !obj(P, x.id) || obj(P, x.id).zone !== x.zone)
    .forEach(x => retiensForge(ctx, x));
}

OPS.forge = executeForge;

/* Les paramètres qui retiennent ce que l'effet a fait, jugés après lui. */
const RETENIR_APRES = ['RememberDestroyed', 'RememberCountered', 'RememberDamaged', 'RememberControlled'];
forgeSait('param', ...['Destroy', 'DestroyAll'].map(a => a + '.RememberDestroyed'), 'Counter.RememberCountered', 'DealDamage.RememberDamaged',
  'GainControl.RememberControlled', ...['ChangeZone', 'ChangeZoneAll', 'Destroy', 'Pump', 'PutCounter', 'Sacrifice', 'Effect', 'DealDamage', 'Draw']
  .flatMap(a => [a + '.ForgetOtherRemembered', a + '.ForgetOtherTargets']), 'ChangeZone.RememberLKI', 'ChangeZone.ForgetChanged',
  'Effect.ForgetOnCast', 'Effect.ForgetCounter', 'CopyPermanent.RememberTokens');

/* Les objets qu'un effet touche : ses cibles, ou ce que `Defined$` désigne,
   ou — pour un effet de masse — ce qui répond à `ValidCards$`. */
function cibleOuDefinis(P, t, env) {
  if (t.AllValid && forgeApi(t) === 'GainControl') return objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.AllValid, env.src, env.ctrl, env));
  if (env.op.slot != null) return avecDefinisEnPlus(P, t, env, ciblesForge(P, env, false).slice());
  if (t.ValidCards) return objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.ValidCards, env.src, env.ctrl, env));
  return forgeDefinis(P, t.Defined || 'Self', env).slice();
}
