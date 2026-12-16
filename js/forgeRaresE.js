/* =====================================================================
   js/forgeRaresE.js — Lots F315 et suivants : ce qui manque encore à des
   cartes isolées

   - F315 : retirer des marqueurs d'une carte choisie hors du champ
     (`RemoveCounter | Choices$ … | ChoiceZone$ Exile`, Mari, the Killing
     Quill ; Amy Pond).
   ===================================================================== */

/* —— F315 : un marqueur ôté d'une carte en exil ———————————————————————— */

/* Les marqueurs de temps d'une carte suspendue vivent à part (`o.temps`, js/forgeUniquesM.js) : le dernier ôté
   la fait lancer, comme à l'entretien. Le retrait retenu (`RememberRemoved$`) retient la carte, que
   `Count$RememberedSize` compte : le prolongement général, qui ne lit que la source, n'est pas appelé. */
const marqueursEnZone = (o, genre) => genre === 'time' && o.suspendu ? (o.temps || 0) : ((o.marq || {})[genre] || 0);

FORGE_API.RemoveCounter.gen = (g => function* (P, t, env) {
  if (!t.ChoiceZone) return yield* g(P, t, env);
  const genre = genreMarqueur(t.CounterType), zone = ZONES_FORGE[t.ChoiceZone];
  const ids = objetsZone(P, zone).filter(o => o && marqueursEnZone(o, genre) > 0 && forgeValideObjet(P, o, t.Choices, env.src, env.ctrl, env)).map(o => o.id);
  const libre = t.ChoiceOptional === 'True' || t.UpTo === 'True';
  const [id] = ids.length ? yield* choisitCartes(P, env.ctrl, ids, 1, msg('qv.retirerMarqueurs'), undefined, libre ? 0 : 1) : [];
  const o = id != null ? obj(P, id) : null;
  if (!o) return;
  const avant = tempsEnExil(P), dispo = marqueursEnZone(o, genre);
  const k = Math.min(dispo, t.CounterNum === 'All' || t.CounterNum === 'Any' ? Infinity : forgeNombre(P, t.CounterNum || 1, env));
  if (k <= 0) return;
  if (genre === 'time' && o.suspendu) {
    o.temps = dispo - k;
    if (!o.temps) P.enAttente.push({src: o.id, ctrl: o.prop, cap: CAP_SUSPENSION, evt: {t: 'etape', etape: P.etape, actif: P.actif}});
    emetTempsRetires(P, avant, env.ctrl);
  } else {
    o.marq[genre] = dispo - k;
    emet(P, {t: 'marqueurRetire', id: o.id, genre, n: k});
  }
  P.ver++;
  if (t.RememberRemoved === 'True') env.ctx.memo.push(o.id);
  if (t.RememberAmount === 'True') env.ctx.nombre = k;
})(FORGE_API.RemoveCounter.gen);
FORGE_API.RemoveCounter.prepare = (p => function (t, op) {
  if (!t.ChoiceZone) return p ? p.call(this, t, op) : true;
  return !!ZONES_FORGE[t.ChoiceZone] && ZONES_FORGE[t.ChoiceZone] !== 'champ' && !!t.Choices && !!t.CounterType && t.CounterType !== 'Any' &&
    !t.ChoiceNum && t.CounterNumShared !== 'True' && (!p || p.call(this, {...t, ChoiceZone: undefined}, op));
})(FORGE_API.RemoveCounter.prepare);
forgeSait('param', 'RemoveCounter.ChoiceZone');
