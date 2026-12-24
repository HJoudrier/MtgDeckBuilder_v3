/* =====================================================================
   js/table/tableQuestions.js — Répondre à une question du moteur, à la main

   La priorité et le combat se règlent sur la ligne de front, au bouton de
   tour (js/table/tableFront.js). Le bandeau des questions — au milieu de la table,
   entre les adversaires et son propre champ — garde ce qui ne tient pas dans
   un bouton — une cible à prendre dans une liste, X, les modes, oui ou non,
   le mulligan, le mana qu'on engage à la main — et propose ses réponses en
   boutons. Les cartes concernées sont aussi surlignées sur la table, et un
   toucher sur l'une d'elles vaut le bouton. Une question à un seul choix
   part dès qu'on choisit ; les autres attendent « Valider ».
   ===================================================================== */

/* La sélection en cours, propre à la question affichée. */
function selDe(q) {
  if (!TABLE.sel || TABLE.sel.n !== q.n) TABLE.sel = {n: q.n, choix: new Set(), paires: new Map(), def: 0};
  return TABLE.sel;
}

/* L'état d'une carte vis-à-vis de la question : choisissable, choisie, ou
   rien. */
function etatChoix(id) {
  const q = TABLE.question;
  if (!q) return '';
  const s = selDe(q);
  if (q.q === 'priorite') return q.options.some(a => a.id === id && a.k !== 'passer') ? 'choix' : '';
  if (q.q === 'attaquants' || q.q === 'bloqueurs') return etatCombatTable(q, s, id);
  const i = q.options.findIndex(o => o && o.id === id);
  return i < 0 ? '' : s.choix.has(i) ? 'choisi' : 'choix';
}

function etatJoueur(j) {
  const q = TABLE.question;
  if (!q || q.q !== 'cibles') return '';
  const i = q.options.findIndex(o => o && o.j === j);
  return i < 0 ? '' : selDe(q).choix.has(i) ? 'choisi' : 'choix';
}

/* Envoyer une réponse : au moteur sur l'hôte, à l'hôte depuis un invité. */
function repondsTable(r) {
  const q = TABLE.question;
  if (!q) return;
  if (TABLE.role === 'hote') recoitReponse(TABLE.moi, q.n, r);
  else if (typeof envoieReponse === 'function') { envoieReponse(q.n, r); TABLE.question = null; TABLE.erreur = ''; renduTable(); }
}

function basculeChoix(q, s, i) {
  if (s.choix.has(i)) s.choix.delete(i);
  else {
    if (s.choix.size >= q.max && q.max !== 1) return renduTable();
    if (q.max === 1) s.choix.clear();
    s.choix.add(i);
  }
  if (q.min === 1 && q.max === 1 && s.choix.size === 1) return repondsTable([...s.choix]);
  renduTable();
}

/* Un toucher sur une carte de la table : la lever s'il n'y a qu'une façon
   de la jouer (js/table/tableLever.js), la choisir si la question l'attend ;
   sinon la voir en grand, avec ce qu'on peut en faire. */
function clicCarte(id) {
  const q = TABLE.question;
  if (!q) return ouvreLoupe(id);
  const s = selDe(q);
  if (q.q === 'priorite') return toucheCarteJouable(q, id) || ouvreLoupe(id);
  if (q.q === 'attaquants' || q.q === 'bloqueurs') return clicCombat(q, s, id) ? renduTable() : ouvreLoupe(id);
  const i = q.options.findIndex(o => o && o.id === id);
  if (i < 0) return ouvreLoupe(id);
  basculeChoix(q, s, i);
}

function clicJoueur(j) {
  const q = TABLE.question;
  const i = q && q.q === 'cibles' ? q.options.findIndex(o => o && o.j === j) : -1;
  if (i >= 0) basculeChoix(q, selDe(q), i); else ouvrePanneau(j);
}

