/* =====================================================================
   js/forge/cartes/forgeUniquesK.js — Lot F212 : le X d'une couleur, qui pose les
   marqueurs, qui choisit, la source d'une capacité contrecarrée, la
   cible d'une capacité activée

   - `XColor$ Red` (Crimson Hellkite, Crypt Rats, Atalya) : « spend only red
     mana on X » ; X se paie comme autant de symboles de cette couleur ;
   - `CounterAddedAll | ValidSource$ You` (Invisible Woman) : le joueur qui
     contrôle ce qui pose les marqueurs ;
   - `TapOrUntap | Tapper$`, `Attach | Chooser$` (Curse of Inertia, Kudzu) :
     un autre joueur que le contrôleur décide ;
   - `Counter | DestroyPermanent$ True` (Green Slime) : la capacité d'un
     permanent contrecarrée, ce permanent est détruit ;
   - `PutCounterAll | RememberAmount$ True` (Guinan) : les marqueurs
     effectivement posés se comptent ;
   - `AbilityCast | TargetsValid$` (Ertha Jo) : la capacité activée vise ce
     que le filtre désigne ;
   - `ChangesZoneAll | NoResolvingCheck$` : le moteur ne revérifie jamais à
     la résolution ; `ChangeZoneAll | ChangeNum$ 1` d'une carte du dessus du
     cimetière, qui n'en désigne jamais qu'une.
   ===================================================================== */

/* —— Le X d'une seule couleur ————————————————————————————————————————— */

const LETTRE_XCOULEUR = {White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G'};

/* Le coût où X devient autant de symboles de sa couleur : la recherche de sources n'a plus qu'à le payer. */
function manaXCouleur(c, x) {
  if (!c || !c.xCouleur || !c.x) return c;
  const l = c.xCouleur, couleurs = {...c.couleurs, [l]: (c.couleurs[l] || 0) + c.x * (x || 0)};
  return {...c, x: 0, xCouleur: null, couleurs};
}
/* Un sort lancé porte la couleur de son X sur sa définition, au cas où une réduction aurait recomposé le coût. */
const avecXSort = (c, pour) => c && c.x && !c.xCouleur && pour && pour.sort && pour.sort.def && pour.sort.def.xCouleur ? {...c, xCouleur: pour.sort.def.xCouleur} : c;
planPaiement = (g => function (P, j, cout, x, pour) { return g(P, j, manaXCouleur(avecXSort(cout, pour), x), x, pour); })(planPaiement);
paieMana = (g => function (P, j, cout, x, pour) { return g(P, j, manaXCouleur(avecXSort(cout, pour), x), x, pour); })(paieMana);

capaciteForge = (g => function (def, face, t, jetons) {
  const n = def.capacites.length, r = g(def, face, t, jetons), l = LETTRE_XCOULEUR[t.XColor];
  if (r && l && t.SP && def.sort) {
    def.xCouleur = l;
    if (def.cout && def.cout.x) def.cout = {...def.cout, xCouleur: l};
  } else if (r && l && def.capacites.length > n) {
    const k = def.capacites[def.capacites.length - 1];
    if (k.cout && k.cout.mana && k.cout.mana.x) { k.cout = {...k.cout, mana: {...k.cout.mana, xCouleur: l}}; k.xCouleur = l; }
  }
  return r;
})(capaciteForge);
/* Une hausse ou une baisse recompose le coût : la couleur de X s'y remet. */
capaciteReduite = (g => function (P, j, o, k) {
  const r = g(P, j, o, k);
  if (!r || !k.xCouleur || !r.cout || !r.cout.mana || r.cout.mana.xCouleur) return r;
  return {...r, cout: {...r.cout, mana: {...r.cout.mana, xCouleur: k.xCouleur}}};
})(capaciteReduite);
forgeSait('param', 'DealDamage.XColor', 'DamageAll.XColor', 'Charm.XColor');
forgeValeurs('DealDamage.XColor', Object.keys(LETTRE_XCOULEUR));
forgeValeurs('DamageAll.XColor', Object.keys(LETTRE_XCOULEUR));
forgeValeurs('Charm.XColor', Object.keys(LETTRE_XCOULEUR));

/* —— Qui pose, qui choisit ———————————————————————————————————————————— */

FORGE_MODES.CounterAddedAll = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.ValidSource) return true;
  const o = e.source != null ? passeOuPresent(P, e.source) : null;
  return !!o && o.ctrl != null && forgeValideJoueur(P, o.ctrl, t.ValidSource, s.ctrl, env);
})(FORGE_MODES.CounterAddedAll);
forgeSait('param', 'CounterAddedAll.ValidSource');

