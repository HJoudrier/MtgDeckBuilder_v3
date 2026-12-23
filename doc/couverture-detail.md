# Détail de la couverture : toutes les cartes, et celles d'EDHREC

Document généré par `outils/genCouverture.js` — ne pas l'éditer à la main.

Mesure du 23 décembre 2026 (dépôt Forge au commit `799d9f48`, moteur après le lot F366). Chaque carte est lue avec son script Forge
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
| **Toutes les cartes** | 34 483 | 33 783 (98,0 %) | 498 (1,4 %) | 202 (0,6 %) |

### Depuis la mesure précédente

| Mesure | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| 25 novembre 2026, après le lot F109 | 34 482 | 30 677 (89,0 %) | 2 445 (7,1 %) | 1 360 (3,9 %) |
| 23 décembre 2026, après le lot F366 | 34 483 | 33 783 (98,0 %) | 498 (1,4 %) | 202 (0,6 %) |

### Par type de carte (un terrain d'abord, une créature ensuite, puis le premier type qui s'applique)

| Type | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| Creature | 18 998 | 18 866 (99,3 %) | 105 (0,6 %) | 27 (0,1 %) |
| Instant | 3 829 | 3 805 (99,4 %) | 4 (0,1 %) | 20 (0,5 %) |
| Sorcery | 3 583 | 3 549 (99,1 %) | 1 (0,0 %) | 33 (0,9 %) |
| Artifact | 2 545 | 2 457 (96,5 %) | 81 (3,2 %) | 7 (0,3 %) |
| Enchantment | 3 499 | 3 472 (99,2 %) | 16 (0,5 %) | 11 (0,3 %) |
| Land | 1 201 | 1 201 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Planeswalker | 337 | 333 (98,8 %) | 4 (1,2 %) | 0 (0,0 %) |
| Battle | 37 | 36 (97,3 %) | 1 (2,7 %) | 0 (0,0 %) |
| Autres (Scheme, Plane, Vanguard, Attraction, Dungeon, Conspiracy…) | 454 | 64 (14,1 %) | 286 (63,0 %) | 104 (22,9 %) |

### Par structure

| Structure | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| Une face | 33 565 | 32 873 (97,9 %) | 491 (1,5 %) | 201 (0,6 %) |
| Plusieurs faces (transformables, modales, aventures…) | 918 | 910 (99,1 %) | 7 (0,8 %) | 1 (0,1 %) |
| Légendaires | 4 638 | 4 599 (99,2 %) | 28 (0,6 %) | 11 (0,2 %) |
| Non légendaires | 29 845 | 29 184 (97,8 %) | 470 (1,6 %) | 191 (0,6 %) |

### Par longueur du script (nombre de lignes de capacités, déclencheurs, statiques, remplacements et mots-clés)

| Script | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| 0–1 ligne | 14 672 | 14 333 (97,7 %) | 249 (1,7 %) | 90 (0,6 %) |
| 2–3 lignes | 17 997 | 17 669 (98,2 %) | 228 (1,3 %) | 100 (0,6 %) |
| 4–6 lignes | 1 738 | 1 707 (98,2 %) | 19 (1,1 %) | 12 (0,7 %) |
| 7 lignes ou plus | 76 | 74 (97,4 %) | 2 (2,6 %) | 0 (0,0 %) |

## Sur les cartes d'EDHREC

Les cartes des pages des cent premiers commandants de l'année (`json.edhrec.com`, relevées le 23 décembre 2026) : 7 360 cartes distinctes, toutes
retrouvées par leur nom parmi les scripts de Forge. Le classement a bougé depuis la mesure de novembre (7 336 cartes) : les deux listes se
recoupent largement, sans être identiques.

|  | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| **Cartes d'EDHREC** | 7 360 | 7 356 (99,9 %) | 3 (0,0 %) | 1 (0,0 %) |
| Le reste du pool Forge | 27 123 | 26 427 (97,4 %) | 495 (1,8 %) | 201 (0,7 %) |

Pondérées par le nombre de decks qui les jouent (additionné sur ces cent pages, 179 692 461 places de deck) :
**99,99 %** des places de deck sont tenues par une carte complète, 0,01 % par une partielle, 0,00 % par une injouable.

### Les cartes d'EDHREC, par type

| Type | Cartes | Complètes | Partielles | Injouables |
|---|---|---|---|---|
| Creature | 3 242 | 3 238 (99,9 %) | 3 (0,1 %) | 1 (0,0 %) |
| Instant | 773 | 773 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Sorcery | 795 | 795 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Artifact | 778 | 778 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Enchantment | 922 | 922 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Land | 706 | 706 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Planeswalker | 139 | 139 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |
| Battle | 5 | 5 (100,0 %) | 0 (0,0 %) | 0 (0,0 %) |

### Celles d'EDHREC qui ne sont pas complètes, de la plus jouée à la moins jouée

