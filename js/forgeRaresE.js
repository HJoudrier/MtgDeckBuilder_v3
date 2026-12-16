/* =====================================================================
   js/forgeRaresE.js — Lots F315 et suivants : ce qui manque encore à des
   cartes isolées

   - F315 : retirer des marqueurs d'une carte choisie hors du champ
     (`RemoveCounter | Choices$ … | ChoiceZone$ Exile`, Mari, the Killing
     Quill ; Amy Pond).
   - F316 : « if a source you controlled dealt 5 or more damage this turn »
     (Dragon Cultist), le total du tour de chaque source.
   - F317 : un effet joué au lieu du dégagement (Freyalise's Winds,
     Bewitching Leechcraft).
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

/* —— F316 : une source qu'on contrôlait a infligé N dégâts ce tour ——————— */

/* « If a source you controlled dealt 5 or more damage this turn » (Dragon Cultist) : chaque source garde le total
   de ses dégâts du tour, à tout ce qu'elle a touché, avec le contrôleur qu'elle avait en les infligeant. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if ((e.t !== 'degatsJoueur' && e.t !== 'degatsObjet') || e.source == null) return;
  const h = histoire(P), d = (h.degatsSource = h.degatsSource || {});
  const x = d[e.source] = d[e.source] || {n: 0, ctrl: e.ctrl};
  x.n += e.n || 0;
})(noteHistorique);

const SOURCE_UNIQUE = /^You\.damageDoneSingleSource (GE|GT|EQ)(\d+)$/;
/* La condition se range sous un nom à elle, que `conditionForge()` juge ; l'ancienne liste des joueurs cochés la refuserait. */
declencheurForge = (g => function (def, face, t, jetons) {
  const m = t.CheckDefinedPlayer && SOURCE_UNIQUE.exec(t.CheckDefinedPlayer);
  if (!m) return g(def, face, t, jetons);
  const u = {...t, SourceUniqueDegats: m[1] + ' ' + m[2]};
  delete u.CheckDefinedPlayer;
  return g(def, face, u, jetons);
})(declencheurForge);
conditionForge = (g => function (P, t, env) {
  if (t.SourceUniqueDegats) {
    const [op, n] = t.SourceUniqueDegats.split(' ');
    if (!Object.values(histoire(P).degatsSource || {}).some(x => x.ctrl === env.ctrl && compareForge(x.n, op, +n))) return false;
  }
  return g(P, t, env);
})(conditionForge);

/* —— F317 : un effet au lieu du dégagement ——————————————————————————— */

/* « If a permanent with a wind counter on it would untap during its controller's untap step, remove all wind
   counters from it instead » (Freyalise's Winds), ou le remplacement qu'une aura accorde (Bewitching Leechcraft,
   qui dégage elle-même la créature si un marqueur a été ôté). Le dégagement ne se fait pas ; la chaîne se joue
   juste après, comme les suites de dégâts (`suiteRemplacement()`, js/forgeRemplacementsC.js). Seul le joueur
   actif dégage : « during its controller's untap step » est toujours vrai ici. */
const CHAINES_DEGAGEMENT = new WeakMap();
function chaineDegagement(x) {
  if (!CHAINES_DEGAGEMENT.has(x.t)) {
    const e = effetForge(x.face, forgeSousCapacite(x.face, x.t.ReplaceWith), {});
    CHAINES_DEGAGEMENT.set(x.t, e && !e.cibles.length && !e.modes ? e : null);
  }
  return CHAINES_DEGAGEMENT.get(x.t);
}

formeRemplacement = (g => function (face, r) {
  const f = g(face, r);
  if (f || r.Event !== 'Untap' || !r.ReplaceWith || r.Layer || !r.ValidCard || (r.ValidStepTurnToController && r.ValidStepTurnToController !== 'You')) return f;
  if (r.ActiveZones && r.ActiveZones !== 'Battlefield') return null;
  return chaineDegagement({t: r, face}) ? 'degageAuLieu' : null;
})(formeRemplacement);

/* Le remplacement qui vaut pour ce permanent, le sien d'abord. */
function degagementRemplace(P, o) {
  return [...(o.def.remplacements || []).map(r => ({src: o, r})), ...remplacementsEnJeu(P).filter(x => x.src.id !== o.id || !(o.def.remplacements || []).includes(x.r))]
    .find(({src, r}) => r.forme === 'degageAuLieu' && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true));
}

degagement = (g => {
  const empecheAvant = degagementEmpeche;
  return function (P) {
    const remplaces = P.champ.map(id => obj(P, id)).filter(o => o && o.ctrl === P.actif && o.engage && !o.exerce && !empecheAvant(P, o))
      .map(o => ({o, x: degagementRemplace(P, o)})).filter(y => y.x);
    g(P);
    for (const {o, x} of remplaces) {
      suiteRemplacement(P, chaineDegagement(x.r).ops, {source: x.src.id, ctrl: x.src.ctrl, cibles: [], trouves: [], x: 0,
        memo: [], memoJ: [], evt: {t: 'remplace', id: o.id}});
    }
  };
})(degagement);
degagementEmpeche = (g => function (P, o) { return g(P, o) || !!degagementRemplace(P, o); })(degagementEmpeche);
forgeSait('param', 'Untap.ReplaceWith');
