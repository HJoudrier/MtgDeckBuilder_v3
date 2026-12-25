/* =====================================================================
   js/forge/cartes/forgeUniquesQ.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesP.js

   Lot F248 :
   - le cleave des autres sorts (Fierce Retribution, Wash Away, Path of
     Peril…) : la seconde capacité de sort porte `NonBasicSpell$`, que
     js/forge/cartes/forgeInstantsE.js lit déjà pour la pioche ;
   - « if it wasn't the first land you played this turn » (Fastbond).

   Lot F249 : les remises à zéro de Forge au nettoyage (`Phase$ Cleanup |
   Static$ True`), et la mémoire qui écoute depuis la main.

   Lot F250 : faire gagner des points de vie à chaque autre joueur en guise de
   coût (Reverent Silence), l'encore accordé dont X est la valeur de mana.

   Lot F251 : la défausse choisie par qui regarde la main (`LookYouChoose`),
   le défenseur qui contrôle l'un ou l'autre.

   Lot F252 : Balance, la pièce lancée par un autre joueur, sacrifier un
   permanent de chaque sorte.

   Lot F253 : les serments (le joueur de l'entretien comme référence), qui
   attaque entraîne les autres (`AttackRequirement`).
   ===================================================================== */

/* —— Cleave ———————————————————————————————————————————————————————— */

/* Seul le cleave écrit `NonBasicSpell$ True` dans les scripts : le paramètre ne dit rien d'autre que « seconde façon de lancer ». */
forgeSait('param', ...['AddTurn', 'Discard', 'Destroy', 'DealDamage', 'DestroyAll', 'Counter'].map(a => a + '.NonBasicSpell'));

/* —— Le terrain qui n'est pas le premier ——————————————————————————————— */

/* Le compte des terrains joués monte avant l'évènement (js/jeu/jeuActions.js) : le premier terrain du tour le porte à un. */
FORGE_MODES.LandPlayed = (j => (P, t, e, s, env) => j(P, t, e, s, env) &&
  (t.NotFirstLand !== 'True' || (P.joueurs[e.joueur] || {}).terrainsJoues > 1))(FORGE_MODES.LandPlayed);
forgeSait('param', 'LandPlayed.NotFirstLand');

/* —— Les remises à zéro du nettoyage ————————————————————————————————————— */

/* `Phase$ Cleanup | Static$ True` : Forge oublie à ce moment ce qu'il a retenu
   pendant le tour (Suffocation, Summoning Trap, Herald of Vengeance). Le
   nettoyage n'ouvre pas de priorité ; un tel déclencheur se joue sans pile,
   il lui suffit d'un évènement. Le déclencheur ordinaire au nettoyage reste
   refusé (js/forge/cartes/forgeTerrains.js) : il ne serait pas au bon moment. */
FORGE_PHASES.NettoyageStatique = 'nettoyage';
declencheurForge = (g => function (def, face, t, jetons) {
  const u = t.Mode === 'Phase' && t.Static === 'True' && t.Phase === 'Cleanup' ? {...t, Phase: 'NettoyageStatique'} : t;
  const n = def.capacites.length;
  if (!g(def, face, u, jetons)) return false;
  const k = def.capacites[def.capacites.length - 1];
  if (def.capacites.length > n && k.statique && !t.TriggerZones && k.effet.ops.every(op => MEMOIRE_SEULE.has(op.api))) k.zones = ZONES_MEMOIRE;
  return true;
})(declencheurForge);

/* Un déclencheur statique sans zone qui ne fait que retenir ou oublier
   écoute de partout : Suffocation doit savoir, depuis la main, qu'un sort
   rouge vient de blesser son joueur. Tout autre effet garde la zone du
   champ, où il agit. */
