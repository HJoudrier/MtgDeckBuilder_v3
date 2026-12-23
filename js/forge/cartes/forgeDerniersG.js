/* =====================================================================
   js/forge/cartes/forgeDerniersG.js — Du mana venu d'ailleurs, et teinté

   Lot F365, ce qui touche au mana :
   - une capacité de mana que n'importe quel joueur active à son propre tour
     (Mana Cache), ou depuis le cimetière (Jack-o'-Lantern) ;
   - « add one mana of any type that land could produce », où ce terrain est
     celui qu'on vient de dégager pour payer (Benthic Explorers) ;
   - un effet qui change la couleur du mana produit : le blanc d'une plaine
     (Quarum Trench Gnomes), celui des montagnes (Chaos Moon), toutes ses
     couleurs en blanc (False Dawn) ;
   - une capacité dont le générique se paie en engageant des créatures
     (Heirloom Epic).
   Limite, la même que pour la conversion du mana (js/forge/regles/forgeManaD.js) :
   la teinte joue sur les sources, non sur la réserve déjà remplie.
   ===================================================================== */

/* —— Les capacités de mana qu'on active d'ailleurs ————————————————————————— */

capaciteForge = (g => function (def, face, t, jetons) {
  const api = forgeApi(t);
  if (api === 'Mana' && t.Activator === 'Player' && t.PlayerTurn === 'True' && t.ActivationPhases === 'Upkeep->Main2') {
    if (!g(def, face, {...t, Activator: undefined, PlayerTurn: undefined, ActivationPhases: undefined}, jetons)) return false;
    def.capacites[def.capacites.length - 1].tous = true;
    return true;
  }
  if (api === 'Mana' && t.ActivationZone === 'Graveyard') {
    const c = coutForge(t.Cost), options = optionsMana(t.Produced, 1);
    if (!c || !c.cout.exileSoi || autresCoutsDeMana(c.cout) || t.SubAbility || t.Amount || t.RestrictValid || !options.length || !tableJouable(t)) return false;
    def.capacites.push({genre: 'mana', zone: 'cimetiere', cout: c.cout, options, texte: texteForge(face, t)});
    return true;
  }
  if (api === 'ManaReflected' && t.Valid === 'Defined.Untapped' && t.ColorOrType === 'Type' && t.ReflectProperty === 'Produce' && !t.SubAbility) {
    const c = coutForge(t.Cost);
    if (!c || !c.cout.degageAutres) return false;
    def.capacites.push({genre: 'mana', cout: c.cout, options: [], degageReflete: true, texte: texteForge(face, t)});
    return true;
  }
  /* Autant de créatures engagées, autant de générique en moins : une capacité par nombre, le joueur prend celle qu'il veut. */
  if (t.TapCreaturesForMana === 'True') {
    const m = /^(\d+) T$/.exec(t.Cost || ''), u = {...t};
    delete u.TapCreaturesForMana;
    if (!m || def.capacites.some(k => k.genre === 'activee' && k.unefois)) return false;
    for (let n = 0; n <= +m[1]; n++) if (!g(def, face, {...u, Cost: `${+m[1] - n} T${n ? ` tapXType<${n}/Creature>` : ''}`}, jetons)) return false;
    return true;
  }
  return g(def, face, t, jetons);
})(capaciteForge);
const autresCoutsDeMana = c => Object.keys(c).some(k => k !== 'mana' && k !== 'exileSoi');
forgeSait('param', 'Draw.TapCreaturesForMana', 'Mana.Activator', 'Mana.PlayerTurn');

activationInterdite = (g => function (P, j, o, k) {
  if (k.tous && (P.actif !== j || ['fin', 'nettoyage', 'degagement'].includes(P.etape))) return true;
  if (k.genre === 'mana' && k.zone === 'cimetiere' && o.zone !== 'cimetiere') return true;
  return g(P, j, o, k);
})(activationInterdite);

/* Cette capacité-ci échappe-t-elle au geste ordinaire, qui ne connaît que ses propres permanents et des couleurs écrites d'avance ? */
const manaDAilleurs = (o, k, j) => !!k && k.genre === 'mana' && ((!!k.tous && o.zone === 'champ' && o.ctrl !== j) || (k.zone === 'cimetiere' && o.zone === 'cimetiere' && o.prop === j) || (!!k.degageReflete && o.zone === 'champ' && o.ctrl === j));
const payableDAilleurs = (P, j, o, k) => !activationInterdite(P, j, o, k) && coutAutrePossible(P, j, o, k.cout) &&
  (!k.cout.mana || !k.cout.mana.total || !!planPaiement(P, j, k.cout.mana, 0, {capacite: o}));

