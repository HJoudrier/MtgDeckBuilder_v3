/* =====================================================================
   js/forge/motsCles/forgeMotsTexte.js — Changer les mots d'une carte

   Lot F334 :
   - « replacing all instances of one color word with another » (Mind Bend,
     Glamerdye, Crystal Spray…) et l'équivalent pour un type de terrain ou
     de créature (Artificial Evolution) ;
   - « The same is true for protection, landwalk, fear… » : les mots-clés à
     objet qu'une statique partage (Cairn Wanderer, Escaped Shapeshifter).

   Un mot de la carte est partout dans son script : c'est lui qu'on réécrit,
   puis on relit la carte. Les symboles de mana ne sont pas des mots, le nom
   non plus. On ne propose que les mots que la carte porte : remplacer un
   mot absent ne changerait rien.
   ===================================================================== */

const MOTS_COULEUR = [['W', 'White'], ['U', 'Blue'], ['B', 'Black'], ['R', 'Red'], ['G', 'Green']];
const MOTS_TERRAIN = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];

/* La fiche dont vient une définition, pour pouvoir la relire autrement. */
const FICHES_DEF = new WeakMap();
definitionForge = (g => function (fiche) {
  const d = g(fiche);
  if (d) FICHES_DEF.set(d, fiche);
  return d;
})(definitionForge);

/* Le même mot, avec sa majuscule, en minuscules, ou précédé de « non ». */
function remplaceMot(texte, de, vers) {
  return texte.replace(new RegExp('\\b(non)?' + de + '(walk)?\\b', 'g'), '$1' + vers + '$2')
    .replace(new RegExp('\\b(non)?' + de.toLowerCase() + '(walk)?\\b', 'g'), '$1' + vers.toLowerCase() + '$2');
}
/* Ce qui, dans un script, n'est pas du texte de règle : le nom et le coût, les couleurs d'une carte ; pour une couleur, la ligne de types non plus. */
const horsTexte = (l, jeton) => /^(Name|ManaCost|Loyalty|PT|DeckHas|DeckHints|DeckNeeds|AI)\b/.test(l) || (!jeton && /^Colors:/.test(l));
const scriptChange = (s, de, vers, jeton) => String(s || '').split('\n').map(l => horsTexte(l, jeton) ? l : remplaceMot(l, de, vers)).join('\n');
const scriptPorte = (s, mot) => String(s || '').split('\n').some(l => !horsTexte(l) && !/^Oracle:/.test(l) && remplaceMot(l, mot, '#') !== l);

/* La définition dont le texte a changé : relue depuis son script quand on l'a, recopiée sinon. */
function defAuxMotsChanges(def, de, vers) {
  const f = FICHES_DEF.get(def);
  if (!f) return {...defTexteChange(def, de, vers), nom: def.nom};
  const jetons = Object.fromEntries(Object.entries(f.forgeJetons || {}).map(([n, s]) => [n, scriptChange(s, de, vers, true)]));
  return definitionForge({...f, forge: scriptChange(f.forge, de, vers), forgeJetons: jetons}) || def;
}
function motsDuTexte(def, mots) {
  const f = FICHES_DEF.get(def);
  if (f) return mots.filter(m => scriptPorte(f.forge, m));
  const s = JSON.stringify([def.sousTypes, def.capacites, def.statiques, def.sort, def.params, def.entree, def.aura], (k, v) => k === 'jetons' || k === 'texte' ? undefined : v) || '';
  return mots.filter(m => remplaceMot(s, m, '#') !== s);
}

/* Un sort en pile garde ses effets déjà choisis : leurs mots changent sur place, les cibles restent. */
function changeMotEnPile(P, o, de, vers) {
  P.pile.filter(it => !it.capacite && it.id === o.id && it.effets).forEach(it => {
    it.effets = it.effets.map(ef => ({...ef, ops: defTexteChange(ef.ops, de, vers), slots: ef.slots ? defTexteChange(ef.slots, de, vers) : ef.slots}));
  });
}

const MOT_CHANGEABLE = {'ChooseBasicLandType ChooseBasicLandType': 'terrain', 'ChooseCreatureType ChooseCreatureType': 'creature'};
const quelMotChange = t => t.ChangeColorWord === 'Choose Choose' ? 'couleur' : MOT_CHANGEABLE[t.ChangeTypeWord] || null;
FORGE_API.ChangeText.prepare = (p => function (t, op) { return !!quelMotChange(t) || !p || p.call(this, t, op); })(FORGE_API.ChangeText.prepare);
FORGE_API.ChangeText.gen = (g => function* (P, t, env) {
  const genre = quelMotChange(t);
  if (!genre) return yield* g(P, t, env);
  for (const o of objetsForge(P, t, env, 'Targeted').filter(x => x && x.j == null && !x.lki && (x.zone === 'champ' || x.zone === 'pile'))) {
    const types = () => (o.def.sousTypes || []).map(x => x.charAt(0).toUpperCase() + x.slice(1));
    const de0 = motsDuTexte(o.def, genre === 'couleur' ? MOTS_COULEUR.map(x => x[1]) : genre === 'terrain' ? MOTS_TERRAIN : types());
    if (!de0.length) continue;
    const dit = m => { const c = MOTS_COULEUR.find(x => x[1] === m); return c ? msg('couleur.' + c[0]) : m; };
    const de = de0[yield* choisitUn(P, env.ctrl, de0.map(dit), msg('q.motRemplace', {carte: o.def.nom}), 0, env.ctx.source)];
    let vers0 = genre === 'couleur' ? MOTS_COULEUR.map(x => x[1]) : genre === 'terrain' ? MOTS_TERRAIN : typesEnPresence(P);
    vers0 = vers0.filter(x => x !== de && !String(t.ForbiddenNewTypes || '').split(',').includes(x));
    if (!vers0.length) continue;
    const vers = vers0[yield* choisitUn(P, env.ctrl, vers0.map(dit), msg('q.motNouveau', {de: dit(de)}), 0, env.ctx.source)];
    const avant = o.def;
    if (o.zone === 'pile') changeMotEnPile(P, o, de, vers);
    o.def = defAuxMotsChanges(avant, de, vers);
    if (t.Duration !== 'Permanent' && o.zone === 'champ') (P.defsDuTour = P.defsDuTour || []).push({id: o.id, avant, apres: o.def});
    P.ver++;
    jn(P, 'jn.motDevient', {carte: o.def.nom, de: dit(de), vers: dit(vers)});
  }
})(FORGE_API.ChangeText.gen);
forgeSait('param', 'ChangeText.ChangeColorWord', 'ChangeText.ForbiddenNewTypes');