const MEMOIRE_SEULE = new Set(['Bookkeeping', 'Cleanup']);
const ZONES_MEMOIRE = ['champ', 'main', 'bibliotheque', 'cimetiere', 'exil', 'commandement'];
sourcesHorsChamp = (g => function (P) {
  const r = g(P);
  for (const z of ['main', 'bibliotheque']) for (const J of porteurs(P, z)) for (const id of J[z]) {
    const d = obj(P, id) && obj(P, id).def;
    if (!d) continue;
    if (d._partout === undefined) d._partout = d.capacites.some(k => k.zones === ZONES_MEMOIRE);
    if (d._partout) r.push(obj(P, id));
  }
  return r;
})(sourcesHorsChamp);
nettoyage = (g => function* (P) {
  emet(P, {t: 'etape', etape: 'nettoyage', actif: P.actif});
  collecteDeclencheurs(P);
  if (P.suitesRemp && P.suitesRemp.length) yield* joueSuitesRemplacement(P);
  return yield* g(P);
})(nettoyage);

/* —— Faire gagner des points de vie, en guise de coût ——————————————————— */

/* `GainLife<6/Player.Other/*>` (Reverent Silence) : chaque autre joueur en
   gagne. La forme d'un seul adversaire est lue par js/forge/cartes/forgeInstantsC.js. */
COUTS_B.GainLife = (g => (c, n, p) => p[1] === 'Player.Other' ? !!(c.autresGagnent = n) : g(c, n, p))(COUTS_B.GainLife);
CHAMPS_COUTS_B.push('autresGagnent');
paieAutreB = (g => function* (P, j, o, c) {
  if (c.autresGagnent) vivants(P).filter(J => J.i !== j).forEach(J => gagneVie(P, J.i, c.autresGagnent));
  yield* g(P, j, o, c);
})(paieAutreB);

/* —— L'encore dont le coût est la valeur de mana —————————————————————————— */

/* `Encore:X:XAlternative$ Number$ConvertedManaCost` (Graywaters Fixer) :
   X est la valeur de mana de la carte qui le reçoit, du mana générique. La
   définition augmentée l'écrit en clair, carte par carte. */
const ENCORE_VALEUR = /^(\w+):X:XAlternative\$ Number\$ConvertedManaCost$/;
motAccordable = (g => k => g(k.replace(ENCORE_VALEUR, '$1:1')))(motAccordable);
defAvecMots = (g => (base, mots) => g(base, mots.map(k => k.replace(ENCORE_VALEUR, '$1:' + (base.mv || 0)))))(defAvecMots);

/* —— Défausser au choix de qui regarde ———————————————————————————————————— */

/* `Mode$ LookYouChoose` (Mind Warp, Extortion) : on regarde la main au lieu
   qu'elle soit révélée, le choix est le même — celui du lanceur. La
   défausse n'en connaissait pas le nom et ne faisait rien. */
const sansRegard = t => t.Mode === 'LookYouChoose' ? {...t, Mode: 'RevealYouChoose'} : t;
FORGE_API.Discard.gen = (g => function* (P, t, env) { return yield* g(P, sansRegard(t), env); })(FORGE_API.Discard.gen);
FORGE_API.Discard.prepare = (p => function (t, op) { return p.call(this, sansRegard(t), op); })(FORGE_API.Discard.prepare);

/* —— Le défenseur qui contrôle l'un ou l'autre ——————————————————————————— */

/* `UnlessDefender$ controlsEnchantment,Permanent.enchanted` (Godhunter
   Octopus) : la virgule sépare des filtres de carte, l'un ou l'autre suffit.
   Le filtre de Forge sait déjà lire la liste entière. */
const DEFENSEUR_CONTROLE_LISTE = /^(!)?controls(\w+(?:\.[^,]+)?(?:,\w+(?:\.[^,]+)?)+)$/;
proprieteDefenseur = (g => function (P, d, prop, o) {
  const m = DEFENSEUR_CONTROLE_LISTE.exec(prop);
  if (!m) return g(P, d, prop, o);
  const r = champDe(P, d).some(x => forgeValideObjet(P, x, m[2], o, o.ctrl, null, true));
  return m[1] ? !r : r;
})(proprieteDefenseur);
statiqueTenable = (g => function (t) {
  return g(t.UnlessDefender && DEFENSEUR_CONTROLE_LISTE.test(t.UnlessDefender) ? {...t, UnlessDefender: 'hasFewerCreaturesInPlayThanYou'} : t);
})(statiqueTenable);

/* —— Balance ———————————————————————————————————————————————————————————— */

