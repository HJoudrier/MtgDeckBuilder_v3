/* =====================================================================
   js/forge/cartes/forgeDerniersD.js — Lot F363 : ce qu'une seule carte demandait encore, IV

   La suite de js/forge/cartes/forgeDerniersC.js : ce que les déclencheurs
   écoutent (Sahir, Glava, Optimus Prime), ce que les copies gardent ou
   perdent (The Fourteenth Doctor, Loose in the Park, Killer Cosplay,
   Inchblade Companion), les fouilles (Rohirrim Chargers, Tunnel Vision),
   les effets qui durent jusqu'au dégagement d'un autre (Orcish Farmer,
   Telekinesis), et quelques capacités seules de leur espèce (Personal
   Incarnation, Mister Immortal, Massimo, Blitzwing).
   ===================================================================== */

/* —— Ce qu'on écoute ——————————————————————————————————————————————————— */

/* « Whenever a spell or ability you control causes you to lose exactly 1 life » (Sahir) : l'évènement retient qui contrôlait ce qui se résolvait. */
noteHistorique = (g => function (P, e) { if (e.t === 'perteVie' && P.itemRes) e.causeur = P.itemRes.ctrl; g(P, e); })(noteHistorique);
FORGE_MODES.LifeLost = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (t.ValidCause === 'SpellAbility.YouCtrl' && (e.t !== 'perteVie' || e.causeur !== s.ctrl)) return false;
  return !t.LifeAmount || seuilForge(P, e.n || 0, t.LifeAmount, env);
})(FORGE_MODES.LifeLost);
forgeSait('param', 'LifeLost.ValidCause', 'LifeLost.LifeAmount');
forgeValeurs('LifeLost.ValidCause', ['SpellAbility.YouCtrl']);

/* « Whenever you cast a permanent spell with {X} in its mana cost or activate an ability with {X}… you may have the value of X become 5 » (Glava). */
FORGE_MODES.SpellAbilityCast = (j => (P, t, e, s, env) => {
  if (!/^Spell\.Permanent,Activated\.!ManaAbility$/.test(t.ValidSA || '')) return j(P, t, e, s, env);
  if (e.t === 'lance' && !(e.def && e.def.types.some(x => TYPES_PERMANENTS.includes(x)))) return false;
  return j(P, {...t, ValidSA: e.t === 'lance' ? 'Spell' : 'Activated'}, e, s, env);
})(FORGE_MODES.SpellAbilityCast);
FORGE_API.ChangeX.gen = (g => function* (P, t, env) {
  if (!/^\d+$/.test(t.Value || '')) return yield* g(P, t, env);
  const e = (env.ctx && env.ctx.evt) || {};
  const it = P.pile.find(x => x.id === e.id) || [...P.pile].reverse().find(x => x.capacite && !x.copie && x.source === e.id);
  if (it) changeX(P, it, +t.Value);
})(FORGE_API.ChangeX.gen);
forgeSait('param', 'SpellAbilityCast.ResolvedLimit');

/* « When that creature deals combat damage to a player this turn, convert ~ » (Optimus Prime) : le mode des dégâts lit lui-même ces paramètres.
   Wiccan redit sur l'effet ce que sa statique dit déjà. */
forgeSait('param', 'DelayedTrigger.ValidSource', 'DelayedTrigger.ValidTarget', 'DelayedTrigger.CombatDamage', 'Effect.Affected', 'Effect.AffectedZone');

/* —— Les copies ————————————————————————————————————————————————————————— */

/* « Except it gains haste until end of turn » : le mot-clé ne fait pas partie de la copie, il s'éteint au nettoyage. */
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (!t.PumpKeywords || t.PumpDuration !== 'EOT') return yield* g(P, t, env);
  const c = forgeDefinis(P, t.CloneTarget || 'Self', env).find(x => x && x.j == null && !x.lki), avant = c && c.def;
  yield* g(P, {...t, PumpKeywords: undefined, PumpDuration: undefined}, env);
  if (c && c.def !== avant) { c.mods.push({f: 0, e: 0, mots: motsForge(t.PumpKeywords), fin: 'tour'}); P.ver++; }
})(FORGE_API.Clone.gen);
forgeSait('param', 'Clone.PumpKeywords', 'Clone.PumpDuration');

/* « Choose a creature card name with the same mana cost as that creature » (Killer Cosplay) : les scripts connus en proposent parfois des centaines ;
   on garde les soixante plus imposantes. */
