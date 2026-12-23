/* =====================================================================
   js/forge/cartes/forgeUniquesH.js — Lots F208 et F209 : la vie, la pioche par le bas,
   la célérité prêtée, la force négative, les mots-clés partagés

   - « Exchange your life total with this creature's power »
     (`ExchangeLifeVariant | Mode$ Power`, Evra, Tree of Perdition) : la vie
     prend la valeur, la caractéristique prend la vie, pour toujours ;
   - « When you have 10 or less life » (`Always | LifeTotal$ You |
     LifeAmount$ LE10`, Opal Avenger, Rune-Tail) : une condition d'état ;
   - « If a player has more life than each other player, the player with
     the most life gains control of this » (Ghazban Ogre, Wild Dogs) ;
   - « You draw cards from the bottom of your library » (`DrawFromBottom`) ;
   - « can attack as though it had haste » (`CanAttackIfHaste`) ;
   - « If its power is negative, it assigns combat damage as though its
     power were positive » (`CombatDamageNegatePower`) ;
   - lot F209 : « has flying as long as a card exiled with it has flying.
     The same is true for… » (`SharedKeywordsZone$`, Urborg Scavengers,
     Majestic Myriarch) : les seuls mots-clés en bits se partagent.
   ===================================================================== */

/* —— Échanger sa vie contre une caractéristique ———————————————————————— */

/* La carte doit être au champ : sans elle, pas d'échange. */
forgeEffet('ExchangeLifeVariant', ['Mode'], function* (P, t, env) {
  const s = env.src && obj(P, suit(P, env.src.id));
  if (!s || s.zone !== 'champ' || s.lki) return;
  const j = (env.op.slot != null ? ciblesForge(P, env, false) : forgeDefinis(P, t.Defined || 'You', env)).map(x => joueurDe(x)).find(x => x != null);
  if (j == null || P.joueurs[j].elimine) return;
  const c = car(P, s), endurance = t.Mode === 'Toughness', valeur = endurance ? c.endurance : c.force, vie = P.joueurs[j].vie;
  P.joueurs[j].vie = valeur;
  animeForge(P, [s], {[endurance ? 'Toughness' : 'Power']: String(vie), Duration: 'Permanent'}, env);
  P.ver++;
  jn(P, endurance ? 'jn.vieContreEndurance' : 'jn.vieContreForce', {jo: P.joueurs[j].nom, carte: s.def.nom});
}, (t, op) => { op.op = 'forge'; op.hostile = op.slot != null; }, {prepare: t => /^(Power|Toughness)$/.test(t.Mode || '')});

/* —— La vie comme condition ———————————————————————————————————————————— */

/* `LifeTotal$ You | LifeAmount$ LE10` : le déclencheur d'état part quand la vie du joueur nommé passe le seuil. */
conditionForge = (g => function (P, t, env) {
  if (t.LifeTotal && t.LifeAmount) {
    const js = forgeDefinis(P, t.LifeTotal, env).map(x => joueurDe(x)).filter(x => x != null);
    if (!js.length || !js.every(j => seuilForge(P, P.joueurs[j].vie, t.LifeAmount, env))) return false;
  }
  return g(P, t, env);
})(conditionForge);
forgeSait('param', 'Always.LifeTotal', 'Always.LifeAmount');

/* Le joueur qui a plus de vie que chacun des autres : personne, s'ils sont plusieurs en tête. */
function plusRiche(P) {
  const l = vivants(P), max = Math.max(...l.map(J => J.vie)), tete = l.filter(J => J.vie === max);
  return tete.length === 1 ? tete[0].i : null;
}
/* Désigné, c'est lui seul ; en filtre (« the player with the most life or tied »), un ex æquo convient (js/forge/lecture/forgeFiltresE.js). */
definisEtendus = (g => function (P, v, env) {
  if (v !== 'Player.withMostLife') return g(P, v, env);
  const j = plusRiche(P);
  return j == null ? [] : [{j}];
})(definisEtendus);
FORGE_MODES.Phase = (j => (P, t, e, s, env) => j(P, t, e, s, env) && (t.APlayerHasMoreLifeThanEachOther !== 'True' || plusRiche(P) != null))(FORGE_MODES.Phase);
forgeSait('param', 'Phase.APlayerHasMoreLifeThanEachOther');
forgeSait('defini', 'Player.withMostLife');

/* —— Piocher par le bas ————————————————————————————————————————————————— */

