/* =====================================================================
   js/forge/regles/forgeRemplacements.js — Les remplacements de Forge (`R:`)

   Un remplacement ne monte pas sur la pile : il change un évènement au
   moment où il arrive (règle 614). Le moteur l'interroge à quatre endroits,
   chacun pour un évènement :
   - `deplace()` : « exile-la au lieu de la mettre au cimetière » (`Moved`) ;
   - `degagement()` : « ne se dégage pas » (`Untap`, `Layer$ CantHappen`) ;
   - un contre (`Counter`, `CantHappen`) : « ne peut être contrecarré » ;
   - `infligeDegats()` : la prévention (`DamageDone`, `Prevent$ True`).

   L'entrée engagée ou avec des marqueurs reste lue à part
   (js/forge/forgeDefinition.js `remplacementForge()`), parce que le moteur la
   joue déjà dans `metEnJeu()`. Une forme que ce fichier ne connaît pas
   n'est pas construite, et la carte le dit dans sa couverture.
   ===================================================================== */

/* Les formes connues, chacune avec ce qu'elle lit. */
function formeRemplacement(face, r) {
  const actif = !r.ActiveZones || r.ActiveZones === 'Battlefield';
  if (!actif) return null;
  const b = formeRemplacementB(r) || formeRemplacementC(face, r) || formePioche(face, r);
  if (b) return b;
  if (r.Event === 'Untap' && r.Layer === 'CantHappen' && r.ValidCard && (!r.ValidStepTurnToController || r.ValidStepTurnToController === 'You')) return 'untap';
  if (r.Event === 'Counter' && r.Layer === 'CantHappen' && (r.ValidCard || /^Spell(\.|$)/.test(r.ValidSA || ''))) return 'contre';
  if (r.Event === 'DamageDone' && r.Prevent === 'True' && !r.ReplaceWith) return 'prevention';
  /* Un nombre refait : marqueurs, jetons, vie, dégâts (Doubling Season,
     Hardened Scales, Boon Reflection, Torbran). */
  const q = r.ReplaceWith && forgeSousCapacite(face, r.ReplaceWith);
  if (q && !q.SubAbility && ((r.Event === 'AddCounter' && q.DB === 'ReplaceCounter' && q.Amount) ||
    (r.Event === 'CreateToken' && q.DB === 'ReplaceToken' && q.Type === 'Amount') ||
    (r.Event === 'GainLife' && q.DB === 'ReplaceEffect' && q.VarName === 'LifeGained') ||
    (r.Event === 'DamageDone' && q.DB === 'ReplaceEffect' && q.VarName === 'DamageAmount'))) return 'quantite';
  if (r.Event === 'Moved' && r.Destination === 'Graveyard' && (r.ValidCard || r.ValidLKI)) {
    const w = forgeSousCapacite(face, r.ReplaceWith);
    if (w && w.DB === 'ChangeZone' && w.Defined === 'ReplacedCard' && !w.SubAbility && ['exil', 'main', 'bibliotheque'].includes(zoneForge(w.Destination))) return 'exil';
  }
  /* « Creatures your opponents control enter tapped ». */
  if (r.Event === 'Moved' && r.Destination === 'Battlefield' && r.ValidCard && !/\bSelf\b/.test(r.ValidCard)) {
    const w = forgeSousCapacite(face, r.ReplaceWith);
    if (w && w.DB === 'Tap' && w.Defined === 'ReplacedCard' && w.ETB === 'True' && !w.SubAbility) return 'engagee';
  }
  return null;
}

