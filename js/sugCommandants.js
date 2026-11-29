/* =====================================================================
   js/sugCommandants.js — Les commandants du deck, en tête de l'onglet EDHREC
   ===================================================================== */

/* ---------------------------------------------------------------------
   Les commandants du deck, en tête de l'onglet EDHREC.

   Le deck peut porter plusieurs créatures légendaires : l'une commande, les
   autres pourraient. EDHREC publie une page par commandant, et l'atelier les
   croise toutes — mais toutes ne méritent pas de peser sur le classement. La
   liste les montre donc une par ligne, chacune cochée ou non : décocher retire
   ses statistiques du croisement, cocher les redemande.

   Le commandant principal n'est pas de cette liste : il se désigne dans
   l'onglet Deck, et sa ligne le dit — elle ouvre sa fiche et sa page EDHREC,
   rien de plus.
   --------------------------------------------------------------------- */

/* Le nombre de decks recensés par EDHREC pour un commandant, et le lien vers
   sa page — le décompte est le lien : c'est là qu'on veut aller quand on le
   lit. Sans statistiques, il n'y a rien à compter mais la page existe tout de
   même, et le lien y mène. */
function lienDecksEdhrec(nom, actif) {
  const e = S.edhrec || {};
  const d = (e.data && e.data.commandant === nom) ? e.data
    : (e.secondaires || []).find(x => x.commandant === nom);
  const url = (d && d.url) || ('https://edhrec.com/commanders/' + edhrecSlug(nom));
  const page = t('cmdEdh.ouvrirPage', {nom});
  let txt, aide;
  if (!actif)                                  { txt = t('cmdEdh.ecarte');  aide = t('cmdEdh.ecarteInfo') + ' — ' + page; }
  else if (d && d.status !== 'error' && d.total) { txt = t('cmdEdh.nDecks', {n: d.total}); aide = t('sug.decksRecenses', {n: d.total}) + ' — ' + page; }
  else if (d && d.status === 'error')          { txt = t('cmdEdh.absent');  aide = (d.error || t('cmdEdh.absentEdhrec')) + ' — ' + page; }
  else if (e.status === 'loading')             { txt = t('commun.chargement'); aide = t('cmdEdh.enCours') + ' — ' + page; }
  else                                         { txt = '—';           aide = t('cmdEdh.nonChargees') + ' — ' + page; }
  return `<a class="cmd-d" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(aide)}">${esc(txt)} ↗</a>`;
}

/* Une ligne : la marque à gauche — l'étoile d'un principal, la case d'un
   secondaire —, le nom au milieu, le décompte à droite. Le nom ouvre la fiche
   au clic et montre le visuel au survol (`montrerApercu`, js/apercu.js, qui suit
   les éléments portant `data-act="fiche"`). */
function ligneCommandant(carte, principal) {
  const nom = carte.name;
  const actif = principal || !S.secondairesOff.has(nom);
  const marque = principal
    ? `<span class="cmd-b etoile" title="${t('cmdEdh.principalInfo')}">★</span>`
    : `<input type="checkbox" class="coche" data-act="cmdSecondaire" data-name="${esc(nom)}" ${actif ? 'checked' : ''}
        aria-label="${esc(t('cmdEdh.traiter', {nom}))}"
        title="${actif ? t('cmdEdh.decocher') : t('cmdEdh.cocher')}">`;
  return `<li class="cmd-l ${actif ? 'on' : 'off'}">
    ${marque}
    <button type="button" class="cmd-n" data-act="fiche" data-name="${esc(nom)}"
      title="${esc(t('cmdEdh.ouvrirFiche', {nom}))}">${esc(nom)}</button>
    ${lienDecksEdhrec(nom, actif)}
  </li>`;
}

function blocCommandants(principaux, secPossibles) {
  const retenus = secPossibles.filter(c => !S.secondairesOff.has(c.name)).length;
  return `<div class="cmd-bloc">
    <div class="cmd-titre small"><b>${t('cmdEdh.principal')}</b></div>
    <ul class="cmd-rows">
      ${principaux.length
        ? principaux.map(c => ligneCommandant(c, true)).join('')
        : `<li class="cmd-l off">
            <span class="cmd-b etoile">★</span>
            <span class="cmd-n muted">${t('deck.aucunCmd')}</span>
            <button type="button" class="btn sm" data-onglet="deck">${t('cmdEdh.designer')}</button>
          </li>`}
    </ul>
    <div class="cmd-titre small" style="margin-top:8px"><b>${t('cmdEdh.secondaires')}</b>
      <span class="muted">${secPossibles.length
        ? '· ' + t('cmdEdh.retenus', {n: retenus, total: secPossibles.length})
        : '· ' + t('cmdEdh.aucunAutre')}</span></div>
    ${secPossibles.length ? `<ul class="cmd-rows">
      ${secPossibles.map(c => ligneCommandant(c, false)).join('')}
    </ul>
    <div class="small muted" style="margin-top:4px">${t('cmdEdh.decocherAide')}</div>` : ''}
  </div>`;
}

