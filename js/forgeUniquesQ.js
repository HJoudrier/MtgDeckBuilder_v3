/* =====================================================================
   js/forgeUniquesQ.js — D'autres tournures rares, suite de js/forgeUniquesP.js

   Lot F248 :
   - le cleave des autres sorts (Fierce Retribution, Wash Away, Path of
     Peril…) : la seconde capacité de sort porte `NonBasicSpell$`, que
     js/forgeInstantsE.js lit déjà pour la pioche ;
   - « if it wasn't the first land you played this turn » (Fastbond).

   Lot F249 : les remises à zéro de Forge au nettoyage (`Phase$ Cleanup |
   Static$ True`), et la mémoire qui écoute depuis la main.

   Lot F250 : faire gagner des points de vie à chaque autre joueur en guise de
   coût (Reverent Silence), l'encore accordé dont X est la valeur de mana.
   ===================================================================== */

/* —— Cleave ———————————————————————————————————————————————————————— */

/* Seul le cleave écrit `NonBasicSpell$ True` dans les scripts : le paramètre ne dit rien d'autre que « seconde façon de lancer ». */
forgeSait('param', ...['AddTurn', 'Discard', 'Destroy', 'DealDamage', 'DestroyAll', 'Counter'].map(a => a + '.NonBasicSpell'));

/* —— Le terrain qui n'est pas le premier ——————————————————————————————— */

/* Le compte des terrains joués monte avant l'évènement (js/jeuActions.js) : le premier terrain du tour le porte à un. */
FORGE_MODES.LandPlayed = (j => (P, t, e, s, env) => j(P, t, e, s, env) &&
  (t.NotFirstLand !== 'True' || (P.joueurs[e.joueur] || {}).terrainsJoues > 1))(FORGE_MODES.LandPlayed);
forgeSait('param', 'LandPlayed.NotFirstLand');

/* —— Les remises à zéro du nettoyage ————————————————————————————————————— */

/* `Phase$ Cleanup | Static$ True` : Forge oublie à ce moment ce qu'il a retenu
   pendant le tour (Suffocation, Summoning Trap, Herald of Vengeance). Le
   nettoyage n'ouvre pas de priorité ; un tel déclencheur se joue sans pile,
   il lui suffit d'un évènement. Le déclencheur ordinaire au nettoyage reste
   refusé (js/forgeTerrains.js) : il ne serait pas au bon moment. */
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
  for (const J of P.joueurs) for (const z of ['main', 'bibliotheque']) for (const id of J[z]) {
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
   gagne. La forme d'un seul adversaire est lue par js/forgeInstantsC.js. */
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
