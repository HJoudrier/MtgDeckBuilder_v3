/* =====================================================================
   js/table/tableFront.js — La ligne de front et le bouton de tour

   Entre les adversaires et son propre champ court une ligne : l'étape à
   gauche, ce qui vient de se passer dessous (la dernière ligne du journal),
   la pile au centre (en tunnel, js/table/tablePile.js), et à droite,
   sous le pouce, un bouton rond
   dont le libellé dit ce qui va se passer — « Combat », « Attaquer (2) »,
   « Laisser résoudre », « Fin du tour ». Une phrase dessous le précise.
   On décide là où la partie se joue, plus au pied de l'écran.

   Le bandeau des questions (js/table/tableQuestions.js), juste au-dessus de la ligne, ne garde que les questions qui
   ne tiennent pas dans un bouton : une cible à prendre dans une liste, X,
   les modes, oui ou non, le mulligan. Une poignée en haut de la ligne la
   descend sur son propre champ (js/table/tableDecale.js).
   ===================================================================== */

/* Le libellé de « passer », pile vide, pendant son propre tour : l'étape
   vers laquelle on part. Chez un adversaire, on le laisse continuer. */
const PASSER_VERS = tableTraduite(['entretien', 'pioche', 'principale1', 'debutCombat', 'attaquants', 'bloqueurs', 'initiative', 'degats', 'finCombat', 'principale2', 'fin'], 'front.vers.');
const PHRASE_PASSER = tableTraduite(['principale1', 'principale2', 'fin', 'bloqueurs', 'initiative'], 'front.phrase.');

/* Le verbe d'une action de priorité, assez court pour un bouton rond. */
function verbeAction(a) {
  const k = {manaFiltre: 'mana'}[a.k] || a.k;
  return ['terrain', 'lancer', 'mana', 'equiper', 'presager', 'comploter', 'suspendre', 'retourner'].includes(k) ? t('front.verbe.' + k) : t('front.verbe.activer');
}

const cibleTexte = it => it.cibles && it.cibles.length ? ' → ' + it.cibles.join(', ') : '';

/* Ce que ferait le bouton de tour maintenant : son libellé, la phrase qui
   le précise, et s'il agit. Rien quand la question se règle dans le
   bandeau des questions. */
function actionTour(v) {
  const q = TABLE.question;
  if (!v || v.fin) return null;
  if (!q) {
    if (v.resout) {
      const it = v.pile.length ? v.pile[v.pile.length - 1] : null;
      const sous = it ? t('front.seResout', {nom: it.nom, cibles: cibleTexte(it)}) : t('front.resolutionPoints');
      return TABLE.role === 'hote' && TABLE.suite ? {lib: t('front.continuer'), sous, act: true, pause: TABLE.pause} : {lib: t('front.resolution'), sous, attente: true};
    }
    const qui = v.attend != null && v.attend !== v.moi ? v.joueurs[v.attend].nom : '';
    return {lib: t('front.attente'), sous: qui ? t('front.reflechit', {qui}) : '', attente: true};
  }
  const s = selDe(q);
  if (q.q === 'priorite') {
    const l = leveValide(q);
    if (l) return {lib: verbeAction(q.options[l.i]), sous: q.options[l.i].label, act: true, fort: true};
    if (v.pile.length) {
      const it = v.pile[v.pile.length - 1];
      return it.ctrl === v.moi ? {lib: t('front.resoudre'), sous: t('front.autresRepondre', {nom: it.nom}), act: true}
        : {lib: t('front.laisserResoudre'), sous: t('front.seResout', {nom: it.nom, cibles: cibleTexte(it)}), act: true};
    }
    if (v.actif !== v.moi) return {lib: t('act.passer'), sous: t('front.continueTour', {nom: v.joueurs[v.actif].nom}), act: true};
    return {lib: PASSER_VERS[v.etape] || t('act.passer'), sous: PHRASE_PASSER[v.etape] || t('front.etapeSuivante'), act: true};
  }
  if (q.q === 'attaquants') {
    const n = s.paires.size;
    return {lib: n ? t('front.attaquer', {n}) : t('front.pasAttaque'), act: true, fort: n > 0,
      sous: n ? [...s.paires].map(([i, d]) => `${q.options[i].label} → ${q.defenseurs[d].label}`).join(' · ') : t('front.touchezAttaquants')};
  }
  if (q.q === 'bloqueurs') {
    const n = s.paires.size;
    const menaces = menacesSeules(q, s);
    return {lib: n ? t('front.bloquer', {n}) : t('front.pasBlocage'), act: true, fort: n > 0, alerte: menaces.length > 0,
      sous: menaces.length ? t('front.menace', {noms: menaces.join(', ')}) : t('front.glissez')};
  }
  return null;
}

