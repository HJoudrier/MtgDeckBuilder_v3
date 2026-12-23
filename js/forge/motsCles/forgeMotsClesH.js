/* =====================================================================
   js/forge/motsCles/forgeMotsClesH.js — Des mots-clés de plus, pour EDHREC

   Lot F117.
   - **Offering** (Blast-Furnace Hellkite) : sacrifier un permanent du type
     dit, le coût réduit de son coût de mana, à vitesse d'éphémère ;
   - **Transfigure** (Fleshwrither) : sacrifier la carte, chercher une
     créature de même valeur de mana ;
   - **Reinforce:X** (Wren's Run Hydra) et **Mobilize:X** (Avenger of the
     Fallen) : la quantité est une variable, non un nombre écrit ;
   - **Ward—Pay life equal to its power** (Raubahn) ;
   - **Champion** (Mistbind Clique, Wren's Run Packmaster, Wanderwine
     Prophets) : à l'entrée, exiler un autre permanent du type dit ou se
     sacrifier ; à la sortie, la carte exilée revient. `Championed` se
     déclenche à l'exil ;
   - **`KW$ Myriad`, `KW$ Annihilator:N`** accordés pour le tour (Mass of
     Mysteries, Ironwill Forger, Azlask).
   ===================================================================== */

/* —— Offering ———————————————————————————————————————————————————— */

forgeSait('kw', 'Offering', 'Transfigure', 'Champion');
motCleForge = (g => function (def, k, face, jetons) {
  let m;
  if ((m = /^Offering:(\w+)$/.exec(k))) { def.offrande = m[1]; return true; }
  /* Transfigure : « {1}{B}{B}, sacrifice: cherchez une créature de même valeur de mana, mise en jeu ; rituel ». */
  if ((m = /^Transfigure:(.+)$/.exec(k))) {
    const f = {...face, svars: {...face.svars, X: 'Sacrificed$CardManaCost'}};
    return capaciteForge(def, f, forgeTable(`AB$ ChangeZone | Cost$ ${m[1]} Sac<1/CARDNAME> | Origin$ Library | Destination$ Battlefield | ChangeType$ Creature.cmcEQX | ChangeNum$ 1 | SorcerySpeed$ True`), jetons);
  }
  /* Reinforce:X:X G G — l'autre forme de js/forge/motsCles/forgeMotsClesD.js, où la quantité est celle de la variable. */
  if ((m = /^Reinforce:([A-Z]\w*):(.+)$/.exec(k)) && face.svars[m[1]] != null)
    return capaciteForge(def, face, forgeTable(`AB$ PutCounter | Cost$ ${m[2]} Discard<1/CARDNAME> | ActivationZone$ Hand | ValidTgts$ Creature | CounterType$ P1P1 | CounterNum$ ${m[1]}`), jetons);
  if ((m = /^Mobilize:([A-Z]\w*)$/.exec(k)) && face.svars[m[1]] != null) {
    def.capacites.push(capMoteur('Mobilize', ATTAQUE_SOI, {op: 'mobilise', n: 0, expr: face.svars[m[1]]}));
    return true;
  }
  if ((m = /^Champion:([A-Za-z]+)$/.exec(k))) {
    const h = synthese(def, face, jetons, 'ChampionEntre', ENTRE, `DB$ Champion | Type$ ${m[1]}`);
    return h && synthese(def, face, jetons, 'ChampionSort', {Mode: 'ChangesZone', Origin: 'Battlefield', Destination: 'Any', ValidCard: 'Card.Self'},
      'DB$ ChangeZone | Defined$ ChampionedCard | Origin$ Exile | Destination$ Battlefield');
  }
  /* « Ward—Pay life equal to its power » : la vie se lit sur la créature gardée (js/jeu/jeuCoutsX.js `gardeAutre()`). */
  if (/^Ward:PayLife<X\//.test(k)) { def.mots |= MOT.GARDE; def.params.garde = 0; def.params.gardeAutre = {vie: 0, vieForce: true}; return true; }
  return g(def, k, face, jetons);
})(motCleForge);

variantesMotsClesE = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  const d = o.def;
  if (depuis !== 'main' || !d.offrande) return;
  champDe(P, j).filter(c => forgeValideObjet(P, c, d.offrande, null, j, null, true)).forEach(c =>
    essaie('offrande' + c.id, moinsMana(coutSort(P, j, o, depuis), c.def.cout), fusionAutres(d.coutSup, {sacId: c.id})));
})(variantesMotsClesE);

/* —— Mobilize : la quantité d'une variable ———————————————————————————— */

OPS.mobilise = (g => function* (P, op, ctx) {
  if (op.expr) op = {...op, n: Math.max(0, forgeNombre(P, op.expr, {src: sourceCtx(P, ctx), ctrl: ctx.ctrl, ctx}))};
  yield* g(P, op, ctx);
})(OPS.mobilise);

/* —— Champion —————————————————————————————————————————————————— */

/* Exiler un autre permanent du type dit, ou se sacrifier. Le champion retient l'exilé (`P.cartes[cid].champion`) pour le rendre en partant. */
forgeEffet('Champion', ['Type'], function* (P, t, env) {
  const s = env.src;
  if (!s) return;
  const l = champDe(P, env.ctrl).filter(x => x.id !== s.id && forgeValideObjet(P, x, t.Type, s, env.ctrl, env, true)).map(x => x.id);
  const [id] = l.length ? yield* choisitCartes(P, env.ctrl, l, 1, msg('qv.champion'), 'cartes', 0) : [];
  if (id == null) { sacrifie(P, s.id); return; }
  const nouveau = deplace(P, id, 'exil');
  if (nouveau == null) return;
  P.cartes[s.cid].champion = nouveau;
  emet(P, {t: 'champion', id: s.id, carte: nouveau});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
definisEtendus = (g => function (P, v, env) {
  if (v !== 'ChampionedCard') return g(P, v, env);
  const k = env.src && P.cartes[env.src.cid], o = k && k.champion != null ? obj(P, k.champion) : null;
  return o && o.zone === 'exil' ? [o] : [];
})(definisEtendus);
forgeSait('defini', 'ChampionedCard');
forgeMode('Championed', ['ValidCard', 'ValidSource'], (P, t, e, s, env) => e.t === 'champion' && valideOuRien(P, obj(P, e.id), t.ValidSource, s, env) &&
  valideOuRien(P, obj(P, e.carte), t.ValidCard, s, env));

/* —— Un mot-clé donné pour le tour : Myriad, Annihilator ————————————————— */

forgeSait('kwval', 'myriad', 'annihilator:1');
pompeForge = (g => function (P, objets, t, env) {
  g(P, objets, t, env);
  const dons = String(t.KW || '').split('&').map(k => k.trim()).map(k => /^Myriad$/.test(k) ? capMoteur('Myriad', ATTAQUE_SOI, {op: 'myriade'}) :
    (m => m ? capMoteur('Annihilator ' + m[1], ATTAQUE_SOI, {op: 'annihile', n: +m[1]}) : null)(/^Annihilator:(\d+)$/.exec(k))).filter(Boolean);
  if (!dons.length) return;
  const fd = finForge(t, env) || {fin: 'tour'};
  objets.filter(o => o.zone === 'champ' && !o.lki).forEach(o => (o.anime = o.anime || []).push({fin: fd.fin, capacites: dons}));
  P.ver++;
})(pompeForge);
