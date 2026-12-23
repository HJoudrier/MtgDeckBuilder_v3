/* =====================================================================
   js/forge/cartes/forgeDerniersK.js — Ce qu'une seule carte demandait encore, IX

   Lot F367, les permanents :
   - les fortifications, un équipement de terrain (Darksteel Garrison,
     C.A.M.P.) ;
   - deux créatures qui échangent leur texte (Deadpool, Exchange of Words) ;
   - des jetons que nos propres déclencheurs ne font pas partir (The Master,
     Multiplied), un seul marqueur poison par tour (Melira) ;
   - revenir avec un marqueur selon ce qu'on est (Semester's End), tous ses
     artefacts animés (Rise and Shine), ce qu'on a retourné ce tour
     (Oblivious Bookworm), deux cartes aux mêmes types (Demonic Covenant) ;
   - le dé planaire, qui ne fait rien quand on ne joue pas aux plans (Susan
     Foreman, Ichor Elixir, Fractured Powerstone).
   ===================================================================== */

FORGE_REECRITURES.push(
  /* Sans plans en jeu, on n'y voyage pas et on ne lance pas leur dé : la règle ne s'applique jamais. */
  [/^R:Event\$ (?:Planeswalk|RollPlanarDice) \|[^\n]*\n/m, ''],
  [/^SVar:TrigConditionEffect:DB\$ Effect \| RememberObjects\$ DelayTriggerRememberedLKI \| ReplacementEffects\$ ETBCreatPlans[^\n]*$/m,
    'SVar:TrigConditionEffect:DB$$ ChangeZone | Origin$$ Exile | Destination$$ Battlefield | Defined$$ DelayTriggerRememberedLKI | SubAbility$$ DBPutP1P1'],
  [/^SVar:ETBCreatPlans:[^\n]*\n(SVar:DBPutP1P1:DB\$ PutCounter \| Defined\$ )ReplacedNewCard\.Creature \| CounterType\$ P1P1 \| ETB\$ True \|([^\n]*)\n(SVar:DBPutLOYALTY:DB\$ PutCounter \| Defined\$ )ReplacedNewCard\.Planeswalker \| CounterType\$ LOYALTY \| ETB\$ True \| CounterNum\$ 1$/m,
    '$1Remembered.Creature | CounterType$$ P1P1 |$2\n$3Remembered.Planeswalker | CounterType$$ LOYALTY | CounterNum$$ 1'],
  [/^R:Event\$ AddCounter \| ActiveZones\$ Battlefield \| ValidPlayer\$ You \| ValidCounterType\$ POISON \| ReplaceWith\$ OnlyOnePoison[^\n]*$/m, 'S:Mode$$ UnSeulPoison | ValidPlayer$$ You'],
  [/^T:Mode\$ TurnFaceUp \| ValidCard\$ Permanent\.inZoneBattlefield \|[^\n]*Execute\$ TrigRemember[^\n]*\n/m, ''],
  [/^T:Mode\$ Phase \| Phase\$ Upkeep \| Static\$ True \| Execute\$ DBCleanupStatic[^\n]*\n/m, ''],
  [/^SVar:Condition:Count\$ImprintedSize\/Plus\.Y$/m, 'SVar:Condition:Count$$RetourneesTour/Plus.Y']
);

/* Hors d'une partie de plans, le dé planaire se jette pour rien. */
forgeEffet('RollPlanarDice', [], function* () {}, (t, op) => { op.op = 'rien'; op.hostile = false; });

