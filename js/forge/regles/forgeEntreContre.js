/* =====================================================================
   js/forge/regles/forgeEntreContre.js — Entrer « attaquant ce joueur »

   `TokenAttacking$ RememberedPlayer`, `Attacking$ TriggeredDefender`… : le
   jeton d'Adeline attaque l'adversaire pour lequel il vient, ou un
   planeswalker à lui ; l'ange de Kaalia, l'adversaire attaqué. On ne lisait
   que `True` : ces créatures entraient engagées et restaient à l'arrière.
   ===================================================================== */

function* entreContre(P, o, v, env) {
  if (v === 'True') return entreAttaquant(P, o, env);
  if (!P.combat || !o || o.zone !== 'champ' || P.actif !== o.ctrl) return;
  const l = [];
  for (const m of v.split(' & ')) {
    const w = m.trim(), d = w === 'DefendingPlayer' ? forgeDefinis(P, 'TriggeredDefendingPlayer', env) : forgeDefinis(P, w, env);
    d.forEach(x => {
      if (x.j != null ? x.j !== o.ctrl && !P.joueurs[x.j].elimine : x.zone === 'champ' && !x.lki && x.ctrl !== o.ctrl && x.def.types.includes('planeswalker')) l.push(x);
    });
  }
  if (!l.length) return;
  const i = l.length > 1 ? yield* choisitUn(P, o.ctrl, l.map(x => x.j != null ? P.joueurs[x.j].nom : x.def.nom), msg('q.queAttaque', {carte: o.def.nom}), 0, env.ctx.source) : 0;
  const d = l[i] || l[0];
  o.engage = true;
  P.combat.attaquants.set(o.id, d.j != null ? {j: d.j} : {pw: d.id});
  P.ver++;
}

/* Ce qui est attaché à un objet ; pour un état connu, ce qui l'était quand il est parti. */
function attachesDe(P, o) {
  if (!P) return [];
  if (o.lki) return (o.attaches || []).map(id => obj(P, suit(P, id)) || P.lkis.get(id)).filter(Boolean);
  return P.champ.map(id => obj(P, id)).filter(a => a.att === o.id);
}
