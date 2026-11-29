/* =====================================================================
   js/anaVueFamilles.js — Les blocs des familles de capacités et des rôles

   Ce que le deck produit et ce dont il se nourrit, famille par famille ; les
   rôles au regard des objectifs du format ; les mots-clés ; la façon dont il
   répond à l'adversaire. Les chiffres viennent de js/anaFamilles.js.
   ===================================================================== */

function anaFamillesVue() {
  const F = familles();
  if (!F.total) return `<div class="empty">${t('anaFam.aucune')}</div>`;
  const max = Math.max(1, ...F.liste.map(g => Math.max(g.produit, g.nourrit)));
  const lignes = F.liste.filter(g => g.produit || g.nourrit).sort((a, b) => (b.produit + b.nourrit) - (a.produit + a.nourrit));
  return `<div class="ana-familles">${lignes.map(g => `<div class="ana-famille">
      <div class="ana-famille-t"><span class="dot" style="background:${g.couleur}"></span><b>${esc(g.label)}</b></div>
      ${anaBarre(t('anaFam.produisent'), g.produit, max, {couleur:g.couleur, titre: t('anaFam.produisentTitre', {n: g.produit, famille: g.label})})}
      ${anaBarre(t('anaFam.nourrissent'), g.nourrit, max, {couleur:g.couleur, titre: t('anaFam.nourrissentTitre', {n: g.nourrit, famille: g.label})})}
      <div class="small muted ana-famille-n">${g.noeuds.map(n => `${esc(n.label)} ${n.n}`).join(' · ') || '—'}</div>
    </div>`).join('')}</div>
    <div class="small muted" style="margin-top:6px">${t('anaFam.note', {n: F.total})}</div>`;
}

function anaRolesVue() {
  const tgt = targets();
  const tous = {};
  deckEntries().forEach(e => e.card.cats.forEach(c => tous[c] = (tous[c] || 0) + e.qty));
  const roles = Object.keys(CATLABEL).filter(r => r in tgt || tous[r]);
  const taille = Math.max(1, deckSize());
  const max = Math.max(1, ...roles.map(r => Math.max(tous[r] || 0, tgt[r] || 0)));
  return `<div class="ana-barres">${roles.map(r => {
    const v = tous[r] || 0, obj = tgt[r];
    const col = obj == null ? 'var(--brass-d)' : (v >= obj ? 'var(--ok)' : (v >= obj * 0.6 ? 'var(--warn)' : 'var(--bad)'));
    const ecart = obj == null ? '' : ' · ' + (v >= obj ? t('anaFam.atteint') : t('anaFam.sousObjectif', {n: obj - v}));
    return anaBarre(esc(CATLABEL[r]), v, max, {couleur:col,
      texte:`${v}${obj != null ? ` / ${obj} ${v >= obj ? 'ok' : `(−${obj - v})`}` : ''} · ${pctAna(v / taille)}`,
      titre: t('anaFam.roleTitre', {role: CATLABEL[r], n: v}) + (obj != null ? ', ' + t('anaFam.objectif', {n: obj}) : '') + ecart});
  }).join('')}</div>
  <div class="small muted" style="margin-top:6px">${t('anaFam.noteRoles')}</div>`;
}

function anaMotsClesVue() {
  const mk = motsClesDuDeck();
  if (!mk.length) return `<div class="small muted">${t('anaFam.aucunMotCle')}</div>`;
  return `<div class="ana-puces">${mk.map(m => `<span class="pill" title="${esc(m.k)}">${esc(m.label)} <b>${m.n}</b></span>`).join('')}</div>`;
}

function anaInteractionVue() {
  const I = profilInteraction();
  if (!I.total) return `<div class="small muted">${t('anaFam.aucuneInteraction')}</div>`;
  const max = Math.max(1, ...I.moyens.map(m => m.q));
  return `<div class="statgrid ana-mini">
      ${anaTuile(String(I.total), t('ana.interaction'))}
      ${anaTuile(pctAna(I.rapide / I.total), t('anaFam.rapide'), {sous: t('anaFam.rapideSous', {n: I.rapide})})}
      ${anaTuile(String(I.cible), t('anaFam.ciblee'))}
      ${anaTuile(String(I.masse), t('anaFam.masse'), {sous: t('anaFam.wipes')})}
    </div>
    <div class="ana-barres">${I.moyens.map(m => anaBarre(esc(m.label), m.q, max)).join('')}</div>`;
}
