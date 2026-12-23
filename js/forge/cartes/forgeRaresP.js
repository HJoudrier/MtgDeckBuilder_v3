/* =====================================================================
   js/forge/cartes/forgeRaresP.js — Les règles du jeu qu'un permanent change

   Lot F345. Des statiques qui ne touchent pas une carte mais une règle :
   - `CantBeSuspected` (Airtight Alibi), `CantBecomeMonarch` (Jared
     Carthalion, True Heir), `BlockTapped` (Masako the Humorless) ;
   - `ColorlessDamageSource` (Ghostly Flame) et `InfectDamage` (Phyrexian
     Unlife) : la source d'un dégât, telle que ces permanents la montrent ;
   - `FlipCoinDoubler` (Krark's Thumb) : deux pièces, on garde la bonne ;
   - `ReverseTurnOrder` (Aeon Engine) : le sens du tour ;
   - `Regeneration` (Clergy, Knight of the Holy Nimbus) : la destruction
     qui devient une régénération ;
   - `RelativeToSource$` (Well-Laid Plans) ; la vie gagnée par un sort
     (Firesong and Sunspeaker, Rain of Gore) ; les joueurs les mieux
     pourvus (Damping Engine, Sokenzan Renegade).
   ===================================================================== */

forgeStatique('CantBeSuspected', ['ValidCard'], () => {});
FORGE_API.AlterAttribute.gen = (g => function* (P, t, env) {
  const avant = new Set(P.champ.filter(id => obj(P, id).suspect));
  yield* g(P, t, env);
  if (t.Attributes !== 'Suspected' || t.Activate === 'False') return;
  P.champ.map(id => obj(P, id)).filter(o => o.suspect && !avant.has(o.id) && statiqueQui(P, 'CantBeSuspected', (s, src, e) => objetOuRien(P, o, s.ValidCard, src, e)))
    .forEach(o => { o.suspect = false; P.ver++; });
})(FORGE_API.AlterAttribute.gen);

forgeStatique('CantBecomeMonarch', ['ValidPlayer'], () => {});
/* Lue aussi quand la couronne se prend au combat (js/jeu/jeuHistorique.js). */
function peutRegner(P, j) { return !statiqueQui(P, 'CantBecomeMonarch', (t, src, env) => joueurStatique(P, j, t.ValidPlayer, src, env)); }
FORGE_API.BecomeMonarch.gen = (g => function* (P, t, env) {
  const j = joueursForge(P, t, env)[0];
  if (j == null || peutRegner(P, j)) yield* g(P, t, env);
})(FORGE_API.BecomeMonarch.gen);

/* —— Bloquer engagé ——————————————————————————————————————————————————————— */

forgeStatique('BlockTapped', ['ValidCard'], () => {});
function bloqueEngage(P, o) { return !!statiqueQui(P, 'BlockTapped', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)); }
peutBloquer = (g => function (P, b, a) {
  if (!b.engage || !bloqueEngage(P, b)) return g(P, b, a);
  b.engage = false;
  try { return g(P, b, a); } finally { b.engage = true; }
})(peutBloquer);

/* —— La source d'un dégât, sous un autre jour ————————————————————————————————— */

forgeStatique('ColorlessDamageSource', ['ValidCard'], () => {});
forgeStatique('InfectDamage', ['ValidTarget'], () => {});
/* « Black and/or red permanents and spells » : la tête `Spell` d'un filtre désigne ici ce qui est sur la pile. */
function sourceIncolore(P, src) {
  return !!statiqueQui(P, 'ColorlessDamageSource', (t, s, env) => objetOuRien(P, src, t.ValidCard.replace(/\bSpell\./g, 'Card.'), s, env));
}
infligeDegats = (g => function (P, src, cible, n, combat, ...r) {
  if (n > 0 && src && src.def && !src.lki) {
    const terne = sourceIncolore(P, src);
    const infecte = cible && cible.j != null && !!statiqueQui(P, 'InfectDamage', (t, s, env) => joueurStatique(P, cible.j, t.ValidTarget, s, env));
    if (terne || infecte) {
      const c = caracsJugees(P, src), vue = {...src, types: c.types, sousTypes: c.sousTypes, supers: c.supers, force: c.force, endurance: c.endurance,
        couleurs: terne ? [] : c.couleurs, mots: c.mots | (infecte ? MOT.INFECTION : 0), lki: true};
      return g(P, vue, cible, n, combat, ...r);
    }
  }
  return g(P, src, cible, n, combat, ...r);
})(infligeDegats);

