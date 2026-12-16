/* =====================================================================
   js/forgeUniquesU.js — D'autres tournures rares, suite de js/forgeUniquesT.js

   Lot F275 : « this turn and next turn » et le joueur qu'on ne peut cibler
   (Peace Talks) ; entrer sous le contrôle d'un adversaire choisi.

   Lot F276 : garder le contrôle jusqu'à la fin de son prochain tour ;
   incitée tant qu'un joueur la contrôle ; une hausse de coût pour les cartes
   retenues en exil.

   Lot F277 : jusqu'à la fin de votre prochain entretien (Halfdane).

   Lot F278 : camoufler ou manifester le dessus de la bibliothèque d'un
   autre joueur (Etrata, Thieving Amalgam).
   ===================================================================== */

/* —— Ce tour et le suivant ——————————————————————————————————————————————— */

/* Peace Talks : l'effet tient ce tour-ci et le tour suivant, quel que soit
   le joueur actif ; il tombe au nettoyage du tour d'après celui où il est
   posé. */
FORGE_DUREES.ThisTurnAndNextTurn = 'tourSuivant';
finDuTour = (g => function (P) {
  g(P);
  if (!P.effets) return;
  const n = P.effets.length;
  P.effets = P.effets.filter(e => !(e.fin === 'tourSuivant' && P.tour > e.pose));
  if (P.effets.length !== n) P.ver++;
})(finDuTour);

/* —— Un joueur qu'on ne peut pas cibler ———————————————————————————————— */

/* Peace Talks : « players and permanents can't be the targets of spells or
   activated abilities ». `CantTarget` ne protégeait que les objets ; une
   forme de joueur dans `ValidTarget$` protège aussi le joueur. */
function joueurCibleInterdit(P, j, s, ctrl) {
  if (!statiquesMode(P, 'CantTarget').length || !s || s.j != null) return false;
  return !!statiqueQui(P, 'CantTarget', (t, src, env) => String(t.ValidTarget || '').split(',').some(f => /^(Player|You|Opponent)\b/.test(f.trim()) &&
    forgeValideJoueur(P, j, f.trim(), src ? src.ctrl : ctrl, env)) &&
    objetOuRien(P, s, t.ValidSource, src, env) && joueurStatique(P, ctrl, t.Activator, src, env) && saInterdit(t.ValidSA, s));
}
ciblesLegales = (g => function (P, slot, src, ctrl, couleurs) {
  return g(P, slot, src, ctrl, couleurs).filter(c => !(c && typeof c === 'object' && c.j != null && joueurCibleInterdit(P, c.j, src, ctrl)));
})(ciblesLegales);
cibleEncoreLegale = (g => function (P, cand, slot, src, ctrl, couleurs) {
  if (cand && typeof cand === 'object' && cand.j != null && joueurCibleInterdit(P, cand.j, src, ctrl)) return false;
  return g(P, cand, slot, src, ctrl, couleurs);
})(cibleEncoreLegale);

/* —— Entrer chez l'adversaire de son choix ——————————————————————————————— */

/* Captive Audience, Pendant of Prosperity, Abby : « enters under the control
   of an opponent of your choice ». La chaîne de Forge choisit un adversaire,
   puis remet la carte au champ sous son contrôle. Lue en entier ou pas ; à
   l'entrée, celui qui la met en jeu choisit, et l'élu la contrôle. */
function entreeChezAdversaire(face, r) {
  if (r.Event !== 'Moved' || r.Destination !== 'Battlefield' || r.Layer !== 'Control' || !/^Card\.Self$/.test(r.ValidCard || '') || r.Origin) return false;
  const w = forgeSousCapacite(face, r.ReplaceWith), m = w && w.SubAbility && forgeSousCapacite(face, w.SubAbility);
  const fin = m && m.SubAbility ? forgeSousCapacite(face, m.SubAbility) : null;
  return !!w && forgeApi(w) === 'ChoosePlayer' && w.Choices === 'Player.Opponent' && (!w.Defined || w.Defined === 'You') &&
    !!m && forgeApi(m) === 'ChangeZone' && m.Defined === 'ReplacedCard' && m.Destination === 'Battlefield' && m.GainControl === 'ChosenPlayer' &&
    (!m.SubAbility || (!!fin && forgeApi(fin) === 'Cleanup' && !fin.SubAbility));
}
entreeSoiForge = (g => function (def, face, r) {
  if (!entreeChezAdversaire(face, r)) return g(def, face, r);
  (def.entree = def.entree || {}).chezAdversaire = true;
  return true;
})(entreeSoiForge);
forgeSait('param', 'Moved.Layer');
metEnJeu = (g => function* (P, id, ctrl, opts = {}) {
  const o = obj(P, id), d0 = o && (opts.face || o.def);
  const advs = d0 && d0.entree && d0.entree.chezAdversaire ? adversaires(P, ctrl) : [];
  if (!advs.length) return yield* g(P, id, ctrl, opts);
  const i = yield* choisitUn(P, ctrl, advs.map(j => P.joueurs[j].nom), msg('q.choisirJoueur'), 0, id);
  return yield* g(P, id, advs[i], opts);
})(metEnJeu);

/* —— Garder le contrôle jusqu'à la fin de son prochain tour —————————————— */

/* Wyll, Evil's Thrall, Power of Persuasion : `LoseControl$
   UntilTheEndOfYourNextTurn`. Le contrôle revient au nettoyage du prochain
   tour de celui qui l'a pris, pas à celui de ce tour-ci. */