function panneauEdhrec() {
  const f = fmt();
  if (!f.commander) return '';
  const e = S.edhrec, cmd = S.commander ? find(S.commander) : null;
  const principaux = commandantsPrincipaux();
  const secPossibles = commandantsSecondairesPossibles();
  const secCmds = commandantsSecondaires();
  const sansDonnees = !e.data && (!e.secondaires || !e.secondaires.length);

  /* Ce qu'EDHREC répond, selon l'état. La liste des commandants, elle, paraît
     dans tous les cas : c'est par elle qu'on choisit ce qui sera demandé, et
     la faire disparaître au premier échec interdirait de rien y changer. */
  const corps = (() => {
    if (!cmd && !secPossibles.length)
      return `<div class="small muted">${t('cmdEdh.designezA')} <button type="button" class="btn sm" data-onglet="deck">${t('cmdEdh.ongletDeck')}</button> ${t('cmdEdh.designezB')}</div>`;

    if (e.status === 'loading')
      return `<div class="small muted">${t('cmdEdh.chargement')}${cmd ? ' ' + esc(t('cmdEdh.pour', {nom: cmd.name})) : ''}${secCmds.length ? ' ' + t('cmdEdh.etSec', {n: secCmds.length}) : ''}…</div>`;

    if (e.status === 'error' && sansDonnees)
      return `<div class="small">${esc(t('cmdEdh.indispo', {erreur: e.error||''}))}</div>
        <div class="row" style="gap:6px;margin-top:6px">
          <button class="btn sm" data-act="edhrec" data-force="1">${t('commun.reessayer')}</button>
          ${cmd ? `<a class="btn sm" href="https://edhrec.com/commanders/${esc(e.slug||edhrecSlug(cmd.name))}" target="_blank" rel="noopener">${t('cmdEdh.ouvrirPageBtn')} ↗</a>` : ''}
        </div>`;

    if (e.status !== 'ok' && sansDonnees)
      return `<div class="small muted">${esc(t('cmdEdh.croiser', {nom: cmd ? cmd.name : t('cmdEdh.vosCommandants')}))}${secCmds.length ? ' ' + t('cmdEdh.etSec', {n: secCmds.length}) : ''}.</div>
        <div class="row" style="margin-top:6px"><button class="btn sm" data-act="edhrec">${t('cmdEdh.charger')}</button></div>`;

    const d = e.data;
    let absentes = [];
    if (d && d.map) {
      const connues = [...new Set([...d.map.values()])];
      absentes = connues
        .filter(r => { const c = find(r.name); return !c || ((S.collection.get(c.name) || 0) === 0 && !S.deck.has(c.name)); })
        .sort((a, b) => b.inclusion - a.inclusion).slice(0, 6);
    }

    return `<div class="small muted">${t('cmdEdh.aide')}</div>
      ${absentes.length ? `<div class="small" style="margin-top:8px">${esc(t('cmdEdh.frequentes', {nom: d.commandant}))}
        ${absentes.map(r => `<span class="chip" title="${t('cmdEdh.synergie', {n: (r.synergy>=0?'+':'−') + Math.abs(Math.round(r.synergy*100))})}">${esc(r.name)} — ${Math.round(r.inclusion*100)} %</span>`).join(' ')}</div>` : ''}
      <div class="row" style="gap:6px;margin-top:8px">
        <button class="btn sm" data-act="edhrec" data-force="1">${t('commun.rafraichir')}</button>
        ${d ? `<a class="btn sm" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(t('cmdEdh.page', {nom: d.commandant}))} ↗</a>` : ''}
      </div>`;
  })();

  /* Le titre ne nomme plus le commandant : la liste, juste dessous, les nomme
     tous et dit ce que chacun pèse. */
  return `<div class="group" style="border-color:var(--edh-d)">
    <h4>${t('cmdEdh.titre')}</h4>
    ${blocCommandants(principaux, secPossibles)}
    ${corps}
  </div>`;
}
