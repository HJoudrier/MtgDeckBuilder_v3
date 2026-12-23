/* =====================================================================
   js/forge/cartes/forgeUniquesS.js — D'autres tournures rares, suite de js/forge/cartes/forgeUniquesR.js

   Lot F261 : « whenever a permanent entering causes a triggered ability to
   trigger » (Strict Proctor, Aboleth Spawn) — la capacité qui monte sur la
   pile à cause d'une arrivée émet son évènement, et le contre ou la copie
   qui la désignent (`Defined$ TriggeredSpellAbility`) la retrouvent.

   Lot F262 : un lancement par effet à coût réduit (`PlayReduceCost$`) ; un
   nom de la liste qui n'a pas encore été choisi (Garth One-Eye).

   Lot F263 : l'adversaire qui trie devient le joueur choisi (Allure of the
   Unknown) ; « that opponent may cast » : c'est lui qui décide.

   Lot F264 : la main révélée gardée en empreinte (Dreams of Steel and Oil).

   Lot F265 : la traversée du type de terrain choisi (Illusionary Presence).

   Lot F266 : les jetons d'une copie gardés en empreinte (Shredder).

   Lot F267 : le mana de toute sorte pour les capacités empruntées (Drana
   and Linvala, Scheming Fence).

   Lot F268 : les capacités déclenchées empruntées (Koh, the Face Stealer).

   Lot F269 : le monarque dans un filtre de joueur, les descentes comptées,
   la carte d'un sort lancé ou d'une capacité activée (Kai Winn).
   ===================================================================== */

/* —— Une capacité déclenchée par une arrivée ——————————————————————————— */

/* L'évènement part quand l'élément est prêt, juste avant qu'il monte : la
   collecte suivante de `stabilise()` place la réponse au-dessus de lui. Seule
   une arrivée sur le champ est notée ; Forge ne connaît pas d'autre
   destination pour ce déclencheur. */
const entreeDeclenche = e => !!e && (e.t === 'entre' || (e.t === 'zone' && e.vers === 'champ'));
prepareDeclencheur = (g => function* (P, t) {
  const item = yield* g(P, t);
  if (item && entreeDeclenche(t.evt) && t.cap && (t.cap.ecoutes || []).some(ec => ec.t && /^ChangesZone(All)?$/.test(ec.t.Mode))) {
    emet(P, {t: 'capaciteDeclenchee', pile: item.id, source: t.src, lki: t.lki || null, entrant: t.evt.id, joueur: t.ctrl, entree: true,
      modes: t.cap.ecoutes.map(ec => ec.t && ec.t.Mode).filter(Boolean)});
  }
  return item;
})(prepareDeclencheur);

/* `TriggeredOwnAbility$` : la capacité appartient au permanent même qui entre. */
FORGE_MODES.AbilityTriggered = (j => (P, t, e, s, env) => {
  if (e.t !== 'capaciteDeclenchee') return j(P, t, e, s, env);
  if (t.ValidDestination !== 'Battlefield' || !e.entree || t.ValidSpellAbility || t.ValidSpell) return false;
  if (t.ValidMode && !String(t.ValidMode).split(',').some(m => e.modes.includes(m.trim()))) return false;
  if (t.TriggeredOwnAbility === 'True' && e.source !== e.entrant) return false;
  return valideOuRien(P, obj(P, e.source) || e.lki, t.ValidSource, s, env);
})(FORGE_MODES.AbilityTriggered);
forgeSait('param', 'AbilityTriggered.ValidDestination');

/* L'élément de pile que l'évènement désigne, s'il y est encore. */
const capaciteDeclenchee = (P, env) => {
  const e = (env.ctx || {}).evt || {};
  return e.t === 'capaciteDeclenchee' ? P.pile.find(it => it.id === e.pile) || null : null;
};

/* Celui qui contrôle la capacité déclenchée : c'est lui qui paie pour qu'elle
   tienne (`UnlessPayer$ TriggeredSpellAbilityController`). */
forgeDefinis = (g => function (P, val, env) {
  const e = (env && env.ctx && env.ctx.evt) || {};
  if (e.t === 'capaciteDeclenchee' && String(val || '').trim() === 'TriggeredSpellAbilityController') return e.joueur != null ? [{j: e.joueur}] : [];
  return g(P, val, env);
})(forgeDefinis);