/* « Each player chooses a number of lands they control equal to the number
   of lands controlled by the player who controls the fewest, then
   sacrifices the rest » ; `Zone$ Hand` : les cartes en main, défaussées de
   même. Chacun choisit, dans l'ordre des tours, ce qu'il perd ; tout part
   ensuite d'un coup. */
forgeEffet('Balance', ['Valid', 'Zone'], function* (P, t, env) {
  const main = t.Zone === 'Hand', joueurs = vivants(P).map(J => J.i);
  const parJoueur = j => main ? P.joueurs[j].main.slice()
    : champDe(P, j).filter(o => forgeValideObjet(P, o, t.Valid || 'Permanent', env.src, env.ctrl, env)).map(o => o.id);
  const listes = new Map(joueurs.map(j => [j, parJoueur(j)]));
  const garde = Math.min(...[...listes.values()].map(l => l.length));
  const perdus = [];
  for (const j of ordreApnap(P)) {
    const l = listes.get(j);
    if (!l || l.length <= garde) continue;
    const pris = main ? yield* choisitCartes(P, j, l, l.length - garde, msg('qv.defausser'), 'defausse', l.length - garde)
      : yield* choisitCartes(P, j, l, l.length - garde, msg('qv.sacrifier'), 'sacrifice', l.length - garde);
    perdus.push(...pris.map(id => [j, id]));
  }
  for (const [j, id] of perdus) if (main) defausseCarte(P, id, j); else if (obj(P, id) && obj(P, id).zone === 'champ') sacrifie(P, id);
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* —— La pièce lancée par un autre ————————————————————————————————————————— */

/* `Flipper$ TriggeredActivator` (Planar Chaos) : c'est le lanceur du sort
   qui joue la pièce ; ce qu'elle déclenche (« whenever a player wins a coin
   flip ») lui revient. Un seul joueur désigné ; chacun des joueurs
   (`Flipper$ Player`) reste refusé. */
const LANCEUR_PIECE = /^(TriggeredActivator|TriggeredPlayer|Remembered|You)$/;
FORGE_API.FlipCoin.gen = (g => function* (P, t, env) {
  if (!t.Flipper) return yield* g(P, t, env);
  const j = joueursForge(P, {Defined: t.Flipper}, env)[0], n = P.evts.length;
  yield* g(P, t, env);
  const e = P.evts.slice(n).find(x => x.t === 'piece');
  if (e && j != null) e.joueur = j;
})(FORGE_API.FlipCoin.gen);
FORGE_API.FlipCoin.prepare = (p => function (t, op) {
  return (!t.Flipper || LANCEUR_PIECE.test(t.Flipper)) && p.call(this, t, op);
})(FORGE_API.FlipCoin.prepare);
forgeSait('param', 'FlipCoin.Flipper');

/* —— Sacrifier un de chaque ———————————————————————————————————————————————— */

/* `SacValid$ Artifact & Land | SacEachValid$ True` (Structural Collapse) :
   un permanent de chaque sorte, choisis l'un après l'autre — celui qui sert
   pour l'un ne sert plus pour l'autre —, puis sacrifiés ensemble. */
const partsChacun = t => String(t.SacValid).split(' & ').map(s => s.trim());
FORGE_API.Sacrifice.gen = (g => function* (P, t, env) {
  if (t.SacEachValid !== 'True') return yield* g(P, t, env);
  const n = forgeNombre(P, t.Amount || 1, env);
  for (const j of joueursForge(P, t, env)) {
    const pris = [];
    for (const v of partsChacun(t)) {
      const ids = champDe(P, j).filter(o => !pris.includes(o.id) && forgeValideObjet(P, o, v, env.src, env.ctrl, env)).map(o => o.id);
      pris.push(...(yield* choisitCartes(P, j, ids, n, msg('qv.sacrifier'), 'sacrifice')));
    }
    for (const id of pris) {
      const lki = instantane(P, obj(P, id));
      sacrifie(P, id);
      (env.ctx.sacrifies = env.ctx.sacrifies || []).push(lki);
      if (t.RememberSacrificed === 'True') retiensForge(env.ctx, lki.id);
    }
  }
})(FORGE_API.Sacrifice.gen);
FORGE_API.Sacrifice.prepare = (p => function (t, op) {
  return !p || p.call(this, t.SacEachValid === 'True' ? {...t, SacValid: partsChacun(t)[0]} : t, op);
})(FORGE_API.Sacrifice.prepare);
forgeSait('param', 'Sacrifice.SacEachValid');
/* La couverture juge chaque part comme un filtre à elle seule. */
elementsTable = (g => function (face, t, genre, out, vus) {
  if (t.SacEachValid !== 'True' || !/ & /.test(t.SacValid || '')) return g(face, t, genre, out, vus);
  partsChacun(t).slice(1).forEach(v => famillesFiltre(v).forEach(e => out.add(e)));
  return g(face, {...t, SacValid: partsChacun(t)[0]}, genre, out, vus);
})(elementsTable);

/* —— Les serments ——————————————————————————————————————————————————————— */

/* Les Oaths : « target player who controls more creatures than they do and
   is their opponent » — le joueur de référence est celui dont c'est
   l'entretien (`TriggeredPlayer`), non le contrôleur du serment. */
const COMPARE_DECLENCHEUR = {
  withMoreCreaturesThanTriggeredPlayer: (P, j, d) => champDe(P, j).filter(estCreature).length > champDe(P, d).filter(estCreature).length,
  withMoreLandsThanTriggeredPlayer: (P, j, d) => champDe(P, j).filter(o => estType(o, 'land')).length > champDe(P, d).filter(o => estType(o, 'land')).length,
  hasMoreLifeThanTriggeredPlayer: (P, j, d) => P.joueurs[j].vie > P.joueurs[d].vie,
  hasMoreCardsInHandThanTriggeredPlayer: (P, j, d) => P.joueurs[j].main.length > P.joueurs[d].main.length,
  hasFewerCreaturesInYardThanTriggeredPlayer: (P, j, d) => P.joueurs[j].cimetiere.filter(id => estCreature(obj(P, id))).length <
    P.joueurs[d].cimetiere.filter(id => estCreature(obj(P, id))).length,
  'OpponentOf TriggeredPlayer': (P, j, d) => j !== d
};
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  const f = COMPARE_DECLENCHEUR[p];
  if (!f) return g(P, j, p, ctrl, env);
  /* Au choix des cibles, l'évènement n'est pas encore dans le contexte : il attend dans `P.evtCible` (js/forge/cartes/forgeArtefactsD.js). */
  const e = (env && env.ctx && env.ctx.evt) || P.evtCible || {};
  const d = e.joueur != null ? e.joueur : e.t === 'etape' ? e.actif : null;
  return d != null && f(P, j, d);
})(proprieteJoueurEtendue);
forgeSait('filtre', ...Object.keys(COMPARE_DECLENCHEUR));