actionsManaAutre = (g => function (P, j) {
  const r = g(P, j);
  if (!P.montre) return r;
  const ajoute = o => capacitesDe(P, o).forEach((k, i) => {
    if (manaDAilleurs(o, k, j) && payableDAilleurs(P, j, o, k) && !r.some(a => a.id === o.id && a.i === i)) r.push({k: 'manaAutre', id: o.id, i});
  });
  P.champ.forEach(id => { const o = obj(P, id); if (o.ctrl !== j && o.def.capacites.some(k => k.tous)) ajoute(o); });
  P.joueurs[j].cimetiere.forEach(id => { const o = obj(P, id); if (o.def.capacites.some(k => k.genre === 'mana' && k.zone === 'cimetiere')) ajoute(o); });
  return r;
})(actionsManaAutre);

/* Ce que ces terrains-là savent produire, une lettre par option. */
function lettresDesTerrains(P, terrains) {
  const r = new Set();
  terrains.forEach(x => capacitesDe(P, x).forEach(m => { if (m.genre === 'mana') (m.options || []).forEach(s => String(s).split('').forEach(l => r.add(l))); }));
  return [...r];
}

activeManaAutre = (g => function* (P, j, a) {
  const o = obj(P, a.id), k = o && capacitesDe(P, o)[a.i];
  if (!o || !manaDAilleurs(o, k, j)) return yield* g(P, j, a);
  if (!payableDAilleurs(P, j, o, k)) return false;
  if (k.cout.mana && k.cout.mana.total && !paieMana(P, j, k.cout.mana, 0, {capacite: o})) return false;
  const engages = k.degageReflete ? P.champ.filter(id => obj(P, id).engage) : [];
  yield* paieAutre(P, j, o, k.cout);
  const options = k.degageReflete ? lettresDesTerrains(P, engages.map(id => obj(P, id)).filter(x => x && !x.engage)) : k.options;
  if (!options.length) return true;
  const option = yield* choisitManaOption(P, j, options, o.id, 0);
  if (option) ajouteMana(P, j, option);
  jn(P, 'jn.activeMana', {jo: P.joueurs[j].nom, carte: o.def.nom, mana: msg('jn.mana', {o: option || ''})});
  return true;
})(activeManaAutre);

/* —— Le mana teinté ———————————————————————————————————————————————————— */

/* `ReplaceOnly$` : la seule lettre changée ; `ReplaceColor$` : toutes les couleurs, l'incolore reste ; `ReplaceType$` : tout. */
function teinteForge(face, r) {
  const w = r.Event === 'ProduceMana' && r.ReplaceWith ? forgeSousCapacite(face, r.ReplaceWith) : null;
  if (!w || w.DB !== 'ReplaceMana' || w.SubAbility || w.ReplaceAmount) return null;
  const vers = {White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G'}[w.ReplaceColor] || w.ReplaceColor || w.ReplaceType || '';
  if (!/^[WUBRGC]$/.test(vers) || (w.ReplaceOnly && !/^[WUBRGC]$/.test(w.ReplaceOnly))) return null;
  if (r.ValidSA ? r.ValidSA !== 'SpellAbility.YouCtrl' : !/^(Card\.IsRemembered|Mountain)$/.test(r.ValidCard || '')) return null;
  return {vers, change: l => w.ReplaceOnly ? l === w.ReplaceOnly : w.ReplaceColor ? l !== 'C' : true};
}
formeRemplacementD = (g => function (face, r) { return g(face, r) || (teinteForge(face, r) ? 'manaTeinte' : null); })(formeRemplacementD);

const convertitLeBlanc = (P, j) => statiquesMode(P, 'ManaConvert').some(x => x.s.t.ManaConversion === 'White->AnyColor' && joueurStatique(P, j, x.s.t.ValidPlayer, x.src, envStatique(x.src, x.s)));
sourcesMana = (g => function (P, j, pour) {
  const l = g(P, j, pour);
  if (!l.length || !(P.effets || []).length || !aForme(P, 'manaTeinte')) return l;
  const rs = remplacementsEnJeu(P).filter(x => x.r.forme === 'manaTeinte'), blanc = convertitLeBlanc(P, j);
  return l.map(s => {
    const o = obj(P, s.id);
    let options = s.options;
    for (const {src, r} of rs) {
      if (r.t.ValidSA ? src.ctrl !== j : !(o && o.zone === 'champ' && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true))) continue;
      const f = teinteForge(r.face, r.t);
      options = [...new Set(options.map(x => x.split('').map(c => f.change(c) ? f.vers : c).join('')))];
    }
    const n = options === s.options ? s : {...s, options, couleurs: [...new Set(options.join('').split(''))]};
    return blanc && n.options.some(x => /^W+$/.test(x)) ? sourceConvertie(n) : n;
  });
})(sourcesMana);
forgeSait('param', 'ProduceMana.ValidSA', 'ReplaceMana.ReplaceOnly', 'ReplaceMana.ReplaceColor');

/* Un seuil modulo : `M21` se lit « le reste par deux vaut un » (Chaos Moon). */
seuilForge = (g => function (P, n, cmp, env) {
  const m = /^M(\d)(\d)$/.exec(cmp || '');
  return m ? n % +m[1] === +m[2] : g(P, n, cmp, env);
})(seuilForge);