const FORCE_NOMMEE = txt => { const m = /^PT:(\d+)\/(\d+)/m.exec(txt); return m ? +m[1] + +m[2] : 0; };
function creaturesDeMemeCout(nom) {
  const cout = (/^ManaCost:(.*)$/m.exec(scriptForgeDe(nom) || '') || [])[1], l = [];
  if (!cout || cout === 'no cost') return l;
  FORGE.textes.forEach((txt, ch) => {
    if (!ch.startsWith('jetons/') && txt.includes('\nManaCost:' + cout + '\n') && /^Types:.*\bCreature\b/m.test(txt) && !/^AlternateMode:/m.test(txt)) l.push({nom: (/^Name:(.*)$/m.exec(txt) || [])[1], n: FORCE_NOMMEE(txt)});
  });
  return l.filter(x => x.nom && x.nom !== nom).sort((a, b) => b.n - a.n || (a.nom < b.nom ? -1 : 1)).slice(0, 60).map(x => x.nom);
}
FORGE_API.NameCard.gen = (g => function* (P, t, env) {
  if (t.ValidCards !== 'Creature.ManaCost=Equipped') return yield* g(P, t, env);
  const h = env.src && obj(P, env.src.att), c = choixDe(P, env.src);
  delete c.nom;
  const l = h ? creaturesDeMemeCout(h.def.nom) : [];
  if (!l.length) return;
  c.nom = l[yield* choisitUn(P, env.ctrl, l, msg('q.nommerCarte'), 0, env.ctx.source)];
  jn(P, 'jn.nomme', {jo: P.joueurs[env.ctrl].nom, nom: c.nom});
})(FORGE_API.NameCard.gen);
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (t.CopyFromChosenName !== 'True') return yield* g(P, t, env);
  const nom = choixDe(P, env.src).nom, def = nom && defNommee(nom), c = forgeDefinis(P, t.CloneTarget || 'Self', env).find(x => x && x.j == null && !x.lki && x.zone === 'champ');
  if (!def || !c || !env.src || c.id !== env.src.att) return;
  c.cloneAttache = {def: c.def, copie: !!c.copie, equip: env.src.id};
  c.def = defCopie(def, t, null); c.copie = true; P.ver++;
  jn(P, 'jn.devientCopie', {carte: P.cartes[c.cid].def.nom, modele: def.nom});
})(FORGE_API.Clone.gen);
forgeSait('param', 'Clone.CopyFromChosenName');
forgeSait('filtre', 'ManaCost=Equipped');

/* « Create a token that's a copy of it, except it doesn't have this ability » (Inchblade Companion). */
etendEffet('CopyPermanent', ['DoesntHaveThisAbility'], null, function* (P, t, env, touches, nouveaux) {
  if (t.DoesntHaveThisAbility !== 'True') return;
  const cle = JSON.stringify(env.op.t);
  nouveaux.forEach(o => {
    const reste = o.def.capacites.filter(k => !(k.effet && k.effet.ops.some(op => op === env.op || JSON.stringify(op.t) === cle)));
    if (reste.length === o.def.capacites.length) return;
    o.def = {...o.def, capacites: reste}; delete o.def._eph; delete o.def._ecoute; P.ver++;
  });
});

/* —— Les fouilles ——————————————————————————————————————————————————————— */

/* « Put that card onto the battlefield attached to that creature » (Rohirrim Chargers). */
FORGE_API.DigUntil.gen = (g => function* (P, t, env) {
  if (!t.AttachedTo) return yield* g(P, t, env);
  const avant = new Set(P.champ);
  yield* g(P, t, env);
  const x = forgeDefinis(P, t.AttachedTo, env).find(y => y && y.j == null), h = x && obj(P, x.id);
  if (h && h.zone === 'champ') P.champ.filter(id => !avant.has(id)).map(id => obj(P, id)).filter(o => o.def.equipement || o.def.aura || (o.def.sousTypes || []).includes('equipment')).forEach(o => { o.att = h.id; P.ver++; });
})(FORGE_API.DigUntil.gen);

/* « Reveals cards until a card with that name is revealed. If it is, that player puts the rest into their graveyard and that card on top. Otherwise, shuffles »
   (Tunnel Vision) : sans la carte, rien ne bouge que l'ordre. */
FORGE_API.DigUntil.gen = (g => function* (P, t, env) {
  if (t.NoMoveFound !== 'True') return yield* g(P, t, env);
  for (const j of joueursForge(P, t, env)) {
    const B = P.joueurs[j].bibliotheque;
    let i = B.length - 1;
    while (i >= 0 && !forgeValideObjet(P, obj(P, B[i]), t.Valid || 'Card', env.src, env.ctrl, env)) i--;
    noteRevelation(P, B.slice(Math.max(0, i)).reverse());
    if (i < 0) { melangeHasard(P.rng, B); P.ver++; continue; }
    for (const id of B.slice(i + 1).reverse()) yield* deplaceForge(P, obj(P, id), 'cimetiere', env, {});
  }
})(FORGE_API.DigUntil.gen);
forgeSait('param', 'DigUntil.AttachedTo', 'DigUntil.NoMoveFound', 'DigUntil.NoneFoundDestination', 'DigUntil.NoneFoundLibraryPosition', 'DigUntil.ShuffleCondition');

/* —— Jusqu'au dégagement de son contrôleur ————————————————————————————————— */

