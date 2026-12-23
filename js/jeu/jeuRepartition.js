/* =====================================================================
   js/jeu/jeuRepartition.js — Répartir des blessures : celui qui les inflige décide

   Un attaquant bloqué par plusieurs créatures, un bloqueur qui en arrête
   plusieurs, un sort qui divise ses blessures entre ses cibles : à chaque
   fois la règle donne le choix à celui qui contrôle la source. Ce fichier
   pose ce choix, une cible après l'autre ; la dernière reçoit ce qui reste.
   Un joueur automatique répond par `defaut` — la répartition la plus utile
   que le moteur calcule —, un humain voit les boutons de la question
   `repartit` (js/table/tableQuestions.js).
   ===================================================================== */

/* Les parts d'un total, une question par cible sauf la dernière. `parts` :
   `{nom, defaut, min, mortel}` — le plancher de la part, ce qu'on y met
   faute de choix, et de quoi tuer la cible. Avec `x.piet`, la dernière part
   est le défenseur d'un piétineur : il ne reçoit rien tant que chaque
   bloqueur n'a pas son compte de blessures mortelles. Rend un nombre par
   part, dont la somme est `total`. */
function* repartitDegats(P, j, srcNom, total, parts, x = {}) {
  const valeurs = [];
  let reste = total;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (i === parts.length - 1) { valeurs.push(reste); break; }
    let lo = p.min || 0, hi = reste - parts.slice(i + 1).reduce((s, q) => s + (q.min || 0), 0);
    if (x.piet && i === parts.length - 2) {
      const comble = valeurs.every((v, k) => v >= parts[k].mortel);
      lo = comble ? Math.min(p.mortel, reste) : reste;
      hi = reste;
    }
    hi = Math.min(hi, lo + 98);
    if (lo >= hi) { valeurs.push(Math.max(lo, 0)); reste -= valeurs[i]; continue; }
    const options = [];
    for (let n = lo; n <= hi; n++) options.push(n);
    const defaut = Math.min(hi, Math.max(lo, p.defaut || 0)) - lo;
    const r = yield question(P, j, 'repartit', options, {defaut,
      texte: msg('qv.repartitDegats', {carte: srcNom, cible: p.nom, reste, dernier: parts[parts.length - 1].nom})});
    const v = options[Number.isInteger(r) ? r : defaut];
    valeurs.push(v); reste -= v;
  }
  return valeurs;
}

/* Le nom qu'on montre d'une cible de blessures : un joueur ou une créature. */
function nomCibleDegats(P, c) { return c.j != null ? P.joueurs[c.j].nom : c.def.nom; }