FORGE_API.Counter.gen = (g => function* (P, t, env) {
  if (t.Defined !== 'TriggeredSpellAbility' || ((env.ctx || {}).evt || {}).t !== 'capaciteDeclenchee') return yield* g(P, t, env);
  const it = capaciteDeclenchee(P, env);
  if (!it) return;
  retireDeLaPile(P, it.id);
  P.ver++;
  jn(P, 'jn.capaciteContrecarree', {carte: it.nom});
})(FORGE_API.Counter.gen);

/* La copie garde les cibles, sauf à en choisir de nouvelles (`MayChooseTarget$`). */
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  if (t.Defined !== 'TriggeredSpellAbility' || ((env.ctx || {}).evt || {}).t !== 'capaciteDeclenchee') return yield* g(P, t, env);
  const it = capaciteDeclenchee(P, env), j = env.ctrl;
  if (!it) return;
  const src = obj(P, it.source) || it.lki;
  const effets = it.effets.map(ef => ({...ef, cibles: ef.cibles.map(c => c.slice())}));
  if (t.MayChooseTarget === 'True' && src) {
    for (const ef of effets) {
      if (!ef.slots || !ef.slots.length) continue;
      const c = yield* choisitCibles(P, j, src, ef.slots, src.lki ? src.couleurs : src.def.couleurs, {});
      if (c) ef.cibles = c;
    }
  }
  P.pile.push({...it, id: P.prochainId++, copie: true, ctrl: j, effets, nom: it.nom, manaDeSources: null});
  jn(P, 'jn.copieCapacite', {jo: P.joueurs[j].nom, carte: it.nom});
})(FORGE_API.CopySpellAbility.gen);

/* —— Un lancement par effet à coût réduit ——————————————————————————————— */

/* « You may cast it. It costs {2} less » (God-Eternal Kefnet), « costs {4}
   less » (Uvilda) : la réduction tient le temps que l'effet lance, et le coût
   d'un sort lancé par un effet la lit (`coutSort()`, sur `o.lanceEffet`). */
FORGE_API.Play.gen = (g => function* (P, t, env) {
  if (!t.PlayReduceCost) return yield* g(P, t, env);
  const avant = P._reductionLance;
  P._reductionLance = forgeNombre(P, t.PlayReduceCost, env);
  try { return yield* g(P, t, env); } finally { P._reductionLance = avant; }
})(FORGE_API.Play.gen);
forgeSait('param', 'Play.PlayReduceCost');

coutSort = (g => function (P, j, o, depuis, imprime) {
  const c = g(P, j, o, depuis, imprime), n = o.lanceEffet && !o.lanceEffet.gratuit ? P._reductionLance || 0 : 0;
  if (!n) return c;
  const generique = Math.max(0, c.generique - n);
  return {...c, generique, total: c.total - c.generique + generique};
})(coutSort);

/* —— Un nom qui n'a pas encore été choisi ———————————————————————————————— */

/* Garth One-Eye : chaque nom de la liste ne se choisit qu'une fois par ce
   permanent. La mémoire suit l'objet, non la carte : revenu au champ, c'est
   un autre Garth, qui a toute la liste devant lui. Le tirage au hasard
   parmi plusieurs noms retenus (The Disciple of Nissa) reste refusé : on
   ne garde qu'un nom choisi à la fois. */
FORGE_API.NameCard.gen = (g => function* (P, t, env) {
  if (t.ExcludeChosen !== 'True' || !env.src) return yield* g(P, t, env);
  const ch = choixDe(P, env.src);
  if (!ch.nomsPris || ch.nomsPris.id !== env.src.id) ch.nomsPris = {id: env.src.id, noms: []};
  const pris = ch.nomsPris.noms;
  const liste = t.ChooseFromList.split(',').map(x => x.trim()).filter(x => x && !pris.includes(x.replace(/;/g, ',')));
  if (!liste.length) { delete ch.nom; return; }
  yield* g(P, {...t, ChooseFromList: liste.join(',')}, env);
  if (ch.nom) pris.push(ch.nom);
})(FORGE_API.NameCard.gen);
elementsTable = (g => function (face, t, genre, out, vus) {
  if (forgeApi(t) === 'NameCard' && t.ExcludeChosen === 'True' && (!t.ChooseFromList || t.AtRandom === 'True')) out.add('param:NameCard.ExcludeChosen.AtRandom');
  return g(face, t, genre, out, vus);
})(elementsTable);
forgeSait('param', 'NameCard.ExcludeChosen');

/* —— L'adversaire qui choisit devient le joueur choisi ———————————————————— */