/* « Until its controller's next untap step » : le déclencheur muet que Forge pose sur l'étape de dégagement n'a pas d'évènement ici ; l'effet porte la borne,
   et l'étape le juge. « Doesn't untap during its controller's next two untap steps » (Telekinesis) : l'exertion, deux fois. */
const BORNE_DEGAGEMENT = /^Mode\$ Phase \| Phase\$ Untap \| ValidPlayer\$ Player\.controlsCard\.IsRemembered \| Execute\$ (\w+) \| Static\$ True/;
const borneDegagement = (t, face) => !!t.Triggers && !!face && BORNE_DEGAGEMENT.test(face.svars[t.Triggers] || '');
const deuxDegagements = (t, face) => borneDegagement(t, face) && /^Event\$ Untap \| ValidCard\$ Creature\.IsRemembered \|/.test(face.svars[t.ReplacementEffects] || '');
FORGE_API.Effect.prepare = (p => function (t, op) {
  if (deuxDegagements(t, op.face)) return true;
  return p.call(this, borneDegagement(t, op.face) ? {...t, Triggers: undefined} : t, op);
})(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!borneDegagement(t, env.face)) return yield* g(P, t, env);
  if (deuxDegagements(t, env.face)) {
    forgeDefinis(P, t.RememberObjects, env).filter(o => o && o.j == null && o.zone === 'champ' && !o.lki).forEach(o => { o.exerce = true; o.exerceEncore = 1; P.ver++; });
    return;
  }
  const avant = new Set(P.effets || []);
  yield* g(P, {...t, Triggers: undefined}, env);
  (P.effets || []).filter(e => !avant.has(e)).forEach(e => { e.jusquaDegagement = true; });
})(FORGE_API.Effect.gen);
degagement = (g => function (P) {
  for (const e of (P.effets || []).filter(x => x.jusquaDegagement)) if ((e.memo || []).some(id => (obj(P, id) || {}).ctrl === P.actif)) finEffet(P, e);
  g(P);
  P.champ.map(id => obj(P, id)).filter(o => o.exerceEncore && o.ctrl === P.actif).forEach(o => { o.exerceEncore--; o.exerce = true; });
})(degagement);
forgeSait('expr', 'Count$ActivatedThisGame');

/* —— Des capacités seules de leur espèce ————————————————————————————————————— */

/* « Only its owner may activate this ability » (Personal Incarnation) ; un propriétaire qui n'en a plus le contrôle ne l'active pas ici.
   « Activate from your graveyard or from exile » (Mister Immortal) : deux capacités, une par zone. */
capaciteForge = (g => function (def, face, t, jetons) {
  const n = def.capacites.length, ok = g(def, face, t, jetons);
  if (ok && t.Activator === 'Player.Owner' && def.capacites.length === n + 1) def.capacites[n].proprietaireSeul = true;
  if (!ok || !t.AdditionalActivationZone) return ok;
  return g(def, face, {...t, ActivationZone: t.AdditionalActivationZone, AdditionalActivationZone: undefined}, jetons);
})(capaciteForge);
activationInterdite = (g => function (P, j, o, k) { return (!!k.proprietaireSeul && o.prop !== j) || g(P, j, o, k); })(activationInterdite);
FORGE_VALEURS['Effect.Activator'] = (v => x => x === 'Player.Owner' || !v || (typeof v === 'function' ? v(x) : v.includes(x)))(FORGE_VALEURS['Effect.Activator']);
forgeSait('param', 'ChangeZone.AdditionalActivationZone');
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'PlayerCountDefinedTriggeredCardOwner' && q === 'LifeTotal') { const x = forgeDefinis(P, 'TriggeredCardOwner', env)[0]; return x ? P.joueurs[x.j].vie : 0; }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'PlayerCountDefinedTriggeredCardOwner$LifeTotal');

/* « That creature gains "whenever this creature deals combat damage to a player, you may cast a copy of the exiled card" » (Massimo) : l'empreinte est à la créature. */
FORGE_API.Animate.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  if (!t.ImprintCards) return;
  const l = forgeDefinis(P, t.ImprintCards, env).filter(x => x && x.j == null);
  forgeDefinis(P, t.Defined || 'Self', env).map(x => x && x.j == null && obj(P, x.id)).filter(o => o && o.zone === 'champ').forEach(o => l.forEach(x => retiensEmpreinte(empreinteDe(P, null, o), x)));
})(FORGE_API.Animate.gen);
forgeSait('param', 'Animate.ImprintCards');

/* « Gains flying or indestructible at random » (Blitzwing). */
FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (t.RandomKeyword !== 'True') return yield* g(P, t, env);
  const l = String(t.KW).split('&').map(x => x.trim());
  yield* g(P, {...t, RandomKeyword: undefined, KW: l[entierHasard(P.rng, l.length)]}, env);
})(FORGE_API.Pump.gen);
forgeSait('param', 'Pump.RandomKeyword');