/* —— Qui attaque entraîne les autres ———————————————————————————————————————— */

/* `AttackRequirement` (Viashino Bey, Ekundu Cyclops, War's Toll) : si une
   créature qui répond à `ValidCard` attaque, celles qui répondent à
   `ValidAttacker` attaquent aussi si elles le peuvent — le même défenseur
   d'abord, un autre s'il leur est permis. Une recrue peut en entraîner
   d'autres : on recommence jusqu'à ce que rien ne s'ajoute. */
forgeStatique('AttackRequirement', ['ValidCard', 'ValidAttacker'], () => {});
limiteAttaquants = (g => function (P, choisis) {
  const j = P.actif;
  for (let ajout = choisis.size > 0; ajout;) {
    ajout = false;
    for (const x of statiquesMode(P, 'AttackRequirement')) {
      const env = envStatique(x.src, x.s), t = x.s.t;
      if (!conditionForge(P, t, env)) continue;
      const meneur = [...choisis.keys()].find(id => objetOuRien(P, obj(P, id), t.ValidCard, x.src, env));
      if (meneur == null) continue;
      const defs = [choisis.get(meneur), ...adversaires(P, j).map(i => ({j: i}))];
      for (const o of champDe(P, j)) {
        if (choisis.has(o.id) || !peutAttaquer(P, o) || !objetOuRien(P, o, t.ValidAttacker, x.src, env)) continue;
        const d = defs.find(d => attaquePermise(P, o, d) && !taxeAttaque(P, o, d));
        if (d) { choisis.set(o.id, d); ajout = true; }
      }
    }
  }
  return g(P, choisis);
})(limiteAttaquants);