forgeSait('repl', 'Untap', 'Counter', 'DamageDone', 'AddCounter', 'CreateToken', 'GainLife');
forgeSait('param', 'AddCounter.ReplaceWith', 'CreateToken.ReplaceWith', 'GainLife.ReplaceWith', 'AddCounter.ValidCard', 'AddCounter.ValidCounterType', 'AddCounter.ValidSource', 'AddCounter.ValidObject', 'AddCounter.ValidPlayer', 'AddCounter.EffectOnly',
  'AddCounter.ActiveZones', 'CreateToken.ValidToken', 'CreateToken.EffectOnly', 'CreateToken.ActiveZones', 'GainLife.ValidPlayer', 'GainLife.ActiveZones',
  'DamageDone.ReplaceWith', 'ReplaceCounter.Amount', 'ReplaceCounter.ValidCounterType', 'ReplaceCounter.ChooseCounter', 'ReplaceToken.Type',
  'ReplaceToken.Amount', 'ReplaceEffect.VarName', 'ReplaceEffect.VarValue');
forgeSait('api', 'ReplaceCounter', 'ReplaceToken', 'ReplaceEffect');
forgeSait('expr', 'ReplaceCount$CounterNum', 'ReplaceCount$TokenNum', 'ReplaceCount$LifeGained', 'ReplaceCount$DamageAmount');
forgeSait('param', 'Untap.ValidCard', 'Untap.ValidStepTurnToController', 'Untap.Layer', 'Untap.ActiveZones',
  'Counter.ValidCard', 'Counter.ValidSA', 'Counter.Layer', 'Counter.ActiveZones',
  'DamageDone.Prevent', 'DamageDone.ValidSource', 'DamageDone.ValidTarget', 'DamageDone.IsCombat', 'DamageDone.ActiveZones',
  'Moved.ValidLKI', 'Moved.Origin', 'Moved.ActiveZones', 'Moved.Fizzle', 'ChangeZone.Hidden', 'ChangeZone.ExiledWithEffectSource');

/* Les remplacements en jeu, relevés une fois par version de l'état : ceux
   des permanents du champ. */
function remplacementsEnJeu(P) {
  if (P._remV === P.ver) return P._rem;
  const r = [];
  /* Un remplacement de classe ne vaut qu'à son niveau (js/forge/motsCles/forgePaliers.js). */
  for (const id of P.champ) { const o = obj(P, id); if (!sansCapacites(o)) (o.def.remplacements || []).forEach(x => { if (!x.palier || (o.niveau || 1) >= x.palier) r.push({src: o, r: x}); }); }
  (P.effets || []).forEach(e => (e.remplacements || []).forEach(x => r.push({src: e, r: x})));
  P._remV = P.ver; P._rem = r;
  return r;
}

function envRemplacement(src, x) { return {face: x.face, ctx: {cibles: [], memo: src.memo || [], memoJ: src.memoJ || []}, src, ctrl: src.ctrl, op: {}, base: true}; }

/* « If ~ would be put into a graveyard, exile it instead » : la zone où
   l'objet va vraiment. Ses propres remplacements valent d'où qu'il parte ;
   ceux des autres, s'ils sont sur le champ. */
function destinationRemplacee(P, o, depuis, vers) {
  if (vers !== 'cimetiere') return vers;
  if (depuis === 'champ' && o.exilSiMeurt === P.tour) return 'exil';
  const x = exilsApplicables(P, o, depuis).find(y => !(y.r.t.Optional === 'True' && o.refuseRemp));
  if (!x) return vers;
  /* Ce que la source a exilé (`ExiledWithEffectSource$`) : `deplace()` en note le nouvel identifiant. */
  if (x.w && x.w.ExiledWithEffectSource === 'True' && x.src.cid != null) o.exileAvec = x.src.cid;
  /* « Exile it instead with a void counter on it » (Dauthi Voidwalker, Rayami, Draugr Necromancer) : `deplace()` les pose sur le nouvel objet. */
  if (x.w && x.w.WithCountersType) o.marqueursExil = {[genreMarqueur(x.w.WithCountersType)]: forgeNombre(P, x.w.WithCountersAmount || 1, envRemplacement(x.src, x.r)) || 1};
  /* L'exil, la main, ou le dessus de la bibliothèque (Gravebane Zombie). */
  return x.z === 'bibliotheque' ? (x.w.LibraryPosition === '-1' ? 'dessous' : 'dessus') : x.z || 'exil';
}

