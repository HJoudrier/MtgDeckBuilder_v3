/* =====================================================================
   js/forge/lecture/forgeParamsO.js — Lot F186 : couleurs comptées, combat et marqueurs

   - `numColorsEQ2`, `numColorsEQX` : exactement tant de couleurs (Niv-Mizzet
     Supreme, Invasion of Ravnica, Evolving Door).
   - `wasCastFromYourLibrary` et `Count$wasCastFromYourLibrary.a.b` : un sort
     lancé du dessus de sa bibliothèque (Melek, Wickerwing Effigy).
   - `blockingTriggeredAttacker` : les bloqueurs de l'attaquant qui déclenche
     (Labyrinth Raptor, She-Hulk).
   - `greatestCMC_Creature` : la plus grande valeur de mana parmi toutes les
     créatures, de quelque joueur (Favor of the Mighty) ; suivi de
     `ControlledByRemembered`, parmi celles de son contrôleur.
   - `lowestCMC` : aucun permanent non-terrain de valeur moindre (Culling
     Scales).
   - `attacking EnchantedPlayer` : la malédiction enchante un joueur, on
     regarde qui attaque celui-là (Curse of Hospitality) ; `EnchantedPlayerCtr`
     est la coquille d'un script pour `EnchantedPlayerCtrl`.
   - `CardCounters.ALL` : tous les marqueurs, quelle qu'en soit la sorte
     (Luxior, `Equipped$CardCounters.ALL`) ; `CardBasePower` : la force
     imprimée (ou copiée), sans les modifications (Curie).
   - `TriggeredBlocker$CardToughness`, `TriggeredDefendingPlayer$LifeTotal`.
   - `TriggerRemembered$CardCounters` : ce que le déclencheur retardé a
     retenu, tel qu'il était en partant (Ochre Jelly).
   - Une statique qui accorde une protection (`AddKeyword$ Protection from
     each color`, `Protection from black`, `Protection:Artifact`) : seul le
     bit du mot-clé passait, sans les couleurs ni le filtre ; rien n'était
     protégé.
   ===================================================================== */

const COMPARE_COULEURS = /^numColors(EQ|NE|GE|LE|GT|LT)(\w+)$/;

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if ((m = COMPARE_COULEURS.exec(p))) {
    const couleurs = ((c && c.couleurs) || (o.def && o.def.couleurs) || []).filter(k => k !== 'C');
    const n = /^\d+$/.test(m[2]) ? +m[2] : (P ? forgeNombre(P, m[2], {...(env || {}), src: src || (env && env.src), ctrl: ctrl != null ? ctrl : env && env.ctrl}) : 0);
    return compareForge(couleurs.length, m[1], n);
  }
  if (p === 'wasCastFromYourLibrary') return !!o.lance && o.lance.depuis === 'bibliotheque' && o.prop === o.lance.par;
  if (p === 'blockingTriggeredAttacker') {
    if (!P || !P.combat || !env || !env.ctx) return false;
    const a = forgeDefinis(P, 'TriggeredAttacker', env).find(x => x && x.j == null);
    return !!a && P.combat.bloqueurs.get(o.id) === a.id || !!a && (P.combat.blocsSup.get(o.id) || []).includes(a.id);
  }
  if ((m = /^greatestCMC_(Creature|Planeswalker|Enchantment|Permanent)(ControlledByRemembered)?$/.exec(p))) {
    if (!P) return false;
    const pairs = objetsZone(P, 'champ').filter(x => forgeValideObjet(P, x, m[1], src, ctrl, env) && (!m[2] || x.ctrl === o.ctrl));
    return pairs.some(x => x.id === o.id) && !pairs.some(x => mvDe(x) > mvDe(o));
  }
  if (p === 'lowestCMC') return !!P && !objetsZone(P, 'champ').some(x => !estType(x, 'land') && mvDe(x) < mvDe(o));
  if (p === 'attacking EnchantedPlayer') {
    const d = P && P.combat && P.combat.attaquants.get(o.id);
    return !!src && src.attJoueur != null && !!d && d.j === src.attJoueur;
  }
  if (p === 'EnchantedPlayerCtr') return g(P, o, 'EnchantedPlayerCtrl', c, src, ctrl, env);
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

caracForge = (g => function (P, o, quoi) {
  if (o && o.j == null && quoi === 'CardCounters.ALL') return Object.values(o.marq || {}).reduce((s, n) => s + (+n || 0), 0);
  if (o && o.j == null && quoi === 'CardBasePower') return o.def.force || 0;
  return g(P, o, quoi);
})(caracForge);

/* La mémoire peut tenir la carte déjà arrivée au cimetière : sa dernière image sur le champ de bataille est celle de l'objet qui y menait. */
function imageAvantDepart(P, id) {
  if (id == null) return null;
  if (P.lkis.has(id)) return P.lkis.get(id);
  if (P.imagesRetenues && P.imagesRetenues.has(id)) return P.imagesRetenues.get(id);
  for (const [ancien, l] of P.lkis) if (ancien !== id && suit(P, ancien) === id && l.zone === 'champ') return l;
  return passeOuPresent(P, id);
}

/* Les images s'effacent après la résolution : le déclencheur retardé, qui se résoudra plus tard, garde celles de ce qu'il retient. */
FORGE_API.DelayedTrigger.gen = (g => function* (P, t, env) {
  yield* g(P, t, env);
  const r = (P.retardes || [])[P.retardes.length - 1];
  if (!r || !r.memo || !r.memo.length) return;
  const e = env.ctx && env.ctx.evt;
  for (const id of r.memo) {
    const l = /LKICopy$/.test(t.RememberObjects || '') && e && e.lki ? e.lki : imageAvantDepart(P, id);
    if (l && l.lki) (P.imagesRetenues = P.imagesRetenues || new Map()).set(id, l);
  }
})(FORGE_API.DelayedTrigger.gen);

