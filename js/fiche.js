/* =====================================================================
   js/fiche.js — La fiche détaillée d'une carte

   Tout ce qu'on sait d'une carte en une fenêtre : son visuel et ses éditions,
   ses rôles, ce qu'elle produit et ce qui la déclenche, ses branchements avec
   le deck et avec la collection, son prix.
   ===================================================================== */

/* D'où viennent les capacités extraites, et ce que l'autre lecture aurait
   dit autrement : c'est sur ses propres cartes qu'on juge celle de Forge.
   Tant que le graphe lit le texte de toutes les cartes, rien n'est à dire. */
function ligneLecture(card) {
  const an = card.an || {};
  if (an.source !== 'forge') {
    return typeof lectureForgeActive === 'function' && lectureForgeActive()
      ? `<div class="small muted" style="margin-top:6px">${t('fiche.luTexte')}</div>` : '';
  }
  const e = ecartLectures(card);
  const noms = l => l.map(n => esc(NODE[n] ? NODE[n].label : n)).join(', ');
  const plus = e.forgeSeul.length ? ' ' + t('fiche.texteNeVoyait', {liste: noms(e.forgeSeul)}) : '';
  const moins = e.texteSeul.length ? ' ' + t('fiche.texteVoyait', {liste: noms(e.texteSeul)}) : '';
  const repli = e.replis ? ' ' + t('fiche.replis', {n: e.replis}) : '';
  return `<div class="small muted" style="margin-top:6px">${t('fiche.luForge')}${plus}${moins}${repli}</div>`;
}