/* Les remplacements « au lieu du cimetière » qui valent pour cet objet, d'où il part. Un
   `Fizzle$ False` ne vaut qu'à la résolution (`o.resolu`), non quand le sort est contrecarré. */
function exilsApplicables(P, o, depuis) {
  /* Ceux de la définition se comptent à part ; ceux qu'une statique accorde à l'objet (js/forge/cartes/forgeUniquesN.js) restent dans la liste. */
  const tous = [...(o.def.remplacements || []).map(r => ({src: o, r})), ...remplacementsEnJeu(P).filter(x => x.src.id !== o.id || !(o.def.remplacements || []).includes(x.r))];
  const res = [];
  for (const {src, r} of tous) {
    if (r.forme !== 'exil') continue;
    const t = r.t;
    if (t.Origin && ZONES_FORGE[t.Origin] !== depuis) continue;
    if (t.Fizzle === 'False' && depuis === 'pile' && !o.resolu) continue;
    const env = envRemplacement(src, r);
    const v = t.ValidCard || t.ValidLKI;
    if (!forgeValideObjet(P, o, v, src, src.ctrl, env, true)) continue;
    const w = forgeSousCapacite(r.face, t.ReplaceWith);
    res.push({src, r, w, z: zoneForge(w && w.Destination)});
  }
  return res;
}

/* Un permanent qui entre sous le coup d'un « enters tapped » d'un autre
   permanent : jugé sur sa définition et sur qui le contrôlera. */
function entreeEngageeParAutre(P, d, ctrl, o) {
  return remplacementsEnJeu(P).some(({src, r}) => r.forme === 'engagee' && (!/\.MayPlaySource$/.test(r.t.ValidCause || '') || joueeParPermission(P, o.id)) &&
    (r.t.ValidCause !== CAUSE_JOUEE_ADVERSE || (o.zone === 'pile' && src.ctrl !== ctrl)) &&
    forgeValideDef(d, r.t.ValidCard, src.ctrl, ctrl, o.id, P, src, null, envRemplacement(src, r)));
}

/* « ~ doesn't untap during your untap step ». */
function degagementEmpeche(P, o) {
  /* Tant que la statique dure, « doesn't untap during your next untap step » vaut à chaque dégagement. */
  if (statiquesForgeSur(P, o).sansDegager) return true;
  return [...(o.def.remplacements || []).map(r => ({src: o, r})), ...remplacementsEnJeu(P).filter(x => x.src.id !== o.id || !(o.def.remplacements || []).includes(x.r))]
    .some(({src, r}) => r.forme === 'untap' && !(r.t.EnduringStory === 'False' && histoireDe(P, src.ctrl)) && forgeValideObjet(P, o, r.t.ValidCard, src, src.ctrl, envRemplacement(src, r), true));
}

/* « ~ can't be countered », ou « creature spells you control can't be
   countered ». */
function incontrecarrable(P, o) {
  return [...(o.def.remplacements || []).map(r => ({src: o, r})), ...remplacementsEnJeu(P)].some(({src, r}) => {
    if (r.forme !== 'contre') return false;
    /* « … by blue or black spells » : la protection ne vaut que contre ces sorts-là (`P.causeContre`, js/forge/cartes/forgeInstantsC.js). */
    if (r.t.ValidCause && !(P.causeContre && forgeValideObjet(P, P.causeContre, r.t.ValidCause.replace(/Spell\.?/g, m => m === 'Spell' ? 'Card' : 'Card.'), src, src.ctrl))) return false;
    if (r.t.ValidCard) return src === o && /Self/.test(r.t.ValidCard);
    const reste = r.t.ValidSA.replace(/^Spell\.?/, '');
    return forgeValideDef(o.def, 'Card' + (reste ? '.' + reste : ''), src.ctrl, o.ctrl, o.id);
  });
}

