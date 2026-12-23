/* =====================================================================
   js/forge/cartes/forgeRaresK.js — Boucliers, portes et pioches en plus

   Lot F335 :
   - un bouclier de N dégâts partagé entre soi et ses permanents (Harm's
     Way, Shining Shoal, Divine Deflection, Refraction Trap) ;
   - ouvrir ou fermer la porte d'une Room (Keys to the House, Marina
     Vendrell, Ghostly Keybearer) ;
   - la première pioche en plus du tour (Reed Richards) ;
   - contrecarrer tout ce que l'adversaire ne paie pas (Whirlwind Denial) ;
   - des forces échangées (Serene Master), des coups rendus (Grim Contest) ;
   - Tinybones, Rush of Dread, Celestial Convergence, Killing Wave, Hall of
     Gemstone, Ironclaw Curse, Land Equilibrium, Omnath, Locus of All.
   ===================================================================== */

/* —— Les boucliers —————————————————————————————————————————————————————————————— */

/* Le montant calculé en lançant (`StoreSVar` de `ShieldAmount`) devient celui du bouclier que l'effet porte. */
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  const avant = new Set(P.effets || []);
  yield* g(P, t, env);
  const vars = env.ctx.vars || {}, svars = (env.op.face || {}).svars || {};
  const noms = Object.keys(vars).filter(n => /^Number\$\d+$/.test(svars[n] || ''));
  if (noms.length) (P.effets || []).filter(e => !avant.has(e)).forEach(e => { e.boucliers = {...(e.boucliers || {}), ...Object.fromEntries(noms.map(n => [n, vars[n]]))}; });
})(FORGE_API.Effect.gen);
forgeSait('param', 'ReplaceDamage.DivideShield', 'ReplaceSplitDamage.DivideShield');

/* —— Les portes ———————————————————————————————————————————————————————————————— */

/* Une Room aux deux portes fermées : ni nom, ni texte, seulement de quoi les rouvrir. */
function defRoomFermee(k) {
  if (!k.roomFermee) {
    const a = k.def, b = a.dos;
    k.roomFermee = {...a, nom: a.nom.split(' // ')[0], dos: null, mots: 0, params: {}, statiques: [], remplacements: [], entree: null, couleurs: [...new Set([...a.couleurs, ...b.couleurs])],
      capacites: [...a.capacites, ...b.capacites].filter(c => c.porte)};
  }
  return k.roomFermee;
}
function cotesOuverts(s, k) {
  return s.def === k.roomOuverte ? ['avant', 'dos'] : s.def === k.roomFermee ? [] : s.def === k.def.dos ? ['dos'] : ['avant'];
}
function poseEtatRoom(P, s, k, cotes) {
  s.def = cotes.length === 2 ? defRoomOuverte(k) : !cotes.length ? defRoomFermee(k) : cotes[0] === 'dos' ? k.def.dos : k.def;
  P.ver++;
}
const estRoom = (P, s) => !!s && !s.lki && s.zone === 'champ' && !!P.cartes[s.cid] && !!P.cartes[s.cid].def.dos && (P.cartes[s.cid].def.sousTypes || []).includes('room');
function ouvrePorte(P, s, cote) {
  const k = P.cartes[s.cid], l = cotesOuverts(s, k), demi = cote === 'dos' ? k.def.dos : k.def;
  if (l.includes(cote)) return;
  poseEtatRoom(P, s, k, [...l, cote]);
  jn(P, 'jn.porte', {carte: s.def.nom, porte: demi.nom});
  emet(P, {t: 'porte', id: s.id, joueur: s.ctrl, ouverte: demi, complet: l.length === 1});
}
OPS.deverrouille = (g => function* (P, op, ctx) {
  const s = sourceCtx(P, ctx);
  if (estRoom(P, s) && s.def === P.cartes[s.cid].roomFermee) return ouvrePorte(P, s, op.cote);
  yield* g(P, op, ctx);
})(OPS.deverrouille);
forgeEffet('UnlockDoor', ['Mode'], function* (P, t, env) {
  for (const s of objetsForge(P, t, env, 'Targeted').filter(o => estRoom(P, o))) {
    const k = P.cartes[s.cid], l = cotesOuverts(s, k), nom = c => (c === 'dos' ? k.def.dos : k.def).nom.split(' // ')[0];
    const choix = [...['avant', 'dos'].filter(c => !l.includes(c)), ...(t.Mode === 'LockOrUnlock' ? l : [])];
    if (!choix.length) continue;
    const c = choix[yield* choisitUn(P, env.ctrl, choix.map(x => msg(l.includes(x) ? 'cap.verrouiller' : 'cap.deverrouiller', {porte: nom(x)})), msg('q.porte'), 0, env.ctx.source)];
    if (!l.includes(c)) { ouvrePorte(P, s, c); continue; }
    poseEtatRoom(P, s, k, l.filter(x => x !== c));
    jn(P, 'jn.porteFermee', {carte: s.def.nom, porte: nom(c)});
  }
}, (t, op) => { op.op = 'forge'; op.hostile = false; }, {prepare: t => /^(Unlock|LockOrUnlock)$/.test(t.Mode || '')});

