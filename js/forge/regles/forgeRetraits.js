/* =====================================================================
   js/forge/regles/forgeRetraits.js — « …is no longer an Equipment / a creature »

   Lot F150. `Animate | RemoveTypes$ Equipment` (Dancing Sword, Haunted
   Plate Mail), `Artifact` (Neurok Transmuter), `Creature` (Weeping Angel) :
   l'animation ôte ces types. Un type de carte rejoint `retireType`, que la
   couche des caractéristiques lit déjà ; un sous-type se retire de la
   liste des sous-types (`retireNoms`). Les supertypes (Snow) restent hors
   du moteur : ils ne passent pas par cette couche.
   ===================================================================== */

forgeSait('param', 'Animate.RemoveTypes');

const retraitsTenables = t => String(t.RemoveTypes).split(/\s*[,&]\s*/).filter(Boolean).every(x => !FORGE_SUPERS[x]);

FORGE_API.Animate.prepare = (p => function (t, op) {
  return !t.RemoveTypes || t.Duration === 'Perpetual' ? !p || p.call(this, t, op) : retraitsTenables(t) && (!p || p.call(this, {...t, RemoveTypes: undefined}, op));
})(FORGE_API.Animate.prepare);

animeForge = (g => function (P, objets, t, env) {
  if (!t.RemoveTypes || t.Duration === 'Perpetual') return g(P, objets, t, env);
  g(P, objets, {...t, RemoveTypes: undefined}, env);
  const ty = typesForge(t.RemoveTypes), noms = String(t.RemoveTypes).split(/\s*[,&]\s*/).filter(x => x && !FORGE_TYPES_CARTE[x]).map(x => x.toLowerCase());
  objets.filter(o => o && o.j == null && o.zone === 'champ' && !o.lki && o.anime && o.anime.length).forEach(o => {
    const a = o.anime[o.anime.length - 1];
    if (ty.types.length) a.retireType = ty.types;
    if (noms.length) a.retireNoms = noms;
    P.ver++;
  });
})(animeForge);

animation = (g => function (o) {
  const r = g(o);
  if (o.anime && o.anime.some(a => a.retireNoms)) o.anime.forEach(a => { if (a.retireNoms) r.sousTypes = r.sousTypes.filter(s => !a.retireNoms.includes(s)); });
  return r;
})(animation);