/* La prévention : les dégâts qu'un remplacement empêche, et les boucliers
   « prevent the next N damage » posés sur un objet ou un joueur. Rend ce
   qui reste à infliger. */
function degatsApresPrevention(P, src, cible, n, combat) {
  if (preventionInterdite(P, src, combat)) return n;
  if (combat && P.brouillard === P.tour) return 0;
  for (const {src: h, r} of remplacementsEnJeu(P)) {
    if (r.forme !== 'prevention') continue;
    const t = r.t, env = envRemplacement(h, r);
    if (t.IsCombat === 'True' && !combat) continue;
    if (t.ValidSource && !forgeValideObjet(P, src, t.ValidSource, h, h.ctrl, env, true)) continue;
    if (t.ValidTarget && !(cible.j != null ? forgeValideJoueur(P, cible.j, t.ValidTarget, h.ctrl, env)
      : forgeValideObjet(P, cible, t.ValidTarget, h, h.ctrl, env, true))) continue;
    if (!relatifALaSource(P, r, src, cible, env)) continue;
    return 0;
  }
  const porteur = cible.j != null ? P.joueurs[cible.j] : cible;
  if (porteur.prevention > 0) { const p = Math.min(porteur.prevention, n); porteur.prevention -= p; n -= p; }
  return n;
}

/* Le nombre qu'un évènement devient sous les remplacements de quantité :
   `quoi` est `{genre, o, src, j, cible, combat, def}` selon l'évènement.
   Chaque remplacement s'applique une fois, dans l'ordre du champ. */
function quantiteRemplacee(P, evenement, n, quoi) {
  if (n <= 0) return n;
  for (const {src, r} of remplacementsEnJeu(P)) {
    if (r.forme !== 'quantite' || r.t.Event !== evenement) continue;
    const t = r.t, w = forgeSousCapacite(r.face, t.ReplaceWith), env = envRemplacement(src, r);
    const objet = (v, o) => !v || (!!o && (o.j != null ? forgeValideJoueur(P, o.j, v, src.ctrl, env) : forgeValideObjet(P, o, v, src, src.ctrl, env, true)));
    if (evenement === 'AddCounter') {
      const type = t.ValidCounterType || w.ValidCounterType;
      /* Des marqueurs sur un joueur (poison, énergie) : seule une clause `ValidPlayer$` les vise, et elle ne vise qu'eux (Winding Constrictor). */
      if (quoi.j != null ? !t.ValidPlayer || !forgeValideJoueur(P, quoi.j, t.ValidPlayer, src.ctrl, env) : !!t.ValidPlayer) continue;
      if ((type && genreMarqueur(type) !== quoi.genre) || (quoi.j == null && !objet(t.ValidCard || t.ValidObject, quoi.o)) || !sourceDeMarqueurs(P, t.ValidSource, quoi.src, src, env)) continue;
    }
    if (evenement === 'CreateToken' && t.ValidToken && !forgeValideDef(quoi.def, t.ValidToken, src.ctrl, quoi.j)) continue;
    if (evenement === 'GainLife' && t.ValidPlayer && !forgeValideJoueur(P, quoi.j, t.ValidPlayer, src.ctrl, env)) continue;
    if (evenement === 'DamageDone' && (!objet(t.ValidSource, quoi.src) || !objet(t.ValidTarget, quoi.cible) || (t.IsCombat === 'True' && !quoi.combat))) continue;
    env.ctx.remplace = {n};
    /* `ReplaceToken` sans `Amount$` : le double (Parallel Lives). */
    n = w.DB === 'ReplaceToken' && !w.Amount ? 2 * n : Math.max(0, forgeNombre(P, w.Amount || w.VarValue || n, env));
  }
  return n;
}
