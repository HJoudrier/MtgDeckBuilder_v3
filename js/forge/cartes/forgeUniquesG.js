/* =====================================================================
   js/forge/cartes/forgeUniquesG.js — Lot F206 : des mots à valeur hors du champ, des
   capacités moins chères, des cibles jugées à l'activation

   - `Pump | PumpZone$ Graveyard | KW$ Unearth:1 R`, `Escape:…`, `Storm`,
     `Ward:1`, `Casualty:2`, `Offspring:1`, `Encore:CardManaCost`, et depuis
     F313 `Jump-start`, `Warp:0`, `Flashback:2 R G` (le flashback gratuit
     garde sa voie propre, js/forge/lecture/forgeParamsS.js) : le mot
     se compile comme sur une carte qui l'imprime (`motCleForge()`), sur une
     copie de la définition que l'objet porte jusqu'au nettoyage, ou que la
     carte garde pour toujours (`Duration$ Perpetual`) ;
   - « This ability costs {1}{U} less to activate if… » (`ReduceCost$ 1 U |
     ReduceAmount$ X`) : un coût de mana, couleurs comprises, retiré X fois ;
   - « Choose target opponent who had more life than you did as you
     activated this ability » (`ValidAfterStack$`) : la condition se juge au
     choix de la cible, pas à la résolution.
   ===================================================================== */

/* —— Les mots à valeur accordés ———————————————————————————————————————— */

/* Le moteur ne lit pas ces mots en bits (`motsForge()`) : il faut la définition entière, compilée de nouveau. */
const KW_ACCORDABLE = /^(Unearth|Blitz|Escape|Storm|Ward|Casualty|Offspring|Encore|Jump-start|Warp|Flashback(?!:0\s*$))\b/i;
const FACE_VIDE = {svars: {}, a: [], t: [], s: [], k: [], r: [], nom: '', oracle: ''};

/* La définition d'un objet, avec un mot-clé de plus ; `CardManaCost` est le coût imprimé de la carte. */
function defAvecMot(def, kw) {
  const d = {...def, capacites: [...def.capacites], statiques: [...def.statiques], params: {...def.params},
    ...(def.motsForge ? {motsForge: [...def.motsForge]} : {})};
  const k = kw.replace(/CardManaCost/g, String(def.coutTexte || '0').replace(/[{}]+/g, ' ').trim() || '0');
  return motCleForge(d, k, FACE_VIDE, {}) ? d : null;
}

const motsAccordables = t => String(t.KW || '').split('&').map(k => k.trim()).filter(k => KW_ACCORDABLE.test(k));
const resteDesMots = (t, ici) => {
  const r = String(t.KW || '').split('&').map(k => k.trim()).filter(k => k && !ici.includes(k));
  return r.length ? r.join(' & ') : undefined;
};

/* Accorder : pour toujours, la carte change de définition ; pour le tour, l'objet seul, que le nettoyage rend. */
function accordeMotsValeur(P, objets, mots, perpetuel) {
  for (const o of objets) {
    const k = P.cartes[o.cid];
    for (const kw of mots) {
      if (perpetuel && k) {
        const avant = k.def, d = defAvecMot(k.def, kw);
        if (!d) continue;
        k.def = d;
        o.def = o.def === avant ? d : (defAvecMot(o.def, kw) || o.def);
      } else {
        const d = defAvecMot(o.def, kw);
        if (!d) continue;
        (P.defsDuTour = P.defsDuTour || []).push({id: o.id, avant: o.def, apres: d});
        o.def = d;
      }
      P.ver++;
    }
  }
}

nettoyage = (g => function* (P) {
  const l = P.defsDuTour || [];
  P.defsDuTour = [];
  for (const x of l.reverse()) { const o = obj(P, x.id); if (o && o.def === x.apres) { o.def = x.avant; P.ver++; } }
  return yield* g(P);
})(nettoyage);

const zonesPompe = t => String(t.PumpZone || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]).filter(Boolean);

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  const ici = motsAccordables(t);
  if (!ici.length) return yield* g(P, t, env);
  const zones = zonesPompe(t);
  const l = objetsForge(P, t, env).filter(o => o && o.j == null && !o.lki && zones.includes(o.zone));
  const reste = resteDesMots(t, ici);
  if (reste || t.NumAtt || t.NumDef) yield* g(P, {...t, KW: reste}, env);
  accordeMotsValeur(P, l, ici, t.Duration === 'Perpetual');
})(FORGE_API.Pump.gen);
FORGE_API.Pump.prepare = (p => function (t, op) {
  const ici = motsAccordables(t);
  if (!ici.length) return !p || p.call(this, t, op);
  if (t.Duration && !/^(Perpetual|UntilEndOfTurn)$/.test(t.Duration)) return false;
  const reste = resteDesMots(t, ici);
  return (!reste && !t.NumAtt && !t.NumDef) || !p || p.call(this, {...t, KW: reste}, op);
})(FORGE_API.Pump.prepare);

