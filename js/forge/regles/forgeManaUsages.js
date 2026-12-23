/* =====================================================================
   js/forge/regles/forgeManaUsages.js — Ce qu'un mana restreint paie, au-delà d'un type de sort

   Lot F353. `manaPermis()` (js/jeu/jeuMana.js) ne connaissait que « ce sort »
   et « cette capacité ». Toute autre restriction répondait non : le mana
   d'une pierre de force (« this mana can't be spent to cast a nonartifact
   spell ») ne payait rien du tout, ni un artefact, ni une capacité. Ici :
   - ce que le mana ne peut pas : `CantCastNonArtifactSpells`,
     `CantCastSpellFromHand`, `nonSpell` — tout le reste est permis, un coût
     payé pendant la résolution d'un effet compris ;
   - ce que le coût doit contenir : `CostContainsX`, `CostContainsC` ;
   - `CantPayGenericCosts` : seulement les symboles colorés du coût ;
   - les gestes : retourner une carte, présager, déverrouiller une porte,
     équiper, monter une classe, une capacité power-up, un entretien
     cumulatif.
   ===================================================================== */

/* Le coût en train de se payer : une restriction peut porter sur lui, et non sur ce qu'il achète. */
let COUT_PAYE = null;
const avecCoutPaye = f => function (P, j, cout, x, pour) {
  const avant = COUT_PAYE;
  /* Un essai du solveur peut replier X dans le générique : le coût annoncé, le premier, fait foi. */
  COUT_PAYE = avant || cout;
  try { return f(P, j, cout, x, pour); } finally { COUT_PAYE = avant; }
};
planPaiement = avecCoutPaye(planPaiement);
paieMana = avecCoutPaye(paieMana);

const opCapacite = pour => pour.cap && pour.cap.effet && pour.cap.effet.ops[0] || {};
const lanceDe = s => s.zone === 'pile' ? s.lanceDepuis : s.zone;
const coutAvecX = pour => !!(COUT_PAYE && COUT_PAYE.x > 0) || !!(pour && pour.sort && pour.sort.def.cout.x > 0);
/* Retourner une créature, qu'elle porte ou non son type face visible. */
const retourneAdmis = (P, pour, quoi) => !!(pour && pour.retourne) && (!quoi || estCreature(pour.retourne));

/* Chaque restriction que Forge écrit d'un seul tenant, et ce qu'elle laisse payer. */
const USAGES_MANA = {
  CantCastNonArtifactSpells: (P, pour) => !(pour && pour.sort) || pour.sort.def.types.includes('artifact'),
  CantCastSpellFromHand: (P, pour) => !(pour && pour.sort) || lanceDe(pour.sort) !== 'main',
  nonSpell: (P, pour) => !(pour && pour.sort),
  CostContainsX: (P, pour) => coutAvecX(pour),
  CostContainsC: () => !!(COUT_PAYE && COUT_PAYE.couleurs.C > 0),
  CantPayGenericCosts: () => !!COUT_PAYE && lettresColorees(COUT_PAYE).length > 0,
  CumulativeUpkeep: (P, pour) => !!(pour && pour.cumul),
  'Spell.isCastFaceDown': (P, pour) => !!(pour && pour.sort) && (VARIANTE_ESSAYEE || pour.sort.varianteLance) === 'morph',
  'Static.isTurnFaceUp': (P, pour) => retourneAdmis(P, pour),
  'Static.isTurnFaceUp+Creature': (P, pour) => retourneAdmis(P, pour, true),
  'Static.ManifestUp+Creature': (P, pour) => retourneAdmis(P, pour, true),
  'Static.MorphUp': (P, pour) => retourneAdmis(P, pour),
  'Static.Foretelling': (P, pour) => !!(pour && pour.presage),
  'Static.Unlock': (P, pour) => !!pour && opCapacite(pour).op === 'deverrouille',
  'Activated.Equip': (P, pour) => !!(pour && pour.equip),
  'Activated.PowerUp': (P, pour) => !!pour && !!opCapacite(pour).t && opCapacite(pour).t.PowerUp === 'True',
  'Activated.ClassLevelUp': (P, pour) => !!pour && opCapacite(pour).op === 'niveau',
};
USAGES_MANA['Spell.isCastFaceDown+Creature'] = USAGES_MANA['Spell.isCastFaceDown'];

