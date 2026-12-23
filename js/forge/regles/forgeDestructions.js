/* =====================================================================
   js/forge/regles/forgeDestructions.js — « Si elle devait être détruite, à la place… »

   Lot F112. Crackling Emergence et Harmonious Emergence : « If enchanted land
   would be destroyed, instead sacrifice this Aura and that land gains
   indestructible until end of turn ». Sept cartes de Forge écrivent un
   remplacement `Event$ Destroy`.

   `detruitObjet()` n'est pas un générateur et la destruction revient à chaque
   passe des actions d'état : la chaîne de remplacement doit s'achever sur-le-
   champ, sans quoi la même créature serait « détruite » de nouveau avant
   que l'aura soit partie. Seules sont lues les chaînes qu'on sait jouer d'un
   trait : sacrifier la source, accorder un mot-clé à l'objet qui allait
   périr (ou à la source) pour le tour. Une autre forme reste refusée.
   ===================================================================== */

/* La chaîne d'un remplacement de destruction, ou `null`. */
function chaineDestruction(face, nom) {
  const pas = [], vus = new Set();
  for (let n = nom; n; ) {
    if (vus.has(n)) return null;
    vus.add(n);
    const w = forgeSousCapacite(face, n), api = w && forgeApi(w);
    if (api === 'Sacrifice' && Object.keys(w).every(k => /^(DB|SubAbility|SpellDescription)$/.test(k))) pas.push({genre: 'sacrifie'});
    else if (api === 'Pump' && /^(Enchanted|ReplacedCard|Self)$/.test(w.Defined || '') && w.KW && !w.Duration && !w.NumAtt && !w.NumDef &&
      Object.keys(w).every(k => /^(DB|Defined|KW|SubAbility|SpellDescription)$/.test(k))) pas.push({genre: 'pompe', qui: w.Defined === 'Self' ? 'source' : 'objet', mots: motsForge(w.KW)});
    else return null;
    n = w.SubAbility;
  }
  return pas.length ? pas : null;
}

const CHAINES_DESTRUCTION = new WeakMap();

formeRemplacement = (g => function (face, r) {
  if (r.Event === 'Destroy' && r.ValidCard && r.ReplaceWith && !r.Optional && !r.Regeneration && (!r.ActiveZones || r.ActiveZones === 'Battlefield')) {
    const chaine = chaineDestruction(face, r.ReplaceWith);
    if (chaine) { CHAINES_DESTRUCTION.set(r, chaine); return 'destruction'; }
  }
  return g(face, r);
})(formeRemplacement);

/* Le remplacement qui vaut pour cet objet, s'il y en a un. */
function remplacementDestruction(P, o) {
  return remplacementsEnJeu(P).find(({src, r}) => r.forme === 'destruction' &&
    forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true)) || null;
}

detruitObjet = (g => function (P, o, sansRegen) {
  const x = o && o.zone === 'champ' && !o.lki ? remplacementDestruction(P, o) : null;
  if (!x) return g(P, o, sansRegen);
  for (const pas of CHAINES_DESTRUCTION.get(x.r.t) || []) {
    if (pas.genre === 'sacrifie') { if (x.src.zone === 'champ') sacrifie(P, x.src.id); }
    else { const cible = pas.qui === 'source' ? x.src : o; if (cible && cible.zone === 'champ') cible.mods.push({f: 0, e: 0, mots: pas.mots, fin: 'tour'}); }
  }
  P.ver++;
  return false;
})(detruitObjet);

forgeSait('repl', 'Destroy');
forgeSait('param', 'Destroy.ValidCard', 'Destroy.ReplaceWith');