/* —— Contrecarrer ce qui ne se paie pas ———————————————————————————————————————————— */

/* La liste se lit avant de commencer : payer n'ajoute rien à la pile qu'il faudrait payer aussi. */
FORGE_API.RepeatEach.prepare = (p => function (t, op) {
  if (!t.RepeatSpellAbilities) return !p || p.call(this, t, op);
  const w = forgeSousCapacite(op.face, t.RepeatSubAbility);
  return !!w && forgeApi(w) === 'Counter' && w.Defined === 'Remembered' && /^\d+$/.test(w.UnlessCost || '') && w.UnlessPayer === 'RememberedController' && !w.SubAbility && !t.RepeatCards && !t.RepeatPlayers;
})(FORGE_API.RepeatEach.prepare);
FORGE_API.RepeatEach.gen = (g => function* (P, t, env) {
  if (!t.RepeatSpellAbilities) return yield* g(P, t, env);
  const w = forgeSousCapacite(env.op.face, t.RepeatSubAbility);
  for (const it of P.pile.filter(x => elementDePileValide(P, x, t.RepeatSpellAbilities, env)).reverse()) {
    const paie = {...env, ctx: {...env.ctx, memo: [], memoJ: [it.ctrl]}};
    if (!(yield* paieUnlessForge(P, {UnlessCost: w.UnlessCost, UnlessPayer: 'Remembered'}, paie))) contreElement(P, it, env, 'cimetiere');
  }
})(FORGE_API.RepeatEach.gen);
/* Killing Wave : tout le monde perd sa vie d'un coup dans Forge, chacun à son tour ici. */
forgeSait('param', 'RepeatEach.RepeatSpellAbilities', 'RepeatEach.LoseLifeMap');

/* —— Des forces échangées, des coups rendus ————————————————————————————————————————— */

forgeEffet('ExchangePower', ['Duration'], function* (P, t, env) {
  const a = forgeDefinis(P, t.Defined || 'Self', env).find(x => x && x.j == null), b = ciblesForge(P, env, false).find(x => x && x.j == null);
  if (!a || !b || a === b || [a, b].some(o => o.lki || o.zone !== 'champ')) return;
  const d = car(P, b).force - car(P, a).force;
  a.mods.push({f: d, e: 0, mots: 0, fin: 'combat'}); b.mods.push({f: -d, e: 0, mots: 0, fin: 'combat'});
  P.ver++;
}, (t, op) => { op.op = 'forge'; op.hostile = true; }, {prepare: t => t.Duration === 'UntilEndOfCombat'});

/* Les deux coups partent ensemble : la seconde frappe comme si la première n'avait rien changé. */
FORGE_API.EachDamage.prepare = (p => function (t, op) { return t.ToEachOther ? !!op && t.ToEachOther === 'Targeted' : !p || p.call(this, t, op); })(FORGE_API.EachDamage.prepare);
FORGE_API.EachDamage.gen = (g => function* (P, t, env) {
  if (!t.ToEachOther) return yield* g(P, t, env);
  const l = [...new Set([...forgeDefinis(P, 'ParentTarget', env), ...ciblesForge(P, env, false)])].filter(o => o && o.j == null && o.zone === 'champ' && !o.lki);
  if (l.length !== 2) return;
  const n = l.map(s => forgeNombre(P, t.NumDmg || 0, {...env, src: s}));
  l.forEach((s, i) => infligeDegats(P, s, l[1 - i], n[i], false));
})(FORGE_API.EachDamage.gen);
forgeSait('param', 'EachDamage.ToEachOther');

