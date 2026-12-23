# Détail de la couverture : toutes les cartes, et celles d'EDHREC

Mesure du 23 décembre 2026 (dépôt Forge au commit `799d9f48`, moteur après le lot F354). Chaque carte est lue avec son script Forge
par `definitionForge()`, le moteur lui-même ; ce document ne compte que les cartes qui ont un script — 34 483 cartes (les jetons, eux,
ont leurs scripts à part). Trois états :

- **complète** : tout le texte de la carte est compris et joué ;
- **partielle** : une partie du texte est jouée, le reste est ignoré — la carte reste jouable, plus faible qu'imprimée, jamais plus forte ;
- **injouable** : ce qui manque est un sort, un remplacement ou une contrepartie (« you lose life », « sacrifice… ») : y jouer sans l'avoir
  lu avantagerait le deck qui la porte, le moteur ne la joue donc pas.

« Complète » dit ce que le moteur *lit* ; les lots ont chacun joué leurs cartes, mais pas les 33 000 une à une.

## Sur l'ensemble des cartes

|  | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| **Toutes les cartes** | 34 483 | 33 596 (97,4 %) | 606 (1,8 %) | 281 (0,8 %) |

### Depuis la mesure précédente

| Mesure | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| 25 novembre 2026, après le lot F109 | 34 482 | 30 677 (89,0 %) | 2 445 (7,1 %) | 1 360 (3,9 %) |
| 23 décembre 2026, après le lot F354 | 34 483 | 33 596 (97,4 %) | 606 (1,8 %) | 281 (0,8 %) |

### Par type de carte (un terrain d'abord, une créature ensuite, puis le premier type qui s'applique)

| Type | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| Creature | 18 998 | 18 754 (98,7 %) | 184 (1,0 %) | 60 (0,3 %) |
| Instant | 3 829 | 3 788 (98,9 %) | 5 (0,1 %) | 36 (0,9 %) |
| Sorcery | 3 583 | 3 527 (98,4 %) | 1 (0,0 %) | 55 (1,5 %) |
| Artifact | 2 545 | 2 444 (96,0 %) | 91 (3,6 %) | 10 (0,4 %) |
| Enchantment | 3 499 | 3 453 (98,7 %) | 30 (0,9 %) | 16 (0,5 %) |
| Land | 1 201 | 1 201 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Planeswalker | 337 | 330 (97,9 %) | 7 (2,1 %) | 0 (0,0 %) |
| Battle | 37 | 36 (97,3 %) | 1 (2,7 %) | 0 (0,0 %) |
| Autres (Scheme, Plane, Vanguard, Attraction, Dungeon, Conspiracy…) | 454 | 63 (13,9 %) | 287 (63,2 %) | 104 (22,9 %) |

### Par structure

| Structure | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| Une face | 33 565 | 32 699 (97,4 %) | 586 (1,7 %) | 280 (0,8 %) |
| Plusieurs faces (transformables, modales, aventures…) | 918 | 897 (97,7 %) | 20 (2,2 %) | 1 (0,1 %) |
| Légendaires | 4 638 | 4 541 (97,9 %) | 67 (1,4 %) | 30 (0,6 %) |
| Non légendaires | 29 845 | 29 055 (97,4 %) | 539 (1,8 %) | 251 (0,8 %) |

### Par longueur du script (nombre de lignes de capacités, déclencheurs, statiques, remplacements et mots-clés)

| Script | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| 0–1 ligne | 14 672 | 14 253 (97,1 %) | 283 (1,9 %) | 136 (0,9 %) |
| 2–3 lignes | 17 997 | 17 582 (97,7 %) | 285 (1,6 %) | 130 (0,7 %) |
| 4–6 lignes | 1 738 | 1 690 (97,2 %) | 33 (1,9 %) | 15 (0,9 %) |
| 7 lignes ou plus | 76 | 71 (93,4 %) | 5 (6,6 %) | 0 (0,0 %) |

## Sur les cartes d'EDHREC

Les cartes des pages des cent premiers commandants de l'année (`json.edhrec.com`, relevées le 23 décembre 2026) : 7 360 cartes distinctes, toutes
retrouvées par leur nom parmi les scripts de Forge. Le classement a bougé depuis la mesure de novembre (7 336 cartes) : les deux listes se
recoupent largement, sans être identiques.

|  | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| **Cartes d'EDHREC** | 7 360 | 7 341 (99,7 %) | 12 (0,2 %) | 7 (0,1 %) |
| Le reste du pool Forge | 27 123 | 26 255 (96,8 %) | 594 (2,2 %) | 274 (1,0 %) |

Pondérées par le nombre de decks qui les jouent (additionné sur ces cent pages, 179 692 461 places de deck) :
**99,93 %** des places de deck sont tenues par une carte complète, 0,04 % par une partielle, 0,03 % par une injouable.

