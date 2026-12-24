/* =====================================================================
   js/table/tableLoupe.js — Voir une carte en grand

   Sur un téléphone, une carte de la table est trop petite pour être lue.
   On la garde sous le doigt un instant, et elle s'ouvre en grand : visuel,
   texte, et ce que la partie lui a fait. La loupe dit aussi ce qu'on peut en
   faire maintenant — la jouer, la choisir — et le fait d'un toucher. Le clic
   droit l'ouvre à la souris.

   Le clic qui termine un appui long est avalé : on voulait voir la carte,
   pas la jouer. Les écouteurs sont dans js/socle/app.js, ici les gestes.
   ===================================================================== */

/* L'identifiant de la carte du contexte d'une question : jamais celui d'un objet de la partie. */
const ID_CONTEXTE = -1;

const APPUI = {t: null, x: 0, y: 0, ouvert: 0, isole: null, tenu: false};
const APPUI_MS = 380, ISOLE_MS = 140;

/* Un doigt se pose : s'il reste sur la carte, elle s'ouvre en grand. Une
   carte prise dans le combat ou visée par la pile montre d'abord ses seuls
   traits, tant que le doigt la tient — la loupe les cacherait —, et s'ouvre
   quand il se lève. */
function appuiDebut(ev) {
  appuiAnnule();
  if (!TABLE.ouverte || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
  const el = ev.target.closest && ev.target.closest('#table [data-loupe]');
  if (!el) return;
  const id = +el.dataset.loupe;
  APPUI.x = ev.clientX; APPUI.y = ev.clientY;
  const pose = Date.now();
  APPUI.t = estReliee(id, TABLE.vue) ? setTimeout(() => {
    APPUI.t = setTimeout(() => { APPUI.t = null; APPUI.tenu = true; vibreTable('tic'); }, Math.max(0, APPUI_MS - (Date.now() - pose)));
    isoleLiens(id);
  }, ISOLE_MS) : setTimeout(() => { APPUI.t = null; APPUI.ouvert = Date.now(); ouvreLoupe(id); }, APPUI_MS);
}

/* Ne plus montrer que les traits d'une carte, ou de nouveau tous. */
function isoleLiens(id) {
  if (APPUI.isole === id) return;
  APPUI.isole = id;
  traceFleches();
}

/* Le doigt glisse : c'est un défilement, pas un appui. */
function appuiBouge(ev) {
  if ((APPUI.t || APPUI.tenu) && Math.hypot(ev.clientX - APPUI.x, ev.clientY - APPUI.y) > 10) appuiAnnule();
}

function appuiAnnule() { clearTimeout(APPUI.t); APPUI.t = null; APPUI.tenu = false; isoleLiens(null); }

/* Le doigt se lève après un appui long : le clic qui suit est avalé. */
function appuiFin() {
  const id = APPUI.tenu ? APPUI.isole : null;
  appuiAnnule();
  if (id != null) { APPUI.ouvert = Date.now(); ouvreLoupe(id); }
  if (APPUI.ouvert) APPUI.ouvert = Date.now();
}

function clicAvale() {
  const avale = APPUI.ouvert && Date.now() - APPUI.ouvert < 500;
  APPUI.ouvert = 0;
  return !!avale;
}

/* Le menu contextuel sur une carte : la loupe à sa place. Vrai s'il est
   retenu. Un clic droit n'est suivi d'aucun clic ; un appui long qui
   devance la minuterie, si : celui-là seul est à avaler. */
function loupeContextuelle(ev) {
  const el = TABLE.ouverte && ev.target.closest && ev.target.closest('#table [data-loupe]');
  if (!el) return false;
  if (APPUI.isole != null) return true;
  if (TABLE.loupe == null) {
    if (APPUI.t) APPUI.ouvert = Date.now();
    appuiAnnule();
    ouvreLoupe(+el.dataset.loupe);
  }
  return true;
}

function ouvreLoupe(id) {
  if (!objetVisible(id)) return;
  TABLE.loupe = id;
  TABLE.loupeDos = null;
  renduTable();
}

/* Un objet visible, où qu'il soit : champ, main, pile, zones publiques,
   options de la question. */
function objetVisible(id) {
  const v = TABLE.vue;
  if (!v) return null;
  const tout = [...v.champ, ...v.main, ...v.pile, ...v.joueurs.flatMap(J => [...J.cim, ...J.exil, ...J.cmd])];
  const o = tout.find(x => x.id === id);
  if (o) return o;
  const q = TABLE.question;
  const opt = q && Array.isArray(q.options) && q.options.find(x => x && x.id === id);
  if (opt) return {id, nom: opt.label};
  /* La carte dont parle la question — elle a pu quitter la table, la loupe la montre quand même. */
  return id === ID_CONTEXTE && q && q.contexte ? {id, nom: q.contexte.nom} : null;
}

/* Ce que la partie a fait à un permanent, en mots. */
function etatEnMots(o, v) {
  const m = [];
  if (o.ctrl != null && v.joueurs[o.ctrl]) m.push(t('loupe.a', {nom: v.joueurs[o.ctrl].nom}));
  if (o.bless) m.push(t('loupe.blessures', {n: o.bless}));
  Object.keys(o.marq || {}).forEach(k => { if (o.marq[k]) m.push(`${NOMS_MARQUEURS[k] || k} ×${o.marq[k]}`); });
  if (o.engage) m.push(t('loupe.engagee'));
  if (o.malade) m.push(t('loupe.mal'));
  if (o.cmd) m.push(t('loupe.commandant'));
  if (o.jeton) m.push(t('loupe.jeton'));
  return m.join(' · ');
}

/* Les symboles d'un texte d'oracle, en pastilles. */
const texteOracleHTML = txt => esc(txt).replace(/ \/\/ /g, '<br>').replace(/\{([^}]+)\}/g, (_, s) => symIcon(s, 'sm'));

