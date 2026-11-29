/* =====================================================================
   js/fenFiltres.js — Fenêtre « Filtres »

   Nom, force, endurance, coût de mana, prix. Le décompte des cartes retenues se
   rafraîchit à chaque frappe ; le filtrage lui-même passe par tranches, avec sa
   barre dans le pied, pour que la fenêtre ne se fige pas.
   ===================================================================== */

/* Une ligne « critère min → max ». */
function ligneFiltre(kMin, kMax, label, aide, pas, min) {
  const champ = (cle, place) => `<input type="number" inputmode="decimal" step="${pas}" ${min !== undefined ? `min="${min}"` : ''}
      id="f_${cle}" data-filtre="${cle}" value="${esc(S.filtres[cle])}" placeholder="${place}" aria-label="${esc(label)} ${place}">`;
  return `<div class="filtre-ligne">
    <span class="filtre-nom" title="${esc(aide)}">${esc(label)}</span>
    <label class="lab" for="f_${kMin}">${t('commun.min')}</label>${champ(kMin, t('commun.min'))}
    <label class="lab" for="f_${kMax}">${t('commun.max')}</label>${champ(kMax, t('commun.max'))}
  </div>`;
}

function corpsFiltres() {
  /* Tout le corps se peint sous le brouillon : couleurs, cases et champs y
     lisent ce qu'on est en train de régler, non ce qui est appliqué. */
  return avecBrouillon(() => `<div class="field">
      <label class="lab">${t('filtre.couleurs')}</label>
      <div class="row" style="align-items:center;gap:6px">
        ${COLS.map(([c, titre]) => `
          <button type="button" class="mana-btn" data-color="${c}" aria-pressed="${S.colors.has(c)}" title="${titre}">
            ${symBg(c)}
          </button>`).join('')}
        <button type="button" class="btn sm" data-act="allColors" style="margin-left:4px">${t('filtre.toutes')}</button>
        <button type="button" class="btn sm" data-act="clearColors">${t('couleurs.aucune')}</button>
      </div>
      <div class="seg" style="margin-top:6px">
        ${MODES_COULEUR.map(([m, l]) => `<button type="button" data-cmode="${m}" aria-pressed="${S.colorMode === m}">${l}</button>`).join('')}
      </div>
      <div class="small muted">${esc(nomCombinaisonCouleurs(S.colors))} · ${t('filtre.memeBarre')}</div>
    </div>
    <div class="field">
      <label class="lab" for="f_nom">${t('filtre.nom')}</label>
      <input type="text" id="f_nom" data-filtre="nom" value="${esc(S.filtres.nom)}" placeholder="${t('filtre.nomEx')}" autocomplete="off">
    </div>
    <div class="field">
      <label class="lab" for="f_type">${t('filtre.type')}</label>
      <input type="text" id="f_type" data-filtre="type" value="${esc(S.filtres.type)}" placeholder="${t('filtre.typeEx')}" autocomplete="off">
    </div>
    <div class="field">
      <label class="lab">${t('filtre.set')}</label>
      ${setsFiltre().length ? `<div class="archetypes">${setsFiltre().map(code =>
        `<button type="button" class="arch-btn" data-act="toggleSet" data-set="${esc(code)}" aria-pressed="true"
          title="${esc(libelleSet(code))}">${esc(code)} ✕</button>`).join('')}</div>` : ''}
      <button type="button" class="arch-menu-b" data-act="setMenu" aria-expanded="${setOuvert}">
        <span>${setsFiltre().length ? t('filtre.setsCoches', {n: setsFiltre().length}) : t('filtre.choisirSet')}</span>
        <span class="chev-b">${setOuvert ? '▴' : '▾'}</span>
      </button>
      ${setOuvert ? `<div class="arch-menu" id="setPanel">
        <input type="text" id="f_setQ" data-setq placeholder="${t('filtre.rechercher')}" value="${esc(setRecherche)}" autocomplete="off">
        <div class="arch-liste">${listeSetsHTML()}</div>
      </div>` : ''}
      <div class="small muted">${t('filtre.setAide')}</div>
      <div class="small muted" id="setEtat">${etatSets()}</div>
    </div>
    <div class="field">
      <label class="lab" for="f_texte">${t('filtre.texte')}</label>
      <input type="text" id="f_texte" data-filtre="texte" value="${esc(S.filtres.texte)}" placeholder="${t('filtre.texteEx')}" autocomplete="off">
    </div>
    <div class="field">
      <label class="lab">${t('filtre.archetype')}</label>
      ${archetypesFiltre().length ? `<div class="archetypes">${archetypesFiltre().map(slug =>
        `<button type="button" class="arch-btn" data-act="toggleArch" data-arch="${esc(slug)}" aria-pressed="true"
          title="${esc(resumeArchetype(slug))}">${esc(libelleArchetype(slug))} ✕</button>`).join('')}</div>` : ''}
      <button type="button" class="arch-menu-b" data-act="archMenu" aria-expanded="${archOuvert}">
        <span>${archetypesFiltre().length ? t('filtre.archCoches', {n: archetypesFiltre().length}) : t('filtre.choisirArch')}</span>
        <span class="chev-b">${archOuvert ? '▴' : '▾'}</span>
      </button>
      ${archOuvert ? `<div class="arch-menu" id="archPanel">
        <input type="text" id="f_archQ" data-archq placeholder="${t('filtre.rechercher')}" value="${esc(archRecherche)}" autocomplete="off">
        <div class="arch-liste">${listeArchetypesHTML()}</div>
      </div>` : ''}
      <div class="small muted">${t('filtre.archAide')}</div>
      <div class="small muted" id="archEtat">${etatArchetypes()}</div>
    </div>
    <div class="field">
      <label class="lab">${t('fdeck.role')}</label>
      <div class="archetypes">
        ${Object.keys(targets()).map(r => `<button type="button" class="arch-btn" data-act="toggleRole" data-role="${esc(r)}"
          aria-pressed="${rolesFiltre().includes(r)}" title="${t('filtre.roleInfo')}">${esc(CATLABEL[r] || r)}</button>`).join('')}
      </div>
      <div class="small muted">${t('filtre.roleAide')}</div>
    </div>
    <div class="filtres-grille">
      ${ligneFiltre('forceMin', 'forceMax', t('filtre.force'), t('filtre.forceAide34'), '1', 0)}
      ${ligneFiltre('enduranceMin', 'enduranceMax', t('filtre.endurance'), t('filtre.enduranceAide34'), '1', 0)}
      ${ligneFiltre('cmcMin', 'cmcMax', t('filtre.cmc'), t('filtre.cmcAide'), '1', 0)}
      ${ligneFiltre('prixMin', 'prixMax', t('filtre.prix'), t('filtre.prixAide'), 'any', 0)}
    </div>
    <div class="field">
      <label class="lab">${t('filtre.rarete')}</label>
      <div class="choix-ligne">
        ${RARETES.map(([k, l]) => `<label class="choix"><input type="checkbox" data-act="toggleRarete" data-rarete="${k}" ${raretesFiltre().includes(k) ? 'checked' : ''}> ${l}</label>`).join('')}
      </div>
      <div class="small muted">${t('filtre.rareteAide')}</div>
      ${archiveSansRarete() ? `<div class="small muted">${t('filtre.archiveAncienne')}</div>` : ''}
    </div>
    <div class="field">
      <label class="lab" for="f_artiste">${t('fdeck.illustrateur')}</label>
      <input type="text" id="f_artiste" data-filtre="artiste" value="${esc(S.filtres.artiste)}" placeholder="${t('filtre.artisteEx')}" autocomplete="off">
    </div>
    <div class="small muted">${t('filtre.aideChamps')}</div>
    <div class="small muted">${t('filtre.aideAjout')}</div>
    <div class="warnbox" id="filtreResume">${resumeFiltres()}</div>`);
}

