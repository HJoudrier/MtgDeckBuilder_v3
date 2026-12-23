/* =====================================================================
   js/forge/regles/forgePompesAccords.js — Lot F200 : protection, équipement et
   mobilisation qu'une pompe accorde

   - `KW$ Protection from blue`, `Protection:Creature`,
     `Protection:Spell.Instant,Spell.Sorcery:…` : la protection se lit comme
     sur une carte qui l'imprime (`protectionsDuMot()`, js/forge/lecture/forgeParamsO.js).
     Pour le tour, elle rejoint `protTemp` et `protFiltresTemp`, que le début
     du tour défait ; `Duration$ Permanent` la garde sur le permanent
     (`protDurable`) tant qu'il reste en jeu (Council Guardian, Devoted
     Caretaker, Seasoned Dungeoneer, Crown of Awe) ;
   - `KW$ Equip:1 | Duration$ Perpetual` : la carte garde un second coût
     d'équipement, et l'on paie le moins cher des deux (Kemba's Outfitter) ;
   - `KW$ Mobilize:1 | PumpZone$ Stack | Duration$ Permanent` : le sort qui
     se résout donne un permanent qui a la capacité (Waystone's Guidance).
   ===================================================================== */

const KW_PROTECTION_ACCORDEE = /^Protection( from (white|blue|black|red|green)|:(?!ChosenColor)\S)/i;
const motsDe = t => String(t.KW || '').split('&').map(k => k.trim()).filter(Boolean);
/* Les filtres de protection écrits pour un sort (`Spell.Instant`) se lisent sur la carte du sort. */
const filtreProtection = v => String(v).split(',').map(x => x.trim().replace(/^Spell\./, 'Card.')).join(',');

function protectionsAccordees(t) {
  const couleurs = [], filtres = [];
  for (const kw of motsDe(t).filter(k => KW_PROTECTION_ACCORDEE.test(k))) {
    const pr = protectionsDuMot(kw.replace(/^Protection:([^:]+)(:.*)?$/, (m, f, r) => 'Protection:' + filtreProtection(f) + (r || '')));
    if (!pr) continue;
    couleurs.push(...(pr.protection || []));
    filtres.push(...(pr.protectionFiltres || []));
  }
  return couleurs.length || filtres.length ? {couleurs, filtres} : null;
}

pompeForge = (g => function (P, objets, t, env) {
  const pr = protectionsAccordees(t);
  if (pr) {
    const durable = (finForge(t, env) || {}).fin === 'jamais';
    objets.filter(o => o.zone === 'champ' && !o.lki).forEach(o => {
      if (durable) { const d = o.protDurable = o.protDurable || {couleurs: [], filtres: []}; d.couleurs.push(...pr.couleurs); d.filtres.push(...pr.filtres); }
      else {
        if (pr.couleurs.length) o.protTemp = [...(o.protTemp || []), ...pr.couleurs];
        if (pr.filtres.length) o.protFiltresTemp = [...(o.protFiltresTemp || []), ...pr.filtres];
      }
      P.ver++;
    });
  }
  return g(P, objets, t, env);
})(pompeForge);

statiquesForgeSur = (g => function (P, o) {
  const r = g(P, o);
  if (o.protDurable || (o.protFiltresTemp && o.protFiltresTemp.length)) r.mots |= MOT.PROTECTION;
  return r;
})(statiquesForgeSur);
protectionsDe = (g => function (o) { return o.protDurable && o.protDurable.couleurs.length ? [...g(o), ...o.protDurable.couleurs] : g(o); })(protectionsDe);
protegeFiltre = (g => function (P, o, src) {
  if (g(P, o, src)) return true;
  const f = o.protDurable ? o.protDurable.filtres : [];
  return f.length > 0 && !!src && src.j == null && f.some(v => forgeValideObjet(P, src, v, o, o.ctrl, null, true));
})(protegeFiltre);

/* —— Un second coût d'équipement ————————————————————————————————————— */

const coutTotal = c => c ? (c.total != null ? c.total : (c.generique || 0)) : Infinity;
coutEquipement = (g => function (P, j, o) {
  const c = g(P, j, o), k = P.cartes[o.cid];
  return k && k.equipePerp && coutTotal(k.equipePerp) < coutTotal(c) ? k.equipePerp : c;
})(coutEquipement);

/* —— Les mots retirés de la pompe, accordés à part —————————————————————— */

const KW_EQUIPE = /^Equip:(\d+)$/;
/* Ce que la pompe de base ne doit pas voir : l'équipement perpétuel, la mobilisation d'un sort. */
function motsAPart(t) {
  const perp = t.Duration === 'Perpetual', pile = t.PumpZone === 'Stack' && t.Duration === 'Permanent';
  const ici = motsDe(t).filter(k => (perp && KW_EQUIPE.test(k)) || (pile && /^Mobilize:\d+$/.test(k)));
  return {ici, reste: motsDe(t).filter(k => !ici.includes(k))};
}

/* Une pompe sur la pile qui n'accorde que ces mots : la pompe de base, qui ne sait pas la pile, n'a rien à faire. */
const seulsAPart = (t, reste) => t.PumpZone === 'Stack' && !reste.length && !t.NumAtt && !t.NumDef;

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  const {ici, reste} = motsAPart(t);
  if (!ici.length) return yield* g(P, t, env);
  const zones = String(t.PumpZone || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]);
  const l = objetsForge(P, t, env).filter(o => o && o.j == null && !o.lki && zones.includes(o.zone));
  if (!seulsAPart(t, reste)) yield* g(P, {...t, KW: reste.length ? reste.join(' & ') : undefined}, env);
  for (const kw of ici) {
    const m = KW_EQUIPE.exec(kw);
    if (m) { l.forEach(o => { const k = P.cartes[o.cid]; if (k) k.equipePerp = coutForge(m[1]).cout.mana; }); continue; }
    const caps = capacitesDuMot(kw, env);
    if (caps) l.forEach(o => { const k = P.cartes[o.cid]; if (k) (k.auChamp = k.auChamp || []).push(...caps); });
  }
  P.ver++;
})(FORGE_API.Pump.gen);
FORGE_API.Pump.prepare = (p => function (t, op) {
  const {ici, reste} = motsAPart(t);
  if (ici.length && seulsAPart(t, reste)) return true;
  return !p || p.call(this, ici.length ? {...t, KW: reste.length ? reste.join(' & ') : undefined} : t, op);
})(FORGE_API.Pump.prepare);

/* Le permanent que donne le sort reçoit les capacités promises, une fois. */
creeObjet = (g => function (P, cid, prop, zone, ctrl) {
  const o = g(P, cid, prop, zone, ctrl), k = P.cartes[cid];
  if (zone === 'champ' && k && k.auChamp && k.auChamp.length) { (o.anime = o.anime || []).push({fin: 'jamais', capacites: k.auChamp}); k.auChamp = null; }
  return o;
})(creeObjet);

forgeSait('kwval', ...['blue', 'black', 'red', 'green', 'white'].map(c => 'protection from ' + c), 'protection:creature',
  'protection:spell.instant,spell.sorcery:instant spells and from sorcery spells', 'equip:1', 'mobilize:1');