function ficheHTML(card) {
  const deck = cartesDuDeck();
  const dansDeck = S.deck.get(card.name) || 0;
  const tgt = targets(), cnt = deckCounts();
  /* Les partenaires sont classés avant d'être tranchés : la liste ne montre que
     les interactions précises, et dit à part ce qu'un déclencheur large ramasse
     — sans quoi une liste coupée à huit paraissait contredire la pastille. */
  const poolC = filtered().map(e => e.card).filter(c => !S.deck.has(c.name)).slice(0, 700);
  const triD = classeLiens(partnersFor(card, deck), deck.length);
  const triC = classeLiens(partnersFor(card, poolC), poolC.length);
  const dispo = availableFor(card);
  const offre = dispo > 0 ? null : bestOffer(card);

  /* Un rôle par ligne : l'étiquette, puis ce que ce rôle vaut dans le
     deck — l'écart à l'objectif du format, ou le nombre de cartes qui le
     tiennent déjà pour les rôles que le format ne chiffre pas. */
  const roles = [...card.cats].map(c => {
    const l = CATLABEL[c] || c;
    if (c in tgt) {
      const manque = tgt[c] - (cnt[c] || 0);
      return `<div class="role-l"><span class="chip on">${esc(l)}</span>
        <span class="small muted">${t('fiche.dansDeck', {n: cnt[c]||0, tgt: tgt[c]})} — ${manque > 0
          ? t('fiche.manque', {n: manque}) : t('fiche.atteint')}</span></div>`;
    }
    const n = deckEntries().reduce((a, e) => a + (e.card.cats.has(c) ? e.qty : 0), 0);
    return `<div class="role-l"><span class="chip">${esc(l)}</span>
      <span class="small muted">${t('fiche.tiennent', {n})}</span></div>`;
  });

  const erAll = edhrecAllFor(card);
  // Tri pour placer le commandant sélectionné en tête de liste, suivi des commandants secondaires
  erAll.sort((a, b) => {
    const aSel = a.isSelected || a.role === 'principal' || (S.commander && norm(a.commandant) === norm(S.commander)) ? 1 : 0;
    const bSel = b.isSelected || b.role === 'principal' || (S.commander && norm(b.commandant) === norm(S.commander)) ? 1 : 0;
    if (aSel !== bSel) return bSel - aSel;
    return (b.synergy * 10 + b.inclusion * 8) - (a.synergy * 10 + a.inclusion * 8);
  });

  const edhrecTags = erAll.map(erItem => {
    const isSelected = erItem.isSelected || erItem.role === 'principal' || (S.commander && norm(erItem.commandant) === norm(S.commander));
    const pct = Math.round(erItem.inclusion * 100);
    const synVal = Math.abs(Math.round(erItem.synergy * 100));
    const synSign = erItem.synergy >= 0 ? '+' : '−';
    const tagContent = t('fiche.tagEdhrec', {pct, syn: synSign + synVal});

    if (isSelected) {
      return `<span class="tag edhrec-tag selected" style="border-color:var(--edh);color:var(--edh);background:var(--edh-bg);font-weight:600;padding:3px 8px;font-size:11px;display:inline-flex;align-items:center;gap:4px" title="${esc(t('fiche.cmdSelectionne', {nom: erItem.commandant, pct, syn: synSign + synVal}))}">★ ${esc(erItem.commandant)} ${tagContent}</span>`;
    } else {
      return `<span class="tag edhrec-tag" style="border-color:var(--edh-d);color:var(--edh-txt);background:var(--edh-bg);padding:3px 8px;font-size:11px;display:inline-flex;align-items:center;gap:4px" title="${esc(t('fiche.cmdSecondaire', {nom: erItem.commandant, pct, syn: synSign + synVal}))}">${esc(erItem.commandant)} ${tagContent}</span>`;
    }
  });

  const nomLien = l => NODE[l.concept].label.toLowerCase() + (l.detail ? ` (${l.detail})` : '')
    + (l.k <= 0.4 ? ' — ' + t('fiche.nonVerifiable') : (l.k < 1 ? ' — ' + t('fiche.sousReserve') : ''));
  const lien = (p, links) => {
    const l0 = links || p.links;
    const donne = [...new Set(l0.filter(l => l.dir === 'ab').map(nomLien))];
    const recoit = [...new Set(l0.filter(l => l.dir === 'ba').map(nomLien))];
    const bouts = [];
    if (donne.length) bouts.push(t('fiche.fournit', {liste: donne.join(', ')}));
    if (recoit.length) bouts.push(t('fiche.recoit', {liste: recoit.join(', ')}));
    return `<div class="arc">${refCarte(p.card.name)} — ${bouts.join(' · ')}</div>`;
  };

  /* Les interactions précises, puis une ligne pour les cartes que seul un
     déclencheur large atteint : c'est le même « (+60) » que la pastille. */
  const blocLiens = (tri, max, vide) => {
    const lignes = tri.precis.slice(0, max).map(x => lien(x.p, x.precis));
    if (tri.precis.length > max)
      lignes.push(`<div class="arc muted">${t('fiche.mieuxBranchees', {n: max, total: tri.precis.length})}</div>`);
    if (tri.larges.length)
      lignes.push(`<div class="arc muted">${t('fiche.larges', {n: tri.larges.length, familles: libelleFamillesLarges(tri.familles)})}</div>`);
    return lignes.length ? lignes.join('') : `<div class="arc muted">${vide}</div>`;
  };
  const noeuds = [...new Set(card.an.edges.flatMap(e => [e.from, e.to]))];

  /* La même liste que le sélecteur d'éditions, et non les seules éditions
     possédées : sans quoi une carte possédée en un seul exemplaire laissait
     défiler les illustrations publiées sans jamais changer son visuel. */
  const vers = listeVersions(card);
  const vCour = vers.length ? versionCourante(card) : null;
  const vCle = vCour ? cleVersion(vCour) : '';
  const vAffichee = !vCour || vCle === cleImpression(card.set, card.num);
  const vSrc = vCour ? visuelVersion(card, vCour, true) : faceVisible(card, true);
  /* Trois états : le visuel est là, il se cherche encore, ou il n'y en a pas. */
  const faceSurcouche = aDeuxFaces(card) ? (RETOURNEES.has(card.name) ? 1 : 0) : null;
  const miniFace = vAffichee && aDeuxFaces(card) && autreFace(card) ? `<button type="button" class="miniface" data-act="flip" data-name="${esc(card.name)}"
            title="${RETOURNEES.has(card.name) ? t('fiche.afficherRecto') : t('fiche.afficherVerso')}">
            <img src="${esc(autreFace(card))}" alt="">
            <span>${RETOURNEES.has(card.name) ? t('fiche.recto') : t('fiche.verso')}</span>
          </button>` : '';
  const cote = (vAffichee ? boutonSurcouche(card.name, faceSurcouche) : '') + miniFace;
  const blocVisuel = vSrc ? `<div class="visuwrap">
        <span class="fr-carte"><img class="visu" src="${esc(vSrc)}" alt="${esc(card.name)}" data-name="${esc(card.name)}" onerror="ficheImageKO(this)">${vAffichee ? surcoucheFr(card.name, faceSurcouche) : ''}</span>
        ${cote ? `<div class="visu-cote">${cote}</div>` : ''}
      </div>`
    : visuelEnRecherche(card, vCour) ? visuelAttenteHTML()
    : ficheTexteHTML(card);

  return `<div class="fiche" data-fiche="${esc(card.name)}">
      <div class="visucol">
      ${blocVisuel}
      ${blocVersions(card)}
      </div>
      <div class="meta">
        <div class="small muted">${eur(card.price)}${card.price ? ' ' + t('fiche.tendance') : ''}${card.artist ? ' · ' + esc(t('fiche.ill', {nom: card.artist})) : ''}</div>
        ${(() => {
          const ed = libelleImpression(card);
          if (!ed) return '';
          const autres = (card.impressions || []).filter(i => i.set !== card.set || i.num !== card.num);
          const suivie = card.imgImpression === cleImpression(card.set, card.num);
          return `<div class="small muted" title="${esc(suivie ? t('fiche.editionSuivie') : t('fiche.editionKO'))}">${esc(t('fiche.edition', {ed}))}${
            card.setName ? ` — ${esc(card.setName)}` : ''}${
            card.impressionKO ? ' — ' + t('fiche.inconnueScryfall') : ''}${
            autres.length ? ' · ' + t('fiche.aussi', {liste: autres.map(i => esc(i.set + (i.num ? ' ' + t('fiche.numero', {n: i.num}) : ''))).join(', ')}) : ''}</div>`;
        })()}
        ${edhrecTags.length ? `<div class="tags edhrec-tags-modal" style="margin:8px 0 4px;gap:5px;flex-wrap:wrap">${edhrecTags.join('')}</div>` : ''}
        ${(() => {
          const arch = archetypesCarte(card);
          if (!arch.length) return '';
          return `<div class="chips" style="margin-top:${edhrecTags.length ? '4px' : '8px'}">${arch.map(slug =>
            `<span class="chip arch base" title="${esc(resumeArchetype(slug))}">${esc(libelleArchetype(slug))}</span>`).join(' ')}</div>`;
        })()}
        <div class="small ${dispo>0?'muted':'buy'}">${dispo>0
          ? t('fiche.dispo', {n: dispo}) + (dansDeck ? ' · ' + t('fiche.dejaDeck', {n: dansDeck}) : '')
          : (offre ? t('fiche.horsCollectionOffre', {prix: eur(offre.price), etat: offre.condition}) : t('fiche.horsBudget'))}</div>
        ${(() => {
          const l = (S.collection.get(card.name) || 0) > 0 ? detailDates(card.name) : [];
          return l.length ? `<div class="small muted" title="${t('fiche.datesInfo')}">${t('fiche.ajoutee')} ${l.map(esc).join(' · ')}</div>` : '';
        })()}
        ${estGameChanger(card) === true ? `<div class="small" style="color:var(--gc-txt)">${t('fiche.gc')}</div>` : ''}
        ${(() => {
          /* Où cette carte se trouve, si ce n'est pas dans la liste
             principale : sans cela, la fiche laisserait croire qu'elle
             n'est nulle part. */
          const cle = annexeDe(card.name);
          if (!cle) return '';
          const q = annexeListe(cle).get(card.name) || 0;
          return `<div class="small" style="color:var(--annexe-txt)">${t('fiche.horsListe')} ${esc(ANNEXES[cle].titre.toLowerCase())}${q > 1 ? ` ×${q}` : ''}.</div>`;
        })()}
      </div>
    </div>
    <div class="bloc"><h4>${t('fiche.apporte')}</h4>
      <div class="small muted" style="margin-bottom:5px">${t('fiche.roles')}</div>
      ${roles.join('') || `<div class="role-l"><span class="chip">${t('fiche.roleInconnu')}</span></div>`}
      <div class="small muted" style="margin:10px 0 5px">${t('fiche.branche')}</div>
      ${blocLiens(triD, 8, t('fiche.aucunePourLeMoment'))}</div>
    <div class="bloc"><h4>${t('fiche.capacites')}</h4>
      ${card.an.abilities.length ? card.an.abilities.map(a => {
          const ql = libelleQual(a.q);
          return `<div class="arc">${a.from.map(f=>esc(NODE[f].label)).join(' + ')}${ql?` <span class="muted">[${esc(ql)}]</span>`:''} → <b>${a.to.map(nd=>esc(NODE[nd].label)).join(', ')}</b> <span class="muted">(${t('fiche.kind.' + a.kind)}${a.scopeTrig==='adv' ? ', ' + t('fiche.coteAdverse') : ''})</span></div>`;
        }).join('')
        : `<div class="arc muted">${t(card.an.source === 'forge' ? 'fiche.aucuneScript' : 'fiche.aucuneTexte')}</div>`}
      ${ligneLecture(card)}
      ${noeuds.length ? `<div class="chips" style="margin-top:7px">${noeuds.map(n=>`<button type="button" class="chip" data-act="focusNodeFrom" data-node2="${n}">${esc(NODE[n].label)}</button>`).join('')}</div>
        <div class="small muted">${t('fiche.toucherNoeud')}</div>` : ''}</div>
    <div class="bloc"><h4>${t('fiche.branchementsCollection')}</h4>
      <div class="small muted" style="margin-bottom:5px">${t('fiche.collectionHorsDeck')}</div>
      ${blocLiens(triC, 6, t('fiche.aucune'))}</div>`;
}