exprEtendue = (g => function (P, tete, q, env) {
  const src = env.src;
  if (tete === 'Equipped' && /^CardCounters\.\w+$/.test(q)) return caracForge(P, src && src.att != null ? obj(P, src.att) : null, q);
  /* « Half that many +1/+1 counters » (Ochre Jelly) : la carte que le déclencheur retardé a retenue, telle qu'elle était. */
  if (tete === 'TriggerRemembered' && /^CardCounters\.\w+$/.test(q)) return caracForge(P, imageAvantDepart(P, ((env.ctx || {}).memo || [])[0]), q);
  if (tete === 'Count' && q === 'CardBasePower') return caracForge(P, src, 'CardBasePower');
  if (tete === 'Count' && /^wasCastFromYourLibrary\./.test(q))
    return siSinon(P, q, !!src && forgeValideObjet(P, src, 'Card.wasCastFromYourLibrary', src, env.ctrl, env, true), env);
  if ((tete === 'TriggeredBlocker' && /^Card(Power|Toughness|ManaCost)$/.test(q)) || (tete === 'TriggeredAttacker' && /^CardCounters\.\w+$/.test(q)))
    return caracForge(P, forgeDefinis(P, tete, env).find(x => x && x.j == null) || null, q);
  if (tete === 'TriggeredDefendingPlayer' && q === 'LifeTotal') {
    const d = forgeDefinis(P, 'TriggeredDefendingPlayer', env).find(x => x && x.j != null);
    return d ? P.joueurs[d.j].vie : 0;
  }
  return g(P, tete, q, env);
})(exprEtendue);

forgeSait('filtre', 'numColorsEQ2', 'numColorsEQ3', 'numColorsEQX', 'wasCastFromYourLibrary', 'blockingTriggeredAttacker', 'greatestCMC_Creature', 'lowestCMC',
  'attacking EnchantedPlayer', 'EnchantedPlayerCtr');
forgeSait('expr', 'Equipped$CardCounters', 'Count$CardBasePower', 'Count$wasCastFromYourLibrary', 'TriggeredBlocker$CardToughness', 'TriggeredBlocker$CardPower', 'TriggeredAttacker$CardCounters', 'Sacrificed$CardCounters',
  'TriggeredDefendingPlayer$LifeTotal', 'TriggerRemembered$CardCounters');

/* —— La protection qu'accorde une statique —————————————————————————————— */

/* Les couleurs et les filtres d'une protection, lus comme le fait la carte qui l'imprime (js/forge/motsCles/forgeMotsCles.js `motCleForge()`). */
function protectionsDuMot(kw) {
  const d = {mots: 0, params: {}};
  return motCleForge(d, kw, null, null) && (d.mots & MOT.PROTECTION) ? d.params : null;
}
/* Les couleurs choisies en entrant (Flickering Ward, Pentarch Ward) : une ou plusieurs selon la carte. */
function couleursChoisies(P, src) { const k = choixDe(P, src); return [...new Set([k.couleur, ...(k.couleurs || [])].filter(Boolean))]; }
statiquesForgeSur = (g => function (P, o) {
  const r = g(P, o);
  let couleurs = null, filtres = null;
  o._statSauf = null;
  for (const {src, s} of statiquesEnJeu(P)) {
    const t = s.t;
    if (s.s !== 'forge' || !t.AddKeyword || !/Protection/.test(t.AddKeyword) || !/(^|,)\s*Continuous\s*(,|$)/.test(String(t.Mode)) || t.MayPlay || !zoneChamp(t)) continue;
    if (!viseForge(P, src, s, o)) continue;
    for (const kw of t.AddKeyword.split('&').map(k => k.trim()).filter(k => /^Protection/.test(k))) {
      const pr = /^Protection:Card\.ChosenColor\b/.test(kw) ? {protection: couleursChoisies(P, src)} : protectionsDuMot(kw);
      if (!pr) continue;
      /* « This effect doesn't remove this Aura » : le quatrième champ (js/forge/regles/forgeProtegeAttaches.js). */
      const sauf = kw.split(':')[3], fs = (pr.protectionFiltres || []).map(v => ({v, de: src}));
      if (sauf) (o._statSauf = o._statSauf || []).push({sauf, de: src, couleurs: pr.protection || [], filtres: fs});
      if (pr.protection) couleurs = [...(couleurs || []), ...pr.protection];
      if (fs.length) filtres = [...(filtres || []), ...fs];
    }
  }
  o._statProt = couleurs;
  o._statProtF = filtres;
  if (couleurs || filtres) r.mots |= MOT.PROTECTION;
  return r;
})(statiquesForgeSur);
/* Lues après `car()`, qui vient de recalculer les statiques de l'objet. */
protectionsDe = (g => function (o) { return o._statProt ? [...g(o), ...o._statProt] : g(o); })(protectionsDe);
protegeFiltre = (g => function (P, o, src) {
  if (g(P, o, src)) return true;
  return !!o._statProtF && !!src && src.j == null && o._statProtF.some(f => f.de ? repondProtection(P, f.v, src, f.de) : repondProtection(P, f, src, o));
})(protegeFiltre);