FORGE_API.GainControl.prepare = (p => function (t, op) {
  const u = t.LoseControl === 'UntilTheEndOfYourNextTurn' ? {...t, LoseControl: undefined} : t;
  return !p || p.call(this, u, op);
})(FORGE_API.GainControl.prepare);
FORGE_API.GainControl.gen = (g => function* (P, t, env) {
  if (t.LoseControl !== 'UntilTheEndOfYourNextTurn') return yield* g(P, t, env);
  const vises = (t._ids ? t._ids.map(id => obj(P, id)).filter(Boolean) : objetsForge(P, t, env, 'Targeted')).filter(o => o.zone === 'champ' && !o.lki);
  const avant = new Map(vises.map(o => [o.id, o.ctrl]));
  yield* g(P, {...t, LoseControl: undefined}, env);
  vises.forEach(o => { if (avant.get(o.id) !== o.ctrl) o.ctrlRetour = {rendu: avant.get(o.id), j: o.ctrl, tour: P.tour}; });
})(FORGE_API.GainControl.gen);
finDuTour = (g => function (P) {
  P.champ.forEach(id => {
    const o = obj(P, id), r = o.ctrlRetour;
    if (r && (o.ctrl !== r.j || (P.actif === r.j && P.tour > r.tour))) { if (o.ctrl === r.j) o.ctrl = r.rendu; o.ctrlRetour = null; P.ver++; }
  });
  g(P);
})(finDuTour);

/* —— Incitée tant qu'un joueur la contrôle ——————————————————————————————— */

/* Vislor Turlough : « it's goaded for as long as they control it ». La
   créature donnée est incitée par son ancien contrôleur, tant que le nouveau
   la garde. */
FORGE_API.Goad.prepare = (p => function (t, op) {
  return t.Duration === 'AsLongAsControl' || !p || p.call(this, t, op);
})(FORGE_API.Goad.prepare);
FORGE_API.Goad.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'AsLongAsControl') return yield* g(P, t, env);
  objetsForge(P, t, env, 'Targeted').filter(o => o.zone === 'champ' && !o.lki).forEach(o => { o.goad = {par: env.ctrl, tour: P.tour, tantQue: o.ctrl}; P.ver++; });
})(FORGE_API.Goad.gen);
goadActif = (g => function (P, o) { return !!o.goad && o.goad.tantQue != null ? o.ctrl === o.goad.tantQue : g(P, o); })(goadActif);

/* —— Une hausse de coût pour les cartes retenues en exil ————————————————— */

/* Invasion of Gobakhan : « spells cast from among cards exiled this way
   cost {2} more ». La hausse ne vise que les cartes que l'effet retient
   encore ; `coutsForge()` juge sans contexte, la mémoire se lit donc ici,
   sur la carte qu'on lance depuis l'exil. */
const hausseRetenues = t => t.Mode === 'RaiseCost' && !t.Cost && t.AffectedZone === 'Exile' && t.ValidCard === 'Card.IsRemembered' &&
  (!t.Type || t.Type === 'Spell') && /^\d+$/.test(t.Amount || '');
statiqueTenable = (g => function (t) { return hausseRetenues(t) || g(t); })(statiqueTenable);
coutsForge = (g => function (P, j, o, ...r) {
  const [plus, moins] = g(P, j, o, ...r);
  if (!o || o.zone !== 'exil') return [plus, moins];
  const n = statiquesEnJeu(P).filter(({src, s}) => s.s === 'forge' && s.t && hausseRetenues(s.t) && (src.memo || []).some(x => x === o.id || suit(P, x) === o.id))
    .reduce((a, {s}) => a + +s.t.Amount, 0);
  return [plus + n, moins];
})(coutsForge);

/* —— Jusqu'à la fin de votre prochain entretien ————————————————————————— */

/* Halfdane : « until the end of your next upkeep ». Lu comme le prochain
   tour, ainsi que « until your next upkeep » (js/forgeUniquesP.js) : la
   valeur tombe au début du tour plutôt qu'à la fin de l'entretien, et le
   nouveau déclencheur d'entretien de Halfdane la repose aussitôt. */
finAnimation = (g => function (t) { return t.Duration === 'UntilTheEndOfYourNextUpkeep' ? 'prochainTour' : g(t); })(finAnimation);
FORGE_API.Animate.prepare = (p => function (t, op) {
  return p.call(this, t.Duration === 'UntilTheEndOfYourNextUpkeep' ? {...t, Duration: 'Permanent'} : t, op);
})(FORGE_API.Animate.prepare);

/* —— Le dessus de la bibliothèque d'un autre joueur ——————————————————————— */

/* Etrata : « cloak the top card of that player's library » ; Thieving
   Amalgam : « manifest the top card of that player's library ». La carte
   désignée se camoufle ou se manifeste sous le contrôle de qui résout : le
   moteur le savait pour une carte retenue, la préparation refusait cette
   désignation. */
const DESSUS_AUTRUI = /^ValidLibrary Card\.TopLibrary\+(OwnedBy|ControlledBy) Triggered(Target|Player)$/;
for (const api of ['Cloak', 'Manifest']) FORGE_API[api].prepare = (p => function (t, op) {
  return DESSUS_AUTRUI.test(t.Defined || '') && !t.Choices ? true : !p || p.call(this, t, op);
})(FORGE_API[api].prepare);
