/* =====================================================================
   js/forge/regles/forgeVoyageTemps.js — « time travel »

   Lot F169. Pour chaque carte suspendue qu'on possède et chaque permanent
   qu'on contrôle avec un marqueur de temps, on en ajoute un ou on en retire un
   (The Girl in the Fireplace, The Parting of the Ways, Rotating Fireplace,
   Time Beetle). Chacun pose sa question : retirer, ou sinon ajouter. Le
   « ne rien faire » du texte n'est pas offert. Retirer le dernier marqueur
   d'une carte suspendue la fait se lancer, comme à l'entretien.
   ===================================================================== */

forgeEffet('TimeTravel', ['Amount'], function* (P, t, env) {
  const j = env.ctrl;
  for (let k = forgeNombre(P, t.Amount || 1, env); k > 0; k--) {
    const cibles = [...P.joueurs[j].exil.map(id => obj(P, id)).filter(o => o && o.suspendu && o.prop === j),
      ...champDe(P, j).filter(o => (o.marq || {}).time > 0)];
    for (const o of cibles) {
      const suspendue = o.zone === 'exil', n = suspendue ? o.temps || 0 : o.marq.time;
      const retire = n > 0 && (yield question(P, j, 'oui', ['non', 'oui'], {texte: msg('q.voyageTemps', {carte: nomObj(P, o.id)}), source: o.id, defaut: suspendue ? 1 : 0})) === 1;
      if (suspendue) {
        o.temps = Math.max(0, n + (retire ? -1 : 1));
        if (retire && !o.temps) P.enAttente.push({src: o.id, ctrl: j, cap: CAP_SUSPENSION, evt: {t: 'etape', etape: 'entretien', actif: j}});
      } else if (retire) o.marq.time = n - 1; else poseMarqueurs(P, o, 'time', 1, env.src);
      P.ver++;
    }
  }
}, (t, op) => { op.op = 'forge'; op.hostile = false; });
