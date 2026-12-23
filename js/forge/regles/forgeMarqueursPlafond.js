/* =====================================================================
   js/forge/regles/forgeMarqueursPlafond.js — « This ability can't cause the total number of counters to be greater than N »

   Lot F152. `PutCounter | MaxFromEffect$ 4` (les Clockwork) : la capacité
   ne pose que ce qui reste jusqu'au plafond, le total de marqueurs de ce
   genre sur l'objet, ceux qu'il avait déjà compris.
   ===================================================================== */

etendEffet('PutCounter', ['MaxFromEffect'], (P, t, env) => {
  if (!t.MaxFromEffect) return t;
  const o = forgeDefinis(P, t.Defined || 'Self', env).find(x => x && x.j == null);
  if (!o) return t;
  const reste = Math.max(0, forgeNombre(P, t.MaxFromEffect, env) - ((o.marq || {})[genreMarqueur(t.CounterType)] || 0));
  return {...t, CounterNum: String(Math.min(forgeNombre(P, t.CounterNum || 1, env), reste))};
}, null);
