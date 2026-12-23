/* =====================================================================
   js/forge/regles/forgeExtensions.js — Les cartes jugées sur leur première extension

   Lot F334 : « a name originally printed in the Arabian Nights expansion »
   (City in a Bottle), Antiquities (Golgothian Sylex), Homelands (Apocalypse
   Chime) ; « a planeswalker or Zombie card from War of the Spark ».

   L'atelier ne garde pas l'extension d'une carte : il ne garde que des noms.
   Ces quatre listes ne bougeront plus, on les écrit donc ici. Pour War of
   the Spark, seuls les planeswalkers et les zombies comptent.
   ===================================================================== */

const NOMS_EXTENSION = {
  ARN: `Abu Ja'far|Army of Allah|Camel|Eye for an Eye|Jihad|King Suleiman|Moorish Cavalry|Piety|Repentant Blacksmith|Shahrazad|War Elephant|Dandân|
Fishliver Oil|Flying Men|Giant Tortoise|Island Fish Jasconius|Merchant Ship|Old Man of the Sea|Serendib Djinn|Serendib Efreet|Sindbad|
Unstable Mutation|Cuombajj Witches|El-Hajjâj|Erg Raiders|Guardian Beast|Hasran Ogress|Junún Efreet|Juzám Djinn|Khabál Ghoul|Oubliette|Sorceress Queen|
Stone-Throwing Devils|Aladdin|Ali Baba|Ali from Cairo|Bird Maiden|Desert Nomads|Hurr Jackal|Kird Ape|Magnetic Mountain|Mijae Djinn|Rukh Egg|
Ydwen Efreet|Cyclone|Desert Twister|Drop of Honey|Erhnam Djinn|Ghazbán Ogre|Ifh-Bíff Efreet|Metamorphosis|Nafs Asp|Sandstorm|Singing Tree|Wyluli Wolf|
Aladdin's Lamp|Aladdin's Ring|Bottle of Suleiman|Brass Man|City in a Bottle|Dancing Scimitar|Ebony Horse|Flying Carpet|Jandor's Ring|
Jandor's Saddlebags|Jeweled Bird|Pyramids|Ring of Ma'rûf|Sandals of Abdallah|Bazaar of Baghdad|City of Brass|Desert|Diamond Valley|Elephant Graveyard|
Island of Wak-Wak|Library of Alexandria|Oasis`,
  ATQ: `Argivian Archaeologist|Argivian Blacksmith|Artifact Ward|Circle of Protection: Artifacts|Damping Field|Martyrs of Korlis|Reverse Polarity|
Drafna's Restoration|Energy Flux|Hurkyl's Recall|Power Artifact|Reconstruction|Sage of Lat-Nam|Transmute Artifact|Artifact Possession|
Gate to Phyrexia|Haunting Wind|Phyrexian Gremlins|Priest of Yawgmoth|Xenic Poltergeist|Yawgmoth Demon|Artifact Blast|Atog|Detonate|
Dwarven Weaponsmith|Goblin Artisans|Orcish Mechanics|Shatterstorm|Argothian Pixies|Argothian Treefolk|Citanul Druid|Crumble|Gaea's Avenger|Powerleech|
Titania's Song|Amulet of Kroog|Armageddon Clock|Ashnod's Altar|Ashnod's Battle Gear|Ashnod's Transmogrant|Battering Ram|Bronze Tablet|
Candelabra of Tawnos|Clay Statue|Clockwork Avian|Colossus of Sardia|Coral Helm|Cursed Rack|Dragon Engine|Feldon's Cane|Golgothian Sylex|
Grapeshot Catapult|Ivory Tower|Jalum Tome|Mightstone|Millstone|Mishra's War Machine|Obelisk of Undoing|Onulet|Ornithopter|Primal Clay|Rakalite|
Rocket Launcher|Shapeshifter|Staff of Zegon|Su-Chi|Tablet of Epityr|Tawnos's Coffin|Tawnos's Wand|Tawnos's Weaponry|Tetravus|The Rack|Triskelion|
Urza's Avenger|Urza's Chalice|Urza's Miter|Wall of Spears|Weakstone|Yotian Soldier|Mishra's Factory|Mishra's Workshop|Strip Mine|Urza's Mine|
Urza's Power Plant|Urza's Tower`,
  HML: `Abbey Gargoyles|Abbey Matron|Aysen Bureaucrats|Aysen Crusader|Aysen Highway|Beast Walkers|Death Speakers|Hazduhr the Abbot|Leeches|Mesa Falcon|
Prophecy|Rashka the Slayer|Samite Alchemist|Serra Aviary|Serra Bestiary|Serra Inquisitors|Serra Paladin|Soraya the Falconer|Trade Caravan|Truce|
Aether Storm|Baki's Curse|Chain Stasis|Coral Reef|Dark Maze|Forget|Giant Albatross|Giant Oyster|Jinx|Labyrinth Minotaur|Marjhan|Memory Lapse|
Merchant Scroll|Mystic Decree|Narwhal|Reef Pirates|Reveka, Wizard Savant|Sea Sprite|Sea Troll|Wall of Kelp|Baron Sengir|Black Carriage|Broken Visage|
Cemetery Gate|Drudge Spell|Dry Spell|Feast of the Unicorn|Funeral March|Ghost Hounds|Grandmother Sengir|Greater Werewolf|Headstone|Ihsan's Shade|
Irini Sengir|Koskun Falls|Sengir Autocrat|Sengir Bats|Timmerian Fiends|Torture|Veldrane of Sengir|Aliban's Tower|Ambush|Ambush Party|An-Zerrin Ruins|
Anaba Ancestor|Anaba Bodyguard|Anaba Shaman|Anaba Spirit Crafter|Chandler|Dwarven Pony|Dwarven Sea Clan|Dwarven Trader|Eron the Relentless|Evaporate|
Heart Wolf|Ironclaw Curse|Joven|Orcish Mine|Retribution|Winter Sky|An-Havva Constable|An-Havva Inn|Autumn Willow|Carapace|Daughter of Autumn|
Faerie Noble|Folk of An-Havva|Hungry Mist|Joven's Ferrets|Leaping Lizard|Mammoth Harness|Primal Order|Renewal|Root Spider|Roots|Rysorian Badger|
Shrink|Spectral Bears|Willow Faerie|Willow Priestess|Apocalypse Chime|Clockwork Gnomes|Clockwork Steed|Clockwork Swarm|Didgeridoo|Ebony Rhino|
Feroz's Ban|Joven's Tools|Roterothopter|Serrated Arrows|An-Havva Township|Aysen Abbey|Castle Sengir|Koskun Keep|Wizards' School`,
  WAR: `Karn, the Great Creator|Ugin, the Ineffable|Gideon Blackblade|God-Eternal Oketra|Teyo, the Shieldmage|The Wanderer|Aven Eternal|Eternal Skylord|
God-Eternal Kefnet|Jace, Wielder of Mysteries|Kasmina, Enigmatic Mentor|Naga Eternal|Narset, Parter of Veils|Davriel, Rogue Shadowmage|Dreadmalkin|
Eternal Taskmaster|God-Eternal Bontu|Herald of the Dreadhorde|Lazotep Behemoth|Lazotep Reaver|Liliana, Dreadhorde General|
Ob Nixilis, the Hate-Twisted|Shriekdiver|Spark Reaper|Vizier of the Scorpion|Ahn-Crop Invader|Chandra, Fire Artisan|Dreadhorde Arcanist|
Dreadhorde Twins|Grim Initiate|Invading Manticore|Jaya, Venerated Firemage|Neheb, Dreadhorde Champion|Sarkhan the Masterless|
Tibalt, Rakish Instigator|Arlinn, Voice of the Pack|God-Eternal Rhonas|Jiang Yanggu, Wildcrafter|Nissa, Who Shakes the World|
Vivien, Champion of the Wilds|Ajani, the Greathearted|Domri, Anarch of Bolas|Dreadhorde Butcher|Gleaming Overseer|Nicol Bolas, Dragon-God|
Ral, Storm Conduit|Sorin, Vengeful Bloodlord|Soul Diviner|Storrev, Devkarin Lich|Tamiyo, Collector of Tales|Teferi, Time Raveler|
Angrath, Captain of Chaos|Ashiok, Dream Render|Dovin, Hand of Control|Huatli, the Sun's Heart|Kaya, Bane of the Dead|Kiora, Behemoth Beckoner|
Nahiri, Storm of Stone|Saheeli, Sublime Artificer|Samut, Tyrant Smasher|Vraska, Swarm's Eminence`
};
const EXTENSIONS = Object.fromEntries(Object.entries(NOMS_EXTENSION).map(([k, s]) => [k, new Set(s.replace(/\n/g, '').split('|'))]));
proprieteDesignee = (g => function (P, o, p, c, src, ctrl, env) {
  const m = /^set(ARN|ATQ|HML|WAR)$/.exec(p);
  return m ? EXTENSIONS[m[1]].has(String(o.def.nom || '').split(' // ')[0]) : g(P, o, p, c, src, ctrl, env);
})(proprieteDesignee);
forgeSait('filtre', 'setARN', 'setATQ', 'setHML', 'setWAR');
