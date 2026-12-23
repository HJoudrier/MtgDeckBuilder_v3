/* =====================================================================
   js/forge/motsCles/forgePerpetuel.js — « Perpetually » : ce que la carte garde

   Lot F123. Alchemy accorde à une carte, pour toujours et où qu'elle
   soit, des mots-clés, des types, des capacités (`Duration$ Perpetual`).
   Le bonus de force et d'endurance se gardait déjà sur la carte du jeu
   (js/forge/cartes/forgePlaneswalkersB.js) ; les autres dons se rangent ici, sur la
   même carte, sous forme d'animations sans fin (`k.perpAnime`) que chaque
   objet neuf de la carte reprend à sa naissance : l'objet est recréé à
   chaque changement de zone, la carte, non.
   - `Pump | KW$ Flying | Duration$ Perpetual`, et `PumpAll` à plusieurs
     zones (`PumpZone$ Hand`, `All`…) ;
   - `Animate | Keywords$ | Types$ | staticAbilities$ | Abilities$ |
     Duration$ Perpetual`, et `AnimateAll | Zone$ …`.
   Les mots à valeur (`KW$ Toxic:1`) et les choix (`KWChoice$`) ne sont pas lus.
   ===================================================================== */

/* Donner à la carte de cet objet une animation sans fin, et à l'objet lui-même. */
function perpetue(P, o, a) {
  const k = P.cartes[o.cid];
  if (!k) return;
  const e = {...a, fin: 'jamais'};
  (k.perpAnime = k.perpAnime || []).push(e);
  (o.anime = o.anime || []).push(e);
  P.ver++;
}

creeObjet = (g => function (P, cid, prop, zone, ctrl) {
  const o = g(P, cid, prop, zone, ctrl), k = P.cartes[cid];
  if (k && k.perpAnime && k.perpAnime.length) o.anime = (o.anime || []).concat(k.perpAnime);
  return o;
})(creeObjet);

/* Une capacité donnée sans fin suit la carte hors du champ, où sert celle qui s'active de là (Renew, Sibsig's Artisan). */
capacitesDe = (g => function (P, o) {
  const r = g(P, o);
  if (!o || o.zone === 'champ' || !o.anime) return r;
  const l = [].concat(...o.anime.filter(a => a.fin === 'jamais' && a.capacites).map(a => a.capacites.filter(k => k.zone === o.zone && !r.includes(k))));
  return l.length ? r.concat(l) : r;
})(capacitesDe);

/* Animer sans fin : `animeForge()` compose l'animation, sur des objets d'emprunt qui la reçoivent, puis la carte la garde. */
animeForge = (g => function (P, objets, t, env) {
  if (t.Duration !== 'Perpetual') return g(P, objets, t, env);
  const reels = objets.filter(o => o && o.j == null && !o.lki && P.cartes[o.cid]);
  const faux = reels.map(o => ({j: null, zone: 'champ', lki: false, anime: []}));
  g(P, faux, {...t, Duration: 'Permanent', AtEOT: undefined}, env);
  faux.forEach((f, i) => f.anime.forEach(a => perpetue(P, reels[i], a)));
})(animeForge);

/* Une animation sans fin est tenable comme une animation permanente. */
for (const api of ['Animate', 'AnimateAll'])
  FORGE_API[api].prepare = (p => (t, op) => p.call(null, t.Duration === 'Perpetual' ? {...t, Duration: 'Permanent'} : t, op))(FORGE_API[api].prepare);

/* Les objets d'une liste de zones de Forge (`Hand,Graveyard`, `All`) qui répondent au filtre. */
const ZONES_DE_LA_CARTE = ['champ', 'main', 'bibliotheque', 'cimetiere', 'exil', 'pile'];
function objetsDesZones(P, zones, filtre, env) {
  const noms = String(zones || 'Battlefield').split(',').map(z => z.trim());
  const liste = noms.includes('All') ? ZONES_DE_LA_CARTE : noms.map(z => ZONES_FORGE[z]).filter(Boolean);
  return liste.flatMap(z => objetsZone(P, z)).filter(o => forgeValideObjet(P, o, filtre, env.src, env.ctrl, env));
}