### Les cartes d'EDHREC, par type

| Type | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| Creature | 3 242 | 3 225 (99,5 %) | 11 (0,3 %) | 6 (0,2 %) |
| Instant | 773 | 773 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Sorcery | 795 | 795 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Artifact | 778 | 777 (99,9 %) | 1 (0,1 %) | 0 (0,0 %) |
| Enchantment | 922 | 921 (99,9 %) | 0 (0,0 %) | 1 (0,1 %) |
| Land | 706 | 706 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Planeswalker | 139 | 139 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Battle | 5 | 5 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |

### Celles d'EDHREC qui ne sont pas complètes, de la plus jouée à la moins jouée

| Carte | État | Ce qui manque |
|---|---|---|
| Opposition Agent | injouable | `param:Continuous.ControlOpponentsSearchingLibrary`, `param:Moved.FoundSearchingLibrary` |
| Gollum, Obsessed Stalker | partielle | `param:Effect.Unique`, `defini:Opponent.HasCardsInCommand_Effect.namedDamaged` |
| Quicksilver Elemental | partielle | `param:Effect.RememberLKI` |
| Deadpool, Trading Card | partielle | `api:ExchangeTextBox` |
| Grell Philosopher | injouable | `param:Continuous.ManaConversion Blue->AnyColor`, `param:Effect.RememberLKI` |
| Gonti, Night Minister | injouable | `param:Dig.ForceReveal`, `param:Dig.DefinedExiler` |
| Gogo, Master of Mimicry | partielle | `param:CopySpellAbility.CantCopy` |
| Tamiyo, Upriser Crowned | injouable | `param:DamageDoneOnce.CheckDefinedPlayer`, `param:DamageDoneOnce.NoResolvingCheck` |
| Nils, Discipline Enforcer | injouable | `param:CantAttackUnless.RememberingAttacker` |
| Master of the Wild Hunt | partielle | `param:DealDamage.DividerOnResolution` |
| "Lifetime" Pass Holder | partielle | `param:RolledDie.RolledToVisitAttractions` |
| Xenosquirrels | partielle | `kw:After you roll a die, you may remove a +1/+1 counter from Xenosquirrels. If you do, increase or decrease the result by 1.` |
| Rebbec, Architect of Ascension | partielle | `param:Continuous.KeywordDefined` |
| Mila, Crafty Companion | partielle | `param:Effect.sVars` |
| Ghostly Dancers | partielle | `param:UnlockDoor.Choices`, `filtre:FullyUnlocked` |
| Deification | injouable | `param:RemoveCounter.Result`, `param:RemoveCounter.IsDamage`, `param:RemoveCounter.ReplaceWith` |
| Chira, All In | injouable | `param:DiscardedAll.Random`, `param:BecomesTargetOnce.ValidCause`, `param:BecomesTargetOnce.Random`, `param:FacesDilemma.Random`, `trig:FlippedCoinOnce`, `param:FlippedCoinOnce.ValidPlayer` |
| Hela, Mistress of Darkness | partielle | `param:LifeLost.ResolvedLimit`, `construction:Vengeance` |
| The Holodeck | partielle | `construction:Continuous` |

## Ce qui manque

391 des 887 cartes non complètes n'ont **qu'un seul élément** inconnu (44,1 %) ; parmi celles d'EDHREC,
10 sur 19.

### Par famille d'élément (nombre de cartes non complètes qui en portent au moins un)

| Famille | Toutes les cartes | Cartes d'EDHREC | Ce que c'est |
|---|---|---|---|
| `param` | 496 | 16 | un paramètre d'effet ou de statique |
| `trig` | 322 | 1 | un déclencheur |
| `construction` | 194 | 2 | une construction refusée |
| `kw` | 103 | 1 | un mot-clé |
| `api` | 101 | 1 | un effet entier |
| `filtre` | 65 | 1 | une propriété de filtre |
| `expr` | 50 | 0 | une quantité calculée |
| `defini` | 28 | 1 | une désignation |
| `repl` | 9 | 0 | un remplacement |
| `kwval` | 8 | 0 | une valeur de mot-clé |
| `cout` | 5 | 0 | un morceau de coût |
| `stat` | 4 | 0 | une statique |

### Par mécanisme (cartes non complètes dont au moins un élément relève du mécanisme)

