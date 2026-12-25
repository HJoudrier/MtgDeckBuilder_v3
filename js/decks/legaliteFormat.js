/* =====================================================================
   js/decks/legaliteFormat.js — Ce que le format reproche au deck

   La taille, les exemplaires, les cartes bannies, le commandant et la réserve :
   la part de `legality()` (js/decks/legalite.js) qui ne dépend que du format et
   de ses champs (js/socle/formats.js). Le budget et les restrictions qu'on
   s'impose à soi-même restent là-bas.
   ===================================================================== */

/* Trois noms au plus, et des points de suspension : une liste qui déborde ne se lit pas. */
const troisNoms = l => l.slice(0, 3).join(', ') + (l.length > 3 ? '…' : '');

/* La réserve du deck, là où le format en a une vraie ; vide ailleurs, où elle n'est qu'une liste d'attente. */
function reserveJouee(f) {
  return f.reserve ? [...S.sideboard].map(([nom, qty]) => ({card: find(nom), qty})).filter(e => e.card) : [];
}

function messagesTaille(f) {
  const n = deckSize(), msgs = [];
  if (f.exact && n > f.size) msgs.push(t('legal.trop', {n: n - f.size, compte: `${n}/${f.size}`}));
  if (n < f.size) msgs.push(t('legal.manque', {n: f.size - n, taille: f.size}));
  const r = f.reserve ? annexeSize('sideboard') : 0;
  if (r > f.reserve) msgs.push(t('legal.reserveTrop', {n: r - f.reserve, max: f.reserve}));
  return msgs;
}

/* Le deck et la réserve se comptent ensemble : la limite vaut pour les deux réunis. */
function messagesExemplaires(f, jouees) {
  const compte = new Map();
  jouees.forEach(e => compte.set(e.card, (compte.get(e.card) || 0) + e.qty));
  return [...compte].filter(([c, n]) => n > maxExemplaires(c, f)).map(([c, n]) =>
    statutLegal(c.legal, f.legal) === 'restreinte' ? t('legal.restreinte', {nom: nomAffiche(c.name), n, format: f.label})
      : t('legal.copies', {nom: nomAffiche(c.name), n, max: maxExemplaires(c, f)}));
}

/* Le deck ne masque jamais une carte illégale — elle doit rester retirable —
   donc c'est ici qu'elle se signale. Bannie ou étrangère au format, ce n'est pas
   la même nouvelle : l'une peut revenir, l'autre n'y a jamais été. */
function messagesCartes(f, jouees) {
  const dehors = [...new Set(jouees.map(e => e.card))].filter(c => carteLegale(c) === false);
  const bannies = dehors.filter(c => statutLegal(c.legal, f.legal) === 'bannie').map(c => nomAffiche(c.name));
  const autres = dehors.filter(c => statutLegal(c.legal, f.legal) !== 'bannie').map(c => nomAffiche(c.name));
  return [bannies.length ? t('legal.bannies', {n: bannies.length, format: f.label, liste: troisNoms(bannies)}) : '',
    autres.length ? t('legal.illegales', {n: autres.length, format: f.label, liste: troisNoms(autres)}) : ''].filter(Boolean);
}

/* Le commandant : qu'il y en ait un, qu'il en ait le droit, et que le deck tienne dans son identité. */
function messagesCommandant(f) {
  if (!f.commander) return [];
  const cmd = commandantActif(), msgs = [];
  if (!cmd) return [t('legal.sansCmd')];
  const p = {nom: nomAffiche(cmd.name), format: f.label};
  if (!cmd.unknown) {
    if (statutLegal(cmd.legal, f.legal) === 'restreinte' || !(peutCommander(cmd, f) || (f.chef === 'peuCommune' && typeChefPauper(cmd))))
      msgs.push(t('legal.chefInterdit', p));
    else if (!peutCommander(cmd, f)) msgs.push(t('legal.chefRarete', p));
  }
  deckEntries().forEach(e => {
    const hors = e.card.identity.filter(c => !cmd.identity.includes(c));
    if (hors.length) msgs.push(t('legal.horsIdentite', {nom: nomAffiche(e.card.name), couleurs: hors.join('')}));
  });
  return msgs;
}

/* Tout ce que le format reproche, le plus grave d'abord : la section n'en montre que six. */
function messagesFormat(f) {
  const jouees = [...deckEntries(), ...reserveJouee(f)];
  return [...messagesTaille(f), ...messagesCartes(f, jouees), ...messagesExemplaires(f, jouees), ...messagesCommandant(f)];
}

/* Les cartes qu'on ne sait pas juger se disent à part : ce n'est pas un
   reproche, mais « deck conforme » serait une promesse qu'on ne peut pas tenir. */
function noteLegaliteInconnue() {
  const f = fmt();
  if (!f.legal) return '';
  const n = [...deckEntries(), ...reserveJouee(f)].filter(e => !e.card.isToken && maxExemplaires(e.card, f) !== Infinity && carteLegale(e.card) === null).length;
  if (!n) return '';
  return `<div class="small muted" style="margin:8px 0 0">${t('legal.inconnues', {n, format: esc(f.label)})}${
    archiveSansFormats() ? ` ${t('legal.inconnuesArchive')} <button type="button" class="btn sm" data-act="catalogueMaj">${t('cat.mettreAJour')}</button>` : ''}</div>`;
}