function resumeFiltres() {
  return avecBrouillon(() => {
    const list = filtered();
    const ex = list.reduce((n, e) => n + e.qty, 0);
    const total = collectionCards();
    const actifs = filtresActifs();
    /* Le décompte suit la frappe — il ne coûte que la collection — mais rien
       n'est encore appliqué au reste de l'atelier. */
    return `${t('filtre.resume', {n: list.length, total: total.length, ex})}
      · ${actifs.length ? esc(t('filtre.nActifs', {n: actifs.length, liste: texteFiltresActifs()})) : t('filtre.aucunActif')}
      ${brouillonModifie() ? '<br>' + t('filtre.enAttente') : ''}`;
  });
}

function majResumeFiltres() {
  const el = document.getElementById('filtreResume');
  if (el) el.innerHTML = resumeFiltres();
}

/* La barre de progression du filtrage, dans le pied de la fenêtre : c'est
   la seule partie toujours visible, quel que soit le défilement du corps. */
function zoneProgression() {
  return `<div id="filtreProgres" class="filtre-progres" hidden>
    <div class="small muted" id="filtreProgresTxt"></div>
    <div class="track"><div class="fill" id="filtreProgresBar" style="width:0%;background:var(--brass)"></div></div>
  </div>`;
}

function majProgression(txt, fait, total) {
  const zone = document.getElementById('filtreProgres');
  if (zone) zone.hidden = false;
  const pct = total > 0 ? Math.round(fait / total * 100) : 0;
  const t = document.getElementById('filtreProgresTxt');
  const b = document.getElementById('filtreProgresBar');
  if (t) t.textContent = total > 0
    ? `${txt} — ${fait.toLocaleString(localeAffichage())} / ${total.toLocaleString(localeAffichage())} (${pct} %)`
    : `${txt}…`;
  if (b) b.style.width = pct + '%';
}

