/* =====================================================================
   js/forge/regles/forgeViesEchangees.js — Un total de vie qu'on fixe

   Lot F352. Fixer ou échanger un total de vie, c'est gagner ou perdre la différence (règles 119.5 et 701.10c) :
   les déclencheurs doivent l'entendre, et qui ne peut pas gagner de vie n'en gagne pas. L'échange avec un seul
   joueur ciblé (Mirror Universe, Magus of the Mirror) se fait avec celui qui contrôle l'effet.
   ===================================================================== */

function fixeVie(P, j, n) {
  const d = n - P.joueurs[j].vie;
  if (d > 0) return gagneVie(P, j, d);
  const k = d < 0 ? vieReduite(P, j, -d, false) : 0;
  if (k > 0) { P.joueurs[j].vie -= k; P.ver++; emet(P, {t: 'perteVie', joueur: j, n: k}); }
}

FORGE_API.SetLife.gen = (g => function* (P, t, env) {
  if (t.PlayerChoices || t.Redistribute) return yield* g(P, t, env);
  const n = forgeNombre(P, t.LifeAmount || 0, env);
  joueursForge(P, t, env).forEach(j => fixeVie(P, j, n));
})(FORGE_API.SetLife.gen);

FORGE_API.ExchangeLife.gen = function* (P, t, env) {
  const l = ciblesForge(P, env, false).filter(x => x && x.j != null).map(x => x.j), [a, b] = l.length === 1 ? [env.ctrl, l[0]] : l;
  if (a == null || b == null || a === b) return;
  const va = P.joueurs[a].vie, vb = P.joueurs[b].vie;
  /* Un échange se fait entier ou pas du tout : qui devrait gagner et ne le peut pas l'empêche (règle 119.8). */
  if (va === vb || vieBloquee(P, va < vb ? a : b)) return;
  fixeVie(P, a, vb); fixeVie(P, b, va);
  if (t.RememberDifference === 'True') env.ctx.nombre = va - vb;
  if (t.RememberOwnLoss === 'True') env.ctx.nombre = Math.max(0, va - vb);
  jn(P, 'jn.echangentVie', {a: P.joueurs[a].nom, b: P.joueurs[b].nom});
};
forgeSait('param', 'ExchangeLife.RememberOwnLoss');
