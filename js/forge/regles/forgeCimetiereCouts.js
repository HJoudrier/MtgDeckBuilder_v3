/* =====================================================================
   js/forge/regles/forgeCimetiereCouts.js — Se lancer depuis le cimetière, par un coût propre

   Lot F120. Deux statiques ouvrent le cimetière à la carte elle-même :
   - `MayPlay | ValidSA$ Spell.Blitz | AffectedZone$ Graveyard` (Sabin,
     Master Monk : « you may cast this from your graveyard using its blitz
     ability ») : la variante blitz seule, comme le warp du cimetière
     (js/forge/motsCles/forgeWarp.js). La permission n'est pas une permission de jouer
     ordinaire, elle ne rend pas la carte lançable à son coût ordinaire ;
   - `AlternativeCost | ValidSA$ Spell.Self | EffectZone$ Graveyard | Cost$ 3 R
     ExileFromGrave<4/Card.Other>` (Squee, Dubious Monarch) : un coût
     alternatif qui ne vaut que depuis le cimetière — la variante n'est donc
     pas offerte depuis la main (js/jeu/jeuVariantesB.js la proposerait sinon).
   ===================================================================== */

const estPermisBlitz = t => !!t && t.MayPlay === 'True' && t.ValidSA === 'Spell.Blitz' && t.AffectedZone === 'Graveyard' && t.Affected === 'Card.Self';
const blitzDuCimetiere = d => !!d.blitz && (d.statiques || []).some(s => s.s === 'forge' && estPermisBlitz(s.t));
const estAltCimetiere = t => !!t && t.Mode === 'AlternativeCost' && t.ValidSA === 'Spell.Self' && t.EffectZone === 'Graveyard' && !t.XAlternative && !t.Announce && !!coutForge(t.Cost);
const altDuCimetiere = d => (d.statiques || []).some(s => s.s === 'forge' && estAltCimetiere(s.t));

statiqueTenable = (g => function (t) {
  if (estPermisBlitz(t)) return t.EffectZone === 'Graveyard';
  if (estAltCimetiere(t)) return true;
  return g(t);
})(statiqueTenable);

variantesEtendues = (g => function (P, j, o, depuis, essaie) {
  const d = o.def;
  if (depuis === 'main' || depuis === 'commandement') {
    /* Un coût alternatif du cimetière ne se paie pas depuis la main. */
    return g(P, j, o, depuis, (v, m, a, df) => {
      const i = /^alt(\d+)$/.exec(v);
      if (i && d.statiques[+i[1]] && d.statiques[+i[1]].t && d.statiques[+i[1]].t.EffectZone === 'Graveyard') return;
      essaie(v, m, a, df);
    });
  }
  if (depuis === 'cimetiere') {
    if (blitzDuCimetiere(d)) essaie('blitz', coutSort(P, j, o, depuis, d.blitz.mana), fusionAutres(d.coutSup, autresCout(d.blitz)));
    (d.statiques || []).forEach((s, i) => {
      if (s.s !== 'forge' || !estAltCimetiere(s.t)) return;
      const env = {face: s.face, ctx: {cibles: [], memo: [], memoJ: []}, src: o, ctrl: j, op: {}, base: true}, c = coutForge(s.t.Cost);
      if (c && conditionForge(P, s.t, env)) essaie('alt' + i, coutSort(P, j, o, depuis, c.cout.mana), autresCout(c.cout));
    });
  }
  return g(P, j, o, depuis, essaie);
})(variantesEtendues);

lancableDuCimetiere = (g => function (d, o, P) { return blitzDuCimetiere(d) || altDuCimetiere(d) || g(d, o, P); })(lancableDuCimetiere);

/* La permission de blitz n'est pas une permission de jouer ordinaire. */
statiquesPermis = (g => function (P) { return g(P).filter(x => !estPermisBlitz(x.s.t)); })(statiquesPermis);

forgeSait('param', 'Continuous.ValidSA');
