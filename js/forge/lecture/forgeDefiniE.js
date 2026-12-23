/* =====================================================================
   js/forge/lecture/forgeDefiniE.js — Ce qui était attaché, et des joueurs de plus

   Des désignations que la couverture tenait par leur premier mot et qui ne
   désignaient personne. Forge nomme les attaches à l'envers de l'usage :

   - `AttachedTo X.Equipment` : les équipements attachés à X (Murderous
     Spoils, Fumble, Cass) — X parti, son dernier état connu les nomme ;
   - `AttachedBy X` : ce que X enchantait ou équipait (Parallax Dementia,
     les Couronnes sacrifiées) ;
   - `OriginalHost`, `OriginalHostController` : l'aura qui prête la
     capacité à la créature (Hold for Ransom) ;
   - `NonOpponent`, `Player.YourTeam` : vous seul, faute d'équipe ;
     `Player.Allies` : personne ;
   - `OppNonTriggeredDefender` : chaque adversaire que l'attaque épargne.
   ===================================================================== */

/* Le dernier état connu d'un objet désigné, celui qui portait encore ses attaches. */
function etatsAttaches(P, qui, env) {
  const ctx = env.ctx || {}, evt = ctx.evt || {};
  if (qui === 'Returned') return env.src ? [env.src] : [];
  const l = forgeDefinis(P, qui, env).filter(x => x && x.j == null);
  /* « Sacrifice this Aura » : le coût ne note pas l'aura elle-même parmi ce qu'il a sacrifié. */
  if (qui === 'Sacrificed' && !l.length) return [ctx.lki || env.src].filter(Boolean);
  if (/^Targeted$/.test(qui)) return l.map(x => { const id = [].concat(...(ctx.cibles || [])).find(c => typeof c === 'number' && (c === x.id || suit(P, c) === x.id)); return x.zone === 'champ' && !x.lki ? x : P.lkis.get(id) || x; });
  /* L'évènement parle d'un objet qui a changé de zone : c'est l'ancien qui portait ses attaches. */
  if (/^Triggered/.test(qui) && evt.lki) return [evt.lki];
  return l;
}

definisEtendus = (g => function (P, v, env) {
  let m;
  if ((m = /^AttachedTo (\w+)(?:\.(.+))?$/.exec(v))) {
    /* Une attache tombée au cimetière avec son hôte y porte un autre identifiant : sa carte la retrouve. */
    const cids = new Set([].concat(...etatsAttaches(P, m[1], env).map(x => x.lki ? x.attachesCid || [] : P.champ.map(id => obj(P, id)).filter(a => a.att === x.id).map(a => a.cid))));
    return (cids.size ? [...P.objets.values()].filter(o => cids.has(o.cid)) : []).filter(o => o && (!m[2] || m[2].split(',').some(f => forgeValideObjet(P, o, 'Card.' + f, env.src, env.ctrl, env, o.zone !== 'champ'))));
  }
  if ((m = /^AttachedBy (\w+)$/.exec(v))) return etatsAttaches(P, m[1], env).map(x => x.att != null ? obj(P, x.att) : null).filter(o => o && o.zone === 'champ');
  switch (v) {
    case 'OriginalHost': {
      /* « … sacrifices ~, then its controller draws » : partie, l'attache reste celle qu'on a trouvée d'abord. */
      const nom = env.op && env.op.face && env.op.face.nom, a = env.src && P.champ.map(id => obj(P, id)).find(o => o.att === env.src.id && o.def.nom === nom);
      const ctx = env.ctx || {};
      if (a) { ctx.hoteOrigine = a.id; return [a]; }
      const l = ctx.hoteOrigine != null ? obj(P, ctx.hoteOrigine) || P.lkis.get(ctx.hoteOrigine) : null;
      return l ? [l] : [];
    }
    case 'OriginalHostController': return forgeDefinis(P, 'OriginalHost', env).map(o => ({j: o.ctrl}));
    case 'ReplacedTargetController': return forgeDefinis(P, 'ReplacedTarget', env).map(x => ({j: joueurDe(x)}));
    case 'NonReplacedPlayer': { const r = forgeDefinis(P, 'ReplacedPlayer', env).map(joueurDe); return vivants(P).filter(J => !r.includes(J.i)).map(J => ({j: J.i})); }
    case 'ImprintedOwner': return [...new Set(forgeDefinis(P, 'Imprinted', env).filter(x => x && x.j == null).map(o => o.prop))].map(j => ({j}));
    case 'NonOpponent': case 'Player.YourTeam': return [{j: env.ctrl}];
    case 'ThisTargetedOwner': return ciblesForge(P, env, false).filter(x => x.j == null).map(o => ({j: o.prop}));
    case 'TriggeredCardLKIController': return forgeDefinis(P, 'TriggeredCardController', env);
    case 'OppNonTriggeredDefender': { const d = forgeDefinis(P, 'TriggeredDefender', env).map(joueurDe); return adversaires(P, env.ctrl).filter(j => !d.includes(j)).map(j => ({j})); }
  }
  const r = g(P, v, env);
  if (r.length || !/^(Player|Opponent)\./.test(v)) return r;
  /* « Each player who controls the fewest creatures » (Gor Muldrak), « each opponent attacking that player » (Curse of Opulence) : un filtre
     de joueur que personne n'a nommé en entier se juge joueur par joueur. */
  return vivants(P).filter(J => forgeValideJoueur(P, J.i, v, env.ctrl, env)).map(J => ({j: J.i}));
})(definisEtendus);
/* Un coût qui détache a déjà noté l'hôte (js/forge/regles/forgeAttacheHote.js) ; sans lui, c'est l'attache qui prête la capacité. */
forgeDefinis = (g => function (P, val, env) {
  const l = g(P, val, env);
  return l.length || val !== 'OriginalHost' ? l : definisEtendus(P, 'OriginalHost', env);
})(forgeDefinis);

proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  /* « If that player has another opponent who isn't being attacked » (Suppressor Skyguard). */
  const adv = env && /^OpponentOf (Triggered\w+)$/.exec(p);
  if (adv) { const d = forgeDefinis(P, adv[1], env).map(joueurDe); return d.length > 0 && !d.includes(j); }
  const m = /^controls([A-Z]\w*?)_(EQ|NE|GE|GT|LE|LT)(\w+)$/.exec(p);
  if (!m || !env) return g(P, j, p, ctrl, env);
  return compareForge(champDe(P, j).filter(o => forgeValideObjet(P, o, m[1], env.src, ctrl, env)).length, m[2], forgeNombre(P, m[3], env));
})(proprieteJoueurEtendue);

/* « All » veut dire toutes les zones : le commandant où qu'il soit, le sort de Kefka encore sur la pile. On ne comptait que le champ. */
exprEtendue = (g => function (P, tete, q, env) {
  const k = tete === 'Count' && /^ValidAll ([^$]+)(?:\$(\w+))?$/.exec(q);
  return k ? agregeForge(P, [...P.objets.values()].filter(o => o.def && forgeValideObjet(P, o, k[1], env.src, env.ctrl, env)), k[2]) : g(P, tete, q, env);
})(exprEtendue);

/* « Other creatures that share a creature type with it » : le second terme est l'hôte de ce qui est parti (les Couronnes). */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = /^shares(CardType|CreatureType|Controller)With (AttachedBy \w+)(?:\.(\w+))?$/.exec(p);
  if (!m || !P || !env) return g(P, o, p, c, src, ctrl, env);
  const l = definisEtendus(P, m[2], {...env, src: src || env.src}).filter(x => x.id !== o.id && (!m[3] || forgeValideObjet(P, x, m[3], src, ctrl, env)));
  return l.some(x => m[1] === 'Controller' ? x.ctrl === o.ctrl : PARTAGES[m[1]](P, {...c, nom: o.def.nom}, x));
})(proprieteDesignee);

/* —— Plusieurs attaches vers un même hôte ————————————————————————————————— */

/* « Attach them to a creature » (Fumble), « attach any number of Equipment
   that were attached to it » (Cass) : on n'attachait que la première. */
FORGE_API.Attach.gen = (g => function* (P, t, env) {
  const designees = /^AttachedTo /.test(t.Object || '');
  if (!designees && t.Object !== 'Remembered' || t.PlayerChoices) return yield* g(P, t, env);
  const l = forgeDefinis(P, t.Object, env).filter(o => o && o.j == null && !o.lki && o.zone === 'champ');
  if (!designees && l.length < 2) return yield* g(P, t, env);
  let h;
  if (t.Choices) {
    const hotes = objetsZone(P, 'champ').filter(o => forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env) && l.some(s => attachable(P, s, o))).map(o => o.id);
    h = obj(P, (yield* choisitCartes(P, env.ctrl, hotes, 1, msg('qv.attacher'), 'cartes', t.Optional === 'True' ? 0 : 1))[0]);
  } else h = (env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'Self', env))[0];
  if (!h || h.j != null || h.lki || h.zone !== 'champ') return;
  const cands = l.filter(s => attachable(P, s, h)).map(s => s.id);
  const pris = t.Optional === 'True' && !t.Choices ? yield* choisitCartes(P, env.ctrl, cands, cands.length, msg('qv.attacher'), undefined, 0) : cands;
  pris.forEach(id => { obj(P, id).att = h.id; obj(P, id).attJoueur = null; });
  P.ver++;
})(FORGE_API.Attach.gen);

/* —— « They may tap that permanent. If they don't… » ————————————————————————— */

/* Charismatic Conqueror : ce qu'on engage pour échapper est la carte du déclencheur, non une au choix. */
coutUnless = (g => function (P, v, env) {
  if (!/^tapXType<1\/Card\.TriggeredCard(\/[^>]*)?>$/.test(v || '')) return g(P, v, env);
  const o = forgeDefinis(P, 'TriggeredCard', env)[0];
  return {cout: {mana: coutManaVide(), engageCelle: o && !o.lki ? o.id : -1}};
})(coutUnless);
CHAMPS_COUTS_B.push('engageCelle');
coutAutrePossibleB = (g => function (P, j, o, c) {
  const x = c.engageCelle != null ? obj(P, c.engageCelle) : null;
  return (c.engageCelle == null || !!x && x.zone === 'champ' && !x.engage) && g(P, j, o, c);
})(coutAutrePossibleB);
paieAutreB = (g => function* (P, j, o, c) {
  if (c.engageCelle != null) engageObjet(P, obj(P, c.engageCelle));
  yield* g(P, j, o, c);
})(paieAutreB);