Un même mécanisme apparaît dans plusieurs lignes de la liste ci-dessous (l'effet, ses paramètres, son déclencheur) : une carte compte
pour un seul mécanisme ici.

| Mécanisme | Toutes les cartes | Cartes d'EDHREC |
|---|---|---|
| Alchemy (MakeCard, Seek, Draft, Empower, Spellbook…) | 26 | 0 |
| Planechase (ChaosEnsues, PlaneswalkedTo, Planar Die) | 176 | 0 |
| Archenemy (SetInMotion, Scheme) | 101 | 0 |
| Un-sets et attractions (Sticker, Contraption, Attraction) | 184 | 1 |
| Conspiracy (Hidden agenda, choix au draft) | 15 | 0 |
| Tout le reste | 385 | 18 |

Les cartes de l'Alchemy, de Planechase, d'Archenemy, de Conspiracy et des Un-sets ne se jouent pas dans un deck Commander classique : elles font
502 des 887 cartes non complètes, et presque rien de celles d'EDHREC.

### Les trente éléments qui bloquent le plus de cartes, toutes cartes confondues

| Élément | Cartes | Exemples |
|---|---|---|
| `trig:ChaosEnsues` | 158 | Academy at Tolaria West ; Agyrem ; Akoum |
| `construction:Continuous` | 87 | Assemble the Rank and Vile ; Bant ; Besieged Viking Village |
| `param:SetInMotion.ValidCard` | 84 | A Display of My Dark Power ; A Premonition of Your Demise ; A Reckoning Approaches |
| `trig:SetInMotion` | 84 | A Display of My Dark Power ; A Premonition of Your Demise ; A Reckoning Approaches |
| `trig:PlaneswalkedTo` | 62 | Agyrem ; Amy's Home ; Antarctic Research Base |
| `param:PlaneswalkedTo.ValidCard` | 57 | Amy's Home ; Antarctic Research Base ; Aretopolis |
| `kw:StickerSheet` | 48 | Ancestral Hot Dog Minotaur ; Carnival Elephant Meteor ; Contortionist Otter Storm |
| `param:CrankContraption.ValidCard` | 45 | Accessories to Murder ; Applied Aeronautics ; Arms Depot |
| `trig:CrankContraption` | 45 | Accessories to Murder ; Applied Aeronautics ; Arms Depot |
| `api:PutSticker` | 36 | _____ _____ _____ Trespasser ; _____ _____ Rocketship ; _____ Balls of Fire |
| `param:PutSticker.Choices` | 24 | Aerialephant ; Ambassador Blorpityblorpboop ; Baaallerina |
| `kw:Visit` | 23 | Balloon Stand ; Bounce Chamber ; Bumper Cars |
| `api:AssembleContraption` | 22 | Aerial Toastmaster ; Chipper Chopper ; Cogmentor |
| `api:Abandon` | 20 | Because I Have Willed It ; Bow to My Command ; Dark Wings Bring Your Downfall |
| `param:PutSticker.Kind` | 17 | _____ _____ _____ Trespasser ; _____ _____ Rocketship ; _____ Balls of Fire |
| `kw:Hidden agenda` | 14 | Adriana's Valor ; Assemble the Rank and Vile ; Brago's Favor |
| `construction:ReduceCost` | 12 | Because I Have Willed It ; Brago's Favor ; Catalyst Stone |
| `param:PlaneswalkedFrom.ValidCard` | 10 | Chaotic Aether ; Ghirapur Grand Prix ; Inys Haen |
| `trig:PlaneswalkedFrom` | 10 | Chaotic Aether ; Ghirapur Grand Prix ; Inys Haen |
| `construction:DamageDone` | 9 | Goblin Bowling Team ; Kessig ; Mishra |
| `construction:Effect` | 9 | Blood of the Martyr ; Frontier Explorer ; March Toward Perfection |
| `construction:ChangesZone` | 8 | Frogkin Kidnapper ; Hama, the Bloodbender ; Lukamina, Moon Druid |
| `construction:Phase` | 7 | Backdraft ; Chaos Moon ; Discord, Lord of Disharmony |
| `param:AssembleContraption.Amount` | 7 | Hard Hat Area ; Incite Insight ; Midlife Upgrade |
| `param:StickerPlaced.ValidPlayer` | 7 | _____ Balls of Fire ; A Good Day to Pie ; Goblin Airbrusher |
| `trig:StickerPlaced` | 7 | _____ Balls of Fire ; A Good Day to Pie ; Goblin Airbrusher |
| `expr:Count$CardStickers` | 6 | _____ _____ _____ Trespasser ; _____ _____ Rocketship ; _____ Balls of Fire |
| `filtre:stickered` | 6 | Big Winner ; Croakid Amphibonaut ; Grabby Tabby |
| `construction:Mana` | 5 | Ice Cauldron ; Jack-o'-Lantern ; Jetfire, Ingenious Scientist |
| `param:RollDice.UseDifferenceBetweenRolls` | 5 | Boomflinger ; Gift Horse ; GO TO JAIL |
