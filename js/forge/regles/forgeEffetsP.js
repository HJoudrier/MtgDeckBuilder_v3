/* =====================================================================
   js/forge/regles/forgeEffetsP.js — Des effets et des filtres de plus, pour EDHREC

   Lot F118.
   - **Boast** (Fearless Liberator, Sigurd) : une capacité qui ne s'active
     qu'une fois par tour, si la créature a attaqué ce tour ;
   - **`Animate | HiddenKeywords`** (Opportunistic Dragon) : « can't attack or
     block » s'accorde comme une statique à l'animation ;
   - **le monarque au début du tour** (Knights of the Black Rose) : retenu à
     son premier changement du tour ;
   - **filtres** : `CanEnchantSource`, `doesNotShareNameWith` (Light-Paws),
     `sharesCardTypeWith ValidExile` (Cemetery Gatekeeper) ;
   - des paramètres que le moteur lit déjà par défaut : `Pump | CounterNum`
     et `ChangeZone | ChoiceZone, Amount` (la valeur imprimée est la valeur
     de départ), `BecomeMonarch | Static`.
   ===================================================================== */

forgeSait('param', 'Token.Boast', 'AddOrRemoveCounter.Boast', 'Pump.CounterNum', 'ChangeZone.ChoiceZone', 'ChangeZone.Amount', 'BecomeMonarch.Static',
  'Animate.HiddenKeywords', 'Charm.Random');

/* —— Boast ———————————————————————————————————————————————————— */

FORGE_CONDITIONS.Boast = (P, env) => !!env.src && env.src.attaqueTour === P.tour;
capaciteForge = (g => function (def, face, t, jetons) {
  if (t.Boast !== 'True' || t.Activation) return g(def, face, t, jetons);
  return g(def, face, {...t, ActivationLimit: '1', Activation: 'Boast'}, jetons);
})(capaciteForge);

/* —— Des mots cachés accordés par une animation ————————————————————————— */

animeForge = (g => function (P, objets, t, env) {
  g(P, objets, t, env);
  if (!t.HiddenKeywords || !/can't attack or block\./.test(t.HiddenKeywords)) return;
  const s = statiqueForge(env.op.face, forgeTable("Mode$ CantAttack,CantBlock | ValidCard$ Card.Self"), env.op.jetons);
  if (!s) return;
  objets.filter(o => o && o.j == null && o.zone === 'champ' && !o.lki && o.anime && o.anime.length).forEach(o => {
    const a = o.anime[o.anime.length - 1];
    a.statiques = [...(a.statiques || []), s];
  });
  P.ver++;
})(animeForge);

/* —— Le monarque quand le tour a commencé ————————————————————————————— */

noteHistorique = (g => function (P, e) {
  if (e.t === 'monarque' && (!P.monarqueDebut || P.monarqueDebut.tour !== P.tour)) P.monarqueDebut = {tour: P.tour, j: e.avant};
  g(P, e);
})(noteHistorique);

/* —— Les filtres ———————————————————————————————————————————————— */

forgeSait('filtre', 'CanEnchantSource', 'doesNotShareNameWith Aura.YouCtrl', 'sharesCardTypeWith ValidExile Card.ExiledWithSource');
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if (p === 'CanEnchantSource') return !!P && !!src && src.zone === 'champ' && !!o.def.aura && correspondBase(P, src, o.def.aura, o, o.ctrl);
  if ((m = /^doesNotShareNameWith (.+)$/.exec(p))) return !objetsZone(P, 'champ').some(x => x.def.nom === o.def.nom && forgeValideObjet(P, x, m[1], src, ctrl, env));
  if ((m = /^sharesCardTypeWith ValidExile (.+)$/.exec(p)))
    return P.joueurs.some(J => J.exil.some(id => { const x = obj(P, id); return !!x && x.id !== o.id && forgeValideObjet(P, x, m[1], src, ctrl, env) && x.def.types.some(ty => o.def.types.includes(ty)); }));
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
