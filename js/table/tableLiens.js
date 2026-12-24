/* =====================================================================
   js/table/tableLiens.js — Qui vise qui, qui attaque qui, qui bloque qui

   Tout ce que les traits de la table (js/table/tableFleches.js,
   js/table/tableFaisceaux.js) ont à montrer, lu dans la vue et dans la question
   en cours : aucun dessin ici. Les attaquants et les bloqueurs qu'on est en
   train de désigner comptent déjà, comme un projet : sans cela, on validait
   une attaque sans l'avoir vue.
   ===================================================================== */

/* Les ids que la pile désigne, pour allumer les cartes : celles qui
   s'activent, celles qui sont visées — l'objet qu'on résout compris. */
function marquesPile(v) {
  if (v._marques) return v._marques;
  const sources = new Set(), visees = new Set();
  elementsPile(v).forEach(({it}) => {
    if (it.source != null) sources.add(it.source);
    (it.refs || []).forEach(c => { if (c.id != null) visees.add(c.id); });
  });
  Object.defineProperty(v, '_marques', {value: {sources, visees}, enumerable: false});
  return v._marques;
}

/* Les liens de la pile, d'après la vue seule, et le tunnel pour savoir
   lequel on regarde. */
function liensPile(v) {
  const l = [], champ = new Set(v.champ.map(o => o.id)), devant = rangPile();
  elementsPile(v).forEach((e, k) => {
    const it = e.it, faible = k !== devant;
    if (it.source != null && champ.has(it.source)) l.push({de: {id: it.id}, a: {id: it.source}, genre: 'active', faible});
    (it.refs || []).forEach(c => l.push({de: {id: it.id}, a: c, genre: 'cible', faible}));
  });
  return l;
}

const defenseurRef = d => d.j != null ? {j: d.j} : {id: d.pw};

/* Le combat tel qu'on doit le voir : chaque attaque et ce qu'elle vise,
   chaque blocage, et les attaquants arrêtés. Les choix pas encore validés y
   sont, marqués `projet`. Une menace que l'on ne bloque qu'à une créature
   n'est pas arrêtée : le moteur refusera ce blocage. */
function combatTable(v) {
  const q = TABLE.question, attaques = new Map(), blocs = [], arretes = new Set();
  const paires = q && (q.q === 'attaquants' || q.q === 'bloqueurs') ? [...selDe(q).paires] : [];
  v.champ.forEach(o => {
    if (o.attaque) attaques.set(o.id, {o, a: defenseurRef(o.attaque), projet: false});
    if (o.bloque != null) { blocs.push({de: o.id, a: o.bloque, projet: false}); arretes.add(o.bloque); }
    if (o.bloquee) arretes.add(o.id);
  });
  if (q && q.q === 'attaquants') paires.forEach(([i, d]) => {
    const o = v.champ.find(x => x.id === q.options[i].id);
    if (o) attaques.set(o.id, {o, a: defenseurRef(q.defenseurs[d]), projet: true});
  });
  if (q && q.q === 'bloqueurs') paires.forEach(([b, a]) => {
    const att = q.attaquants[a];
    blocs.push({de: q.options[b].id, a: att.id, projet: true});
    if (!att.menace || paires.filter(p => p[1] === a).length > 1) arretes.add(att.id);
  });
  return {attaques, blocs, arretes};
}
