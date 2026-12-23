/* =====================================================================
   js/forge/cartes/forgeDerniersV.js — La mise, la propriété, et les textes qui changent

   Lot F373, et sa suite dans js/forge/cartes/forgeDerniersW.js :
   - la mise : une carte misée part en exil avec une marque (`o.mise`) ; l'atelier n'en demande
     aucune en début de partie, mais les cartes qui en parlent font ce qu'elles disent ;
   - Bronze Tablet, Tempest Efreet, Timmerian Fiends, Darkpact : une carte change de propriétaire ;
   - Volrath's Shapeshifter : le texte entier de la créature au-dessus du cimetière ;
   - Discord, Lord of Disharmony : lancer une copie d'une carte tirée au sort.
   ===================================================================== */

FORGE_REECRITURES.push(
  [/\bDestination\$ Ante\b(?!,)/g, 'Destination$$ Exile | Mise$$ True'],
  [/\bDestinationZone\$ Ante\b(?!,)/g, 'DestinationZone$$ Exile | Mise$$ True'],
  [/\bOrigin\$ Ante \| Destination\$ Graveyard \| ChangeType\$ Card\./g, 'Origin$$ Exile | Destination$$ Graveyard | ChangeType$$ Card.enMise+'],
  [/^A:AB\$ TargetOnly \| Cost\$ 4 T \| ValidTgts\$ Permanent\.!token\+OppOwn\b.*$/m, 'A:AB$$ TabletteDeBronze | Cost$$ 4 T | ValidTgts$$ Permanent.!token+OppOwn'],
  [/^A:AB\$ TargetOnly \| Cost\$ T Sac<1\/CARDNAME> \| ValidTgts\$ Opponent \|.*SubAbility\$ Choice\b.*$/m, 'A:AB$$ EchangeAuHasard | Cost$$ T Sac<1/CARDNAME> | ValidTgts$$ Opponent'],
  [/^A:AB\$ TargetOnly \| Cost\$ B B B Sac<1\/CARDNAME> \| ValidTgts\$ Artifact \|.*SubAbility\$ DBAnte\b.*$/m, 'A:AB$$ MiseOuEchange | Cost$$ B B B Sac<1/CARDNAME> | ValidTgts$$ Artifact'],
  [/^A:SP\$ GainOwnership \| ValidTgts\$ Card \|.*TgtZone\$ Ante \|.*$/m, 'A:SP$$ PacteSombre | ValidTgts$$ Card.enMise | TgtZone$$ Exile'],
  [/^S:Mode\$ Continuous \| AffectedDefined\$ Self \|.*GainTextOf\$ TopOfGraveyard\.Creature\b.*$/m, 'K:Texte du cimetiere'],
  [/^T:Mode\$ Phase \| Phase\$ End of Turn \| ValidPlayer\$ You \| TriggerZones\$ Battlefield \| Execute\$ ChooseName\b/m, 'SVar:TrigDiscorde:DB$$ SortDeDiscorde\n$&'],
  [/(\| TriggerZones\$ Battlefield \| Execute\$) ChooseName\b/, '$1 TrigDiscorde']
);
const DRAPEAUX_V = {'Texte du cimetiere': 'texteCimetiere'};
motCleForge = (g => function (def, k, face, jetons) {
  if (!DRAPEAUX_V[k]) return g(def, k, face, jetons);
  def.params[DRAPEAUX_V[k]] = true;
  return true;
})(motCleForge);
forgeSait('kw', ...Object.keys(DRAPEAUX_V));

/* —— La mise ————————————————————————————————————————————————————————————— */

/* Les cartes que l'effet vient d'exiler sont misées : on compare l'exil d'avant à celui d'après. */
for (const api of ['ChangeZone', 'Dig']) {
  FORGE_API[api].gen = (g => function* (P, t, env) {
    if (t.Mise !== 'True') return yield* g(P, t, env);
    const avant = new Set(P.joueurs.flatMap(J => J.exil));
    yield* g(P, t, env);
    P.joueurs.forEach(J => J.exil.filter(id => !avant.has(id)).forEach(id => { obj(P, id).mise = true; }));
    P.ver++;
  })(FORGE_API[api].gen);
  forgeSait('param', api + '.Mise');
}
forgeSait('filtre', 'enMise');
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'enMise') return !!P && o.zone === 'exil' && !!o.mise;
  const m = /^duChaudron_(\d+)$/.exec(p);
  if (m) return !!P && o.cid === +m[1];
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);

