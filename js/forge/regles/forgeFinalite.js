/* =====================================================================
   js/forge/regles/forgeFinalite.js — Entrer avec un marqueur parce qu'on a été lancé d'ailleurs

   Lot F114. « You may cast this card from your graveyard. If you do, it
   enters with a finality counter on it » (Hundred-Battle Veteran, Storied
   Veteran), « … enters with a +1/+1 counter on it » (Undead Sprinter) :
   Forge l'écrit comme un déclencheur statique du lancement, qui crée un
   effet de remplacement d'entrée. On le lit pour ce qu'il fait — un marqueur
   de plus à l'entrée quand la carte a été lancée par sa permission — sans
   passer par cet effet.

   - **`TriggerZones$ Stack`** sur « when you cast this spell » (Demigod of
     Revenge) : le sort écoute depuis la pile, ce que le lancement fait déjà
     pour lui ; la zone se tait ;
   - **marqueur de finalité** : un permanent qui en porte un part en exil au
     lieu de mourir (js/jeu/jeuEtat.js `deplace()`, comme l'exhumation).
   ===================================================================== */

/* Le marqueur que cet effet de remplacement ajoute à l'entrée, ou `null`. */
function marqueurDEntreeForge(face, t) {
  const eff = forgeSousCapacite(face, t.Execute);
  if (!eff || forgeApi(eff) !== 'Effect' || !eff.ReplacementEffects) return null;
  const rep = face.svars[eff.ReplacementEffects] ? forgeTable(face.svars[eff.ReplacementEffects]) : null;
  const pose = rep && forgeSousCapacite(face, rep.ReplaceWith);
  if (!rep || rep.Event !== 'Moved' || rep.Destination !== 'Battlefield' || !pose || forgeApi(pose) !== 'PutCounter' || pose.ETB !== 'True') return null;
  if (!/^\d+$/.test(pose.CounterNum || '1') || (pose.Defined && pose.Defined !== 'ReplacedCard')) return null;
  return {genre: genreMarqueur(pose.CounterType), n: +(pose.CounterNum || 1)};
}

declencheurForge = (g => function (def, face, t, jetons) {
  if (t.Mode === 'SpellCast' && t.Static === 'True' && /^Spell\.MayPlaySource$/.test(t.ValidSA || '') && /^Card(\.Self)?$/.test(t.ValidCard || '')) {
    const m = marqueurDEntreeForge(face, t);
    if (m) { def.entreePermis = m; return true; }
  }
  /* Le sort qui écoute depuis la pile : c'est le cas ordinaire du lancement. */
  if (t.Mode === 'SpellCast' && t.TriggerZones === 'Stack' && t.ValidCard === 'Card.Self') { const u = {...t}; delete u.TriggerZones; return g(def, face, u, jetons); }
  return g(def, face, t, jetons);
})(declencheurForge);

/* Le marqueur d'entrée, posé sans passer par une pose de marqueur : la carte entre avec lui. */
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id), m = o && (opts.face || o.def).entreePermis;
  const n = yield* g(P, id, ctrl, opts);
  const no = m && n != null ? obj(P, n) : null;
  if (no && no.varianteLance === 'permis') { no.marq[m.genre] = (no.marq[m.genre] || 0) + m.n; P.ver++; }
  return n;
})(metEnJeu);

forgeSait('param', 'SpellCast.Static');
