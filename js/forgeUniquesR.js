/* =====================================================================
   js/forgeUniquesR.js — D'autres tournures rares, suite de js/forgeUniquesQ.js

   Lot F254 :
   - les Defilers : « as an additional cost to cast green permanent spells,
     you may pay 2 life. Those spells cost {G} less » — une façon de lancer
     de plus, accordée depuis le champ ;
   - exiler un sort de la pile en guise de coût (Nivmagus Elemental,
     Dragon's Approach).
   ===================================================================== */

/* —— Les Defilers ——————————————————————————————————————————————————————— */

/* La statique d'un permanent (`Activator$ You | ReduceColor$ G`) et non
   celle du sort lui-même : le coût facultatif de base ne la voit pas. Elle
   ne retire qu'un symbole de la couleur — jamais du générique —, d'où rien
   à offrir à un sort qui n'en porte pas. */
const profaneTenable = t => t.Activator === 'You' && /^[WUBRG]$/.test(t.ReduceColor || '') && t.ValidSA === 'Spell' && /^PayLife<\d+>$/.test(t.Cost || '') && !!t.ValidCard;
statiqueTenable = (g => function (t) { return t.Mode === 'OptionalCost' && t.Activator ? profaneTenable(t) : g(t); })(statiqueTenable);
forgeSait('param', 'OptionalCost.Activator', 'OptionalCost.ReduceColor');
variantesOptionnelles = (g => function (P, j, o, depuis, essaie) {
  const siennes = o.def.statiques.filter(s => !(s.s === 'forge' && s.t.Activator));
  g(P, j, siennes.length === o.def.statiques.length ? o : {...o, def: {...o.def, statiques: siennes}}, depuis, essaie);
  for (const x of statiquesMode(P, 'OptionalCost')) {
    const t = x.s.t, env = envStatique(x.src, x.s);
    if (!t.Activator || x.src.ctrl !== j || !objetOuRien(P, o, t.ValidCard, x.src, env) || !conditionForge(P, t, env)) continue;
    const base = coutSort(P, j, o, depuis);
    if (!((base.couleurs || {})[t.ReduceColor] > 0)) continue;
    essaie('profane', moinsMana(base, {couleurs: {[t.ReduceColor]: 1}, generique: 0}), fusionAutres(o.def.coutSup, autresCout(coutForge(t.Cost).cout)));
  }
})(variantesOptionnelles);

/* —— Exiler un sort de la pile, en guise de coût ——————————————————————————— */

/* `ExileFromStack<1/Spell.Instant+YouCtrl;Spell.Sorcery+YouCtrl/…>`
   (Nivmagus Elemental, Synthesis Pod) : un sort qu'on contrôle quitte la
   pile pour l'exil ; il ne se résoudra pas. Le coût garde la carte exilée
   (`coutPaye.exiles`) pour `Exiled$CardManaCost`. Le sort qui se résout
   peut s'exiler lui-même (`Card.Self`, Dragon's Approach) : il ira en exil
   au lieu du cimetière. */
COUTS_B.ExileFromStack = (c, n, p) => n === 1 && !!p[1] &&
  (p[1] === 'Card.Self' ? (c.exilePileSoi = true) : !/Self/.test(p[1]) && !!(c.exilePile = {n, valides: p[1].split(';')}));
CHAMPS_COUTS_B.push('exilePile', 'exilePileSoi');
forgeSait('cout', 'ExileFromStack');
const sortsExilables = (P, j, o, c) => P.pile.filter(it => it.sort && it.ctrl === j && obj(P, it.id) && it.id !== o.id &&
  c.exilePile.valides.some(v => forgeValideObjet(P, obj(P, it.id), v, o, j, null, true))).map(it => it.id);
coutAutrePossibleB = (g => function (P, j, o, c) {
  return (!c.exilePile || sortsExilables(P, j, o, c).length >= c.exilePile.n) && (!c.exilePileSoi || o.zone === 'pile') && g(P, j, o, c);
})(coutAutrePossibleB);
paieAutreB = (g => function* (P, j, o, c) {
  if (c.exilePileSoi && o.zone === 'pile') o.exilApres = true;
  if (c.exilePile) {
    const pris = yield* choisitCartes(P, j, sortsExilables(P, j, o, c), c.exilePile.n, msg('qv.exilerPile'), undefined, c.exilePile.n);
    for (const id of pris) {
      retireDeLaPile(P, id);
      const n = deplace(P, id, 'exil');
      P.coutPaye = {...(P.coutPaye || {}), exiles: [...((P.coutPaye || {}).exiles || []), n]};
    }
  }
  yield* g(P, j, o, c);
})(paieAutreB);