/* —— La première pioche en plus ————————————————————————————————————————————————————— */

forgeSait('param', 'Draw.FirstExtraCardDrawnThisTurn');
/* Les pioches du tour, sans celle de l'étape de pioche : vaut zéro tant que rien ne s'est ajouté. */
function piochesEnPlus(P, j) { const J = P.joueurs[j]; return (J.piochesTour || 0) - (J.piocheNormale === P.tour ? 1 : 0); }

/* —— Compter ——————————————————————————————————————————————————————————————————— */

exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'ThisTargetedPlayer' && /^(CardsInHand|CardsInGraveyard|LifeTotal)$/.test(q)) return quantiteJoueur(P, (forgeDefinis(P, 'ThisTargetedPlayer', env)[0] || {}).j, q);
  if (/^PlayerCount(Opponents|Players)$/.test(tete)) {
    const qui = tete === 'PlayerCountOpponents' ? adversaires(P, env.ctrl) : vivants(P).map(J => J.i);
    if (q === 'CardsDiscardedThisTurn') return qui.reduce((s, i) => s + (histoire(P).defausses[i] || 0), 0);
    if (q === 'TiedForHighestLife') { const m = Math.max(...qui.map(i => P.joueurs[i].vie)); return qui.filter(i => P.joueurs[i].vie === m).length; }
  }
  /* Tous les symboles de couleur du coût, sans en nommer une (Omnath). */
  if (tete === 'Remembered' && q === 'ChromaSource') return forgeDefinis(P, 'Remembered', env).filter(o => o && o.j == null).reduce((s, o) => s + ((o.def.cout && o.def.cout.sym) || []).filter(x => /[WUBRG]/.test(x)).length, 0);
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'ThisTargetedPlayer$CardsInHand', 'ThisTargetedPlayer$LifeTotal', 'PlayerCountOpponents$CardsDiscardedThisTurn', 'PlayerCountPlayers$TiedForHighestLife');
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  return p === 'HasCardsInHand_Card_EQ0' ? !P.joueurs[j].main.length : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
forgeSait('defini', 'Player.Opponent+HasCardsInHand_Card_EQ0', 'Player.lifeEQX', 'ReplacedCardController');
forgeSait('filtre', 'HasCardsInHand_Card_EQ0', 'ControllerControlsAtLeastAsManyLand');

/* —— Hall of Gemstone, Omnath ———————————————————————————————————————————————————————— */

formeRemplacement = (g => function (face, r) {
  const w = r.Event === 'ProduceMana' && r.ReplaceWith && r.ValidCard === 'Land' ? forgeSousCapacite(face, r.ReplaceWith) : null;
  return w && w.DB === 'ReplaceMana' && w.ReplaceColor === 'Chosen' && !w.SubAbility ? 'manaCouleurChoisie' : g(face, r);
})(formeRemplacement);
forgeSait('param', 'ReplaceMana.ReplaceColor');
/* « Instead of any other color » : le mana incolore reste incolore. */
sourcesMana = (g => function (P, j, pour) {
  const l = g(P, j, pour);
  if (!l.length || !aForme(P, 'manaCouleurChoisie')) return l;
  const x = remplacementsEnJeu(P).find(y => y.r.forme === 'manaCouleurChoisie'), c = (P.cartes[x.src.cid] ? choixDe(P, x.src) : {}).couleur;
  if (!c) return l;
  return l.map(s => {
    const o = obj(P, s.id);
    if (!o || o.zone !== 'champ' || !estType(o, 'land')) return s;
    const options = [...new Set(s.options.map(m => m.replace(/[WUBRG]/g, c)))];
    return {...s, options, couleurs: [...new Set(options.join(''))]};
  });
})(sourcesMana);