/* —— Les fortifications ————————————————————————————————————————————————— */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Fortify:(.+)$/.exec(k);
  return m ? capaciteForge(def, face, {AB: 'Attach', Cost: m[1], ValidTgts: 'Land.YouCtrl', SorcerySpeed: 'True', SpellDescription: 'Fortify'}, jetons) : g(def, k, face, jetons);
})(motCleForge);
forgeSait('kw', 'Fortify');
propObjet = (g => function (P, o, c, p, src, ctrl, env) {
  if (p === 'FortifiedBy') return g(P, o, c, 'EquippedBy', src, ctrl, env);
  /* La couleur du mana que le terrain vient de donner. */
  if (p === 'SharesColorWith TriggeredProduced') { const m = String(((env && env.ctx && env.ctx.evt) || {}).mana || ''); return (c.couleurs || o.def.couleurs || []).some(k => m.includes(k)); }
  if (p === 'sharesAllCardTypesWithOther Remembered') {
    const cle = x => (x.types || x.def.types).slice().sort().join();
    return ((env && env.ctx && env.ctx.memo) || []).some(id => { const x = id !== o.id && passeOuPresent(P, id); return !!x && cle(x) === cle(o); });
  }
  return g(P, o, c, p, src, ctrl, env);
})(propObjet);
forgeSait('filtre', 'FortifiedBy', 'SharesColorWith TriggeredProduced', 'sharesAllCardTypesWithOther Remembered');
forgeSait('param', 'Mill.ShowMilledCards', 'Sacrifice.ShowSacrificedCards');

/* —— L'échange de textes ————————————————————————————————————————————————— */

/* Ce qui n'est pas la boîte de texte : le nom, le coût, les couleurs, la ligne de types, la force et l'endurance. Tout le reste s'échange. */
const HORS_TEXTE = ['nom', 'cout', 'mv', 'types', 'sousTypes', 'supers', 'couleurs', 'force', 'endurance', 'forceVariable', 'loyaute', 'defense', 'jeton', 'coutTexte', 'typeLigne', 'dos', 'modeFaces', 'img', 'image'];
function texteDe(corps, texte) {
  const d = {...texte};
  HORS_TEXTE.forEach(k => { if (k in corps) d[k] = corps[k]; else delete d[k]; });
  Object.keys(d).filter(k => k[0] === '_').forEach(k => delete d[k]);
  return d;
}
forgeEffet('ExchangeTextBox', ['Duration'], function* (P, t, env) {
  const l = objetsForge(P, t, env, 'Targeted').filter(o => o && o.j == null && !o.lki && o.zone === 'champ');
  if (l.length < 2 || l[0].id === l[1].id) return;
  const [a, b] = l, da = a.def, db = b.def;
  if (t.Duration === 'AsLongAsInPlay') {
    if (!env.src || env.src.zone !== 'champ') return;
    [a, b].forEach(o => { o.texteHote = {hote: env.src.id, def: o.def}; });
    P.hotesSuivis = true;
  }
  a.def = texteDe(da, db); b.def = texteDe(db, da);
  P.ver++;
  jn(P, 'jn.echangeTexte', {a: da.nom, b: db.nom});
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: t => !t.Duration || t.Duration === 'AsLongAsInPlay'});
hotePartObjets = (g => function (P, id) {
  g(P, id);
  P.champ.map(x => obj(P, x)).filter(o => o && o.texteHote && o.texteHote.hote === id).forEach(o => { o.def = o.texteHote.def; delete o.texteHote; P.ver++; });
})(hotePartObjets);

/* —— Ce que nos propres déclencheurs ne peuvent pas ——————————————————————— */

