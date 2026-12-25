/* =====================================================================
   js/jeu/jeuCaracteristiques.js — Ce qu'un permanent est en ce moment

   Force, endurance, mots-clés, interdictions : la définition imprimée, plus
   les marqueurs, plus les statiques en vigueur sur le champ, plus les effets
   « jusqu'à la fin du tour ». Pas de système de couches complet — les bonus
   s'additionnent, ce qui est exact pour la couche 7c et suffit à presque
   tout ; c'est la simplification annoncée.

   Le calcul est gardé sur l'objet tant que `P.ver` ne bouge pas : un
   combat lit cent fois la force d'une créature, le champ n'a pas changé
   entre-temps.
   ===================================================================== */

/* Tant que les caractéristiques se calculent, un filtre juge sur l'imprimé : demander alors la force du
   moment, celle qu'on est en train d'établir, tournerait en rond. Partout ailleurs — un coût, une
   activation, le combat, le dégagement —, c'est la force du moment qui compte (Fanatic of Rhonas). */
function jugeSurImprime(P, f) {
  P._imprime = (P._imprime || 0) + 1;
  try { return f(); } finally { P._imprime--; }
}
function surImprime(P) { return P._imprime > 0; }

/* Les statiques en vigueur, relevées une fois par version de l'état. */
function statiquesEnJeu(P) {
  if (P._statV === P.ver) return P._stat;
  const r = [];
  for (const id of P.champ) {
    const o = obj(P, id);
    if (o.def.statiques.length && !(o.anime && sansCapacites(o))) o.def.statiques.forEach(s => r.push({src: o, s}));
    /* Les statiques qu'une animation accorde (js/forge/regles/forgeEffetsD.js). */
    if (o.anime) o.anime.forEach(a => (a.statiques || []).forEach(s => r.push({src: o, s})));
  }
  if (P.effets) P.effets.forEach(e => e.def.statiques.forEach(s => r.push({src: e, s})));
  /* Les statiques qui agissent depuis le cimetière (les Incarnations). */
  for (const J of porteurs(P, 'cimetiere')) for (const id of J.cimetiere) {
    const o = obj(P, id);
    if (o && o.def.statiques.length) o.def.statiques.forEach(s => { if (s.s === 'forge' && s.t.EffectZone === 'Graveyard' && s.t.Mode === 'Continuous' && !s.t.MayPlay) r.push({src: o, s}); });
  }
  /* Les statiques de l'« eminence » (`EffectZone$ Battlefield,Command`) : un commandant agit aussi depuis sa zone. */
  for (const J of P.joueurs) for (const id of J.commandement) {
    const o = obj(P, id);
    if (o && o.def.statiques.length) o.def.statiques.forEach(s => { if (s.s === 'forge' && s.t.EffectZone === 'Battlefield,Command') r.push({src: o, s}); });
  }
  P._statV = P.ver; P._stat = r;
  /* Les statiques accordées par une statique : la liste est déjà posée,
     si bien que juger qui elles visent ne la recalcule pas. */
  const accordees = r.filter(x => x.s.accordeStat);
  if (accordees.length) jugeSurImprime(P, () => {
    for (const {src, s} of accordees) for (const id of P.champ) {
      const o = obj(P, id);
      if (viseForge(P, src, s, o)) s.accordeStat.forEach(g => r.push({src: o, s: g}));
    }
  });
  return r;
}

/* Une statique s'applique-t-elle à cet objet ? Le sujet se juge sur les
   caractéristiques **imprimées** de l'objet : les juger sur ses
   caractéristiques calculées ferait dépendre le calcul de lui-même. */
function statiqueVise(P, src, s, o) {
  if (s.sujet === 'soi') return src.id === o.id;
  if (s.sujet === 'attache') return src.att === o.id;
  if (!s.sujet || typeof s.sujet !== 'object') return false;
  return correspondBase(P, o, s.sujet, src, src.ctrl);
}

/* Les caractéristiques calculées d'un objet du champ (ou d'une carte, pour
   laquelle seule la définition compte). */
function car(P, o) {
  if (o._v !== P.ver || !o._c) jugeSurImprime(P, () => { o._c = calculeCar(P, o); o._v = P.ver; o._interdits = false; });
  if (!o._interdits && !surImprime(P)) poseInterdits(P, o);
  return o._c;
}

/* Les couleurs et les mots-clés s'établissent avant la force (règle 613, couches 5, 6 et 7) : « creatures
   you control with flying get +1/+1 » vaut aussi pour qui tient le vol d'une aura ou d'un marqueur. Un
   filtre lu pendant le calcul les demande ici ; celui qu'on lit pour les établir s'en tient à l'imprimé. */
