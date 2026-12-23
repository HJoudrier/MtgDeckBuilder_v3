/* =====================================================================
   js/forge/motsCles/forgeMutation.js — Lot F216 : la mutation (Ikoria)

   « Mutate {2}{U} » : la créature se lance pour ce coût en visant une
   créature non-Humain qu'on possède. À la résolution, elle se fond avec
   elle, au-dessus ou en dessous : le permanent fusionné a les
   caractéristiques de la carte du dessus et toutes les capacités de
   chacune (règle 702.140). Ce n'est pas un nouvel objet : il garde ses
   marqueurs, ses attachements, son mal d'invocation, et rien n'« entre ».
   La cible devenue illégale, le sort se résout comme un sort de créature.

   Comme le Bestow (js/forge/regles/forgeAuras.js), la variante prête au sort une
   définition d'aura le temps du lancement : le choix de la cible et sa
   légalité passent par le même chemin. La résolution est reprise ici avant
   celle des permanents (js/jeu/jeuPile.js).

   Les cartes fusionnées se gardent sur l'objet (`o.mutation`), du dessus
   au dessous ; sa définition en est la somme. Quand il quitte le champ,
   chacune part dans la même zone ; un jeton cesse d'exister.
   ===================================================================== */

motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Mutate:(.+)$/.exec(String(k).trim());
  if (!m) return g(def, k, face, jetons);
  const c = manaSeul(m[1].trim());
  if (!c || !def.types.includes('creature')) return false;
  def.mutate = coutComplet(c).mana;
  (def.motsForge = def.motsForge || []).push('Mutate');
  return true;
})(motCleForge);
forgeSait('kw', 'Mutate');
MOTS_FILTRE.Mutate = 'Mutate';
forgeSait('filtre', 'withMutate', 'withoutMutate');
Object.defineProperty(NOMS_VARIANTES, 'mutate', {get: () => t('variante.mutate'), enumerable: true});

/* La carte lancée en mutation : elle vise une créature non-Humain qu'on possède. */
function defMutation(d) {
  return d._mutation || (d._mutation = {...d, aura: descForge('Creature.nonHuman+YouOwn'), mutationDe: d});
}
variantesMotsClesE = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  if (o.def.mutate && depuis === 'main') essaie('mutate', coutSort(P, j, o, depuis, o.def.mutate), o.def.coutSup || null, defMutation(o.def));
})(variantesMotsClesE);

/* —— La fusion ————————————————————————————————————————————————————— */

/* La définition du permanent fusionné : la carte du dessus, et les capacités de toutes. */
function defMutee(cartes) {
  const defs = cartes.map(c => c.def), haut = defs[0];
  return {...haut, capacites: defs.flatMap(d => d.capacites), statiques: defs.flatMap(d => d.statiques), mots: defs.reduce((m, d) => m | (d.mots || 0), 0),
    params: Object.assign({}, ...defs.slice().reverse().map(d => d.params || {})), motsForge: [...new Set(defs.flatMap(d => d.motsForge || []))], fusion: true};
}

function* fusionne(P, item, sp, cible, base) {
  const j = item.ctrl;
  const i = yield* choisitUn(P, j, [msg('qv.muteDessus'), msg('qv.muteDessous')], msg('q.mutation', {carte: base.nom, cible: cible.def.nom}), 0, item.id);
  P.objets.delete(sp.id);
  const m = cible.mutation || (cible.mutation = {cartes: [{cid: cible.cid, def: cible.def}], fois: 0});
  const neuve = {cid: sp.cid, def: base};
  if (i === 1) m.cartes.push(neuve); else m.cartes.unshift(neuve);
  m.fois++;
  cible.def = defMutee(m.cartes);
  P.ver++;
  jn(P, 'jn.mute', {carte: base.nom, cible: m.cartes[i === 1 ? 0 : 1].def.nom});
  emet(P, {t: 'mute', id: cible.id, cid: sp.cid});
}

resoudre = (g => function* (P, item) {
  if (!item || !item.sort || item.variante !== 'mutate') return yield* g(P, item);
  const sp = obj(P, item.id), ef = item.effets[0], c = ef && ef.cibles[0] ? ef.cibles[0][0] : null;
  const base = (sp && sp.def.mutationDe) || item.def.mutationDe || (sp && P.cartes[sp.cid].def);
  const cible = c != null ? obj(P, c) : null;
  const legale = sp && cible && cible.zone === 'champ' && cibleEncoreLegale(P, c, ef.slots[0], sp, item.ctrl, base.couleurs);
  if (legale) { yield* fusionne(P, item, sp, cible, base); return; }
  /* La cible partie : un sort de créature, sans rien viser. */
  item.variante = null;
  item.effets = [];
  item.def = base;
  if (sp) sp.def = base;
  return yield* g(P, item);
})(resoudre);

/* Le permanent fusionné quitte le champ : chaque carte part dans la même zone. */
deplace = (g => function (P, id, vers, opts) {
  const o = obj(P, id);
  if (!o || o.zone !== 'champ' || !o.mutation) return g(P, id, vers, opts);
  const autres = o.mutation.cartes.filter(c => c.cid !== o.cid), prop = o.prop;
  const n = g(P, id, vers, opts), arrivee = n != null && obj(P, n) ? obj(P, n).zone : (vers === 'dessus' || vers === 'dessous' ? 'bibliotheque' : vers);
  for (const c of autres) {
    const k = P.cartes[c.cid];
    if (!k || k.jeton || arrivee === 'pile') continue;
    const x = creeObjet(P, c.cid, k.prop != null ? k.prop : prop, arrivee);
    if (arrivee === 'champ') { P.champ.push(x.id); emet(P, {t: 'entre', id: x.id, ctrl: x.ctrl}); }
    else if (vers === 'dessous') P.joueurs[x.prop].bibliotheque.unshift(x.id);
    else P.joueurs[x.prop][arrivee].push(x.id);
    emet(P, {t: 'zone', de: 'champ', vers: arrivee, id: x.id});
  }
  return n;
})(deplace);

/* —— Ce qui l'écoute ——————————————————————————————————————————————————— */

forgeMode('Mutates', ['ValidCard'], (P, t, e, s, env) => e.t === 'mute' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));
exprEtendue = (g => function (P, tete, q, env) {
  if (tete === 'Count' && q === 'TimesMutated') { const o = env.src && obj(P, env.src.id); return o && o.mutation ? o.mutation.fois : 0; }
  return g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$TimesMutated');
