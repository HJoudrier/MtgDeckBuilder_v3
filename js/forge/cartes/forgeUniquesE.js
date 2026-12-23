/* =====================================================================
   js/forge/cartes/forgeUniquesE.js — Lot F203 : ce qu'une seule carte demandait, V

   - Un permanent mis au cimetière par un sort ou une capacité adverse
     (`ChangesZone | ValidCause$`, Sacred Ground) ; un permanent retourné
     face visible par soi (`TurnFaceUp | ValidCause$`, Growing Dread) ;
   - une protection gagnée pour toujours (Opal Titan) ;
   - un attaquant bloqué par au moins deux créatures (Seifer) ;
   - les créatures qui meurent ne déclenchent rien (Hushbringer) ;
   - « when you lose control of the artifact » : le contrôleur d'avant
     (Magus of the Unseen).
   ===================================================================== */

/* La cause est notée sur l'évènement de zone (js/forge/cartes/forgeUniquesD.js). */
FORGE_MODES.ChangesZone = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.ValidCause || e.t !== 'zone') return !t.ValidCause;
  const m = /^(?:SpellAbility|Card|Spell|Activated)(?:\.(OppCtrl|YouCtrl))?$/.exec(t.ValidCause);
  if (!m || e.causeCtrl == null) return false;
  return !m[1] || (m[1] === 'OppCtrl' ? e.causeCtrl !== s.ctrl : e.causeCtrl === s.ctrl);
})(FORGE_MODES.ChangesZone);

/* Seul le contrôleur retourne son permanent face visible. */
FORGE_MODES.TurnFaceUp = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.ValidCause) return true;
  const m = /^(?:SpellAbility|Card|Activated)(?:\.(OppCtrl|YouCtrl))?$/.exec(t.ValidCause);
  return !!m && (!m[1] || (m[1] === 'OppCtrl' ? e.ctrl !== s.ctrl : e.ctrl === s.ctrl));
})(FORGE_MODES.TurnFaceUp);

/* « Gains protection … » pour toujours : ce que l'effet ajoute à la
   protection du tour passe à la protection durable (js/forge/regles/forgePompesAccords.js). */
FORGE_API.Protection.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'Permanent') return yield* g(P, t, env);
  const avant = new Map(P.champ.map(id => { const o = obj(P, id); return [id, [(o.protTemp || []).length, (o.protFiltresTemp || []).length]]; }));
  const t2 = {...t};
  delete t2.Duration;
  yield* g(P, t2, env);
  P.champ.forEach(id => {
    const o = obj(P, id), [c0, f0] = avant.get(id) || [0, 0];
    const couleurs = (o.protTemp || []).slice(c0), filtres = (o.protFiltresTemp || []).slice(f0);
    if (!couleurs.length && !filtres.length) return;
    o.protTemp = (o.protTemp || []).slice(0, c0);
    o.protFiltresTemp = (o.protFiltresTemp || []).slice(0, f0);
    const d = o.protDurable = o.protDurable || {couleurs: [], filtres: []};
    d.couleurs.push(...couleurs);
    d.filtres.push(...filtres);
    P.ver++;
  });
})(FORGE_API.Protection.gen);
FORGE_API.Protection.prepare = (p => function (t, op) { return p.call(this, t.Duration === 'Permanent' ? {...t, Duration: undefined} : t, op); })(FORGE_API.Protection.prepare);

/* « Becomes blocked by two or more creatures » : les bloqueurs que le filtre retient, comptés. */
FORGE_MODES.AttackerBlocked = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.ValidBlockerAmount) return true;
  const n = P.combat ? (P.combat.bloquesPar.get(e.id) || []).filter(b => valideOuRien(P, obj(P, b), t.ValidBlocker, s, env)).length : 0;
  return seuilForge(P, n, t.ValidBlockerAmount, env);
})(FORGE_MODES.AttackerBlocked);

/* « Creatures entering or dying don't cause abilities to trigger » :
   l'entrée est coupée par js/forge/regles/forgeDeclencheursF.js, la mort ici. */
forgeDeclenche = (g => function (P, ec, e, s) {
  if (e.t === 'zone' && e.de === 'champ' && e.vers === 'cimetiere' && /^ChangesZone(All)?$/.test(ec.t.Mode) &&
    statiqueQui(P, 'DisableTriggers', (t, src, env) => /ChangesZone/.test(t.ValidMode || '') && /Battlefield/.test(t.Origin || '') && /Graveyard/.test(t.Destination || '') &&
      objetOuRien(P, e.lki, t.ValidCause, src, env) && objetOuRien(P, s, t.ValidCard, src, env))) return false;
  return g(P, ec, e, s);
})(forgeDeclenche);

/* Le contrôleur d'avant le changement (`de`, js/forge/cartes/forgeArtefactsG.js). */
FORGE_MODES.ChangesController = (j => (P, t, e, s, env) => j(P, t, e, s, env) && (!t.ValidOriginalController || joueurOuRien(P, e.de, t.ValidOriginalController, s, env)))(FORGE_MODES.ChangesController);

forgeSait('param', 'ChangesZone.ValidCause', 'TurnFaceUp.ValidCause', 'Protection.Duration', 'AttackerBlocked.ValidBlockerAmount', 'ChangesZone.Blessing',
  'DisableTriggers.Origin', 'DelayedTrigger.ValidOriginalController', 'ChangesController.ValidOriginalController');

/* « Protection from each of that spell's colors » (`Gains$ Defined TriggeredCard`) : les couleurs des objets désignés. */
gainsProtection = (g => function (t) { return /^Defined /.test(t.Gains || '') || g(t); })(gainsProtection);
couleursProtection = (g => function* (P, t, env) {
  const m = /^Defined (.+)$/.exec(t.Gains || '');
  if (!m) return yield* g(P, t, env);
  const l = forgeDefinis(P, m[1], env).filter(o => o && o.j == null);
  return [...new Set(l.flatMap(o => (obj(P, o.id) && !o.lki ? car(P, obj(P, o.id)).couleurs : o.couleurs || (o.def || {}).couleurs) || []))];
})(couleursProtection);
