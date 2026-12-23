/* =====================================================================
   js/forge/motsCles/forgeSpecialisation.js — Lot F217 : la spécialisation (Alchemy)

   « Specialize {5} » : « {5}, discard a card : this creature perpetually
   specializes based on the color of the discarded card. Activate only as a
   sorcery. » Un terrain défaussé compte pour la couleur de son type de
   terrain de base ; une carte de plusieurs couleurs laisse choisir.

   Le script range les faces spécialisées après la première, chacune sous
   un en-tête `SPECIALIZE:WHITE`… que la lecture (js/forge/forgeScript.js) ne
   garde pas : on le relit ici pour étiqueter chaque face d'une lettre de
   couleur. La définition de base porte les cinq (`def.specialisations`) ;
   la carte n'est complète que si chacune l'est.

   Se spécialiser est perpétuel : la définition de la carte change
   (`P.cartes[cid].def`), et celle de l'objet avec, qui ne quitte pas sa
   zone. « When this creature specializes » écoute l'évènement `specialise`.
   ===================================================================== */

const LETTRES_SPECIALISATION = {WHITE: 'W', BLUE: 'U', BLACK: 'B', RED: 'R', GREEN: 'G'};
const COULEUR_DU_TERRAIN = {plains: 'W', island: 'U', swamp: 'B', mountain: 'R', forest: 'G'};

lisScriptForge = (g => function (texte) {
  const r = g(texte);
  if (r.mode !== 'Specialize') return r;
  const etiquettes = [...String(texte || '').matchAll(/^\s*SPECIALIZE:(\w+)/gm)].map(m => LETTRES_SPECIALISATION[m[1]]);
  r.faces.slice(1).forEach((f, i) => { f.specialise = etiquettes[i] || null; });
  return r;
})(lisScriptForge);

definitionAFaces = (g => function (s, fiche, jetons) {
  if (s.mode !== 'Specialize') return g(s, fiche, jetons);
  const av = definitionDepuisScript({faces: [s.faces[0]], mode: ''}, fiche, jetons), def = av.def, c = def.couverture;
  const specs = {}, manque = [];
  let partielle = false;
  for (const f of s.faces.slice(1)) {
    const ar = definitionDepuisScript({faces: [f], mode: ''}, {nom: f.nom, jeton: fiche.jeton}, jetons);
    if (!f.specialise) { manque.push('construction:Specialize'); continue; }
    specs[f.specialise] = ar.def;
    ar.def.couverture.manque.forEach(e => { if (!c.manque.includes(e) && !manque.includes(e)) manque.push(e); });
    if (ar.def.couverture.etat !== 'complete') partielle = true;
  }
  if (Object.keys(specs).length !== 5) manque.push('construction:Specialize');
  def.specialisations = specs;
  if (c.etat === 'complete' && (manque.length || partielle)) c.etat = 'partielle';
  c.manque = c.manque.concat(manque);
  return av;
})(definitionAFaces);

/* « Specialize:N[:nom:texte:paramètres] » : une capacité activée ordinaire, que ses paramètres restreignent ou réduisent. */
motCleForge = (g => function (def, k, face, jetons) {
  const m = /^Specialize:(\d+)(?::([^:]*):([^:]*):(.*))?$/.exec(String(k).trim());
  if (!m) return g(def, k, face, jetons);
  const plus = m[4] ? ' | ' + m[4] : '';
  return capaciteForge(def, face, forgeTable('AB$ Specialize | Cost$ ' + m[1] + ' Discard<1/Card> | SorcerySpeed$ True' + plus + ' | SpellDescription$ Specialize ' + m[1]), jetons);
})(motCleForge);
forgeSait('kw', 'Specialize');

/* Les couleurs selon lesquelles une carte défaussée spécialise. */
function couleursSpecialisation(o) {
  const l = (o.def.couleurs || []).filter(x => 'WUBRG'.includes(x));
  (o.def.sousTypes || []).forEach(s => { if (COULEUR_DU_TERRAIN[s] && !l.includes(COULEUR_DU_TERRAIN[s])) l.push(COULEUR_DU_TERRAIN[s]); });
  return l;
}

forgeEffet('Specialize', [], function* (P, t, env) {
  const o = env.src && obj(P, env.src.id), k = o && P.cartes[o.cid];
  const specs = k && (k.def.specialisations || o.def.specialisations);
  if (!o || o.lki || !specs) return;
  const d = ((env.ctx.coutPaye || {}).defausses || []).map(id => passeOuPresent(P, id)).find(Boolean);
  const lettres = d ? couleursSpecialisation(d).filter(x => specs[x]) : [];
  if (!lettres.length) return;
  const l = lettres.length > 1 ? lettres[(yield* choisitUn(P, env.ctrl, lettres.map(x => msg('couleur.' + x)), msg('q.specialiser'), 0, env.ctx.source)) || 0] : lettres[0];
  const avant = o.def.nom;
  k.def = specs[l];
  o.def = specs[l];
  P.ver++;
  jn(P, 'jn.specialise', {carte: avant, nom: specs[l].nom});
  emet(P, {t: 'specialise', id: o.id});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

forgeMode('Specializes', ['ValidCard'], (P, t, e, s, env) => e.t === 'specialise' && valideOuRien(P, obj(P, e.id), t.ValidCard, s, env));