FORGE_API.AnimateAll.gen = (g => function* (P, t, env) {
  if (!t.Zone) return yield* g(P, t, env);
  animeForge(P, objetsDesZones(P, t.Zone, t.ValidCards || 'Permanent', env), t, env);
})(FORGE_API.AnimateAll.gen);
forgeSait('param', 'AnimateAll.Zone');

/* Un bonus qu'on sait calculer : un nombre, X ou Y (SVar), ou une expression de comptage. */
const NOMBRE_PERP = /^[+-]?(\d+|[XY]|Count\$[^|]+)$/;

/* Des mots-clés sans fin, sur les cartes qu'une pompe vise ou qu'un filtre retient ; les mots à valeur et les choix restent hors de portée. */
const motsLus = kw => String(kw || '').split('&').map(k => k.trim()).every(k => MOTS_ANGLAIS[k.toLowerCase()]);

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'Perpetual') return yield* g(P, t, env);
  /* Un choix de mot-clé (`KWChoice$ Menace,Lifelink`) : le joueur en prend un, que la carte garde. */
  let kw = t.KW || '';
  if (t.KWChoice) {
    const mots = t.KWChoice.split(',').map(x => x.trim()).filter(x => MOTS_ANGLAIS[x.toLowerCase()]);
    const i = mots.length > 1 ? yield* choisitUn(P, env.ctrl, mots, msg('q.motCle'), 0, env.ctx.source) : 0;
    kw = [kw, mots[i]].filter(Boolean).join(' & ');
  }
  yield* g(P, {...t, KWChoice: undefined, KW: undefined}, env);
  if (!kw || !motsLus(kw)) return;
  const zones = String(t.PumpZone || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]).filter(Boolean);
  objetsForge(P, t, env, 'Targeted').filter(o => o && o.j == null && !o.lki && zones.includes(o.zone)).forEach(o => perpetue(P, o, {mots: motsForge(kw)}));
})(FORGE_API.Pump.gen);
FORGE_API.Pump.prepare = (p => (t, op) => t.Duration === 'Perpetual' && !t.SharedKeywordsZone && (!t.KW || motsLus(t.KW)) &&
  (!t.KWChoice || t.KWChoice.split(',').every(x => MOTS_ANGLAIS[x.trim().toLowerCase()])) && NOMBRE_PERP.test(t.NumAtt || '0') && NOMBRE_PERP.test(t.NumDef || '0') ? true : p(t, op))(FORGE_API.Pump.prepare);
forgeSait('param', 'Pump.KWChoice');

FORGE_API.PumpAll.gen = (g => function* (P, t, env) {
  if (t.Duration !== 'Perpetual') return yield* g(P, t, env);
  const f = forgeNombre(P, t.NumAtt || 0, env), e = forgeNombre(P, t.NumDef || 0, env), mots = t.KW ? motsForge(t.KW) : 0;
  objetsDesZones(P, t.PumpZone, t.ValidCards || 'Creature', env).filter(o => o.j == null && !o.lki).forEach(o => {
    const k = P.cartes[o.cid];
    if (f || e) { k.perpetuel = {f: ((k.perpetuel || {}).f || 0) + f, e: ((k.perpetuel || {}).e || 0) + e}; o.perpetuel = k.perpetuel; P.ver++; }
    if (mots) perpetue(P, o, {mots});
  });
})(FORGE_API.PumpAll.gen);
FORGE_API.PumpAll.prepare = (p => (t, op) => t.Duration === 'Perpetual' ? (!t.KW || (motsLus(t.KW) && !t.KWChoice)) && NOMBRE_PERP.test(t.NumAtt || '0') && NOMBRE_PERP.test(t.NumDef || '0') : (!p || p(t, op)))(FORGE_API.PumpAll.prepare);
forgeSait('param', 'PumpAll.PumpZone');

/* Une capacité accordée qui s'accorde elle-même (Snarlfang Vermin : « it perpetually gains this ability ») se compilerait sans fin : la seconde lecture est refusée, la carte reste partielle. */
const ACCORDS_EN_COURS = new Set();
accordeAnimation = (g => function (t, op) {
  const cle = [op.face && op.face.nom, t.Abilities, t.Triggers, t.staticAbilities].join('|');
  if (ACCORDS_EN_COURS.has(cle)) return false;
  ACCORDS_EN_COURS.add(cle);
  try { return g(t, op); } finally { ACCORDS_EN_COURS.delete(cle); }
})(accordeAnimation);
