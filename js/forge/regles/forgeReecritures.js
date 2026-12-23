/* =====================================================================
   js/forge/regles/forgeReecritures.js — Deux façons d'écrire la même chose

   Lots F322 et suivants. Forge dit parfois d'une façon à lui ce que le
   moteur sait déjà faire sous une autre forme : « tap all lands its
   controller controls » s'écrit `TriggeredCard.sharesControllerWith+Land`
   sur une seule carte, et `Land.ControlledBy TriggeredCardController`
   partout ailleurs. Plutôt qu'un cas de plus dans le jeu, le script est
   réécrit à la lecture.

   Une réécriture ne vaut que si les deux textes disent exactement la même
   chose : elle ne simplifie rien et n'enlève aucune condition.
   ===================================================================== */

/* `[motif, remplacement]`, appliqués dans l'ordre au texte entier. */
const FORGE_REECRITURES = [
  /* Lavabrink Floodgates : « may » s'adresse au joueur désigné. */
  [/(DB\$ AddOrRemoveCounter \|.*DefinedPlayer\$ (\w+) \|.*)Optional\$ True/, '$1OptionalDecider$$ $2'],
  /* Kodama of the Center Tree : « has soulshift X », X compté par la statique. */
  [/^S:Mode\$ Continuous \| AffectedDefined\$ Self \| AddKeyword\$ Soulshift:N \| CalcKeywordN\$ X \|.*$/m, 'K:Soulshift:X'],
  /* Mana Web, Faces of the Past : la comparaison portée par la carte déclenchante se dit de l'objet comparé. */
  [/ValidCards\$ TriggeredCard\.canProduceSameManaTypeWith\+Land \| Defined\$ TriggeredCardController/, 'ValidCards$$ Land.ControlledBy TriggeredCardController+canProduceSameManaTypeWith TriggeredCard'],
  [/ValidCards\$ TriggeredCard\.sharesCreatureTypeWith\b/, 'ValidCards$$ Creature.sharesCreatureTypeWith TriggeredCard'],
  /* Shaman's Trance : le mot-clé se dit comme n'importe quelle permission de jouer d'un cimetière. */
  [/Affected\$ You \| AddKeyword\$ Shaman's Trance/, 'Affected$$ Card.YouDontOwn | AffectedZone$$ Graveyard | MayPlay$$ True'],
  /* Tectonic Instability, Reincarnation : le contrôleur et le propriétaire de la carte déclenchante. */
  [/TriggeredCard\.sharesControllerWith\+Land/g, 'Land.ControlledBy TriggeredCardController'],
  [/sharesOwnerWith TriggeredCard\b/g, 'OwnedBy TriggeredCardOwner'],
  /* Thought Prison : la carte empreinte est la seule que la source ait exilée. */
  [/(SharesCMCWith|SharesColorWith) Imprinted\.ExiledWithSource/g, '$1 Imprinted'],
  /* Firestorm : X est le nombre de cibles prises, au plus une par carte à défausser (js/forge/cartes/forgeRaresF.js). */
  [/^(A:SP\$ DealDamage \| Cost\$ R Discard<X\/Card> \|.*)TargetMax\$ MaxTargets/m, '$1TargetMax$$ Count$$InYourHand | XParCible$$ True'],
  [/^SVar:X:TargetedObjects\$Amount$(?=[^]*SVar:MaxTargets:)/m, 'SVar:X:Count$$xPaid'],
  /* Fireball, Officious Interrogation : « for each target beyond the first » est la règle de Strive. */
  [/^S:Mode\$ RaiseCost \| ValidCard\$ Card\.Self \| Type\$ Spell \| Amount\$ IncreaseCost \| Relative\$ True \| Cost\$ ([^|]+?) \| EffectZone\$ All \|.*beyond the first.*$/m, 'K:Strive:$1'],
  [/^S:Mode\$ RaiseCost \| ValidCard\$ Card\.Self \| Type\$ Spell \| Amount\$ IncreaseCost \| Relative\$ True \| EffectZone\$ All \|.*\{1\} more to cast for each target beyond the first.*$/m, 'K:Strive:1'],
  /* Battlefield Thaumaturge : « each spell you cast », du champ de bataille comme toute statique. */
  [/^(S:Mode\$ ReduceCost \| ValidCard\$ Instant\.YouCtrl,Sorcery\.YouCtrl \| Relative\$ True \| .*?) \| EffectZone\$ All/m, '$1'],
  /* Scarlet Spider, Pharika's Spawn : entrer avec des marqueurs, à condition d'avoir été lancé de telle façon. */
  [/^R:Event\$ Moved \| ValidCard\$ Card\.Self\+webSlinged\+wasCast \|.*ReplaceWith\$ AddExtraCounter .*$/m, 'K:etbCounter:P1P1:X:ValidCard$$ Card.Self+webSlinged+wasCast'],
  [/^R:Event\$ Moved \| ValidCard\$ Card\.Self\+escaped \|.*ReplaceWith\$ ETBCounters \|(?=[^]*^SVar:DBTrigger:DB\$ ImmediateTrigger \| Execute\$ DBSac).*$/m,
    'K:etbCounter:P1P1:2:ValidCard$$ Card.Self+escaped\nT:Mode$$ ChangesZone | Origin$$ Any | Destination$$ Battlefield | ValidCard$$ Card.Self+escaped | Execute$$ DBSac | TriggerDescription$$ When it enters this way, each opponent sacrifices a non-Gorgon creature.'],
  /* Spark Double : le marqueur en plus n'attend pas un effet du commandement, il se pose sur la copie qui vient d'entrer. */
  [/^SVar:DBConditionEffect:DB\$ Effect \| RememberObjects\$ Self \| ReplacementEffects\$ ETBCreatPlans$/m, 'SVar:DBConditionEffect:DB$$ PutCounter | Defined$$ Self | ConditionDefined$$ Self | ConditionPresent$$ Creature | CounterType$$ P1P1 | CounterNum$$ 1 | SubAbility$$ DBLoyaute\nSVar:DBLoyaute:DB$$ PutCounter | Defined$$ Self | ConditionDefined$$ Self | ConditionPresent$$ Planeswalker | CounterType$$ LOYALTY | CounterNum$$ 1'],
  /* Moritte of the Frost : les deux marqueurs de la même façon. */
  [/^SVar:DBConditionEffect:DB\$ Effect \| RememberObjects\$ Self \| ReplacementEffects\$ ETBCreat$/m, 'SVar:DBConditionEffect:DB$$ PutCounter | Defined$$ Self | ConditionDefined$$ Self | ConditionPresent$$ Creature | CounterType$$ P1P1 | CounterNum$$ 2'],
  /* Impulsive Maneuvers : la créature empreinte par l'effet est la seule qu'il retienne. */
  [/ImprintCards\$ TriggeredAttacker/g, 'RememberObjects$$ TriggeredAttacker'],
  [/^(SVar:Event(?:Win|Loss)DamageDone:.*ValidSource\$ Card\.)IsImprinted/gm, '$1IsRemembered'],
  /* Fallaji Wayfarer : « is all colors », dans toutes les zones, est la couleur de la carte. */
  [/^S:Mode\$ Continuous \| EffectZone\$ All \| Affected\$ Card\.Self \| CharacteristicDefining\$ False \| SetColor\$ All \|.*$/m, 'Colors:white,blue,black,red,green'],
  /* God-Eternal Kefnet, Inquisitor Eisenhorn : révéler la carte qu'on pioche, sur la pile plutôt qu'en piochant — la question est la même. */
  [/^(T:Mode\$ Drawn \|.*OptionalDecider\$ You \| )Static\$ True \| (ForReveal\$ True)/m, '$1$2'],
  /* Urianger Augurelt : les sorts lancés grâce à l'effet sont les cartes que la source a exilées. */
  [/^(SVar:SReduceCost:Mode\$ ReduceCost \| ValidCard\$ )Card \| ValidSpell\$ Spell\.MayPlaySource/m, '$1Card.ExiledWithEffectSource'],
  /* Quicksilver Elemental, Grell Philosopher : la créature visée, qu'elle soit encore là ou non, donne ses capacités. */
  [/^((?:A|SVar:\w+):(?:AB|DB)\$ Effect \|.*)RememberLKI\$ Targeted(?=[^]*GainsAbilitiesOfDefined\$ RememberedLKI)/m, '$1RememberObjects$$ Targeted'],
  /* The Holodeck : une partie n'a pas de réserve, rien n'y vient « de l'extérieur » ; reste le cimetière. */
  [/^(S:Mode\$ Continuous \|.*MayPlay\$ True.*AffectedZone\$ )Sideboard,Graveyard/m, '$1Graveyard'],
  /* Rebbec : « each mana value among artifacts you control » se juge source par source. */
  [/AddKeyword\$ Protection from EachCMCAmongDefined \| KeywordDefined\$ Artifact\.YouCtrl/, 'AddKeyword$$ Protection:Card.valeurParmiArtefacts'],
  /* Young Necromancer : « two cards », sans majuscule, n'est pas un genre de carte. */
  [/ExileFromGrave<(\d+)\/card>/g, 'ExileFromGrave<$1/Card>'],
  /* Clay Golem : X, dans la capacité, est le résultat du dé lancé en payant (js/forge/cartes/forgeRaresH.js). */
  [/^(A:.*\bRollDice<1\/\d+\/X>.*)$/m, '$1\nSVar:X:Count$$JetPaye']
];

lisScriptForge = (g => function (texte) {
  let s = String(texte || '');
  for (const [motif, par] of FORGE_REECRITURES) s = s.replace(motif, par);
  return g(s);
})(lisScriptForge);