/* Révélée alors qu'on la retenait déjà pour l'avoir regardée : la carte entre quand même dans l'empreinte. */
FORGE_API.PeekAndReveal.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (t.ImprintRevealed !== 'True' || t.NoReveal === 'True') return;
  const l = empreinteDe(P, env.ctx, env.src);
  for (const j of joueursForge(P, t, env)) for (const id of P.joueurs[j].bibliotheque.slice(-forgeNombre(P, t.PeekAmount || 1, env))) {
    if (!l.includes(id) && (!t.RevealValid || forgeValideObjet(P, obj(P, id), t.RevealValid, env.src, env.ctrl, env))) retiensEmpreinte(l, id);
  }
})(FORGE_API.PeekAndReveal.gen);

/* « Add three mana in any combination of its colors » : la carte révélée donne ses couleurs, une à une. */
const manaDesCouleurs = t => t.ReflectProperty === 'Is' && t.ColorOrType === 'Color' && t.Valid === 'Defined.Imprinted' && t.Produced === 'Combo';
FORGE_API.ManaReflected.prepare = (p => function (t, op) { return manaDesCouleurs(t) || !p || p.call(this, t, op); })(FORGE_API.ManaReflected.prepare);
FORGE_API.ManaReflected.gen = (g => function* (P, t, env) {
  if (!manaDesCouleurs(t)) return yield* g(P, t, env);
  const l = [...new Set(forgeDefinis(P, 'Imprinted', env).filter(o => o && o.j == null).flatMap(o => o.def.couleurs || []))];
  for (let k = 0, n = l.length ? forgeNombre(P, t.Amount || 1, env) : 0; k < n; k++) ajouteMana(P, env.ctrl, yield* choisitManaOption(P, env.ctrl, l, env.ctx.source, k % l.length));
})(FORGE_API.ManaReflected.gen);
forgeSait('param', 'ManaReflected.Produced', 'ManaReflected.Amount');

/* —— Ironclaw Curse, Land Equilibrium ———————————————————————————————————————————————— */

/* Le filtre de l'attaquant se mesure au bloqueur : une statique à part, que la règle ordinaire du blocage ne lit pas. */
forgeStatique('CantBlockRelative', ['ValidAttackerRelative', 'ValidBlocker', 'Secondary'], () => {});
statiqueForge = (g => function (face, t, jetons) { return g(face, t.Mode === 'CantBlockBy' && t.ValidAttackerRelative ? {...t, Mode: 'CantBlockRelative'} : t, jetons); })(statiqueForge);
forgeSait('param', 'CantBlockBy.ValidAttackerRelative');
forgeSait('filtre', 'powerGEIronclawX');
peutBloquer = (g => function (P, b, a) {
  return g(P, b, a) && !statiqueQui(P, 'CantBlockRelative', (t, src, env) => forgeValideObjet(P, b, t.ValidBlocker, src, src.ctrl, env, true) &&
    forgeValideObjet(P, a, t.ValidAttackerRelative, b, b.ctrl, {...env, src: b}, true));
})(peutBloquer);

const equilibreTerres = (face, r) => {
  const w = r.Event === 'Moved' && r.Destination === 'Battlefield' && r.ValidCard === 'Land.OppCtrl+ControllerControlsAtLeastAsManyLand' && r.ReplaceWith ? forgeSousCapacite(face, r.ReplaceWith) : null;
  const s = w && w.SubAbility && forgeSousCapacite(face, w.SubAbility);
  return !!s && s.DB === 'Sacrifice' && s.SacValid === 'Land';
};
formeRemplacement = (g => function (face, r) { return equilibreTerres(face, r) ? 'terreEquilibre' : g(face, r); })(formeRemplacement);
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id), def = o && (opts.face || o.def), n = j => champDe(P, j).filter(x => estType(x, 'land')).length;
  const du = def && def.types.includes('land') ? remplacementsEnJeu(P).filter(x => x.r.forme === 'terreEquilibre' && x.src.ctrl !== ctrl && n(ctrl) >= n(x.src.ctrl)).length : 0;
  const r = yield* g(P, id, ctrl, opts);
  for (let k = 0; k < du; k++) {
    const pris = yield* choisitCartes(P, ctrl, champDe(P, ctrl).filter(x => estType(x, 'land')).map(x => x.id), 1, msg('qv.sacrifier'), 'sacrifice', 1);
    pris.forEach(x => sacrifie(P, x));
  }
  return r;
})(metEnJeu);
