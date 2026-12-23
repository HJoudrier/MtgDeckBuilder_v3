/* =====================================================================
   js/forge/regles/forgeDeclencheursG.js — Les déclencheurs, VII

   Lot F111.
   - **`Forage`** (Corpseberry Cultivator) : fourrager est un coût que le
     moteur paie (`jeuActions.js`) et dont il émet l'évènement `forage` ;
     « whenever you forage » l'écoute, `ValidPlayer$` jugeant qui l'a payé ;
   - **`CounterTypeAddedAll`** (Stalwart Successor) : des marqueurs se posent
     sur un objet. `FirstTime$` dit ici « la première fois de ce tour pour cet
     objet », non « une fois par tour pour ce déclencheur » : l'historique
     note, sur l'évènement lui-même, si l'objet en avait déjà reçu ;
   - **`Taps | NoResolvingCheck`** : le moteur ne revérifie jamais à la
     résolution, la précaution est acquise.
   ===================================================================== */

forgeMode('Forage', ['ValidPlayer'], (P, t, e, s, env) => e.t === 'forage' && joueurOuRien(P, e.joueur, t.ValidPlayer, s, env));

noteHistorique = (g => function (P, e) {
  if (e.t === 'marqueur' && e.id != null) {
    const h = histoire(P), vus = h.marqueursSur = h.marqueursSur || new Set();
    e.premiereFois = !vus.has(e.id);
    vus.add(e.id);
  }
  g(P, e);
})(noteHistorique);

forgeMode('CounterTypeAddedAll', ['ValidObject'], (P, t, e, s, env) => e.t === 'marqueur' && (t.FirstTime !== 'True' || e.premiereFois) &&
  valideOuRien(P, obj(P, e.id), t.ValidObject, s, env));
forgeSait('param', 'CounterTypeAddedAll.FirstTime', 'Taps.NoResolvingCheck');
