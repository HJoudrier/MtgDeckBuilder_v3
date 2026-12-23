/* =====================================================================
   js/forge/regles/forgeEchanges.js — L'échange de contrôle, ses suites et sa cible évanouie

   Lot F119.
   - **`CantFizzle$ True`** (Gilded Drake : « This ability still resolves if
     its target becomes illegal ») : la pile ne contrecarre pas l'effet
     (js/jeu/jeuPile.js `resoudre()`), et l'échange qui n'a pas lieu laisse la
     suite — le sacrifice de la créature — se jouer ;
   - **`RememberExchanged$ True`** (Volatile Stormdrake) : la créature reprise
     est retenue, pour que la suite l'atteigne (« sacrifice that creature
     unless you pay… »).
   ===================================================================== */

forgeSait('param', 'ExchangeControl.CantFizzle', 'ExchangeControl.RememberExchanged');

/* Retenir ce qu'on a repris à l'adversaire : la cible que l'échange a fait passer sous notre contrôle. */
FORGE_API.ExchangeControl.gen = (g => function* (P, t, env) {
  const avant = t.RememberExchanged === 'True' ? ciblesForge(P, env, false).filter(o => o && o.j == null).map(o => ({o, ctrl: o.ctrl})) : [];
  yield* g(P, t, env);
  avant.filter(x => x.ctrl !== x.o.ctrl && x.o.ctrl === env.ctrl).forEach(x => retiensForge(env.ctx, x.o.id));
})(FORGE_API.ExchangeControl.gen);
