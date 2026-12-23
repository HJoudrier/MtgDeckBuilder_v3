/* =====================================================================
   js/forge/lecture/forgeFiltresI.js — Les filtres que la couverture tenait et que rien
   ne jugeait

   La couverture range un filtre sous sa famille : `counters_GEX_CHARGE`
   passait pour `counters_GE20_CHARGE`, `TopLibrary_Creature` pour
   `TopLibrary`. La carte s'annonçait complète, et le filtre, inconnu de
   `propObjet()`, répondait toujours non : Darksteel Reactor ne gagnait
   jamais, Kraven the Hunter ne piochait jamais.

   Deux tables jugent les propriétés d'un joueur — celle des filtres
   (`proprieteJoueurEtendue()`) et celle des comptes
   (`aProprieteJoueur()`, `HasPropertyX`). Ce que l'une ignore, l'autre le
   sait souvent : la première demande maintenant à la seconde.
   ===================================================================== */

const SEUIL_MARQUEURS = /^counters_(GE|LE|GT|LT|EQ|NE)([A-Z]\w*?)?_(\w+)$/;
const VITESSE_MAX = 4;

/* « That shares a color with the sacrificed creature », « with the same name as a card exiled with ~ » : le second terme est
   toujours une désignation, que `forgeDefinis()` sait lire — inutile d'en nommer chaque combinaison. */
const PARTAGE_DEUX = {
  SharesColor: (P, o, c, x) => (x.lki ? x.couleurs || x.def.couleurs : car(P, x).couleurs).some(k => c.couleurs.includes(k)),
  SharesCMC: (P, o, c, x) => mvDe(x) === mvDe(o),
  sharesOwner: (P, o, c, x) => x.prop === o.prop,
  sharesController: (P, o, c, x) => x.ctrl === o.ctrl,
  sharesName: (P, o, c, x) => x.def.nom === o.def.nom
};

/* Le défenseur qu'attaque une créature retenue par la capacité en cours. */
function defenseursDesRetenus(P, env) {
  const ids = ((env && env.ctx && env.ctx.memo) || []), atts = P.combat ? P.combat.attaquants : null;
  return atts ? ids.filter(id => atts.has(id)).map(id => defenseurDe(P, atts.get(id))) : [];
}

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const r = g(P, o, p, c, src, ctrl, env);
  if (r !== undefined || !P) return r;
  let m;
  /* Le seuil est un X du script ; absent (`counters_GE_M1M1`), il vaut un. */
  if ((m = SEUIL_MARQUEURS.exec(p))) {
    const n = !m[2] ? 1 : env ? forgeNombre(P, m[2], env) : src && src.xAnnonce != null ? src.xAnnonce : null;
    return n != null && compareForge((o.marq || {})[genreMarqueur(m[3])] || 0, m[1], n);
  }
  /* « The topmost creature card in your library » : la première de ce genre, sous d'autres cartes s'il le faut. */
  if ((m = /^TopLibrary_(\w+)$/.exec(p))) {
    if (o.zone !== 'bibliotheque') return false;
    const B = P.joueurs[o.prop].bibliotheque;
    for (let i = B.length - 1; i >= 0; i--) if (forgeValideObjet(P, obj(P, B[i]), m[1], src, ctrl, null, true)) return B[i] === o.id;
    return false;
  }
  if ((m = /^AttachedByValid (.+)$/.exec(p))) return P.champ.some(id => { const a = obj(P, id); return a.att === o.id && forgeValideObjet(P, a, m[1], src, ctrl, env); });
  if ((m = /^(!?)(SharesColor|SharesCMC|sharesOwner|sharesController|sharesName|doesNotShareName)With (\w+)$/.exec(p)) && env) {
    const l = forgeDefinis(P, m[3], {...env, src: src || env.src}).filter(x => x && x.j == null && x.def && x.id !== o.id);
    return m[2] === 'doesNotShareName' ? !l.some(x => x.def.nom === o.def.nom) : l.some(x => PARTAGE_DEUX[m[2]](P, o, c, x));
  }
  /* « Attacking a player » : le joueur, non son arpenteur ni sa bataille. */
  if ((m = /^attacking (Player(?:\..+)?)$/.exec(p))) { const d = P.combat && P.combat.attaquants.get(o.id); return !!d && d.id == null && d.j != null && forgeValideJoueur(P, d.j, m[1], ctrl, env); }
  switch (p) {
    case 'DefenderCtrlForRemembered': return defenseursDesRetenus(P, env).includes(o.ctrl);
    case 'EnchantedPlayerCtr': return !!src && src.attJoueur != null && (o.zone === 'champ' || o.zone === 'pile' || o.lki ? o.ctrl : o.prop) === src.attJoueur;
    case 'EquippedByEnchanted': { const e = src && src.att != null ? obj(P, src.att) : null; return !!e && e.att === o.id; }
    /* Une créature morte se compare à celles qui restent à son contrôleur. */
    case 'greatestPowerControlledByCardController': return c.types.includes('creature') && !champDe(P, o.ctrl).some(x => x.id !== o.id && estCreature(x) && car(P, x).force > c.force);
    case 'hasKeywordPhasing': return !!(o.def.params && o.def.params.phasing);
    case 'DamagedBy Enchanted': return !!src && src.att != null && o.blesseTour === P.tour && (o.blessePar || []).includes(src.att);
    /* Les créatures qui ont blessé la source ce tour (Brine Hag). */
    case 'Damaged': return !!src && (histoire(P).coups || []).some(x => x.src === o.id && x.id === src.id);
    case 'tokenCreated': return !!o.jeton;
    /* « Other than Animal Friend » : la capacité est prêtée à l'hôte, l'aura qui la prête ne se compte pas. */
    case 'NotDefinedOriginalHost': return !(env && env.op && env.op.face && env.op.face.nom === o.def.nom && aAideHote(P, o, src));
    /* « Three or more creature cards above it » : plus haut dans le même cimetière. */
    case 'Above': { const Z = src && o.zone === 'cimetiere' && o.prop === src.prop ? P.joueurs[o.prop].cimetiere : null; return !!Z && Z.includes(src.id) && Z.indexOf(o.id) > Z.indexOf(src.id); }
  }
  return undefined;
})(proprieteDesignee);