function avantForce(P, o) {
  if (o._avantV === P.ver) return o._avant;
  if (P._avantForce) return animation(o);
  P._avantForce = true;
  try { o._avant = calculeCar(P, o); o._avantV = P.ver; } finally { P._avantForce = false; }
  return o._avant;
}

function calculeCar(P, o) {
  const d = o.def, a = animation(o);
  let force = a.force, endurance = a.endurance, mots = a.mots;
  let types = a.types, sousTypes = a.sousTypes, couleurs = a.couleurs;
  let nePeutAttaquer = false, nePeutBloquer = false, supersAnneau = false;
  if (o.zone === 'champ') {
    /* Les statiques de Forge d'abord : une force fixée (« base power and
       toughness ») remplace l'imprimée avant marqueurs et bonus. */
    const fg = typeof statiquesForgeSur === 'function' && P.forgeStat !== false ? statiquesForgeSur(P, o) : null;
    if (fg) {
      if (fg.setF != null) force = fg.setF;
      if (fg.setE != null) endurance = fg.setE;
      force += fg.f; endurance += fg.e; mots |= fg.mots;
      if (fg.retire) mots &= ~fg.retire;
      if (fg.types.length) types = [...new Set([...types, ...fg.types])];
      if (fg.sousTypes.length) sousTypes = [...new Set([...sousTypes, ...fg.sousTypes])];
      if (fg.couleurs) couleurs = fg.couleurs;
    }
    const p = (o.marq['+1/+1'] || 0) - (o.marq['-1/-1'] || 0);
    force += p; endurance += p;
    /* Les marqueurs de force et d'endurance d'autres sortes (-0/-1, +1/+0, +2/+2…). */
    for (const k in o.marq) {
      const m = o.marq[k] > 0 && /^([pm])(\d+)([pm])(\d+)$/.exec(k);
      if (m) { force += (m[1] === 'p' ? 1 : -1) * +m[2] * o.marq[k]; endurance += (m[3] === 'p' ? 1 : -1) * +m[4] * o.marq[k]; }
    }
    /* Un marqueur de mot-clé (flying, reach, deathtouch…) donne ce mot-clé. */
    for (const k in o.marq) if (o.marq[k] > 0 && MOTS_ANGLAIS[k.replace(/_/g, ' ')] != null) mots |= MOTS_ANGLAIS[k.replace(/_/g, ' ')];
    for (const {src, s} of statiquesEnJeu(P)) {
      if (s.s !== 'bonus' && s.s !== 'interdit') continue;
      if (!statiqueVise(P, src, s, o)) continue;
      if (s.s === 'bonus') { force += s.f; endurance += s.e; mots |= s.mots; }
      else { if (s.attaque) nePeutAttaquer = true; if (s.blocage) nePeutBloquer = true; }
    }
    for (const m of o.mods) {
      force += m.f || 0; endurance += m.e || 0; mots |= m.mots || 0;
      if (m.nePeutAttaquer) nePeutAttaquer = true;
      if (m.nePeutBloquer) nePeutBloquer = true;
    }
    /* « Power and toughness are switched » : après tous les bonus (couche 7e). */
    if (o.mods.some(m => m.echange)) [force, endurance] = [endurance, force];
    if (d.params && d.params.interditAttaque) nePeutAttaquer = true;
    if (d.params && d.params.interditBlocage) nePeutBloquer = true;
    /* Ce qu'un effet retire (« loses flying until end of turn »), après ce
       qu'on ajoute, sauf ce qu'un effet plus récent a rendu (Mist Dragon) ;
       la protection gagnée compte comme un mot-clé. */
    o.mods.forEach((m, i) => { if (m.retire) mots &= ~o.mods.slice(i + 1).reduce((r, x) => r & ~(x.mots || 0), m.retire); });
    /* « Can't have hexproof » : rien ne le rend, ni avant ni après (Arcane Lighthouse). */
    if (a.interdits) mots &= ~a.interdits;
    if (o.protTemp && o.protTemp.length) mots |= MOT.PROTECTION;
    if (o.suspect) { mots |= MOT.MENACE; nePeutBloquer = true; }
    if (d.params && d.params.dechaine && (o.marq['+1/+1'] || 0) > 0) nePeutBloquer = true;
    if (o.porteAnneau) supersAnneau = true;
  }
  let supers = supersAnneau && !d.supers.includes('legendary') ? [...d.supers, 'legendary'] : d.supers;
  /* « Isn't legendary », « no longer snow » : un supertype qu'une statique retire (Melting). */
  const sansSupers = o.anime ? o.anime.flatMap(x => x.retireSuper || []) : [];
  if (sansSupers.length) supers = supers.filter(x => !sansSupers.includes(x));
  return {force, endurance, mots, types, sousTypes, couleurs, changelin: a.changelin,
    supers, nePeutAttaquer, nePeutBloquer, pasPar: null, loyaute: o.marq.loyaute || 0};
}

