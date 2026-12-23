/* =====================================================================
   js/forge/regles/forgeCoutsD.js — Des coûts qui retiennent une carte

   Lot F113.
   - **`BeholdExile`** (Champion of the Clachan : « behold a Kithkin and
     exile it ») : on montre un Kithkin qu'on contrôle ou qu'on a en main, et
     on l'exile. La carte exilée est rattachée à la source (`ExiledWith`) :
     quand la créature quitte le champ, elle rend la carte à son
     propriétaire ;
   - **`ChooseCard`** (Close Encounter) : on choisit, dans une ou plusieurs
     zones, une créature ou une carte ; sa force se lit ensuite par
     `RevealedCards$CardPower`, comme pour un coût « behold » (js/forge/cartes/forgeInstantsC.js).
   ===================================================================== */

/* Les cartes qu'une zone nommée par Forge offre à un choix. */
function cartesDeZoneCout(P, j, zone) {
  const J = P.joueurs[j];
  return {Battlefield: champDe(P, j).map(x => x.id), Exile: J.exil, Hand: J.main, Graveyard: J.cimetiere}[zone] || [];
}

/* « Creature.YouCtrl+inZoneBattlefield;Creature.YouOwn+inZoneExile+warped » : chaque partie dit sa zone et son filtre. */
function partiesChoixCout(texte) {
  return String(texte || 'Card').split(';').map(s => {
    const z = /\+?inZone(\w+)/.exec(s);
    return {zone: z ? z[1] : 'Battlefield', desc: descForge(s.replace(/\+?inZone\w+/, ''))};
  });
}

function candidatsChoixCout(P, j, o, c) {
  const vus = new Set(), r = [];
  c.parties.forEach(p => cartesDeZoneCout(P, j, p.zone).forEach(id => {
    if (id !== o.id && !vus.has(id) && correspond(P, obj(P, id), p.desc, o, j)) { vus.add(id); r.push(id); }
  }));
  return r;
}

COUTS_B.BeholdExile = (c, n, p) => (c.contempleExile = {n, desc: descForge(p[1] || 'Card')});
COUTS_B.ChooseCard = (c, n, p) => (c.choisitCarte = {n, parties: partiesChoixCout(p[1])});
forgeSait('cout', 'BeholdExile', 'ChooseCard');
CHAMPS_COUTS_B.push('contempleExile', 'choisitCarte');

coutAutrePossibleB = (g => function (P, j, o, c) {
  if (c.contempleExile && [...champDe(P, j).map(x => x.id), ...P.joueurs[j].main].filter(id => id !== o.id && correspond(P, obj(P, id), c.contempleExile.desc, o, j)).length < c.contempleExile.n) return false;
  if (c.choisitCarte && candidatsChoixCout(P, j, o, c.choisitCarte).length < c.choisitCarte.n) return false;
  return g(P, j, o, c);
})(coutAutrePossibleB);

paieAutreB = (g => function* (P, j, o, c) {
  if (c.contempleExile) {
    const ids = [...champDe(P, j).map(x => x.id), ...P.joueurs[j].main].filter(id => id !== o.id && correspond(P, obj(P, id), c.contempleExile.desc, o, j));
    const pris = yield* choisitCartes(P, j, ids, c.contempleExile.n, msg('qv.contempleExile'));
    /* La carte exilée se retrouve par la carte source, pas par l'objet de la pile. */
    if (P.cartes[o.cid]) P.cartes[o.cid].exilees = [];
    pris.forEach(id => { const x = obj(P, id); if (x) { x.exileAvec = o.cid; deplace(P, id, 'exil'); } });
  }
  if (c.choisitCarte) {
    const pris = yield* choisitCartes(P, j, candidatsChoixCout(P, j, o, c.choisitCarte), c.choisitCarte.n, msg('qv.choisirCarte'));
    o.contemplee = Math.max(0, ...pris.map(id => caracForge(P, obj(P, id), 'CardPower')));
  }
  yield* g(P, j, o, c);
})(paieAutreB);

/* Une carte exilée par warp : « a warped creature card you own in exile ». */
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  if (p === 'warped') return o.warpTour != null;
  return g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'warped');