/* L'attache est-elle la seule de son nom sur l'hôte, ou la première ? Une seule des deux Animal Friend se tait. */
function aAideHote(P, o, hote) {
  const l = hote ? P.champ.map(id => obj(P, id)).filter(a => a.att === hote.id && a.def.nom === o.def.nom) : [];
  return l.length > 0 && l[0].id === o.id;
}

/* —— Les joueurs ————————————————————————————————————————————————————————————— */

/* « Each player who doesn't have max speed », « target player dealt damage this turn ». */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (g(P, j, p, ctrl, env)) return true;
  const non = p[0] === '!', q = non ? p.slice(1) : p, e = (env && env.ctx && env.ctx.evt) || {};
  let r = null, m;
  if (q === 'MaxSpeed') r = (P.joueurs[j].vitesse || 0) >= VITESSE_MAX;
  else if (q === 'IsTriggerRemembered') r = ((env && env.ctx && env.ctx.memoJ) || []).includes(j);
  else if (q === 'attackedBySourceThisCombat' || q === 'attackedBySourceThisTurn') {
    const s = env && env.src, d = s && P.combat && P.combat.attaquants.get(s.id);
    r = q === 'attackedBySourceThisCombat' ? !!d && defenseurDe(P, d) === j : !!s && !!s.cibleTour && s.cibleTour.tour === P.tour && s.cibleTour.l.includes(j);
  }
  else if (q === 'TriggeredTarget') r = e.joueur === j;
  else if ((m = /^controlsCreature\.(.+)$/.exec(q))) r = champDe(P, j).some(o => estCreature(o) && forgeValideObjet(P, o, 'Creature.' + m[1], env && env.src, ctrl, env));
  else if (/^\w+$/.test(q)) r = aProprieteJoueur(P, j, q, {ctx: {memo: [], memoJ: [], cibles: []}, ...(env || {}), ctrl});
  return r == null ? false : !!r !== non;
})(proprieteJoueurEtendue);

/* —— The Pandorica ———————————————————————————————————————————————————————————— */

/* « It can't phase in for as long as ~ remains tapped » : l'entrée déphasée est fixe, et rentre au dégagement de son hôte
   comme à son départ — `ForgetOnPhasedIn$` seul la rendait au dégagement de son contrôleur. */
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  const avant = new Map((P.horsPhase || []).map(x => [x.id, x.hote]));
  yield* g(P, t, env);
  if (t.ForgetOnPhasedIn !== 'True' || !/CantPhaseIn/.test(t.StaticAbilities || '')) return;
  for (const e of (P.horsPhase || [])) if (e.hote != null && e.hote !== avant.get(e.id)) { e.fixe = true; e.auDegagement = true; }
})(FORGE_API.Effect.gen);
emet = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'degage' || !P.horsPhase || !P.horsPhase.some(x => x.auDegagement && x.hote === e.id)) return;
  hotePartObjets(P, e.id);
})(emet);

/* —— Tous les déphasés à la fois ————————————————————————————————————————————————— */

/* Time and Tide : ce qui est dehors rentre pendant que ce qui a le déphasage sort — jugés ensemble, avant de rien bouger. */
FORGE_API.Phases.gen = (g => function* (P, t, env) {
  if (t.PhaseInOrOut !== 'True' || !/phasedOutCreature/.test(t.AllValid || '')) return yield* g(P, t, env);
  const rentrent = (P.horsPhase || []).filter(x => { const o = obj(P, x.id); return o && (estCreature(o) || (P.horsPhase || []).some(h => h.id === o.att && obj(P, h.id) && estCreature(obj(P, h.id)))); });
  const reste = String(t.AllValid).split(',').filter(x => !/phasedOutCreature/.test(x)).join(',');
  if (reste) yield* g(P, {...t, PhaseInOrOut: undefined, AllValid: reste}, env);
  for (const x of rentrent) if (obj(P, x.id) && !P.champ.includes(x.id)) P.champ.push(x.id);
  P.horsPhase = (P.horsPhase || []).filter(x => !rentrent.includes(x)); P.ver++;
})(FORGE_API.Phases.gen);
