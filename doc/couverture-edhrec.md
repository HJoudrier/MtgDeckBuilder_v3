# Cartes d'EDHREC que le moteur ne joue pas encore entièrement

Mesure du 25 novembre 2026, sur 7 336 cartes distinctes : celles des pages des cent premiers commandants de
l'année chez EDHREC (`json.edhrec.com`), chacune lue avec son script Forge (dépôt cloné au commit `3e1fa4ed`) et
sa couverture calculée par le moteur lui-même (`definitionForge()`). Le poids d'une carte est le nombre de decks qui la
jouent, additionné sur ces cent pages : il classe, il ne mesure pas une part de marché.

| | au départ (lot F60) | au 18 novembre | 24 novembre, avant le lot F83 | 25 novembre (lots F83 à F109) | aujourd'hui (lots F110 à F119) |
|---|---|---|---|---|---|
| complètes | 6063 | 6611 | 6552 | 7103 | **7245** |
| partielles (une partie du texte est jouée) | 830 | 486 | 503 | 174 | 69 |
| injouables (le sort ou une contrepartie manque) | 484 | 280 | 281 | 59 | 22 |

Le banc a été reconstruit pour la mesure du 24 novembre : la liste des cartes diffère de quelques unités de celle du 18
(7 336 contre 7 379 — des commandants ont bougé dans le classement), et les cartes sont lues sans catalogue, depuis leur seul
script. Les deux mesures se comparent donc à quelques cartes près ; seule la dernière colonne se compare à l'avant-dernière
exactement : même banc, mêmes cartes, 551 cartes de plus complètes. La mesure du 7 décembre, après les lots F110 à F119, relit les
mêmes 7 336 cartes avec le même script Forge : 142 cartes de plus complètes, aucune qui recule. Les deux listes qui suivent
ne portent plus que les 91 cartes restantes ; leur ordre est celui de la mesure du 25 novembre (le poids des decks n'a pas été recalculé).

## Ce qui manque le plus

Les éléments que le moteur ne sait pas lire, par poids décroissant (nombre de cartes entre parenthèses).

| Élément | Cartes | Exemples |
|---|---|---|
| `param:MoveCounter.ValidDefined` | 1 | Forgotten Ancient |
| `param:AddPhase.ExtraPhaseDelayedTrigger` | 2 | Moraug, Fury of Akoum, Bumi, Unleashed |
| `param:AddPhase.ExtraPhaseDelayedTriggerExecute` | 2 | Moraug, Fury of Akoum, Bumi, Unleashed |
| `api:ExchangeLifeVariant` | 2 | Tree of Redemption, Tree of Perdition |
| `param:ExchangeLifeVariant.Mode` | 2 | Tree of Redemption, Tree of Perdition |
| `construction:Continuous` | 4 | Sliver Gravemother, Fallaji Wayfarer, Brokkos, Apex of Forever |
| `kw:Mutate` | 3 | Nethroi, Apex of Death, Gemrazer, Brokkos, Apex of Forever |
| `defini:ReplacedNewCard.Creature` | 1 | Spark Double |
| `defini:ReplacedNewCard.Planeswalker` | 1 | Spark Double |
| `param:ReduceCost.IgnoreGeneric` | 1 | Morophon, the Boundless |
| `expr:Count$CardNumAttacksThisTurn` | 1 | Moraug, Fury of Akoum |
| `param:Continuous.ManaConversion` | 2 | Drana and Linvala, Grell Philosopher |
| `trig:Mutates` | 2 | Nethroi, Apex of Death, Gemrazer |
| `param:Mutates.ValidCard` | 2 | Nethroi, Apex of Death, Gemrazer |
| `construction:TapsForMana` | 1 | Treasure Nabber |
| `construction:ETBReplacement` | 1 | Serra's Emissary |
| `stat:CantBlockUnless` | 1 | Archangel of Tithes |
| `param:CantBlockUnless.ValidCard` | 1 | Archangel of Tithes |
| `param:Continuous.ControlOpponentsSearchingLibrary` | 1 | Opposition Agent |
| `param:Moved.FoundSearchingLibrary` | 1 | Opposition Agent |
| `param:Effect.RememberLKI` | 2 | Quicksilver Elemental, Grell Philosopher |
| `param:ChangesZone.NotThisAbility` | 1 | Kodama of the East Tree |
| `param:ChoosePlayer.RememberChosen` | 2 | Gluntch, the Bestower, Sower of Discord |
| `param:Manifest.Choices` | 1 | Kozilek, the Broken Reality |
| `param:Manifest.ChoiceZone` | 1 | Kozilek, the Broken Reality |
| `param:Draw.Activator` | 2 | Oft-Nabbed Goat, Xantcha, Sleeper Agent |
| `param:Play.ManaConversion` | 1 | Summon: Esper Valigarmanda |
| `param:AddCounter.ValidPlayer` | 1 | Winding Constrictor |
| `expr:Count$NumDamageThisTurn` | 1 | Rith, Liberated Primeval |
| `defini:DiscardedCards` | 1 | Kogla and Yidaro |
| `construction:CreateToken` | 1 | Jinnie Fay, Jetmir's Second |
| `construction:Moved` | 2 | Corrupted Shapeshifter, Xantcha, Sleeper Agent |
| `param:Effect.Unique` | 1 | Gollum, Obsessed Stalker |
| `defini:Opponent.HasCardsInCommand_Effect.namedDamaged` | 1 | Gollum, Obsessed Stalker |
| `construction:ChangesZone` | 2 | Firion, Wild Rose Warrior, Tide Shaper |
| `param:RollDice.RememberHighestPlayer` | 1 | Chaos Dragon |
| `param:AnimateAll.XMin` | 1 | Katara, Water Tribe's Hope |
| `repl:Transform` | 2 | Sephiroth, Fabled SOLDIER, Zenos yae Galvus |
| `param:Transform.ValidCard` | 2 | Sephiroth, Fabled SOLDIER, Zenos yae Galvus |
| `param:Transform.ReplaceWith` | 2 | Sephiroth, Fabled SOLDIER, Zenos yae Galvus |
| `param:MoveCounter.RememberPut` | 1 | Goldberry, River-Daughter |
| `param:MoveCounter.NonZero` | 1 | Goldberry, River-Daughter |
| `defini:Spawner>TriggeredDefendingPlayer` | 1 | Auron, Venerated Guardian |
| `param:RepeatEach.RepeatTypesFrom` | 1 | Atraxa, Grand Unifier |
| `stat:CanAdapt` | 1 | Biomancer's Familiar |
| `param:CanAdapt.ValidCard` | 1 | Biomancer's Familiar |
| `trig:Adapt` | 1 | Biomancer's Familiar |
| `param:Adapt.ValidCard` | 1 | Biomancer's Familiar |
| `param:Adapt.Static` | 1 | Biomancer's Familiar |
| `api:ExchangeTextBox` | 1 | Deadpool, Trading Card |
| `param:Continuous.ReplaceGraveyard` | 1 | Kess, Dissident Mage |
| `param:Continuous.MayPlayWithFlash` | 1 | Azula, Cunning Usurper |
| `param:AbilityTriggered.ValidDestination` | 1 | Aboleth Spawn |
| `cout:Mana` | 1 | Tranquil Frillback |
| `param:ImmediateTrigger.Announce` | 1 | Tranquil Frillback |
| `param:ImmediateTrigger.AnnounceMax` | 1 | Tranquil Frillback |
| `param:Panharmonicon.ValidSource` | 1 | Felix Five-Boots |
| `param:Panharmonicon.CombatDamage` | 1 | Felix Five-Boots |
| `param:Panharmonicon.ValidTarget` | 1 | Felix Five-Boots |
| `param:LandPlayed.ValidSA` | 1 | Serra Paragon |
| `construction:RaiseCost` | 1 | Carth the Lion |
| `param:ImmediateTrigger.XColor` | 1 | Leyline Tyrant |
| `param:ImmediateTrigger.XAnnounceTitle` | 1 | Leyline Tyrant |
| `param:CopySpellAbility.AddTypes` | 1 | Tawnos, the Toymaker |
| `construction:AlternativeCost` | 1 | Squee, Dubious Monarch |
| `defini:ExiledCards` | 2 | Jhoira of the Ghitu, Conspiracy Theorist |
| `defini:ExiledCards.withoutSuspend` | 1 | Jhoira of the Ghitu |
| `param:Dig.ForceReveal` | 1 | Gonti, Night Minister |
| `param:Dig.DefinedExiler` | 1 | Gonti, Night Minister |
| `param:DamageDoneOnce.ActiveZones` | 1 | Sower of Discord |
| `filtre:NonChosenPlayer` | 1 | Sower of Discord |
| `param:CopySpellAbility.CantCopy` | 1 | Gogo, Master of Mimicry |
| `construction:Animate` | 1 | Tam, Mindful First-Year |
| `repl:TurnFaceUp` | 1 | Hooded Hydra |
| `param:TurnFaceUp.ReplaceWith` | 1 | Hooded Hydra |
| `param:TurnFaceUp.ActiveZones` | 1 | Hooded Hydra |
| `defini:CardController` | 1 | Xantcha, Sleeper Agent |
| `trig:DamagePreventedOnce` | 1 | Selfless Squire |
| `param:DamagePreventedOnce.ValidTarget` | 1 | Selfless Squire |
| `param:LifeReduced.Monarch` | 1 | Archon of Coronation |
| `param:LifeReduced.Layer` | 1 | Archon of Coronation |
| `expr:Count$TypesSharedWith` | 1 | Cemetery Prowler |
| `param:ChooseCard.WithDifferentPowers` | 1 | Sigarda's Vanguard |
| `param:Mana.CombatMana` | 1 | Avatar Roku, Firebender |
| `param:ChangeZone.Exactly` | 1 | Burning-Rune Demon |
| `repl:DrawCards` | 1 | Alms Collector |
| `param:DrawCards.ActiveZones` | 1 | Alms Collector |
| `param:DrawCards.ValidPlayer` | 1 | Alms Collector |
| `param:DrawCards.Number` | 1 | Alms Collector |
| `param:DrawCards.ReplaceWith` | 1 | Alms Collector |
| `construction:DamageDoneOnce` | 1 | Orochi Soul-Reaver |
| `param:RollDice.ETB` | 1 | Neverwinter Hydra |
| `param:PumpAll.SharedKeywordsZone` | 1 | Odric, Lunarch Marshal |
| `param:PumpAll.SharedRestrictions` | 1 | Odric, Lunarch Marshal |
| `param:Continuous.AddReplacementEffect` | 1 | Pulmonic Sliver |
| `param:Continuous.AdditionalOptionalVote` | 1 | Tivit, Seller of Secrets |
| `param:PutCounter.TriggeredCounterMap` | 1 | Aragorn, Company Leader |
| `param:PutCounter.CounterMapValues` | 1 | Aragorn, Company Leader |
| `construction:Effect` | 1 | Urianger Augurelt |
| `construction:DigUntil` | 1 | Strago and Relm |
| `param:OptionalCost.Activator` | 1 | Defiler of Vigor |
| `param:OptionalCost.ReduceColor` | 1 | Defiler of Vigor |
| `param:PutCounter.Activator` | 1 | Capricopian |
| `param:ChoosePlayer.ChooseSubAbility` | 1 | Territorial Hellkite |
| `param:ChoosePlayer.CantChooseSubAbility` | 1 | Territorial Hellkite |
| `expr:TriggeredCard$TotalDamageThisTurn` | 1 | Grothama, All-Devouring |
| `param:RepeatEach.OptionPrompt` | 1 | Deceiver of Form |
| `construction:PutCounter` | 1 | Shelob, Dread Weaver |
| `defini:Exiled` | 1 | Osgir, the Reconstructor |
| `param:RaiseCost.AffectedZone` | 1 | Lightstall Inquisitor |
| `param:Moved.ValidCause=LandAbility.MayPlaySource` | 1 | Lightstall Inquisitor |
| `filtre:MayPlaySource` | 1 | Lightstall Inquisitor |
| `param:TapAll.RememberTapped` | 1 | Master of the Wild Hunt |
| `param:DealDamage.DividerOnResolution` | 1 | Master of the Wild Hunt |
| `expr:Remembered$CardCounters` | 1 | Nils, Discipline Enforcer |
| `param:CantAttackUnless.RememberingAttacker` | 1 | Nils, Discipline Enforcer |
| `param:CopySpellAbility.DefinedTarget` | 1 | Ivy, Gleeful Spellthief |
| `param:ChangeZone.AnyNumber` | 1 | Rampant Frogantua |
| `expr:PlayerCountHasLost$Amount` | 1 | Rampant Frogantua |
| `param:AbilityCast.ValidSAonCard` | 1 | Avalanche of Sector 7 |
| `param:Drawn.ForReveal` | 1 | Keranos, God of Storms |
| `stat:PlotZone` | 1 | Fblthp, Lost on the Range |
| `param:PlotZone.ValidCard` | 1 | Fblthp, Lost on the Range |
| `construction:SpellCast` | 1 | Judith, Carnage Connoisseur |

## Les cartes, de la plus jouée à la moins jouée

`P` : partielle, `I` : injouable. Les éléments cités sont ceux que le moteur ne sait pas lire ; une carte à
un seul élément est celle que le prochain lot rendra complète.

| | Carte | Ce qui manque |
|---|---|---|
| P | Forgotten Ancient | `param:MoveCounter.ValidDefined` |
| P | Spark Double | `defini:ReplacedNewCard.Creature`, `defini:ReplacedNewCard.Planeswalker` |
| I | Morophon, the Boundless | `param:ReduceCost.IgnoreGeneric` |
| P | Moraug, Fury of Akoum | `param:AddPhase.ExtraPhaseDelayedTrigger`, `param:AddPhase.ExtraPhaseDelayedTriggerExecute`, `expr:Count$CardNumAttacksThisTurn` |
| P | Bumi, Unleashed | `param:AddPhase.ExtraPhaseDelayedTrigger`, `param:AddPhase.ExtraPhaseDelayedTriggerExecute` |
| P | Treasure Nabber | `construction:TapsForMana` |
| P | Tree of Redemption | `api:ExchangeLifeVariant`, `param:ExchangeLifeVariant.Mode` |
| P | Serra's Emissary | `construction:ETBReplacement` |
| P | Drana and Linvala | `param:Continuous.ManaConversion` |
| P | Tree of Perdition | `api:ExchangeLifeVariant`, `param:ExchangeLifeVariant.Mode` |
| I | Archangel of Tithes | `stat:CantBlockUnless`, `param:CantBlockUnless.ValidCard` |
| I | Opposition Agent | `param:Continuous.ControlOpponentsSearchingLibrary`, `param:Moved.FoundSearchingLibrary` |
| P | Kodama of the East Tree | `param:ChangesZone.NotThisAbility` |
| P | Kozilek, the Broken Reality | `param:Manifest.Choices`, `param:Manifest.ChoiceZone` |
| P | Summon: Esper Valigarmanda | `param:Play.ManaConversion` |
| I | Winding Constrictor | `param:AddCounter.ValidPlayer` |
| P | Rith, Liberated Primeval | `expr:Count$NumDamageThisTurn` |
| P | Kogla and Yidaro | `defini:DiscardedCards` |
| I | Jinnie Fay, Jetmir's Second | `construction:CreateToken` |
| P | Gollum, Obsessed Stalker | `param:Effect.Unique`, `defini:Opponent.HasCardsInCommand_Effect.namedDamaged` |
| I | Chaos Dragon | `param:RollDice.RememberHighestPlayer` |
| P | Quicksilver Elemental | `param:Effect.RememberLKI` |
| P | Katara, Water Tribe's Hope | `param:AnimateAll.XMin` |
| P | Gluntch, the Bestower | `param:ChoosePlayer.RememberChosen` |
| P | Goldberry, River-Daughter | `param:MoveCounter.RememberPut`, `param:MoveCounter.NonZero` |
| P | Auron, Venerated Guardian | `defini:Spawner>TriggeredDefendingPlayer` |
| P | Atraxa, Grand Unifier | `param:RepeatEach.RepeatTypesFrom` |
| P | Biomancer's Familiar | `stat:CanAdapt`, `param:CanAdapt.ValidCard`, `trig:Adapt`, `param:Adapt.ValidCard`, `param:Adapt.Static` |
| P | Oft-Nabbed Goat | `param:Draw.Activator` |
| P | Deadpool, Trading Card | `api:ExchangeTextBox` |
| P | Kess, Dissident Mage | `param:Continuous.ReplaceGraveyard` |
| P | Azula, Cunning Usurper | `param:Continuous.MayPlayWithFlash` |
| P | Aboleth Spawn | `param:AbilityTriggered.ValidDestination` |
| I | Tranquil Frillback | `cout:Mana`, `param:ImmediateTrigger.Announce`, `param:ImmediateTrigger.AnnounceMax` |
| P | Sephiroth, Fabled SOLDIER | `repl:Transform`, `param:Transform.ValidCard`, `param:Transform.ReplaceWith` |
| I | Firion, Wild Rose Warrior | `construction:ChangesZone` |
| P | Felix Five-Boots | `param:Panharmonicon.ValidSource`, `param:Panharmonicon.CombatDamage`, `param:Panharmonicon.ValidTarget` |
| P | Serra Paragon | `param:LandPlayed.ValidSA` |
| P | Sliver Gravemother | `construction:Continuous` |
| I | Grell Philosopher | `param:Continuous.ManaConversion`, `param:Effect.RememberLKI` |
| P | Carth the Lion | `construction:RaiseCost` |
| I | Leyline Tyrant | `param:ImmediateTrigger.XColor`, `param:ImmediateTrigger.XAnnounceTitle` |
| P | Tawnos, the Toymaker | `param:CopySpellAbility.AddTypes` |
| P | Squee, Dubious Monarch | `construction:AlternativeCost` |
| I | Corrupted Shapeshifter | `construction:Moved` |
| P | Jhoira of the Ghitu | `defini:ExiledCards`, `defini:ExiledCards.withoutSuspend` |
| I | Gonti, Night Minister | `param:Dig.ForceReveal`, `param:Dig.DefinedExiler` |
| P | Sower of Discord | `param:DamageDoneOnce.ActiveZones`, `param:ChoosePlayer.RememberChosen`, `filtre:NonChosenPlayer` |
| P | Gogo, Master of Mimicry | `param:CopySpellAbility.CantCopy` |
| P | Tam, Mindful First-Year | `construction:Animate` |
| I | Hooded Hydra | `repl:TurnFaceUp`, `param:TurnFaceUp.ReplaceWith`, `param:TurnFaceUp.ActiveZones` |
| I | Xantcha, Sleeper Agent | `param:Draw.Activator`, `defini:CardController`, `construction:Moved` |
| P | Selfless Squire | `trig:DamagePreventedOnce`, `param:DamagePreventedOnce.ValidTarget` |
| I | Archon of Coronation | `param:LifeReduced.Monarch`, `param:LifeReduced.Layer` |
| P | Cemetery Prowler | `expr:Count$TypesSharedWith` |
| P | Fallaji Wayfarer | `construction:Continuous` |
| P | Sigarda's Vanguard | `param:ChooseCard.WithDifferentPowers` |
| P | Avatar Roku, Firebender | `param:Mana.CombatMana` |
| P | Burning-Rune Demon | `param:ChangeZone.Exactly` |
| I | Alms Collector | `repl:DrawCards`, `param:DrawCards.ActiveZones`, `param:DrawCards.ValidPlayer`, `param:DrawCards.Number`, `param:DrawCards.ReplaceWith` |
| I | Orochi Soul-Reaver | `construction:DamageDoneOnce` |
| P | Neverwinter Hydra | `param:RollDice.ETB` |
| P | Odric, Lunarch Marshal | `param:PumpAll.SharedKeywordsZone`, `param:PumpAll.SharedRestrictions` |
| P | Nethroi, Apex of Death | `trig:Mutates`, `param:Mutates.ValidCard`, `kw:Mutate` |
| P | Pulmonic Sliver | `param:Continuous.AddReplacementEffect` |
| P | Tivit, Seller of Secrets | `param:Continuous.AdditionalOptionalVote` |
| P | Aragorn, Company Leader | `param:PutCounter.TriggeredCounterMap`, `param:PutCounter.CounterMapValues` |
| P | Urianger Augurelt | `construction:Effect` |
| P | Strago and Relm | `construction:DigUntil` |
| P | Gemrazer | `trig:Mutates`, `param:Mutates.ValidCard`, `kw:Mutate` |
| I | Defiler of Vigor | `param:OptionalCost.Activator`, `param:OptionalCost.ReduceColor` |
| P | Capricopian | `param:PutCounter.Activator` |
| I | Territorial Hellkite | `param:ChoosePlayer.ChooseSubAbility`, `param:ChoosePlayer.CantChooseSubAbility` |
| P | Brokkos, Apex of Forever | `construction:Continuous`, `kw:Mutate` |
| P | Grothama, All-Devouring | `expr:TriggeredCard$TotalDamageThisTurn` |
| P | Sabin, Master Monk | `construction:Continuous` |
| I | Conspiracy Theorist | `defini:ExiledCards` |
| P | Tide Shaper | `construction:ChangesZone` |
| P | Deceiver of Form | `param:RepeatEach.OptionPrompt` |
| P | Zenos yae Galvus | `repl:Transform`, `param:Transform.ValidCard`, `param:Transform.ReplaceWith` |
| P | Shelob, Dread Weaver | `construction:PutCounter` |
| P | Osgir, the Reconstructor | `defini:Exiled` |
| P | Lightstall Inquisitor | `param:RaiseCost.AffectedZone`, `param:Moved.ValidCause=LandAbility.MayPlaySource`, `filtre:MayPlaySource` |
| P | Master of the Wild Hunt | `param:TapAll.RememberTapped`, `param:DealDamage.DividerOnResolution` |
| I | Nils, Discipline Enforcer | `expr:Remembered$CardCounters`, `param:CantAttackUnless.RememberingAttacker` |
| P | Ivy, Gleeful Spellthief | `param:CopySpellAbility.DefinedTarget` |
| P | Rampant Frogantua | `param:ChangeZone.AnyNumber`, `expr:PlayerCountHasLost$Amount` |
| I | Avalanche of Sector 7 | `param:AbilityCast.ValidSAonCard` |
| P | Keranos, God of Storms | `param:Drawn.ForReveal` |
| P | Fblthp, Lost on the Range | `stat:PlotZone`, `param:PlotZone.ValidCard` |
| P | Judith, Carnage Connoisseur | `construction:SpellCast` |