/* Ce qu'on peut faire de la carte maintenant, en boutons. */
function actionsLoupe(id) {
  const q = TABLE.question;
  if (!q) return '';
  if (q.q === 'priorite') return q.options.map((a, i) => [a, i]).filter(([a]) => a.id === id && a.k !== 'passer')
    .map(([a, i]) => `<button type="button" class="btn pri" data-act="tAction" data-i="${i}">${esc(a.label)}</button>`).join('');
  if (q.q === 'bloqueurs') return blocagesLoupe(q, id);
  const e = etatChoix(id);
  if (e === 'choix') return `<button type="button" class="btn pri" data-act="tCarte" data-id="${id}">${t('loupe.choisir')}</button>`;
  if (e === 'choisi') return `<button type="button" class="btn" data-act="tCarte" data-id="${id}">${t('loupe.retirerChoix')}</button>`;
  return '';
}

/* Une créature qui peut bloquer : un bouton par attaquant qu'elle peut
   bloquer, et de quoi défaire le blocage posé. */
function blocagesLoupe(q, id) {
  const bi = q.options.findIndex(o => o.id === id);
  if (bi < 0) return '';
  const ai = selDe(q).paires.get(bi);
  return q.options[bi].legaux.filter(a => a !== ai).map(a => `<button type="button" class="btn pri" data-act="tBloque" data-i="${bi}" data-a="${a}">${esc(t('loupe.bloquer', {nom: q.attaquants[a].label}))}</button>`).join('')
    + (ai != null ? `<button type="button" class="btn" data-act="tRetirePaire" data-i="${bi}">${t('front.annulerBlocage')}</button>` : '');
}

function loupeHTML(v) {
  if (TABLE.loupe == null || !v) return '';
  const o = objetVisible(TABLE.loupe);
  if (!o) return '';
  const q = TABLE.question;
  /* Une carte à deux faces : la loupe montre celle qu'on choisit, l'autre se découvre d'un bouton. De l'autre face, on ne lit que
     ce qui est imprimé : la partie n'a rien fait à celle qu'on ne voit pas. */
  const retournee = !!o.dos && TABLE.loupeDos === o.id, nomVu = retournee ? o.dos : o.nom;
  const f = v.cartes[nomVu] || (q && q.cartes && q.cartes[nomVu]) || (q && q.contexte && q.contexte.nom === nomVu && q.contexte.fiche) || {};
  const pt = !retournee && o.f != null && o.types && o.types.includes('creature') ? `${o.f}/${o.e - (o.bless || 0)}` : estNombre(f.f) ? `${f.f}/${f.e}` : '';
  const img = imageCarte(nomVu, 'normal');
  const boutonFace = o.dos ? `<button type="button" class="btn sm" data-act="tFaceLoupe">${esc(t('loupe.autreFace', {nom: nomAffiche(retournee ? o.nom : o.dos)}))}</button>` : '';
  const etat = etatEnMots(o, v), actions = actionsLoupe(o.id);
  return `<div class="tl-voile" data-act="tFermeLoupe"></div>
    <div class="tl" role="dialog" aria-label="${esc(nomAffiche(nomVu))}">
      <div class="tl-colcarte"><div class="tl-carte tc" data-teinte="${teinteCarte(f)}"><span class="tc-corps">
        <span class="tc-cadre"><span class="tc-nom">${esc(nomAffiche(nomVu))}</span><span class="tc-type">${esc(typeAffiche(nomVu, f.type || ''))}</span></span>
        ${img ? `<span class="tc-img" style="background-image:url('${esc(img)}')"></span>${surcoucheFr(nomVu, null, 'table')}` : ''}</span></div>${img ? boutonSurcouche(nomVu, null, 'table') : ''}${boutonFace}</div>
      <div class="tl-info">
        <div class="tl-titre"><b${titreNomAnglais(nomVu)}>${esc(nomAffiche(nomVu))}</b> ${String(f.cout || '').replace(/\{([^}]+)\}/g, (_, s) => symIcon(s, 'sm'))}</div>
        <div class="small muted">${esc(typeAffiche(nomVu, f.type || ''))}${pt ? ' · <b class="tl-pt">' + pt + '</b>' : ''}${!retournee && o.marq && o.marq.loyaute != null ? ' · ' + NOMS_MARQUEURS.loyaute + ' ' + o.marq.loyaute : ''}</div>
        ${etat && !retournee ? `<div class="small tl-etat">${esc(etat)}</div>` : ''}
        ${retournee ? '' : liensLoupeHTML(o, v) + motsLoupeHTML(o)}
        <div class="small tl-oracle">${texteOracleHTML(texteAffiche(nomVu, f.texte || ''))}</div>
        ${f.couv && f.couv !== 'complete' ? `<div class="small muted">${esc(t('loupe.couv', {etat: t('couv.' + f.couv)}))}</div>` : ''}
        ${f.src === 'oracle' || f.src === 'manuel' ? `<div class="small muted">${esc(t('loupe.src.' + f.src))}</div>` : ''}
        ${actions ? `<div class="tl-actions">${actions}</div>` : ''}
      </div>
      <button type="button" class="btn sm tl-ferme" data-act="tFermeLoupe" aria-label="${t('commun.fermer')}">✕</button>
    </div>`;
}
