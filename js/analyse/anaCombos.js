/* =====================================================================
   js/analyse/anaCombos.js — Les combos infinis à deux cartes les plus connus

   Les paliers du Commander tiennent compte des combos à deux cartes : aucun aux
   paliers 1 et 2, aucun qui gagne tôt au palier 3. Les reconnaître dans le
   texte demanderait de comprendre une boucle ; on s'en tient à une liste, celle
   des paires que chaque table connaît — Commander Spellbook en recense des
   milliers, ces quelques dizaines suffisent à dire qu'un deck en porte un.

   Chaque paire porte ce qu'elle fait, en quelques mots. Un combo absent de la
   liste n'est pas déclaré absent du deck : l'analyse dit « reconnus ».
   ===================================================================== */

const COMBOS_DEUX_CARTES = [
  ["Thassa's Oracle", 'Demonic Consultation', 'victoire'],
  ["Thassa's Oracle", 'Tainted Pact', 'victoire'],
  ['Laboratory Maniac', 'Demonic Consultation', 'victoire'],
  ['Jace, Wielder of Mysteries', 'Demonic Consultation', 'victoire'],
  ['Isochron Scepter', 'Dramatic Reversal', 'manaPierres'],
  ['Kiki-Jiki, Mirror Breaker', 'Zealous Conscripts', 'hate'],
  ['Kiki-Jiki, Mirror Breaker', 'Pestermite', 'hate'],
  ['Kiki-Jiki, Mirror Breaker', 'Deceiver Exarch', 'hate'],
  ['Kiki-Jiki, Mirror Breaker', 'Restoration Angel', 'hate'],
  ['Kiki-Jiki, Mirror Breaker', 'Felidar Guardian', 'hate'],
  ['Splinter Twin', 'Pestermite', 'hate'],
  ['Splinter Twin', 'Deceiver Exarch', 'hate'],
  ['Saheeli Rai', 'Felidar Guardian', 'hate'],
  ['Heliod, Sun-Crowned', 'Walking Ballista', 'degats'],
  ['Mikaeus, the Unhallowed', 'Triskelion', 'degats'],
  ['Exquisite Blood', 'Sanguine Bond', 'vie'],
  ['Exquisite Blood', 'Vito, Thorn of the Dusk Rose', 'vie'],
  ['Exquisite Blood', 'Marauding Blight-Priest', 'vie'],
  ['Niv-Mizzet, Parun', 'Curiosity', 'piocheDegats'],
  ['Niv-Mizzet, the Firemind', 'Curiosity', 'piocheDegats'],
  ['Niv-Mizzet, Parun', 'Ophidian Eye', 'piocheDegats'],
  ['Dualcaster Mage', 'Twinflame', 'hate'],
  ['Dualcaster Mage', 'Heat Shimmer', 'hate'],
  ['Food Chain', 'Eternal Scourge', 'manaCreatures'],
  ['Food Chain', 'Misthollow Griffin', 'manaCreatures'],
  ['Food Chain', 'Squee, the Immortal', 'manaCreatures'],
  ['Basalt Monolith', 'Rings of Brighthearth', 'incolore'],
  ['Basalt Monolith', 'Power Artifact', 'incolore'],
  ['Grim Monolith', 'Power Artifact', 'incolore'],
  ['Basalt Monolith', 'Kinnan, Bonder Prodigy', 'incolore'],
  ['Devoted Druid', 'Vizier of Remedies', 'vert'],
  ['Devoted Druid', 'Swift Reconfiguration', 'vert'],
  ['Peregrine Drake', 'Deadeye Navigator', 'mana'],
  ['Palinchron', 'Deadeye Navigator', 'mana'],
  ['Great Whale', 'Deadeye Navigator', 'mana'],
  ['Animate Dead', 'Worldgorger Dragon', 'manaArrivees'],
  ['Necromancy', 'Worldgorger Dragon', 'manaArrivees'],
  ['Dance of the Dead', 'Worldgorger Dragon', 'manaArrivees'],
  ['Sword of the Meek', 'Thopter Foundry', 'jetonsVie'],
  ["Painter's Servant", 'Grindstone', 'meule'],
  ['Bloodchief Ascension', 'Mindcrank', 'meuleVie'],
  ['Duskmantle Guildmage', 'Mindcrank', 'meuleVie'],
  ["Lion's Eye Diamond", 'Auriok Salvagers', 'mana'],
  ['Godo, Bandit Warlord', 'Helm of the Host', 'combats'],
  ['Aurelia, the Warleader', 'Helm of the Host', 'combats'],
  ['Pili-Pala', 'Grand Architect', 'mana'],
  ['Earthcraft', 'Squirrel Nest', 'jetons'],
  ['Witherbloom Apprentice', 'Chain of Smog', 'vie'],
  ['Scurry Oak', 'Ivy Lane Denizen', 'jetons'],
  ['Selvala, Heart of the Wilds', 'Umbral Mantle', 'mana'],
  ['Marwyn, the Nurturer', 'Umbral Mantle', 'mana'],
  ['Bloom Tender', 'Freed from the Real', 'mana'],
  ['Bloom Tender', "Pemmin's Aura", 'mana'],
  ['Helm of Obedience', 'Rest in Peace', 'exil'],
  ['Helm of Obedience', 'Leyline of the Void', 'exil'],
  ['Midnight Guard', 'Presence of Gond', 'jetons'],
  ['Retreat to Coralhelm', 'Knight of the Reliquary', 'atterrissages'],
  ['Exquisite Blood', 'Defiant Bloodlord', 'vie']
];

/* Les combos de la liste que le deck porte entièrement, sans doublon : une
   paire écrite deux fois dans la liste ne se compte qu'une fois. Une moitié
   seule ne dit rien — elle se signale ailleurs, dans la fiche, si l'on veut. */
function combosDuDeck(noms) {
  const presents = new Set([...noms].map(n => norm(frontFace(n))));
  const vus = new Set(), out = [];
  COMBOS_DEUX_CARTES.forEach(([a, b, effet]) => {
    if (!presents.has(norm(a)) || !presents.has(norm(b))) return;
    const cle = [norm(a), norm(b)].sort().join('+');
    if (vus.has(cle)) return;
    vus.add(cle);
    const ca = find(a), cb = find(b);
    const cout = (ca ? ca.cmc : 0) + (cb ? cb.cmc : 0);
    out.push({a, b, effet, cout});
  });
  return out.sort((x, y) => x.cout - y.cout);
}