FORGE_API.PumpAll.gen = (g => function* (P, t, env) {
  const ici = motsAccordables(t);
  if (!ici.length) return yield* g(P, t, env);
  const l = objetsDesZones(P, t.PumpZone, t.ValidCards || 'Creature', env).filter(o => o.j == null && !o.lki);
  const reste = resteDesMots(t, ici);
  if (reste || t.NumAtt || t.NumDef) yield* g(P, {...t, KW: reste}, env);
  accordeMotsValeur(P, l, ici, t.Duration === 'Perpetual');
})(FORGE_API.PumpAll.gen);
FORGE_API.PumpAll.prepare = (p => function (t, op) {
  const ici = motsAccordables(t);
  if (!ici.length) return !p || p.call(this, t, op);
  if (t.Duration && !/^(Perpetual|UntilEndOfTurn)$/.test(t.Duration)) return false;
  const reste = resteDesMots(t, ici);
  return (!reste && !t.NumAtt && !t.NumDef) || !p || p.call(this, {...t, KW: reste}, op);
})(FORGE_API.PumpAll.prepare);

forgeSait('kwval', 'unearth:1 r', 'unearth:3', 'storm', 'ward:1', 'casualty:2', 'offspring:1', 'encore:cardmanacost',
  'escape:3 b exilefromgrave<4/card.other/other>', 'escape:cardmanacost exilefromgrave<3/card.other/other>',
  'escape:cardmanacost exilefromgrave<2/card.other/other>');

/* —— Une capacité moins chère d'un coût de mana ———————————————————————— */

/* `ReduceCost$ 1 U | ReduceAmount$ X` (Flying Drone, Kami of Jealous Thirst) : `capaciteForge()` range `ReduceCost` en nombre ; ici, c'est un coût. */
capaciteForge = (g => function (def, face, t, jetons) {
  const n = def.capacites.length, r = g(def, face, t, jetons);
  if (r && t.ReduceAmount && t.ReduceCost && def.capacites.length > n) {
    const k = def.capacites[def.capacites.length - 1], c = coutForge(t.ReduceCost);
    if (c && c.cout.mana) { delete k.reduit; k.reduitMana = c.cout.mana; k.reduitFois = t.ReduceAmount; k.face = face; }
  }
  return r;
})(capaciteForge);
capaciteReduite = (g => function (P, j, o, k) {
  if (!k.reduitMana) return g(P, j, o, k);
  let n = 0;
  try { n = forgeNombre(P, k.reduitFois, {face: k.face, ctx: {cibles: [], memo: [], memoJ: [], x: 0}, src: o, ctrl: j, op: {}}); } catch (e) { n = 0; }
  let m = k.cout.mana;
  for (let i = 0; i < Math.max(0, +n || 0); i++) m = moinsMana(m, k.reduitMana);
  return g(P, j, o, m === k.cout.mana ? k : {...k, cout: {...k.cout, mana: m}});
})(capaciteReduite);
FORGE_COMMUNS.add('ReduceAmount');
forgeSait('param', 'ReduceAmount');

/* —— La cible jugée à l'activation ————————————————————————————————————— */

/* `ValidAfterStack$ Ability.IsTargeting Player.hasMoreLife` (les Keepers) : la propriété du joueur visé se lit au choix. */
emplacementForge = (g => function (t, face) {
  const sl = g(t, face), m = /^Ability\.IsTargeting Player\.(.+)$/.exec(t.ValidAfterStack || '');
  if (sl && m) sl.apresPile = {filtre: 'Player.' + m[1], face};
  return sl;
})(emplacementForge);
candidatsDuControleur = (g => function (P, sl, cands, src, j, extra, choix) {
  const l = g(P, sl, cands, src, j, extra, choix);
  if (!sl.apresPile) return l;
  const env = {face: sl.apresPile.face, ctx: {cibles: choix, memo: [], memoJ: [], x: 0}, src, ctrl: j, op: {}};
  return l.filter(c => typeof c !== 'object' || forgeValideJoueur(P, c.j, sl.apresPile.filtre, j, env));
})(candidatsDuControleur);
FORGE_COMMUNS.add('ValidAfterStack');
forgeSait('param', 'ValidAfterStack');

