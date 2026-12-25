/* =====================================================================
   js/cube/draftSection.js — Le draft à l'écran

   Le booster qu'on a en main, puis ce qu'on a déjà pris. Une carte se choisit
   d'un toucher et se prend d'un second, ou du bouton : une prise ne se défait
   pas, et le doigt qui voulait seulement lire la carte n'en décide pas.

   Le draft fini, la page montre le deck de chacun. Ce sont des decks trouvés
   comme les préconstruits (js/decks/decksTrouves.js) : on les lit, on les
   ajoute, on s'assoit contre eux.
   ===================================================================== */

/* La carte choisie dans le booster, pas encore prise : le fil d'une lecture, rien n'en est gardé. */
let DRAFT_CHOISIE = '';

/* Une carte du booster. Le cadre de texte est dessous : sans réseau, ou le temps que l'image vienne, on lit la carte quand même. */
function carteDraftHTML(nom) {
  const f = ficheDraft(nom), c = f.card, u = c && (c.imgN || c.img), montre = nomAffiche(nom);
  return `<button type="button" class="draft-carte" data-act="draftChoisit" data-nom="${esc(nom)}" data-card-name="${esc(nom)}" aria-pressed="${DRAFT_CHOISIE === nom}" aria-label="${esc(montre)}">
    <span class="draft-cadre"><b>${esc(montre)}</b>${c ? `<span>${f.section === 'terrains' ? '' : manaHTML(c, true)}</span><small>${esc(c.type)}</small><small class="draft-texte">${esc(c.text)}</small>` : ''}
      ${c && c.force != null && c.isCreature ? `<b>${c.force}/${c.endurance}</b>` : ''}</span>
    ${u ? `<img src="${esc(u)}" alt="" loading="eager" decoding="async">` : ''}</button>`;
}

/* Ce qu'on a pris, par section, et la courbe. */
function choixDraftHTML(noms) {
  if (!noms.length) return `<p class="small muted">${t('draft.rienPris')}</p>`;
  const fiches = noms.map(ficheDraft), courbe = [0, 0, 0, 0, 0, 0];
  fiches.forEach(f => { if (f.section !== 'terrains') courbe[f.tranche]++; });
  return `<p class="small muted">${t('draft.creatures', {n: fiches.filter(f => f.creature).length})} · ${t('draft.courbe', {liste: courbe.join(' · ')})}</p>
    <div class="trouve-liste">${CUBE_SECTIONS.map(s => {
    const l = fiches.filter(f => f.section === s).sort((a, b) => a.tranche - b.tranche);
    return l.length ? `<section class="trouve-groupe"><h4>${esc(nomSectionCube(s))} <small class="muted">${l.length}</small></h4><ul>${
      l.map(f => `<li><button type="button" class="cube-nom" data-act="fiche" data-name="${esc(f.nom)}">${esc(nomAffiche(f.nom))}</button><span class="cube-cout">${f.card && s !== 'terrains' ? manaHTML(f.card, true) : ''}</span></li>`).join('')}</ul></section>` : '';
  }).join('')}</div>`;
}

/* La barre qui reste sous le pouce : la carte choisie, sa fiche, et la prendre. */
function barreDraftHTML() {
  const nom = DRAFT_CHOISIE;
  return `<span class="draft-choisie">${nom ? esc(nomAffiche(nom)) : t('draft.choisissez')}</span>
    ${nom && find(nom) ? `<button type="button" class="btn" data-act="fiche" data-name="${esc(nom)}">${t('commun.fiche')}</button>` : ''}
    <button type="button" class="btn pri" data-act="draftPrend"${nom ? '' : ' disabled'}>${t('draft.prendre')}</button>`;
}