/* Allure of the Unknown, Memories Returning : `SetChosenPlayer$` retient
   celui qui trie (`Choser$`), que la suite désigne (`ChosenPlayer`) pour
   lancer la carte ou trier à nouveau. Il est retenu avant le tri, comme le
   tri le désigne lui-même. */
FORGE_API.Dig.gen = (g => function* (P, t, env) {
  if (t.SetChosenPlayer === 'True' && t.Choser && env.src) {
    const j = joueurDe(forgeDefinis(P, t.Choser, env)[0]);
    if (j != null) choixDe(P, env.src).joueur = j;
  }
  return yield* g(P, t, env);
})(FORGE_API.Dig.gen);
forgeSait('param', 'Dig.SetChosenPlayer');

/* —— La main révélée, gardée en empreinte ———————————————————————————————— */

/* Dreams of Steel and Oil : les cartes de la main révélée sont retenues en
   empreinte (`ImprintRevealed$`), que le choix suivant relit (`IsImprinted`)
   pour ne prendre que parmi elles. */
FORGE_API.RevealHand.gen = (g => function* (P, t, env) {
  const r = yield* g(P, t, env);
  if (t.ImprintRevealed === 'True') {
    const e = empreinteDe(P, env.ctx, env.src);
    for (const j of joueursForge(P, t, env)) P.joueurs[j].main.forEach(id => retiensEmpreinte(e, id));
  }
  return r;
})(FORGE_API.RevealHand.gen);
forgeSait('param', 'RevealHand.ImprintRevealed');

/* —— La traversée du type choisi ————————————————————————————————————————— */

/* Giant Slug, Illusionary Presence : `KW$ Landwalk:ChosenType | DefinedKW$
   ChosenType` — le type de terrain que la carte vient de choisir prend la
   place du mot, puis la pompe l'accorde comme une traversée écrite. */
pompeForge = (g => function (P, objets, t, env) {
  if (t.DefinedKW !== 'ChosenType' || !/Landwalk:ChosenType/.test(t.KW || '')) return g(P, objets, t, env);
  const k = env && env.src ? choixDe(P, env.src).type : null;
  const terrain = k && TERRAINS_ACCORDES.find(x => x.toLowerCase() === String(k).toLowerCase());
  if (!terrain) return;
  return g(P, objets, {...t, KW: t.KW.replace(/Landwalk:ChosenType/g, 'Landwalk:' + terrain), DefinedKW: undefined}, env);
})(pompeForge);
forgeSait('kwval', 'landwalk:chosentype');

/* —— Les copies gardées en empreinte —————————————————————————————————————— */

/* Shredder, Form of the Stax Player : les jetons que la copie crée sont
   retenus en empreinte (`ImprintTokens$`), que le sacrifice de fin de combat
   ou de fin de tour désigne ensuite (`Imprinted`, `ImprintedLKI`). */
FORGE_API.CopyPermanent.gen = (g => function* (P, t, env) {
  if (t.ImprintTokens !== 'True') return yield* g(P, t, env);
  const avant = new Set(P.champ);
  const r = yield* g(P, t, env);
  const e = empreinteDe(P, env.ctx, env.src);
  P.champ.filter(id => !avant.has(id) && obj(P, id).jeton).forEach(id => retiensEmpreinte(e, id));
  return r;
})(FORGE_API.CopyPermanent.gen);
forgeSait('param', 'CopyPermanent.ImprintTokens');

/* —— Le mana de toute sorte pour les capacités empruntées ——————————————— */

/* Drana and Linvala, Scheming Fence : « you may spend mana as though it
   were mana of any type to activate those abilities ». Le paiement ne dit
   pas quelle capacité il sert, seulement l'objet : la conversion vaut pour
   toute activation de la carte. Ni l'une ni l'autre n'a de capacité activée
   propre ; seule une capacité accordée par un tiers en profiterait à tort.
   Les autres formes (une autre couleur, un autre porteur) restent refusées. */
const conversionEmpruntee = t => t.ManaConversion === 'AnyType->AnyColor' && t.AffectedDefined === 'Self' && !t.Affected;
conversionsMana = (g => function (P, j, pour) {
  const r = g(P, j, pour);
  if (r.tout || !pour || !pour.capacite) return r;
  const o = pour.capacite;
  const ok = statiquesMode(P, 'Continuous').some(x => conversionEmpruntee(x.s.t) && x.src.id === o.id && x.src.ctrl === j &&
    conditionForge(P, x.s.t, envStatique(x.src, x.s)));
  return ok ? {...r, tout: true} : r;
})(conversionsMana);
forgeSait('param', 'Continuous.ManaConversion');
elementsTable = (g => function (face, t, genre, out, vus) {
  if (t.Mode === 'Continuous' && t.ManaConversion && !conversionEmpruntee(t)) out.add('param:Continuous.ManaConversion ' + t.ManaConversion);
  return g(face, t, genre, out, vus);
})(elementsTable);

