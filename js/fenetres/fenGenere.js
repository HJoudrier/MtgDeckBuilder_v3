/* =====================================================================
   js/fenetres/fenGenere.js — Fenêtre « Générer un deck »

   Le format, l'archétype à viser, le commandant : trois choix, et rien
   n'agit avant « Générer ». La fenêtre n'a donc pas besoin du brouillon de
   `js/fenetres/brouillon.js` — elle ne règle aucun champ de `S` : ses choix vivent
   dans `GEN_CHOIX`, le temps de la fenêtre, et ne sont lus que par le
   bouton. Les listes qu'elle propose sont calculées sur le format voulu, non
   sur celui du deck ouvert (js/collection/genVivier.js).
   ===================================================================== */

const GEN_CHOIX = {format: 'edh', archetype: '', commandant: ''};
let GEN_EN_COURS = false;
let GEN_CMD_MEMO = {cle: '', liste: []};

/* Les commandants que la collection offre, gardés tant que ni le format, ni
   l'archétype, ni la collection ne changent : les classer parcourt toute la
   collection pour chacun. */
function genCommandantsPossibles() {
  const cle = [GEN_CHOIX.format, GEN_CHOIX.archetype, empreinteCollection(), ARCH_BASE.maj || 0].join('|');
  if (GEN_CMD_MEMO.cle !== cle)
    GEN_CMD_MEMO = {cle, liste: genCommandants(FORMATS[GEN_CHOIX.format], GEN_CHOIX.archetype, 8)};
  return GEN_CMD_MEMO.liste;
}

function genOptions(valeur, options) {
  return options.map(([v, label]) => `<option value="${esc(v)}" ${v === valeur ? 'selected' : ''}>${esc(label)}</option>`).join('');
}

function corpsGenere() {
  const f = FORMATS[GEN_CHOIX.format];
  const archs = archetypesViables(12).slice(0, 20);
  if (GEN_CHOIX.archetype && !archs.some(a => a.cle === GEN_CHOIX.archetype)) GEN_CHOIX.archetype = '';
  const cmds = f.commander ? genCommandantsPossibles() : [];
  if (GEN_CHOIX.commandant && !cmds.some(c => c.card.name === GEN_CHOIX.commandant)) GEN_CHOIX.commandant = '';
  const jouables = genCartes(f, GEN_CHOIX.archetype).length;

  const champArch = archs.length
    ? `<select id="gen_archetype" data-gen="archetype">${genOptions(GEN_CHOIX.archetype, [['', t('gen.archAucun')]]
        .concat(archs.map(a => [a.cle, t('gen.archOption', {nom: libelleArchetype(a.cle), n: a.cartes})])))}</select>`
    : `<div class="small muted">${t('gen.archIndispo')}</div>`;

  const champCmd = !f.commander ? '' : (cmds.length
    ? `<div class="field"><label class="lab" for="gen_commandant">${t('gen.commandant')}</label>
        <select id="gen_commandant" data-gen="commandant">${genOptions(GEN_CHOIX.commandant, [['', t('gen.cmdMeilleur')]]
          .concat(cmds.map(c => [c.card.name, t('gen.cmdOption', {nom: nomAffiche(c.card.name), n: c.jouables})])))}</select></div>`
    : `<div class="warnbox">${t('gen.aucunCommandant')}</div>`);

  return `<div class="field">
      <label class="lab" for="gen_format">${t('gen.format')}</label>
      <select id="gen_format" data-gen="format">${genOptions(GEN_CHOIX.format, GEN_FORMATS.map(k => [k, FORMATS[k].label]))}</select>
    </div>
    <div class="field">
      <label class="lab" for="gen_archetype">${t('gen.archetype')}</label>
      ${champArch}
      <div class="small muted">${t('gen.archetypeAide')}</div>
    </div>
    ${champCmd}
    <div class="warnbox" id="genResume">${t('gen.resume', {n: jouables, taille: f.size})}</div>`;
}

function ouvrirGenere() {
  if (!S.collection.size) { toast(t('sp.vide')); return; }
  GEN_CHOIX.format = GEN_FORMATS.includes(S.format) ? S.format : 'edh';
  GEN_CHOIX.archetype = ''; GEN_CHOIX.commandant = '';
  openDialog(t('gen.titre'), corpsGenere(),
    `<button type="button" class="btn" data-act="closeDialog">${t('commun.annuler')}</button>
     <button type="button" class="btn pri" id="genLance" data-act="genLance">${t('gen.generer')}</button>
     ${zoneProgression()}`);
}

/* Un choix change : la fenêtre se réécrit, car chacun change ce que les
   autres offrent — l'archétype classe les commandants, le format les
   retient ou non. */
function reglerGenere(cle, valeur) {
  if (GEN_EN_COURS || !(cle in GEN_CHOIX)) return;
  GEN_CHOIX[cle] = valeur;
  if (cle !== 'commandant') GEN_CHOIX.commandant = '';
  const corps = document.getElementById('dlgBody');
  if (corps && corps.querySelector('#gen_format')) {
    const y = corps.scrollTop;
    corps.innerHTML = corpsGenere();
    corps.scrollTop = y;
  }
}

async function lancerGenere() {
  if (GEN_EN_COURS) return;
  GEN_EN_COURS = true;
  const bouton = document.getElementById('genLance');
  if (bouton) bouton.disabled = true;
  try {
    const bilan = await genererDeck(GEN_CHOIX, (txt, fait, total) => majProgression(txt, fait, total));
    if (bilan.erreur) { toast(t('gen.err.' + bilan.erreur)); return; }
    closeDialog();
    await recalculerAvecProgression(t('gen.travail', {nom: bilan.nom}));
    activerOnglet('deck');
    toast(bilan.manque
      ? t('gen.faitIncomplet', {nom: bilan.nom, n: bilan.taille, taille: FORMATS[GEN_CHOIX.format].size, manque: bilan.manque})
      : t('gen.fait', {nom: bilan.nom, n: bilan.taille}));
  } catch (err) {
    console.error(err);
    toast(t('gen.echec'));
  } finally {
    GEN_EN_COURS = false;
    if (bouton) bouton.disabled = false;
  }
}
