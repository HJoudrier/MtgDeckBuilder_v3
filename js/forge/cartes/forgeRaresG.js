/* =====================================================================
   js/forge/cartes/forgeRaresG.js — Lots F324 et F325 : ce qui se décide en entrant

   - F324 : la carte qui prend une forme en entrant, au choix ou à pile ou
     face (Primal Clay, Molten Sentry), ou aux dés (Elvish Impersonators) ;
     qui sacrifie en entrant (Shimatsu, Devouring Hellion) ; qui paie de la
     vie et s'en souvient (Phyrexian Processor, Minion of the Wastes).
   - F325 : une entrée changée depuis le cimetière (Dearly Departed), une
     copie sous condition (Protean Raider), la carte qui s'exile si on ne
     l'a pas lancée (Primeval Spawn), un clone embaumé (Vizier of Many
     Faces), deux noms de carte choisis (Null Chamber).
   ===================================================================== */

/* —— F324 : prendre une forme en entrant ————————————————————————————— */

/* Les effets qu'une carte peut jouer sur elle-même en entrant sans qu'aucun autre remplacement les lise : les mêmes
   que porte `K:ETBReplacement`, écrits ici comme un remplacement `Moved`. */
const API_ENTREE_CHOIX = new Set(['GenericChoice', 'FlipCoin', 'Sacrifice', 'StoreSVar', 'Clone', 'ChangeZone']);
const CLES_ENTREE_SOI = /^(Event|ValidCard|Destination|Layer|ReplacementResult|ReplaceWith|Description|Optional|CheckSVar|SVarCompare|ActiveZones)$/;
entreeSoiForge = (g => function (def, face, r) {
  if (g(def, face, r)) return true;
  if (r.Event !== 'Moved' || r.Destination !== 'Battlefield' || r.ValidCard !== 'Card.Self' || Object.keys(r).some(k => !CLES_ENTREE_SOI.test(k))) return false;
  const w = forgeSousCapacite(face, r.ReplaceWith);
  /* Une carte exilée en entrant doit venir d'ailleurs que de la source : c'est « exile up to X cards », non « exile it instead ». */
  if (!w || !API_ENTREE_CHOIX.has(forgeApi(w)) || (forgeApi(w) === 'ChangeZone' && (w.Defined || w.ETB !== 'True'))) return false;
  const effet = effetForge(face, w, {});
  if (!effet || effet.cibles.length || effet.modes) return false;
  const ent = def.entree = def.entree || {};
  (ent.forge = ent.forge || []).push({effet, optionnel: r.Optional === 'True',
    ...(r.CheckSVar ? {si: {t: {CheckSVar: r.CheckSVar, SVarCompare: r.SVarCompare || 'GE1'}, face}} : {})});
  return true;
})(entreeSoiForge);

/* « CARDNAME is 2/2 with flying » : la carte devient la copie d'elle-même, avec une force et des mots en plus — des
   valeurs copiables, qu'un clone reprendra. */
const formeDeSoi = (t, op) => t.Defined === 'Self' && !t.Choices && !t.CloneTarget && op.slot == null && !!t.SetPower;
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (!formeDeSoi(t, env.op)) return yield* g(P, t, env);
  const o = env.src && obj(P, env.src.id);
  if (!o || o.zone !== 'champ') return;
  o.def = defCopie(o.def, t); o.copie = true; P.ver++;
})(FORGE_API.Clone.gen);

/* Une force écrite `*` et décidée en entrant n'est pas une force que le moteur ignore. */
const FORME_ENTREE = /"(?:SetPower|Power)":"/;
definitionDepuisScript = (g => function (s, fiche, jetons) {
  const r = g(s, fiche, jetons), d = r.def, c = d.couverture;
  if (d.forceVariable && c.etat === 'partielle' && !c.manque.length && d.entree && d.entree.forge
    && FORME_ENTREE.test(JSON.stringify(s.faces[0].svars).replace(/(Set)?Power\$ /g, '"$1Power":"'))) c.etat = 'complete';
  return r;
})(definitionDepuisScript);

