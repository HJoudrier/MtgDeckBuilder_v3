/* =====================================================================
   js/forge/regles/forgeVieOuMana.js — Payer un symbole autrement que par sa couleur

   Lot F330. Un symbole phyrexian se paie de sa couleur ou de deux points de
   vie ({W/P}, {G/U/P}) ; un symbole {2/W}, de sa couleur ou de deux manas
   quelconques ; K'rrik offre les deux points de vie pour chaque {B}.

   Le mana d'abord : tant que le coût se paie en mana, rien ne change. Ce
   n'est que lorsqu'il manque qu'un symbole passe à son autre prix, le
   moins de vie possible et jamais la dernière. Qui préfère garder ses
   terrains lance le sort par sa variante « en payant de la vie », ou paie à
   la main depuis une réserve vide.
   ===================================================================== */

const SYMBOLE_SOUPLE = /^\{(?:2\/[WUBRG]|[WUBRG](?:\/[WUBRG])?\/P)\}$/;

/* Les autres prix d'un coût : `[{lettres, vie}]`, un par symbole qui en a un. */
function symbolesSouples(P, j, cout) {
  if (!cout || !cout.sym || !cout.sym.length) return [];
  const noir = cout.couleurs.B > 0 && clesJoueur(P, j, /^PayLifeInsteadOf:B$/).length > 0, r = [];
  for (const s of cout.sym) {
    const souple = SYMBOLE_SOUPLE.test(s);
    if (!souple && !(noir && s === '{B}')) continue;
    r.push({lettres: s.slice(1, -1).split('/').filter(x => /^[WUBRG]$/.test(x)), vie: /\/P\}$/.test(s) || (noir && /^\{(?:2\/)?B\}$/.test(s)), deux: /^\{2\//.test(s)});
  }
  return r;
}

/* Le coût sans ce symbole, `null` s'il n'y est plus (une réduction l'a déjà pris). */
function sansSymbole(cout, lettres, plus) {
  const c = {...cout, couleurs: {...cout.couleurs}, hybrides: cout.hybrides.slice(), generique: cout.generique + plus, total: cout.total - 1 + plus};
  if (lettres.length > 1) {
    const i = c.hybrides.findIndex(h => lettres.every(l => h.includes(l)));
    if (i < 0) return null;
    c.hybrides.splice(i, 1);
  } else { if (!(c.couleurs[lettres[0]] > 0)) return null; c.couleurs[lettres[0]]--; }
  return c;
}

/* Le coût tel qu'on va le payer : `{cout, vie}`, `null` si rien n'y suffit. `plan` dit si un coût se paie en mana. */
function coutSouple(P, j, cout, plan) {
  const l = symbolesSouples(P, j, cout);
  if (!l.length) return null;
  /* Hors de la table, l'IA joue seule : elle garde de quoi survivre au tour d'après. */
  const enVie = !payerVieInterdit(P, j), pv = P.joueurs[j].vie - (P.montre ? 0 : 4);
  /* En largeur : le moins de vie d'abord, et une seule fois chaque façon de répartir. */
  let front = [{cout, vie: 0, i: 0}];
  const parVie = new Map();
  while (front.length) {
    const suite = [];
    for (const f of front) {
      for (let i = f.i; i < l.length; i++) {
        const s = l[i], essais = [];
        if (s.deux) essais.push([2, 0]);
        if (s.vie && enVie && pv > f.vie + 2) essais.push([0, 2]);
        for (const [mana, vie] of essais) {
          const c = sansSymbole(f.cout, s.lettres, mana);
          if (!c) continue;
          const n = {cout: c, vie: f.vie + vie, i: i + 1}, cle = JSON.stringify([c.couleurs, c.hybrides, c.generique, n.vie, n.i]);
          if (parVie.has(cle)) continue;
          parVie.set(cle, n); suite.push(n);
        }
      }
    }
    front = suite;
  }
  return [...parVie.values()].sort((a, b) => a.vie - b.vie).find(n => plan(n.cout)) || null;
}

/* Le plan en mana seul, avant toute conversion : ce que `paieMana()` juge aussi, sans quoi un coût déjà converti le serait deux fois. */
const planMana = planPaiement;
planPaiement = (g => function (P, j, cout, x, pour) {
  const r = g(P, j, cout, x, pour);
  if (r || !cout) return r;
  const s = coutSouple(P, j, cout, c => g(P, j, c, x, pour));
  return s ? g(P, j, s.cout, x, pour) : r;
})(planPaiement);

paieMana = (g => function (P, j, cout, x, pour) {
  if (!cout || !symbolesSouples(P, j, cout).length || planMana(P, j, cout, x, pour)) return g(P, j, cout, x, pour);
  const s = coutSouple(P, j, cout, c => planMana(P, j, c, x, pour));
  if (!s) return false;
  if (s.vie) { payeVie(P, j, s.vie, false); jn(P, 'jn.paiePV', {jo: P.joueurs[j].nom, n: s.vie}); if (pour && pour.sort) pour.sort.viePhyrexienne = s.vie; }
  return g(P, j, s.cout, x, pour);
})(paieMana);

/* —— En vie de son plein gré ————————————————————————————————————————— */

/* À la table seulement : l'IA garde sa vie tant qu'elle a le mana. */
variantesEtendues = (g => function (P, j, o, depuis, essaie) {
  g(P, j, o, depuis, essaie);
  if (!P.montre || (depuis !== 'main' && depuis !== 'commandement') || payerVieInterdit(P, j)) return;
  let c = coutSort(P, j, o, depuis), vie = 0;
  for (const s of symbolesSouples(P, j, c)) if (s.vie) { const n = sansSymbole(c, s.lettres, 0); if (n) { c = n; vie += 2; } }
  if (!vie) return;
  /* Le coût converti ne garde aucun symbole souple : il ne se convertit pas une seconde fois. */
  essaie('enVie', {...c, sym: c.sym.filter(x => !SYMBOLE_SOUPLE.test(x) && x !== '{B}')}, fusionAutres(o.def.coutSup, {vie}));
})(variantesEtendues);

/* —— Compleated ———————————————————————————————————————————————————————— */

/* « Enters with two fewer loyalty counters for each {W/P} paid with life » : la vie versée, de gré ou de force, dit combien. */
motCleForge = (g => function (def, k, face, jetons) {
  const r = g(def, k, face, jetons);
  if (k === 'Compleated') def.params.compleated = true;
  return r;
})(motCleForge);
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id), vie = !o || !o.def.params || !o.def.params.compleated || o.zone !== 'pile' ? 0
    : o.varianteLance === 'enVie' ? 2 * (o.def.cout.sym || []).filter(s => /\/P\}$/.test(s)).length : o.viePhyrexienne || 0;
  const n = yield* g(P, id, ctrl, opts), no = n != null ? obj(P, n) : null;
  if (vie && no && no.zone === 'champ' && no.marq.loyaute != null) { no.marq.loyaute = Math.max(0, no.marq.loyaute - vie); P.ver++; }
  return n;
})(metEnJeu);
