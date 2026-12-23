/* =====================================================================
   js/jeu/jeuConvocation.js — Payer autrement qu'en mana

   La convocation et l'exploration réduisent ce qu'il reste à payer : ce
   qu'elles peuvent réduire (jugé avant de proposer le sort), puis le choix
   du joueur au moment de payer. Séparé des variantes de lancement
   (js/jeu/jeuVariantes.js).
   ===================================================================== */

/* Les créatures qu'on peut engager pour convoquer : pas celles qui
   produisent du mana, que le paiement compte déjà. */
function convocables(P, j, o) {
  /* Improvise : les artefacts paient le générique comme la convocation. */
  const imp = o && o.def.params.improvise;
  return champDe(P, j).filter(x => (imp ? estType(x, 'artifact') : estCreature(x)) && !x.engage && !x.def.capacites.some(k => k.genre === 'mana'));
}

function moinsGenerique(c, n) {
  const g = Math.min(c.generique, n);
  return g ? {...c, generique: c.generique - g, total: c.total - g} : c;
}

/* Un coût réduit par des créatures convoquées : chacune paie un mana de
   l'une de ses couleurs encore dû, sinon un générique (règle 702.51a). */
function convoque(c, creatures) {
  const r = {...c, couleurs: {...c.couleurs}};
  let libres = 0;
  for (const o of creatures) {
    const k = o.def.couleurs.find(x => r.couleurs[x] > 0);
    if (k) { r.couleurs[k]--; r.total--; continue; }
    /* Un mana hybride accepte l'une ou l'autre de ses couleurs. */
    const h = (r.hybrides || []).findIndex(x => o.def.couleurs.some(y => x.includes(y)));
    if (h >= 0) { r.hybrides = r.hybrides.filter((_, i) => i !== h); r.total--; } else libres++;
  }
  return moinsGenerique(r, libres);
}

/* Les créatures à convoquer, les plus utiles d'abord : celles dont une
   couleur est due. */
function ordreConvocation(P, j, c, o) {
  const utile = o => o.def.couleurs.some(k => c.couleurs[k] > 0 || (c.hybrides || []).some(h => h.includes(k))) ? 1 : 0;
  return convocables(P, j, o).sort((a, b) => utile(b) - utile(a));
}

/* Le coût après convocation des `n` premières créatures et exploration de
   `m` cartes. */
function reduit(o, c, creatures, m) {
  let r = o.def.params.convocation ? convoque(c, creatures) : c;
  return o.def.params.delve ? moinsGenerique(r, m) : r;
}

/* Payer par convocation et exploration ce qu'il faut pour que le reste se
   paie en mana. Le joueur choisit ; s'il choisit trop peu, ou les
   mauvaises couleurs, on prend le plus petit ensemble qui suffit. Rien
   n'est engagé ni exilé tant que le paiement n'est pas assuré. Rend le
   coût qui reste, ou `null`. */
function* paieReductions(P, j, o, mana, x) {
  const d = o.def, pour = {sort: o};
  if (!d.params.convocation && !d.params.delve) return mana;
  if (planPaiement(P, j, mana, x, pour)) return mana;
  const cands = d.params.convocation ? ordreConvocation(P, j, mana, o) : [];
  const cim = d.params.delve ? P.joueurs[j].cimetiere.filter(id => id !== o.id) : [];
  let n = 0;
  while (n < cands.length && !planPaiement(P, j, reduit(o, mana, cands.slice(0, n), cim.length), x, pour)) n++;
  if (!planPaiement(P, j, reduit(o, mana, cands.slice(0, n), cim.length), x, pour)) return null;
  let pris = cands.slice(0, n);
  if (cands.length && n) {
    const ids = yield* choisitCartes(P, j, cands.map(c => c.id), cands.length, msg('qv.convoquer'), 'cartes', n);
    const choix = ids.map(id => obj(P, id));
    if (planPaiement(P, j, reduit(o, mana, choix, cim.length), x, pour)) pris = choix;
  }
  const reste = d.params.convocation ? convoque(mana, pris) : mana;
  let m = 0;
  while (m < cim.length && !planPaiement(P, j, moinsGenerique(reste, m), x, pour)) m++;
  let exiles = cim.slice(0, m);
  if (m) {
    const ids = yield* choisitCartes(P, j, cim, Math.min(reste.generique, cim.length), msg('qv.explorer'), 'cartes', m);
    if (planPaiement(P, j, moinsGenerique(reste, ids.length), x, pour)) exiles = ids;
  }
  const final = moinsGenerique(reste, exiles.length);
  if (!planPaiement(P, j, final, x, pour)) return null;
  pris.forEach(c => engageObjet(P, c));
  /* Ce que « each creature that convoked » désigne ensuite (js/forge/cartes/forgeInstantsB.js). */
  o.convoquees = pris.map(c => c.id);
  exiles.forEach(id => deplace(P, id, 'exil'));
  P.ver++;
  return final;
}