/* —— Changer de propriétaire ————————————————————————————————————————————— */

/* La carte appartient à `j` pour le reste de la partie ; hors du champ, elle passe dans ses zones. */
function changeProprietaire(P, o, j) {
  const k = o && P.cartes[o.cid];
  if (!k || k.jeton || o.prop === j) return;
  if (o.zone !== 'champ' && o.zone !== 'pile') {
    retireDe(P.joueurs[o.prop][o.zone], o.id);
    P.joueurs[j][o.zone].push(o.id);
    o.ctrl = j;
  }
  k.prop = o.prop = j;
  P.ver++;
  jn(P, 'jn.proprietaire', {jo: P.joueurs[j].nom, carte: k.def.nom});
}
/* « That player may pay 10 life » : proposé à qui les a, et accepté d'office par un automate qui garde de quoi vivre. */
function* paieDixVies(P, j, src) {
  if (P.joueurs[j].vie < 10) return false;
  if ((yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.payerDixVies'), source: src, defaut: P.joueurs[j].vie > 15 ? 1 : 0})) !== 1) return false;
  payeVie(P, j, 10);
  return true;
}
/* La carte de la source, où qu'elle soit maintenant : son coût l'a souvent sacrifiée. */
const carteDeLaSource = (P, env) => env.src ? [...P.objets.values()].find(o => o.cid === env.src.cid) || null : null;
const OP_PROPRIETE = (t, op) => { op.op = 'forge'; op.hostile = true; };

forgeEffet('TabletteDeBronze', [], function* (P, t, env) {
  const o = ciblesForge(P, env, false)[0], s = carteDeLaSource(P, env);
  if (!o || o.zone !== 'champ' || !s || s.zone !== 'champ') return;
  const j = o.prop, a = obj(P, deplace(P, o.id, 'exil')), b = obj(P, deplace(P, s.id, 'exil'));
  if (yield* paieDixVies(P, j, env.ctx.source)) { if (b) deplace(P, b.id, 'cimetiere'); return; }
  if (a) changeProprietaire(P, a, env.ctrl);
  if (b) changeProprietaire(P, b, j);
}, OP_PROPRIETE);

forgeEffet('EchangeAuHasard', [], function* (P, t, env) {
  const c = ciblesForge(P, env, false)[0], j = c && c.j;
  if (j == null || (yield* paieDixVies(P, j, env.ctx.source))) return;
  const M = P.joueurs[j].main;
  if (!M.length) return;
  const o = obj(P, M[entierHasard(P.rng, M.length)]), s = carteDeLaSource(P, env);
  jn(P, 'jn.revele', {jo: P.joueurs[j].nom, cartes: o.def.nom});
  changeProprietaire(P, o, env.ctrl);
  if (!s) return;
  changeProprietaire(P, s, j);
  if (s.zone !== 'cimetiere') deplace(P, s.id, 'cimetiere');
}, OP_PROPRIETE);

forgeEffet('MiseOuEchange', [], function* (P, t, env) {
  const o = ciblesForge(P, env, false)[0];
  if (!o || o.zone !== 'champ') return;
  const j = o.prop, B = P.joueurs[j].bibliotheque;
  if (B.length && (yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.miser'), source: env.ctx.source, defaut: 1})) === 1) {
    const n = obj(P, deplace(P, B[B.length - 1], 'exil'));
    if (n) n.mise = true;
    return;
  }
  const s = carteDeLaSource(P, env);
  changeProprietaire(P, o, env.ctrl);
  deplace(P, o.id, 'cimetiere');
  if (!s) return;
  changeProprietaire(P, s, j);
  if (s.zone !== 'cimetiere') deplace(P, s.id, 'cimetiere');
}, OP_PROPRIETE);

/* « You own target card in the ante. Exchange that card with the top card of your library. » */
forgeEffet('PacteSombre', [], function* (P, t, env) {
  const o = ciblesForge(P, env, false)[0], B = P.joueurs[env.ctrl].bibliotheque;
  if (!o || !o.mise) return;
  changeProprietaire(P, o, env.ctrl);
  if (!B.length) return;
  const n = obj(P, deplace(P, B[B.length - 1], 'exil'));
  if (n) n.mise = true;
  deplace(P, o.id, 'dessus');
}, (t, op) => { op.op = 'forge'; op.hostile = false; });

/* —— Volrath's Shapeshifter —————————————————————————————————————————————— */

const DEFS_VOLRATH = new WeakMap();
/* Le texte de la créature du dessus, augmenté de « {2} : défaussez-vous d'une carte ». */
function defVolrath(def, sienne) {
  if (!DEFS_VOLRATH.has(def)) {
    const d = {...def, params: {...def.params, texteCimetiere: true}, capacites: [...def.capacites, ...sienne.capacites.filter(k => k.genre === 'activee')], dos: null};
    delete d._eph; delete d._ecoute; delete d._faceCachee;
    DEFS_VOLRATH.set(def, d);
  }
  return DEFS_VOLRATH.get(def);
}
function textesDuCimetiere(P) {
  for (const id of P.champ) {
    const o = obj(P, id), k = P.cartes[o.cid];
    if (o.faceCachee || !k.def.params || !k.def.params.texteCimetiere || (o.def !== k.def && o.def !== o.defVolrath)) continue;
    const C = P.joueurs[o.ctrl].cimetiere, h = C.length ? obj(P, C[C.length - 1]).def : null;
    const d = h && h.types.includes('creature') ? defVolrath(h, k.def) : k.def;
    if (o.def === d) continue;
    o.def = o.defVolrath = d; P.ver++;
  }
}
stabilise = (g => function* (P) { textesDuCimetiere(P); return yield* g(P); })(stabilise);

/* —— Lancer depuis l'exil, sous condition ————————————————————————————————— */

/* `o.lancable` : qui peut lancer cette carte exilée, et si tout mana la paie (Discord, Ice Cauldron). */
variantesExilLancement = (g => function (P, j, o, essaie) {
  const l = o.lancable;
  if (!l || l.j !== j) return g(P, j, o, essaie);
  const c = coutSort(P, j, o, 'exil');
  essaie(null, l.toutMana ? coutMana('{X}'.repeat(c.x || 0) + `{${c.total}}`) : c, o.def.coutSup || null);
  return true;
})(variantesExilLancement);
exilLancable = (g => function (P, o, rituel) { return (!!o.lancable && (rituel || estEphemere(o.def))) || g(P, o, rituel); })(exilLancable);

/* —— Discord ————————————————————————————————————————————————————————————— */

/* Une carte au hasard, hors terrain : une copie en exil, que Discord laisse lancer. Un nom dont le moteur ne joue pas la carte est tiré à nouveau. */
function tireDiscorde(P, src, j) {
  const noms = cartesDesScripts().filter(c => c.types && !/\b(Land|Plane|Phenomenon|Scheme|Vanguard|Conspiracy|Dungeon)\b/.test(c.types));
  let d = null;
  for (let k = 0; noms.length && k < 20 && !(d && d.couverture.etat === 'complete'); k++) d = defNommee(noms[entierHasard(P.rng, noms.length)].nom);
  if (!d) return;
  const cid = nouvelleCarte(P, d, j, false, true);
  P.cartes[cid].copieSort = true;
  P.cartes[cid].discorde = src.cid;
  const o = creeObjet(P, cid, j, 'exil');
  o.lancable = {j, toutMana: true, discorde: P.tour};
  P.joueurs[j].exil.push(o.id); P.ver++;
  jn(P, 'jn.nommeHasard', {nom: d.nom});
}
forgeEffet('SortDeDiscorde', [], function* (P, t, env) { if (env.src) tireDiscorde(P, env.src, env.ctrl); }, (t, op) => { op.op = 'pioche'; op.n = 1; op.hostile = false; });
emet = (g => function (P, e) {
  /* « Until your next end step » : la copie qu'on n'a pas lancée s'en va quand la suivante arrive. */
  if (e.t === 'etape' && e.etape === 'fin') {
    const J = P.joueurs[P.actif];
    J.exil.slice().forEach(id => { const o = obj(P, id); if (o && o.lancable && o.lancable.discorde != null && o.lancable.discorde < P.tour) { retireDe(J.exil, id); P.objets.delete(id); P.ver++; } });
  }
  const r = g(P, e);
  if (e.t === 'lance') {
    const o = obj(P, e.id), cid = o && P.cartes[o.cid].discorde, s = cid != null && P.champ.map(id => obj(P, id)).find(x => x.cid === cid);
    if (s) tireDiscorde(P, s, e.joueur);
  }
  return r;
})(emet);