manaPermis = (g => function (P, j, filtre, pour) {
  const reste = [];
  for (const part of String(filtre).split(',').map(x => x.trim())) {
    if (!USAGES_MANA[part]) reste.push(part);
    else if (USAGES_MANA[part](P, pour)) return true;
  }
  return reste.length > 0 && g(P, j, reste.join(','), pour);
})(manaPermis);

/* —— Jamais le générique ——————————————————————————————————————————————— */

/* Les lettres qu'un coût réclame, une par symbole coloré : un hybride en réclame une, n'importe laquelle des siennes. */
function lettresColorees(cout) {
  const r = [];
  LETTRES_MANA.forEach(k => { for (let i = 0; i < (cout.couleurs[k] || 0); i++) r.push([k]); });
  return [...r, ...cout.hybrides];
}

/* Une source qui ne paie pas le générique ne verse que ce que les symboles colorés demandent :
   ce qui dépasserait ne servirait qu'à lui (Jegantha, the Wellspring). */
sourcesMana = (g => function (P, j, pour) {
  const l = g(P, j, pour);
  if (!COUT_PAYE) return l;
  return l.map(s => {
    const o = obj(P, s.id);
    if (!o || !capacitesDe(P, o).some(k => k.genre === 'mana' && k.restreint === 'CantPayGenericCosts')) return s;
    const options = s.options.map(opt => {
      const dus = lettresColorees(COUT_PAYE);
      return String(opt).split('').filter(c => { const i = dus.findIndex(h => h.includes(c)); if (i < 0) return false; dus.splice(i, 1); return true; }).join('');
    }).filter(Boolean);
    return options.length ? {...s, options, couleurs: [...new Set(options.join('').split(''))], cap: Math.max(...options.map(x => x.length))} : null;
  }).filter(Boolean);
})(sourcesMana);

/* —— Le surplus ————————————————————————————————————————————————————————— */

/* Une source de deux manas engagée pour un coût d'un seul laisse l'autre en
   réserve : il garde sa restriction, au lieu de payer ensuite n'importe quoi. */
let VERSES_RESTREINTS = null;
activeSource = (g => function (P, j, s, option, pour) {
  const o = obj(P, s.id), L = o ? capacitesDe(P, o).filter(k => k.genre === 'mana') : [];
  if (VERSES_RESTREINTS && L.length && L.every(k => k.restreint)) String(option || '').split('').forEach(l => VERSES_RESTREINTS.push({l, valid: L[0].restreint}));
  return g(P, j, s, option, pour);
})(activeSource);
paieMana = (g => function (P, j, cout, x, pour) {
  const J = P.joueurs[j], avant = {...J.pool}, dehors = VERSES_RESTREINTS;
  VERSES_RESTREINTS = [];
  let r, verses;
  try { r = g(P, j, cout, x, pour); } finally { verses = VERSES_RESTREINTS; VERSES_RESTREINTS = dehors; }
  for (const e of r ? verses : []) if (J.pool[e.l] > avant[e.l]) { J.pool[e.l]--; (J.poolR = J.poolR || []).push({l: e.l, valid: e.valid, porte: null, source: null}); }
  return r;
})(paieMana);

/* —— À l'affichage —————————————————————————————————————————————————————— */

/* La réserve dit ce que ce mana paie ; un message par restriction qui n'est pas un type de sort. */
libelleRestriction = (g => function (valid) {
  const v = String(valid || '');
  return /^(CantCastNonArtifactSpells|CantCastSpellFromHand|nonSpell|CostContainsX|CantPayGenericCosts|CumulativeUpkeep)$/.test(v) ? msg('manaR.' + v) : g(valid);
})(libelleRestriction);