/* Les types de créature qu'on voit dans la partie : deux mille types ne se proposent pas un par un. */
function typesEnPresence(P) {
  const n = new Map();
  P.objets.forEach(o => { if (o.def && o.def.types.includes('creature')) (o.def.sousTypes || []).forEach(x => n.set(x, (n.get(x) || 0) + 1)); });
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([x]) => x.charAt(0).toUpperCase() + x.slice(1));
}

/* —— Les mots-clés à objet qu'une statique partage ——————————————————————————————— */

const PARTAGE_A_OBJET = /^(Protection|ProtectionColor|Landwalk|Fear)$/;
const estPartageLarge = t => !!t.SharedKeywordsZone && (t.AffectedDefined === 'Self' ? !t.Affected : t.AffectedDefined === 'Equipped' && t.Affected === 'Creature') &&
  String(t.AddKeyword || '').split('&').every(k => PARTAGE_A_OBJET.test(k.trim()) || MOTS_ANGLAIS[k.trim().toLowerCase()]);
statiqueTenable = (g => function (t) { return estPartageLarge(t) ? g({...t, AddKeyword: 'Flying'}) : g(t); })(statiqueTenable);
/* La part en bits suit la voie ordinaire ; le reste se lit au moment où il compte. */
FORGE_STATIQUES.Continuous = (g => function (P, src, s, o, r) {
  if (!estPartageLarge(s.t) || !/Protection|Landwalk|Fear/.test(s.t.AddKeyword)) return g(P, src, s, o, r);
  const bits = s.t.AddKeyword.split('&').map(k => k.trim()).filter(k => !PARTAGE_A_OBJET.test(k));
  if (bits.length) g(P, src, {...s, t: {...s.t, AddKeyword: bits.join(' & ')}}, o, r);
})(FORGE_STATIQUES.Continuous);
/* Ce que la carte emprunte : {couleurs, filtres, passage, peur}, ou null. */
function empruntsLarges(P, o) {
  if (o.zone !== 'champ') return null;
  /* Les siennes, et celles de l'équipement qu'elle porte (Eater of Virtue). */
  const large = (x, par) => (x.def.statiques || []).filter(s => s.s === 'forge' && s.t && s.t.AffectedDefined === par && estPartageLarge(s.t) && /Protection|Landwalk|Fear/.test(s.t.AddKeyword)).map(s => [x, s]);
  const l = [...large(o, 'Self'), ...P.champ.map(id => obj(P, id)).filter(a => a.att === o.id).flatMap(a => large(a, 'Equipped'))];
  if (!l.length) return null;
  const r = {couleurs: [], filtres: [], passage: [], peur: false};
  for (const [porteur, s] of l) {
    const noms = s.t.AddKeyword.split('&').map(k => k.trim());
    for (const x of objetsDesZones(P, s.t.SharedKeywordsZone, s.t.SharedRestrictions || 'Card', envStatique(porteur, s))) {
      if (x.id === o.id) continue;
      const p = x.def.params || {}, mods = x.zone === 'champ' ? x.mods || [] : [];
      if (noms.some(k => /^Protection/.test(k))) r.couleurs.push(...(x.zone === 'champ' ? protectionsDe(x) : p.protection || []));
      if (noms.includes('Protection')) r.filtres.push(...(p.protectionFiltres || []));
      if (noms.includes('Landwalk')) r.passage.push(...(p.passage || []), ...mods.flatMap(m => m.passage || []));
      if (noms.includes('Fear') && (p.peur || mods.some(m => m.peur))) r.peur = true;
    }
  }
  return r;
}
statiquesForgeSur = (g => function (P, o) {
  const r = g(P, o), e = empruntsLarges(P, o);
  if (e && (e.couleurs.length || e.filtres.length)) {
    o._statProt = [...(o._statProt || []), ...e.couleurs]; o._statProtF = [...(o._statProtF || []), ...e.filtres];
    r.mots |= MOT.PROTECTION;
  }
  return r;
})(statiquesForgeSur);
peutBloquer = (g => function (P, b, a) {
  const e = empruntsLarges(P, a);
  if (!e || (!e.passage.length && !e.peur)) return g(P, b, a);
  const m = {f: 0, e: 0, mots: 0, passage: e.passage, peur: e.peur};
  a.mods.push(m);
  try { return g(P, b, a); } finally { a.mods.splice(a.mods.indexOf(m), 1); }
})(peutBloquer);