/* Le joueur visé comparé à celui qui active : sa vie, ses cartes en main ou au cimetière (`HasCardsInHand_Card_GEY`, le seuil en SVar). */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  if (p === 'hasMoreLife') return P.joueurs[j].vie > P.joueurs[ctrl].vie;
  const m = /^HasCardsIn(Hand|Graveyard)_([^_]+)_(.+)$/.exec(p);
  if (m && env) {
    const zone = m[1] === 'Hand' ? 'main' : 'cimetiere';
    return seuilForge(P, P.joueurs[j][zone].filter(id => forgeValideObjet(P, obj(P, id), m[2], env.src, ctrl, env)).length, m[3], env);
  }
  return g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);

/* —— Camoufler une carte de sa main ———————————————————————————————————— */

/* « Cloak a card from your hand » (Vannifar, Evolved Enigma) : le joueur la choisit, puis elle se camoufle comme une carte retenue. */
FORGE_API.Cloak.gen = (g => function* (P, t, env) {
  if (!t.Choices) return yield* g(P, t, env);
  const j = env.ctrl, ids = P.joueurs[j].main.filter(id => forgeValideObjet(P, obj(P, id), t.Choices, env.src, j, env));
  const [id] = yield* choisitCartes(P, j, ids, 1, msg('qv.choisir'), undefined, 1);
  if (id == null) return;
  const memo = env.ctx.memo;
  env.ctx.memo = [id];
  try { yield* g(P, {...t, Choices: undefined, Defined: 'Remembered'}, env); }
  finally { env.ctx.memo = memo.concat(env.ctx.memo.filter(x => x !== id && !memo.includes(x))); }
})(FORGE_API.Cloak.gen);
FORGE_API.Cloak.prepare = (p => function (t, op) {
  if (t.Amount && t.Amount !== '1') return false;
  return t.Choices ? !t.Defined : p.call(this, t, op);
})(FORGE_API.Cloak.prepare);
forgeSait('param', 'Cloak.Choices', 'Cloak.Amount');

/* —— Divers ————————————————————————————————————————————————————————— */

/* « A land that could produce {C} » (Obsidian Charmaw) : les capacités de mana de l'objet, telles qu'elles sont en jeu. */
const LETTRE_PRODUITE = {White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G', Colorless: 'C'};
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = /^canProduceManaColor (\w+)$/.exec(p);
  if (!m || !LETTRE_PRODUITE[m[1]]) return g(P, o, p, c, src, ctrl, env);
  const l = LETTRE_PRODUITE[m[1]];
  /* Une capacité de mana qui fait autre chose aussi (Ancient Tomb) passe par la pile : sa table dit ce qu'elle produit. */
  const tables = k => k.genre === 'mana' ? [] : ((k.effet && k.effet.ops) || []).filter(x => x.api === 'Mana' && x.t).map(x => x.t);
  return capacitesDe(P, o).some(k => (k.genre === 'mana' && ((k.options || []).some(s => s.includes(l)) || (l !== 'C' && (k.identite || k.choisie)))) ||
    tables(k).some(t => optionsMana(t.Produced, 1).some(s => s.includes(l)) || (l !== 'C' && /Any|Chosen/.test(t.Produced || ''))));
})(proprieteDesignee);
forgeSait('filtre', 'canProduceManaColor');

/* La copie qui change de nom (The Eleventh Hour : « a legendary Alien named Prisoner Zero ») : js/forge/regles/forgeCopies.js le savait déjà. */
forgeSait('param', 'CopyPermanent.NewName');

/* —— Les dés : le combientième, et combien de faces ——————————————————— */

/* « Whenever you roll your third die each turn » (Resolute Veggiesaur) : l'évènement porte le rang du dernier dé lancé ce tour
   (`e.rang`, js/forge/lecture/forgeExprJoueurs.js) et le nombre de dés lancés d'un coup (`e.nb`) ; « a six-sided die » (Chicken à la King) : `e.faces`. */
FORGE_MODES.RolledDie = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (t.ValidSides && e.faces !== +t.ValidSides) return false;
  if (t.Number) { const n = +t.Number, fin = e.rang || 0; if (!(fin - (e.nb || 1) < n && n <= fin)) return false; }
  return true;
})(FORGE_MODES.RolledDie);
forgeSait('param', 'RolledDie.Number', 'RolledDie.ValidSides');
