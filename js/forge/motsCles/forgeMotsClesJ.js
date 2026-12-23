/* =====================================================================
   js/forge/motsCles/forgeMotsClesJ.js — Ingest, Provoke, Enlist, Double team

   Lot F125. Des mots-clés qui sont, chacun, un déclencheur d'attaque ou de
   dégâts que le moteur sait jouer ; Forge les écrit en une ligne `K:`.
   - **Ingest** : le joueur blessé exile le dessus de sa bibliothèque ;
   - **Provoke** : à l'attaque, une créature du défenseur se dégage et doit
     bloquer cet attaquant ce tour, si elle le peut ;
   - **Enlist** : à l'attaque, on peut engager une créature qui n'attaque
     pas et n'a pas le mal d'invocation — l'attaquant gagne sa force. Forge
     en fait un coût de l'attaque ; ici il se paie à la résolution du
     déclencheur, aux mêmes conséquences ;
   - **Double team** : à l'attaque, si ce n'est pas un jeton, un double est
     conjuré en main ; la carte et son double perdent ensuite le mot-clé
     (`k.sansDoubleEquipe` sur la carte du jeu).
   ===================================================================== */

forgeSait('kw', 'Ingest', 'Provoke', 'Enlist', 'Double team');

const DEGATS_AU_JOUEUR = {Mode: 'DamageDone', ValidSource: 'Card.Self', ValidTarget: 'Player', CombatDamage: 'True'};
const ATTAQUE_CARTE = {Mode: 'Attacks', ValidCard: 'Card.Self'};

motCleForge = (g => function (def, k, face, jetons) {
  if (k === 'Ingest') return synthese(def, face, jetons, 'IngestExile', DEGATS_AU_JOUEUR,
    'DB$ Dig | Defined$ TriggeredTarget | DigNum$ 1 | ChangeNum$ All | DestinationZone$ Exile | NoReveal$ True');
  if (k === 'Provoke') return synthese(def, face, jetons, 'ProvokeBloque', ATTAQUE_CARTE,
    'DB$ MustBlock | Duration$ UntilEndOfCombat | TargetMin$ 0 | TargetMax$ 1 | ValidTgts$ Creature.DefenderCtrl | SubAbility$ ProvokeDegage',
    {ProvokeDegage: 'DB$ Untap | Defined$ ParentTarget'});
  if (k === 'Enlist') return synthese(def, face, jetons, 'EnlistEngage', ATTAQUE_CARTE, 'DB$ Enlist');
  if (k === 'Double team') return synthese(def, face, jetons, 'DoubleEquipe', ATTAQUE_CARTE, 'DB$ DoubleTeam');
  return g(def, k, face, jetons);
})(motCleForge);

/* Enlist : une créature de plus à engager, que la capacité retient (`o.enrolee`) pour « enlisted this combat ». */
forgeEffet('Enlist', [], function* (P, t, env) {
  const a = env.src && obj(P, env.src.id);
  if (!a || a.zone !== 'champ') return;
  const j = a.ctrl, combat = P.combat ? P.combat.attaquants : new Map();
  const dispo = champDe(P, j).filter(o => o.id !== a.id && estCreature(o) && !o.engage && !combat.has(o.id) && peutEngagerSoi(P, o));
  if (!dispo.length) return;
  const noms = [...dispo.map(o => nomAffiche(o.def.nom) + ' (' + car(P, o).force + ')'), msg('qv.aucuneDePlus')];
  const i = yield* choisitUn(P, j, noms, msg('q.enroler'), noms.length - 1, env.ctx.source);
  if (i >= dispo.length) return;
  const f = car(P, dispo[i]).force;
  engageObjet(P, dispo[i]);
  a.mods.push({f, e: 0, mots: 0, fin: finForge({Duration: 'EndOfTurn'}, env).fin});
  a.enrole = P.tour;
  P.ver++;
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* Double team : un double en main, puis plus de mot-clé pour l'un comme pour l'autre. */
forgeEffet('DoubleTeam', [], function* (P, t, env) {
  const o = env.src && obj(P, env.src.id);
  if (!o || o.jeton) return;
  const k = P.cartes[o.cid];
  if (!k || k.sansDoubleEquipe) return;
  const double = conjure(P, env.ctrl, o.def);
  P.cartes[double.cid].sansDoubleEquipe = true;
  k.sansDoubleEquipe = true;
  jn(P, 'jn.conjure', {jo: P.joueurs[env.ctrl].nom, carte: o.def.nom});
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