/* La capacité déclenchée qui se résout, et le départ promis à une étape, qui en est une aussi. */
resoudre = (g => function* (P, item) {
  const avant = P.causeDeclenchee;
  P.causeDeclenchee = item.declencheur ? {ctrl: item.ctrl} : null;
  try { return yield* g(P, item); } finally { P.causeDeclenchee = avant; }
})(resoudre);
function departInterdit(P, o, mode) {
  const cause = P.causeDeclenchee;
  return !!cause && !!statiqueQui(P, mode, (t, src, env) => t.ValidCause === 'Triggered.YouCtrl' && src.ctrl === cause.ctrl && objetOuRien(P, o, t.ValidCard, src, env));
}
forgeStatique('CantExile', ['ValidCard', 'ValidCause', 'ForCost'], () => {});
statiqueTenable = (g => function (t) { return t.Mode === 'CantExile' ? t.ValidCause === 'Triggered.YouCtrl' && t.ForCost === 'False' : g(t); })(statiqueTenable);
sacrificeInterdit = (g => function (P, o, pourCout) { return g(P, o, pourCout) || (!pourCout && departInterdit(P, o, 'CantSacrifice')); })(sacrificeInterdit);
deplace = (g => function (P, id, dest, ...r) {
  if (dest === 'exil' && P.causeDeclenchee) { const o = obj(P, id); if (o && o.zone === 'champ' && departInterdit(P, o, 'CantExile')) return id; }
  return g(P, id, dest, ...r);
})(deplace);
/* À l'heure dite, chacun part par la capacité de son contrôleur ; ce qui reste n'est plus attendu. */
function gardeAuDepart(P, l) {
  l.filter(o => o.finEtape === 'exil' || o.finEtape === 'sacrifice').forEach(o => {
    const avant = P.causeDeclenchee;
    P.causeDeclenchee = {ctrl: o.ctrl};
    if (departInterdit(P, o, o.finEtape === 'exil' ? 'CantExile' : 'CantSacrifice')) { o.finEtape = null; o.finQuand = null; }
    P.causeDeclenchee = avant;
  });
}
copiesFin = (g => function (P) {
  if (statiquesMode(P, 'CantExile').length) gardeAuDepart(P, P.champ.map(id => obj(P, id)).filter(o => o.finEtape && (!o.finQuand || (o.finQuand.etape === 'fin' && (o.finQuand.j == null || o.finQuand.j === P.actif)))));
  return g(P);
})(copiesFin);
partSelonFin = (g => function (P, o) { gardeAuDepart(P, [o]); return o.finEtape ? g(P, o) : undefined; })(partSelonFin);

/* Melira : le premier marqueur poison du tour seul compte, et plus aucun après lui. */
forgeStatique('UnSeulPoison', ['ValidPlayer'], () => {});
gardeMarqueurJoueur = (g => function (P, J, champ, genre) {
  g(P, J, champ, genre);
  if (genre !== 'poison') return;
  const d = Object.getOwnPropertyDescriptor(J, champ);
  Object.defineProperty(J, champ, {...d, set(n) {
    const v = d.get();
    if (!(n > v) || !P.tour) return d.set(n);
    if (J.poisonFige === P.tour) return;
    if (!statiqueQui(P, 'UnSeulPoison', (t, src, env) => joueurStatique(P, J.i, t.ValidPlayer, src, env))) return d.set(n);
    d.set(v + 1);
    if (d.get() > v) J.poisonFige = P.tour;
  }});
})(gardeMarqueurJoueur);

/* —— Le reste ——————————————————————————————————————————————————————————— */

FORGE_API.Animate.gen = (g => function* (P, t, env) {
  const l = t.RememberAnimated === 'True' ? objetsForge(P, t, env).filter(o => o && o.j == null && o.zone === 'champ') : [];
  yield* g(P, t, env);
  l.forEach(o => retiensForge(env.ctx, o.id));
})(FORGE_API.Animate.gen);
forgeSait('param', 'Animate.RememberAnimated');

/* « You turned a permanent face up this turn ». */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'retourne' && e.ctrl != null) { const J = P.joueurs[e.ctrl]; J.retournees = {tour: P.tour, n: (J.retournees && J.retournees.tour === P.tour ? J.retournees.n : 0) + 1}; }
})(noteHistorique);
exprEtendue = (g => function (P, tete, q, env) {
  if (tete !== 'Count' || q !== 'RetourneesTour') return g(P, tete, q, env);
  const r = P.joueurs[env.ctrl].retournees;
  return r && r.tour === P.tour ? r.n : 0;
})(exprEtendue);
forgeSait('defini', 'Remembered.Planeswalker');
forgeSait('expr', 'Count$RetourneesTour');
