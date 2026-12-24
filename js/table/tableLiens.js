/* =====================================================================
   js/table/tableLiens.js — Qui vise qui, qui attaque qui, qui bloque qui

   Tout ce que les traits de la table (js/table/tableFleches.js,
   js/table/tableFaisceaux.js) ont à montrer, lu dans la vue et dans la question
   en cours : aucun dessin ici. Les attaquants et les bloqueurs qu'on est en
   train de désigner comptent déjà, comme un projet : sans cela, on validait
   une attaque sans l'avoir vue.
   ===================================================================== */

/* De quel camp est ce lien : `mien`, un de mes objets ; `contre`, celui d'un
   autre qui me vise ou vise une de mes cartes ; `autrui`, le reste. */
function campLien(it, ref, v) {
  if (it.ctrl === v.moi) return 'mien';
  const chez = ref.j != null ? ref.j : (v.champ.find(o => o.id === ref.id) || elementsPile(v).map(e => e.it).find(x => x.id === ref.id) || {}).ctrl;
  return chez === v.moi ? 'contre' : 'autrui';
}

/* Les ids que la pile désigne, pour allumer les cartes : celles qui
   s'activent, celles qui sont visées — l'objet qu'on résout compris —, et
   parmi elles les miennes qu'un autre vise. */
function marquesPile(v) {
  if (v._marques) return v._marques;
  const sources = new Set(), visees = new Set(), contres = new Set();
  elementsPile(v).forEach(({it}) => {
    if (it.source != null) sources.add(it.source);
    (it.refs || []).forEach(c => { if (c.id == null) return; visees.add(c.id); if (campLien(it, c, v) === 'contre') contres.add(c.id); });
  });
  Object.defineProperty(v, '_marques', {value: {sources, visees, contres}, enumerable: false});
  return v._marques;
}

/* Les liens de la pile, d'après la vue seule, et le tunnel pour savoir
   lequel on regarde. */
function liensPile(v) {
  const l = [], champ = new Set(v.champ.map(o => o.id)), devant = rangPile();
  elementsPile(v).forEach((e, k) => {
    const it = e.it, faible = k !== devant;
    if (it.source != null && champ.has(it.source)) l.push({de: {id: it.id}, a: {id: it.source}, genre: 'active', faible, camp: it.ctrl === v.moi ? 'mien' : 'autrui', enCours: e.enCours});
    (it.refs || []).forEach(c => l.push({de: {id: it.id}, a: c, genre: 'cible', faible, camp: campLien(it, c, v), enCours: e.enCours}));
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

/* ---------- Choisir une cible en la voyant ---------- */

/* La question de cibles qui se joue sur la table : au moins une réponse est
   un joueur, ou un permanent du champ. Rien sinon — on ne va pas assombrir
   la table pour une carte à prendre dans un cimetière. */
function cibleSurTable(v) {
  const q = TABLE.question;
  if (!q || q.q !== 'cibles') return null;
  const champ = new Set(v.champ.map(o => o.id));
  return q.options.some(o => o && (o.j != null || champ.has(o.id))) ? q : null;
}

/* Combien de cibles possibles chez ce joueur, lui compris : ce que son
   onglet annonce quand il est sur une autre page de l'Arène. */
function ciblesChez(j, v) {
  const q = cibleSurTable(v);
  return q ? q.options.filter(o => o && (o.j === j || (o.id != null && (v.champ.find(x => x.id === o.id) || {}).ctrl === j))).length : 0;
}

/* Les cibles déjà choisies, reliées à la carte qui les vise : quand il en
   faut plusieurs, on voit ce qu'on désigne avant de valider. */
function liensCiblage() {
  const v = TABLE.vue, q = v && cibleSurTable(v);
  if (!q || !q.contexte) return [];
  const de = {id: q.contexte.resout && v.resolvant ? v.resolvant.id : ID_CONTEXTE};
  return [...selDe(q).choix].map(i => q.options[i]).filter(Boolean).map(o => ({de, a: o.j != null ? {j: o.j} : {id: o.id}, genre: 'cible', camp: 'mien', projet: true}));
}

/* ---------- Dire les traits en mots ---------- */

/* Cette carte est-elle au bout d'un trait ? */
function estReliee(id, v) {
  if (!v) return false;
  const c = combatTable(v);
  return c.attaques.has(id) || c.blocs.some(b => b.de === id || b.a === id) || [...c.attaques.values()].some(x => x.a.id === id) ||
    liensPile(v).some(l => l.de.id === id || l.a.id === id);
}

/* Qui cette carte attaque, bloque ou vise, et qui s'en prend à elle : les
   traits qu'elle porte, une ligne chacun. */
function liensEnMots(o, v) {
  const c = combatTable(v), pile = elementsPile(v).map(e => e.it), l = [];
  const nom = id => { const x = v.champ.find(y => y.id === id) || pile.find(y => y.id === id); return x ? nomAffiche(x.nom) : t('lien.unObjet'); };
  const ref = r => r.j != null ? (v.joueurs[r.j] || {}).nom : nom(r.id);
  const liste = ids => ids.map(nom).join(', ');
  const att = c.attaques.get(o.id), moiPile = pile.find(x => x.id === o.id);
  if (att) l.push(t('lien.attaque', {nom: ref(att.a)}));
  const par = c.blocs.filter(b => b.a === o.id).map(b => b.de), bloque = c.blocs.filter(b => b.de === o.id).map(b => b.a);
  if (par.length) l.push(t('lien.bloqueePar', {noms: liste(par)})); else if (o.bloquee) l.push(t('lien.bloquee'));
  if (bloque.length) l.push(t('lien.bloque', {noms: liste(bloque)}));
  const contre = [...c.attaques.values()].filter(x => x.a.id === o.id).map(x => x.o.id);
  if (contre.length) l.push(t('lien.attaqueePar', {noms: liste(contre)}));
  if (moiPile && (moiPile.refs || []).length) l.push(t('lien.vise', {noms: moiPile.refs.map(ref).join(', ')}));
  pile.filter(x => x.id !== o.id && (x.refs || []).some(r => r.id === o.id)).forEach(x => l.push(t('lien.viseePar', {nom: nomAffiche(x.nom), qui: (v.joueurs[x.ctrl] || {}).nom})));
  return l;
}

const liensLoupeHTML = (o, v) => { const l = liensEnMots(o, v); return l.length ? `<ul class="tl-liens">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; };