/* —— Les capacités déclenchées empruntées ————————————————————————————————— */

/* Koh, the Face Stealer, Idris : `GainsTriggerAbsOf$` prête aussi les
   déclencheurs de la carte désignée, cherchée dans les mêmes zones que ses
   capacités activées. Ils se jugent sur le porteur, qui devient leur
   « CARDNAME » : c'est lui qui entre, attaque ou inflige les blessures. */
capacitesAccordees = (g => function (P, o) {
  const r = g(P, o);
  const l = statiquesMode(P, 'Continuous').filter(x => x.s.t.GainsTriggerAbsOf);
  if (!l.length) return r;
  const plus = [];
  for (const {src, s} of l) {
    if (!viseForge(P, src, s, o)) continue;
    const t = s.t, env = envStatique(src, s);
    const zones = String(t.GainsAbilitiesOfZones || 'Battlefield').split(',').map(z => ZONES_FORGE[z.trim()]).filter(Boolean);
    [].concat(...zones.map(z => objetsZone(P, z))).filter(so => so.id !== o.id && forgeValideObjet(P, so, t.GainsTriggerAbsOf, src, src.ctrl, env))
      .forEach(so => so.def.capacites.forEach(k => { if (k.genre === 'declenchee' && !r.includes(k) && !plus.includes(k) && !o.def.capacites.includes(k)) plus.push(k); }));
  }
  return plus.length ? r.concat(plus) : r;
})(capacitesAccordees);
forgeSait('param', 'Continuous.GainsTriggerAbsOf');

/* —— Petites tournures : monarque, descente comptée, carte du sort lancé ——— */

/* `Player.isMonarch` dans un filtre de joueur (Archivist of Gondor). */
proprieteJoueurEtendue = (g => function (P, j, p, ctrl, env) {
  return p === 'isMonarch' ? P.monarque === j : g(P, j, p, ctrl, env);
})(proprieteJoueurEtendue);
forgeSait('filtre', 'isMonarch');

/* « The number of times you descended this turn » (The Mycotyrant) : chaque
   carte de permanent mise au cimetière compte, de n'importe où. */
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t !== 'zone' || e.vers !== 'cimetiere' || e.id == null) return;
  const o = obj(P, e.id), d = o && o.def;
  if (d && (d.types || []).some(x => TYPES_PERMANENTS.includes(x))) { const h = histoire(P); (h.descentes = h.descentes || {})[o.prop] = (h.descentes[o.prop] || 0) + 1; }
})(noteHistorique);
exprEtendue = (g => function (P, tete, q, env) {
  return tete === 'Count' && q === 'YouDescendedThisTurn' ? (histoire(P).descentes || {})[env.ctrl] || 0 : g(P, tete, q, env);
})(exprEtendue);
forgeSait('expr', 'Count$YouDescendedThisTurn');

/* Kai Winn : `ValidCard$ Card.NamedCard` juge la carte du sort lancé, ou celle
   dont la capacité est activée. Le sort payé avec le mana d'un Trésor
   (`SpellAbility.ManaFromTreasure`, Vazi) reste refusé : la capacité activée
   ne dit pas d'où vient son mana. */
FORGE_MODES.SpellAbilityCast = (j => (P, t, e, s, env) => {
  if (!j(P, t, e, s, env)) return false;
  if (!t.ValidCard) return true;
  const o = obj(P, e.id) || (e.def ? {def: e.def, id: e.id, zone: 'pile', ctrl: e.joueur, prop: e.joueur, marq: {}, mods: []} : null);
  return valideOuRien(P, o, t.ValidCard, s, env);
})(FORGE_MODES.SpellAbilityCast);
forgeSait('param', 'SpellAbilityCast.ValidCard', 'ChooseCard.ChoiceTitleAppend');
elementsTable = (g => function (face, t, genre, out, vus) {
  if (t.Mode === 'SpellAbilityCast' && /ManaFromTreasure/.test(t.ValidSA || '') && !/^Spell\./.test(t.ValidSA)) out.add('param:SpellAbilityCast.ValidSA ' + t.ValidSA);
  return g(face, t, genre, out, vus);
})(elementsTable);