function draftEnCoursHTML(d) {
  const b = boosterDraft(), moi = d.sieges[0].choix;
  if (!b.includes(DRAFT_CHOISIE)) DRAFT_CHOISIE = '';
  return `<div class="cube-tete"><h3>${esc(d.nom)}</h3><button type="button" class="btn sm" data-act="draftAbandonne">${t('draft.abandonner')}</button></div>
    <p class="small muted" role="status">${t('draft.etat', {booster: d.manche + 1, prise: priseDraft(), n: b.length, joueurs: d.sieges.length})}</p>
    <div class="draft-booster">${b.map(carteDraftHTML).join('')}</div>
    <div class="draft-barre" id="draftBarre">${barreDraftHTML()}</div>
    <h4>${t('draft.vosChoix', {n: moi.length})}</h4>${choixDraftHTML(moi)}`;
}

/* Un siège, une fois le draft fini : ses couleurs, son deck, et s'asseoir contre lui. */
function siegeDraftHTML(i) {
  const x = deckTrouveDraft(i);
  return `<article class="trouve" aria-label="${esc(nomSiegeDraft(i))}"><div class="trouve-illu" data-illu="${esc(x.illu)}" aria-hidden="true"></div>
    <div class="trouve-corps"><h4>${esc(nomSiegeDraft(i))}</h4>
      <div class="trouve-mana" role="img" aria-label="${esc(x.couleurs.map(c => t('couleurs.' + c)).join(' '))}">${x.couleurs.map(c => symIcon(c)).join('')}</div>
      <div class="small muted">${x.couleurs.length === 2 ? esc(t('cube.arch.' + CUBE_ARCHETYPES[pairePour(x.couleurs[0], x.couleurs[1])].id)) : ''}</div></div>
    <div class="trouve-gestes"><button type="button" class="btn sm" data-act="voirTrouve" data-id="${esc(x.id)}">${t('trouve.voir')}</button>
      ${i === 0 ? `<button type="button" class="btn sm pri" data-act="draftMonDeck">${t(S.decks[S.draft.ajoutes[0]] ? 'trouve.ouvrir' : 'draft.construire')}</button>`
    : `<button type="button" class="btn sm" data-act="draftJoue" data-i="${i}">${t('draft.jouer')}</button>`}</div></article>`;
}

function draftFiniHTML(d) {
  const n = d.sieges.length;
  return `<div class="cube-tete"><h3>${t('draft.finiTitre', {nom: esc(d.nom)})}</h3><button type="button" class="btn sm" data-act="draftTermine">${t('draft.terminer')}</button></div>
    <p class="small muted">${t('draft.finiAide')}</p>
    <div class="trouves-grille">${siegeDraftHTML(0)}</div>
    <div class="cube-tete"><h4>${t('draft.adversaires')}</h4>${n > 2 ? `<button type="button" class="btn sm" data-act="draftJoue" data-i="tous">${t('draft.jouerTous', {n: Math.min(5, n - 1)})}</button>` : ''}</div>
    <div class="trouves-grille">${d.sieges.slice(1).map((_, i) => siegeDraftHTML(i + 1)).join('')}</div>
    <h4>${t('draft.vosChoix', {n: d.sieges[0].choix.length})}</h4>${choixDraftHTML(d.sieges[0].choix)}`;
}

const draftHTML = () => S.draft.fini ? draftFiniHTML(S.draft) : draftEnCoursHTML(S.draft);

/* Choisir une carte ne réécrit pas les quinze images : le cadre change de carte, la barre suit. */
function choisitCarteDraft(nom) {
  DRAFT_CHOISIE = nom;
  document.querySelectorAll('.draft-carte').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.nom === nom)));
  const barre = document.getElementById('draftBarre');
  if (barre) barre.innerHTML = barreDraftHTML();
}

/* S'asseoir contre un siège, ou contre tous : les decks entrent parmi les
   externes, et la table se dresse avec eux. Six joueurs au plus, comme au salon. */
function joueContreDraft(i) {
  const adversaires = i === 'tous' ? S.draft.sieges.slice(1, 6).map((_, k) => k + 1) : [+i];
  const moi = rangeDeckDraft(0), autres = adversaires.map(rangeDeckDraft);
  S.table.deck = 'd:' + moi;
  S.table.cubelet = '';
  S.table.sieges = autres.map(cle => ({mode: 'ia', deck: 'd:' + cle}));
  scheduleSave();
  activerOnglet('jouer');
  toast(t('draft.tablePrete'));
}