/* —— La pièce qu'on lance deux fois ————————————————————————————————————————— */

forgeStatique('FlipCoinDoubler', ['ValidPlayer'], () => {});
/* La pièce gardée est la bonne dès qu'une des deux l'est : personne n'a d'intérêt à la perdre. Chaque pouce double encore. */
function pieceGagnee(P, j) {
  const n = statiquesMode(P, 'FlipCoinDoubler').filter(x => joueurStatique(P, j, x.s.t.ValidPlayer, x.src, envStatique(x.src, x.s))).length;
  let gagne = false;
  for (let k = 0; k < 2 ** Math.min(n, 5); k++) gagne = entierHasard(P.rng, 2) === 0 || gagne;
  return gagne;
}

/* —— Le sens du tour ———————————————————————————————————————————————————————— */

forgeEffet('ReverseTurnOrder', [], function* (P) { P.sens = P.sens === -1 ? 1 : -1; jn(P, 'jn.sensInverse'); }, (t, op) => { op.op = 'forge'; op.hostile = false; });
suivantVivant = (g => function (P, i) {
  if (P.sens !== -1) return g(P, i);
  for (let k = 1; k <= P.nb; k++) { const j = (i - k + P.nb) % P.nb; if (!P.joueurs[j].elimine) return j; }
  return i;
})(suivantVivant);

/* —— Être détruit, et se régénérer —————————————————————————————————————————— */

/* « If ~ would be destroyed, regenerate it » : un bouclier posé juste avant la
   destruction, que « can't be regenerated » écarte comme les autres. */
formeRemplacementC = (g => function (face, r) {
  const w = r.Event === 'Destroy' && r.Regeneration === 'True' && r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'Regeneration' && w.Defined === 'ReplacedCard' && !w.SubAbility ? 'regenereAuLieu' : g(face, r);
})(formeRemplacementC);
detruitObjet = (g => function (P, o, sansRegen, ...reste) {
  if (o && o.zone === 'champ' && !o.lki && !(o.regen > 0) && remplacementsEnJeu(P).some(({src, r}) => r.forme === 'regenereAuLieu' && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r))))
    regenere(P, [o]);
  return g(P, o, sansRegen, ...reste);
})(detruitObjet);
forgeSait('api', 'Regeneration');
forgeSait('param', 'Destroy.Regeneration');

/* —— Prévenir selon la source ———————————————————————————————————————————————— */

forgeSait('param', 'DamageDone.RelativeToSource');
/* « By another creature that shares a color with it » : la cible se juge comme si la source du dégât portait l'effet. */
function relatifALaSource(P, r, src, cible, env) {
  return !r.t.RelativeToSource || (cible.j == null && src.id !== cible.id && forgeValideObjet(P, cible, r.t.RelativeToSource, src, src.ctrl, {...env, src}));
}
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p !== 'SharesColorWith' || !P || !src) return g(P, o, p, c, src, ctrl, env);
  const cs = src.lki ? src : car(P, src);
  return (c.couleurs || []).some(k => (cs.couleurs || []).includes(k));
})(proprieteDesignee);
forgeSait('filtre', 'SharesColorWith');

/* —— La vie, et ce qui la donne ————————————————————————————————————————————— */

