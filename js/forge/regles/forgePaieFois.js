/* =====================================================================
   js/forge/regles/forgePaieFois.js — Lot F224 : « you may pay {1}{G} any number of
   times. When you pay this cost one or more times… »

   Le cycle des Adversaires, Hawkeye, Tranquil Frillback : un coût interne
   `Mana<1 G\NumTimes>` avec `Announce$ NumTimes`. Le joueur annonce combien
   de fois il paie — au plus ce que ses sources permettent, et `AnnounceMax$`
   —, paie le coût autant de fois d'un bloc, et le nombre nourrit la SVar
   `NumTimes` pour la condition et pour `RememberSVarAmount$`.
   ===================================================================== */

const COUT_FOIS = /^Mana<([^\\>]+)\\NumTimes>$/;

/* Le coût de base répété `n` fois. */
function manaFois(base, n) {
  let m = coutManaVide();
  for (let k = 0; k < n; k++) m = sommeMana(m, base);
  return m;
}

coutForge = (g => function (txt) {
  const m = COUT_FOIS.exec(String(txt == null ? '' : txt).trim());
  if (!m) return g(txt);
  const b = g(m[1]);
  return b && b.cout.mana && !b.cout.mana.x && Object.keys(b.cout).length === 1 ? {cout: {mana: coutManaVide(), fois: b.cout.mana}, loyaute: null} : null;
})(coutForge);
forgeSait('cout', 'Mana');

/* Comme coût d'activation (Skeleton Scavengers : « pay {1} for each +1/+1
   counter »), `NumTimes` est une SVar que le moteur ne sait pas payer : la
   capacité est refusée plutôt que d'être gratuite. */
capaciteForge = (g => function (def, face, t, jetons) {
  return COUT_FOIS.test(String(t.Cost || '').trim()) ? null : g(def, face, t, jetons);
})(capaciteForge);
forgeSait('param', 'ImmediateTrigger.Announce', 'ImmediateTrigger.AnnounceMax');

executeForge = (g => function* (P, op, ctx) {
  const c = op.coutInterne && COUT_FOIS.test(op.coutInterne) ? coutForge(op.coutInterne) : null;
  if (!c || op.t.Announce !== 'NumTimes') return yield* g(P, op, ctx);
  const env = {face: op.face, ctx, src: sourceCtx(P, ctx), ctrl: ctx.ctrl, op};
  const plafond = op.t.AnnounceMax ? forgeNombre(P, op.t.AnnounceMax, env) : 20;
  let max = 0;
  while (max < plafond && planPaiement(P, ctx.ctrl, manaFois(c.cout.fois, max + 1), 0)) max++;
  const opts = Array.from({length: max + 1}, (_, i) => i);
  const n = max ? opts[yield question(P, ctx.ctrl, 'x', opts, {defaut: max, source: ctx.source, texte: msg('q.payerFois')})] || 0 : 0;
  if (n && !paieMana(P, ctx.ctrl, manaFois(c.cout.fois, n), 0)) return;
  varsDe(ctx).NumTimes = n;
  return yield* g(P, {...op, coutInterne: null}, ctx);
})(executeForge);