forgeStatique('DrawFromBottom', ['ValidPlayer'], () => {});
const piocheParLeBas = (P, j) => !!statiqueQui(P, 'DrawFromBottom', (t, src, env) => joueurStatique(P, j, t.ValidPlayer, src, env));
/* La carte du dessous passe dessus le temps de la pioche ; si rien n'est pioché, elle retourne d'où elle vient. */
piocheN = (g => function (P, j, n) {
  if (!piocheParLeBas(P, j)) return g(P, j, n);
  const B = P.joueurs[j].bibliotheque;
  for (let k = 0; k < n; k++) {
    if (!B.length) return g(P, j, 1);
    const id = B.shift();
    B.push(id);
    g(P, j, 1);
    if (B[B.length - 1] === id) { B.pop(); B.unshift(id); return; }
  }
})(piocheN);

/* —— Attaquer comme avec la célérité ——————————————————————————————————— */

/* `ValidTarget$ Opponent` (Frenzied Saddlebrute) : une créature qui peut attaquer un adversaire de la source. */
forgeStatique('CanAttackIfHaste', ['ValidCard', 'ValidTarget'], () => {});
function celeritePretee(P, o) {
  return !!statiqueQui(P, 'CanAttackIfHaste', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env) &&
    (!t.ValidTarget || adversaires(P, src.ctrl).some(d => d !== o.ctrl)));
}
peutAttaquer = (g => function (P, o) {
  if (o.pret || o.engage || !estCreature(o) || !celeritePretee(P, o)) return g(P, o);
  o.pret = true;
  try { return g(P, o); } finally { o.pret = false; }
})(peutAttaquer);

/* —— La force négative ————————————————————————————————————————————————— */

forgeStatique('CombatDamageNegatePower', ['ValidCard'], () => {});
forceDeCombat = (g => function (P, o) {
  const n = g(P, o);
  return n < 0 && statiqueQui(P, 'CombatDamageNegatePower', (t, src, env) => objetOuRien(P, o, t.ValidCard, src, env)) ? -n : n;
})(forceDeCombat);

/* —— Les mots-clés partagés ———————————————————————————————————————————— */

/* « Gains flying if you control a creature with flying. The same is true for first strike… » : de la liste,
   les mots que porte au moins une carte de la zone qui répond à `SharedRestrictions$`. Seuls les mots en bits se partagent ici ;
   la protection et la traversée, qui ont un objet, laissent la carte partielle. */
function motsPartages(P, liste, zone, filtre, env) {
  const noms = String(liste || '').split('&').map(k => k.trim()).filter(Boolean);
  const l = objetsDesZones(P, zone, filtre || 'Card', env);
  const portes = l.reduce((m, o) => m | (o.zone === 'champ' ? car(P, o).mots : o.def.mots), 0);
  const gardes = noms.filter(k => portes & (MOTS_ANGLAIS[k.toLowerCase()] || 0));
  return gardes.length ? gardes.join(' & ') : undefined;
}
const partageLisible = v => String(v || '').split('&').every(k => MOTS_ANGLAIS[k.trim().toLowerCase()]);

FORGE_API.Pump.gen = (g => function* (P, t, env) {
  if (!t.SharedKeywordsZone) return yield* g(P, t, env);
  const kw = motsPartages(P, t.KW, t.SharedKeywordsZone, t.SharedRestrictions, env);
  if (!kw && !t.NumAtt && !t.NumDef) return;
  yield* g(P, {...t, KW: kw, SharedKeywordsZone: undefined, SharedRestrictions: undefined}, env);
})(FORGE_API.Pump.gen);
FORGE_API.Pump.prepare = (p => function (t, op) {
  if (!t.SharedKeywordsZone) return !p || p.call(this, t, op);
  return partageLisible(t.KW) && (!p || p.call(this, {...t, SharedKeywordsZone: undefined, SharedRestrictions: undefined}, op));
})(FORGE_API.Pump.prepare);

FORGE_STATIQUES.Continuous = (g => function (P, src, s, o, r) {
  if (!s.t.SharedKeywordsZone) return g(P, src, s, o, r);
  if (!partageLisible(s.t.AddKeyword)) return;
  const kw = motsPartages(P, s.t.AddKeyword, s.t.SharedKeywordsZone, s.t.SharedRestrictions, envStatique(src, s));
  if (kw) g(P, src, {...s, t: {...s.t, AddKeyword: kw}}, o, r);
})(FORGE_STATIQUES.Continuous);
forgeSait('param', 'Pump.SharedKeywordsZone', 'Pump.SharedRestrictions', 'Continuous.SharedKeywordsZone', 'Continuous.SharedRestrictions');
/* La protection ou la traversée à partager : la statique est refusée, la carte reste partielle plutôt que de tout accorder. */
statiqueTenable = (g => function (t) { return t.SharedKeywordsZone && !partageLisible(t.AddKeyword) ? false : g(t); })(statiqueTenable);