/* « Sacrifice any number of… » : de rien à tout, au choix — et non tout dès qu'on accepte. */
FORGE_API.Sacrifice.gen = (g => function* (P, t, env) {
  if (t.Optional !== 'True' || t.StrictAmount || t.Random || t.SacEachValid || t.Destroy || /^\d*$/.test(t.Amount || '') || /Self$/.test(t.SacValid || 'Self')) return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount, env);
  for (const j of joueursForge(P, t, env)) {
    const ids = champDe(P, j).filter(o => forgeValideObjet(P, o, t.SacValid, env.src, env.ctrl, env)).map(o => o.id);
    for (const id of yield* choisitCartes(P, j, ids, n, msg('qv.sacrifier'), 'sacrifice', 0)) {
      const lki = instantane(P, obj(P, id));
      sacrifie(P, id);
      (env.ctx.sacrifies = env.ctx.sacrifies || []).push(lki);
      if (t.RememberSacrificed === 'True') retiensForge(env.ctx, lki.id);
    }
  }
})(FORGE_API.Sacrifice.gen);

/* « As it enters, pay any amount of life » : le montant reste sur la carte, que ses autres lignes liront plus tard par
   le nom de la variable. */
const PAIE_VIE_ENTREE = 'Mandatory PayLife<X>';
FORGE_API.StoreSVar.gen = (g => function* (P, t, env) {
  if (t.Cost !== PAIE_VIE_ENTREE) return yield* g(P, t, env);
  const j = env.ctrl, vie = Math.max(0, P.joueurs[j].vie), max = t.XMax ? Math.min(vie, forgeNombre(P, t.XMax, env)) : vie;
  const opts = Array.from({length: max + 1}, (_, k) => k);
  /* Sans avis, un quart de la vie : assez pour servir, pas assez pour en mourir. */
  const n = max > 0 ? opts[yield question(P, j, 'x', opts, {defaut: Math.min(max, Math.floor(vie / 4)), source: env.src.id})] || 0 : 0;
  if (n) payeVie(P, j, n);
  const c = choixDe(P, env.src);
  (c.vars = c.vars || {})[t.SVar] = n;
  P.ver++;
})(FORGE_API.StoreSVar.gen);
forgeNombre = (g => function (P, v, env) {
  const s = env && env.src, k = s && P.cartes[s.cid], w = k && k.choix && k.choix.vars;
  return w && w[v] != null ? w[v] : g(P, v, env);
})(forgeNombre);
forgeSait('param', 'StoreSVar.XMax', 'Clone.Defined', 'ChangeZone.ETB');

/* —— F325 : les entrées sous condition ———————————————————————————————— */

/* `K:ETBReplacement:Other:X:Mandatory:Graveyard:Creature.Human+YouCtrl` : la carte agit tant qu'elle est au cimetière. */
entreeForgeMotCle = (g => function (def, face, jetons, reste) {
  if (reste[3] !== 'Graveyard') return g(def, face, jetons, reste);
  const effet = effetForge(face, forgeSousCapacite(face, reste[1]), jetons);
  if (!effet || effet.cibles.length || effet.modes || !reste[4]) return false;
  (def.entreeTombe = def.entreeTombe || []).push({effet, valid: reste[4]});
  return true;
})(entreeForgeMotCle);
entreesAutres = (g => function* (P, no) {
  yield* g(P, no);
  for (const J of porteurs(P, 'cimetiere')) for (const id of J.cimetiere.slice()) {
    const o = obj(P, id);
    for (const e of (o && o.def.entreeTombe) || []) if (obj(P, no.id) && forgeValideObjet(P, no, e.valid, o, o.prop, null, true))
      yield* executeOps(P, e.effet.ops, {source: o.id, ctrl: o.prop, cibles: [], trouves: [], x: 0, evt: {t: 'entre', id: no.id}});
  }
})(entreesAutres);