/* Les interdictions d'attaquer, de bloquer et d'être bloqué viennent après la force, dont elles peuvent
   dépendre : « ~ can't attack unless you control another creature with power 4 or greater » (Rhonas).
   Le repère se pose d'abord : deux Rhonas face à face se demandent chacun la force de l'autre, déjà connue. */
function poseInterdits(P, o) {
  o._interdits = true;
  if (o.zone !== 'champ' || typeof interditsForgeSur !== 'function' || P.forgeStat === false) return;
  const c = o._c, r = interditsForgeSur(P, o);
  if (r.attaque) c.nePeutAttaquer = true;
  if (r.blocage) c.nePeutBloquer = true;
  c.pasPar = r.pasPar;
  c.mots |= r.mots & MOT.IMBLOCABLE;
}

/* La couche propre à l'objet : ce qu'un effet l'a fait devenir — un terrain
   qui devient créature, un véhicule piloté (`o.anime`, une liste, la
   dernière force fixée l'emportant : règle 613, couches 4, 5 et 7b). Sans
   animation, l'imprimé. */
function animation(o) {
  const d = o.def;
  if (!o.anime || !o.anime.length) {
    return {force: d.force || 0, endurance: d.endurance || 0, mots: d.mots, types: d.types, sousTypes: d.sousTypes, couleurs: d.couleurs,
      changelin: !!(d.params && d.params.changelin)};
  }
  const r = {force: d.force || 0, endurance: d.endurance || 0, mots: d.mots, types: d.types.slice(), sousTypes: d.sousTypes.slice(), couleurs: d.couleurs,
    changelin: !!(d.params && d.params.changelin)};
  for (const a of o.anime) {
    if (a.retireTypes) r.types = [];
    /* « N'est pas une créature » tant que la dévotion manque (les dieux de Theros). */
    /* Reconfigure : pas une créature tant qu'il est attaché (js/forge/regles/forgeAuras.js). */
    /* Impending : pas une créature tant qu'il garde un marqueur temps (js/forge/motsCles/forgeMotsClesF.js). */
    if (a.retireType && (!a.siAttache || o.att != null) && (!a.siTemps || ((o.marq || {}).time || 0) > 0)) r.types = r.types.filter(t => !a.retireType.includes(t));
    if (a.changelin) r.changelin = true;
    if (a.perdTout) r.mots = 0;
    if (a.retireMots) r.mots &= ~a.retireMots;
    if (a.interdits) r.interdits = (r.interdits || 0) | a.interdits;
    if (a.force != null) r.force = a.force;
    if (a.endurance != null) r.endurance = a.endurance;
    if (a.retireSousTypes) r.sousTypes = [];
    if (a.retireTerrains) r.sousTypes = r.sousTypes.filter(s => !TYPES_TERRAIN.has(s));
    /* « Loses all other card types » et les sous-types d'artefact avec : l'Aura de Swift Reconfiguration. */
    if (a.retireArtefacts) r.sousTypes = r.sousTypes.filter(s => !SOUSTYPES_ARTEFACT.has(s));
    (a.types || []).forEach(t => { if (!r.types.includes(t)) r.types.push(t); });
    (a.sousTypes || []).forEach(t => { if (!r.sousTypes.includes(t)) r.sousTypes.push(t); });
    if (a.couleurs) r.couleurs = a.ecrase ? a.couleurs : [...new Set([...r.couleurs, ...a.couleurs])];
    r.mots |= a.mots || 0;
  }
  return r;
}

function aMot(P, o, m) { return (car(P, o).mots & m) !== 0; }
function estType(o, t) {
  if (o.anime && o.anime.some(a => a.retireTypes || a.retireType)) return animation(o).types.includes(t);
  return o.def.types.includes(t) || (!!o.anime && o.anime.some(a => (a.types || []).includes(t)));
}
function estCreature(o) { return estType(o, 'creature'); }

/* Une créature peut-elle s'engager pour attaquer ou pour une capacité {T} :
   elle est là depuis le début du tour de son contrôleur, ou elle a la
   célérité (règle 302.6). */
function peutEngagerSoi(P, o) {
  if (o.engage) return false;
  if (!estCreature(o)) return true;
  return o.pret || aMot(P, o, MOT.CELERITE);
}

/* La valeur de mana d'un objet ou d'une définition. */
function mvDe(o) { return (o.def || o).mv || 0; }