/* Le bouton de tour touché. */
function faitTour() {
  const q = TABLE.question, a = actionTour(TABLE.vue);
  if (!a || !a.act) return;
  sonTable('tic');
  if (!q) { if (TABLE.suite) TABLE.suite(); return; }
  if (q.q !== 'priorite') return valideTable();
  const l = leveValide(q);
  TABLE.leve = null;
  repondsTable(l ? l.i : q.options.length - 1);
}

/* Ce qu'aucune carte visible ne porte — un flashback depuis le cimetière,
   une carte en exil — se touche en puce, au-dessus du bouton. */
function actionsHorsTable(q, v) {
  const vus = new Set([...v.main, ...v.champ, ...v.joueurs.flatMap(J => J.cmd)].map(o => o.id));
  const deja = new Set();
  return q.options.map((a, i) => [a, i]).filter(([a]) => !/^(passer|mana|reglage)$/.test(a.k) &&
    !(vus.has(a.id) && (!a.depuis || a.depuis === 'commandement')) && !deja.has(a.label) && deja.add(a.label));
}

function pucesHTML(v) {
  const q = TABLE.question, puce = (act, lib, extra = '') => `<button type="button" class="tfr-puce" data-act="${act}"${extra}>${lib}</button>`;
  if (!q) return '';
  const s = selDe(q);
  if (q.q === 'attaquants') return puce('tAttTous', t('front.toutes')) + puce('tAttAucun', t('front.aucune')) + (q.defenseurs.length > 1
    ? q.defenseurs.map((d, i) => puce('tDef', esc(t('front.vers', {nom: d.label})), ` data-i="${i}" aria-pressed="${s.def === i}"`)).join('') : '');
  if (q.q === 'bloqueurs') return [...s.paires].map(([b, a]) => puce('tRetirePaire', `${esc(q.options[b].label)} ⛨ ${esc(q.attaquants[a].label)} ✕`,
    ` data-i="${b}" title="${t('front.annulerBlocage')}"`)).join('');
  if (q.q !== 'priorite') return '';
  if (leveValide(q)) return puce('tReposer', t('front.reposer'));
  return actionsHorsTable(q, v).slice(0, 3).map(([a, i]) => puce('tAction', esc(a.label), ` data-i="${i}"`)).join('') +
    puce('tPasserTour', t('front.jusquaMonTour'), ` title="${t('front.jusquaMonTourAide')}"`);
}

/* Le bouton rond. Pendant la pause d'une résolution, un anneau se remplit
   le temps qu'elle dure : le toucher la coupe. */
function boutonTourHTML(a) {
  const cls = ['tfr-bouton', a.fort ? 'fort' : '', a.attente ? 'attente' : '', a.pause ? 'pause' : ''].filter(Boolean).join(' ');
  const anneau = a.pause ? `<svg class="tfr-anneau" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"
      style="animation-duration:${a.pause.duree}ms;animation-delay:${-(Date.now() - a.pause.debut)}ms"/></svg>`
    : a.attente ? '<span class="tfr-tourne" aria-hidden="true"></span>' : '';
  return `<button type="button" class="${cls}" data-act="tTour"${a.act ? '' : ' aria-disabled="true"'}>${anneau}<span>${esc(a.lib)}</span></button>`;
}

/* La ligne de front. Au centre, la place du tunnel de la pile : il n'est
   pas écrit ici, mais remis après chaque peinture (js/table/tablePile.js), pour
   que ses cartes glissent d'un cran à l'autre au lieu d'être recréées. */
function frontHTML(v) {
  const a = actionTour(v), err = TABLE.erreur && TABLE.question && /^(priorite|attaquants|bloqueurs)$/.test(TABLE.question.q) ? t(TABLE.erreur) : '';
  const q = TABLE.question, autre = q && !a ? (q.q === 'cibles' ? t('front.touchezCible') : t('front.repondez')) : '';
  const phrase = err || (a && a.sous) || autre, alerte = err || (a && a.alerte), pile = v.pile.length || v.resolvant;
  /* Une question de choix occupe le bandeau : le tunnel se replie pour lui laisser la place. */
  const replie = pile && q && !/^(priorite|attaquants|bloqueurs)$/.test(q.q);
  return `<div class="tfr${a && a.fort ? ' fort' : ''}${TABLE.question ? ' a-vous' : ''}${pile ? ' avec-pile' : ''}${replie ? ' pile-repliee' : ''}">
      <button type="button" class="tfr-poignee" data-act="tDecale" aria-label="${t('front.descendre')}"></button>
      <button type="button" class="tfr-gauche" data-act="tEtapes" title="${t('panneau.etapes')}">${phasesPointsHTML(v)}</button>
      ${filHTML()}
      <div class="tfr-centre">${pile ? '<div class="tpi-place"></div>' : ''}</div>
      <div class="tfr-cmd"><div class="tfr-puces">${pucesHTML(v)}</div>${a ? boutonTourHTML(a) : ''}</div>
      <div class="tfr-phrase${alerte ? ' erreur' : ''}">${esc(phrase)}</div>
    </div>`;
}