/* « Exile it instead if it wasn't cast or no mana was spent to cast it » : la carte elle-même, avant d'entrer. */
entreeSoiForge = (g => function (def, face, r) {
  if (r.Event === 'Moved' && r.Destination === 'Battlefield' && r.ValidCard === 'Card.Self+!wasCast,Card.Self+CastSa Spell.ManaSpent EQ0') {
    const w = forgeSousCapacite(face, r.ReplaceWith);
    if (w && w.DB === 'ChangeZone' && w.Destination === 'Exile' && w.Defined === 'ReplacedCard' && !w.SubAbility) { def.exileSansMana = true; return true; }
  }
  return g(def, face, r);
})(entreeSoiForge);
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id);
  if (!o || !o.def.exileSansMana || (o.zone === 'pile' && Object.values(manaDepenseDe(o) || {}).some(n => n > 0))) return yield* g(P, id, ctrl, opts);
  jn(P, 'jn.exile', {carte: o.def.nom});
  deplace(P, id, 'exil');
  return null;
})(metEnJeu);

/* « If CARDNAME was embalmed, the token has no mana cost, it's white, and it's a Zombie in addition » : ces trois
   clauses ne valent que pour le jeton né de l'embaumement. */
OPS.embaume = (g => function* (P, op, ctx) {
  const avant = P.embaumement; P.embaumement = true;
  try { yield* g(P, op, ctx); } finally { P.embaumement = avant; }
})(OPS.embaume);
FORGE_API.Clone.gen = (g => function* (P, t, env) {
  if (t.Embalm !== 'True') return yield* g(P, t, env);
  if (!P.embaumement) return yield* g(P, {...t, SetColor: undefined, AddTypes: undefined}, env);
  yield* g(P, t, env);
  const o = env.src && obj(P, env.src.id);
  if (o && o.copie) { o.def = {...o.def, cout: coutManaVide(), mv: 0}; P.ver++; }
})(FORGE_API.Clone.gen);
forgeSait('param', 'Clone.Embalm', 'Clone.RemoveCost');

/* « You and an opponent each choose a card name » : le second nom s'ajoute au premier, les deux sont « the chosen names ». */
FORGE_API.NameCard.prepare = (p => (t, op) => t.Defined === 'ChosenPlayer' || p(t, op))(FORGE_API.NameCard.prepare);
FORGE_API.NameCard.gen = (g => function* (P, t, env) {
  const c = choixDe(P, env.src), premier = c.nom;
  if (t.Defined !== 'ChosenPlayer') { delete c.nomBis; return yield* g(P, t, env); }
  yield* g(P, t, env);
  c.nomBis = c.nom; c.nom = premier;
})(FORGE_API.NameCard.gen);
propObjet = (g => function (P, o, c, p, src, ctrl, env) {
  if (p === 'NamedCard' && P && src) { const k = choixDe(P, src).nomBis; if (k && o.def.nom === k) return true; }
  return g(P, o, c, p, src, ctrl, env);
})(propObjet);

/* « Choose Island or Swamp » : le type de terrain de base, moins ceux que la carte écarte. */
const TERRAINS_CHOISIS = ['plains', 'island', 'swamp', 'mountain', 'forest'];
FORGE_API.ChooseType.prepare = (p => function (t, op) { return (t.Type === 'Basic Land' && !!t.InvalidTypes) || !p || p.call(this, t, op); })(FORGE_API.ChooseType.prepare);
FORGE_API.ChooseType.gen = (g => function* (P, t, env) {
  if (t.Type !== 'Basic Land' || !t.InvalidTypes) return yield* g(P, t, env);
  const exclus = t.InvalidTypes.split(',').map(x => x.trim().toLowerCase()), opts = TERRAINS_CHOISIS.filter(x => !exclus.includes(x));
  choixDe(P, env.src).type = opts[yield* choisitUn(P, env.ctrl, opts.map(majuscule), msg('q.typeTerrainBase'), 0, env.ctx.source)];
})(FORGE_API.ChooseType.gen);