/* Le filtrage lui-même, par tranches, pour que la barre se peigne entre
   deux lots. Les cartes candidates sont d'abord bâties, puis notées : ce
   sont les deux temps longs, et le pourcentage porte sur elles. */
async function filtrerAvecProgression() {
  const pied = document.getElementById('dlgFoot');
  if (pied) pied.querySelectorAll('button').forEach(b => b.disabled = true);
  majProgression(t('filtre.preparation'), 0, 0);
  await pause();
  try {
    if (typeof prechauffeCandidats === 'function')
      await prechauffeCandidats((fait, total) => majProgression(t('filtre.preparation'), fait, total));
    if (typeof prepareSuggestions === 'function')
      await prepareSuggestions((fait, total) => majProgression(t('filtre.notation'), fait, total));
    majProgression(t('filtre.affichage'), 1, 1);
    await pause();
    renderAll();
  } finally {
    if (pied) pied.querySelectorAll('button').forEach(b => b.disabled = false);
  }
}

function majFenetreFiltres() {
  const dlg = document.getElementById('dlg');
  if (!dlg || !dlg.open) return;
  const corps = document.getElementById('dlgBody');
  if (!corps || !corps.querySelector('[data-filtre]')) return;
  const y = corps.scrollTop;
  const panneau = document.getElementById('archPanel');
  const yArch = panneau ? panneau.scrollTop : 0;
  const panneauSet = document.getElementById('setPanel');
  const ySet = panneauSet ? panneauSet.scrollTop : 0;
  corps.innerHTML = corpsFiltres();
  corps.scrollTop = y;
  const nouveau = document.getElementById('archPanel');
  if (nouveau) nouveau.scrollTop = yArch;
  const nouveauSet = document.getElementById('setPanel');
  if (nouveauSet) nouveauSet.scrollTop = ySet;
}

/* « Appliquer » verse le brouillon, puis recalcule. C'est le seul moment où
   l'atelier entier est repris. */
async function appliquerFiltres() {
  verseBrouillon();
  await filtrerAvecProgression();
  closeDialog();
}

function openFiltresModal() {
  /* La liste des sets vient de Scryfall : on la demande à l'ouverture, elle
     ne repart en ligne qu'une fois par semaine. */
  if (typeof chargerListeSets === 'function') chargerListeSets();
  openDialog(t('filtre.titre'), corpsFiltres(),
    `<button type="button" class="btn foot-g" data-act="resetFiltres">${t('commun.reinitialiser')}</button>
     <button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn pri" data-act="appliquerFiltres">${t('commun.appliquer')}</button>
     ${zoneProgression()}`);
  /* Après `openDialog`, qui remet le brouillon à zéro comme tout changement
     de fenêtre. */
  ouvreBrouillon(['filtres', 'colors', 'colorMode'],
    () => { majFenetreFiltres(); majResumeFiltres(); });
}