/* « Valider » : la sélection en cours, sous la forme que le moteur attend. */
function valideTable() {
  const q = TABLE.question;
  if (!q) return;
  const s = selDe(q);
  if (q.q === 'attaquants' || q.q === 'bloqueurs') return repondsTable([...s.paires]);
  repondsTable([...s.choix]);
}

const bornes = q => q.min === q.max ? `${q.min}` : q.max >= 99 ? t('tq.auMoins', {n: q.min}) : t('tq.deA', {a: q.min, b: q.max});

/* Les choix d'une question à cases : une carte se montre par son visuel,
   un joueur ou un mot par un bouton. */
function chipsChoix(q, s, v) {
  /* Des cartes révélées : toutes, dans l'ordre où elles sont venues ; celles qu'on ne peut pas prendre, grisées. */
  if (q.revelees) {
    const fiches = q.cartes;
    return `<div class="small muted tq-rev-titre">${t('tq.reveleesGrisees')}</div>` + rangee('choix', q.revelees.map(r => {
      const i = q.options.findIndex(o => o && o.id === r.id);
      if (i >= 0) return tuile({id: r.id, nom: r.label}, v, {act: 'tChoix', i, etat: s.choix.has(i) ? 'choisi' : 'choix', fiches});
      return tuile({id: r.id, nom: r.label}, v, {act: 'tGrise', etat: 'grise', fiches});
    }).join(''), 'tq-choix');
  }
  return rangee('choix', q.options.map((o, i) => {
    const etat = s.choix.has(i) ? 'choisi' : 'choix';
    if (o && o.id != null) return tuile({id: o.id, nom: o.label}, v, {act: 'tChoix', i, etat, fiches: q.cartes, legende: o.capacite ? t('tq.saCapacite') : ''});
    return `<button type="button" class="tq-mot ${etat}" data-act="tChoix" data-i="${i}">${esc(o && o.label != null ? o.label : String(o))}</button>`;
  }).join(''), 'tq-choix');
}

const TITRES_Q = tableTraduite(['cibles', 'cartes', 'defausse', 'dessous', 'sacrifice', 'scrute', 'modes'], 'tq.titre.');

/* À quoi se rapporte une question de choix : la carte, en image, et ce qu'elle fait. Sans cela la
   carte a déjà quitté la pile quand on répond, et le joueur répond à une question qu'il ne connaît
   pas. Un toucher sur l'image l'ouvre en grand ; elle reste lisible même si la carte a quitté la table.
   L'objet qu'on résout est déjà devant, dans le tunnel de la pile, avec son texte (js/table/tablePile.js) :
   le redire ici prenait au bandeau la place de ses choix. Une ligne le nomme, et l'ouvre en grand. */
function contexteQuestionHTML(q, v) {
  const c = q.contexte;
  if (!c) return '';
  const qui = c.ctrl === v.moi ? t('tq.laVotre') : esc(v.joueurs[c.ctrl].nom);
  if (c.resout && v.resolvant) return `<button type="button" class="tq-ctx-ligne" data-act="tCarte" data-id="${ID_CONTEXTE}" data-loupe="${ID_CONTEXTE}">
    <span class="muted">${t('tq.seResout')}</span> <b>${esc(c.nom)}</b> <span class="muted">· ${qui}</span><span class="tq-ctx-voir">${t('tq.lire')}</span></button>`;
  const quand = c.resout ? t('tq.seResout') : c.genreLibelle === t('pile.genre.carte') ? t('tq.aProposDe') : c.genreLibelle === t('pile.genre.sort') ? t('tq.vousLancez') : t('tq.vousActivez');
  return `<div class="tq-ctx">${tuile({id: ID_CONTEXTE, nom: c.nom}, v, {fiches: {[c.nom]: c.fiche}, etat: '', style: '--tw:54px'})}
    <div class="tq-ctx-corps small"><span class="muted">${quand}</span> <b>${esc(c.nom)}</b>
      <span class="pill">${esc(c.genreLibelle)}</span> <span class="muted">${qui}</span>
      ${c.texte ? `<div class="tq-ctx-texte">${texteOracleHTML(t(c.texte))}</div>` : ''}</div></div>`;
}