| Carte | État | Ce qui manque |
|---|---|---|
| Deadpool, Trading Card | partielle | `api:ExchangeTextBox` |
| "Lifetime" Pass Holder | partielle | `param:RolledDie.RolledToVisitAttractions` |
| Xenosquirrels | partielle | `kw:After you roll a die, you may remove a +1/+1 counter from Xenosquirrels. If you do, increase or decrease the result by 1.` |
| Chira, All In | injouable | `param:DiscardedAll.Random`, `param:BecomesTargetOnce.ValidCause`, `param:BecomesTargetOnce.Random`, `param:FacesDilemma.Random`, `trig:FlippedCoinOnce`, `param:FlippedCoinOnce.ValidPlayer` |

## Ce qui manque

258 des 700 cartes non complètes n'ont **qu'un seul élément** inconnu (36,9 %) ; parmi celles d'EDHREC,
3 sur 4.

### Par famille d'élément (nombre de cartes non complètes qui en portent au moins un)

| Famille | Toutes les cartes | Cartes d'EDHREC | Ce que c'est |
|---|---|---|---|
| `param` | 385 | 2 | un paramètre d'effet ou de statique |
| `trig` | 321 | 1 | un déclencheur |
| `construction` | 130 | 0 | une construction refusée |
| `api` | 101 | 1 | un effet entier |
| `kw` | 101 | 1 | un mot-clé |
| `filtre` | 48 | 0 | une propriété de filtre |
| `expr` | 40 | 0 | une quantité calculée |
| `defini` | 22 | 0 | une désignation |
| `repl` | 9 | 0 | un remplacement |
| `kwval` | 5 | 0 | une valeur de mot-clé |
| `cout` | 4 | 0 | un morceau de coût |
| `stat` | 4 | 0 | une statique |

### Par mécanisme (cartes non complètes dont au moins un élément relève du mécanisme)

Un même mécanisme apparaît dans plusieurs lignes de la liste ci-dessous (l'effet, ses paramètres, son déclencheur) : une carte compte
pour un seul mécanisme ici.

| Mécanisme | Toutes les cartes | Cartes d'EDHREC |
|---|---|---|
| Alchemy (MakeCard, Seek, Draft, Empower, Spellbook…) | 25 | 0 |
| Planechase (ChaosEnsues, PlaneswalkedTo, Planar Die) | 176 | 0 |
| Archenemy (SetInMotion, Scheme) | 101 | 0 |
| Un-sets et attractions (Sticker, Contraption, Attraction) | 184 | 1 |
| Conspiracy (Hidden agenda, choix au draft) | 15 | 0 |
| Tout le reste | 199 | 3 |

Les cartes de l'Alchemy, de Planechase, d'Archenemy, de Conspiracy et des Un-sets ne se jouent pas dans un deck Commander classique : elles font
501 des 700 cartes non complètes, et presque rien de celles d'EDHREC.

### Les trente éléments qui bloquent le plus de cartes, toutes cartes confondues

| Élément | Cartes | Exemples |
|---|---|---|
| `trig:ChaosEnsues` | 158 | Academy at Tolaria West ; Agyrem ; Akoum |
| `param:SetInMotion.ValidCard` | 84 | A Display of My Dark Power ; A Premonition of Your Demise ; A Reckoning Approaches |
| `trig:SetInMotion` | 84 | A Display of My Dark Power ; A Premonition of Your Demise ; A Reckoning Approaches |
| `construction:Continuous` | 79 | Assemble the Rank and Vile ; Bant ; Besieged Viking Village |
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
| `construction:ReduceCost` | 10 | Because I Have Willed It ; Brago's Favor ; Esper |
| `param:PlaneswalkedFrom.ValidCard` | 10 | Chaotic Aether ; Ghirapur Grand Prix ; Inys Haen |
| `trig:PlaneswalkedFrom` | 10 | Chaotic Aether ; Ghirapur Grand Prix ; Inys Haen |
| `param:AssembleContraption.Amount` | 7 | Hard Hat Area ; Incite Insight ; Midlife Upgrade |
| `param:StickerPlaced.ValidPlayer` | 7 | _____ Balls of Fire ; A Good Day to Pie ; Goblin Airbrusher |
| `trig:StickerPlaced` | 7 | _____ Balls of Fire ; A Good Day to Pie ; Goblin Airbrusher |
| `expr:Count$CardStickers` | 6 | _____ _____ _____ Trespasser ; _____ _____ Rocketship ; _____ Balls of Fire |
| `filtre:stickered` | 6 | Big Winner ; Croakid Amphibonaut ; Grabby Tabby |
| `construction:DamageDone` | 5 | Kessig ; Mishra ; Nothing Can Stop Me Now |
| `param:RollDice.UseDifferenceBetweenRolls` | 5 | Boomflinger ; Gift Horse ; GO TO JAIL |
| `param:StickerPlaced.StickerKind` | 5 | A Good Day to Pie ; Goblin Airbrusher ; Tusk and Whiskers |
| `param:StickerPlaced.ValidCard` | 5 | _____ Balls of Fire ; A Good Day to Pie ; Make a _____ Splash |
| `trig:NewGame` | 5 | Elvish Champion Avatar ; Ink-Eyes, Servant of Oni Avatar ; Maralen of the Mornsong Avatar |
| `trig:PlanarDice` | 5 | P-No Way Out ; Pompeii ; Stairs to Infinity |
