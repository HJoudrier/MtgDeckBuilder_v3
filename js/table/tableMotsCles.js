/* =====================================================================
   js/table/tableMotsCles.js — Les mots-clés d'un permanent, d'un coup d'œil

   Le vol ou le contact mortel d'une créature ne se lisaient que sur son
   image, trop petite sur un téléphone, et une capacité gagnée en cours de
   partie ne se lisait nulle part. La carte porte donc un ruban d'icônes —
   quatre au plus, les plus lourdes de conséquences au combat d'abord, puis
   le nombre de celles qui restent — et la loupe les nomme toutes : c'est
   elle qui sert de légende. Une capacité que la carte n'a pas d'origine est
   dite « gagnée » dans la loupe, et teintée sur le ruban.

   Les tracés viennent de Lucide, comme ceux de js/interface/icones.js, qui
   porte la licence. Ils sont choisis pour rester lisibles à onze pixels.
   ===================================================================== */

const BOUCLIER = '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>';

/* Dans l'ordre où ils comptent : ce qui passe, ce qui tue, ce qui survit,
   puis le reste. `partout` : vaut aussi pour un permanent qui n'est pas une
   créature. Le flash n'y est pas : la carte posée, il ne sert plus. */
const MOTS_TABLE = [
  {bit: MOT.IMBLOCABLE, mot: 'imblocable', trace: '<path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>'},
  {bit: MOT.VOL, kw: 'flying', trace: '<path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>'},
  {bit: MOT.CONTACT, kw: 'deathtouch', trace: '<path d="M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="12" r="1"/>'},
  {bit: MOT.INFECTION, kw: 'infect', trace: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'},
  {bit: MOT.DOUBLE, kw: 'double strike', trace: ICONES.swords},
  {bit: MOT.INITIATIVE, kw: 'first strike', trace: '<path d="m11 19-6-6"/><path d="m5 21-2-2"/><path d="m8 16-4 4"/><path d="M9.5 17.5 21 6V3h-3L6.5 14.5"/>'},
  {bit: MOT.PIETINEMENT, kw: 'trample', trace: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>'},
  {bit: MOT.LIEN, kw: 'lifelink', trace: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>'},
  {bit: MOT.INDESTRUCTIBLE, kw: 'indestructible', partout: true, trace: '<path d="M10.5 3 8 9l4 13 4-13-2.5-6"/><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"/><path d="M2 9h20"/>'},
  {bit: MOT.MENACE, kw: 'menace', trace: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>'},
  {bit: MOT.PORTEE, kw: 'reach', trace: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'},
  {bit: MOT.INTOUCHABLE, mot: 'linceul', partout: true, trace: BOUCLIER + '<path d="m4.243 5.21 14.39 12.472"/>'},
  {bit: MOT.LINCEUL, kw: 'hexproof', partout: true, trace: BOUCLIER + '<path d="m9 12 2 2 4-4"/>'},
  {bit: MOT.GARDE, kw: 'ward', partout: true, trace: BOUCLIER + '<path d="M12 22V2"/>'},
  {bit: MOT.PROTECTION, kw: 'protection', partout: true, trace: BOUCLIER + '<path d="M9 12h6"/><path d="M12 9v6"/>'},
  {bit: MOT.VIGILANCE, kw: 'vigilance', trace: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'},
  {bit: MOT.CELERITE, kw: 'haste', trace: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'},
  {bit: MOT.DEFENSEUR, kw: 'defender', trace: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 9v6"/><path d="M3 15h18"/><path d="M3 9h18"/>'},
  {bit: MOT.PROUESSE, kw: 'prowess', trace: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>'},
  {bit: MOT.REGROUPEMENT, mot: 'regroupement', trace: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'}
];

const MOTS_MAX = 4;

/* Le nom d'un mot-clé : ceux que l'analyse connaît déjà, ou les siens. */
const nomMot = m => m.kw ? t('kw.' + m.kw) : t('mot.' + m.mot);

/* Les mots-clés qu'un permanent a en ce moment, dans l'ordre du ruban.
   Une carte de la main ou d'un cimetière n'en porte pas : rien ne la
   change, son texte suffit. */
function motsDeTable(o) {
  if (!o || !o.mots) return [];
  const creature = !!(o.types && o.types.includes('creature'));
  return MOTS_TABLE.filter(m => (o.mots & m.bit) && (creature || m.partout));
}

const motGagne = (o, m) => !!((o.gagnes || 0) & m.bit);

const iconeMot = m => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${m.trace}</svg>`;

/* Le ruban d'icônes d'une carte. Il tient en `max` cases : s'il en faut
   davantage, la dernière dit combien il en reste. */
function motsHTML(o, max = MOTS_MAX) {
  const l = motsDeTable(o);
  if (!l.length) return '';
  const vus = l.length <= max ? l : l.slice(0, max - 1);
  return `<span class="tc-mots" aria-hidden="true">${vus.map(m => `<i class="${motGagne(o, m) ? 'gagne' : ''}">${iconeMot(m)}</i>`).join('')}${
    vus.length < l.length ? `<i class="reste">+${l.length - vus.length}</i>` : ''}</span>`;
}

/* Les mêmes en toutes lettres, pour qui écoute l'écran au lieu de le voir. */
const motsEnClair = o => motsDeTable(o).map(m => nomMot(m)).join(', ');

/* Dans la loupe : chaque icône à côté de son nom. */
function motsLoupeHTML(o) {
  const l = motsDeTable(o);
  return l.length ? `<div class="tl-mots">${l.map(m => `<span class="tl-mot${motGagne(o, m) ? ' gagne' : ''}">${iconeMot(m)}${esc(nomMot(m))}${
    motGagne(o, m) ? ` <small>${t('loupe.gagne')}</small>` : ''}</span>`).join('')}</div>` : '';
}