/* Une question « oui / non » trop vague (« Le faire ? ») se précise par la carte dont il s'agit.
   Le texte arrive déjà traduit (js/socle/langue.js, lisMessages) : on le compare à ses traductions. */
function titreOui(q) {
  const txt = q.texte || t('q.leFaire');
  const vague = [t('q.leFaire'), t('q.defausser')].includes(txt);
  return vague && q.sourceNom ? `${esc(q.sourceNom)} — ${esc(txt)}` : esc(txt);
}

/* Le bandeau de la question. */
function questionHTML(q, v) {
  const ctx = q ? contexteQuestionHTML(q, v) : '';
  return ctx + questionCorpsHTML(q, v);
}

/* L'attente, la résolution, la priorité et le combat n'ont plus de bandeau :
   le bouton de tour les porte. Le mana qu'on engage à la main non plus :
   on touche le terrain, et la loupe dit ce qu'il produit quand il a le
   choix ; le réglage du paiement est au menu de la table. */
function questionCorpsHTML(q, v) {
  if (!q) return '';
  const s = selDe(q), err = TABLE.erreur ? `<div class="small tq-erreur">${esc(t(TABLE.erreur))}</div>` : '';
  const valider = (lib = t('tq.valider')) => `<button type="button" class="btn pri" data-act="tValider">${lib}</button>`;
  switch (q.q) {
    case 'priorite': case 'attaquants': case 'bloqueurs': return '';
    case 'mulligan': return `${err}<div class="tq-titre"><b>${t('tq.mainDepart')}</b>${q.mulligans ? ' — ' + t('tq.apresMulligans', {n: q.mulligans}) : ''}</div>
      <div class="row"><button type="button" class="btn pri" data-act="tUn" data-i="0">${t('tq.garder')}</button>
        <button type="button" class="btn" data-act="tUn" data-i="1">${t('tq.mulligan')}</button></div>`;
    case 'oui': return `${err}<div class="tq-titre">${titreOui(q)}</div>
      ${q.revelees ? `<div class="small muted tq-rev-titre">${t('tq.revelees')}</div>` + rangee('choix', q.revelees.map(r => tuile({id: r.id, nom: r.label}, v, {act: 'tGrise', etat: '', fiches: q.cartes})).join(''), 'tq-choix') : ''}
      <div class="row"><button type="button" class="btn" data-act="tUn" data-i="0">${t('tq.non')}</button>
        <button type="button" class="btn pri" data-act="tUn" data-i="1">${t('tq.oui')}</button></div>`;
    case 'x': return `${err}<div class="tq-titre"><b>${t('tq.valeurX')}</b></div><div class="tq-actions">${q.options.slice(0, 31).map((x, i) =>
      `<button type="button" class="btn sm" data-act="tUn" data-i="${i}">${esc(x)}</button>`).join('')}</div>`;
    case 'repartit': return `${err}<div class="tq-titre"><b>${esc(q.texte)}</b></div><div class="tq-actions">${q.options.slice(0, 99).map((x, i) =>
      `<button type="button" class="btn sm${i === q.defaut ? ' pri' : ''}" data-act="tUn" data-i="${i}">${esc(x)}</button>`).join('')}</div>`;
  }
  /* Un choix unique parmi des mots (quel mana ajouter ?) se titre de sa question. */
  const parTexte = q.q === 'modes' && q.max === 1 && !!q.texte;
  return `${err}<div class="tq-titre"><b>${esc(parTexte ? q.texte : TITRES_Q[q.q] || q.texte || t('tq.titre.cartes'))}</b>${parTexte ? '' : ' — ' + bornes(q)}${!parTexte && q.texte && TITRES_Q[q.q] ? ' · ' + esc(q.texte) : ''}</div>
    ${chipsChoix(q, s, v)}
    <div class="row">${q.min === 1 && q.max === 1 ? '' : valider(s.choix.size ? t('tq.valider') : q.min === 0 ? t('tq.aucun') : t('tq.valider'))}</div>`;
}