/* Le joueur désigné décide à la place du contrôleur ; ce qui change reste à qui il est. */
function decideurForge(P, v, env) {
  const p = forgeDefinis(P, v, env).map(x => joueurDe(x)).find(x => x != null);
  return p == null ? null : p;
}
FORGE_API.TapOrUntap.gen = (g => function* (P, t, env) {
  const p = t.Tapper ? decideurForge(P, t.Tapper, env) : null;
  return yield* g(P, t, p == null ? env : {...env, ctrl: p});
})(FORGE_API.TapOrUntap.gen);
FORGE_API.Attach.gen = (g => function* (P, t, env) {
  const p = t.Chooser ? decideurForge(P, t.Chooser, env) : null;
  return yield* g(P, t, p == null ? env : {...env, ctrl: p});
})(FORGE_API.Attach.gen);
forgeSait('param', 'TapOrUntap.Tapper', 'Attach.Chooser');

/* —— La source contrecarrée ——————————————————————————————————————————— */

FORGE_API.Counter.gen = (g => function* (P, t, env) {
  if (t.DestroyPermanent !== 'True') return yield* g(P, t, env);
  const sources = env.op.slot != null ? (env.ctx.cibles[env.op.slot] || []).map(c => capacitePile(P, c)).filter(Boolean).map(it => obj(P, it.source)) : [];
  yield* g(P, t, env);
  const l = sources.filter(o => o && o.zone === 'champ' && !o.lki);
  if (l.length) detruitForge(P, l);
})(FORGE_API.Counter.gen);
forgeSait('param', 'Counter.DestroyPermanent');

/* —— Les marqueurs posés, comptés ————————————————————————————————————— */

FORGE_API.PutCounterAll.gen = (g => function* (P, t, env) {
  if (t.RememberAmount !== 'True') return yield* g(P, t, env);
  const genre = genreMarqueur(t.CounterType), somme = () => P.champ.reduce((n, id) => n + ((obj(P, id).marq || {})[genre] || 0), 0);
  const avant = somme();
  yield* g(P, t, env);
  env.ctx.nombre = Math.max(0, somme() - avant);
})(FORGE_API.PutCounterAll.gen);
forgeSait('param', 'PutCounterAll.RememberAmount');

/* —— La cible d'une capacité activée —————————————————————————————————— */

/* L'élément de pile de la capacité se lit à l'émission : quand l'évènement se juge, la pile a pu changer. */
emet = (g => function (P, e) {
  if (e && e.t === 'active' && e.item == null && P.pile.length && P.pile[P.pile.length - 1].source === e.id) e.item = P.pile[P.pile.length - 1].id;
  return g(P, e);
})(emet);
/* Un des termes du filtre convient-il à cette cible ? Les joueurs par les termes de joueur, le reste par ceux d'objet. */
function cibleDuFiltre(P, c, v, s, env) {
  return String(v).split(',').map(x => x.trim()).some(x => {
    if (typeof c === 'object' && c && c.j != null) return /^(Player|Opponent|You)\b/.test(x) && forgeValideJoueur(P, c.j, x, s.ctrl, env);
    const o = obj(P, c), m = /^(.*)\.inZoneBattlefield$/.exec(x);
    if (!o || /^(Player|Opponent|You)\b/.test(x)) return false;
    return m ? o.zone === 'champ' && forgeValideObjet(P, o, m[1], s, s.ctrl, env) : forgeValideObjet(P, o, x, s, s.ctrl, env);
  });
}
FORGE_MODES.AbilityCast = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.TargetsValid) return true;
  const it = e.item != null && P.pile.find(x => x.id === e.item);
  return !!it && (it.effets || []).some(ef => (ef.cibles || []).some(cs => cs.some(c => cibleDuFiltre(P, c, t.TargetsValid, s, env))));
})(FORGE_MODES.AbilityCast);
forgeSait('param', 'AbilityCast.TargetsValid');

/* —— Déjà tenus ———————————————————————————————————————————————————— */

forgeSait('param', 'ChangesZoneAll.NoResolvingCheck');
FORGE_API.ChangeZoneAll.prepare = (p => (t, op) => (!t.ChangeNum || (t.ChangeNum === '1' && /TopGraveyard/.test(t.ChangeType || ''))) && (!p || p(t, op)))(FORGE_API.ChangeZoneAll.prepare);
forgeSait('param', 'ChangeZoneAll.ChangeNum');
