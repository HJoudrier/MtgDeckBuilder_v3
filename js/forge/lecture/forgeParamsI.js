/* =====================================================================
   js/forge/lecture/forgeParamsI.js — Des paramètres d'effet de plus, et le leurre choisi

   Lot F180.
   - `Pump | ValidCard$ Card.Self` sans cible ni `Defined$` : la carte se
     pompe elle-même (Lightning Mare) ;
   - `Effect | AtEOT$ Exile` : la source part à la prochaine étape de fin
     (Dark Maze, « exile it at the beginning of the next end step ») ;
   - `DigUntil | Attacking$ True` : la carte trouvée entre en attaquant
     (Fireflux Squad) ;
   - `ChangeZone | AttachedToPlayer$` : une Malédiction qui arrive enchante
     le joueur désigné (Bitterheart Witch, Lynde) ;
   - `K:MustBeBlockedByAll:<filtre>` : seules les créatures du filtre qui
     peuvent le bloquer le font (Marble Priest : les Murs) ;
   - `Sacrifice | Mode$ TgtChoose` : chaque joueur choisit ce qu'il
     sacrifie, ce qu'il faisait déjà.
   ===================================================================== */

capaciteForge = (g => function (def, face, t, jetons) {
  if (forgeApi(t) !== 'Pump' || t.ValidCard !== 'Card.Self' || t.Defined || t.ValidTgts) return g(def, face, t, jetons);
  const {ValidCard, ...reste} = t;
  return g(def, face, {...reste, Defined: 'Self'}, jetons);
})(capaciteForge);
forgeSait('param', 'Pump.ValidCard');

/* La source de l'effet, si elle est au champ, part à l'étape de fin. */
etendEffet('Effect', ['AtEOT'], null, function* (P, t, env) {
  if (t.AtEOT && env.src && !env.src.lki) finEtapeForge([env.src], t.AtEOT);
});

etendEffet('DigUntil', ['Attacking'], null, function* (P, t, env, touches, nouveaux) {
  if (t.Attacking) for (const o of nouveaux) yield* entreContre(P, o, t.Attacking, env);
});

etendEffet('ChangeZone', ['AttachedToPlayer'], null, function* (P, t, env, touches, nouveaux) {
  if (!t.AttachedToPlayer) return;
  const j = forgeDefinis(P, t.AttachedToPlayer, env).map(x => joueurDe(x)).find(x => x != null);
  if (j == null) return;
  nouveaux.filter(o => o.def.aura).forEach(o => { o.att = null; o.attJoueur = j; P.ver++; });
});

forgeValeurs('Sacrifice.Mode', ['TgtChoose']);
forgeSait('param', 'Sacrifice.Mode');

/* « All Walls able to block CARDNAME do so » : le leurre, réservé à ce que le filtre admet. */
motCleForge = (g => function (def, k, face, jetons) {
  const m = /^MustBeBlockedByAll:([^:]+)(?::.*)?$/.exec(k);
  if (!m) return g(def, k, face, jetons);
  def.params.leurreFiltre = m[1];
  return true;
})(motCleForge);
forgeSait('kw', 'MustBeBlockedByAll');

bloqueursImposes = (g => function (P, atts, blqs, pose) {
  g(P, atts, blqs, pose);
  const cb = P.combat;
  atts.filter(a => obj(P, a) && obj(P, a).def.params.leurreFiltre).forEach(a => {
    const o = obj(P, a), f = o.def.params.leurreFiltre;
    blqs.forEach(b => {
      const x = obj(P, b);
      if (!cb.bloqueurs.has(b) && peutBloquer(P, x, o) && forgeValideObjet(P, x, f, o, o.ctrl, {src: o, ctrl: o.ctrl})) pose(b, a);
    });
  });
})(bloqueursImposes);
