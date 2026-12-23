/* =====================================================================
   js/forge/regles/forgeAttaqueVers.js — « target creature attacks target opponent this turn if able »

   Lot F164. Dulcet Sirens et Ravener posent un effet dont l'unique statique
   est `MustAttack | ValidCreature$ Creature.IsRemembered | MustAttack$
   Remembered`, la créature et le joueur ayant été retenus ensemble. Le moteur
   sait forcer une attaque (`doitAttaquer()`) et incite déjà vers un joueur
   précis pour l'incitation ; on retient ici, sur la créature, le joueur qu'elle
   doit viser ce tour-ci, et le choix du défenseur le lit comme il lit
   l'incitation.
   ===================================================================== */

function estAttaqueVers(t, face) {
  const noms = String(t.StaticAbilities || '').split(',').map(x => x.trim()).filter(Boolean);
  if (noms.length !== 1 || t.Duration || t.RememberObjects !== 'ParentTarget & Targeted' || !face || !face.svars[noms[0]]) return false;
  const s = forgeTable(face.svars[noms[0]]);
  return s.Mode === 'MustAttack' && s.ValidCreature === 'Creature.IsRemembered' && /^(Remembered|Player\.IsRemembered)$/.test(s.MustAttack || '');
}

FORGE_API.Effect.prepare = (p => (t, op) => estAttaqueVers(t, op && op.face) || p(t, op))(FORGE_API.Effect.prepare);
FORGE_API.Effect.gen = (g => function* (P, t, env) {
  if (!estAttaqueVers(t, env.face)) return yield* g(P, t, env);
  const o = forgeDefinis(P, 'ParentTarget', env).find(x => x && x.j == null && x.zone === 'champ');
  const j = forgeDefinis(P, 'Targeted', env).map(x => joueurDe(x)).find(x => x != null);
  if (o && j != null) { o.attaqueVers = {tour: P.tour, j}; P.ver++; }
})(FORGE_API.Effect.gen);

const attaqueVersActive = (P, o) => !!o.attaqueVers && o.attaqueVers.tour === P.tour;

doitAttaquer = (g => function (P, o) { return attaqueVersActive(P, o) || g(P, o); })(doitAttaquer);

/* Le joueur désigné, s'il est parmi ceux qu'elle peut attaquer sans taxe ; sinon le choix ordinaire. */
defenseurIncite = (g => function (P, o, defenseurs, def) {
  if (attaqueVersActive(P, o)) {
    const d = defenseurs.find(x => x.j === o.attaqueVers.j && attaquePermise(P, o, x) && !taxeAttaque(P, o, x));
    if (d) return d;
  }
  return g(P, o, defenseurs, def);
})(defenseurIncite);
