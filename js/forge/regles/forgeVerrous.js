/* =====================================================================
   js/forge/regles/forgeVerrous.js — Ce qu'une statique a choisi, exilé ou empreint

   Lot F344. « Your opponents can't cast spells of the chosen color »
   (Iona), « with mana value equal to the chosen number » (Sanctum Prelate),
   « with the same name as the exiled card » (Ashiok's Erasure) : le filtre
   d'une statique renvoie à ce que sa source retient. js/forge/regles/forgeInterdits.js et
   js/forge/regles/forgeStatiques.js lui passent désormais cette source et la zone d'où
   part le sort ; ici se lisent les renvois eux-mêmes.
   ===================================================================== */

/* Les cartes que la source tient : son empreinte, ou ce qu'elle a exilé et qui l'est encore. */
function cartesTenues(P, src, ref) {
  const k = src && P.cartes[src.cid];
  if (!k) return [];
  const ids = ref === 'Imprinted' ? k.empreinte || [] : k.exilees || [];
  return ids.map(id => passeOuPresent(P, id)).filter(o => o && (ref === 'Imprinted' || o.zone === 'exil'));
}

proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  let m;
  if (p === 'cmcEQChosen') { const n = P && src ? choixDe(P, src).nombre : null; return n != null && mvDe(o) === n; }
  if ((m = /^shares(CardType|Name)With (Imprinted|Remembered\.ExiledWithSource)$/.exec(p)) && P && src && !src.lki && src.zone === 'champ') {
    const l = cartesTenues(P, src, m[2]).filter(x => x.id !== o.id);
    if (l.length || !env) return l.some(x => PARTAGES[m[1]](P, {...c, nom: o.def.nom}, x));
  }
  /* « Can't cast spells with the same name as that creature » (Reflector Mage) : la carte qu'un effet a retenue, où qu'elle soit partie. */
  if (p === 'sharesNameWith RememberedLKI' && P && env) return forgeDefinis(P, 'RememberedLKI', env).some(x => x && x.j == null && (x.def || {}).nom === o.def.nom);
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
refObjetFiltre = (g => function (P, ref, env) { return env ? g(P, ref, env) : null; })(refObjetFiltre);

/* —— Les sorts et les terrains du tour, selon d'où ils viennent ————————————————— */

/* « If you've cast a spell from anywhere other than your hand this turn »
   (The Twelfth Doctor), « for each noncreature spell that player has cast »
   (Magebane Lizard) : la liste des définitions ne sait ni la zone, ni le
   joueur du déclencheur. L'histoire du tour les garde. */
const TOUR_PRECIS = /wasCast|ControlledBy|Remembered|Imprinted|Self/;
noteHistorique = (g => function (P, e) {
  g(P, e);
  if (e.t === 'terrainJoue') (histoire(P).terrains = histoire(P).terrains || []).push({j: e.joueur, id: e.id, depuis: e.depuis || 'main', prop: (obj(P, e.id) || {}).prop});
})(noteHistorique);

/* Un terrain joué répond-il à `Card.!inRealZoneHand,Card.YouDontOwn` ? Sa zone est celle d'où il fut joué. */
function terrainRepond(x, valid) {
  return valid.split(',').some(v => v.replace(/^Card\.?/, '').split('+').filter(Boolean).every(p => {
    const non = p[0] === '!', q = non ? p.slice(1) : p, z = /^inRealZone(\w+)$/.exec(q);
    return non !== (z ? ZONES_FORGE[z[1]] === x.depuis : q === 'YouDontOwn' ? x.prop !== x.j : false);
  }));
}
exprEtendue = (g => function (P, tete, q, env) {
  let k;
  if (tete === 'Count' && (k = /^ThisTurnCast_(.+)$/.exec(q)) && TOUR_PRECIS.test(k[1]))
    return (histoire(P).lances || []).filter(x => forgeValideDef(x.def, k[1], env.ctrl, x.j, suit(P, x.id), P, env.src, x.depuis, env)).length;
  if (tete === 'PlayerCountPropertyYou' && (k = /^LandsPlayed (.+)$/.exec(q))) return (histoire(P).terrains || []).filter(x => x.j === env.ctrl && terrainRepond(x, k[1])).length;
  /* La valeur de mana d'une carte partie est celle qu'elle a gardée (Press the Enemy) ; un sort visé a sa formule à lui (`SpellTargeted$`). */
  if (/^(Targeted|Remembered)$/.test(tete) && q === 'CardManaCostLKI') {
    const o = tete === 'Targeted' ? cibleForge(P, env, false) : passeOuPresent(P, ((env.ctx || {}).memo || [])[0]);
    return o && o.j == null && !(tete === 'Targeted' && !P.lkis.get(o.id) && o.zone !== 'champ') ? mvDe(o) : 0;
  }
  if (tete === 'ReplacedCard' && /^Card(ManaCost|Power|Toughness)$/.test(q)) return caracForge(P, forgeDefinis(P, 'ReplacedCard', env)[0], q);
  return g(P, tete, q, env);
})(exprEtendue);
