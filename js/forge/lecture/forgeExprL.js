/* =====================================================================
   js/forge/lecture/forgeExprL.js — Des quantités et des joueurs qu'on lisait à zéro

   Lot F344. Une revue de chaque formule des cartes dites complètes a relevé
   celles que le moteur ne savait pas lire : il rendait zéro, ou personne, et
   la carte se jouait sans effet. Un tiers arrondi au-dessus (Pox), les sorts
   d'un joueur ce tour (Angelic Arbiter), l'autre joueur que celui du
   déclencheur (Rivalry), le nombre de types d'une créature (Embiggen)…
   Les opérations de plus sont dans js/forge/lecture/forgeExpr.js, les groupes de joueurs
   dans js/forge/lecture/forgeExprD.js.
   ===================================================================== */

/* Les joueurs que l'attaque du moment vise. */
const joueursAttaques = P => new Set(P.combat ? [...P.combat.attaquants.values()].map(d => defenseurDe(P, d)).filter(j => j != null) : []);

exprEtendue = (g => function (P, tete, q, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || {}, src = env.src;
  let k;
  if (tete === 'Targeted' || tete === 'TargetedPlayer') {
    const cs = [].concat(...(ctx.cibles || []));
    if (q === 'Amount') return cs.filter(c => (c && typeof c === 'object' && c.j != null) === (tete === 'TargetedPlayer') || tete === 'Targeted').length;
    /* « +1/+1 for each supertype, card type, and subtype it has » (Embiggen). */
    if (q === 'AllTypes') { const o = cibleForge(P, env, false), c = o && o.j == null && (o.lki ? o : o.zone === 'champ' ? car(P, o) : o.def); return c ? (c.supers || []).length + c.types.length + (c.sousTypes || []).length : 0; }
  }
  if (tete === 'TriggeredPlayersDefenders' && q === 'Amount') return joueursAttaques(P).size;
  /* La zone d'où vient la carte du déclencheur (Fblthp, venu de la bibliothèque). */
  if (tete === 'TriggeredCardLKI' && (k = /^Valid Card\.inZone(\w+)$/.exec(q))) return ZONES_FORGE[k[1]] === evt.de ? 1 : 0;
  /* L'aura lit l'endurance d'avant ses propres effets : la lire après tournerait en rond (Snowblind). */
  if (tete === 'Enchanted' && q === 'CardToughness') { const h = src && src.att != null ? obj(P, src.att) : null; return h ? caracsJugees(P, h, true).endurance || 0 : 0; }
  return g(P, tete, q, env);
})(exprEtendue);

definisEtendus = (g => function (P, v, env) {
  const evt = (env.ctx || {}).evt || {}, src = env.src;
  let m;
  if (v === 'NonTriggeredPlayer') { const l = forgeDefinis(P, 'TriggeredPlayer', env).map(x => x.j); return vivants(P).filter(J => !l.includes(J.i)).map(J => ({j: J.i})); }
  if (v === 'NonTriggeredTarget') { const c = evt.cible, vise = c && c.j != null ? c.j : evt.joueur; return vivants(P).filter(J => J.i !== vise).map(J => ({j: J.i})); }
  if (v === 'EnchantedController.!isMonarch') { const h = src && src.att != null ? obj(P, src.att) : null; return h && P.monarque !== h.ctrl ? [{j: h.ctrl}] : []; }
  /* « A player who was dealt combat damage by three or more Pirates this turn » (Admiral Beckett Brass) : le filtre dans le filtre se lit d'un bloc. */
  if ((m = /^(Player|Opponent)\.(wasDealtCombatDamageThisTurnBy \S+ (?:GE|LE|GT|LT|EQ|NE)\d+)$/.exec(v))) return vivants(P).filter(J => (m[1] === 'Player' || J.i !== env.ctrl) && aProprieteJoueur(P, J.i, m[2], env)).map(J => ({j: J.i}));
  if ((m = /^ReplacedNewCard(?:\.(\w+))?$/.exec(v))) return forgeDefinis(P, 'ReplacedCard', env).filter(o => o && o.j == null && (!m[1] || forgeValideObjet(P, o, m[1], src, env.ctrl, env)));
  return g(P, v, env);
})(definisEtendus);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'castSpellThisTurn') return (P.joueurs[j].sortsTour || []).length > 0;
  /* « Controlled by target player's opponents » (Portal Manipulator) : le joueur choisi à l'emplacement d'avant. */
  if (p === 'OpponentOf ParentTarget') { const js = [].concat(...(((env || {}).ctx || {}).cibles || [])).filter(c => c && typeof c === 'object' && c.j != null); return js.length > 0 && js[js.length - 1].j !== j; }
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

forgeSait('expr', 'Targeted$Amount', 'TargetedPlayer$Amount', 'Targeted$AllTypes', 'TriggeredPlayersDefenders$Amount', 'Enchanted$CardToughness');
forgeSait('defini', 'NonTriggeredPlayer', 'EnchantedController.!isMonarch', 'ReplacedNewCard');
forgeSait('filtre', 'castSpellThisTurn', 'OpponentOf ParentTarget');