/* La source d'un gain de vie : celle de l'effet, ou celle du dégât qui lie la vie. */
function avecSourceDeVie(P, s, f) {
  const avant = P.sourceVie;
  P.sourceVie = s;
  try { return f(); } finally { P.sourceVie = avant; }
}
infligeUnePart = (g => function (P, src, ...r) { return avecSourceDeVie(P, {o: src, lien: true}, () => g(P, src, ...r)); })(infligeUnePart);
FORGE_API.GainLife.gen = (g => function* (P, t, env) {
  const avant = P.sourceVie;
  P.sourceVie = {o: env.src, ctrl: env.ctrl};
  try { yield* g(P, t, env); } finally { P.sourceVie = avant; }
})(FORGE_API.GainLife.gen);
emet = (g => function (P, e) {
  if (e.t === 'vie' && P.sourceVie && P.sourceVie.o && !e.srcVie) e.srcVie = P.sourceVie.o;
  return g(P, e);
})(emet);
FORGE_MODES.LifeGained = (g => function (P, t, e, s, env) {
  if (!g(P, t, e, s, env)) return false;
  if (!t.ValidSource) return true;
  return !!e.srcVie && (t.Spell !== 'True' || e.srcVie.zone !== 'champ') && forgeValideObjet(P, e.srcVie, t.ValidSource, s, s.ctrl, env);
})(FORGE_MODES.LifeGained);
forgeSait('param', 'LifeGained.ValidSource', 'LifeGained.Spell');
/* « If a spell or ability would cause its controller to gain life, that player loses that much life instead » (Rain of Gore). Le lien de vie n'est ni l'un ni l'autre. */
formeRemplacementC = (g => function (face, r) {
  const w = r.Event === 'GainLife' && r.SourceController === 'True' && r.ValidSource === 'SpellAbility' && r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  return w && w.DB === 'LoseLife' && w.Defined === 'ReplacedPlayer' && !w.SubAbility && face.svars[w.LifeAmount] === 'ReplaceCount$LifeGained' ? 'vieRetournee' : g(face, r);
})(formeRemplacementC);
gagneVie = (g => function (P, j, n) {
  const s = P.sourceVie;
  if (n > 0 && s && !s.lien && s.ctrl === j && !P.joueurs[j].elimine && remplacementsEnJeu(P).some(({r}) => r.forme === 'vieRetournee')) {
    const k = vieReduite(P, j, n, false);
    if (k > 0) { P.joueurs[j].vie -= k; emet(P, {t: 'perteVie', joueur: j, n: k}); }
    return;
  }
  return g(P, j, n);
})(gagneVie);
forgeSait('param', 'GainLife.ValidSource', 'GainLife.SourceController');

/* —— Le joueur le mieux pourvu ——————————————————————————————————————————————— */

/* « A player who controls more permanents than each other player » : seul en tête, sans quoi personne. */
const MIEUX_POURVU = {withMostPermanentInPlay: (P, j) => champDe(P, j).length, withMostCardsInHand: (P, j) => P.joueurs[j].main.length};
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const f = MIEUX_POURVU[p];
  return f ? vivants(P).every(J => J.i === j || f(P, j) > f(P, J.i)) : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
forgeSait('filtre', ...Object.keys(MIEUX_POURVU));
forgeSait('defini', 'Player.withMostCardsInHand');
definisEtendus = (g => function (P, v, env) {
  return v === 'Player.withMostCardsInHand' ? vivants(P).filter(J => proprieteJoueurEtendue(P, J.i, 'withMostCardsInHand', env.ctrl, env)).map(J => ({j: J.i})) : g(P, v, env);
})(definisEtendus);
conditionForge = (g => function (P, t, env) {
  if (t.APlayerHasMostCardsInHand === 'True' && !vivants(P).some(J => proprieteJoueurEtendue(P, J.i, 'withMostCardsInHand', env.ctrl, env))) return false;
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Phase.APlayerHasMostCardsInHand');
