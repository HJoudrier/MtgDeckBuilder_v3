# Atelier MTG — architecture du projet

Application d'aide à la construction de deck Magic. Aucun serveur, aucune dépendance :
les fichiers s'ouvrent directement dans un navigateur.

## Organisation

Les diagrammes de séquence des parcours — ce qui s'appelle, dans quel ordre, quand on ajoute une
carte, qu'on filtre ou qu'on retire une carte du deck — sont dans [PARCOURS.md](PARCOURS.md). Le
présent document dit ce que fait chaque fonction ; celui-là, l'ordre où elles s'appellent.

```
index.html          page et structure des sept sections
css/jetons.css      les jetons : les deux palettes, les tailles de texte, l'espacement, les rayons, les ombres
css/base.css        la page, le texte courant, le focus, l'aperçu flottant, la notification
css/controles.css   champs, boutons, cases, pastilles et boutons de mana
css/entete.css      l'entête et les pastilles (`.pill`)
css/navigation.css  les cinq espaces (barre basse ou rail) et les sous-onglets
css/sections.css    les sections, les décomptes, les jauges, le panneau détail
css/cartes.css      vignettes, lignes de liste, recherche d'une section
css/fenetres.css    la fenêtre modale commune et ce qu'elle accueille
css/decks.css       la page Decks, la liste d'achats, le mana du deck
css/decksTrouves.css  les préconstruits et le top cEDH
css/cube.css       les cubes et le draft
css/simulation.css  la section Simulation
css/table.css       styles de la table interactive (avec tableFront.css, tableLecture.css, tableBilan.css et tableEffets.css)
css/analyse.css     styles de l'onglet Analyse
css/utilitaires.css l'échelle d'espacement en classes (`.mt-2`, `.gap-2`…), chargée la dernière
donnees/precons.js  les decks vendus par Wizards, **généré** ; lu seulement à l'ouverture de sa page
outils/genPrecons.js  écrit donnees/precons.js depuis un relevé public (à relancer quand une extension sort)
outils/genDoc.js    écrit doc/fonctions.md à partir des sources
outils/compareLectures.js  confronte les deux lectures du graphe sur un dépôt de Forge cloné
outils/verifLangues.js  les deux dictionnaires se tiennent-ils, et que reste-t-il écrit en dur
outils/genCouverture.js  écrit doc/couverture-detail.md sur un dépôt de Forge cloné (mise en page : rapportCouverture.js)
js/                 modules, chargés dans cet ordre :

  — les langues —
  socle/langue.js                        t(clé), la langue courante, les formats de nombres et de dates
  versions/fr/*.js  le dictionnaire français, zone par zone (commun, atelier, table…)
  versions/en/*.js  le dictionnaire anglais, mêmes zones, mêmes clés

  — le fond —
  graphe/reglesEffets.js                 le vocabulaire du graphe : nœuds, effets, déclencheurs
  graphe/effets.js                       qualifier un déclencheur, un effet, et les accorder
  graphe/synergies.js                    ce qu'une carte apporte à une autre
  cartes/cartesBrutes.js                 la base livrée avec l'atelier
  graphe/analyse.js                      lire une carte : coût, capacités, déclencheurs, effets
  graphe/grapheForgeQualif.js            ce que disent les filtres, les coûts et les jetons de Forge
  graphe/grapheForgeTables.js            le vocabulaire de Forge dans celui du graphe : déclencheurs, effets
  graphe/grapheForgeMotsCles.js          les mots-clés, statiques et remplacements de Forge dans le graphe
  graphe/grapheForge.js                  lire le graphe d'une carte dans son script de Forge
  decks/archetypesLibelles.js            le nom français des thèmes EDHREC
  cartes/categories.js                   les rôles d'une carte
  cartes/mana.js                         ce qu'une carte demande en mana, et ce qu'elle en produit
  cartes/impressions.js                  les éditions d'une carte, et celle qu'on possède
  cartes/cartes.js                       la base de cartes et ses index
  graphe/liens.js                        interaction précise ou déclencheur large
  socle/formats.js                       les formats de jeu et ce que chacun impose, la légalité publiée par Scryfall
  socle/etat.js                          l'état : `S` et les tables de l'atelier
  decks/decks.js                         les decks, et celui sur lequel on travaille
  decks/archetypesSets.js                deux vocabulaires venus du dehors, et leurs filtres
  decks/filtres.js                       les critères de la fenêtre « Filtres »
  cartes/rarete.js                       la rareté d'une carte (une lettre) et son filtre
  decks/restrictions.js                  le filtre que porte un deck, et qu'on n'efface pas d'une puce
  decks/retenue.js                       ce qui reste après les filtres : légalité, couleurs
  cartes/catalogueEtat.js                l'archive en mémoire, et les nœuds qu'elle touche
  decks/groupes.js                       grouper et trier les listes
  decks/barreGroupes.js                  l'enveloppe d'un groupe, et la mise en page d'une liste
  collection/marche.js                   Cardmarket
  collection/achats.js                   le panier d'un deck, et la liste d'achats de tous

  — le moteur de jeu (purs : ni DOM ni DB, entre <!-- moteur --> et <!-- /moteur -->) —
  oracle/oracleTexte.js                  réduire le texte oracle : nom → ~, rappel retiré, lignes, phrases
  oracle/oracleMotsCles.js               les mots-clés que le moteur sait jouer, en bits
  oracle/oracleCouts.js                  lire un coût de sort ou d'activation
  oracle/oracleCibles.js                 une seule grammaire pour désigner des objets
  oracle/oracleEffetsA.js                les motifs d'effet : dégâts, vie, cartes, retraits
  oracle/oracleEffetsB.js                jetons, marqueurs, pompes, mana, recherches ; lire une proposition
  oracle/oracleDeclencheurs.js           lire ce qui déclenche une capacité
  oracle/oracleStatiques.js              les statiques, et la façon d'entrer
  oracle/oracleLignes.js                 ranger chaque ligne d'une carte
  oracle/definitions.js                  d'une fiche à sa définition de jeu, et sa couverture
  forge/forgeScript.js                   lire un script de carte de Forge, sans l'interpréter
  forge/forgeCouverture.js               ce qu'un script demande au moteur, ce que le moteur sait
  jeu/jeuHasard.js                       le hasard semé
  jeu/jeuEtat.js                         une partie : joueurs, objets, zones, déplacements, questions
  jeu/jeuCommun.js                       un seul paquet pour toute la table : zones partagées, propriétaire, terrain face cachée
  jeu/jeuGestes.js                       les gestes qui font un évènement : engager, dégager, poser des marqueurs, cibler
  jeu/jeuHistorique.js                   ce qui s'est passé ce tour : entrées, blessures, vie perdue, mana dépensé, résolutions
  jeu/jeuCaracteristiques.js             force, endurance, mots-clés du moment
  jeu/jeuCibles.js                       juger un objet contre un descripteur
  jeu/jeuMana.js                         la réserve, et le paiement automatique
  jeu/jeuManaFiltres.js                  le mana qui coûte du mana : terrains-filtres, Cabal Coffers, Grinning Ignus — un complément du solveur de paiement
  jeu/jeuManaManuel.js                   le paiement manuel : engager ses sources soi-même, et choisir la couleur d'un effet de mana
  jeu/jeuManaAutre.js                    les capacités de mana qu'on paie autrement qu'en mana
  jeu/jeuOpsA.js                         exécuter les opérations : références, dégâts, vie, cartes, retraits
  jeu/jeuOpsB.js                         jetons, marqueurs, pompes, recherches ; l'enchaînement
  jeu/jeuDeclencheurs.js                 des évènements aux capacités déclenchées
  jeu/jeuEtatsDeJeu.js                   les actions d'état, et un joueur qui perd
  jeu/jeuLancer.js                       les actions légales, le coût d'un sort, le choix des cibles
  jeu/jeuActions.js                      jouer un terrain, lancer, activer
  jeu/jeuEquipe.js                       équiper, attacher
  jeu/jeuVariantes.js                    kicker, rachat, évocation, présage, écho, folie, suspension
  jeu/jeuConvocation.js                  convocation et exploration : ce qu'elles réduisent, et le choix au paiement
  jeu/jeuVariantesB.js                   coût alternatif, escape, retrace, jump-start, dash, spectacle, surge, split second, rebound
  jeu/jeuCoutsB.js                       les morceaux de coût de plus : meuler, exert, blight, collecter des indices…
  jeu/jeuCoutsX.js                       les coûts dont la quantité est X ; se renvoyer, se marquer, exiler un permanent ; la garde non-mana ; « unless pays Y »
  jeu/jeuDurees.js                       ce qui dure : effets, déclencheurs retardés, retours d'exil, régénération
  jeu/jeuFaces.js                        faces d'une carte, face cachée, transformation, sagas, véhicules
  jeu/jeuFacesB.js                       jour et nuit, loups-garous, craft, omen, fuse, prototype
  jeu/jeuPermis.js                       jouer une carte depuis l'exil, le cimetière ou le dessus de la bibliothèque
  jeu/jeuPrepare.js                      lancer la copie du sort d'une créature préparée
  jeu/jeuPioche.js                       la pioche d'une partie : « if you would draw… instead », Dredge, Miracle
  jeu/jeuCouches.js                      ce qu'une statique fait devenir un permanent : contrôleur, types, capacités
  jeu/jeuPile.js                         la priorité, la pile, la résolution
  jeu/jeuCombat.js                       attaquants, bloqueurs, dégâts de combat
  jeu/jeuRepartition.js                  répartir des blessures entre plusieurs cibles : celui qui les inflige décide
  jeu/jeuSeries.js                       relever chaque joueur à la fin de son tour, pour les courbes d'une simulation
  jeu/jeuBilan.js                        ce qu'une partie de la table retient d'elle-même, pour son bilan
  jeu/jeuTour.js                         les étapes d'un tour
  jeu/jeuPartie.js                       mélange, mulligans, la partie entière
  jeu/jeuPilote.js                       dérouler une partie, question après question
  jeu/jeuCopie.js                        copier une partie et la reprendre : la copie partage les définitions, la reprise repart d'un point sûr
  jeu/jeuVue.js                          ce qu'un joueur voit de la partie, et une question lisible par un humain
  jeu/jeuPileExplique.js                 décrire un élément de pile, et garder celui qu'on résout pour que les questions s'y rapportent
  jeu/jeuArrets.js                       quand demander à un joueur humain
  forge/lecture/forgeValide.js           le langage de filtres de Forge (`Creature.OppCtrl+powerLE2`)
  forge/lecture/forgeDescripteurs.js     ce qu'un filtre devient pour le moteur : emplacement de cible, genre de marqueur, zone
  forge/lecture/forgeExpr.js             les quantités de Forge (`Count$Valid …`, `Count$xPaid`, `/Twice`)
  forge/lecture/forgeDefini.js           ce que `Defined$` désigne (`Targeted`, `Remembered`, `TriggeredCard`…)
  forge/lecture/forgeDesignations.js     ce que Forge désigne encore : joueurs retenus, dessus de la bibliothèque, monarque, marqueurs d'un joueur, monstrueux
  forge/regles/forgeCout.js              lire un coût de Forge (`2 R T Sac<1/CARDNAME>`)
  forge/regles/forgeEffetsA.js           le registre des effets, zones et cartes
  forge/forgeExecute.js                  la porte `executeForge()` : conditions, coût payé en route, « may », « unless pays », mémoire de la carte
  forge/regles/forgeEffetsB.js           bibliothèque, dégâts et vie, retraits, jetons et marqueurs
  forge/regles/forgeEffetsC.js           pompes, engagements, mana, combats, contrôle, mémoire, réflexes
  forge/regles/forgeEffetsD.js           régénération, effets temporaires, déclencheurs retardés, capacités accordées
  forge/lecture/forgeChoix.js            choisir une couleur, un type, une carte, un joueur, un nombre, un mode ; « en entrant »
  forge/regles/forgeCopies.js            jetons copies, entrer comme copie, copier un sort
  forge/regles/forgeTraine.js            la traîne : exaltation, terreur, bushido, tempête, cascade, brouillard, comploter, explorer
  forge/regles/forgeDeclencheurs.js      quand un déclencheur de Forge se déclenche
  forge/regles/forgeDeclencheursB.js     la suite : engager, cibler, marqueurs, attaque déclarée, crime, déclencheurs d'état
  forge/regles/forgeDeclencheursC.js     les déclencheurs qui butaient : revolt, delirium, monarque, contrôleur désigné, une seule fois, seconde phase principale, sort lancé par permission
  forge/regles/forgeDegagements.js       dégager « jusqu'à N », piocher « jusqu'à N », les terrains qui entrent dégagés, le mana d'une couleur choisie
  forge/lecture/forgeExprB.js            les expressions de Forge, suite : mémoire, cibles, évènement, comptes du tour
  forge/regles/forgeEffetsE.js           la bibliothèque et ce qu'on révèle ; lancer une carte depuis un effet ; découvrir
  forge/regles/forgeEffetsF.js           les paramètres de plus des effets courants, par enveloppe (`etendEffet()`)
  forge/regles/forgeEffetsG.js           les mécaniques de partie : boucles des scripts, dés, monarque, tours en plus, goad
  forge/regles/forgeEffetsH.js           doubler ou déplacer des marqueurs, nommer une carte, détenir, blocage imposé, dégâts de chacun, endurer, détourner un sort, une phase de plus
  forge/regles/forgeEffetsI.js           deux piles, clash, vote, sauter une étape, l'initiative, earthbend, airbend ; un sort de permanent à coût additionnel ; exhaust
  forge/regles/forgeEntrees.js           les entrées : remplacements des autres, de soi, « paie avant d'entrer », copies ; restrictions de cible
  forge/regles/forgeAuras.js             les auras de joueur (Curses), bestow, reconfigure ; attacher ce qu'on choisit
  forge/regles/forgeDurees.js            ce qui dure sur un objet (prochain tour, fin du combat, tant que la source reste) ; préparée, enfourchée
  forge/regles/forgeStatiques.js         les statiques de Forge, lues par car(), coutSort(), peutBloquer()
  forge/regles/forgeInterdits.js         les statiques qui interdisent, imposent ou permettent : lancer, activer, attaquer, bloquer
  forge/regles/forgeStatiquesB.js        les statiques hors du champ : mots-clés accordés aux sorts, au cimetière, à la main ; coûts facultatifs, exercer, équiper moins cher
  forge/regles/forgeRemplacements.js     les remplacements de Forge : exil au lieu du cimetière, dégagement, contre, prévention
  forge/regles/forgeRemplacementsB.js    la suite : ne pas perdre, sauter une étape, flashback accordé, déclencheurs de scry, dé, monstruosité
  forge/regles/forgeRemplacementsC.js    les dégâts remplacés : prévenir N, détourner, partager ; choisir une source ; l'effet qui s'exile
  forge/regles/forgeRemplacementsD.js    les remplacements, IV : jetons en plus ou à la place, marqueurs selon qui les pose, vie perdue, tour en plus sauté, meule, prolifération, exil avec une suite
  forge/regles/forgeManaB.js             le mana, II : condition d'activation, depuis la main, incontrecarrable, multikicker, mana gardé, multiplié ou ajouté
  forge/regles/forgeEmpreinte.js         l'empreinte, tenue à part de la mémoire : ce qui y entre, en sort, la lit ; le mana de la carte exilée
  forge/forgeMemoire.js                  la mémoire, II : nombres retenus, instantanés, partages de type, aura qui réanime, déclencheurs statiques
  forge/regles/forgeModes.js             les modes qu'on paie (Spree, Tiered, Escalate), le mode retenu des Sièges
  forge/motsCles/forgeMotsClesF.js       les mots-clés, III : Afflict, Dethrone, Ravenous, Web-slinging, Freerunning, Harmonize, Impending, Soulbond, harness
  forge/regles/forgeManaC.js             le mana qui porte quelque chose : un mot-clé au sort qu'il paie, « when you spend this mana », le remplacement optionnel
  forge/motsCles/forgeParadigme.js       Paradigm : exilé à la première résolution, une copie gratuite au début de chaque première principale
  forge/motsCles/forgeProtections.js     se protéger : de tout (un joueur), de chaque couleur, d'une couleur au ciblage ; une vie qui ne change plus
  forge/motsCles/forgeHideaway.js        Hideaway : cacher une carte du dessus, la jouer plus tard
  forge/regles/forgeDeclencheursD.js     des déclencheurs de plus : jeton créé, première pioche de l'étape, « one or more », cartes meulées, l'Anneau
  forge/regles/forgeZonesC.js            chercher, creuser, déplacer : valeur de mana totale, engagé, attaquant, manifester chez qui l'on dit
  forge/lecture/forgeExprC.js            des quantités de plus : lancée depuis l'exil, phase principale, métalcraft, nombre de couleurs, marqueurs par genre
  forge/lecture/forgeChoixC.js           choisir, défausser, répéter, sacrifier : listes de types, « unless you discard », chacun son tour, force totale
  forge/regles/forgeDeclencheursE.js     des paramètres de déclencheur de plus : première phase de combat, conditions Threshold/Metalcraft/Blessing, sort lancé, zones exclues
  forge/regles/forgeRadiation.js         les marqueurs de radiation : meuler puis perdre de la vie, au début de la première principale
  forge/motsCles/forgeAnneau.js          l'Anneau vous tente, aux niveaux 2 à 4
  forge/regles/forgeEffetsL.js           des effets et conditions de plus : finir le tour, excès de dégâts, jeton bloquant, restrictions de moment
  forge/regles/forgeEffetsM.js           Blight, Exploit, et les déclencheurs d'exploration, d'exploitation et de dés
  forge/regles/forgeEffetsN.js           la seconde paire de PutCounterAll, une destination de rechange pour ChangeZone
  forge/regles/forgeEffetsO.js           poser des marqueurs de plusieurs sortes, ou les répartir (lot F87)
  forge/regles/forgeActivationsB.js      compter les capacités activées ce tour (lot F86)
  forge/regles/forgeManaD.js             dépenser du mana d'une autre couleur (ManaConvert), compter la dépense du tour (ManaExpend)
  forge/regles/forgeDeclencheursF.js     marqueurs posés par lot, vie à l'entretien, déclencheurs d'entrée coupés
  forge/regles/forgeCopiesB.js           ce que la copie reçoit de plus : couleurs, types ôtés, mot-clé du tour, entrée engagée
  forge/regles/forgeCopiesC.js           ce que l'effet de copie retire, ajoute ou va chercher ailleurs qu'au champ (lot F89)
  forge/regles/forgeEntreesB.js          « ce sort entre avec des marqueurs de plus / engagé » : un effet qui retient le sort lancé
  forge/regles/forgeEntreesC.js          entrer engagé sauf si l'on révèle ou contrôle ; sacrifier les homonymes avant d'entrer
  forge/regles/forgeChaque.js            « EACH Forest & Plains » : chercher une carte par filtre
  forge/cartes/forgeTerrains.js          ce que les terrains font de plus : cibles de même type, rendre les créatures, mana du cimetière, phasing, sauter un tour, Wastes
  forge/motsCles/forgeSeek.js            Seek (cartes au hasard dans la bibliothèque) et GameActivationLimit (une capacité N fois la partie)
  forge/motsCles/forgeAlchemie.js        MakeCard (conjurer une carte d'après son script), Empower (le jeton Jace), NameCard et Play d'une copie nommée
  forge/regles/forgeDefausseDessus.js    Nephalia Academy : remettre sur sa bibliothèque la carte qu'un adversaire fait défausser
  forge/regles/forgeCopiesAbilite.js     SpellAbilityCast et la copie d'une capacité activée (Sunken Palace)
  forge/regles/forgeChoisisseur.js       la cible qu'un adversaire choisit (Arena), le joueur choisi qui prend le contrôle (Stardew Valley)
  forge/regles/forgeBloqueurs.js         SwitchBlock : échanger deux bloqueurs (Sorrow's Path)
  forge/regles/forgeManaCompteurs.js     du mana restreint payé en marqueurs de la source (Crucible of the Spirit Dragon, Throne of Makindi)
  forge/motsCles/forgeMeld.js            Meld : fusionner deux cartes en un permanent, qui les emmène ensemble
  forge/cartes/forgePlaneswalkers.js     des planeswalkers : sens autour de la table, choix hors cible, bouclier, marqueurs au choix, attaquer en payant de la vie
  forge/cartes/forgePlaneswalkersB.js    marqueurs de loyauté vus des déclencheurs, copies, quantités, crimes, perpétuel, DigMultiple
  forge/cartes/forgePlaneswalkersC.js    rebound donné à un sort, plusieurs pièces, emblème qui porte une capacité, nombre de mana à payer
  forge/regles/forgeControle.js          diriger le tour d'un autre joueur (Mindslaver, Sorin Markov)
  forge/regles/forgeRedemarrage.js       recommencer la partie (Karn Liberated)
  forge/regles/forgeManaRestreint.js     du mana en réserve qui ne paie pas n'importe quoi, ou qui porte une faveur
  forge/cartes/forgeInstants.js          conditions de phase, cibles dont la valeur de mana tient dans un cimetière, quantités (pile, recherches, force au lancement)
  forge/cartes/forgeInstantsB.js         contrecarrer et se souvenir, hasard, prolifération puis phasing, convoqué, jetons et déclencheurs réflexes, tours en plus
  forge/cartes/forgeInstantsC.js         prendre le contrôle d'un sort, copier un sort de permanent, coûts facultatifs lus, coût de couleur en moins
  forge/cartes/forgeInstantsD.js         mots accordés, suspension donnée, vie qu'on ne perd pas, Hellish Rebuke, déclarations dirigées, votes dirigés
  forge/cartes/forgeInstantsE.js         endurance égale, marqueur de plus ou de moins, cibles de la cible, listes désignées, filtres de blocage, cleave, X annoncé
  forge/cartes/forgeInstantsF.js         dégâts d'un sort visé, Storyweave, réserve vidée, mana dépensé, dessus ou dessous au choix du propriétaire
  forge/cartes/forgeInstantsG.js         X annoncé avant les cibles, exiler des cartes bleues pour payer moins
  forge/regles/forgeClones.js            un clone qui garde les marqueurs de son modèle (Dominion Saboteur)
  forge/regles/forgeManaRestreintB.js    engager à la main une source de mana restreint (Herd Heirloom)
  jeu/jeuManaChoix.js                    choisir quel mana de la réserve paie le générique
  jeu/jeuRevelations.js                  montrer toutes les cartes révélées, les non choisissables grisées
  forge/regles/forgeDes.js               les dés dont on garde le meilleur, ou dont on choisit le résultat (lot F88)
  table/tableAnnuler.js                  « Annuler » : rejouer la partie sans la dernière réponse
  forge/lecture/forgeFiltresE.js         filtres et désignations qui n'étaient lus de personne : extrêmes, ce tour, lot d'un déclencheur, ce que le coût a payé, protection au choix
  forge/regles/forgeVieDuTour.js         les joueurs que la vie perdue ce tour désigne (`Opponent.LostLifeThisTurn GE3`, Davros, Dalek Creator)
  forge/cartes/forgeRituels.js           les rituels d'EDHREC : cibles qui dépendent de X, éclair payant, terrains gelés, joueurs désignés, votes, boucles
  forge/cartes/forgeRituelsB.js          les saisons (modes à pattes), animation des cartes revenues, ce qui a quitté le champ, éclair qui borne X, quantités sur les joueurs
  forge/cartes/forgeArtefacts.js         les artefacts d'EDHREC : exil de retour, lot d'un déclencheur, initiative, marqueurs interdits, défenseurs
  forge/cartes/forgeArtefactsB.js        taxe d'attaque {W/P}, coût plancher, joueurs désignés, exaltation accordée, défenseur qui attaque
  forge/cartes/forgeRituelsC.js          Beam me up, retourner face cachée, attractions et plans absents, copie d'une carte avec Amount All
  forge/cartes/forgeRituelsD.js          votes (EachVote, VotePlayer), nombre secret, ami ou ennemi (AssignGroup), joueurs notés, moitié de la vie
  forge/cartes/forgeRituelsE.js          Escalate et Replicate en engageant, Forecast, Demonstrate, Prowl, Decayed, RememberPut
  forge/cartes/forgeRituelsF.js          diriger un combat, type de créature choisi au coût, DigMultiple différé, ChooseEach, ChangeText
  forge/cartes/forgeArtefactsC.js        artefacts d'EDHREC : marqueur au hasard, dévotion, dégagement compté, perte de partie remplacée, Animate | Name
  forge/cartes/forgeArtefactsD.js        l'équipage : valeur d'un équipier, BecomesCrewed, TriggeredCrew, CrewSize
  forge/cartes/forgeArtefactsE.js        le mana qui change le sort : Jade Orb, ManaFromCard, mana noté ou doublé, ManaRestriction, Ripple, mana persistant
  forge/cartes/forgeArtefactsF.js        Animate | Replacements, embaumement et persistance donnés, Dig face cachée, une carte du cimetière du joueur visé
  forge/cartes/forgeArtefactsG.js        l'équipement : blockingValid, Unattach, Unattached, ChangesController, toxique et hexproof from
  forge/cartes/forgeArtefactsH.js        dés par résultat, type commun avec chaque engagée, début de tour, Clone | CloneTarget, déclencheur donné à une carte exilée
  forge/cartes/forgeArtefactsI.js        le combat : AttackerUnblockedOnce, ChangeCombatants, VillainousChoice, GainControl | Choices
  forge/cartes/forgeArtefactsJ.js        les remplacements : Moved | Prevent, défausse remplacée, CopySpell, copie de jeton, Damping Sphere, Mechtitan Core, Ratchet
  forge/cartes/forgeEnchantements.js     enchantements d'EDHREC : de petites pièces (Cas, TapAll, WitherDamage, jouer depuis le commandement)
  forge/cartes/forgeEnchantementsB.js    les sagas : Read ahead, dernier chapitre déclenché, radiations, Recruit, Vote | UpTo
  forge/cartes/forgeEnchantementsC.js    des effets au détail : un Dragon par couleur, ExcessDamage, Necromancy, Monk Class, Food Chain, Nowhere to Run
  forge/cartes/forgeEnchantementsD.js    filtres et déclencheurs : type commun, Destroyed, DungeonCompleted, IsSingleTarget, SetState | Choices, copies de noms différents
  forge/cartes/forgeEnchantementsE.js    Furious Rise, mana d'un terrain sacrifié, LowestValid, SurveilNum, Tap | CardChoices, deux kickers, Conspire donné
  forge/cartes/forgeEnchantementsF.js    le hasard et la pile : ChangeX, BecomesTargetOnce, Explore remplacé, FlipUntilYouLose, dés de plus, décaler un dé
  forge/cartes/forgeEnchantementsG.js    le déphasage lié à un hôte : Out of Time, The Phasing of Zhalfir
  forge/cartes/forgeEnchantementsH.js    types notés (Long List of the Ents), Triple Triad, RememberedPlayer
  forge/regles/forgeBlocMultiple.js      un bloqueur qui arrête plusieurs attaquants (CanBlockAmount)
  forge/regles/forgeIncrement.js         Increment : le mana dépensé contre la plus petite mesure de la créature
  forge/regles/forgePompesB.js           les mots-clés qu'une pompe pose pour le tour : wither, prévention du combat, harmonize accordé
  forge/lecture/forgeFiltresF.js         dealtDamagetoAny, withWarp
  forge/lecture/forgeFiltresG.js         withDecayed/withProtection/withPartner, kicked 1/2, blockedBySourceLKI, hadToAttackThisCombat, leastPower…DefendingPlayer, TriggeredCard$AttachedTo
  forge/lecture/forgeExprF.js            TriggeredTarget$Valid, TriggeredPlayersTargets, attackedBySourceThisTurn, TriggeredActivator, « can only attack alone »
  forge/regles/forgeDeclencheursH.js     GiveGift, Discover, AbilityResolves (dernier chapitre), TriggeredCardOpponent, étapes de fin de plus
  forge/regles/forgeDeclencheursI.js     Exerted, Enlisted, FlippedCoin, AttackerBlockedOnce, CounterAddedAll, Crewed, SpellCopy : des gestes que le moteur taisait
  forge/regles/forgeDeclencheursJ.js     faire face à un dilemme ; revenir de phase ; devenir renommé ; être mentoré ; être comploté ; chercher des cartes
  forge/motsCles/forgeMotsClesH.js       Offering, Transfigure, Reinforce:X, Mobilize:X, Champion, Ward—vie égale à la force, Myriad/Annihilator accordés
  forge/regles/forgeEffetsP.js           Boast, HiddenKeywords d'animation, monarque du début de tour, CanEnchantSource, doesNotShareNameWith, sharesCardTypeWith ValidExile
  forge/regles/forgeRemplFaces.js        F348 : les remplacements d'une carte qui se retourne ou se transforme
  forge/regles/forgeRemplGestes.js       F349 : piocher plusieurs cartes, regarder, attacher, manigancer, apprendre, contrecarrer, sauter sa pioche
  forge/regles/forgeStatiquesObjets.js   F350 : des statiques rares sur les objets — porte-drapeau, marqueurs qui restent, phasing et contrôle interdits
  forge/regles/forgeStatiquesGestes.js   F350 : des statiques rares sur le combat et les gestes — obligation d'attaquer, présage à tout moment, pièce, donjon
  forge/regles/forgeDeclencheursRares.js F351 : des gestes que personne n'annonçait — vote, enfourchement, enquête, présage, duel, affaire résolue, écho payé
  forge/regles/forgePilesEchanges.js     F351 : piles tirées au sort, échange de créatures en nombre égal, ordre du cimetière, vitesse, capacité perpétuelle qui se retire
  forge/regles/forgeCopiesFormes.js      F352 : des copies de sorts retouchées, la cause des dégâts, des jetons qui se souviennent d'une carte
  forge/regles/forgeViesEchangees.js     F352 : fixer ou échanger un total de vie, c'est gagner ou perdre la différence
  forge/regles/forgeCommandantsRares.js  F352 : des paramètres que ne portent qu'une ou deux cartes, presque toutes légendaires
  forge/regles/forgeManaUsages.js        F353 : ce qu'un mana restreint paie, au-delà d'un type de sort (pierres de force, coûts en X, retournement, équipement)
  forge/regles/forgePourQui.js           F353 : le mana, l'armée ou l'Incubator va au joueur que la carte nomme
  forge/regles/forgeCoutsAccordes.js     F354 : une façon de lancer qu'une autre carte accorde (blitz, web-slinging), mutate du cimetière, casualty à X
  forge/regles/forgeSeuilsPayes.js       F354 : des coûts jugés au total, des marqueurs promis à un sort, ce qui suit la copie d'un sort
  forge/regles/forgeManaPermis.js        F356 : le mana qu'un sort refuse (Hogaak), accepte (Draugr Necromancer) ou retient (Vazi)
  forge/regles/forgeMaitrises.js         F356 : maîtriser l'eau, la terre, le feu et l'air (Avatar Aang)
  forge/regles/forgePiecesNotees.js      F356 : les pièces de plusieurs joueurs, retenues (Mana Clash)
  forge/cartes/forgeCommanderRestesB.js  F356 : d'autres commandants à qui il manquait une ligne
  forge/regles/forgeMuets.js             F357 : des sorts compris et pourtant sans effet (soutien, hantise, linceul d'un joueur…)
  forge/regles/forgeMuetsB.js            F358 : des capacités comprises et pourtant sans effet (X avant la cible, dévotion choisie, contrôle donné…)
  forge/regles/forgeCoutsLies.js         Coûts dont les cartes se tiennent : deux morceaux du même genre, même nom, couleur partagée, marqueur ôté d'autrui
  forge/regles/forgeCiblesX.js           « X target … » : autant de cibles que le X payé
  forge/cartes/forgeDerniersA.js         ce qu'une seule carte demandait encore, I
  forge/cartes/forgeDerniersB.js         ce qu'une seule carte demandait encore, II
  forge/cartes/forgeDerniersC.js         ce qu'une seule carte demandait encore, III
  forge/cartes/forgeDerniersD.js         ce qu'une seule carte demandait encore, IV
  forge/cartes/forgeDerniersE.js         ce qu'une animation donne et reprend
  forge/cartes/forgeDerniersF.js         ce qu'une seule carte demandait encore, V
  forge/cartes/forgeDerniersG.js         du mana venu d'ailleurs, et teinté
  forge/cartes/forgeDerniersH.js         ce qu'une seule carte demandait encore, VI
  forge/cartes/forgeDerniersI.js         F366 : la main d'autrui, copier ce qui entrera, contrecarrer ce qui détruirait
  forge/cartes/forgeDerniersJ.js         F367 : les dés gardés ou corrigés, les X qui ne sont pas du mana, leur couleur
  forge/cartes/forgeDerniersK.js         F367 : les fortifications, l'échange de textes, ce que nos déclencheurs ne peuvent pas
  forge/cartes/forgeDerniersL.js         F368 : les cibles rechoisies, les nombres devinés, la vie mise en jeu
  forge/cartes/forgeDerniersM.js         F368 : le mana des autres, les coûts répétés, une pile mise de côté
  forge/regles/forgeReserve.js           F369 : la réserve, les cartes hors de la partie
  forge/cartes/forgeDerniersN.js         F369 : les grimoires, une créature au hasard parmi toutes
  forge/cartes/forgeDerniersO.js         F369 : les faveurs, les seuils doubles, les mains échangées
  forge/cartes/forgeDerniersP.js         F370 : le hasard, tous les noms, les coûts singuliers
  forge/cartes/forgeDerniersQ.js         F370 : l'aura qui saute, le rituel devenu créature, l'attaquant prêté
  forge/cartes/forgeDerniersR.js         F371 : les rives, les piles, le cercueil, les brumes
  forge/cartes/forgeDerniersS.js         F371 : le tour à l'envers, le destin partagé, les visages d'emprunt
  forge/cartes/forgeDerniersT.js         F372 : la téléportation, le contrat, les masques, les commandants
  forge/cartes/forgeDerniersU.js         F372 : les secteurs, le booster, ce qui quitte la partie
  forge/cartes/forgeDerniersV.js         F373 : la mise, le changement de propriétaire, Volrath's Shapeshifter, Discord
  forge/cartes/forgeDerniersW.js         F373 : Blood of the Martyr, Martyrdom, Illusionary Mask, Ertai's Meddling, Ice Cauldron, Word of Command
  forge/regles/forgeSousPartie.js        F373 : une partie dans la partie (Shahrazad)
  forge/regles/forgeManifeste.js         F371 : retourner une carte manifestée pour son coût de mana
  forge/regles/forgeFouilleDetournee.js  F355 : la fouille qu'un adversaire détourne (Opposition Agent)
  forge/cartes/forgeCommanderRestes.js   F355 : les cartes de Commander encore incomplètes
  forge/regles/forgeProtegeAttaches.js   F349 : l'aura et l'équipement qu'une protection fait tomber
  forge/regles/forgeCoutsE.js            la réduction de coût du plot (Static.Plotting) et du déverrouillage d'une Room (Static.Unlock)
  forge/regles/forgeEchanges.js          ExchangeControl : CantFizzle (la cible évanouie ne contrecarre pas), RememberExchanged
  forge/regles/forgeDessusBib.js         la condition TopCardOfLibraryIs d'une statique
  forge/regles/forgeMarqueursD.js        MoveCounter vers une créature qu'on choisit (ValidDefined)
  forge/lecture/forgeDefiniD.js          DiscardedCards, ExiledCards, Exiled : ce que le coût a défaussé ou exilé
  forge/regles/forgeMelange.js           ChangeZone désigné vers la bibliothèque : le Shuffle se joue
  forge/regles/forgeDegatsTour.js        les dégâts de trop du tour (NumDamageThisTurn), les dégâts reçus par contrôleur
  forge/regles/forgePhasesEnPlus.js      AddPhase avec son déclencheur retardé ; Count$CardNumAttacksThisTurn
  forge/lecture/forgeChoixPuissances.js  ChooseCard WithDifferentPowers
  forge/regles/forgeXMin.js              XMin : « X can't be 0 »
  forge/regles/forgeEffetsQ.js           PumpAll SharedKeywords (Odric), Mana CombatMana (Roku)
  forge/lecture/forgeChoixJoueurs.js     ChoosePlayer retient le joueur choisi ; Player.!IsRemembered
  forge/lecture/forgeExprG.js            PlayerCountHasLost (les joueurs éliminés), ChangeZone.AnyNumber
  forge/regles/forgeLoyauteTaxe.js       RaiseCost sur les capacités de loyauté (Carth the Lion)
  forge/regles/forgeCimetiereCouts.js    blitz et coût alternatif depuis le cimetière (Sabin, Squee)
  forge/regles/forgeCauseEntree.js       NotThisAbility : le permanent mis en jeu par la capacité ne la redéclenche pas (Kodama of the East Tree)
  forge/motsCles/forgeMotsAccordes.js    traversée (landwalk), ombre et cavalerie accordées pour le tour
  forge/motsCles/forgeConjure.js         MakeCard : DefinedName, Names, Spellbook, Amount, Zone (conjurer une carte désignée ou choisie)
  forge/motsCles/forgePerpetuel.js       Duration$ Perpetual : mots-clés, types, capacités gardés par la carte (Pump, PumpAll, Animate, AnimateAll)
  forge/lecture/forgeExprH.js            TriggeredAttacker$CardPower, Count$Random, cartes d'une zone du contrôleur de la cible
  forge/lecture/forgeChoixD.js           ChooseType avec InvalidTypes, ChooseColor OrColors
  forge/regles/forgeDefausseReveleN.js   Discard RevealYouChoose avec RevealNumber (Blackmail)
  forge/regles/forgeBloqueSur.js         Blocks | ValidBlocked : « blocks a creature »
  forge/motsCles/forgeMotsClesJ.js       Ingest, Provoke, Enlist, Double team
  forge/motsCles/forgeMiracle.js         K:Miracle de Forge pose def.miracle
  forge/regles/forgeSeuls.js             « can't attack alone », « can't block alone », « can't attack or block alone »
  forge/motsCles/forgeTribut.js          Tribute N : l'adversaire met les marqueurs, ou le déclencheur « tribute wasn't paid »
  forge/motsCles/forgeEntretienCumulatif.js entretien cumulatif payé en effet (piocher, défausser, exiler), mana et vie, déclencheur PayCumulativeUpkeep
  forge/motsCles/forgeRecuperation.js    Recover : retour en main si l'on paie, sinon exil
  forge/lecture/forgeExprI.js            Count$TotalDamageDoneByThisTurn, joueurs ayant attaqué, Discarded/Exiled du coût, Targeted$CardCounters.ALL/LOYALTY
  forge/lecture/forgeFiltresH.js         CrewedThisTurn, IsSuspected, dealtDamageToYouThisTurn, NoAbilities, withDisturb, lancée depuis le cimetière
  forge/lecture/forgeParamsD.js          Pump CanBlockAmount, ChangesZone ManaNotSpent, RaiseCost AffectedZone
  forge/lecture/forgeParamsE.js          TapAll RememberTapped, DamageAll RememberDamaged, ReplaceDyingDefined (DamageAll, Pump), dealtDamageThisTurn, Enchanted$CardPower
  forge/lecture/forgeParamsF.js          Seek ImprintFound, ManifestDread Amount, GenericChoice AtRandom
  forge/motsCles/forgeMotsClesK.js       Amplify, Ripple sur le sort même
  forge/motsCles/forgeHante.js           Haunt : exil sur une créature, effet rejoué à sa mort
  forge/lecture/forgeExprJ.js            Chroma, dessus de bibliothèque, Count$YouScryThisTurn, hasKeywordLandwalk, Metalcraft, ManaSpent
  forge/lecture/forgeParamsG.js          attackingAlone, blockingAlone, blockedThisCombat, DefendingPlayerCtrl, CanBlockAny, paramètres déjà jugés
  forge/lecture/forgeParamsH.js          Radiance (DealDamage, Pump), Sacrifice Destroy, Seek Types
  forge/regles/forgeVitesseMax.js        ce que la vitesse maximale (« Max speed ») accorde à la carte (lot F140)
  forge/regles/forgeAttacheHote.js       une capacité qui se paie en détachant l'Équipement qui l'accorde (lot F141)
  forge/regles/forgeTaxeExil.js          jouer une carte exilée, mais plus cher (lot F142)
  forge/regles/forgeMainVisee.js         retirer une carte de la main d'un joueur visé (lot F142)
  forge/lecture/forgeChoixE.js           choisir un type de carte, n'importe lequel (lot F144)
  forge/regles/forgeHausseCouleur.js     les sorts d'une couleur coûtent du mana coloré en plus (lot F145)
  forge/regles/forgeControleEngage.js    garder le contrôle tant que la source reste engagée (lot F146)
  forge/regles/forgeFinCombat.js         le jeton copié qui s'exile à la fin du combat (lot F147)
  forge/regles/forgeActiveurs.js         une capacité que n'importe quel joueur peut activer (lot F148)
  forge/regles/forgeSansDegats.js        la créature qui ne reçoit jamais de dégâts (lot F149)
  forge/regles/forgeRetraits.js          une animation qui ôte un type : ne plus être un Équipement, une créature (lot F150)
  forge/regles/forgeMarqueursJoueur.js   écouter les marqueurs qu'un joueur reçoit : énergie, poison (lot F151)
  forge/regles/forgeMarqueursPlafond.js  poser des marqueurs jusqu'à un plafond (lot F152)
  forge/regles/forgeHistoire.js          Storied, et l'histoire durable qu'un joueur garde (lot F153)
  forge/regles/forgeAnte.js              la phrase de mise (ante), lue et sans effet (lot F153)
  forge/motsCles/forgeSuspensionX.js     la suspension à X variable (lot F154)
  forge/regles/forgeLimiteActivations.js un effet qui n'agit qu'à partir de la énième activation du tour (lot F155)
  forge/regles/forgeMarqueursChaque.js   un marqueur de plus de chaque genre déjà porté (lot F156)
  forge/regles/forgeCloneProchain.js     copier « jusqu'à votre prochain tour » (lot F157)
  forge/motsCles/forgeMorphAutre.js      retourner une carte en payant autre chose que du mana (lot F158)
  forge/motsCles/forgeSoifX.js           Bloodthirst X (lot F159)
  forge/regles/forgePietinePW.js         le piétinement par-dessus un planeswalker (lot F160)
  forge/motsCles/forgeChampionListe.js   Champion à deux types (lot F161)
  forge/regles/forgeReductionVariante.js une réduction qui tient à la façon de lancer : marchandé, face cachée (lot F162)
  forge/regles/forgeReduitTypes.js       la réduction du premier éphémère ou rituel du tour (lot F163)
  forge/regles/forgeAttaqueVers.js       forcer une créature à attaquer un adversaire désigné (lot F164)
  forge/motsCles/forgeTravailEquipe.js   Teamwork : engager des créatures en coût facultatif (lot F165)
  forge/motsCles/forgeEpique.js          Epic : ne plus lancer de sort, recopier celui-ci à chaque entretien (lot F166)
  forge/regles/forgePermisFlash.js       une permission de jouer qui porte aussi le flash (lot F168)
  forge/regles/forgeVoyageTemps.js       le voyage dans le temps : ajouter ou retirer un marqueur de temps (lot F169)
  forge/regles/forgeTypeAuHasard.js      un type de créature tiré au hasard dans le deck adverse (lot F172)
  forge/regles/forgeTransforme.js        le filtre des permanents qui montrent leur face arrière
  forge/regles/forgeCompteRetraits.js    compter les marqueurs retirés ce tour (lot F174)
  forge/regles/forgeReflexeChaque.js     un déclencheur réflexe par objet retenu (lot F174)
  forge/motsCles/forgeGardeCouts.js      la garde (Ward) qui se paie en autre chose que du mana (lot F175)
  forge/regles/forgeDevores.js           compter les créatures dévorées à l'entrée (lot F175)
  forge/lecture/forgeFiltresTour.js      des filtres qui se lisent sur le tour ou sur la pile (lot F176)
  forge/regles/forgeTapeur.js            savoir quel joueur engage, et non qui contrôle ce qui s'engage (lot F176)
  forge/forgeCartesJeton.js              des cartes neuves créées en nombre, dans la zone dite (lot F176)
  forge/regles/forgeSoiCimetiere.js      exiler la carte même depuis son cimetière, à son départ du champ (lot F176)
  forge/regles/forgeCamoufle.js          Cloak : entrer face cachée avec la garde {2} (lot F177)
  forge/lecture/forgeParamsSimples.js    des paramètres que le moteur lisait déjà, déclarés (lot F177)
  forge/regles/forgeMainVide.js          Hellbent en nombre et en condition de phase (lot F177)
  forge/motsCles/forgeAvecMots.js        with/without<mot-clé>, surge, Boast, Forecast, bloquer l'équipé
  forge/lecture/forgeExprJoueurs.js      historique de joueur : vie perdue au tour d'avant, surveillances, dés, mana dépensé (trésors)
  forge/lecture/forgeParamsI.js          Pump Card.Self, AtEOT d'Effect, DigUntil attaquant, malédiction attachée à un joueur, MustBeBlockedByAll
  forge/lecture/forgeParamsJ.js          « compte comme » au cimetière (Muscle Burst), Count$ValidSelf, LastStateBattlefield
  forge/lecture/forgeParamsK.js          CheckOnTriggeredCard (les Zubera), dégâts reçus ce tour
  forge/lecture/forgeParamsL.js          EnchantedOwner, CardOwner, attacking ChosenPlayer, la suite d'une régénération
  forge/lecture/forgeParamsM.js          jetons qui retiennent leur source, prévention répartie, marqueurs de la carte retenue
  forge/lecture/forgeParamsN.js          ImprintedLKI, TriggeredCardController$ValidGraveyard
  forge/lecture/forgeParamsO.js          numColorsEQ2, greatestCMC_Creature, TriggerRemembered$CardCounters, protection accordée par statique
  forge/lecture/forgeParamsP.js          EnchantedBy, NonChosenPlayer, Dig FromBottom, Count$Emerged
  forge/lecture/forgeParamsQ.js          jouer avec un autre coût : vie depuis la main, mana ou exil depuis le cimetière
  forge/lecture/forgeParamsR.js          agrégats de lots (attaquants, exilées, convoquées), dégâts « cette partie », exilé par soi
  forge/lecture/forgeParamsS.js          la cible qu'un autre joueur choisit ; marqueurs d'un retour en masse ; flashback gratuit
  forge/lecture/forgeParamsT.js          traversées ignorées, pair ou impair, fouille au hasard, troisième SVar
  forge/lecture/forgeParamsU.js          ce dont le tour se souvient (blocages, main, retournements, marqueurs) ; couleur dominante ; coûts hybrides
  forge/lecture/forgeParamsV.js          mots-clés accordés par un effet : mêlée, flanquement, évanescence, entretien cumulatif, undying
  forge/lecture/forgeParamsW.js          partager avec ce qu'un filtre trouve ; ce que le combat a vu ; bloqueurs, dessous de la bibliothèque
  forge/lecture/forgeParamsX.js          le joueur qui contrôle le plus ; dégâts d'une source à un joueur ; nombres premiers, dés, plus petite main
  forge/lecture/forgeParamsY.js          prévention de combat accordée ; Spawner> au contexte du créateur ; protection choisie par le contrôleur ; AttachAfter
  forge/lecture/forgeParamsZ.js          paramètres isolés : Adamant d'entrée, premier lot de jetons, réduction par étape, combat qui exile, dernier tour d'un joueur
  forge/cartes/forgeUniques.js           ce qu'une seule carte demandait : bouclier de combat, Threshold d'étape, terre engagée pour du mana, part de dégâts exacte
  forge/cartes/forgeUniquesB.js          ce qu'une seule carte demandait, II : défenseur empoisonné, sort sans mana de couleur, régénérations du tour, dégager exactement N
  forge/regles/forgePompesAccords.js     protection accordée pour le tour ou pour toujours ; second coût d'équipement perpétuel ; mobilisation d'un sort sur la pile
  forge/cartes/forgeUniquesC.js          cibles choisies au hasard ; radiance d'une prévention ; enquête que chacun peut refuser ; marqueurs retirés à l'étape de fin ; exil présagé
  forge/cartes/forgeUniquesD.js          capacité à deux coûts ; marqueurs de temps d'une carte suspendue retirés comme des marqueurs ; cause d'un exil ; copie de la prochaine capacité de loyauté ou d'épuisement
  forge/cartes/forgeUniquesE.js          cause d'un déplacement ou d'un retournement ; protection pour toujours, aux couleurs d'un sort ; blocage par deux créatures ; morts qui ne déclenchent rien
  forge/cartes/forgeUniquesF.js          taxe de blocage ; bloquer l'ombre ; blessures gardées au nettoyage ; créatures à mue ; conjurer déclenche
  forge/cartes/forgeUniquesG.js          mots à valeur accordés hors du champ ; capacités moins chères d'un coût de mana ; cible jugée à l'activation ; camoufler de sa main ; rang et faces des dés
  forge/cartes/forgeUniquesH.js          échanger sa vie contre une force ou une endurance ; la vie comme condition ; piocher par le bas ; célérité prêtée ; force négative au combat ; mots-clés partagés
  forge/cartes/forgeUniquesI.js          créature préparée ; portes ouvertes ; terrain joué par permission ; marqueurs ajoutés ou retirés selon une condition ; copie attachée
  forge/cartes/forgeUniquesJ.js          exil au lieu du cimetière, par effet filtré ou par permission ; Panharmonicon jugé sur la cible de l'évènement
  forge/cartes/forgeUniquesK.js          X payé d'une seule couleur ; qui pose les marqueurs ; qui décide à la place du contrôleur ; source d'une capacité contrecarrée détruite ; cible d'une capacité activée
  forge/cartes/forgeUniquesL.js          dégâts d'effet tenus pour du combat ; créature qui blesse son propriétaire ; bataille attaquée ce tour
  forge/motsCles/forgeIntensite.js       intensité (Alchemy) : de départ, perpétuelle, portée par la carte
  forge/motsCles/forgeLicides.js         les Licids : devenir une aura, et l'action spéciale qui y met fin
  forge/motsCles/forgeMutation.js        la mutation : lancer en visant, fusionner au-dessus ou en dessous, partir ensemble
  forge/motsCles/forgeSpecialisation.js  la spécialisation (Alchemy) : cinq faces étiquetées, la couleur de la carte défaussée
  forge/motsCles/forgeDraft.js           « draft a card from its spellbook » : trois noms tirés, une carte conjurée
  forge/motsCles/forgeHeist.js           « heist target opponent's library » : un double volé, lançable depuis l'exil
  forge/regles/forgeJourNuit.js          DayTime, DayTimeChanges, CantChangeDayTime : le jour et la nuit changés par effet
  forge/regles/forgeMelanges.js          Shuffled : le mélange d'une bibliothèque émet son évènement, avec sa cause
  forge/motsCles/forgeAssimilation.js    Assimilate : entrer ou passer sous contrôle, marqueur, créature-artefact Borg
  forge/regles/forgeCopiesChaque.js      CopyForEachCanTarget : une copie du sort pour chaque autre cible possible
  forge/regles/forgePaieFois.js          Mana<…\NumTimes> : payer un coût autant de fois qu'on l'annonce (les Adversaires)
  forge/cartes/forgeUniquesM.js          F225+ : blockedByRemembered, sauter une étape pour un temps, BecomesBlocked, IgnoreGeneric…
  forge/regles/forgeSansMarqueurs.js     CantPutCounter des joueurs (accesseurs) et marqueurs d'entrée interdits
  forge/cartes/forgeUniquesN.js          F233+ : un terrain de chaque type de base, même nom, mana de tout type, Incorporate, remplacements accordés…
  forge/regles/forgeEntretiensEffets.js  Écho payé en défausse ou en sacrifices ; entretien cumulatif dont le coût est un effet
  forge/cartes/forgeUniquesO.js          F236+ : surcharge sans textes de pile, statiques du sort sur la pile, X payé, supertypes animés, conditions du défenseur…
  forge/cartes/forgeUniquesP.js          F240+ : taxe d'attaque en permanents, cibles interdites hors du champ, entrée sans lancement exilée, familles de capacités réduites, animation tant que la source reste engagée, permission de tout joueur, fin de la phase de combat, carte révélée, pièces comptées…
  forge/cartes/forgeUniquesQ.js          F248+ : cleave des autres sorts, terrain qui n'est pas le premier, mémoire remise à zéro au nettoyage, vie offerte en coût, encore à la valeur de mana, défausse choisie par qui regarde, Balance, un de chaque sacrifié, serments, attaques entraînées…
  forge/cartes/forgeUniquesR.js          F254+ : coût facultatif accordé depuis le champ (Defilers), sort exilé de la pile en coût, coûts « unless » relus, attaches interdites, bloqueur retiré du combat, boucle sur les types de carte, cibles qui partagent un type, effet qui attend le prochain tour d'un joueur…
  forge/cartes/forgeUniquesS.js          F261+ : capacité déclenchée par une arrivée (Strict Proctor), lancement par effet à coût réduit, nom pas encore choisi, trieur retenu comme joueur choisi, main révélée en empreinte, traversée du type choisi, jetons de copie en empreinte, mana de toute sorte pour les capacités empruntées, déclencheurs empruntés, descentes comptées…
  forge/cartes/forgeUniquesT.js          F270+ : propriétés de joueur lues par motif, force de la source, phase principale à soi, blessures des adversaires du tour, dégagement du joueur ciblé, attaques du tour, propriété de joueur niée, explorations du tour, annonce des « March », nombre sans plafond, cible jugée sur X, carte du nom de la cible…
  forge/cartes/forgeUniquesU.js          F275+ : ce tour et le suivant, joueur qu’on ne peut cibler, entrée chez l’adversaire choisi, contrôle jusqu’à la fin de son prochain tour, incitation tant qu’on contrôle, surcoût des cartes retenues en exil, fin du prochain entretien, dessus de la bibliothèque d’autrui camouflé ou manifesté, sort de l’une de plusieurs sortes, gain de vie changé en perte, loyauté taxée en mana, kicker et rachat moins chers…
  forge/cartes/forgeUniquesV.js          F280+ : défaussée par un adversaire et mise en jeu, payer avant l’étape pour échapper à un effet, jouer l’exilée jusqu’au prochain entretien, l’exil par remplacement lié à sa source, filtres à argument des désignations (couleur dominante, cartes retenues qui partagent une couleur), phases principales sautées, marqueur de sorte libre…
  forge/cartes/forgeUniquesW.js          F284+ : contrôleur de la carte, source d’un remplacement jugée par un filtre, folie comme propriété, conseil « UnlessAI », agrégats des cartes retenues, copie pressée d’un sort de permanent, nouvelle cible restreinte, « another target », taxe d’un nombre choisi…
  forge/cartes/forgeUniquesX.js          F287+ : marqueurs de la créature retenue, exhumation et équipement comme propriétés, dégâts reçus d’un genre de source, carte remplacée telle qu’elle était, deuxième sort du tour, cyclage à part, pompe suivie d’un sacrifice, cible jugée contre la précédente…
  forge/cartes/forgeUniquesY.js          F291+ : sort qui vous vise, propriétaire de l’attaquant, vie au début du tour, cibles de mêmes couleurs, carte exilée en coût jugée, malédiction d’un autre nom, carte défaussée qui se déclenche elle-même, destruction sans régénération pour une partie, équipements attachés en nombre, déphasé qui ne revient pas…
  forge/cartes/forgeUniquesZ.js          F293+ : couleur du dernier sort lancé, plus gros dégât du tour, défaussées d’un même type, domaine, coût « unless » d’une couleur, mémoires de combat (total reçu, créature blessée, depuis le dernier entretien), filtres de blocage et de mémoire, nombre libre, nom exilé interdit, adversaire à gauche…
  forge/cartes/forgeRaresA.js            F297+ : Radiance qui détruit, dégage ou protège, chaque enchantement qui blesse son contrôleur, « whenever one or more creatures block », cartes surveillées ce tour, destruction remplacée par le retrait des marqueurs et des blessures, entretien sauté, sacrifice d’émergence, entrer en bloquant, crime commis ce tour, terrains dégagés au début du tour, dévotion du sort lancé…
  forge/cartes/forgeRaresB.js            F300+ : choix sous contrainte (valeurs ou forces toutes différentes, force totale bornée), une créature par force présente, nombre de cibles du sort lancé, joueurs attaqués, cibles sans type commun, marqueurs différents au choix, paires de couleurs, une carte par paire de couleurs, traversée du terrain sacrifié, cartes fouillées retenues, un marqueur au choix par créature…
  forge/cartes/forgeRaresC.js            F304+ : cartes gardées après une surveillance, jeton à la couleur choisie, couleur exclue par les permanents présents, retournement face cachée par un changement d'état, carte contemplée qui reçoit la suite, X borné par `XMax$`, une pièce par adversaire, dégâts qu'aucun remplacement ne détourne, X d'une capacité annoncé avant sa cible, X d'une seule couleur dans un coût interne, valeur retenue sur la cible, voix de plus au vote…
  forge/cartes/forgeRaresD.js            F308+ : libellé du choix contraire, capacités perdues sauf celles de mana, fouille bornée à X cartes, marqueurs de la seule cause modulaire, camouflage par joueur désigné, une sorte de marqueur par sorte présente, une créature à soi et une à l'autre, dernière carte en empreinte et ses types de créature, copie qui entre en bloquant, sacrifié gardé en empreinte, filtre de déclencheur comparé à une expression, jump-start, warp et flashback accordés, effet ignoré contre paiement…
  forge/cartes/forgeRaresE.js            F315+ : marqueur ôté d'une carte choisie en exil, dégâts du tour par source, effet au lieu du dégagement, mot-clé et animation du sort gardés pour le permanent, marqueurs d'entrée en nombre calculé…
  forge/regles/forgeReecritures.js       F322+ : la table des tournures de Forge ramenées, à la lecture, à une forme déjà jouée
  forge/cartes/forgeRaresF.js            F322+ : force paire ou impaire, blessé ce tour par une source d'un genre, a combattu ce tour, coûts et X qui suivent le nombre de cibles (Fireball, Firestorm, Hinata)
  forge/cartes/forgeRaresG.js            F324+ : la forme prise en entrant (Primal Clay, Molten Sentry), « any number of » sacrifiés, vie payée et retenue, entrée changée depuis le cimetière, clone embaumé
  forge/cartes/forgeRaresH.js            F326+ : marqueur posé ou dé lancé pour payer, mots-clés payés sans mana, X dans Reinforce, Devour et Modular, artisanat (Craft) avec ses matériaux
  forge/regles/forgeManaSpecial.js       F329 : les manas « Special » de Forge — couleurs parmi ses permanents ou ses matériaux, coût de l'enchanté, symboles meulés
  forge/regles/forgeVieOuMana.js         F330 : le mana phyrexian payé en vie, {2/W} payé de deux manas, K'rrik ; Compleated
  forge/motsCles/forgeMotsJoueur.js      F331 : les mots-clés donnés à un joueur — Winter Orb, « can't search libraries », protections, Piracy
  forge/cartes/forgeRaresI.js            F332 : engager ou dégager en bloc, la partie nulle, le mana qui brûle, la vie changée en pioche, le tour sauté, la taxe d'un sort sur la pile
  forge/cartes/forgeRaresJ.js            F333 : cyclage et équipage à un autre prix, Channel, la taxe de commandant en vie, les créatures non lancées qui entrent ailleurs
  forge/motsCles/forgeMotsTexte.js       F334 : remplacer un mot de couleur ou de type dans le texte d'une carte ; protection, traversée et peur partagées par une statique
  forge/regles/forgeExtensions.js        F334 : les noms d'Arabian Nights, Antiquities, Homelands et War of the Spark, pour les cartes qui jugent l'extension d'origine
  forge/regles/forgeCombatMots.js        F334 : attaquer accompagné, être bloqué par tant, dégâts mortels d'une seule source, dégâts partagés librement, s'adapter, la cascade d'Averna
  forge/cartes/forgeRaresK.js            F335 : boucliers de N dégâts partagés, portes des Rooms ouvertes ou fermées, première pioche en plus, forces échangées, mana d'une couleur choisie
  forge/cartes/forgeRaresL.js            F336 : protection contre un joueur, X fixé par un sacrifice, capacités prêtées une fois par tour, noms choisis par chacun, échange d'Auras
  forge/cartes/forgeRaresM.js            F337 : le prochain sort seulement, le retour en attaquant, les échanges en ronde, attaquer en engageant
  forge/cartes/forgeRaresN.js            F337 : le même mode plusieurs fois, un remplacement posé sur un objet, copies bornées, la cible liée à la première
  forge/lecture/forgeExprK.js            F338 : les comptes qui valaient toujours zéro (Landfall.a.b, plusieurs zones, marqueurs et dégâts du tour), le X fixé par la carte
  forge/lecture/forgeFiltresI.js         F339 : les filtres que la couverture tenait et que rien ne jugeait (seuils en X, dessus d'un genre, Above, joueurs à vitesse maximale)
  forge/regles/forgeDefausseModes.js     F339 : défausser toutes les cartes d'un genre, ou au choix d'un adversaire
  forge/regles/forgeExilAvec.js          F339 : ce qu'une carte exile en creusant, elle l'a exilé
  forge/regles/forgeFinEtape.js          partir plus tard : fin du combat, prochain entretien, votre étape de fin (lot F340)
  forge/lecture/forgeDefiniE.js          ce qui était attaché, l'hôte de l'attache partie, et des joueurs de plus (lot F340)
  forge/regles/forgeEntreContre.js       entrer « attaquant ce joueur » ou un planeswalker à lui (lot F340)
  forge/regles/forgeClonesB.js           devenir la copie d'un modèle désigné ; un effet qui tient à un marqueur (lot F341)
  jeu/jeuBandes.js                       le regroupement (banding) : former une bande, la bloquer d'un bloc, répartir ce que son camp subit (lot F342)
  forge/regles/forgeBoucliersSuite.js    ce qui suit une prévention : la suite qui lit les blessures prévenues (lot F343)
  forge/cartes/forgeRaresO.js            cartes rares : condition de vie, mode choisi par l'adversaire, jeton composé, manifestation choisie (lot F343)
  forge/lecture/forgeCiblesContexte.js   une cible jugée d'après le déclencheur et les variables du script ; le joueur attaqué (lot F343)
  forge/lecture/forgeExprL.js            des quantités et des joueurs qu'on lisait à zéro : types d'une carte, joueurs attaqués, l'autre joueur (lot F344)
  forge/regles/forgeVerrous.js           ce qu'une statique a choisi, exilé ou empreint ; les sorts et les terrains du tour selon leur zone (lot F344)
  forge/cartes/forgeRaresP.js            les règles qu'un permanent change : monarque, blocage engagé, source incolore, pièces, sens du tour (lot F345)
  forge/cartes/forgeRaresQ.js            effroi, duel, indices, entraînement, dégâts prévenus ; marqueurs de chaque sorte, blocage forcé, enchères (lot F345)
  forge/cartes/forgeRaresR.js            ce qu'on aurait reçu changé en autre chose (vie, jetons, arrivée), miracle et présage accordés, sorts détournés, ne pas pouvoir attaquer un joueur retenu (lot F346)
  forge/regles/forgeCouleursTout.js      Colors$ All : devenir des cinq couleurs (Tam, Mindful First-Year)
  forge/regles/forgeAttaches.js          « whenever it becomes attached » : l'évènement `attache`, `TriggeredTarget` comme hôte
  forge/regles/forgeDeclencheursG.js     fourrager (`Forage`), `CounterTypeAddedAll`, `Taps | NoResolvingCheck`
  forge/regles/forgeInterditsB.js        CantTransform, CantCrew, la somme des modes d'une statique
  forge/regles/forgeDestructions.js      « si elle devait être détruite, à la place… » (Crackling Emergence)
  forge/regles/forgeCoutsD.js            les coûts qui retiennent une carte : BeholdExile, ChooseCard ; le filtre `warped`
  forge/motsCles/forgeWarp.js            warp avec vie, warp depuis le cimetière ; `MayPlayPlayer` ; `ValidSA` d'une permission
  forge/regles/forgeFinalite.js          entrer avec un marqueur parce qu'on a été lancé par permission ; marqueur de finalité
  forge/regles/forgeDefausseDefinie.js   `Discard | Mode$ Defined` : défausser des cartes désignées
  forge/lecture/forgeExprE.js            `Count$ChosenSize`, `FatefulHour`, `LeastCardPower`, un « You may » de ChooseCard
  forge/regles/forgeManaChaque.js        `Each$` du mana, et le solveur qui essaie chaque option d'une source à N mana d'une couleur
  forge/lecture/forgeCiblesPile.js       viser une capacité sur la pile : détourner (Deflecting Swat), contrecarrer (Stifle)
  forge/regles/forgeDephasage.js         le phasing : hors du champ sans le quitter, de retour au dégagement
  forge/regles/forgeFouilles.js          fouiller sa bibliothèque : SearchedLibrary, cartes révélées
  forge/regles/forgeCapacitesAccordees.js GainsAbilitiesOf : avoir les capacités activées des autres
  forge/regles/forgeEffetsK.js           des effets de plus : la protection de la couleur d'une carte visée
  forge/motsCles/forgeBatailles.js       les batailles : défense, protecteur, vaincre, lancer la face arrière
  forge/regles/forgeEffetsJ.js           des effets durables : un nombre retenu par l'effet (SetChosenNumber)
  forge/regles/forgeMarqueursC.js        marqueurs et dés : retenir l'armée, N fois, par objet désigné, au plus N, pairs et impairs
  forge/motsCles/forgeMotsClesG.js       les mots-clés, IV : évasions du tour, prévention, Training, Undaunted, Gravestorm, règles de deck sans effet en jeu
  forge/regles/forgeStatiquesC.js        des statiques refusées : hexproof contre un genre de sources, jouer d'en haut sous condition, ne plus piocher
  forge/regles/forgeStatiquesD.js        activer comme avec la célérité, ignorer la règle des légendes, ne pas sacrifier ni payer de vie, limiter attaquants et bloqueurs
  forge/lecture/forgeDefiniC.js          ce que Defined$ désigne encore : défenseur adversaire, sacrifié, joueurs par propriétés, bibliothèque, pile
  forge/lecture/forgeExprD.js            des quantités sur les joueurs : vie perdue ce tour, groupes de joueurs, combien en ont la propriété
  forge/lecture/forgeFiltresD.js         des propriétés de filtre, II : choisi, retenu, visé, cmc pair, force égale à l'endurance, plus de terrains que vous
  forge/regles/forgeCoutsC.js            ce que les statiques font au coût de jouer : vie pour mana, autre coût accordé, capacités moins chères, flash
  forge/lecture/forgeFiltresC.js         des propriétés de filtre de plus : type de terrain de base, coût {0} ou {1}, nom déjà pris, type partagé avec le commandant
  forge/lecture/forgeDesignes.js         désigner et filtrer : NotDefinedTargeted, désignations pointées, choisir parmi des désignés, la force du sort qui déclenche
  forge/forgeAlias.js                    ce que Forge a tiré de Pump : TargetOnly, Bookkeeping, EndOfTurn, Nothing — chargé après tous les forge*.js
  forge/regles/forgeActivations.js       la mise sous tension (PowerUp), lancer une copie pour un autre coût, le mana venu de créatures, Count$YourTurns
  forge/lecture/forgeChoixMultiples.js   chacun choisit parmi les siens, DigMultiple, des marqueurs pris parmi plusieurs permanents, la cible chez le joueur du déclencheur, la copie non légendaire
  forge/motsCles/forgePaliers.js         les paliers : Station, niveaux de classe, portes des Rooms, vitesse
  forge/motsCles/forgeMotsClesB.js       les mots-clés des permanents, suite : déclencheurs synthétiques et règles du combat
  forge/motsCles/forgeMotsClesC.js       les mots-clés de lancement, suite : entwine, replicate, casualty, squad, offspring, blitz, warp, embalm, encore, transmute, ninjutsu, plot
  forge/motsCles/forgeMotsClesD.js       les mots-clés des permanents, troisième partie : annihilator, renown, rampage, mobilize, mentor, graft, backup, sunburst, devour, ascend, strive, Leylines
  forge/motsCles/forgeMotsClesE.js       les mots-clés de lancement, II : overload, awaken, sneak, mayhem, gift, bargain, conspire, emerge, splice ; firebending, cipher
  forge/motsCles/forgeMotsCles.js        les mots-clés de Forge (`K:`)
  forge/forgeDefinition.js               d'un script de Forge à une définition de jeu
  bots/iaValeur.js                       ce que vaut une carte, un permanent, un adversaire
  bots/iaChoix.js                        garder sa main, cibler, chercher, défausser
  bots/iaPriorite.js                     ce que le joueur automatique fait de sa priorité — jamais perdre de la vie ou activer du mana de pile sans un sort que ce mana rend payable
  bots/iaCubelet.js                      quelle carte de sa main un joueur automatique pose en terrain, au cubelet
  bots/iaActiveurs.js                    l'IA et les capacités que tout joueur peut activer (lot F148)
  bots/iaCombat.js                       attaquer et bloquer
  bots/iaEvaluation.js                   ce que vaut une position : la note commune que le combat calculé et la recherche comparent
  bots/iaCombatCalcul.js                 le combat calculé : alpha-bêta à deux niveaux sur un modèle réduit du combat
  bots/iaMulligan.js                     garder sa main, ou non, par tirages de la bibliothèque
  bots/iaAgent.js                        un joueur automatique, ses niveaux, la version de l'IA
  bots/iaRecherche.js                    les niveaux moyen et fort : essayer ses coups sur une copie de la partie

  — ce qui vient du dehors —
  oracle/champsJeu.js                    ce que le moteur demande à une carte : mots-clés, loyauté, faces
  interface/symboles.js                  les symboles de mana
  cartes/scryfallApplique.js             verser une réponse de Scryfall dans une carte
  cartes/scryfall.js                     la file d'attente vers Scryfall
  suggestions/recherches.js              les recherches nommées chez Scryfall
  decks/decksStockage.js                 les dossiers de deck, rangés et relus
  simulation/simSources.js               ce qui s'assoit à un siège de la simulation : un deck de l'atelier, externe ou non
  socle/stockage.js                      la sauvegarde locale
  fenetres/fenSauvegarde.js              les sections « Sauvegarde » et « Catalogue »
  socle/idb.js                           le magasin IndexedDB
  cloud/nuagePaquet.js                   ce qui voyage d'un appareil à l'autre, et sous quelle forme
  cloud/nuageFusion.js                   fusionner deux appareils sans rien perdre
  cloud/nuageDropbox.js                  l'adaptateur Dropbox : PKCE, et le `rev` comme verrou
  cloud/nuage.js                         la synchronisation : sa configuration, et son calendrier (à l'ouverture, puis sur demande)
  cloud/nuageDiagnostic.js               éprouver la connexion, étape par étape
  cloud/nuageVersions.js                 revenir à une version antérieure du fichier, lue dans l'historique de Dropbox
  suggestions/edhrec.js                  les statistiques d'EDHREC pour un commandant
  suggestions/edhrecForme.js             deviner la forme des pages de thèmes d'EDHREC
  suggestions/edhrecThemes.js            l'index des thèmes EDHREC
  cartes/sets.js                         les sets publiés par Scryfall
  cartes/gameChangers.js                 la liste des « Game Changers »
  cartes/archive.js                      lire l'archive Scryfall
  cartes/catalogue.js                    tenir le catalogue à jour
  suggestions/candidats.js               des enregistrements de l'archive aux cartes candidates
  decks/inconnues.js                     les cartes importées sans fiche, complétées par l'archive

  — les sections —
  decks/decksSection.js                  les sections « Mes decks » et « Decks externes » : les vignettes
  decks/decksTrouves.js                  un deck trouvé ailleurs : sa vignette, sa liste, son ajout parmi les externes
  decks/precons.js                       la section « Préconstruits » : les decks vendus par Wizards
  decks/topCedh.js                       la section « EDHREC » : les cent commandants du cEDH et leur deck moyen
  decks/decksIllustration.js             la carte qui illustre un deck (choix, commandant, carte phare) et la pose de son image
  decks/decksResume.js                   ce que porte une vignette de deck : couleurs, valeur, dernière synergie et dernier palier
  collection/wishlistSection.js          la section « Liste d'achats »
  simulation/simCollection.js            la couverture de la collection, dans les paramètres (« Cartes Forge ») : part comprise, partielles, injouables
  collection/acquisitionSection.js       la section « Acquisition en cours » : commandé, pas encore reçu
  graphe/graphe.js                       graphe des capacités
  collection/stats.js                    statistiques
  collection/statsProfil.js              le profil de la collection : archétypes EDHREC, rôles, tribus, mots-clés (calcul pur)
  collection/statsThemes.js              charger un lot de thèmes EDHREC pour ce profil, avec compteur
  collection/statsSection.js             la page « Statistiques » : le profil mis en page, rattrapé à l'arrivée
  collection/genVivier.js                générateur de deck : les cartes jouables, le commandant et les couleurs possibles
  collection/genDeck.js                  générateur de deck : les sorts, notés par lots avec `noteCarte()`
  collection/genTerrains.js              générateur de deck : terrains non basiques puis terrains de base
  cube/cubePlan.js                       le plan d'un cube : tailles, sections, courbe, archétype de chaque paire
  cube/cubeCouleurs.js                   les couleurs qu'un cube emploie, et la composition libre d'un cubelet
  cube/cubeVivier.js                     les cartes admissibles dans un cube, et le portrait de chacune
  cube/cubeSynergie.js                   les liens du graphe entre les cartes d'un cube, à la composition et sur sa page
  cube/cubeGenere.js                     composer un cube, place par place
  cube/cubelet.js                        le cubelet : ce qu'il admet, ses règles, et son installation à la table
  cube/cubes.js                          les cubes rangés dans `S` : créer, refaire, verrouiller, remplacer, bilan
  cube/draft.js                          le draft : boosters, passes, prises
  cube/draftBots.js                      ce que prend un bot
  cube/draftDeck.js                      des 45 cartes prises au deck de 40
  cube/cubeCartes.js                     les cartes d'un cube, en lignes ou en vignettes, et leurs trois gestes
  cube/cubeStats.js                      les statistiques d'un cube : courbe, types, couleurs, raretés, prix
  cube/cubeSection.js                    la page « Cubes » : la liste, un cube ouvert
  cube/draftSection.js                   le draft à l'écran : le booster, puis les decks de chacun
  cube/epreuve.js                        l'épreuve d'un cube : des drafts de bots, puis tous les duels
  cube/epreuveBilan.js                   ce qu'une épreuve retient, le taux de victoire d'un groupe de decks et sa marge
  cube/epreuveStockage.js                les épreuves gardées dans IndexedDB, et les decks des bots
  cube/epreuveSection.js                 l'épreuve à l'écran : l'avancement, puis le bilan
  suggestions/notation.js                la note d'une carte candidate
  suggestions/vivier.js                  le vivier des candidates, et son empreinte
  suggestions/sugOrdre.js                l'ordre gelé des propositions
  suggestions/sugAttente.js              un ajout au deck ne renote pas sans qu'on le demande
  suggestions/sugCommandants.js          les commandants du deck, en tête de l'onglet EDHREC
  suggestions/sugListes.js               le fond commun des trois listes de propositions
  suggestions/sugGraphe.js               la section du graphe : ce qui se branche sur les nœuds
  suggestions/sugEdhrec.js               la section EDHREC : ce que les decks recensés recommandent
  suggestions/sugCatalogue.js            la section du catalogue : tout le classement
  suggestions/suggestions.js             les trois sections des propositions
  collection/collection.js               la section Collection, et la suppression d'une carte
  collection/collectionDates.js          les dates d'ajout des cartes de la collection
  fenetres/fenImport.js                  importer une liste de cartes
  fenetres/fenAjout.js                   ajouter une carte à la main (les deux listes annexes)
  suggestions/rechercheSection.js        le champ de recherche d'une section, et ses propositions
  socle/annexes.js                       la réserve et l'étude
  decks/deck.js                          ce qu'il y a dans le deck, et les gestes qui l'y mettent
  decks/legaliteFormat.js                ce que le format reproche au deck : taille, exemplaires, cartes bannies, commandant, réserve
  decks/legalite.js                      ces reproches, ceux du budget et des restrictions, et l'équilibre des rôles
  decks/deckSection.js                   la section Deck
  decks/deckInconnues.js                 les cartes connues de nom seulement : complétées d'elles-mêmes (archive, fiches de simulation, puis Scryfall), annoncées sinon
  interface/ficheVisuel.js               le visuel de la fiche, et le bouton qui ouvre ses éditions
  fenetres/fenEditions.js                la fenêtre des éditions d'une carte : la grille, le halo de l'édition retenue, « griser »
  interface/fiche.js                     la fiche détaillée d'une carte
  interface/ficheParcours.js             ouvrir une fiche, et feuilleter la liste d'où elle vient
  simulation/simCartes.js                d'un nom de carte à sa fiche de jeu, cartes des decks externes comprises
  simulation/simPreparation.js           d'un deck à un siège de table
  simulation/simStats.js                 ce qu'on retient d'une partie, et d'un lot
  simulation/simIncertitude.js           la marge à 95 % d'un écart, dessinée et dite en mots
  simulation/simDetails.js               la durée des parties, les victoires selon les mulligans et les terrains du quatrième tour
  simulation/simStockage.js              les résultats des lots, gardés et comparés
  simulation/simulation.js               un lot de parties, par tranches
  simulation/simSection.js               la section « Simulation », sous « Construire » : le deck en cours contre ses adversaires
  simulation/simResultats.js             les résultats d'un lot, l'historique, le classement
  simulation/simSeries.js                les courbes d'un lot, tour après tour : moyenne et écart-type de chaque mesure, par deck
  analyse/anaTirages.js                  ce que le hasard réserve au deck : loi hypergéométrique, parties d'essai à graine
  analyse/anaCombos.js                   les combos infinis à deux cartes les plus connus
  analyse/anaPalier.js                   le palier du Commander qu'un deck peut revendiquer
  analyse/anaFamilles.js                 ce que le deck fait : familles de capacités, mots-clés, interaction, terrains
  analyse/anaSynergie.js                 à quel point les cartes du deck se parlent : le score, les pivots, les isolées
  analyse/anaGraphiques.js               tuiles, barres et colonnes de l'onglet Analyse
  analyse/anaVueDeck.js                  la synthèse, la courbe et les types, le prix
  analyse/anaVuePalier.js                l'échelle des paliers, les critères, les combos
  analyse/anaVueMana.js                  couleurs, mains de départ, mise en place
  analyse/anaVueFamilles.js              familles de capacités, rôles, mots-clés, interaction
  analyse/anaVueSynergie.js              le score de synergie, et ce qu'en dit EDHREC
  analyse/anaMain.js                     la main d'essai
  analyse/anaSection.js                  l'onglet « Analyse »
  forge/forgeDepot.js                    les scripts de Forge, téléchargés de GitHub et gardés
  forge/forgeVue.js                      la section « Cartes Forge » et « Ce qu'il manque au moteur »
  graphe/lectureGraphe.js                quelle lecture pour le graphe : le script ou le texte

  — l'interface commune —
  socle/outils.js                        échapper, formater un prix, souffler un mot
  socle/theme.js                         le thème clair et le thème sombre
  fenetres/dialogue.js                   la fenêtre modale, une à la fois
  fenetres/brouillon.js                  les réglages qui n'agissent qu'à « Appliquer »
  cartes/couleurs.js                     le nom des combinaisons de mana
  interface/apercu.js                    l'aperçu volant sous le curseur
  cloud/versions.js                      les éditions d'une même carte
  interface/tuiles.js                    vignette et ligne d'une carte, et celles d'une proposition
  interface/ancre.js                     garder sa place dans le défilement
  socle/differe.js                       ce qu'on ne calcule que sous les yeux
  socle/recalcul.js                      les recalculs annoncés, par tranches
  interface/icones.js                    les icônes, tracés Lucide recopiés sur place : `icone(nom)`
  interface/entete.js                    l'en-tête, seul en haut et collant, et les onglets
  socle/espaces.js                       les cinq espaces qui rangent les neuf onglets, et le résumé replié du téléphone
  socle/rendu.js                         `renderAll()`, l'unique porte du repeint

  — les fenêtres —
  fenetres/fenFormat.js                  format de jeu
  fenetres/fenParametres.js              sauvegarde locale, synchronisation, apparence, catalogue
  fenetres/fenNuage.js                   la section « Synchronisation » de cette fenêtre
  fenetres/fenVersions.js                la fenêtre des versions synchronisées : la liste, l'aperçu, la restauration
  fenetres/fenBudget.js                  budget du deck et préférences d'achat
  fenetres/fenDeck.js                    la configuration d'un deck : nom, règles, budget, restrictions
  fenetres/fenGenere.js                  la fenêtre « Générer un deck » : format, archétype, commandant
  fenetres/fenCube.js                    les fenêtres du cube : créer, refaire, ajouter, exporter, préparer un draft
  fenetres/fenEpreuve.js                 la fenêtre qui prépare l'épreuve d'un cube
  fenetres/fenFiltres.js                 filtres de la collection
  fenetres/fenAffichage.js               vue, colonnes, groupement et tri d'une liste de cartes
  fenetres/fenCibles.js                  les objectifs par rôle du deck
  fenetres/fenListes.js                  listes déroulantes des archétypes et des éditions
  cartes/boiteCatalogue.js               progression du chargement de l'archive Scryfall
  fenetres/fenExport.js                  export du deck, liste d'achats, effacement
  fenetres/fenComportement.js            décrire à la main ce que fait une carte
  fenetres/fenJournal.js                 revoir une partie d'un lot

  — les gestes —
  decks/gestesDecks.js                   créer, ouvrir, configurer, dupliquer, supprimer un deck
  decks/gestesTrouves.js                 les gestes des préconstruits et du top cEDH
  cube/gestesCube.js                     les gestes du cube et du draft
  collection/gestesStats.js              charger les thèmes, déplier un bloc, ouvrir et lancer le générateur
  collection/gestesAcquisition.js        commander, recevoir, annuler une acquisition
  decks/gestesVue.js                     fermer, cocher une couleur, changer d'onglet
  cloud/gestesReglages.js                « Appliquer » des fenêtres de réglage, jauges, pagination
  decks/gestesDeck.js                    monter, démonter, garer, ouvrir une fiche
  cloud/gestesDonnees.js                 sauvegarde, archive, EDHREC, import
  cloud/gestesNuage.js                   connecter, synchroniser, déconnecter
  suggestions/gestesGraphe.js            isoler un nœud, allonger une liste, ouvrir une vignette
  simulation/gestesSimulation.js         lancer un lot, décrire une carte, revoir une partie
  analyse/gestesAnalyse.js               le sommaire de l'analyse, la main d'essai

  — la table interactive et sa liaison —
  table/qrCorps.js                       le corps fini du QR code, et Reed–Solomon
  table/qrMatrice.js                     la grille d'un QR : motifs fixes, format, ordre, masques
  table/qrEcrit.js                       écrire un QR code, et son SVG
  table/qrBinarise.js                    d'une image de caméra à du noir et du blanc
  table/qrReperes.js                     trouver un QR dans une image
  table/qrLit.js                         lire un QR repéré : perspective, format, correction
  table/camera.js                        lire un QR avec la caméra
  table/liaisonCode.js                   ce que les deux QR transportent, au plus court
  table/liaisonSdp.js                    lire une description WebRTC, en rebâtir une
  table/liaison.js                       deux navigateurs reliés sans serveur
  table/tableHote.js                     la partie que ce navigateur héberge
  interface/visuels.js                   le visuel de chaque face par son nom : versos, jetons, emblèmes
  interface/visuelsLocaux.js             les visuels gardés dans IndexedDB, chargés d'avance (decks, partie)
  cartes/cartesFr.js                     les cartes en français : nom, type et texte imprimés, la surcouche
  table/tableImages.js                   le visuel d'une carte à la table : gardé, connu, ou demandé par lots
  table/tableMotsCles.js                 les mots-clés d'une créature, en icônes sur la carte et en mots dans la loupe
  table/tableCartes.js                   une carte posée sur la table : visuel, force, marqueurs, engagement
  table/tableJoueurs.js                  le cartouche d'un joueur : vie, main, bibliothèque, cimetière
  table/tableDispositions.js             Arène, Couloirs, Tour de table : trois façons de disposer la table
  table/tableLoupe.js                    voir une carte en grand, d'un appui long
  table/tablePhases.js                   les phases du tour en points, et qui a la priorité
  table/tablePanneau.js                  un joueur ou les étapes du tour, écrits en toutes lettres d'un toucher
  table/tableLiens.js                    qui vise, attaque et bloque qui : les traits à montrer, et les mêmes en mots
  table/tableFleches.js                  les liens de la pile, et les traits gardés d'un tracé à l'autre
  table/tableFaisceaux.js                les flèches du combat, réunies en faisceaux ; les blocages
  table/tableAttaque.js                  attaquer en tirant une créature vers sa cible
  table/tableEclairs.js                  les liens de la pile en arcs électriques : quand ils crépitent, quand ils se calment
  table/tableBilanCourbe.js              la courbe de vie du bilan, en deux formats, et le tour qu'on y choisit
  table/tableBilan.js                    le bilan d'une partie finie : courbe de vie, tournants, ce que chacun a fait
  table/tableRendu.js                    la table, peinte depuis une vue, région par région
  table/tableQuestions.js                répondre à une question du moteur, à la main
  table/tableCombat.js                   attaquer au doigt ; l'état d'une carte pendant un combat
  table/tableBloque.js                   bloquer en glissant une créature sur son attaquant
  table/tableFront.js                    la ligne de front : la pile et le bouton de tour
  table/tablePile.js                     la pile en profondeur, un tunnel qu'on fait défiler d'un glissé
  table/tableDecale.js                   descendre la ligne de front sur son propre champ, d'une poignée
  table/tableEclats.js                   ce que l'œil voit d'un coup : élan, entaille, éclats, carte tranchée
  table/tableCoups.js                    les coups qui portent, lus d'une vue à la suivante
  table/tableLever.js                    lever une carte puis la jouer, ou la pousser vers le haut
  table/tableSons.js                     les sons synthétisés et les vibrations de la table
  table/tableRessenti.js                 sons, vibrations et points de vie, lus d'une vue à la suivante
  table/tableMouvements.js               les cartes qui voyagent d'une zone à l'autre
  table/tableSalon.js                    le salon : qui s'assoit, avec quel deck
  table/jouerSection.js                  la page « Jouer » : la nouvelle partie, le salon et la couverture du deck
  table/tableLiaison.js                  les invités de l'hôte
  table/tableInvite.js                   rejoindre la table d'un autre
  table/tableReprise.js                  reprendre une partie après un rechargement
  fenetres/fenArrets.js                  les arrêts de la table
  table/gestesTable.js                   les gestes de la table interactive

  socle/app.js                           l'aiguillage et le démarrage
```

Les seize sections de la page se répartissent en quinze onglets, et les quinze onglets en cinq **espaces**
(`ESPACES`, `js/socle/espaces.js`) : **Collection** (Cartes, Statistiques, Achats), **Decks** (Mes decks, Externes, Préconstruits, EDHREC, Cubes), **Construire** (Liste,
Analyse), **Suggestions** (Graphe, EDHREC, Catalogue) et **Jouer**. Neuf onglets à plat ne tenaient
pas dans une barre : sur un téléphone, quatre restaient cachés derrière un défilement que rien ne
signalait. La barre des espaces est fixe en bas jusqu'à 640 px, devient un rail à gauche au-delà, et
pose ses libellés à côté des icônes à partir de 1024 px ; sa hauteur (`--h-barre`) et la largeur du
rail (`--l-rail`) sont des constantes CSS, dont la page et le toast tiennent compte. Un espace qui
porte plusieurs vues les montre en sous-onglets dans l'en-tête collante — ce sont les neuf boutons
d'hier, ceux des autres espaces masqués —, et la rangée disparaît pour un espace d'une seule vue.
Les onglets restent la seule vérité : `S.onglet` en nomme un, l'espace s'en déduit (`espaceDe()`),
rien de neuf ne se sauvegarde, et une sauvegarde d'hier s'ouvre telle quelle. Ouvrir un espace
rouvre la dernière vue qu'on y regardait (`DERNIERE_VUE`, gardée le temps de la séance comme le
défilement de chaque page). Les decks externes ont leur sous-onglet (`externes`, section `secM`, page `pageExternes`) : un deck qu'on bascule de l'un à l'autre
quitte l'écran, et le message qui suit le geste dit dans quel onglet il est allé ; la pastille du deck ouvert, dans l'en-tête, mène à celui où il est rangé. Le point d'un travail de fond
ou d'une page vieillie, posé sur un onglet, est repris par son espace (`majPointsEspaces()`) : il
reste visible quand l'onglet est caché dans un autre espace. Il est dessiné par le bouton lui-même
(`::after`) et non par un élément enfant, que la réécriture du libellé emportait. **Decks** porte la liste des decks, **Wishlist** l'acquisition en cours puis la liste d'achats commune,
**Collection** porte les statistiques puis la collection, **Deck** porte le
deck, **Analyse** l'analyse du deck ouvert (plus bas), **Graphe** porte le graphe des capacités puis les pistes branchées sur les nœuds qu'on y
isole, **EDHREC** porte les statistiques du commandant et les cartes que les decks recensés
recommandent — groupées et triées à part, avec deux tris qui n'existent que là : le taux
d'inclusion et la synergie —, **Catalogue** porte le classement complet, groupé et paginé,
**Simulation** fait jouer le deck contre d'autres decks de l'atelier, menés par des joueurs automatiques (plus bas). La table
`ONGLETS` (`js/socle/etat.js`) est la seule à les répartir ; l'onglet ouvert tient dans `S.onglet` et se
conserve d'une séance à l'autre — un nom qu'un onglet d'hier portait est traduit par
`ONGLETS_ANCIENS`. Les sections sont rendues à chaque fois, celles qu'on ne
regarde pas comprises : une page masquée n'est pas mise en page, et changer d'onglet ne demande
alors aucun rendu. **Trois font exception** — les pistes du graphe, EDHREC, le catalogue : elles
lisent une même notation qui coûte des secondes, et ne se calculent que sous les yeux
(`js/socle/differe.js`, plus bas). L'analyse et la simulation suivent la même règle, chacune pour son compte. L'en-tête garde quatre pastilles — le deck ouvert, la barre de mana et le nom de la
combinaison, le format, le budget — et trois commandes au coin haut-droit : le bouton de l'**affichage**, celui
des **filtres** et l'**engrenage**, qui ouvre en une fenêtre la sauvegarde locale, l'apparence et le
catalogue. Les trois voisinent parce qu'elles règlent la vue, non ce qu'elle montre. L'en-tête est
une grille — le titre, les décomptes, les commandes — et non plus un coin ancré hors du flux, dont la
réserve de 260 px devenait fausse dès qu'un libellé changeait de langue ; sous 1440 px, les décomptes
passent sous le titre, sur toute la largeur. Sous 640 px, les décomptes se replient derrière un
bouton « Résumé » qui nomme le deck ouvert : dépliés, ils prenaient un quart de l'écran avant la
première carte. Un bouton « Stats » avait été retiré pour avoir doublé un repli automatique en CSS ;
celui-ci n'en double aucun : c'est le CSS seul qui décide où le repli existe, et le bouton ne fait
qu'ouvrir et fermer, sans rien sauvegarder.
Les pastilles suivent l'ordre des questions : sur quel deck travaille-t-on — elle précède tout, le
format, les couleurs, le budget et les objectifs étant désormais ceux de ce deck-là —, puis quelles
couleurs, quel format, puis les puces en vigueur et le budget. Le format
venait après ces puces, dont le nombre change : il se déplaçait d'un rendu à l'autre. Chaque puce
porte sa croix ; un bouton « Tout effacer » les suivait, qui doublait le « Réinitialiser » de la
fenêtre des filtres et dont la place variait au gré des puces — on visait la croix d'un filtre, on
effaçait les cinq autres.
Deux pastilles disaient ici ce que la collection retenait et ce que le catalogue contenait ; les
sections le disent déjà, et mieux — la phrase de causes de la collection énumère ce qui écarte chaque
carte, `ligneCatalogue()` compte les candidates avec le motif des écartées. Les retirer épargne à
chaque rendu de l'en-tête un filtrage complet de la collection et un parcours de tout le catalogue,
soit deux fois par repeint, `renderB()` redemandant `renderTop()` après `renderAll()`. La pastille du
format ne porte plus que le format : la taille du deck et sa conformité sont dans l'onglet Deck, qui
les détaille. Les identifiants internes des sections
(`secB`…`secH`, `renderB`…`renderH`) ont gardé leur lettre d'origine, que les rendus connaissent ;
plus aucune lettre n'est affichée, les onglets ayant pris ce rôle.

**Statistiques de la collection et générateur de deck.** Le sous-onglet « Statistiques » (`statistiques`,
sections `secA` puis `secC`, page `pageStatistiques`) montre ce que la collection contient : ses
archétypes, ses rôles, ses tribus, ses mots-clés, puis les totaux et la courbe de l'ancienne section.
Quatre décisions à ne pas défaire. **Un archétype, ici, est un thème EDHREC et rien d'autre** : aucun
détecteur local ne le devine, et hors ligne le bloc dit ce qui manque et propose de charger les thèmes
plutôt que d'inventer un classement. Le profil (`profilCollection()`, `js/collection/statsProfil.js`) ne **sauvegarde
rien** — il se recalcule depuis `S.collection`, gardé tant que ni la collection ni les thèmes chargés ne
bougent —, donc aucun champ de `S`, aucune migration. La page ne se calcule que sous les yeux, comme
l'analyse (`rattraperStats()`, appelé par `activerOnglet()`). Et EDHREC publie plusieurs centaines de
thèmes : un lot (`chargerThemesStats()`) prend les soixante plus populaires, le bouton en offre la suite,
et cinq échecs d'affilée l'interrompent ; pendant le lot, `ARCH_BASE.lot` coupe la sauvegarde
IndexedDB et le repeint que `chargerThemeEdhrec()` ferait à chaque thème.

Le **générateur** (`genererDeck()`, `js/collection/genDeck.js`) n'a pas de moteur de notation à lui : le deck neuf
devient le deck ouvert, et `noteCarte()` juge les cartes de la collection contre ce qu'il contient,
par lots de huit — une carte posée change le prix des autres. L'archétype visé ne passe pas par
`noteCarte()` : il pèse en bonus, dans le générateur. Le vivier est le sien (`genCartes()`), non celui des
suggestions, qui mêle budget, achats et filtres d'en-tête ; la légalité se lit sur le format *voulu*.
Le deck est installé sans `activerDeck()`, qui lancerait un recalcul complet sur un deck vide : le
recalcul se fait une fois, à la fin, et un échec rend le deck d'avant. Jamais d'achat caché — une
collection trop courte donne un deck incomplet, dit comme tel —, sauf les terrains de base, réputés
possédés et ajoutés à la collection au besoin. La fenêtre (`js/fenetres/fenGenere.js`) n'utilise pas le brouillon :
ses choix vivent dans `GEN_CHOIX` et ne sont lus que par « Générer ».

**Un déclencheur large compte pour un.** Toute carte non-terrain produit « lancement de sort » du
seul fait d'être lançable, toute permanente produit « arrivée en jeu » du seul fait d'arriver
(`analyze()`, `js/graphe/analyse.js`) : une carte qui se déclenche « quand vous lancez un sort » se relie
ainsi à chacun des soixante sorts du deck, et affichait soixante interactions pour une seule
propriété. `classeLiens()` (`js/graphe/liens.js`) ne nomme pourtant aucun concept — il compte : au-delà du
quart du deck, un même déclencheur ne s'intègre plus à chaque carte mais au deck. Le décompte des
interactions ne retient alors que les liens précis, les cartes que seul un déclencheur large atteint
se disent entre parenthèses — « 2 (+60) » —, et le score ne touche pour elles qu'une prime bornée à
rendement décroissant au lieu d'une interaction par carte. Le critère suit le deck qu'on construit,
sans liste de concepts à tenir à jour.

Encore faut-il que le déclencheur soit lu en entier. Les sous-types venaient d'une liste de
vingt-et-un mots codée dans `qualifieDeclencheur()` (`js/graphe/effets.js`) : Magic en compte près de trois
cents, et « whenever you cast a **turtle** spell » n'y trouvait pas son compte — la restriction était
perdue, et la carte se reliait à tous les sorts du deck. Le sous-type se lit désormais à sa **place**,
entre « cast » et « spell » : ce qui n'est ni un type de carte, ni une négation, ni une tournure de
compte est un sous-type, sans liste à tenir. Le lien devient alors strict, car la carte lancée porte
ses sous-types sur sa ligne de type — sa production de lancement est marquée `intrinseque`
(`js/graphe/analyse.js`) — tandis qu'une production d'effet, qui ne dit pas ce qui sera lancé, garde son
demi-crédit.

**Deux lectures pour le graphe.** La lecture du texte (`analyseTexte()`, `js/graphe/analyse.js`) cherche ses
motifs dans l'anglais, et se trompe de façon prévisible : un mot de capacité devant le déclencheur (« Landfall — Whenever… ») le cachait
entier, « whenever you attack » n'était pas « attacks », « if you didn't cast a spell » devenait un
déclencheur, un jeton « with flying » donnait le vol à la carte, « sacrifice a land » faisait un
exutoire à créatures. Les scripts de Forge, déjà téléchargés pour le moteur, écrivent tout cela
rangé : la lecture de Forge (`analyseForge()`, `js/graphe/grapheForge.js`) en tire les **mêmes capacités**
que celle du texte (`capacitesTexte()`) — un `from`, un `to`, une qualification —, et
`assembleAnalyse()` en fait les arcs, les déclencheurs et les productions quelle que soit leur
source. Le croisement, la notation, les rôles et le graphe ne savent pas d'où vient une capacité.
Forge ne relie pas les cartes entre elles : il donne des extrémités de lien précises, le
croisement reste le nôtre.

- **Les tables brutes, non les définitions du moteur.** Le moteur écarte une unité entière dès qu'un
  élément lui manque ; le graphe n'exécute rien. Une unité dont un élément est absent des tables
  (`js/graphe/grapheForgeTables.js`, `js/graphe/grapheForgeMotsCles.js`) est relue dans sa description par la
  lecture du texte (`fermeUnite()`) : une carte ne perd jamais ce que le texte y voyait.
- **Ce que seule la structure dit.** Un exil suivi d'un retour en jeu est un blink où qu'il soit dans
  la chaîne ; un remplacement qui double (jetons, marqueurs, blessures, vie) se nourrit de ce qu'il
  double ; un coût payé à la résolution (« you may sacrifice an artifact. If you do… ») fait un
  exutoire avec son propre sujet (`qCout`) ; un coût consomme ce qu'il nomme — un artefact, un
  gobelin — et non « une créature » ; `masse`, `affaiblit`, `sacTable` et `surSoi` disent aux rôles
  (`categories()`) ce qui balaie et sur qui porte ce qui détruit, sans chercher « all » ni « you
  control » dans une phrase.
- **Pas de mélange pendant un téléchargement** (`js/graphe/lectureGraphe.js`). Le catalogue note des
  milliers de cartes avec une même notation ; une carte lue dans Forge, qui a moins de faux liens,
  n'y serait pas jugée comme sa voisine lue dans le texte. Le graphe passe donc à Forge quand 95 %
  des scripts sont sur l'appareil, puis relit toutes les cartes connues par tranches et renote en
  arrière-plan. Une carte que Forge ne connaît pas reste lue dans son texte, et la fiche dit, carte
  par carte, la lecture retenue et ce que l'autre aurait vu de plus ou de moins. Le réglage « Lire le
  graphe et les rôles dans les scripts » (section Cartes Forge, `S.simulation.grapheForge`) ramène
  tout au texte.
- **Piège : la portée globale est partagée avec le moteur.** `declencheurForge`, `statiqueForge`,
  `coutsForge`, `texteForge`, `listeForge` y existaient déjà : les fonctions du graphe portent
  « Graphe » dans leur nom (`declencheurGraphe()`…). `node outils/genDoc.js --verifie` refuse un nom
  déclaré deux fois — c'est lui qui a vu le dernier.

La mesure est dans [doc/graphe-deux-lectures.md](doc/graphe-deux-lectures.md) : chaque carte de Forge
lue des deux façons, nœud par nœud, rôle par rôle, et les liens tracés entre les cartes d'un
échantillon. `node outils/compareLectures.js <forge-gui/res> --sortie=doc/graphe-deux-lectures.md`
la refait sur un dépôt de Forge cloné ; c'est le banc des tables, et la liste des éléments qu'elles
ne lisent pas encore.

Les trois dernières lisent une **même sélection notée** : la notation ne connaît qu'une liste, et
`selectionSuggestions()` (`js/suggestions/sugListes.js`) la partitionne une fois — ce qui touche les nœuds
isolés, ce qu'EDHREC recommande, tout le reste. `SECTIONS_SUGGESTIONS` (`js/socle/etat.js`) les nomme ;
`renderSuggestions()` les peint ensemble et sert de point d'entrée aux autres modules, si bien
qu'une donnée qui arrive — d'EDHREC, du catalogue, de Scryfall — met les trois pages à jour d'un
coup. Chacune garde son enveloppe et ne réécrit que ses listes (`poseCorps()`) : le
rafraîchissement est en place par construction, et le lecteur qui parcourait le milieu d'une liste
de trois cents vignettes n'est jamais renvoyé au début.

**Ajouter une carte depuis EDHREC ou le catalogue ne renote pas.** Renoter à chaque vignette montée coûte des
secondes et réarrange la liste qu'on parcourt. `deckChange()` (`js/suggestions/sugAttente.js`) garde donc la sélection telle
quelle, repeint le reste de l'atelier, et un bandeau propose « Mettre à jour » ; le bouton gèle l'ordre puis
renote, si bien que le bandeau « Reclasser » prend la suite. En attendant, la carte montée quitte les listes
(`sansCartesDuDeck()`) : ses scores sont périmés, sa présence dans le deck ne l'est pas. La question tombe d'elle-même au premier recalcul
venu (un filtre, une couleur, un format), et ne se pose pas quand l'ajout désigne un commandant — l'identité, donc
tout le vivier, change alors. Ailleurs qu'en ces deux onglets, un geste sur le deck renote comme avant.

L'atelier a deux teintes. Le dessin d'origine — le laiton sur fond d'encre — est conservé entier et
devient le **mode sombre**, que coche la section « Apparence » de la fenêtre des paramètres ; le
thème de départ est un papier clair. Tout tient dans l'attribut `data-theme` de la racine : la
feuille de style porte deux palettes aux mêmes noms, et le navigateur recalcule les couleurs sans
qu'aucun rendu soit refait (`js/socle/theme.js`). D'où une règle qui vaut partout : **aucune couleur n'est
écrite en dur**, ni dans une règle CSS, ni dans un style en ligne du JavaScript — elle resterait
sombre sur fond clair. Les variables disent le rôle et jamais la teinte : `--sur-brass` est l'encre
qu'on pose sur du laiton, `--vide-img` le fond d'un visuel qui manque, `--voile` le verre dépoli
d'une étiquette posée sur une image, `--W-txt` la couleur du mana blanc quand elle sert d'encre et
non de pastille. Le graphe est le seul endroit où la couleur passe par un attribut SVG : ceux-ci
n'acceptent pas `var()`, elle y est donc posée en style en ligne (`js/graphe/graphe.js`). La préférence vit
dans `S.sombre` comme le reste de l'état, mais s'écrit aussi dans une clé à elle
(`mtg-atelier-theme`) : quatre lignes en tête de `index.html` la lisent pour peindre la page avant
que les modules ne soient chargés — ouvrir là toute la sauvegarde pour une seule valeur coûterait ce
qu'on cherche à éviter, et sans elles un atelier réglé en sombre clignerait en clair à chaque
visite. Tant que rien n'a été choisi, `S.sombre` vaut `null` et l'atelier suit la préférence du
système.

## Les langues

L'atelier existe en **français** et en **anglais**, au choix dans les Paramètres (`js/socle/langue.js`).
Aucun texte visible n'est écrit dans le code : il est rangé par clé dans un dictionnaire par langue —
`VERSION_FR` et `VERSION_EN`, remplis par `js/versions/fr/*.js` et `js/versions/en/*.js`, découpés
par zone — et le code le demande par `t('onglets.decks', params)`. Une entrée est une phrase à
paramètres (`{n}`, `{nom}`), un pluriel `{un, plusieurs}` (le français met zéro au singulier,
l'anglais au pluriel), ou une fonction pour ce qu'une phrase ne sait pas dire. Les deux langues sont
chargées ensemble : `changeLangue()` repeint l'atelier, la fenêtre ouverte et la table sans recharger.
Le texte fixe d'`index.html` porte des attributs `data-t`, `data-t-title`, `data-t-aria`,
`data-t-placeholder`, appliqués par `appliqueLangueStatique()`.

La langue vit dans `S.langue`, sauvegardée. Tant que rien n'est choisi, elle suit le navigateur ;
une sauvegarde d'avant ce réglage reste en français. Une clé que l'anglais ne connaît pas encore se
dit en français, une clé inconnue de tous se montre telle quelle. `outils/verifLangues.js` échoue sur
une clé absente d'une langue, et compte ce qui reste écrit en dur.

Le moteur de jeu n'écrit pas de phrase : il range des **messages codés** `{cle, p}` (`msg()`), traduits
à l'affichage — à une table, chaque joueur lit sa propre langue, et un journal rejoué se lit dans
celle d'aujourd'hui. Le moteur raisonne toujours en anglais : noms de cartes, scripts Forge, Oracle.
Le journal (`jn(P, cle, p)`), les libellés d'actions (`libelleAction()`), les textes de questions et
d'options, les capacités que le moteur se donne lui-même : tout part en messages codés. À
l'arrivée, `lisMessages()` change chaque message d'une vue ou d'une question en un champ qui se lit
dans la langue de l'écran — la table n'a qu'à afficher, et changer de langue la retraduit sans
attendre le coup suivant. `lisMessages()` ne descend jamais dans une définition de carte (`def`) :
elle appartient au moteur.

Piège : les textes de questions servaient aussi de **codes** — l'IA reconnaissait « Défausser » ou
« Dégager » pour choisir quoi faire (`js/bots/iaChoix.js`). Elle compare désormais la clé (`cleDe()`), et
une question qui fait payer des points de vie a sa clé sous `q.pv.`. Un texte qu'on montre ne doit
plus jamais décider d'un coup.

Les **cartes** gardent leur visuel anglais. En français, `js/cartes/cartesFr.js` demande à Scryfall
l'impression française de chaque carte des decks et de la table (`lang:fr`, une à une, pendant la
tournée des visuels), en garde le nom, le type et le texte imprimés — en mémoire et dans IndexedDB,
sous `traductions-fr`, que `idbVider()` épargne — et pose le texte sur la zone de texte du visuel
(`surcoucheFr()`, `.tc-oracle-fr`). La surcouche se mesure à la largeur de la carte (`cqw`) et
disparaît sous 150 pixels : la loupe, la fiche et l'aperçu la montrent, pas les miniatures. Les
listes et la fiche montrent le nom français (`nomAffiche()`), l'anglais en infobulle ; le moteur,
les recherches et les clés de l'atelier gardent le nom anglais. Une carte sans impression française
reste en anglais, sans surcouche.

La surcouche se désactive à trois endroits, qui répondent à la même question — `surcoucheActive(ctx)` :
la case des Paramètres (`S.surcouche`, section Langue), le menu ☰ de la table (`S.table.surcouche`,
propre à la partie, `null` tant qu'on n'y a pas touché : elle suit alors l'atelier), et le petit
bouton FR/EN posé à côté de la carte dans la fiche et la loupe de la table (`boutonSurcouche()`,
`data-act="surcoucheBascule"`), qui bascule le réglage du lieu où l'on est. L'aperçu au survol n'a pas
de bouton — il ne reçoit pas le clic — et suit l'atelier. Sans traduction connue, ou hors du français,
le bouton n'existe pas : il n'y a rien à basculer.

## Plusieurs decks, un seul atelier

Un deck est un **dossier** : son nom, son avancement, ses trois listes, son commandant, son format,
son budget, ses restrictions et ses objectifs par rôle. `S.decks` les tient tous, `S.deckActif` dit
lequel est ouvert, et la collection reste commune — c'est l'inventaire physique, elle n'appartient à
personne.

Les champs que l'atelier lisait dans `S` — `S.deck`, `S.commander`, `S.format`, `S.budget`,
`S.ciblesRoles`, `S.secondairesOff` et les deux annexes — sont lus ou écrits dans cent cinquante
endroits. Aucun n'a été repris : ils ont quitté le littéral de `js/socle/etat.js` et sont devenus des
**propriétés d'accès** posées sur `S` par `js/decks/decks.js`, qui lisent et écrivent dans le dossier
ouvert. `S.deck` reste `S.deck` partout, et ce fichier est le seul à savoir qu'il y en a plusieurs.
Le recopiage — ranger le dossier dans `S` à chaque bascule — aurait laissé exister des instants où
le rangé et l'affiché divergent, et un oubli de rangement avant une sauvegarde aurait perdu un
commandant en silence ; une vue, elle, ne se désynchronise pas. Le lecteur rend la **référence**
rangée et jamais une copie, sans quoi `S.deck.set(...)` écrirait dans un double.

Ce qui reste global est ce qui relève de la **vue** ou de l'appareil : les filtres de l'en-tête, les
vues, colonnes, groupements et tris, l'onglet, les plis, le thème, le catalogue. `S.ciblesRoles`, en
revanche, est descendu dans le dossier tout en gardant son indexation par format à l'intérieur : le
format est désormais une propriété du deck, et deux decks du même format n'ont pas les mêmes
objectifs. `ciblesReglees()` (`js/decks/legalite.js`) n'a pas changé d'une lettre.

**Le budget se scinde selon sa nature.** Le plafond et le prix maximum par carte sont une intention
propre au deck et vivent dans son dossier (`S.budget`) ; l'état, la langue, le type de vendeur et le
pays disent *comment* on achète, valent pour tous les decks, et vivent dans `S.achats`. La même
fenêtre règle les deux, sous deux titres.

**Un deck est à soi, ou externe** (`d.externe`, `js/decks/decks.js`). Un deck de tournoi, celui d'un ami, une liste
trouvée en ligne : on veut l'étudier, y ajouter des cartes, le jouer, sans que ce soit un deck qu'on construit.
La page « Decks » le range dans sa propre section, « Decks externes » (`renderM()`, `js/decks/decksSection.js`), et
chaque vignette porte la bascule — « Marquer externe » / « C'est le mien » —, que la fenêtre de configuration
répète en case à cocher. C'est un **drapeau du dossier**, pas un type : un deck externe s'ouvre, se complète,
s'exporte, se duplique et se configure exactement comme un autre ; il voyage avec la synchronisation
(`DECK_CHAMPS_SIMPLES`, `js/cloud/nuageFusion.js`) et se range avec lui. **Une seule chose change : la liste
d'achats.** Un deck externe ne demande rien (`demandesTousDecks()`, `js/collection/achats.js`) — on ne l'a pas monté, on ne
compte pas l'acheter —, son budget n'entre pas dans les plafonds, et sa vignette dit combien de ses cartes sont
hors de la collection, non combien il y a à acheter. Le basculer d'un côté à l'autre rend ou retire sa demande à
la liste, sans autre geste.

**Où trouver un deck** (`js/decks/decksTrouves.js`). Deux sous-onglets de « Decks » listent des decks qu'on n'a pas : « Préconstruits »
(`js/decks/precons.js`) et « EDHREC » (`js/decks/topCedh.js`). Aucun n'entre dans `S` tant qu'on ne l'ajoute pas ; ajouté, c'est un deck externe
comme un autre. Les deux pages ne se peignent que sous les yeux : trente ou cent illustrations se demanderaient sinon au réseau à chaque
`renderAll()`. **Les préconstruits sont livrés avec l'atelier** (`donnees/precons.js`, un demi-mégaoctet) plutôt que téléchargés : leur source pèse
près de trente mégaoctets, et ces listes ne changent jamais. Le fichier se charge par une balise `<script>` posée à la première
ouverture — `fetch()` ne lit pas un fichier voisin quand l'atelier est ouvert sans serveur. `node outils/genPrecons.js` le réécrit ; il n'y garde que
les produits qui sont des decks à jouer, par une liste blanche. **EDHREC ne classe pas des decks mais des commandants** : le top cEDH ouvre
donc le *deck moyen* que le site publie pour chacun. Le classement se garde une semaine (`top-cedh`), un deck moyen ne se demande qu'au
moment où on le regarde.

**Le cube et le draft** (`js/cube/`). Un cube est une réserve de cartes, une de chaque, qu'on drafte. Il vit dans `S.cubes`, à côté des decks et
non parmi eux : il n'a ni quantités, ni légalité, ni analyse. Il ne garde que des **noms** ; la fiche vient de la base ou de l'archive
(`carteCube()`), sans quoi cinq cents cartes par cube rempliraient le stockage du navigateur. Seules celles que l'archive ignore voyagent dans la
sauvegarde (`cartesDeCubesARanger()`).

- **La composition** (`composeCube()`, `js/cube/cubeGenere.js`) remplit un plan (`planCube()`) : les couleurs du cube à égalité, une part de multicolores
  répartie entre leurs paires, des incolores, des terrains bicolores. Elle pose une carte à la fois, dans la section la plus en retard, et choisit
  celle dont le cube a le plus **besoin** — courbe, créatures, réponses, soutien d'archétype — avant la meilleure : trente bonnes cartes à quatre manas
  ne font pas une couleur jouable. Chaque paire de couleurs porte un archétype (`CUBE_ARCHETYPES`), lu dans le texte des cartes : aucune note
  de carte par archétype n'existe hors ligne. La qualité, elle, est le rang EDHREC.
- **Les synergies** (`js/cube/cubeSynergie.js`) viennent du graphe des capacités : ce qu'une carte produit contre ce qu'une autre attend, comme
  `synergyBetween()`, mais par index, la comparaison deux à deux étant trop lente. Un lien ne compte qu'entre cartes qui tiennent dans deux couleurs, ou
  toujours dans un cubelet, et se mesure en **part** du cube. Une attente que le quart des cartes nourrit s'efface peu à peu, jusqu'à rien à la moitié : sans quoi
  « une créature arrive en jeu » reliait tout à tout. Le bonus est borné (`CUBE_SYN_POIDS`). Sur 360 cartes, celles qui ont au moins trois partenaires passent de 43 à 84 %, pour
  4 % de valeur en moins. Reprendre les cartes les moins reliées, le cube une fois fait, n'apportait rien de mesurable : ce n'est pas fait.
- **Les statistiques** (`js/cube/cubeStats.js`) regardent le cube d'un bloc, avec les graphiques de l'onglet Analyse : courbe, types, couleurs, raretés, prix. Les
  terrains sortent des moyennes de coût, et les cartes inconnues de tout le compte. Le bloc se replie, et son pli se retient (`enveloppeGroupe()`).
- **Les cartes d'un cube** (`js/cube/cubeCartes.js`) suivent la fenêtre « Affichage » sous la clé `cubes` : en lignes par section au départ, en vignettes au choix.
  Le bouton n'apparaît que sur un cube ouvert, d'où l'accesseur `liste` de `ONGLETS.cubes`. Une image qui arrive se pose dans sa vignette
  (`poseVisuelsCube()`) sans repeindre la page.
- **Les couleurs d'un cube** (`js/cube/cubeCouleurs.js`) se choisissent, d'une à cinq (`couleurs: 'WUB'`). Une carte entre si son identité y tient ; un terrain, si
  toutes ses couleurs en sont ou s'il les donne toutes. Moins de couleurs, moins de terrains pour les marier. L'épreuve ne juge que les couleurs en jeu, et se tait
  à deux ou moins : tous les decks jouent alors les mêmes.
- **Une collection trop courte** donne un cube incomplet, dit comme tel. Combler avec la couleur la plus fournie en ferait un de la bonne taille, et
  impossible à drafter.
- **Le budget** vaut pour l'ensemble des cartes qu'on n'a pas, frais d'achat compris. Chaque place garde de quoi remplir les suivantes au prix des moins chères
  (`plancherCube()`) : sans cette réserve, les premières cartes prennent tout et les dernières places restent vides.
- **Refaire** garde les cartes verrouillées. Une carte retirée ou remplacée ne revient pas d'elle-même (`exclues`) ; la fenêtre propose de lever ce refus.
- **Le draft** (`js/cube/draft.js`) distribue tout au départ, à graine fixe, et se sauvegarde à chaque prise : un rechargement le reprend où il en était. Un seul
  à la fois. Une carte se choisit d'un toucher et se prend d'un second : une prise ne se défait pas. Les bots prennent d'abord la meilleure carte, puis suivent
  leurs couleurs à mesure qu'elles s'affirment (`noteBot()`).
- **Le deck de 40 cartes** (`deckDraft()`) est proposé à chaque siège par la même fonction, le joueur compris. Ce sont des decks *trouvés*, comme les
  préconstruits : ils n'entrent dans l'atelier qu'à l'ajout ou à la mise en jeu, et parmi les **externes** — des cartes draftées n'ont rien à faire
  dans la liste d'achats.
- **L'épreuve d'un cube** (`js/cube/epreuve.js`) fait drafter des bots à tous les sièges, puis chaque deck affronte tous les autres de sa table, plusieurs fois,
  en commençant à son tour ; et cela sur plusieurs drafts. Elle se sert des mêmes bots, du même `deckDraft()` et du même moteur que le reste, sans toucher
  au draft en cours ni aux decks. Une couleur se juge contre les decks qui ne la jouent **pas** : deux decks rouges face à face n'apprennent rien du rouge.
  Les parties d'un même deck se ressemblent : la marge se mesure donc d'un deck à l'autre (`tauxGroupe()`), et le constat reste « pas d'écart net » tant qu'elle
  touche la moitié. Compter les parties comme indépendantes ferait crier au déséquilibre dès le premier draft. Le bilan se calcule à la lecture, depuis
  les duels gardés ; seule la dernière épreuve de chaque cube reste, dans IndexedDB (`cube-epreuves`).
- **Le cubelet** (`js/cube/cubelet.js`) est l'autre genre de cube (`genre: 'cubelet'`), né chez LoadingReadyRun : cent cartes, aucun terrain, et tout le monde
  pioche dans le même paquet. On ne le drafte pas, on y joue. Il partage la composition des cubes, avec un plan sans terrain et sans archétypes : personne n'y choisit
  ses couleurs. Elles n'ont pas à s'équilibrer non plus, puisqu'une carte face cachée donne n'importe quel mana : la composition est alors **libre**
  (`compositionLibre()`), une seule section où la meilleure carte entre, un cinquième d'incolores au plus ; la case `equilibre` rend l'égalité. Il écarte ce qu'un paquet sans terrain rend muet (chercher un terrain) et, sauf demande contraire (`sobre`), ce qui réclame des jetons ou des
  marqueurs, pour que la boîte se suffise.
- **Le paquet commun** (`js/jeu/jeuCommun.js`) tient en une idée : les joueurs portent **le même tableau** pour bibliothèque et pour cimetière. Les effets
  qui lisent ces zones n'ont rien à savoir. Seules deux choses ont dû l'apprendre : les boucles « pour chaque joueur », qui compteraient chaque carte plusieurs fois
  (`porteurs()`), et la propriété. Une carte commune est à **qui agit** (`tientCommun()`, appelé à chaque action, résolution et étape) ; piochée, elle est à qui l'a
  prise. L'**exil** reste rangé par joueur, là où la règle le dit commun : une créature exilée « until ~ leaves the battlefield » doit savoir chez qui revenir.
- **Le terrain face cachée** est une action `terrain` de variante `cache`, sur le chemin des cartes modales : le champ porte une autre définition que la carte
  (`defTerrainCache()`), et la carte se retrouve en quittant le champ. Ni la vue ni le journal d'un adversaire ne la nomment. Chaque terrain coûtant une carte, le joueur automatique
  donne la moins utile et sait s'arrêter (`js/bots/iaCubelet.js`).
- **À la table**, le premier siège apporte le paquet et les autres viennent les mains vides (`siegesCommuns()`) ; `TABLE.config.commun` le range avec la partie, sans quoi
  « Annuler » et la reprise la rejoueraient avec d'autres règles. `S.table.cubelet` dit au salon ce qu'on joue ; préparer une table de draft le vide.
- **Entre deux appareils**, les cubes se fusionnent un par un (`fusionneCubes()`) ; changé des deux côtés, un cube ne se mêle pas carte à carte, le nôtre
  l'emporte et la fenêtre le nomme : deux équilibres mêlés n'en font pas un. Le draft en cours reste sur son appareil.

**Les formats** (`js/socle/formats.js`). Un format est une ligne de `FORMATS` : taille, exemplaires, commandant, réserve, points de vie. Le reste
de l'atelier lit ses champs par `fmt()` ; un format ne se nomme que là où une règle n'appartient qu'à lui.

- **La légalité vient de Scryfall**, carte par carte, jamais d'une liste recopiée : `codeLegalite()` la réduit à trois suites de lettres — légale,
  restreinte, bannie. `statutLegal()` la lit et répond aussi `null` : « nous l'ignorons ». Un code sans barre date d'avant ces formats et ne sait
  juger que le Commander et le Standard. L'ignorance n'écarte aucune carte, mais elle se dit (`noteLegaliteInconnue()`, `noteArchiveFormats()`), et
  « Mettre à jour » reprend alors l'archive même quand Scryfall n'en publie pas de plus récente.
- **La taille est exacte** avec un commandant, et un **minimum** en construit et en limité (`exact`) : un deck Modern de soixante et une cartes est en règle.
- **Les exemplaires** passent tous par `maxExemplaires()` : la limite du format, un seul pour une carte restreinte, sans limite pour un terrain
  de base, et ce que la carte en dit (Relentless Rats, Seven Dwarves, Nazgûl).
- **La réserve** se contrôle là où le format en a une (`reserve`) : quinze cartes, bannies et exemplaires comptés avec le deck. Ailleurs elle reste une
  liste d'attente.
- **Le deck et la réserve se partagent une carte** (`js/socle/annexes.js`) : trois exemplaires joués, un en réserve. Entre les deux, chaque geste déplace
  un exemplaire. « Ajouter au deck » et « Mettre en réserve » prennent un exemplaire libre s'il en reste un (`exemplaireLibre()`), et sinon déplacent
  celui de l'autre liste : en Commander, où il n'y en a qu'un, la carte déménage donc toujours. L'étude reste exclusive et prend tous les exemplaires.
  Une liste importée ou trouvée garde sa réserve dans la limite du format (`placeEnReserve()`) ; auparavant, tout ce que le deck portait déjà s'y perdait.
- **Le commandant** : `peutCommander()` suit le `chef` du format. En Pauper Commander il est peu commun, et l'archive ne connaît la rareté que d'une
  édition : une autre rareté se signale sans interdire. Un deck qui quitte le Commander garde le sien en mémoire, sans plus suivre son identité (`commandantActif()`).
- **À la table**, le siège porte les points de vie et le seuil des blessures de commandant de son format : vingt et une en Commander, seize en Pauper
  Commander, aucune en Duel ni en Brawl. Chacun garde le sien, même quand la table mêle les formats.
- **Un deck trouvé** se range dans le format construit le plus étroit qui admette ses cartes (`formatTrouve()`).
- **Laissés de côté** : Oathbreaker, dont le sort attitré demande une seconde place de commandement, et Alchemy, dont les cartes n'existent pas sur papier.

**L'illustration d'un deck** (`js/decks/decksIllustration.js`). Chaque deck a une image : le cadrage `art_crop` d'une de ses cartes.
`d.illustration` (le nom d'une carte, rangé, synchronisé — `DECK_CHAMPS_SIMPLES` — et réglé dans la fenêtre de configuration) l'emporte ; sans choix, c'est
le **commandant**, et à défaut la **carte phare** — la plus chère des cartes qui ne sont pas des terrains, à égalité la première par ordre alphabétique,
pour qu'un deck de soixante cartes garde la même image d'un rendu à l'autre. Un choix qui n'est plus dans le deck se tait sans s'effacer : le défaut reprend,
et la carte revenue retrouve son rôle. L'image se demande à l'index des visuels de la table (`imageCarte()`), qui la connaît d'avance ou va la chercher : la
page s'écrit donc sans image, avec un fond neutre de la bonne taille, et `majIllustrations()` pose l'image sur chaque `[data-illu]` quand elle arrive — la
page n'est pas réécrite pour autant. Chaque vignette de la liste en fait son **visuel**, plus grand que haut, avec par-dessus
son statut et son format, sa synergie, son palier et sa valeur, et son nom en blanc sur un bandeau noir translucide — le texte ne repose jamais sur l'image nue ;
dessous, les couleurs du deck (l'incolore seulement s'il est seul). Il n'y a **pas de carrousel** : il redoublait la liste, qui est une colonne sur téléphone et
une grille sur grand écran. Les sections « Mes decks » et « Externes » sont **à plat** (`.sec-plate`, `css/decks.css`) : le titre est celui du sous-onglet, les vignettes
posent sur le fond de la page, sans cadre autour d'elles. La synergie et le palier ne se calculent que pour le deck ouvert (l'analyse lit `S`) : la vignette montre
le dernier **résumé** rangé dans le dossier (`d.resume`, `js/decks/decksResume.js`), pris à la dernière ouverture — un chiffre un peu ancien plutôt qu'un blanc.
**Dupliquer** et **Supprimer** passent chacun par une fenêtre de confirmation ; la première demande le nom de la copie.

**N'importe quel deck à n'importe quel siège** (`js/simulation/simSources.js`). Les sièges de la simulation se remplissent
d'un deck de l'atelier, le sien comme un externe, par une source `d:<clé>`. Le deck testé reste un deck, du tout
premier au dernier. Au salon de jeu, l'hôte s'assoit lui aussi avec n'importe quel deck (`sourceDeMoi()`,
`js/table/tableSalon.js`), de même que chaque siège automatique ; l'invité, dont le deck part chez l'hôte, choisit parmi
les decks de l'atelier. Il n'y a plus de bibliothèque d'adversaires à part : voir « Le mode de jeu ».

**Une restriction est un filtre que le deck porte lui-même.** Elle a la forme de `FILTRES_VIDE`,
plus les couleurs — qu'elle peut déduire du commandant, ce qui évite de reposer la barre de mana à
chaque fois qu'on revient sur un deck. Elle porte partout où porte un filtre : `carteRetenue()`
(`js/decks/retenue.js`) l'applique à la collection et au vivier, `restrictionOKRec()` au catalogue brut.
Partout **sauf sur la liste du deck lui-même**, qui s'en tient à `carteFiltree()` — une restriction
« coût ≤ 3 » masquerait sinon le commandant qu'elle est censée servir ; les cartes fautives sont
signalées par `legality()`, comme l'est déjà une carte illégale. Ses puces paraissent dans l'en-tête
avec un cadenas au lieu d'une croix, et cette différence est **structurelle** : `filtresActifs()`
rend les clés à effacer, `restrictionsActives()` n'en rend aucune. Un seul paramètre l'a rendue
possible sans rien réécrire — `filtresValeursOK(v, crit)`, dont le second argument vaut `S.filtres`
par défaut.

**La liste d'achats additionne ce que réclament tous les decks.** Un deck marqué « exemplaires
propres » exige ses copies : sa demande s'ajoute. Ceux qui ne le sont pas se partagent la collection
— ils ne sont jamais montés en même temps — et il suffit de satisfaire le plus gourmand d'entre eux.
Ce que l'on possède se retranche du total, et chaque ligne dit quels decks réclament la carte, ce qui
rend la règle lisible sans l'expliquer. `spent()` appelle `aAcheter()`, donc une estimation d'offre
par carte manquante, et l'en-tête le fait à chaque rendu : sur huit decks, la liste referait ce
travail autant de fois, d'où le mémo `ACHATS` sous `signatureAchats()`. Seule la section `secJ` la
demande, si bien que l'en-tête ne paie rien de plus qu'avant.

## Le mode de jeu

L'onglet **Analyse** dit tout ce qu'on peut dire du deck ouvert, sur une page à sommaire : synthèse,
palier du Commander, courbe et types, couleurs et base de mana, mains de départ, mise en place,
familles de capacités, rôles et mots-clés, synergie, prix. Il porte sur la **liste principale
entière** — ni la réserve, ni l'étude, ni les filtres de l'en-tête, qui rendraient absurde chaque
probabilité de main. Deux outils s'y partagent le hasard : la loi hypergéométrique, exacte, pour
ce qui ne compte qu'une sorte de carte (les terrains en sept cartes, voir un rôle tôt, les sources
conseillées à la manière de Frank Karsten, conditionnées sur les terrains posés) ; et trois mille
parties jouées seul pour le reste (le mana disponible tour par tour, chaque carte lancée au tour de
son coût). Ces parties partent d'une graine tirée de `deckSignature()` : deux rendus du même deck
donnent les mêmes chiffres, et elles ne se rejouent que si le deck change. Le palier estimé est le
plus haut des planchers que chaque critère publié par Wizards impose — Game Changers, destruction
massive de terrains, tours supplémentaires, tuteurs, combos à deux cartes d'une liste de paires
connues (`js/analyse/anaCombos.js`) ; il n'annonce jamais mieux que « 1 ou 2 », la différence tenant à
l'intention. Le score de synergie reprend les liens que la notation tire déjà pour le deck
(`NOTES_DECK`) et n'en note aucun de plus : couverture, densité et cohésion du plus grand bloc d'un
seul tenant. La page ne se calcule que sous les yeux : hors de vue `renderN()` pose `ANA_PERIME`,
et `activerOnglet()` la repeint avant de la découvrir.

L'onglet **Simulation**, sous « Construire » à côté de l'analyse, fait jouer le **deck en cours** par un
joueur automatique contre un à cinq adversaires, qu'on lui ajoute un à un et qui sont menés par des joueurs
automatiques, jusqu'à 99 999 parties de 999 tours au plus, et en tire de quoi classer sa force. Le deck testé
n'est plus choisi dans la section : c'est celui qu'on bâtit, et la simulation est un outil pour le juger. Le
nombre de joueurs ne se règle plus d'abord — il se déduit des adversaires —, et une sauvegarde d'hier, qui
portait ce nombre et un sélecteur par siège, garde les sièges qu'il retenait, sans les vides. Les champs
numériques ne repeignent rien pendant la frappe : la section réécrite recréait le champ à chaque chiffre, et
l'on ne pouvait en taper qu'un ; la valeur bornée reparaît quand on quitte le champ. Chaque siège garde le format de son deck : un deck Commander joue à 40 points (`vie`, `js/socle/formats.js`)
de vie avec sa zone de commandement, sa taxe et ses dégâts de commandant, un deck de soixante à 20.
**Les courbes, tour après tour** (`js/jeu/jeuSeries.js`, `js/simulation/simStats.js`, `js/simulation/simSeries.js`). À la fin du tour de chaque joueur
(`suiteDuTour()`), une partie de simulation (`cfg.series`, que les parties de la table n'activent pas) relève une ligne de onze mesures
dans `P.serie` : des **états** (créatures, puissance, terrains, mana disponible, cartes en main, points de vie) et des **flux** (dégâts
infligés aux joueurs, aux permanents, dégâts reçus, mana dépensé, sorts lancés — ce qui s'est passé depuis la fin de son tour précédent,
donc aussi pendant les tours des adversaires). Le dernier tour, que la fin de partie interrompt, est relevé tel quel : sans lui la
dernière attaque ne serait comptée nulle part. Le lot ne garde pas une ligne par partie : `cumuleSerie()` verse chaque partie dans un
cumul par deck, mesure et tour (parties, somme, somme des carrés), que `resumeSerie()` réduit en `[parties, moyenne, écart-type]`
dans `lot.resume.series` — quelques kilo-octets, quel que soit le nombre de parties. Trois pièges : le **mana « produit »** du moteur
ne l'est qu'au moment de payer (il égale toujours le dépensé), d'où la **capacité** mesurée à la place — les sources toutes dégagées,
rendues telles quelles ; l'abscisse est le **tour du joueur**, pas celui de la table ; et une courbe **s'arrête** quand moins de cinq
parties (ou un dixième de celles qui ont commencé) atteignent le tour, parce que les parties qui durent sont les lentes et que leur
moyenne n'est plus celle du lot. Un lot joué avant ces courbes n'en a pas, et le dit.

Chaque siège est un **deck de l'atelier** — le sien comme un deck externe, sans distinction
(`js/simulation/simSources.js`) : il n'y a plus de bibliothèque d'adversaires à part, un deck qu'on veut affronter
se range dans « Decks externes ». Les cartes de ces decks n'ont pas à être possédées : `ficheParNom()`
(`js/simulation/simCartes.js`) les cherche dans l'atelier, puis dans l'archive indexée par nom, puis chez
Scryfall, et garde ce qui vient de là dans IndexedDB (`sim-cartes`) — **jamais dans `DB`**, que la
sauvegarde locale emporterait.

**D'où viennent les anciens adversaires.** Une sauvegarde d'hier porte une bibliothèque d'adversaires
(`adversaires`) : à la lecture, `migreAdversaires()` (`js/decks/decksStockage.js`) en fait des **decks externes**
sous la même clé, si bien que les sièges et les lots d'hier qui les nommaient les retrouvent. Un
adversaire dont le nom est déjà celui d'un deck n'est pas recréé — le deck existant prend sa place aux
sièges —, et ses cartes que l'atelier ne connaît pas entrent comme à l'import, « inconnues », à compléter.
**Le lien Moxfield ou Archidekt et son relais ont disparu avec la bibliothèque** (lecture automatique
quotidienne, adaptateurs de sites, relais Cloudflare) : un deck externe s'importe par collage, comme
tous les autres, et ne se relit pas seul. Les lots joués contre un ancien adversaire sont donnés pour
périmés — la signature d'un deck n'est pas celle d'une liste d'adversaire —, leurs chiffres restent lisibles.

**La table interactive.** L'espace « Jouer » est la nouvelle partie (`js/table/jouerSection.js`) : son nom, son
deck et ce que le moteur en comprend, puis des sièges automatiques ou des **invités**, qui jouent chacun sur leur appareil — téléphone ou
ordinateur — avec un deck de **leur** atelier. Le salon d'hier était une fenêtre plein écran qui cachait
l'atelier, et l'on y choisissait son deck sans savoir ce que le moteur en jouerait ; la table ne passe
désormais en plein écran qu'une fois la partie commencée, sur son écran de préparation, et revient à la page
si un siège n'a pas de deck jouable. Hors partie, `renduTable()` repeint la page : un invité qui répond s'y
voit aussitôt. Le navigateur de l'hôte fait tourner le moteur ;
pour le pilote, tous les sièges sont humains, et `boucleTable()` (`js/table/tableHote.js`) aiguille
chaque question : l'automate répond, une priorité qu'aucun arrêt n'appelle est passée
(`doitDemander()`, `js/jeu/jeuArrets.js`, à la façon d'Arena), le reste va à l'interface du siège, ici
ou chez l'invité. Une réponse humaine est jugée avant d'aller au moteur (`reponseRecevable()`) et
reposée avec sa raison ; une courte pause suit chaque geste visible d'un automate, sans quoi la
partie se jouerait sans qu'on la voie. Un joueur ne reçoit qu'une **vue** (`vue()`,
`js/jeu/jeuVue.js`) : rien d'un objet caché d'autrui, pas même son identifiant — ceux d'une
bibliothèque suivent l'ordre de la liste. La table se peint depuis cette vue (`renduTable()`) :
exception assumée à « `renderAll()` unique porte », puisqu'elle se repeint à chaque message de la
partie. Elle ne réécrit donc que les **régions** qui ont changé (`peinsRegions()`) : une charpente
fixe porte les boutons qui ne changent jamais, et une région repeinte garde la position de ses
rangées qui défilent — un toucher pendant qu'un automate joue n'est plus perdu, la rangée qu'on
parcourait n'est plus renvoyée au début. Les cartes s'y montrent par leur **visuel**
(`js/table/tableImages.js`). La table nomme une carte par la face qu'elle montre — « Insectile
Aberration » pour un Delver retourné, « Soldier » pour un jeton — : un **index par face**
(`js/interface/visuels.js`) range chaque face sous son nom, avec les clés de ses sœurs (`fam`), rempli par
l'atelier, l'archive, puis Scryfall par lots de soixante-quinze noms ; les jetons et les emblèmes,
que la collection de Scryfall ne trouve pas par leur nom, se cherchent un par un d'après leur
couleur et leur force. Les images elles-mêmes sont **gardées sur l'appareil** (`js/interface/visuelsLocaux.js`) :
chaque face des decks — les siens comme les externes —, en grand et en illustration, dort dans
IndexedDB (`visuel:<face>:n|a`, et l'index sous `visuels-index`), téléchargée au calme après le
démarrage ou une sauvegarde. Une partie charge dès son début les visuels de tous les sièges,
jetons et emblèmes compris ; l'hôte en envoie la liste à ses invités avec le message `debut`.
Une face sortie de tous les decks et qu'aucune partie n'a montrée depuis trente jours est oubliée ;
`idbVider()` épargne les visuels. Sous le visuel, un cadre de texte aux couleurs du coût reste lisible sans réseau. Par-dessus, la force du
moment, les blessures, les marqueurs, l'engagement (la carte se couche) et le combat. Un **appui
long** ouvre la carte en grand, avec ce qu'on peut en faire (`js/table/tableLoupe.js`) ; le clic qui le
termine est avalé. Trois **dispositions** se choisissent au menu de la table, retenues dans
`S.table.disposition` : l'Arène, un adversaire à la fois en cartes entières, qu'on fait défiler
d'un glissé ; les Couloirs, un par joueur, chacun défilant seul ; le Tour de table, les adversaires
en cartouches qu'on déplie.

**Le bouton de tour** (`js/table/tableFront.js`, `js/table/tableLever.js`). On décidait au pied de l'écran, dans
un bandeau sous sa main, loin des cartes. Une **ligne de front** court maintenant entre les
adversaires et son propre champ : l'étape à gauche, en points, la dernière ligne du journal dessous
— ce qui vient de se passer, qu'un toucher ouvre en entier (`filHTML()`) —, la pile au centre, et à droite, sous
le pouce, un bouton rond dont le libellé dit ce qui va se passer — « Combat », « Laisser résoudre »,
« Attaquer (2) », « Bloquer (1) », « Fin du tour » —, une phrase dessous le précisant
(`actionTour()`). Des puces au-dessus portent le reste : « Toutes », « Aucune », l'adversaire visé,
les blocages à défaire, « Jusqu'à mon tour », et ce qu'aucune carte visible ne porte (un flashback
depuis le cimetière). Le bandeau des questions ne garde que les questions qui ne tiennent pas dans un
bouton : une cible prise dans une liste, X, les modes, oui ou non, le mulligan. Le mana qu'on engage
à la main n'a plus de bandeau : on touche le terrain, la loupe dit ce qu'il produit quand il a le
choix. Un toucher sur une carte qui n'a qu'une façon de se jouer la **lève** au lieu de la
jouer (`TABLE.leve`, valable pour la seule question où elle a été levée) : le bouton dit alors
« Lancer », « Jouer », « Activer », et un second toucher ou le bouton la joue — on ne lance plus rien
en parcourant sa main du doigt. Pousser une carte de la main vers le haut la joue d'un geste ; la
main ne défile qu'à l'horizontale (`touch-action: pan-x`), le glissé vertical est au geste. Engager
une source de mana reste immédiat. Pendant la pause de résolution, un **anneau** se remplit sur le
bouton le temps qu'elle dure (`TABLE.pause`) : le toucher la coupe, comme « Continuer ».

**Bloquer se fait au glissé** (`js/table/tableBloque.js`) : on prend une de ses créatures, on la dépose
sur l'attaquant qu'elle bloque. Souris et doigt passent par les mêmes évènements de pointeur, écoutés
à côté de ceux de `js/table/tableLever.js` — qui, lui, ne démarre que sur une carte de la main : celui-ci ne
démarre que sur une créature du champ, pendant la question des bloqueurs. Pendant le glissé, la table
n'est **pas repeinte** — une carte ôtée du DOM sous un doigt qui la tient perd ses évènements —, seules
des classes changent (les attaquants légaux brillent, `bloc-cible`) et une copie suit le pointeur. Les
créatures qui peuvent bloquer ont `touch-action:none` le temps de la question : sans cela le
navigateur prendrait le geste pour le défilement de leur rangée. Déposée sur un attaquant qu'elle ne
peut pas bloquer, la créature le dit dans la phrase de la ligne de front. Le toucher simple ne sert
plus qu'à lire la carte ; sa loupe propose « Bloquer X » pour qui ne glisse pas, ou dont l'attaquant
est sur une autre page de l'Arène.

**Des cartes qui voyagent, une table qu'on entend** (`js/table/tableMouvements.js`, `js/table/tableRessenti.js`,
`js/table/tableSons.js`). `renduTable()` mesure les cartes avant `peinsRegions()` et les fait partir de leur
ancienne place après (le principe « FLIP ») : une carte ne porte donc jamais de `transform` en propre,
l'éventail de la main et l'engagement tournent son corps. Le moteur donnant un identifiant neuf à
chaque changement de zone, la carte qui quitte la main et celle qui arrive sur la pile s'apparient
par leur nom dans un même repeint ; ce qui vient d'une main cachée part du cartouche de son joueur,
ce qui s'en va rejoint le cimetière ou l'exil où la vue le retrouve. Les sons, les vibrations et les
points de vie qui jaillissent se lisent dans la différence entre la vue peinte et la nouvelle
(`ressens()`) : l'invité les a comme l'hôte, sans que rien d'autre ne voyage. Les sons sont
synthétisés par Web Audio, sans fichier ; les vibrations passent par `navigator.vibrate`, qu'Android
honore et qu'un iPhone ignore. Trois réglages au menu de la table, propres à l'appareil : son (coupé au
départ), vibrations, mouvements (`S.table.son`, `.vibre`, `.mouvements`) ; « mouvements réduits » du
système coupe les trajets.

**Des coups qui portent** (`js/table/tableCoups.js`, `js/table/tableEclats.js`). Quand les blessures de combat
tombent, chaque attaquant prend son élan et frappe ce qu'il attaque, et le bloqueur riposte : la
créature taille, frappe d'estoc si elle a l'initiative, charge si sa force vaut 5 ou plus, plonge si elle vole.
La cible s'éclaire, tremble, prend une entaille et un nombre en étoile ; une créature tuée d'un coup de
lame se fend en deux le long de l'entaille, une charge l'écrase ; un joueur frappé voit son cartouche
trembler, et si c'est soi, toute la table tremble et ses bords rougissent. Un sort qui se résout envoie
une lueur de sa couleur vers sa cible. Comme les sons, tout se lit dans la différence entre deux vues
(`planCoups()`) — qui attaquait qui, qui a pris des blessures, qui a quitté le champ — et se joue sur
la table neuve : les points de vie et la force qui baissent gardent leur valeur d'avant jusqu'au choc,
et une créature morte reste sur le calque (`rejoueTrajets()` la retient) jusqu'à ce que le coup
l'achève. La carte qui frappe part en **doublure** sur le calque, sa rangée qui défile la rognerait ;
l'original se cache dessous, même si la table se repeint en plein élan. Il faut pour cela qu'une vue
montre les bloqueurs avant les blessures : quand personne ne peut répondre, le moteur les enchaînait
dans le même souffle. À la table, il pose donc une question « voir » avant les blessures de combat
(`cfg.montreCombat`, distincte de `cfg.montre` pour qu'une partie rangée avant elle se rejoue sans) ;
l'hôte la montre un instant, puis laisse aux coups le temps de porter (`montreCombat()`, `pauseCoups()`).

**Savoir de quoi on parle** (`js/jeu/jeuPileExplique.js`, `js/table/tableDispositions.js`, `js/table/tableQuestions.js`). La pile
se lisait par ses tuiles — qui a lancé quoi —, sans dire ce que chaque élément *fait*, et « Le faire ? » ne disait
pas ce qu'on s'apprêtait à faire. `descriptionPile()` décrit un élément de pile à un humain : son genre (sort,
capacité déclenchée, activée, copie), son texte, son contrôleur, ses cibles, X et le kicker ; la vue l'emporte,
chez l'invité comme chez l'hôte. La table l'écrit à côté de la pile, pour l'objet qu'on regarde (ci-dessous), et la
priorité nomme ce à quoi on répond (« en réponse à *Geode Rager* — passez : il se résout »). L'élément qu'on résout n'est plus sur la pile :
`resoudre()` le retire avant de le dérouler, si bien qu'on le garde le temps de sa résolution (`RESOLVANTS`, hors
de `P` pour que la copie d'une partie par l'IA ne l'emporte pas) et que **toute question posée pendant qu'il se
résout dit de quoi il s'agit** : « Se résout *Geode Rager* (capacité déclenchée, la vôtre) — Landfall : goad each
creature target player controls », puis « *Geode Rager* — Le faire ? ».
Une question vague (`Le faire ?`, `Défausser ?`) est précédée du nom de sa carte (`sourceNom`).

**Le bandeau des questions est au milieu de la table** (région `question`, `charpentePartie()`), entre les adversaires
et la ligne de front, plutôt qu'au pied de l'écran : c'est là que l'œil est, et la question ne se confond plus avec la
main. Il est borné à 40 % de la hauteur et défile au-delà ; sur un écran bas (moins de 700 px) la carte de contexte
rapetisse. Le plateau des adversaires, seul élément qui s'étire, cède la place qu'il faut : sous 650 px de haut,
une question haute le réduit presque à rien.

**La carte sous les yeux, pour toute question de choix** (`contexteQuestion()`, `js/jeu/jeuPileExplique.js`). Ce contexte
n'existait qu'en texte, et seulement pendant une résolution : une cible à prendre pour un sort qu'on lance, un coût à
choisir, les cibles d'un déclencheur qu'on met en pile, tout cela se demandait sans rien dire — la carte avait
déjà disparu de la pile, et un joueur inattentif répondait à une question qu'il ne connaissait pas. Le moteur
note maintenant **qui agit** avant que ce soit sur la pile (`AGISSANTS`, comme `RESOLVANTS` hors de `P` ; rendu
à l'état d'avant à la sortie, pour qu'un sort lancé en réponse n'efface pas celui qu'on lançait) : `lanceSort()`,
`activeCapacite()`, `equipe()` et `prepareDeclencheur()` sont enveloppés par `enAgissant()`. `questionPourUI()` joint à
chaque question de choix (hors priorité, combat, mulligan) un `contexte` : le sort ou la capacité qu'on résout, qu'on
lance ou qu'on active, à défaut la carte que la question nomme (`source`), avec sa fiche. La table
(`contexteQuestionHTML()`) la montre **en image**, avec son texte, au-dessus de la question — l'image reste là même si
la carte a quitté le champ, et un toucher l'ouvre en grand (la loupe, identifiant `ID_CONTEXTE`, qui n'est celui
d'aucun objet de la partie). L'objet **qu'on résout**, lui, est déjà devant dans le tunnel de la pile avec son texte :
le bandeau le nomme d'une ligne, qu'un toucher ouvre en grand. Le redire prenait au bandeau la place de ses choix —
de Sanar, Innovative First-Year, on ne voyait des cartes révélées que leur ligne de type. Le bandeau, trop plein,
défile ; il ne rabote plus ses enfants. La **pause de
résolution** — l'objet reste visible, « résolution : X » dans la barre du haut — dure maintenant le temps de
lire : une base, plus neuf millisecondes par caractère du texte, jusqu'à deux secondes de plus ; le bouton de
tour, qui dit alors « Continuer », la coupe (`attendreOuSuite()`, hôte seulement). Les textes sont ceux des cartes, en anglais.

**Une partie qu'on peut suivre.** Les automates jouent au **rythme** de la table (`pauseApres()`,
`js/table/tableHote.js`) : une longue pause après chacun de leurs gestes visibles, une courte à chaque
étape, rien après une priorité passée — à trois vitesses, réglées au menu (`S.table.vitesse`). Mais
quand personne ne peut répondre, le moteur passait la priorité de lui-même et le sort se résolvait
dans le souffle où il était lancé : la pile n'était jamais vue. À la table seulement
(`cfg.montre`), le moteur pose donc une question « voir » avant chaque résolution ; l'hôte y répond
seul, après le temps de la lire (`montrePile()`). Les lots ne la posent jamais, et les copies d'une
IA qui essaie ses coups non plus ; une partie rangée avant elle se rejoue sans. La ligne de front montre
les **phases** du tour en points, de l'entretien à la fin, et écrit en entier l'étape en cours —
« Déclaration des attaquants », « Attribution des blessures » (`js/table/tablePhases.js`). La vue de la table dit qui a la
**priorité** (`vueTable()`). Des **flèches** relient chaque objet de la pile à ses cibles, la
carte qui s'active à sa capacité, l'attaquant au joueur qu'il attaque, le bloqueur à l'attaquant
(`js/table/tableFleches.js`) ; pour les tracer, la vue de la pile porte ses cibles et sa source, réduites
à ce qui est public (`refPublique()`). Ceux de la pile sont des **liens d'or** : le trait arrive puis
s'enroule autour de la carte ou du cartouche visé, en **arc électrique** : deux éclairs se tordent
autour du trajet lisse, des étincelles y courent, puis l'arc se calme (`js/table/tableEclairs.js`).
L'éclair rayonne du même flou que le halo des cartes et se calme autour de la carte visée, pour se
fondre dans son halo. Ils se gardent d'un tracé à l'autre, rangés par ce qu'ils relient, et ne se dessinent qu'à leur
naissance. Les flèches du combat sont fines et vivent sur un calque à part, sous la ligne de front :
une pile pleine passe devant elles, et les liens d'or devant tout.

**Les traits du combat** (`js/table/tableLiens.js`, `js/table/tableFaisceaux.js`). Neuf attaquants faisaient neuf flèches aux pointes
confondues. Ceux d'un joueur vers une même cible se rejoignent en un **faisceau** qui porte leur nombre ; le nœud ne se pose jamais
sur la ligne de front, que la pile rend opaque. Un attaquant **bloqué** en sort (`bloquee` dans la vue : il le reste quand son bloqueur
meurt) et ne garde qu'un trait à bouclier ; s'il piétine, un fil pointillé dit que l'excédent passera. Les choix pas encore validés
comptent déjà, en tirets (`combatTable()`). Des jetons jumeaux qui attaquent la même cible ne font qu'une carte, dont `data-groupe`
retient les membres : un trait ou un coup destiné à l'un d'eux la trouve.

**Les gestes** (`js/table/tableAttaque.js`, `js/table/tableLiens.js`). On attaque aussi en **tirant** une créature vers un camp, un nom, un
onglet ou un planeswalker ; le doigt qui part de côté fait défiler la rangée (`touch-action: pan-x`). Pendant un ciblage, ce qui n'est
pas une cible s'assombrit, chaque cible choisie est reliée à la carte, et l'onglet d'une page cachée compte les siennes. **Tenir** une carte
reliée ne laisse que ses traits : sa loupe s'ouvre donc quand le doigt se lève, et non pendant qu'il la tient, sinon elle les couvrirait. Elle
redit les traits en mots.

**Le camp et le calme des liens** (`js/table/tableEclairs.js`). Or pour ses propres sorts, violet avec une pointe pour ce qui vise soi ou ses
cartes, argent en tirets pour le reste : la forme double toujours la couleur. L'arc claque à sa naissance, puis se fige en filet de lumière, sans
aucune animation, et ne crépite de nouveau qu'à la résolution. `S.table.liens` le garde vif, ou le réduit à un trait.

**Lire la table sans infobulle.** Un téléphone ne survole rien : ce qu'une infobulle seule disait doit s'atteindre au doigt. Les
mots-clés d'une créature — les siens et ceux qu'elle a gagnés — s'affichent en icônes au-dessus de sa force, quatre cases au plus, dans l'ordre
où ils pèsent sur un combat ; la loupe et le nom accessible les disent en mots (`js/table/tableMotsCles.js`). Deux jetons de même nom dont les
mots-clés diffèrent ne se regroupent pas. Les compteurs d'un joueur et les points des phases sont des boutons : ils ouvrent un
panneau qui écrit tout en toutes lettres (`js/table/tablePanneau.js`). Le nom d'un joueur l'ouvre aussi, sauf quand il est une cible.
Les dégâts de commandant se lisent **par adversaire** : c'est vingt et un d'un seul commandant qui font perdre, et le plus haut
sans son auteur ne disait pas de qui se garder (`degatsDe`, `js/jeu/jeuVue.js`).

**Le bilan d'une partie** (`js/jeu/jeuBilan.js`, `js/table/tableBilan.js`). À la fin de chaque tour, une partie de la table relève la
vie et les créatures de tous les joueurs dans `P.bilan`. La reprise et l'annulation le refont en rejouant la partie : rien de plus
n'est rangé. Il ne part dans la vue qu'une fois la partie finie, l'invité l'a donc comme l'hôte. Les tournants — éliminations,
grosses pertes de vie, créatures balayées — se déduisent du relevé au moment de l'affichage, et portent le même numéro sur la courbe et
dans la liste. **La fenêtre est la seule à défiler** : une colonne flex de hauteur bornée écrase ceux de ses enfants qui savent
défiler, et le tableau des joueurs n'était plus qu'une fente. `.tm > *` ne rétrécit donc plus, et le bilan n'a ni défilement intérieur ni
tableau trop large — une fiche par joueur. La courbe est dessinée en deux formats dont la feuille de style montre un seul : rétrécir le même
dessin en faisait une vignette. On y choisit un tour du doigt, et la légende donne la vie de chacun à ce tour.

**La pile en profondeur** (`js/table/tablePile.js`). Au centre de la ligne de front, un tunnel : l'objet de
devant en grand, ceux du dessous qui reculent et montent derrière lui, leur nom dépassant ; l'objet qu'on
résout s'avance, brille, et le reste de la table s'assombrit, sauf ce qu'il touche. Un glissé vertical
amène devant ce qui est dessous, un toucher sur une carte du fond aussi ; à côté s'écrit ce que fait
l'objet regardé et quand il se résoudra, et seuls ses liens brillent. Le tunnel est un nœud qui **survit
aux repeints** — une transition ne joue que sur un élément qui demeure, et un doigt posé dessus ne doit
pas perdre son geste — : le front ne porte qu'une place vide, où `posePile()` le remet après chaque
peinture, et les trajets de `rejoueTrajets()` laissent ses cartes à leurs propres transitions. Pendant une
question de choix, sur un téléphone, il se **replie** — petites cartes, le nom, deux lignes de texte — pour laisser
au bandeau la place de ses choix ; ses cartes montent d'un quart de leur largeur par cran, et ne débordent donc
pas sur le bandeau. La partie hébergée est rangée à chaque réponse dans IndexedDB (`table-partie`) : le moteur
étant déterministe, la graine, les fiches et les réponses suffisent à la **rejouer à l'identique**
après un rechargement.

**Descendre la ligne de front** (`js/table/tableDecale.js`). Une pile haute ou un bandeau de question
font grandir le centre, et le plateau adverse — qui prend la place qui reste — se réduit. Une poignée
en haut de la ligne la descend d'un glissé par-dessus son propre champ, ou d'un toucher tout en bas.
Le décalage n'est qu'une **marge négative** sous la ligne (`--decale`) : le plateau s'allonge d'autant,
le champ et la main restent en place, recouverts par le haut, jamais au-delà de la hauteur du champ.
Il vit le temps de la page (`TABLE.decale`).

**Payer son mana soi-même** (`js/jeu/jeuManaManuel.js`). Par défaut le solveur de `js/jeu/jeuMana.js` paie à la
place du joueur, et choisit les terrains qu'il engage. Un siège humain peut passer au **paiement
manuel** (`J.manuel`) : `planPaiement()` ne lui laisse plus que la réserve, chaque source devient une
action de priorité `{k: 'mana', id, option}` — une par couleur qu'elle sait produire —, et un sort ne
se propose que lorsque le mana engagé le paie. La bascule est elle-même une action (`{k: 'reglage'}`),
donc une réponse comme une autre : rangée avec les autres, elle laisse la partie rejouable à
l'identique, ce qu'un réglage posé hors du moteur casserait. Le menu de la table (`S.table.paiementManuel`)
dit comment *commence* le siège de l'hôte ; un invité commence à l'automatique et bascule depuis le
menu de sa table. Un siège confié à l'automate revient d'abord à l'automatique (`reponseAutomate()`) : l'automate
n'engage aucune source. Les capacités de mana qui coûtent elles-mêmes du mana (Selvala, Signets,
terrains-filtres, Cabal Coffers) sont des actions `{k: 'manaFiltre'}` : le coût se paie **sur la
réserve** — on engage d'abord une source pour lui, le solveur n'étant plus là —, puis le permanent
s'engage et verse son mana. Elles n'existent qu'à ce mode : au paiement automatique, le solveur s'en
sert tout seul quand un sort le demande. Une capacité « n'importe quelle combinaison de couleurs » se
joue d'une seule couleur à la fois (« vert ×2 »), comme dans le solveur. Limites assumées : le mana
restreint (« spend only on creature spells ») et les sources qui demandent un sacrifice ou un coût de
plus ne s'engagent pas à la main. Les effets qui ajoutent du mana (« Add {R} or {G} ») demandent la couleur au joueur
(`choisitManaOption()`), au lieu de prendre la première ; un automate garde son choix d'avant.

**Sans aucun serveur.** L'utilisateur a voulu une liaison WebRTC sans tiers : ni signalisation, ni
STUN, ni TURN (`js/table/liaison.js`). Les deux descriptions passent donc **par la lumière** : l'hôte
montre un QR — une adresse `#rejoindre=…` que l'appareil photo ouvre, ou que l'invité lit dans son
atelier par « Rejoindre une table », seul chemin quand son atelier n'est pas à la même adresse que
celui de l'hôte —, l'invité montre le QR de sa réponse, et **la caméra de l'hôte le lit** ; sans
caméra, l'hôte tape un code contrôlé groupe par groupe. Chaque description est réduite à ses
champs utiles (`js/table/liaisonCode.js`, 68 octets : ufrag et mot de passe ICE à six bits par
caractère, empreinte du certificat, un candidat), et la description distante est rebâtie d'un
gabarit (`js/table/liaisonSdp.js`) ; on ne retouche jamais une description locale, ce que Chrome
abandonne et que Firefox refuse. La caméra de l'hôte est ouverte avant de créer les offres : tant
qu'elle tourne, le navigateur dévoile les vraies adresses locales au lieu de noms mDNS. Le
QR code est écrit et lu à la main (`js/table/qr*.js`) : le détecteur du navigateur n'existe ni sous
Windows ni sous Linux, ni dans Firefox ni dans Safari. Il est peint noir sur blanc **forcé** —
seule exception à la règle des couleurs : un QR clair sur sombre ne se lit pas. Les écouteurs posés
sur la connexion et le canal sont l'autre exception, à la règle de l'aiguillage unique : ce ne sont
pas des éléments de la page.

Ce que cela impose, et que la page dit : **même réseau local** (un Wi-Fi « invités » qui isole ses
clients, Brave ou une extension anti-fuite WebRTC empêchent la liaison) ; **une caméra chez
l'hôte**, ou le code à taper ; un téléphone qui se met en veille perd la liaison — l'écran est tenu
allumé, et un « QR de reprise » rend sa place à l'invité, sinon son siège est confié à l'automate ;
l'hôte voit tout s'il ouvre ses outils de développement. Le paiement du mana reste automatique.

**Trois couches, dont deux pures.** Le compilateur d'oracle et le moteur n'ont ni DOM, ni `DB`, ni
`Math.random`, ni `Date` : `index.html` les encadre de `<!-- moteur -->` et `<!-- /moteur -->`, et
ils se chargent tels quels dans un `vm` de Node pour les tests. Le moteur ne lit jamais une carte de
l'atelier mais une **fiche** — nom, coût, type, texte, force, loyauté, mots-clés, faces —, que la
couche de simulation fabrique.

**Le compilateur d'oracle.** `analyze()` dit qu'une carte inflige des dégâts, pas combien ni à
qui : elle sert le graphe, elle ne se joue pas. Les `oracle*.js` lisent le texte réduit (`~` pour la
carte, rappel retiré) ligne par ligne, rangent chacune — mots-clés, activée, loyauté, déclenchée,
statique, façon d'entrer, effet de sort —, et confrontent chaque proposition à des motifs **ancrés
sur la proposition entière** qui rendent une opération exécutable ou rien : jamais une demi-lecture
silencieuse. Une seule grammaire désigne les objets (`lisDescripteur()`), un seul prédicat les juge
(`correspond()`). Chaque motif porte un exemple : il sert de test, et de liste des formules admises.

**La couverture.** Chaque carte est complète, partielle — jouée pour ce qui est compris — ou
**injouable** : quand une part ignorée ressemble à une contrepartie (« you lose », « sacrifice »,
« unless », « can't »…), l'IA ne la lance jamais. Ne pas comprendre une carte ne doit **jamais**
rendre un deck plus fort qu'il n'est. La section affiche le taux de chaque deck de la table, et
chaque résultat porte un badge de fiabilité. La page « Jouer » donne celui du deck qu'on y choisit. La fenêtre
des paramètres, section « Cartes Forge », donne (`js/simulation/simCollection.js`) la part
de la **collection** entièrement couverte — en cartes différentes, terrains écartés comme pour un deck — et déplie
les listes des partielles et des injouables. Compiler tout une collection prend de l'ordre de la seconde :
le calcul se fait par tranches de 15 ms sous une signature, et ne démarre qu'à l'ouverture de la fenêtre ; le
texte d'attente se met à jour en place, et le bilan fini remplace son seul bloc, sans réécrire la fenêtre. Une carte se décrit à la main dans la fenêtre des
comportements (`S.comportements`), **avec le même compilateur** : on la réécrit en formules qu'il
comprend, il dit ligne par ligne ce qu'il en lit, et deux directives s'y ajoutent — `#vanille`,
`#injouable`. Aucune syntaxe à apprendre, aucun second interprète à tenir.

**Le moteur est écrit en générateurs.** Chaque décision — priorité, mulligan, cibles, modes, X,
attaquants, bloqueurs, défausse — est une question rendue par `yield` ; le pilote (`avance()`) la
porte à l'agent du joueur. Un joueur automatique répond sur-le-champ ; un humain, au lot 2,
laissera la question en attente, et rien dans le moteur ne changera. Le pilote rend aussi la main
quand son budget de temps est épuisé : un lot se découpe au milieu d'une partie sans rien
sérialiser. Les règles suivies sont les actuelles : priorité APNAP, pile LIFO, cibles revérifiées à
la résolution, déclencheurs posés en APNAP, actions d'état en boucle, dégâts de combat sans ordre
d'assignation (Foundations) — l'attaquant répartit ses blessures entre ses bloqueurs comme il l'entend, de même qu'un bloqueur entre ses attaquants et qu'un sort divisé entre ses cibles : une question `repartit` par cible sauf la dernière (`js/jeu/jeuRepartition.js`), dont un joueur automatique prend la réponse par défaut, la plus utile —, mulligan de Londres gratuit le premier à trois joueurs et plus. La
**carte** (`cid`, stable, pour les statistiques) se distingue de l'**objet** (`id`, neuf à chaque
changement de zone) : une aura tombe, un sort perd sa cible, sans code à part ; « when ~ dies » et
« equal to its power » lisent l'instantané pris au départ.

**Le hasard est semé.** Même graine, mêmes decks, même moteur : même partie. Une partie d'un lot
n'est pas gardée — elle se **revoit en la rejouant**, journal ouvert, tant que rien n'a changé
(`lotPerime()`). Et la graine de la partie g ne dépend que de celle du lot : deux decks testés sur
la même table affrontent les mêmes mélanges, ce qui resserre leurs comparaisons.

**Les lots se jouent dans la page.** Un Worker ne se lance pas depuis `file://`. Le lot avance par
tranches de vingt-cinq millisecondes, et rend la main par un `MessageChannel` plutôt que par
`setTimeout`, qu'un onglet en arrière-plan ralentit à une fois par seconde. Les places tournent
d'une partie à l'autre, si bien que chaque deck commence autant de fois. `renderK()` passe à chaque
`renderAll()` mais ne calcule rien hors de sa page : la couverture se compile sous les yeux, gardée
sous une signature (`COUV_TABLE`).

**Ce qu'on en tire** (`js/simulation/simStats.js`) : le taux de victoire et son intervalle de Wilson à 95 %,
l'**indice de force** — ce taux rapporté à l'attendu d'une table de N, 1,0 étant le niveau de la
table —, les victoires par deck et par place, la durée, les causes de défaite, les mulligans, le
manque de mana, le mana dépensé sur le disponible, le tour du commandant, et par carte les deux
mesures de 17lands : le taux de victoire quand elle est en main, et ce qu'elle rapporte quand on la
pioche. Le résumé de chaque lot va dans IndexedDB (`sim-resultats`), qu'`idbVider()` épargne ;
le classement compare les decks sur une même table.

**Ce qu'un chiffre vaut** (`js/simulation/simIncertitude.js`, `js/simulation/simDetails.js`). Le gain d'une carte est un écart
entre deux proportions, souvent sur peu de parties : il porte son intervalle à 95 % par la méthode de Newcombe, un dessin et un
verdict — « hasard possible » tant que la marge contient zéro. La note rappelle qu'une carte sur vingt environ paraîtra marquante
sans l'être. Tout vient des décomptes déjà rangés : les lots anciens ont leur marge. La durée des parties se lit dans la liste des
parties ; les victoires selon les mulligans et les terrains du quatrième tour (`parMull`, `parT4`) sont des décomptes neufs, et un
lot qui ne les a pas invite à le relancer.

**Ce que le lot 1 ne fait pas**, et que la couverture ne peut pas toujours dire : pas de système de
couches complet (les bonus s'additionnent), ni copie, ni changement de contrôle, ni remplacement ou
prévention généraux (la régénération exceptée) ; parmi les coûts alternatifs et additionnels, ceux
des lots F3 et F4 seulement — flashback, kicker, rachat, évocation, présage, convocation,
exploration, affinité, écho, cycle, folie, suspension, exhumation ; ni mutation, ni fusion (meld), ni cartes retournées (flip) ; ni tours ou combats supplémentaires, ni monarque, ni initiative ;
capacités de mana qui coûtent du mana absentes du paiement automatique ; pas d'alliance en
multijoueur. Les joueurs automatiques comparent des valeurs sans chercher dans l'arbre des coups :
ils avantagent les decks qui jouent leurs menaces et sous-jouent combo, contrôle et politique. Le
classement dit donc la force d'un deck **joué par cette IA contre cette table**. La table interactive
— jouer soi-même contre les joueurs automatiques — est le lot 2.

**Des joueurs automatiques qui jugent un deck** (lots IA1 à IA5). Le classement mesure la force
d'un deck, pas l'art de le piloter : entre joueurs automatiques, l'IA **sait tout en cours de
partie** — mains, faces cachées, ordre des bibliothèques. Seul le mulligan reste honnête : l'IA
connaît sa main et le contenu de sa bibliothèque, pas son ordre, et tire trente ordres pour juger sa
main (`js/bots/iaMulligan.js`). À la table interactive, face à un humain, elle ne lit que ce que son
joueur voit. Le niveau de jeu se choisit à chaque lot ; deux niveaux ne se mêlent jamais dans un
classement (`cleTable()`), et la version de l'IA (`IA_V`) entre dans celle du moteur : un lot joué
par une autre IA est périmé. Chaque changement d'IA se juge au **banc de force** : la nouvelle contre
l'ancienne, chargée dans sa propre portée dans le même moteur, sur des parties appariées (même
donne, IA échangées), avec l'intervalle de Wilson. L'IA contre elle-même y donne 50 % à deux
joueurs et 25 % à quatre, ce qui valide le banc. Le mulligan par tirages fait jeu égal avec
l'ancienne règle (deux à cinq terrains) : il est gardé parce qu'il suit la règle d'information et
s'adapte à la courbe, aux couleurs et au commandant, pas pour un gain mesuré.

**Le combat calculé** (IA2, `js/bots/iaCombatCalcul.js`). Un petit jeu à deux : l'attaquant choisit un
ensemble d'attaquants, le défenseur répond par ses blocages, l'issue se note avec la note commune
(`evalue()`, qui accepte un écart imaginé — morts, vies — sans toucher à la partie). L'attaquant
garde l'ensemble dont la pire réponse est la meilleure ; une réponse qui rend l'attaque pire que la
meilleure déjà trouvée l'abandonne aussitôt (alpha-bêta). Le modèle lit force, endurance, blessures,
initiative et double initiative, contact mortel, piétinement, lien de vie, indestructible,
infection, menace et les restrictions de blocage du moteur ; l'attaquant compte aussi la riposte du
tour suivant contre les créatures qu'il laisse dégagées. Au-delà de sept attaquants ou de quatre mille
positions, les règles de `js/bots/iaCombat.js` reprennent la main ; face à une nuée de jetons, chaque
bloqueur ne considère que les attaquants les plus dangereux, pour que la recherche tienne. En
multijoueur, seuls les deux défenseurs que la règle préfère sont calculés. Ce niveau ne lit que le
champ : c'est aussi l'IA de la table interactive. Au banc, contre l'IA d'IA1 : 56 % à deux joueurs
(intervalle 51–61), 43 à 46 % à quatre pour 25 % à égalité ; 1,1 à 1,2 fois plus lent à deux, 1,5 fois
à quatre, 2 fois sur une table Commander à jetons (Krenko) — le calcul y coûte la moitié, des
parties plus longues l'autre : on bloque mieux. Les poids, essayés au banc (riposte, horloge, plateau), changent peu : leurs écarts restent
dans le bruit.

**Copier une partie, et la reprendre** (IA3, `js/jeu/jeuCopie.js`). Le moteur avance par générateurs, qui
ne se copient pas ; mais l'état `P` n'est fait que de données. `copiePartie()` le copie en
profondeur, références partagées comprises, et **partage tout ce qui appartient à une définition** —
capacités, effets compilés, descripteurs : une définition ne change jamais en place, et une capacité
qu'une liste de l'état désigne (épuisée, par exemple) reste la même. Une copie coûte 1,6 ms. Puis
`reprise()` relance le moteur depuis l'un de trois points où il ne garde rien en propre : la priorité
du joueur actif en phase principale, pile vide ; la déclaration des attaquants ; celle des bloqueurs
du premier défenseur. Elle enchaîne la suite du tour (`suiteDuTour()`) et les tours suivants
(`suiteDesTours()`), extraites de `tour()` et de `partie()` pour n'être écrites qu'une fois.
`essaieCoup()` copie, reprend, vérifie que la question reposée est **la même**, répond, et laisse
jouer jusqu'à un horizon. Deux propriétés sont vérifiées par le banc : une partie copiée puis
reprise avec les mêmes réponses finit à l'identique ; une partie dont l'IA essaie des coups sur des
copies finit comme si elle n'en avait essayé aucun — rien ne fuit d'une copie vers la partie.

**Essayer ses coups avant de les jouer** (IA4 et IA5, `js/bots/iaRecherche.js`). Aux points de reprise, le
joueur automatique des niveaux moyen et fort prend quelques candidats — la réponse rapide d'abord,
puis les meilleures actions de `notesPriorite()` et « passer », ou les plans d'attaque et de blocage
calculés, par les règles, aucun, tous —, essaie chacun avec `essaieCoup()`, laisse tout le monde jouer
au niveau rapide jusqu'à un horizon, et garde le mieux noté ; la réponse rapide l'emporte à égalité.
Au niveau **moyen**, l'horizon est le retour de la pile vide (un sort, une capacité) ou la fin du
combat — les blocages adverses et les tours de magie y sont vus, ce que le combat calculé ignore. La
copie est la vraie partie, ordre des bibliothèques compris : un seul essai suffit par coup, et une
partie se rejoue à l'identique. Les cibles, les modes et X restent au niveau rapide. Le niveau se
choisit dans la table de l'onglet Simulation (`S.simulation.niveauIA`). Au banc, contre le niveau
rapide : 57,6 % à deux joueurs sur 900 parties (intervalle 54,3–60,7), mais à quatre seulement
27,7 % pour 25 % à égalité, un gain que 560 parties ne distinguent pas du bruit ; environ trois fois
plus lent.
Au niveau **fort** (IA5), chaque coup est suivi jusqu'à la fin du prochain tour du joueur qui
décide, avec deux candidats de plus en phase principale. L'horizon retient ce qu'il a vu (« le tour
suivant a commencé ») : il est créé neuf pour chaque essai — partagé entre les essais d'une même
décision, il arrêtait les suivants presque aussitôt, et le niveau fort ne valait pas mieux que le
moyen. Au banc, contre le niveau moyen : 61 % à deux joueurs sur 240 parties (intervalle 55–67),
60 % entre Rouge et Vert, 33 % à quatre sur 120 parties pour 25 % à égalité (intervalle 25–42) ;
contre le niveau rapide, 68 % à deux joueurs (61–74). Noter à mi-chemin et à la fin, à parts égales,
ne fait pas mieux que noter à la fin seulement. Une partie au niveau fort coûte environ 8 fois une
partie rapide à deux joueurs, 15 à 20 fois à quatre.

## Le modèle Forge

Le compilateur d'oracle devine les effets dans l'anglais, et plafonne vite. **Forge** — un moteur
Java libre, sous GPL-3.0 — a écrit chacune de ses trente-quatre mille cartes dans un langage
structuré : un fichier par carte, une ligne par capacité, `A:SP$ DealDamage | ValidTgts$ Any |
NumDmg$ 3`. L'atelier s'en sert, sans rien en embarquer.

**La source** (`js/forge/forgeDepot.js`). Les scripts sont téléchargés depuis le dépôt public de Forge sur
GitHub, sur l'appareil seulement, et gardés par paquets dans IndexedDB (clés `forge-*`, qu'`idbVider()`
épargne). La liste vient de l'API (quatre requêtes, avec l'empreinte `sha` de chaque fichier), les
fichiers de `raw.githubusercontent.com` épinglé au commit, dix à la fois. Vos cartes et celles de
vos decks passent d'abord ; un téléchargement interrompu reprend ; une fois par semaine, seuls
les fichiers dont l'empreinte a changé sont relus. Le premier téléchargement attend qu'on le demande
(paramètres, « Cartes Forge »).

**Une opération par table.** Une capacité de Forge est une chaîne de tables (`SubAbility$`). Chacune
entre dans le moteur comme une opération `{op, forge: true, api, t, face, slot}` : `op` dit sa nature
à l'IA (`degats`, `exile`, `pioche`…), `t` la table elle-même, que `executeForge()` résout à la pile.
Les `ValidTgts$` deviennent des emplacements de cible ordinaires dont le descripteur porte le filtre
Forge (`desc.forge`), jugé par `forgeValideObjet()` depuis `correspondObjet()`. Le lancement, les
cibles, la pile, les déclencheurs, l'IA restent ceux du moteur : rien n'a été écrit deux fois. Les
déclencheurs deviennent des écoutes `{evt: 'forge'}`, les statiques des `{s: 'forge'}` lues par
`car()`, `coutSort()` et `peutBloquer()`. Les objets retenus (`Remembered`) et les cartes exilées
(`ExiledWith`) appartiennent à la carte, comme dans Forge.

**Piège : `Card.Self` d'un déclencheur de lancement.** `forgeValideDef(def, valid, ctrl, lanceur, id, idSource)`
juge une définition — celle du sort lancé. `idSource` est la carte qui porte le déclencheur : sans lui,
`Self` se comparait au sort jugé lui-même et « when you cast this spell » partait à chaque sort lancé,
par quiconque. De même, un seuil écrit en SVar (`Spell.cmcLEX`, X = les blessures) ne se lit qu'avec
l'`env` de la résolution : `forgeValideObjet()` le reçoit, pas `forgeValideDef()`.

**La meilleure des deux lectures.** `definitionDe()` lit une carte qui porte son script des deux
façons, et joue celle qui comprend le plus — complète avant partielle avant injouable, puis le
meilleur taux. Tant que le moteur ne connaît pas tout le vocabulaire de Forge, une carte que l'oracle
comprenait ne joue jamais moins bien qu'avant. Un comportement écrit à la main l'emporte toujours.

**Une couverture exacte** (`js/forge/forgeCouverture.js`). Chaque module inscrit ce qu'il sait faire au
registre `FORGE_SAIT` (`forgeSait()`) : effets, déclencheurs, statiques, remplacements, mots-clés,
morceaux de coût, expressions, propriétés de filtre, désignations — et les paramètres **par effet**
(`param:ChangeZone.Origin`), parce qu'un même nom ne veut pas dire la même chose d'un effet à l'autre.
Une unité — une capacité et sa chaîne, un déclencheur, une statique, un remplacement, un mot-clé — qui
emploie un élément inconnu, ou qu'on ne sait pas construire (`construction:…`), est écartée entière.
La carte est injouable si l'unité écartée est son sort, un remplacement, ou ressemble à une
contrepartie. Le bloc « Ce qu'il manque au moteur » classe les éléments manquants par cartes touchées,
vos decks d'abord : c'est la feuille de route.

**Étendre le moteur**, un élément à la fois : `forgeEffet(api, params, gen, ia)` pour un effet,
`forgeMode()` pour un déclencheur, `forgeStatique()` pour une statique, une branche de
`motCleForge()` pour un mot-clé. Un paramètre qu'un effet ne déclare pas rend sa table injouable : on
n'inscrit que ce qu'on lit vraiment.

**Les autres façons de lancer et de payer** (`js/jeu/jeuVariantes.js`, lot F3). Kicker, rachat, évocation
et présage sont des **variantes** : chacune devient une action de priorité distincte
(`{k: 'lancer', variante}`) avec son propre coût, que `variantesSort()` calcule et vérifie. La
convocation et l'exploration paient une part du coût en engageant des créatures — chacune paie un
mana de sa couleur, sinon un générique — ou en exilant des cartes du cimetière ; rien n'est engagé ni
exilé avant que le paiement soit assuré. L'affinité réduit le coût dans `coutSort()`. Les capacités
peuvent porter une zone (`zone: 'main' | 'cimetiere'`) : le cycle, et les `ActivationZone$` de Forge,
se proposent depuis la main ou le cimetière. Ces champs vivent sur la définition, quelle que soit sa
source : le cycle que l'oracle lit se joue désormais aussi. L'énergie est un compteur du joueur
(`J.energie`).

**Ce qui dure** (`js/jeu/jeuDurees.js`, lot F4). Trois listes vivent sur la partie : `P.effets`, des
effets sans carte — les statiques et les déclencheurs d'un `Effect` de Forge —, qui se présentent au
moteur comme des objets (`statiquesEnJeu()` et la collecte des déclencheurs les lisent comme des
cartes) et finissent au nettoyage, au prochain tour de leur contrôleur, au départ de leur hôte ou
jamais ; `P.retardes`, des déclencheurs qui ne partent qu'une fois ; `P.retours`, des cartes
exilées jusqu'au départ de leur hôte (`hotePart()`, appelé par `deplace()`). Une statique peut
accorder des capacités (`AddAbility`, `AddTrigger`) : `capacitesDe(P, o)` rend celles d'un permanent
en ce moment, et remplace `o.def.capacites` partout où l'on active, paie ou écoute. Toute destruction
passe par `detruitObjet()`, qui sait régénérer ; toute défausse par `defausseCarte()`, qui sait la
folie. Un déclencheur de phase dont la phase est inconnue est refusé à la construction : il ne
partirait jamais.

**Les compteurs du tour** (lot F5). Ce qui entre dans une zone (`P.entresTour`, noté par
`deplace()` et la création de jetons), les sorts lancés (`J.sortsTour`), la vie gagnée
(`J.vieTour`), les cartes piochées (`J.piochesTour`) et les attaquants déclarés (`P.attaquantsTour`)
repartent de zéro à chaque tour ; les expressions de Forge qui les lisent (`Count$ThisTurnEntered_…`,
`Count$ThisTurnCast_…`, `Count$LifeYouGainedThisTurn`…) et les déclencheurs « deuxième carte piochée »,
« deuxième sort lancé », « un sort qui le cible » s'y appuient. Une source de mana restreinte (« spend
this mana only to cast creature spells ») ne sert que si le paiement sait ce qu'il paie : `pour`, le
sort ou la capacité, suit `planPaiement()` et `paieMana()`.

**Remplacements et couches** (`js/forge/regles/forgeRemplacements.js`, lot F6). Un remplacement ne monte pas
sur la pile : le moteur l'interroge au moment de l'évènement — `deplace()` pour « exile-la au lieu du
cimetière », `degagement()` pour « ne se dégage pas », le contre pour « ne peut être contrecarré »,
`infligeDegats()` pour la prévention (remplacements et boucliers « prevent the next N damage »). Une
couche propre à l'objet, `o.anime` (`animation()`, js/jeu/jeuCaracteristiques.js), fait d'un terrain une
créature, fixe une force de base, ajoute des types, des couleurs, des mots-clés ; `estType()` la lit,
si bien que le combat et les actions d'état voient l'objet animé. Les statiques ajoutent des sous-types
et changent des couleurs ; elles n'ajoutent jamais le type créature, que seule la couche de l'objet
sait faire voir partout. Le contrôle repris jusqu'à la fin du tour revient au nettoyage.

**Les faces** (`js/jeu/jeuFaces.js`, lot F7). Une carte porte une définition par face (`def.dos`,
`def.modeFaces`) ; un objet peut jouer une autre face que l'imprimée — l'arrière d'une carte modale,
d'une carte partagée ou d'une aventure, la face transformée, la face cachée d'un morph — : `o.def`
change, la carte (`P.cartes[cid].def`) jamais, et hors du champ la carte reprend sa face avant. Ces
façons de lancer sont des variantes comme les autres (`variantesFaces()`), jugées sur la face qu'elles
jouent ; retourner une créature face cachée est une action spéciale, sans la pile. Une saga compte
ses marqueurs de lore et part quand plus aucun chapitre n'attend ; un véhicule piloté entre dans la
couche `o.anime` jusqu'au nettoyage. Une carte transformable n'est dite complète que si un effet la
transforme vraiment.

**Choix et copies** (`js/forge/lecture/forgeChoix.js`, `js/forge/regles/forgeCopies.js`, lot F8). Un choix appartient à la carte
qui l'a fait (`P.cartes[cid].choix` : couleur, type, cartes, joueur, nombre) et se relit aussi longtemps
qu'elle reste (`ChosenType`, `ChosenColor`…). Le joueur répond par une question « modes » ; le joueur
automatique prend ce que le moteur lui désigne (`extra.prefere`) — la couleur ou le type les plus
présents chez lui, ou chez l'adversaire quand l'indice `AILogic` le dit. Les effets « en entrant »
(`K:ETBReplacement`) se jouent dans `metEnJeu()` avant que quiconque voie l'objet : un clone y devient
copie, si bien que les déclencheurs d'entrée de la créature copiée partent. Une copie de sort est un
élément de pile qui se résout comme lui et ne laisse aucune carte. Les dégâts répartis donnent au moins
1 à chaque cible, puis de quoi tuer dans l'ordre : simplification annoncée, on ne demande pas.

**Le coût d'une capacité qu'on résout** (lot F9). Dans Forge, une capacité exécutée par un déclencheur
peut porter son propre `Cost$` (« you may pay {2}; if you do… », « you may draw a card; if you do,
discard ») : `effetForge()` le garde sur l'opération (`coutInterne`) — sauf à la racine d'un sort ou
d'une capacité activée, payée au lancement —, et `executeForge()` le propose à la résolution ; refusé ou
impayable, la chaîne s'arrête là (`ctx.coupe`). La traîne (`js/forge/regles/forgeTraine.js`) bâtit plusieurs
mots-clés en déclencheurs de Forge ordinaires (`declencheurSynthetique()`).

**Jouer d'ailleurs que sa main** (`js/jeu/jeuPermis.js`, lot F10). Une statique `MayPlay$` de Forge —
portée par un permanent, par un effet dont la mémoire désigne les cartes exilées (la pioche
d'impulsion), ou par la carte elle-même depuis sa zone (`EffectZone$`) — permet de jouer une carte de
l'exil de n'importe quel joueur, de son propre cimetière ou du dessus de sa bibliothèque.
`actionsLegales()` parcourt ces zones seulement si une telle statique existe : le cas courant ne coûte
rien. Un sort ainsi permis est une variante (`permis`) au coût imprimé, ou sans mana ; il garde son
moment, et un sort permis depuis le cimetière y retourne, au contraire du flashback. La permission
« une fois par tour » se note dans `P.unefois`. **La protection** accepte aussi un filtre de Forge
(« from artifacts », `K:Protection:Creature.Black`) : `protegeFiltre()` le juge contre la source, au
ciblage, au blocage et aux dégâts.

**Les statiques qui règlent les joueurs** (`js/forge/regles/forgeInterdits.js`, lot F11). Rule of Law, le flash
accordé, Null Rod, « attacks each combat if able », Ghostly Prison, Panharmonicon, Doran, « players
can't gain life »… ne changent pas ce qu'est un objet : elles changent ce qu'un joueur a le droit de
faire. Chaque règle du moteur qu'elles touchent — `actionsLegales()`, `sourcesMana()`,
`declareAttaquants()`, `ciblable()`, `gagneVie()`, la collecte des déclencheurs — interroge la sienne
(`sortInterdit()`, `activationInterdite()`, `attaquePermise()`…), relevée une fois par version de
l'état. La taxe d'attaque se paie en une fois ; faute de mana, les attaquants les plus chers restent
chez eux. **Les statiques qui font devenir** (`js/jeu/jeuCouches.js`) — Control Magic, March of the
Machines, Humility, Blood Moon, Urborg — changent `o.ctrl` et la couche `o.anime`, que `car()` ne
gouverne pas : elles s'appliquent à chaque passe des actions d'état, comme Forge le fait à chaque
vérification de l'état. Un terrain dont les types changent tient ses capacités de mana de ses types
(règle 305.6) ; « RemoveLandTypes » lui ôte celles de son texte (305.7).

**Les déclencheurs, suite** (`js/forge/regles/forgeDeclencheursB.js`, `js/jeu/jeuGestes.js`, lot F12). Un déclencheur
ne voit que les évènements émis : engager, dégager, poser des marqueurs et cibler passent donc par
une porte qui émet (`engageObjet()`, `poseMarqueurs()`, `emetCibles()`), au lieu d'écrire le champ de
l'objet là où ils se font. Les modes « one or more » (`ChangesZoneAll`, `DamageDealtOnce`…) ne
partent qu'une fois par collecte ; « only once each turn » se compte par source et par déclencheur
(`P.declTour`). Une carte écoute aussi depuis son cimetière, la zone de commandement ou l'exil
(`TriggerZones$`, `cap.zones`). Un déclencheur d'état (`Always`) part dès que sa condition tient, et
pas de nouveau tant qu'il attend ou qu'il est sur la pile.

**La mémoire des cartes** (lot F13). Ce qu'un effet retient (`RememberObjects$`, et après coup
`RememberDestroyed$`, `RememberCountered$`, `RememberDamaged$`) vit dans `P.cartes[cid].memo` et se lit
par `Remembered`, `IsRemembered`, `Remembered$Valid …`. Ce qu'une carte a exilé (`exilees`) répond à
`ExiledWithSource`. `ControlledBy X` et `OwnedBy X` jugent le contrôleur contre une désignation.
L'objet d'un départ se lit sur son instantané : arrivée au cimetière, la carte n'a plus ses marqueurs.
Les expressions nouvelles passent par `exprEtendue()` (js/forge/lecture/forgeExprB.js), que la porte interroge avant
de rendre zéro.

**L'historique du tour** (`js/jeu/jeuHistorique.js`, lot F14). Chaque évènement émis passe par
`noteHistorique()` : la vie perdue, les sacrifices, les défausses, les marqueurs posés, les cartes
parties du cimetière (`P.hist`, qui se refait quand le tour change), et sur l'objet son entrée, ses
blessures et ses attaques du tour. Un sort garde `lance` — qui l'a lancé, d'où, avec quel mana, couleur
par couleur — jusque sur le permanent qu'il devient : la convergence, « was cast from your hand » et
« mana spent to cast it » s'en lisent. La dévotion compte les symboles des coûts, hybrides compris.

**La bibliothèque et les remplacements, suite** (lot F15). Lancer une carte depuis un effet (cascade,
« cast it without paying », découvrir) passe par `lanceSort()` avec une variante que la carte porte
le temps du lancement (`o.lanceEffet`). Les remplacements de quantité — Doubling Season, Hardened
Scales, Parallel Lives, Boon Reflection, Torbran — passent tous par `quantiteRemplacee()`, qu'appellent
`poseMarqueurs()`, la création de jetons, `gagneVie()` et `infligeDegats()` ; chacun s'applique une
fois, dans l'ordre du champ. « Enters tapped unless… » se juge à l'entrée sur n'importe quelle
expression ; « creatures your opponents control enter tapped » et « if it would be put into a
graveyard, put it on top of its owner's library instead » sont des formes de remplacement.

**Les paramètres de plus** (`js/forge/regles/forgeEffetsF.js`, lot F16). « Tapped and attacking », « sacrifice it at
the beginning of the next end step », « choose flying or lifelink », bolster, adapt, « if it would die
this turn, exile it instead »… s'ajoutent à des effets déjà écrits : `etendEffet()` enveloppe l'effet
d'un avant (qui peut changer la table) et d'un après (qui reçoit les objets visés et ceux entrés
pendant), et inscrit les paramètres. Le fichier se charge après tous les effets qu'il enveloppe.

**Les mécaniques de partie** (`js/forge/regles/forgeEffetsG.js`, lot F17). Les boucles des scripts — `RepeatEach`
(« for each player »), `Repeat`, `Branch`, `StoreSVar` — exécutent une sous-capacité nommée, compilée à
la construction et sans cible (`sousEffets()`), jouée à la résolution (`joueSous()`) ; une variable posée
en route (`ctx.vars`) passe avant la SVar écrite. Le monarque pioche à son étape de fin et perd la
couronne aux dégâts de combat ; un tour supplémentaire passe devant le suivant (`P.toursEnPlus`) ; un
permanent hors phase quitte `P.champ` sans départ ni entrée et revient au dégagement de son contrôleur.
Simplifications annoncées : un donjon générique de quatre salles, et l'Anneau au premier niveau seulement.

**Les mots-clés des permanents, suite** (`js/forge/motsCles/forgeMotsClesB.js`, lot F18). Soulshift, undying, persist,
modular, evolve, extort, flanking, vanishing, fading, melee, battle cry deviennent des déclencheurs de
Forge écrits comme Forge les écrirait (`synthese()`), avec les SVars qu'ils demandent ; level up et
outlast, des capacités activées. Wither, toxic, shadow, horsemanship, skulk, unleash et umbra armor
posent un paramètre que les dégâts, le combat ou `detruitObjet()` lisent. Living weapon, afterlife et
partner with ont leur opération propre. Simplification annoncée : fabricate et riot prennent toujours
les marqueurs.

**Les façons de lancer, suite** (`js/jeu/jeuVariantesB.js`, lot F19). Le coût alternatif qu'une carte porte
(`S:Mode$ AlternativeCost`, Force of Will, Fierce Guardianship), escape, retrace et jump-start depuis le
cimetière, dash, spectacle et surge sont des variantes de plus (`variantesEtendues()`), sous la même
garde que les autres : payables, et jugées sur leur condition. Exiler une carte de sa main se paie
comme une défausse vers l'exil. Le rebound exile le sort lancé depuis la main et le relance gratuitement
à l'entretien suivant ; split second ne laisse à personne d'autre action que passer.

**L'animation complète** (lot F20). Une animation (`Animate$`, `AnimateAll$`) peut accorder des capacités,
des déclencheurs et des statiques — compilés une fois à la construction (`accordeAnimation()`) et portés
par l'entrée de `o.anime`, que `capacitesDe()` et `statiquesEnJeu()` lisent — et ôter des types, des
mots-clés ou toutes les capacités. **La version de l'état ne bouge qu'à un vrai changement** : la passe des
couches (js/jeu/jeuCouches.js) lève puis repose les couches à l'identique sans toucher à `P.ver`, sans quoi
chaque passe des actions d'état viderait tous les caches de `car()`.

**Le mana et les coûts, suite** (`js/jeu/jeuCoutsB.js`, lot F21). L'hybride et le phyrexian s'écrivent sans
barre dans les coûts d'activation de Forge (`WB`, `WP`). Les morceaux de coût de plus (`COUTS_B`, dans
js/forge/regles/forgeCout.js) se lisent en champs du coût, que `coutAutrePossibleB()` juge et `paieAutreB()` paie à
la suite des autres ; une capacité de mana qui en porte n'est pas une source gratuite. Improvise passe
par la convocation, avec les artefacts pour candidats. Le mana reflété (Reflecting Pool) se calcule au
moment de payer. Simplifications annoncées : le déclencheur de mana monte sur la pile au lieu de se
résoudre tout de suite, et fourrager exile toujours trois cartes du cimetière.

**Les faces, suite** (`js/jeu/jeuFacesB.js`, lot F22). Une carte transformable est jouée si quelque chose la
transforme : un effet, le jour et la nuit, disturb, craft, ou un retour « transformed ». Le jour et la
nuit sont un état de la partie (`P.jourNuit`), jugé au début de chaque tour sur les sorts du joueur actif
du tour précédent (`P.sortsDernierTour`, noté avant que `tour()` ne les efface) ; les loups-garous d'avant
jugent la même chose. Disturb et aftermath se lancent du cimetière, prototype et fuse sont des
variantes ; fuse décale les emplacements de cible de la seconde moitié. Un omen se lance comme une
aventure et se mélange ensuite dans la bibliothèque ; une carte flip se retourne comme une transformable.

**Les déclencheurs et remplacements, suite** (`js/forge/regles/forgeRemplacementsB.js`, lot F23). « You can't lose the
game » se juge dans les actions d'état, avant d'éliminer ; « skip your draw step » au seuil de l'étape.
Un effet qui dure « jusqu'à la fin de votre prochain tour » (la pioche d'impulsion récente) garde le tour
où il est posé (`e.pose`) et part au nettoyage du tour suivant de son contrôleur. Le flashback accordé
(Snapcaster Mage) est une marque de tour sur la carte du cimetière. Le coût « you may exile it » d'une
carte qui vient de mourir se juge et se paie à la résolution, sur la carte de l'évènement.

**Les statiques, suite** (lot F24). Une statique qui accorde une statique (`AddStaticAbility$`) la compile
une fois ; `statiquesEnJeu()` la pose sur chaque objet visé, une fois la liste de base rangée — juger qui
elle vise ne recalcule donc pas la liste. Seedborn Muse, Thorn Elemental, « assigns no combat damage »,
« can't be regenerated », « can't play lands », goad par statique, mots-clés retirés et « spend mana as
though any color » s'ajoutent à js/forge/regles/forgeInterdits.js et aux règles qu'ils touchent.

**Les déplacements, suite** (lot F25). `StaticEffect$` nomme une statique (« that creature is a black
Zombie in addition ») : un effet permanent la pose et retient l'objet arrivé. Les restrictions entre
cibles — même contrôleur, noms différents, une par joueur — écartent après le choix les cibles qui les
enfreignent (`restreintCibles()`). Une carte lancée par un effet « exile it instead » porte la marque
jusque sur la pile.

**Les formes des effets, suite** (lot F26). Un charme qui interdit de reprendre un mode (« this game »,
« this turn ») garde les modes pris dans `P.cartes[cid].modesPris`. Les jetons X/X, les copies multiples,
la cible d'un clone, les durées « until end of turn or until the host leaves » et « as long as you
control » s'ajoutent par `etendEffet()`.

**Les effets nouveaux** (lot F27). `js/forge/regles/forgeEffetsH.js` joue les effets que Forge écrit chacun sous son
nom : doubler (`MultiplyCounter`), déplacer (`MoveCounter`) ou retirer partout des marqueurs, nommer une
carte (`NameCard`, lue par le filtre `NamedCard` : Pithing Needle), détenir, protéger tout un camp,
imposer un blocage, faire infliger à chacun des dégâts égaux à sa force, endurer, apprendre — une
leçon de la réserve si le deck en a, sinon « défausser pour piocher » —, détourner un sort à cible unique. Le tour devient une
file d'étapes (`P.fileEtapes`) où `AddPhase` insère un combat ou une phase principale de plus. Un
effet de Forge qui cible dit désormais à l'IA ce qu'il vise (`op.a`), ce qui lui fait choisir la
bonne cible pour une détention ou un goad.

**Les mots-clés de lancement, suite** (lot F28). `js/forge/motsCles/forgeMotsClesC.js` ajoute des façons de lancer à
`variantesSort()` : entwine (tous les modes), replicate et squad (payés une à trois fois), casualty,
offspring, blitz, warp. Les copies de replicate et casualty naissent d'une capacité déclenchée au
lancement ; ce que blitz, squad et offspring donnent au permanent passe par une entrée `o.anime` qui
porte des capacités, ce qui suit l'objet jusqu'à sa mort. Embalm, eternalize, encore, transmute et
ninjutsu sont des capacités activées depuis le cimetière ou la main ; plot est une action spéciale,
comme le présage. Simplification annoncée : le ninja attaque le premier adversaire.

**Les mots-clés des permanents, troisième partie** (lot F29). `js/forge/motsCles/forgeMotsClesD.js` écrit annihilator,
renown, rampage, mobilize, myriad, mentor et graft comme des capacités déclenchées sur les évènements du
moteur (`attaque`, `estBloque`, `degatsJoueur`, `entre`), jouées par une opération à elles ; backup
comme un déclencheur de Forge synthétique ; sunburst et devour comme des effets « en entrant ». La
bénédiction de la cité (ascend) se juge quand une condition la demande : elle ne se perd jamais, ce
qui revient au même. Les Leylines jouent leur effet après les mulligans. Un maximum de cibles écrit en
SVar (`TargetMax$ X`, « any number of target … ») se calcule au choix des cibles, et non plus 1.
Simplifications annoncées : mentor choisit sa créature à la résolution, ne pas se dégager n'est jamais
choisi, personne n'aide à payer (assist).

**Les désignations, et un bilan** (lot F30). `js/forge/lecture/forgeDesignations.js` est consulté en dernier par
`forgeDefinis()`, les expressions et les filtres : les joueurs retenus (`Player.IsRemembered`), le
dessus de la bibliothèque, l'objet imprimé (rangé, comme Forge l'écrit, avec la mémoire de la carte),
le monarque, le premier joueur, les marqueurs d'un joueur autres que l'énergie et le poison
(`J.marqueurs`), les adversaires attaqués ce tour, monstrueux, incité, ombre. En chemin, deux erreurs
anciennes : la monstruosité lit enfin son nombre (`Monstrosity$ 3`, jamais `True`), et une statique
qui porte `AffectedDefined$` et `Affected$` exige les deux.

Au terme des lots F21 à F30, 73,4 % des 34 234 cartes de Forge sont entièrement comprises, 75,1 % hors
des formats à part (Alchemy, Un-, Planechase, Archenemy, Conspiracy). Des 9 116 cartes restantes,
5 081 ne manquent que d'un élément : la traîne est longue, et chaque lot n'en gagne plus que quelques
centaines. Les plus gros manques restants : les statiques continues que Forge écrit d'une forme encore
inconnue, Station, Bestow, les classes, la vitesse (« Start your engines »), Splice, Overload. Une
partie entre deux decks ordinaires prend 18 ms ; le banc aléatoire joue 300 parties sur des cartes de
Forge tirées au hasard sans erreur ni invariant rompu.

**Les statiques hors du champ** (lot F31). « Spells you cast have cascade », « instant and sorcery cards
in your graveyard have flashback », « creature cards in your hand have cycling » : `js/forge/regles/forgeStatiquesB.js`
tient une couche de plus, à côté de celle du champ. À chaque passe des actions d'état, une carte de la
main, du cimetière, de l'exil ou de la zone de commandement que vise une telle statique reçoit une
définition augmentée des mots-clés accordés, lus par l'analyseur des scripts (`motCleForge()`) ; elle
retrouve la sienne quand la statique cesse. « Les sorts que tu lances » vise les cartes qu'on pourrait
lancer, et `wasCast` s'y juge d'avance. Un sort lancé emporte sa définition augmentée sur la pile ; la
carte qui change ensuite de zone repart de son imprimé. Les mots-clés que l'analyseur ne lit pas
(démonstration, miracle…) laissent la statique, et la carte, refusées.

Dans le même lot : les statiques qui agissent depuis le cimetière (les Incarnations), « n'est pas une
créature » (`RemoveType`, les dieux de Theros), la couleur de tout ou de son choix, l'attirance (Lure),
la permission de lancer depuis la main sans payer (Omniscience) ou avec du mana de tout type, le coût
additionnel facultatif (`OptionalCost`, et la condition qui le lit), exercer en attaquant, un coût
additionnel qu'impose une statique (waterbend), l'équipement moins cher. Corrigé en chemin : Dig fouille
la bibliothèque de chaque joueur désigné, et la couverture examine une expression écrite en place
(`ConditionCheckSVar$ Count$Presence_Dragon.1.0`) comme celle d'une SVar. Restent hors du lot : les
Avatars de Vanguard, « can block an additional creature » (un bloqueur pour plusieurs attaquants).

**Les coûts en X, le mana, la garde** (lot F32). Un coût lu par `coutForge()` garde `'X'` (ou `'All'`,
« remove all counters ») là où il porte une quantité : vie, énergie, marqueurs, sacrifices, défausses,
cartes du cimetière, créatures à engager. `js/jeu/jeuCoutsX.js` le résout avant de juger ou de payer : X
est celui du sort, ou celui qu'on choisit en activant, jamais plus que ce qu'on peut payer, et l'IA
ménage sa vie. S'y ajoutent les coûts qui touchent la carte elle-même (se renvoyer en main, poser un
marqueur sur soi), exiler un permanent qu'on contrôle, remettre une carte de sa main sur sa
bibliothèque, « unless its controller pays {Y} » quand Y est une SVar (jusque-là, un X ainsi écrit ne
coûtait rien), la garde payée autrement qu'en mana (« Ward—Discard a card »), l'entretien cumulatif en
vie ou en sacrifices. Un sort paie désormais son mana avant le reste de son coût (règle 601.2g-h) : un
terrain engagé peut être sacrifié, et un paiement qui échoue ne laisse rien de payé à moitié.

Côté mana : la source qui ne se dégagera pas (Cinder Marsh), deux couleurs différentes, une couleur
par couleur parmi ses permanents (Bloom Tender), et Mana Flare — le mana produit voyage avec
l'évènement d'engagement, et le déclencheur monte sur la pile (simplification annoncée). Le
planificateur de paiement compte enfin chaque mana d'une source qui en produit plusieurs à la fois
(« WG » paie {G} et {W}). Restent de côté les terrains de stockage, dont X se choisirait au milieu
d'un paiement, et le mana « quand il est dépensé ».

**Les entrées et les zones d'activation** (lot F33). `js/forge/regles/forgeEntrees.js` lit les entrées que Forge écrit
en long :
- `K:ETBReplacement:…:Battlefield:Creature.Other+YouCtrl` est un remplacement porté par un permanent
  et joué sur l'objet qui entre (`entreesAutres()`, depuis `metEnJeu()`). `ReplacedCard` désigne enfin
  cet objet. Exemples : Grumgully, Essence of the Wild — et son Clone dont `CloneTarget$` devient la
  copie.
- La même forme sans zone porte une condition sur la carte elle-même (`Card.Self+kicked`,
  `+escaped`).
- Un remplacement `Moved` de la carte qui ne fait que préparer son entrée (choisir, marquer,
  s'engager) devient un effet d'entrée.
- La famille « sacrifie une Forêt à la place ; sinon, au cimetière » (Heart of Yavimaya, Mox Diamond)
  se paie avant d'entrer.

S'y ajoutent :
- les conditions Adamant et Revolt des marqueurs d'entrée (le tour retient qui a vu partir un de ses
  permanents) ;
- les capacités activées depuis le cimetière qui sacrifient ;
- le type de terrain de base choisi ;
- les cibles restreintes au contrôleur que désigne le déclencheur (`TargetsWithDefinedController`), à
  une valeur de mana totale (`MaxTotalTargetCMC`), ou augmentées de la carte elle-même
  (`ThisDefinedAndTgts`).

**Prepare, les durées, les attributs** (lot F34).

*Prepare.* Une carte Prepare est une créature qui porte un sort (sa face `dos`). Tant qu'elle est
préparée, son contrôleur lance une copie de ce sort, et cela la déprépare (`js/jeu/jeuPrepare.js`). La
copie est un jeton glissé en main le temps du lancement. Il passe par le lancement ordinaire, puis
cesse d'exister en quittant la pile : `deplace()` le laisse vivre sur la pile et nulle part ailleurs.

*Les durées.* Un bonus ou une animation posés sur un objet (`o.mods`, `o.anime`) prennent les mêmes
durées que les effets (`js/forge/regles/forgeDurees.js` `finForge()`) :
- jusqu'à ton prochain tour, levée au début du tour ;
- jusqu'à la fin du combat, levée par `finCombat()` ;
- tant que la source reste, levée au départ de l'hôte, comme le contrôle pris « for as long as » ;
- le clone d'un tour redevient lui-même au nettoyage.

*Aussi dans ce lot* :
- « doesn't untap during your next untap step » écrit en effet ;
- le propriétaire d'un effet (`EffectOwner`) ;
- l'incolore d'une animation ;
- les charmes dont le nombre de modes se calcule au lancement (Akroma's Will) ;
- les attributs préparée, enfourchée (Saddle, `IsSaddled`) et comploté.

**La pioche et les dégâts remplacés** (lot F37).

*La pioche.* `piocheN()` pioche sans rien demander : la main de départ s'en sert. La pioche d'une partie
en cours passe par `pioche()` (`js/jeu/jeuPioche.js`), carte par carte :
- un remplacement `Draw` porté par un permanent ou un effet se joue à la place (Thought Reflection,
  Notion Thief). Il ne s'applique pas aux pioches qu'il fait lui-même (règle 614.5) : deux Thought
  Reflection font piocher quatre cartes ;
- Dredge meule N et reprend la carte du cimetière ;
- la première carte piochée du tour se lance pour son coût de miracle, par la voie des lancements
  depuis un effet. Forge en fait un déclencheur ; ici elle se lance aussitôt — la même chose tant que
  personne ne répond au déclencheur.

*Les dégâts.* Un remplacement `DamageDone` à `ReplaceWith$` (`js/forge/regles/forgeRemplacementsC.js`) :
- prévient N (`ReplaceDamage`) : le bouclier d'un effet (`ShieldAmount`) s'use, un montant calculé
  (Temple Altisaur) se recalcule ;
- détourne les dégâts (Pariah) ou une part d'entre eux (Warrior en-Kor) ;
- ou joue une chaîne à la place (Vigor : des marqueurs pour les dégâts prévenus).

Chaque remplacement s'applique au plus une fois à un évènement. `infligeDegats()` n'est pas un
générateur : combien et à qui se décident sur-le-champ, et la chaîne qui suit attend dans
`P.suitesRemp` jusqu'au pas suivant d'`executeOps()` ou de `priorite()`.

*Aussi dans ce lot* :
- choisir une source (Circle of Protection) : l'effet garde la carte choisie en naissant ;
- « exile this effect » met fin à l'effet ;
- `DamageResolve` ne fait rien de plus, puisque les dégâts sont déjà infligés à mesure ;
- un permanent hors phase qu'un effet déplace quitte aussi la liste du phasing.

**Les paliers : Station, classes, Rooms, vitesse** (lot F36, `js/forge/motsCles/forgePaliers.js`).

- *Station.* Engager une autre créature pose autant de marqueurs charge que sa force. Le coût
  retient les créatures engagées (`ctx.engages`). Les seuils « STATION N+ » sont déjà des statiques à
  condition de marqueurs.
- *Les classes.* Chaque niveau est une capacité de rituel qui ne s'active qu'au niveau d'avant
  (`palier`, jugé par `activationInterdite()`). Ce qu'il accorde (déclencheurs, statiques) est
  compilé avec la condition « ce permanent est au niveau N ou plus » (`ClassLevelGE`).
- *Les Rooms.* Chaque moitié porte la capacité de déverrouiller l'autre. L'objet joue la moitié
  lancée, puis les deux réunies (`defRoomOuverte()`). « When you unlock this door » écoute la moitié
  qu'on vient d'ouvrir. Forge en fait une action spéciale ; ici une capacité, à laquelle on peut
  répondre.
- *La vitesse.* « Start your engines! » donne la vitesse 1. Elle monte d'un cran par tour, jusqu'à 4,
  quand un adversaire perd des points de vie pendant ton tour (`noteHistorique()`) : sur-le-champ, là
  où Forge passe par un déclencheur.

**Les mots-clés de lancement, II** (lot F39, `js/forge/motsCles/forgeMotsClesE.js`). Chacun est une variante de
lancement, ou un ajout au lancement :

| Mot-clé | Ce que le moteur en fait |
|---|---|
| Overload | Le sort est recompilé, ses cibles changées en désignations (`Defined$ Valid …`) : « target » devient « each ». |
| Awaken | La chaîne du sort finit par des marqueurs sur un terrain qu'on contrôle, qui s'anime. |
| Sneak | Lancé à l'étape des bloqueurs, quelle que soit sa vitesse, en renvoyant un attaquant non bloqué ; une créature entre engagée et attaquante. |
| Mayhem | Lancé depuis le cimetière le tour où la carte a été défaussée (`o.defausseTour`). |
| Gift | L'adversaire choisi (`Promised`) reçoit le cadeau : avant le reste d'un sort, en entrant pour un permanent. |
| Bargain | Un sacrifice en plus. La variante se lit dès le choix des cibles (`s.varianteLance`). |
| Conspire | Deux créatures qui partagent une couleur avec le sort, engagées, puis une copie. |
| Emerge | Une variante par créature à sacrifier, le coût réduit de sa valeur de mana. |
| Splice | Au lancement d'un sort Arcane, les cartes de la main y greffent leurs effets et leur coût. |
| Firebending | Du mana rouge que la réserve garde jusqu'à la fin du combat. |
| Cipher | La carte s'encode sur une créature ; ses blessures à un joueur relancent une copie. |

*Deux défauts trouvés en chemin* :
- les coûts hybrides de Forge (`GW`, `2W`) se lisaient vides : ces cartes ne coûtaient rien et
  n'avaient pas de couleur (`forgeCoutMana()`) ;
- « When you cast this spell » (`SpellCast` sur `Card.Self`) ne se déclenchait pas, la carte étant sur
  la pile et non sur le champ (`declencheursDeLancement()`).

**Les effets nouveaux, II** (lot F38, `js/forge/regles/forgeEffetsI.js`).

- *Deux piles* (Fact or Fiction) : un joueur sépare, un autre choisit, la chaîne de chaque pile se joue
  avec elle pour mémoire. L'IA met la meilleure carte seule.
- *Le clash* : la plus grande valeur de mana gagne, chacun peut mettre sa carte dessous.
- *Le vote* : le plus voté se joue (Will of the council). Avec Council's dilemma, chaque choix se joue
  avec son nombre de voix (`VoteNum`).
- *Sauter une étape* : le saut est retenu pour le joueur et levé à la première étape sautée ; sauter
  le combat saute toutes ses étapes.
- *L'initiative* : on s'aventure dans le donjon simplifié de `Venture`, à la prise et à son entretien.
  Qui blesse au combat le joueur qui l'a la lui prend.
- *Earthbend* : un terrain devient une créature 0/0 avec des marqueurs ; mort ou exilé, il revient
  engagé. Forge le fait cibler ; il est choisi ici à la résolution.
- *Airbend* : exilé, il se relance pour {2}.

*Les paramètres de plus* :
- un sort de permanent qui porte un coût additionnel (`PermanentCreature`) ;
- viser un sort qui cible une créature (`TargetValidTargeting`) ;
- choisir au hasard, lancer la copie d'une carte ;
- chaque marqueur d'une source, défausser autant qu'on veut ;
- Exhaust : une capacité qu'un objet n'active qu'une fois.

`;` sépare les choix d'un coût Forge (`tapXType<2/Artifact;Creature;Land>`) : il se lit désormais comme `,`.

**Les auras de joueur, Bestow, Reconfigure** (lot F35, `js/forge/regles/forgeAuras.js`).

- *Les Curses.* Une aura qui enchante un joueur (`K:Enchant:Player`) porte `o.attJoueur` au lieu de
  `o.att`. `Player.EnchantedBy`, `EnchantedPlayer` et `EnchantedPlayerCtrl` le lisent ; elle tient tant
  que le joueur joue.
- *Bestow.* La créature se lance comme une aura pour son coût de bestow : un enchantement Aura sans
  types de créature (`defBestow()`). Quand son hôte part, elle redevient une créature au lieu d'aller
  au cimetière (`auraOrpheline()`, appelée par les actions d'état).
- *Reconfigure.* Deux capacités de rituel, attacher et détacher. Attaché, l'équipement n'est plus une
  créature : une animation qui ôte le type tant que `o.att` tient.

*Aussi dans ce lot* :
- attacher ce qu'on choisit (`Attach.Choices`) ;
- les filtres `AttachedTo …` et `Attached`.

*Défaut trouvé en chemin* : `TriggeredPlayer` ne désignait personne pour un déclencheur d'étape
(« at the beginning of each player's upkeep, … that player ») ; c'est le joueur actif.

**Les déclencheurs qui butaient, et un bilan** (lot F40, `js/forge/regles/forgeDeclencheursC.js`).

Les paramètres de déclencheurs que le moteur refusait encore :
- les conditions Revolt, Delirium et « if you're the monarch » ou « if you have the initiative »
  (`CheckDefinedPlayer`), jugées par `conditionForge()` ;
- une présence comptée sur des objets désignés (`PresentDefined`) ou chez un joueur (`PresentPlayer`) ;
- le joueur qui contrôle le déclencheur (`TriggerController`) ;
- un déclencheur d'effet qui ne sert qu'une fois (`OneOff`) : l'effet finit quand il se déclenche ;
- « your second main phase » (`PhaseCount$ 2`) ;
- le sort lancé grâce à cette source, ou avec tant de mana dépensé (`ValidSA`).

Une valeur qu'on ne sait pas lire fait refuser le déclencheur à la construction (`declencheurForge()`
enveloppé). `ResolvedLimit` (« only once each turn », compté à la résolution) est compté au
déclenchement — simplification annoncée.

*Le bilan des lots F31 à F40.* La part des 34 234 cartes de Forge entièrement comprises passe de
73,4 % à 79,2 %. Hors des formats à part, elle est de 81,7 %. Sont exclus de ce second chiffre :
- les types Plane, Phenomenon, Scheme, Vanguard, Conspiracy et Dungeon ;
- les cartes `A-` d'Alchemy ;
- les mécaniques d'Alchemy et des Un- (perpetual, seek, spellbook, empower, conjure, stickers,
  attractions, contraptions).

Des 7 115 cartes restantes, 3 992 ne manquent que d'un élément. Les plus gros manques qui restent :
- des statiques continues, des déclencheurs de zone, des capacités de mana et des cartes à deux faces
  que Forge écrit d'une forme encore inconnue ;
- les stickers et le chaos de Planechase (formats à part) ;
- power-up ;
- bloquer plusieurs créatures (`CanBlockAmount`).

Une partie entre deux decks ordinaires prend 23,5 ms, et le match de référence reste à 106–94. Le banc
aléatoire joue 1 200 parties, à deux et à quatre joueurs, sur des cartes de Forge tirées au hasard,
sans erreur ni invariant rompu.

*Les défauts anciens trouvés en chemin* :
- les coûts hybrides (`GW`, `2W`) se lisaient vides (F39) ;
- « When you cast this spell » ne se déclenchait jamais (F39) ;
- `TriggeredPlayer` ne désignait personne pour un déclencheur d'étape (F35) ;
- un permanent hors phase déplacé restait dans la liste du phasing (F37) ;
- le `;` des coûts de Forge n'était pas lu comme une alternative (F38).

**Dégager et piocher « jusqu'à »** (lot F41, `js/forge/regles/forgeDegagements.js`). Le premier lot choisi sur la
mesure des cartes les plus jouées en Commander (EDHREC) :
- « untap up to N lands » (Frantic Search, Snap, Peregrine Drake) : N permanents engagés du type dit,
  choisis ; l'IA dégage d'abord les siens ;
- « may draw up to two cards » (Arcane Denial) : chacun choisit combien ;
- « lands you control enter untapped » (Spelunking) : le pendant de « enter tapped », qui l'emporte
  sur lui — le contrôleur choisit l'ordre des remplacements, simplification annoncée ;
- « spend only mana of the chosen color to activate this ability » (Throne of Eldraine) : le
  générique de la capacité se paie dans la couleur choisie (`planPaiement()` enveloppé).

*Défaut trouvé en chemin* : un effet (la zone de commandement) n'a pas de propriétaire, et un filtre
`YouDontCtrl` le croyait adverse. Channel Harm se renvoyait alors ses propres dégâts sans fin. Les
chaînes de remplacement s'arrêtent désormais à dix niveaux, par garde-fou.

**Les remplacements, IV** (lot F46, `js/forge/regles/forgeRemplacementsD.js`). Le second lot tiré de la mesure
EDHREC :

| Remplacement | Ce que le moteur en fait | Cartes |
|---|---|---|
| Jetons en plus | Les jetons s'ajoutent à ceux de l'évènement, sans repasser par la quantité (Doubling Season ne double pas deux fois). | Chatterfang, Xorn, Peregrin Took |
| Jetons à la place | D'autres sortes remplacent celles de l'évènement. Deux Academy Manufactor ne se composent pas — simplification annoncée. | Divine Visitation, Academy Manufactor |
| Marqueurs selon qui les pose | `ValidSource$ You` juge le contrôleur de la source. | Vorinclex |
| Vie perdue | Doublée pendant le tour de son contrôleur, ou arrêtée à 1. Payer de la vie n'est pas une perte qu'on remplace. | Bloodletter of Aclazotz, Angel's Grace |
| Tour en plus sauté | Le tour en plus d'un adversaire n'a pas lieu. | Trouble in Pairs |
| Meuler et proliférer | Meuler quatre de plus, proliférer deux fois. | The Water Crystal, Tekuthal |
| Exil au lieu du cimetière | La chaîne qui suit (gagner 2 points de vie, créer un jeton) attend son tour dans `P.suitesRemp`. | The Darkness Crystal, Nemata |

Les définitions des jetons qu'une forme crée viennent de la compilation en cours (`JETONS_COURANTS`,
`definitionDepuisScript()` enveloppé).

**Le mana, II** (lot F42, `js/forge/regles/forgeManaB.js`) :
- *Une capacité de mana sous condition* (Mox Opal) : metalcraft, threshold, hellbent, jugés par `FORGE_CONDITIONS`.
- *Depuis la main* (Simian et Elvish Spirit Guide) : la source la plus chère, prise en dernier par le
  planificateur. Payer l'exile.
- *Le mana qui rend un sort incontrecarrable* (Delighted Halfling) : `paieMana()` marque le sort payé
  avec lui.
- *Le mana reflété* d'un montant calculé (Incubation Druid).
- *Multikicker* (Everflowing Chalice, Comet Storm) : une variante par nombre de kicks. La variante
  suit le permanent dès son entrée, pour « for each time it was kicked » (`Count$TimesKicked`).
- *Le mana qu'on ne perd pas* : le rouge reste avec Electro, tout devient rouge avec Ozai.
- *Le mana multiplié* (Nyxbloom Ancient, Mana Reflection) : il s'ajoute à l'engagement.
- *Le mana en plus selon la couleur produite* (Forsaken Monument, Caged Sun).

Ces règles touchent des gestes très fréquents (planifier un paiement, engager, vider les réserves).
On ne les cherche que si une carte qui les porte a été compilée (`MANA_B`) : sans ce garde, une
partie ordinaire coûtait 10 % de plus.

**L'empreinte et la mémoire** (lot F43, `js/forge/regles/forgeEmpreinte.js`, `js/forge/forgeMemoire.js`). Trois
décisions :
- *L'empreinte est à part de la mémoire*, comme dans Forge (`P.cartes[cid].empreinte`, ou sur
  l'effet). Elle survit aux déplacements de la carte : c'est le script qui la vide, par un
  `Cleanup` à la sortie du champ. Chrome Mox paie dans les couleurs de la carte exilée, Isochron
  Scepter copie l'éphémère imprimé, Breach the Multiverse garde ses choix d'un joueur à l'autre.
- *`RepeatEach` ajoute à la mémoire, il ne la remplace plus* : le joueur ou la carte du tour de
  boucle s'ajoute puis s'en va, ce qu'on retenait avant reste lisible dedans (Braids, Arisen
  Nightmare), ce que la boucle retient reste après elle (Patriarch's Bidding).
- *Un déclencheur `Static$ True` ne monte pas sur la pile* : sans cible, sans mode ni « you may », sa
  chaîne se joue dès que l'évènement est relevé (`P.suitesRemp`). C'est le plus souvent le ménage
  d'une mémoire. Les déclencheurs de mana gardent leur forme.

Avec eux : un nombre retenu (Mana Drain, la valeur du sort contrecarré, emportée par le déclencheur
retardé ; Creeping Bloodsucker, les blessures infligées) ; l'instantané d'une créature détruite (Saw in
Half, Noxious Gearhulk) ; les joueurs sans rien de retenu (Plaguecrafter) ; « partage un type, un
nom avec » ; l'aura qui enchante une carte de cimetière puis la créature qu'elle a rendue (Animate
Dead, Dance of the Dead). Le lot a corrigé quatre défauts plus anciens : une force de copie écrite en
SVar (Saw in Half), `Attach | Defined$` sans `Object$`, `SacrificeAll | Defined$` qui aurait tout
sacrifié, la copie à lancer qui ignorait `Valid$` (Isochron Scepter).

**Les modes et les mots-clés, III** (lot F48, `js/forge/regles/forgeModes.js`, `js/forge/motsCles/forgeMotsClesF.js`) :

| Mécanique | Ce que le moteur en fait | Cartes |
|---|---|---|
| Spree, Tiered, Escalate | Le coût des modes choisis s'ajoute après les cibles, comme Strive. Trop cher, les derniers modes sont lâchés tant qu'il en reste assez. L'IA ne prend que les modes qu'elle peut payer. | Return the Favor, Restoration Magic, Collective Resistance |
| Les Sièges | Le mode choisi en entrant reste sur la carte (`choixDe(P, o).mode`), et `ChosenModeJeskai` le lit. | Windcrag Siege, Frostcliff Siege |
| Flashback, Evoke autrement qu'en mana | Sacrifier trois créatures, payer 3 points de vie, exiler une carte verte de sa main. | Dread Return, Deep Analysis, Endurance, Solitude |
| Classes | Un niveau peut accorder un remplacement, qui ne vaut qu'à ce niveau (`remplacementsEnJeu()`). | Innkeeper's Talent, Artist's Talent |
| Afflict, Dethrone, Ravenous | Des déclencheurs synthétiques. Ravenous lit le X payé pour le permanent. | Neheb, Treasonous Ogre, Jacked Rabbit |
| Web-slinging, Freerunning, Harmonize | Des façons de lancer. Harmonize sans la réduction par une créature engagée : une façon légale de payer, la plus chère. | Spider-Sense, Overpowering Attack, Nature's Rhythm |
| Impending | Des marqueurs temps, et pas une créature tant qu'il en reste (`animation()`). | Overlord of the Hauntwoods |
| Soulbond | La paire tient tant que les deux sont en jeu chez le même contrôleur ; rien à défaire quand l'un part. | Deadeye Navigator, Tandem Lookout |
| Harness | Un attribut que `harnessed` lit. | The Soul Stone |

Compleated ôte deux marqueurs par symbole phyrexian payé en vie (`forgeVieOuMana.js`). Restent refusés : Necromancy (`MayFlashSac`),
Paradigm, Alchemist's Talent (le mana d'un Trésor), Fighter Class (`MustBlock` d'un attaquant désigné),
Scourge of the Throne (« for the first time each turn »).

**Sept cartes demandées** (lot F49, `js/forge/lecture/forgeDesignes.js`).
- *Chandra's Ignition*, « each other creature » : `NotDefinedTargeted`, un filtre qui écarte ce qu'une
  désignation nomme.
- *Sanar, Innovative First-Year* : choisir parmi des objets désignés et filtrés
  (`ChooseFromDefined$ Remembered.White`).
- *Eshki, Temur's Roar* : la force du sort qui déclenche.
- *Chandra, Torch of Defiance* : `ShowCardToActivator$`, un simple affichage, accepté sans effet.
- *Smuggler's Surprise*, *Stump Stomp*, *Collective Resistance* étaient déjà comprises ; des tests en
  partie le confirment.

Deux défauts plus anciens corrigés :
- sans `FoundDestination$`, `DigUntil` envoyait en main la carte trouvée ; chez Forge, elle suit les
  cartes révélées (Balustrade Spy met tout au cimetière, terrain compris) ;
- « you may cast that card » (`Play | ValidSA$ Spell`) laissait jouer un terrain : Chandra jouait le
  terrain exilé au lieu d'infliger ses 2 blessures.

**Forge bouge** (lot F50, `js/forge/forgeAlias.js`). Le 15 novembre 2026 (commit `50b6a8f`), Forge a
renommé les `Pump` qui n'étaient pas des pompes en quatre effets : `TargetOnly` (choisir une cible que
la suite lit), `Bookkeeping` (retenir, oublier, imprimer), `EndOfTurn` (sacrifier ou exiler à
l'étape de fin), `Nothing` (un nom de mode, un `UnlessCost$`). Sur un appareil à jour, quatre cents
cartes, Stump Stomp en tête, devenaient partielles ou injouables. Ces effets sont des alias de Pump,
recopiés avec ses enveloppes et ses paramètres connus, la pompe en moins : ces scripts se jouaient
hier sous ce nom, ils se jouent de la même façon. Seul ajout : `RememberAll$` / `RememberZone$`
(Patriarch's Bidding, écrit auparavant `PumpAll | RememberPumped$`). La leçon : l'appareil de
l'utilisateur lit le Forge du jour, le banc doit mesurer la même copie — un renommage chez Forge se
voit d'abord comme une chute de la mesure (ici 80,6 → 79,8 % des cartes complètes).

**Onze cartes demandées** (lot F51, `js/forge/regles/forgeActivations.js`, `js/forge/lecture/forgeChoixMultiples.js`). Chaque
carte manquait d'un élément :
- *Human Torch*, la mise sous tension (`PowerUp$`) : une fois par objet, comme Exhaust, et moins chère
  de son coût de mana le tour où il entre — `capacitesDe()` rend ce tour-là une copie au coût réduit ;
- *Blue Mage's Cane*, lancer la copie pour {3} (`PlayCost$`) ;
- *Inga and Esika*, le mana venu de créatures : `paieMana()` retient sur le sort ce que chaque genre de
  source a donné ;
- *Spider-Man 2099*, `Count$YourTurns` ;
- *Consuming Tide*, chacun choisit l'un de ses permanents (`ControlledByPlayer$ Chooser`), et le compte
  des adversaires mieux pourvus en main ;
- *Cultivator Colossus*, `Repeat | RepeatDefined$` ;
- *Explore the Vastlands*, `DigMultiple` ; chez Forge, `Spell` hors de la pile veut dire éphémère ou
  rituel ;
- *Sensational Spider-Man*, des marqueurs retirés un à un parmi plusieurs permanents ;
- *Shuri*, une copie non légendaire d'un modèle ciblé ;
- *The Wondrous Wasp*, `Duration$ AsLongAsInPlay` ; *Conjurer's Mantle*, `sharesCreatureTypeWith
  TriggeredAttacker`.

Deux défauts plus anciens corrigés en chemin :
- **une cible « que contrôle le joueur défenseur »** (`ValidTgts$ Creature.ControlledBy
  TriggeredDefendingPlayer`) n'était jamais trouvée : le filtre se jugeait sans l'évènement. Elle est
  réécrite en `TargetsWithDefinedController$`, que le choix des cibles juge avec lui. Trente-quatre
  scripts l'écrivent ainsi ;
- **l'IA jugeait amical « exiler une carte ciblée d'un cimetière »**, et ne visait donc jamais le
  cimetière adverse.

**Cinq cartes demandées, et une couverture plus honnête** (lot F52). Chacune manquait d'un élément :
- *Raise the Palisade*, le filtre `IsNotChosenType` ;
- *Run Away Together*, `TargetsWithDifferentControllers$` : une cible par joueur. Le choix des cibles
  range les candidats en tournante d'un joueur à l'autre — la réponse par défaut respecte donc la
  restriction —, refuse un choix que la restriction a réduit sous le minimum, et `effetCiblable()` compte
  les joueurs, non les créatures : sans créature adverse, le sort n'est pas proposé ;
- *Master of Barbs*, le mode `DamageAll`, jugé comme `DamageDone` et joué une fois par lot
  (`MODES_PAR_LOT`) ;
- *Ashcloud Phoenix*, `ChangeZone | FaceDown$` : l'objet entre par `metEnJeu()` face cachée, comme un
  manifesté, et se retourne pour son coût de Morph ;
- *Hands of Binding*, `KW$ HIDDEN This card doesn't untap during your next untap step.` : le drapeau
  `o.exerce` que consomme `degagement()`, sans bonus posé.

**`KW$` ne se perd plus en silence.** `motsForge()` ne connaît que dix-sept mots simples ; tout autre
`KW$` d'une pompe était jeté, et la carte passait pour complète en perdant un morceau de son texte
(Hands of Binding, mais aussi « can't block »). La couverture compte désormais chaque valeur
(`kwval:…`) ; `forgeSait('kwval', …)` inscrit ce que le moteur lit. Sur un échantillon de huit cent
soixante cartes tirées des éditions récentes, huit cartes sont repassées de complète à partielle ou
injouable, toutes à raison.

**Les suites qui dépendent de ce qui vient de se passer** (lot F53). Trois cartes, trois façons de lire
le résultat de l'effet précédent :
- *Divert Disaster*, `UnlessResolveSubs$ WhenPaid` : la suite d'un « unless pays » ne se joue que si le
  coût a été payé (`WhenNotPaid` pour l'inverse). `executeForge()` coupe la chaîne par `ctx.coupe`, comme
  pour un coût refusé ;
- *Unravel*, `Targeted$CastTotalManaSpent` : le sort contrecarré change d'objet en quittant la pile, et son
  mana dépensé ne le suit pas. `Counter` en garde donc un instantané dans `P.lkis`, que `caracForge()`
  lit ; sur la pile, la valeur de mana compte X pour ce qu'on a payé. Un sort lancé sans payer a dépensé
  zéro ;
- *Orbital Plunge*, `DealDamage | ExcessSVar$` : l'excès — les dégâts réellement infligés moins ce qu'il
  fallait pour tuer, endurance moins blessures marquées, ou loyauté — se range dans `ctx.vars`, que lit
  `ConditionCheckSVar$`. Un joueur n'a pas de seuil. Le Lander est un jeton comme les autres.

**Les copies qui attaquent, et le départ conditionnel** (lot F54). Trois cartes autour du jeton qui entre
engagé et attaquant, puis part à l'étape de fin :
- *Redoubled Stormsinger*, `CopyPermanent | TokenTapped$ | TokenAttacking$` : la copie réutilise
  `entreAttaquant()`, celle de `Token | TokenAttacking$` — dans le combat en cours, contre le défenseur de la
  source, sans être déclarée, donc sans déclencheur d'attaque ;
- *Electroduplicate*, `AtEOTTrig$ Sacrifice` : le même départ que `AtEOT$`, que le jeton porte comme
  capacité chez Forge ;
- *Tilonalli's Summoner*, `Token | AtEOTCondition$ Y` : le départ garde la face, le contrôleur et la
  source (`o.finEtapeSi`), et `copiesFin()` juge la SVar à l'étape de fin ; fausse, le jeton reste et le
  départ est oublié. `Count$Blessing.0.1` se lit comme les autres formes `a.b`.

Un coût payé au milieu d'une chaîne (`AB$ Token | Cost$ X R` dans un déclencheur, `coutInterne`) payait
X à zéro : X se choisit désormais au moment de payer (question `x`, par défaut le maximum), alimente
`Count$xPaid` et se paie par `paieMana()`.

**Exiler le dessus, lancer gratuitement, et Paradigm** (lot F55, `js/forge/motsCles/forgeParadigme.js`) :
- *Muse Vortex*, `ChangeZoneAll | ForgetChanged$` : ce qui vient de bouger n'est plus retenu, si bien que
  la table suivante ne vise que le reste ; `RandomOrder$` tire l'ordre du dessous de la bibliothèque ;
- *Improvisation Capstone*, `DigUntil | MinTotalCMC$` : on s'arrête quand la valeur de mana de ce
  qu'on a trouvé atteint le seuil, non quand on en a trouvé un nombre ; avec ce seuil,
  `RememberRevealed$` retient aussi les cartes trouvées. Les artefacts et les créatures exilés sont des
  sorts : `Play` les lance gratuitement comme les autres ;
- **Paradigm**, un rebound qui ne s'épuise pas : la première résolution exile la carte et la marque
  (`o.paradigme`, posé par `resoudre()`, voulu par `exileApresResolution()`), et le début de la première
  principale de son propriétaire propose une copie gratuite (`paradigmesDebutPrincipale()`, appelée par
  `etape()`). La copie est un jeton de sort, comme celle de Cipher : elle disparaît, la carte reste.

`js/forge/regles/forgeEffetsA.js` dépassait trois cents lignes : la porte `executeForge()` et ce qui la sert
(`paieUnlessForge()`, la mémoire de la carte, les paramètres qui retiennent) sont passés dans
`js/forge/forgeExecute.js`.

**Une offre tentante** (lot F56). *Tempt with Vengeance* — et toute la famille « Tempt with… » — tient
dans `RepeatEach | RepeatOptionalForEachPlayer$` : chaque joueur de la boucle répond pour lui seul
(question `oui`, posée à l'adversaire, pas au lanceur ; l'IA accepte), et celui qui refuse ne passe pas
par la sous-capacité. Le compte des accepteurs se fait par `StoreSVar`, dont la valeur doit passer
**avant** la SVar écrite (`Y: Number$0`) : `forgeNombre()` lisait l'écrite d'abord, si bien que le
compte restait à zéro ; il suit désormais l'ordre de `forgeExpression()`. Autre manque : l'opérande
d'une opération (`/Times.Y`) peut être le nom d'une SVar, non seulement un nombre.

**Le mana qui porte quelque chose** (lot F57, `js/forge/regles/forgeManaC.js`). Un mana peut donner au sort qu'il
paie. Comme `AddsNoCounter$` (le mana de Cavern of Souls), la source le sait à la construction de sa
capacité, et `paieMana()` le transmet au sort (`manaPorte()`) : le sort retient les sources qui l'ont
payé (`manaDeSources`) et le mot-clé reçu (`motsPortes`). Le mana flottant déjà en réserve ne porte rien.
- *Carnelian Orb of Dragonkind*, `AddsKeywords$` + `AddsKeywordsValid$` : si le sort répond au filtre
  (jugé comme une restriction de mana, `manaPermis()`), le permanent entre avec le mot-clé jusqu'à la
  fin du tour (`resoudre()`). Un mot-clé hors de `MOTS_ANGLAIS` ou une durée autre que `UntilEOT`
  laisse la capacité non construite ;
- *Forger's Foundry*, `TriggersWhenSpent$` : un déclencheur ordinaire de la source (`ec.viaMana`) que seul
  un sort payé de son mana déclenche. Son effet pose un remplacement optionnel, « exile le sort au lieu
  du cimetière » : les remplacements « exil » sont désormais regroupés (`exilsApplicables()`), un
  `Fizzle$ False` ne vaut qu'à la résolution (`o.resolu`, un sort contrecarré va au cimetière), un
  `Optional$ True` se demande à la résolution (`remplacementsOptionnels()`), et `ExiledWithEffectSource$`
  range la carte exilée parmi celles de la source (`o.exileAvec`, lu par `deplace()`), que le second
  pouvoir retrouve par `ExiledWith`.

**Le mana qui coûte du mana** (lot F58, `js/jeu/jeuManaFiltres.js`). *Grinning Ignus* (« {R}, renvoyez-le en
main : ajoutez {C}{C}{R}, comme un rituel »), les terrains-filtres (Mystic Gate, Twilight Mire…),
Cabal Coffers, Pili-Pala : une capacité de mana dont le coût demande du mana. Le solveur de
`js/jeu/jeuMana.js` n'apparie que des sources sans coût de mana, et il est resté tel quel — c'est ce qui
garantit qu'un paiement qui réussissait réussit à l'identique : un test différentiel, quatre cents
plateaux et coûts tirés au hasard contre le moteur d'avant, rend les mêmes plans, les mêmes réserves
et les mêmes terrains engagés. Le filtre n'entre en jeu que si le solveur échoue :
- **le plan** : on essaie un filtre, puis deux, avec chacune de leurs options. Ce que le filtre produit
  réduit le besoin (`coutMoins()`), ce qu'il coûte s'y ajoute, et le solveur paie le tout avec les
  sources simples, hors le permanent du filtre (`EXCLUS_MANA`). Le coût du filtre n'est donc jamais payé
  avant l'assurance du paiement ;
- **l'exécution** (`paieMana()`) : les sources simples versent leur mana, puis chaque filtre s'active —
  engagé, renvoyé en main (`Return<1/CARDNAME>`) — et verse le sien ; le coût des filtres est retiré avec
  celui du sort d'un seul tenant, pour que le générique d'un filtre ne mange pas une couleur dont le sort
  a besoin. Le mana dépensé pour un sort (`manaSort`, Unravel, la convergence) ne compte pas ce que les
  filtres ont dépensé pour s'activer ;
- **le rythme d'un rituel** (`SorcerySpeed$` d'une capacité de mana) : le filtre ne sert qu'en phase
  principale, pile vide.
Profondeur bornée à deux : un filtre qui en nourrit un autre au-delà n'est pas cherché. Deux défauts
plus anciens, vus en chemin : `Combo B G | Amount$ 2` ne donnait que `BB` ou `GG`, jamais `BG`
(`multiensembles()`), et un `Return<1/CARDNAME>` dans un coût de mana faisait refuser la capacité.

**Deux cartes demandées** (lot F59). *Reinforced Ronin* — Haste, retour en main à l'étape de fin,
Channel depuis la main — était déjà jouée de bout en bout ; des parties scriptées le confirment (la
capacité de la main est proposée, défausse la carte et pioche ; lancée, elle attaque puis revient). Seule
*Anzrag, the Quake-Mole* manquait d'un élément : son activation, `Pump | KW$ HIDDEN CARDNAME must be
blocked if able.`, était jetée sans bruit et la carte restait partielle.
- **« Doit être bloqué » pour le tour** : le bonus posé par la pompe porte `doitEtreBloque`
  (`pompeForge()`), et `doitEtreBloque()` (`js/forge/motsCles/forgeMotsClesD.js`) le lit avec les deux autres sources de
  l'obligation — la carte et une statique. Le bonus tombe au nettoyage comme tout `fin: 'tour'`, et
  l'obligation vaut pour chaque combat du tour, la phase de combat de plus que donne Anzrag comprise ;
- **l'IA** n'activait jamais une pompe hors combat. Une pompe qui impose le blocage vaut maintenant 3 en
  première principale ou au début du combat, pour une créature dégagée qui peut attaquer.

**Les mêmes deux cartes, lues dans l'oracle** (suite du lot F59). Une fiche sans script Forge — l'archive
n'est pas téléchargée, ou la carte n'y est pas — passe par le compilateur d'oracle, et *Reinforced Ronin* y
était **injouable** : la ligne « Channel — {1}{R}, Discard ~ : Draw a card » n'était pas lue, et le mot
« discard » la faisait classer comme contrepartie. Le script Forge ne suffit donc pas à juger une carte :
le banc doit essayer les deux lectures (`definitionDe()` garde la mieux comprise).
- **Channel** : `compileActivee()` ôte l'étiquette et lit le reste comme un coût d'activation ; `discard ~`
  (`defausseSoi`) est un morceau de coût, et la capacité s'active depuis la main (`zone: 'main'`), comme un
  cycle. Un `discard ~` sans « Channel » reste une capacité du champ, que `coutAutrePossible()` ne laisse jamais
  payer ;
- **Anzrag** : « must be blocked this turn if able » est une pompe sans bonus qui pose `doitEtreBloque`
  (`op.impose`, lu par `OPS.pompe`), et « after this combat phase, there is an additional combat phase » une
  opération `phaseSupp` qui partage `ajoutePhase()` avec le `AddPhase` de Forge. Les deux lectures — Forge et
  oracle — jouent la carte à l'identique ; les 127 cartes de la base livrée gardent la même couverture.

**Mesurer sur ce que les joueurs jouent** (lots F60 et suivants). Jusqu'ici on partait des cartes qu'on nous
citait. Le banc part maintenant d'EDHREC : les cent premiers commandants de l'année, leurs pages, soit 7 379 cartes
distinctes, chacune lue avec son script Forge (le dépôt cloné en partie, `forge-gui/res/cardsfolder` et
`tokenscripts`) et sa couverture comptée, pondérée par le nombre de decks. Au départ, 6 063 cartes complètes, 830
partielles, 484 injouables, et une longue traîne : 1 194 éléments manquants différents, dont 853 cartes qui n'en
manquent qu'un. D'où des lots par famille d'éléments, les plus joués d'abord. Le banc rejoue aussi des parties : 500
parties de decks tirés au hasard parmi les cartes complètes, sans une seule erreur du moteur.

**Lot F60 : Channel, protections, filtres** (`js/forge/motsCles/forgeProtections.js`, `js/forge/lecture/forgeFiltresC.js`).
- **`ReduceCost$` d'une capacité** (cinquante cartes) : Boseiju, Otawara, Takenuma, Eiganjo, Sokenzan… coûtent
  {1} de moins par légendaire qu'on contrôle. La capacité garde `reduit` ; `capaciteReduite()`
  (`js/forge/regles/forgeActivations.js`) la rend avec son coût de mana diminué du générique, et trois sites la lisent — les
  actions légales depuis la main et depuis le champ, et `activeCapacite()`. Jamais en dessous de zéro, jamais une
  couleur ; une quantité illisible ne réduit rien ;
- **protection from everything sur un joueur** (Teferi's Protection, The One Ring, The Stasis Coffin) : un
  drapeau de joueur, `J.protTout`, qui tient jusqu'au début du prochain tour de celui qui l'a posé. On ne peut
  plus le cibler (`ciblesLegales()` et `cibleEncoreLegale()` l'écartent), et les dégâts sont prévenus
  (`degatsApresPrevention()`) ; ce qui ne cible pas l'atteint toujours. Teferi's Reproach la donne à l'adversaire
  par une statique d'effet ;
- **`Protection from each color`** : les cinq couleurs de `o.protTemp`, que `ciblable()` lisait déjà (Akroma's
  Will, Eldritch Immunity) ; **`Hexproof:Black`** : `o.hexTemp`, qui n'arrête que les sources adverses de cette
  couleur (Veil of Summer, permanents et joueur) ; le nettoyage les défait ;
- **`CantChangeLife`** : `vieBloquee()` et `vieReduite()` rendent zéro tant qu'une statique la fige (Teferi's
  Protection, Perch Protection, Flare of Fortitude) ;
- **filtres** : `hasABasicLandType`, `ManaCost0` / `ManaCost1`, `doesNotShareNameWith …` et `sharesCreatureTypeWith
  Commander`. Ce dernier se juge sur la partie : `forgeValideDef()` prend `P` en paramètre, que seul le
  déclencheur « sort lancé » lui donne — Path of Ancestry n'a de scry que si la créature partage un type avec le
  commandant.

**Lot F61 : Hideaway, les trois terrains d'Urza, Windfall, Myriad Landscape** (`js/forge/motsCles/forgeHideaway.js`).
- **Hideaway N** (quinze cartes : Windbrisk Heights, Mosswort Bridge, Spinerock Knoll, Clive's Hideaway…) : un
  déclencheur d'entrée synthétique dont l'effet, `Hideaway`, regarde le dessus, exile une carte (celle de la
  source, `ExiledWith`) et met le reste dessous dans un ordre tiré. L'activation du terrain est un script ordinaire :
  `Play | Defined$ ExiledWith`, sa condition jugée à la résolution (puissance totale, légendaires, attaquants) ;
- **`Count$UrzaLands.3.1`** : trois si l'on contrôle la Mine, la Centrale et la Tour, un sinon ;
- **`HighestValidGraveyard,Library,Exile`** (Windfall, Jace's Archivist, Whispering Madness) : les zones se
  comptent ensemble, joueur par joueur — chacun pioche autant que la plus grosse main défaussée ;
- **`ShareLandType$`** (Myriad Landscape) : la première terre se choisit librement, la seconde parmi celles du même
  type de base.

**Lot F62 : des déclencheurs, la radiation, l'Anneau** (`js/forge/regles/forgeDeclencheursD.js`, `js/forge/regles/forgeRadiation.js`,
`js/forge/motsCles/forgeAnneau.js`).
- **`TokenCreated`** (Mirkwood Bats, Rosie Cotton) : l'évènement d'entrée d'un jeton, jugé sur son joueur et son
  filtre ;
- **`Drawn | FirstCardInDrawStep$`** (Orcish Bowmasters, Xyris, douze cartes) : `piocheN()` note le rang de la carte
  dans l'étape (`J.piocheEtape`) ; la première de l'étape de pioche ne déclenche pas, toute autre si. Une pioche du
  début de partie n'est pas une pioche d'étape ;
- **« one or more »** (`SacrificedOnce`, `LifeLostAll`, `MilledAll`) : un seul déclenchement par lot d'évènements,
  par `P._lot` ; `ResolvedLimit$` limite par tour (`P.limitesTour`) ;
- **meuler** : `deplace()` marque une carte meulée (`opts.meule`), que `Milled` et `MilledAll` reconnaissent ; une
  carte mise au cimetière d'une autre façon n'est pas « meulée » ;
- **la radiation** : `Radiation | Num$` donne des marqueurs ; au début de sa première principale, un joueur meule
  autant de cartes, perd 1 vie et retire un marqueur par carte qui n'est pas un terrain (règle 727). Dix-huit
  cartes (The Wise Mothman, Nuclear Fallout, Glowing One…) ;
- **l'Anneau, niveaux 2 à 4** : jusqu'ici seul le premier niveau était joué. Les trois autres sont écrits comme un
  script de Forge (`NIVEAUX_ANNEAU`), compilés une fois et posés, au passage du niveau, en effet permanent du joueur
  (piocher puis défausser en attaquant ; le bloqueur sacrifié à la fin du combat ; 3 vie perdus par chaque
  adversaire sur un dégât de combat). `IsRingBearer` désigne le porteur. `RingTemptsYou` est aussi un déclencheur
  (Call of the Ring).

**Lot F63 : copies, clones, « activate only if »** (`js/forge/regles/forgeCopies.js`, `js/forge/regles/forgeActivations.js`).
- **`Clone`** devient une capacité à cible : Thespian's Stage copie un terrain, Shifting Woodland une carte de son
  cimetière. `NewName$` (Sarkhan, Soul Aflame), `AddTypes$ Legendary` (un supertype, non un sous-type),
  `SetColor$`, `SetCreatureTypes$` (qui remplacent la couleur et les types de créature, et gardent les sous-types de
  terrain ou d'artefact) et `GainThisAbility$` (la copie garde la capacité qui vient de s'activer : retrouvée dans la
  définition par l'identité de son opération). `CopyPermanent` lit les mêmes `SetColor$` et `SetCreatureTypes$`,
  plus `AtEOTCondition$` (Sauron, the Necromancer : le jeton ne part pas si Sauron porte l'Anneau) ;
- **`Activation$`** (une quarantaine de cartes : Delirium, Threshold, Metalcraft, Hellbent, la bénédiction) : « activate only
  if… », jugé par la table de `Condition$`. Une condition qu'on ne connaît pas écarte la capacité, et une capacité de mana
  soumise à `Activation$` n'est pas jouée du tout — le planificateur de paiement ne sait pas la juger, et la jouer
  donnerait du mana qu'on n'a pas le droit de produire ;
- **`sharesCreatureTypeWith` seul** (Coat of Arms, Mana Echoes, Alpha Status, Locket of Yesterdays) : le type partagé
  avec la source du filtre, c'est-à-dire la créature à laquelle le bonus s'applique.

**La couverture lit désormais les filtres des comptes.** Un `SVar:X:Count$Valid Card.Self+IsRingbearer` n'était
pas examiné : Sauron, the Necromancer passait pour complet alors que la propriété (`IsRingbearer` — Forge l'écrit
ainsi) n'était pas jugée, et le jeton partait toujours. `expressionsDe()` relève les propriétés du filtre d'un
`Count$Valid` et suit `Count$Compare X …` jusqu'à la SVar `X`. Quatorze cartes sont repassées de complètes à
partielles ou injouables, toutes à raison ; Coat of Arms, Mana Echoes et Alpha Status l'ont aussitôt été de nouveau
en jouant.

**Lot F64 : les interdictions de combat du tour, l'eminence, Aurelia, Thriving** (`js/forge/regles/forgeEffetsC.js`,
`js/forge/regles/forgeDeclencheursD.js`). La liste qui reste est dans [doc/couverture-edhrec.md](doc/couverture-edhrec.md).
- **`KW$ HIDDEN CARDNAME can't block.`** (cent seize scripts) **, `can't attack`, `can't attack or block`, `All
  creatures able to block CARDNAME do so`** : la pompe pose le drapeau dans le bonus du tour (`CACHES_DU_TOUR`), que
  `car()` lit pour `nePeutAttaquer` et `nePeutBloquer`, et `bloqueursImposes()` pour l'attirance ;
- **`Activation$` sur une capacité de mana** (Mox Opal, Metalcraft) : `sourcesMana()` demandait déjà
  `activationInterdite()` à chaque capacité de mana, et le drapeau `activation` y répond maintenant ; seule la
  condition inconnue écarte la capacité ;
- **`Attacks | FirstAttack$`** : chaque attaque porte son rang pour le permanent, ce tour (`o.attaquesTour`) ;
  Aurelia déclenche une fois, la phase de combat de plus (F59) ne la déclenche pas deux fois.
  **`CheckDefinedPlayer$ TriggeredDefender.withMostLife`** (Scourge of the Throne) se juge sur le défenseur de l'attaque ;
- **`TriggerObjectsAttackers$Amount`** (The Ur-Dragon) : le nombre d'attaquants qui répondent au filtre du
  déclencheur, gardé sur l'évènement à la décision ;
- **l'eminence** : les statiques `EffectZone$ Battlefield,Command` d'un commandant agissent depuis sa zone
  (`statiquesEnJeu()`), pour les réductions et hausses de coût ;
- **`Exclude$`** de `ChooseColor` (les dix terrains Thriving) ; **`Proliferate | Amount$`** et le déclencheur
  `Proliferate` (Ezuri).

**Lot F65 : permissions de jeu et coûts alternatifs** (`js/forge/regles/forgeCoutsC.js`). Seize cartes de plus :
- **`MayPlayAltManaCost$ PayLife<ConvertedManaCost>`** (Bolas's Citadel, Valgavoth, Nashi, Gwenom, Inside Information) :
  `coutPermis()` rend un coût de mana vide et `autrePermis()` y ajoute la vie égale à la valeur de mana ; `$ 0`
  rend le sort gratuit. Les autres valeurs (`PayEnergy`, `Waterbend`, un mana précis) restent refusées ;
- **`OnlyFirstSpell$`** (Conduit of Ruin, Serah Farron) : la réduction ne vaut que si aucun sort de même genre n'a
  été lancé ce tour ;
- **`AlternativeCost` accordé par un permanent** (Fist of Suns, Rooftop Storm, Leyline of Mutation) : une variante
  `alt1xx` de plus par statique qui convient (`variantesEtendues()`), avec `CheckSecondSVar$` (Submerge, Mogg
  Salvage : deux conditions) ;
- **`ReduceCost` / `RaiseCost` des capacités** (Silver-Fur Master, Fluctuator, Blossoming Tortoise, Tithe Taker,
  Power Artifact) : `capaciteReduite()` ajoute ce que disent les statiques du coût de mana de l'activation, avec
  `MinMana$` ; le cycle et le ninjutsu se reconnaissent à leur capacité ;
- **flash** : les capacités de loyauté de Teferi, Master of Time et de The Wandering Emperor s'activent quand on
  pourrait lancer un éphémère (`loyauteEclair()`) ; `Spell.IsTargeting Valid …` (Timely Ward, Flash Photography)
  donne le flash dès qu'une cible de ce genre existe, **sans vérifier que la cible choisie en est une** —
  simplification annoncée. `flashAccorde()` ne prend plus une statique de loyauté pour un flash de sort.

**Lot F66 : des paramètres d'écoute** (`js/forge/regles/forgeDeclencheursE.js`). Vingt-cinq cartes de plus :
- **`ResolvedLimit$`** : déjà réécrit en limite d'activation pour tout déclencheur (F52) ; il ne restait qu'à le dire
  connu des modes « once » qui le portent ;
- **`FirstCombat$`** (Genji Glove, Hexplate Wallbreaker, Karlach) : la première phase de combat du tour ; la phase de
  plus que donnent ces cartes n'en redéclenche donc pas une troisième ;
- **`Threshold$`, `Metalcraft$`, `Blessing$`, `Hellbent$`** écrits comme paramètres du déclencheur (Kiora, Twilight
  Prophet, Inventors' Fair) : `conditionForge()` les juge comme la condition de même nom. **`FirstUpkeep$`** (Paradox
  Haze) : le rang de l'étape d'entretien dans le tour (`P.entretiensTour`), et l'étape qu'il sous-entend ;
- **`ValidSAonCard$`** d'un sort lancé : le sort lui-même répond à un filtre (« same name as a card in their
  graveyard », Dragonlord Kolaghan) ou a coûté moins de mana que sa valeur (`Spell.ManaSpent LTX`, Ancient
  Cellarspawn) ;
- **`ExcludedOrigins$`**, **`Phase$ BeginCombat->EndCombat`** d'un `ChangesZone` (The Lost and the Damned, The Blue
  Spirit) ; **`ValidPlayer$`** de `Discarded` et de `LandPlayed` (Sangromancer, Shanid) ;
- **Panharmonicon** : `ValidActivator$` et `ValidPlayer$` (Veyran, Dr. Beverly Crusher) ; **`ImmediateTrigger |
  RememberSVarAmount$`** (Ancient Brass Dragon : « roll a d20. When you do… X ») garde le résultat du dé pour le
  déclencheur réflexe. Restent : le doublement d'un déclencheur de sort sur la pile (`ValidZone$ Stack`).

**Lot F67 : choisir, défausser, répéter, sacrifier** (`js/forge/lecture/forgeChoixC.js`). Trente et une cartes de plus :
- **`ChooseType | ValidTypes$`** (Eclipsed Realms, Cloud Key, Gollum) : le type se choisit dans la liste. `ChosenType`
  juge aussi un type de carte (« spells of the chosen type »), et `forgeValideDef()` reçoit la source du filtre pour
  que la réduction de coût d'un Cloud Key lise son propre choix ;
- **`Discard | UnlessType$`** (Thirst for Knowledge, Bandit's Talent) : si la main a une carte de ce type, on demande
  si l'on défausse celle-là au lieu de N ; **`Optional$`** se pose à chaque joueur désigné (Snort : « each player may
  discard their hand »), et **`RememberDiscardingPlayers$`** retient ceux qui l'ont fait, pour que `Draw` et
  `DamageAll` ne visent qu'eux ;
- **`RepeatEach | DefinedCards$`** (Curse of the Swine, Terastodon, Rampage of the Clans) : la boucle porte sur les
  objets désignés ; **`ChooseOrder$`** : le joueur les range un à un, dans l'ordre qu'il veut (Sylvan Library,
  Aetherspouts) ; **`StartingWith$`** : on boucle sur les joueurs à partir de celui qu'on dit ;
- **`ChooseCard` à plusieurs joueurs** : chacun choisit à son tour, en commençant par `StartingWith$` (The Horus
  Heresy, Druid of Purification) ; **`WithTotalPower$`** (Slaughter the Strong) : autant de créatures qu'on veut, de
  force totale bornée — la réponse par défaut garde les plus fortes qui tiennent ;
- **`ChoosePlayer | Random$`**, **`GenericChoice | FallbackAbility$`** (Torment of Hailfire : si aucune offre ne se
  paie, on perd la vie), **`Sacrifice | StrictAmount$`** (tout ou rien : Scorched Ruins), `ChangeNum$` (Glacial
  Chasm) et `ConditionNotPresent$` (Uro, Kroxa : « sacrifice it unless it escaped »), `DestroyAll | Zone$`.
Restent : les modes qu'on annonce ou tire au hasard (`Charm | Announce$`, `Random$`), `SetState | Choices$`, le vote.

**Lot F68 : des quantités de plus** (`js/forge/lecture/forgeExprC.js`). Trente-cinq cartes de plus, toutes par `exprEtendue()`,
`caracForge()` et `agregeForge()` :
- **sur le sort lui-même**, en forme `a.b` (« `a` si c'est vrai, `b` sinon ») : `Count$wasCastFromExile` (la zone
  d'où il a été lancé), `Count$AltCost` (une variante `alt…`), `Count$IfCastInOwnMainPhase` (`jeuActions.js` garde
  quand : `lanceeEn`), `Count$Metalcraft` ;
- **le tour et les joueurs** : `Count$TotalOppPoisonCounters`, `Count$CreaturesAttackedThisTurn <filtre>` (le rang
  d'attaque posé par F64, `o.attaquesTour`), `Count$Landfall`, `Count$YourCountersRAD` ;
- **des ensembles** : `Count$MostCardName <filtre>` (le plus de cartes de même nom : Mechanized Production),
  `Count$Valid … $CardCounters.P1P1` (Toph : les marqueurs d'un genre sur des terres), et les agrégats
  `$CardNumColors`, `$CardSumPT`, `$CardTypesPermanent`, `$PlaneswalkerType` ;
- **des objets désignés** : `Sacrificed$Valid` (combien de ce qu'on vient de sacrifier répond au filtre),
  `ExiledWith$Amount` et `$CardManaCost`, `ChosenCard$CardManaCost`, `Equipped$CardPower`, `TriggeredSource$…`,
  `TriggeredAttacker$Valid`, `TriggeredActivator$SpellsCastThisTurn`, `TriggerCount$ScryNum`,
  `TriggerObjectsAttackers$CardPower` (la liste des attaquants qui répondent au filtre du déclencheur, gardée sur
  l'évènement à la décision).
Restent : les coûts optionnels payés (`OptionalGenericCostPaid`), le foretell, les activations du tour
(`ThisTurnActivated`), les listes de cartes d'un déplacement groupé (`TriggerObjectsCards`).

**Lot F69 : chercher, creuser, déplacer** (`js/forge/regles/forgeZonesC.js`). Vingt et une cartes de plus :
- **`DigUntil | Tapped$`** (The Ring Goes South, Clifftop Lookout) : la carte trouvée entre engagée ; **`GainControl$`**
  (Sméagol, Atla Palani) : sous le contrôle de celui qui creuse ; **`Dig | Attacking$`** (Owlbear Cub, Winota) :
  elle entre attaquante ; `SkipReorder$` est connu, le moteur ne demandant jamais l'ordre du reste ;
- **`ChangeZone | WithTotalCMC$`** (Protean Hulk, Lively Dirge) : autant de cartes qu'on veut, de valeur de mana
  totale bornée — la réponse par défaut prend les plus chères qui tiennent ; **`RememberSearcher$`** (Tempt with
  Discovery) retient celui qui cherche ;
- **`Manifest | DefinedPlayer$`** (Reality Shift) : le joueur désigné manifeste le dessus de sa bibliothèque ;
- **`ConditionNotPresent$`** passe dans les paramètres communs : tout effet peut le porter (`conditionForge()`, F67).
`ChangeZoneAll | AtEOT$` ne se lit que pour `Sacrifice` et `Exile` : « exile at your next upkeep » (Rally the
Ancestors) reste refusé, plutôt que lu comme un sacrifice.

**Un défaut ancien trouvé par le banc.** Le plafond d'un choix de cibles (`TargetMax$ OneEach`, The Horus Heresy) se
calculait sans la face du script : `Cannot read properties of undefined (reading 'svars')`, deux parties sur cinq
cents. Le descripteur de cible garde maintenant sa face (`maxFace`).

**Lot F70 : les autres filtres** (`js/forge/lecture/forgeFiltresD.js`). Quarante et une cartes de plus :
- **ce qu'un effet a choisi, retenu ou visé** : `nonChosenCard` (Mount Doom, Planetary Annihilation : « destroy the
  creatures not chosen »), `TargetedPlayerOwn` et `RememberedPlayerOwn` (Search Warrant, Singularity Rupture),
  `ExiledWithEffectSource`, et la **tête `TargetedCard`** (Maelstrom Pulse, Legions to Ashes : la carte visée
  elle-même — `Self` y désigne cette carte, non la source du sort) ;
- **la carte** : `withToxic`, `withFlashback`, `cmcEven`, `equalPT`, `hasManaAbility`, `hasAbility
  Activated.hasTapCost`, `basePowerEQ0` et `baseToughness…`, `totalPT_LE5` (Cut Down), `powerNOTbasePower`,
  `greatestCMC_Artifact`, `sharesPermanentTypeWith`, `TopGraveyardCreature` (Shallow Grave : la dernière créature du
  cimetière), `EnchantedBy Aura.YouCtrl`, `bargained`, et le sous-type `Urza's` (une apostrophe dans un sous-type) ;
- **le plateau** : `ControllerControlsMoreLand`, et `Player.withMoreLandsThanYou` par le crochet
  `proprieteJoueurEtendue()` que `forgeValideJoueur()` appelle pour ce qu'il ne connaît pas.
Restent : le décomposé (`withDecayed`), les enquêtes résolues (`IsSolved`), `EACH Forest & Plains`.

**Lot F71 : les filtres du tour** (`js/forge/lecture/forgeFiltresD.js`). Vingt-six cartes de plus, toutes sur ce que le moteur note
déjà ou note désormais :
- **d'où une carte est entrée** : `ThisTurnEnteredFrom_Graveyard`, `_Battlefield`, `_Library` (Celes, Samwise, Captain
  N'ghathrod), jugés sur `P.entresTour` ; **`milledThisTurn`** (The Master, Transcendent) : `deplace()` marque la carte
  meulée (`o.meuleTour`) ;
- **comment un sort a été lancé** : `wasCastFromTheirHand` (Ghostly Pilferer, Drannith Magistrate : le sort venait de la
  main de qui le lance). Un sort qu'on juge sur sa définition (`forgeValideDef()`) n'a pas encore d'objet ni de `lance` : l'appelant
  passe l'origine (`depuis`, celle de l'évènement `lance` ou de `sortInterdit()`), sans quoi `Card.!wasCastFromTheirHand` laisse tout passer, `CastSa Spell.MayPlaySource`, `Spell.ManaFromTreasure`, `Spell.ManaSpent EQ0` ;
- **le combat** : `attackingYou` (le défenseur est vous, ou un planeswalker qui vous appartient), `attackedThisCombat`,
  `dealtCombatDamageThisTurn You` (l'historique du tour garde qui a blessé quel joueur au combat) ;
- **le déclencheur** : `TriggeredAttacker`, `TriggeredNewCard`, et la tête de joueur `OppNonTriggeredTarget` (Parapet
  Thrasher : « each other opponent » — ni vous, ni le joueur que le déclencheur vise).
Restent : `TriggeredCards` (un lot de cartes), `hadToAttackThisCombat`, `blockedBySourceLKI`, les dégâts cumulés
d'une source (`wasDealtDamageThisTurnBySource GE10`).

**Lot F72 : des quantités sur les joueurs** (`js/forge/lecture/forgeExprD.js`). Cinquante-sept cartes de plus. `PlayerCount<qui>$<quoi>`
compte ou somme une propriété sur un groupe de joueurs :
- **le groupe** : tous, les adversaires, les joueurs retenus (`Remembered`), leurs propriétaires, ceux que désigne
  `Defined<…>` (`Registered` : tous), le contrôleur seul (`PropertyYou`) ;
- **la quantité** : `HighestLifeLostThisTurn` (Y'shtola, Bloodchief Ascension, Knight of the Ebon Legion),
  `LifeLostThisTurn`, `LifeTotal`, `CardsIn…`, `CardsDrawn`, `Counters.Poison`, `RingTemptedYou`, `LandsPlayed`,
  `SacrificedThisTurn` — lues chez un joueur par `quantiteJoueur()`, que ce fichier étend ;
- **`HasProperty<propriété> [GE1]`** : combien de joueurs l'ont (`LostLifeThisTurn`, `isMonarch`, `controlsCreature`,
  `withMoreCreaturesThanYou`, `wasDealtCombatDamageThisTurnBy Zombie GE1`…), et **`ConditionGE2 CardsDrawn`** :
  combien en ont au moins deux (Smuggler's Share) ;
- **un joueur désigné** : `TargetedController$…`, `TriggeredDefendingPlayer$…`, `TriggeredTarget$…` ;
- **le tour** : `Count$LifeYouLostThisTurn`, `Count$MaxOppDamageThisTurn` (Spinerock Knoll),
  `Count$NonCombatDamageThisTurn` — l'historique du tour garde les dégâts reçus par joueur et ceux qu'un
  contrôleur a infligés hors combat — `Count$YourStartingLife` (`J.vieDepart`), `DungeonsCompleted$Amount`.
Restent : la vie perdue au tour précédent (`LifeLostLastTurn`), `HighestValid` / `LowestValid` sur les joueurs, les
dégâts reçus « la dernière fois », `lifeGTX`.

**Lot F73 : les désignations** (`js/forge/lecture/forgeDefiniC.js`). Vingt-huit cartes de plus, par `definisEtendus()` :
- **le combat** : `TriggeredDefender.Opponent` et `TriggeredAttackedTarget` (Hellrider, Myr Battlesphere, Raid
  Bombardment : seul le défenseur qui est un adversaire compte) ;
- **ce qu'on vient de sacrifier** : `Sacrificed`, `SacrificedCards` (les instantanés de `ctx.sacrifies`) ;
- **`Spawner>TriggeredTarget`** (Dokuchi Silencer, Biting-Palm Ninja) : le déclencheur réflexe garde l'évènement de son
  parent, le préfixe ne change donc rien à ce qu'il désigne ;
- **des joueurs choisis par propriétés** : `Player.EnchantedBy` (Fraying Sanity), `Opponent.IsCorrupted` (au moins trois
  marqueurs de poison), `Player.lifeEQ13`, `Player.controlsCreature.powerGE4_GE1` (au moins une créature de cette
  force), `controlsCreature.attacking` — des propriétés de joueur que `proprieteJoueurEtendue()` apprend ;
- `ValidLibrary`, `ValidStack`, `ExiledWithSource`, `NextPlayerToYourRight`, un filtre d'objet écrit seul (`Creature.YouCtrl`).
Restent : `Convoked`, `TriggeredCards` et les listes d'un déplacement groupé (`ExiledCards`, `DiscardedCards`), `.Chosen,You`
(une liste de joueurs à la place d'un seul), `Caster`.

**Lot F74 : des statiques refusées** (`js/forge/regles/forgeStatiquesC.js`). Treize cartes de plus ; ici la couverture ne dit pas ce qui
manquait — `construction:Continuous` cache n'importe quelle propriété —, il a fallu lire la ligne qui échouait pour chaque
carte :
- **`K:Hexproof:<filtre>`** (Breaker of Creation : de chaque couleur ; General Ferrous Rokiric : des monocolores ; Elenda :
  des éphémères) : `def.params.hexproofDe`, que `ciblable()` juge contre la source adverse ;
- **`ValidAfterStack$ Spell.cmcGE4`** (Glarb, Thundermane Dragon, Nahiri) : on joue d'en haut de la bibliothèque, mais les
  sorts seulement s'ils répondent au filtre — les terrains passent toujours ;
- **`Mode$ CantDraw`** (Narset, Parter of Veils : « your opponents can't draw more than one card each turn » ; Mornsong
  Aria) : `piocheInterdite()`, que `piocheN()` demande avant chaque carte, compte les cartes déjà piochées ce tour ;
- **`MayPlay` avec `EffectZone$ Exile,Graveyard`** (Squee, the Immortal).
Ce qui reste dans ce lot, et pourquoi : l'équipement payé en vie (`Equip:2 PayLife<2>`), les gardes qui coûtent des
marqueurs de saignée (`Ward:Blight<2>`), les attaques interdites sur un joueur déjà attaqué (Bloodthirster), les
déclencheurs accordés à tout un camp (`AddTrigger`, Tyvar, Danny Pink), les effets dont les statiques portent leurs
propres déclencheurs (`Effect | Triggers$`, Osteomancer Adept).

**Lot F75 : les mots-clés, IV** (`js/forge/motsCles/forgeMotsClesG.js`). Vingt-sept cartes de plus :
- **posés pour le tour** : `KW$ Fear`, `Intimidate`, `Skulk` (Shizo, Aphotic Wisps), « power and toughness are
  switched » (Twisted Image, Inversion Behemoth, Myr Quadropod), `Prevent all damage that would be dealt by CARDNAME`
  — des drapeaux du bonus (`CACHES_DU_TOUR`) que `peutBloquer()`, `car()` (l'échange se fait après tous les bonus) et
  `degatsApresPrevention()` lisent ;
- **imprimés** : « prevent all combat damage that would be dealt to [and dealt by] CARDNAME » (Guard Gomazoa, Fog Bank),
  « can't attack or block » (Grakk), **Training** (un déclencheur synthétique, « greater power » jugé par `powerGTX`),
  **Undaunted** (`coutsForge()` : un de moins par adversaire), **Gravestorm** (une copie par permanent mis au cimetière
  ce tour) ;
- **sans effet en jeu** : Companion (la réserve existe depuis F369, mais rien ne vérifie la condition de construction du compagnon), `DeckLimit`, « a deck can have any number of
  cards named… », « can be your commander » : des règles de construction, acceptées pour qu'elles ne fassent pas
  passer une carte pour partielle.
Restent : Suspend accordé, Read ahead, Champion, les mots-clés d'un autre jeu (Firebending, Beam me up), Mutate.

**Lot F76 : le mana** (`js/forge/regles/forgeManaC.js`). Quatre cartes de plus, et deux qui n'étaient complètes qu'en apparence :
- **`LoseMana | ReplaceWith$ ConvertMana`** (Kruphix, Horizon Stone, Omnath) : une forme de remplacement `manaIncolore` ;
  `videReserves()` garde alors tout le mana du joueur, devenu incolore, au lieu de le perdre ;
- **`AddsCounters$ Card.Creature_P1P1_1`** (Biophagus) : le mana porte, comme les mots-clés de Carnelian Orb, des
  marqueurs que le sort payé reçoit en entrant (`o.marqPortes`, appliqués par `js/jeu/jeuPile.js`) ; une quantité en SVar
  (Opal Palace) reste refusée ;
- **une capacité de mana qui défausse** (Lion's Eye Diamond, Diamond Lion : « discard your hand ») était lue mais ne
  pouvait jamais payer : le planificateur de `sourcesMana()` écarte tout coût de défausse. Elle est désormais refusée
  à la construction, et la carte passe de complète à partielle — la couverture était fausse.
Restent : les coûts à X ou en marqueurs (Hazel of the Rootbloom, Crucible of the Spirit Dragon, Wall of Roots), le mana
d'un permanent sacrifié (Squandered Resources), le mana réservé au combat (Avatar Roku).

**Lot F77 : marqueurs et dés** (`js/forge/regles/forgeMarqueursC.js`). Treize cartes de plus :
- **`Amass | RememberAmass$`** (Foray of Orcs, Grishnákh, Widespread Brutality) : l'armée qui reçoit les marqueurs se retient,
  pour le déclencheur réflexe « deals X damage, where X is the amassed Army's power » ;
- **`Connive | ConniveNum$`** (Spymaster's Vault, Raffine), **`Explore | Num$`** (Jadelight Spelunker, Over the Edge) :
  N fois ;
- **`PutCounter | CounterNumPerDefined$`** (Canopy Gargantuan, Sovereign Okinec Ahau) : le même nombre sur chaque objet
  désigné ; **`UpTo$`** : de zéro à N, au choix ;
- **`RollDice | EvenOddResults$`** (Clown Car) : chaque dé se lit à part ; `EvenResults` et `OddResults` valent combien
  sont pairs et impairs, pour les sous-capacités qui les lisent.
Restent : les marqueurs de mot-clé (`CounterTypes$ Flying,Deathtouch`, Qarsi Revenant), `MoveCounter | ValidDefined$`, les
dés qu'on garde (`IgnoreLower$`, `DifferentResults$`), le résultat naturel (`Natural$`), le remplacement d'un marqueur
posé à un joueur (Winding Constrictor).

**Lot F78 : animer, et un nombre retenu** (`js/forge/regles/forgeEffetsD.js`, `js/forge/regles/forgeEffetsJ.js`). Neuf cartes de plus :
- **`Animate | AddAllCreatureTypes$`**, `AnimateAll` (Mutavault, Mirror Entity, Glamer Gifter, Oko, Shields of Velis Vel) :
  l'animation porte `changelin: true`, que la couche propre à l'objet (`car()`) lit déjà — un changelin, le temps de
  l'animation ;
- **`Effect | SetChosenNumber$ X`** (Will, Scion of Peace ; Mutated Cultist ; Nahiri's Lithoforming) : l'effet retient un
  nombre que `Count$ChosenNumber` lira plus tard.
Restent : les remplacements et SVars qu'une animation accorde (`Replacements$`, `sVars$` : The Book of Exalted Deeds,
Vorpal Sword), `CantHaveKeyword$`, et les effets qui posent un remplacement d'entrée avec marqueurs (Communal Brewing,
Torgal : leur chaîne `Effect | ReplacementEffects$ … ExileOnMoved$ Stack` n'est pas encore lue).

**Lot F79 : batailles, classes, chapitres, mots-clés de lancement** (`js/forge/motsCles/forgeBatailles.js`, et des retouches). Dix-huit
cartes de plus :
- **Les batailles** (Invasion of Ikoria, Tarkir, Theros, Fiora…). Une carte à deux faces dont l'avant porte `Defense:N`
  n'était jamais « tenue » : la détection des faces transformables ne lisait que `Transformed$ True` dans un texte brut,
  jamais la forme des tables lues (`"Transformed":"True"`) — les deux se reconnaissent maintenant, et `Defense` suffit.
  La bataille entre avec N marqueurs défense et un protecteur — l'adversaire qui suit son contrôleur dans l'ordre du tour,
  sans choix ; son contrôleur l'attaque comme un planeswalker (`defenseurDe()` rend le protecteur, qui bloque), les
  dégâts ôtent de la défense, et à zéro elle part en exil, d'où sa face arrière se lance sans payer
  (`lanceEffet.dos`). Simplification : pas de détour par le cimetière, pas de choix du protecteur.
- **`Devour:N:Type`** (Famished Worldsire) et **`Firebending:X`** — X est la force de la créature ou le nombre de
  créatures contrôlées. Les marqueurs d'expérience ne se comptent pas.
- **Les classes** dont un déclencheur porte déjà son `IsPresent` (Hunter's Talent) : le niveau se garde à part
  (`ClassLevelAtLeast`, jugé par `conditionForge()`). `MustBlock | BlockAllDefined$` (Fighter Class).
- **`Animate`/`AnimateAll` jusqu'au prochain tour** ou tant que l'hôte reste (Song of Freyalise), qui permettent à un
  chapitre de saga de les poser.
- **L'entretien cumulatif en effet** : « un adversaire gagne N vie » (Wall of Shards) ou « ajoutez {R} » (Braid of
  Fire) — le mana ajouté se dépense pendant l'entretien.
- **`Charm` à minimum calculé** (Inscription of Abundance : « tout nombre si kické ») ; `PumpAll | PumpZone$ Graveyard |
  KW$ Flashback` (Will of the Jeskai) ; `Count$Kicked` se lit dès le choix des modes.
- **Commander ninjutsu** (Yuriko, the Tiger's Shadow) : la capacité s'active depuis la zone de commandement.
Restent : les coûts de flashback, de squad, de replicate et d'escalate qui ne sont pas du mana (engager des créatures,
exiler des cartes du cimetière), `Mobilize:X`, `Reinforce:X`, le deuxième coût de `Kicker`, les chapitres qui posent un
effet à retardement ou animent « pour chaque adversaire », Monk Class (une carte exilée qui se lance sous condition).

**Lot F80 : déclencheurs et effets refusés** (`js/forge/regles/forgeEntreesB.js`, `js/forge/regles/forgeEffetsK.js`, et des retouches). Dix-neuf
cartes de plus :
- **« Ce sort entre avec des marqueurs de plus »** (Torgal, Communal Brewing, Summon: Fenrir, Intrepid Paleontologist) et
  « … entre engagé » (Edgar) : un déclencheur de lancement pose un `Effect` qui retient le sort et porte un remplacement
  `Moved | ValidCard$ Card.IsRemembered`. L'effet disparaît quand le sort quitte la pile (`ExileOnMoved$ Stack`), donc
  `metEnJeu()` relève ce qui l'attend *avant* de déplacer la carte (`entreAvecPrevu()`). Le nombre retenu
  (`SetChosenNumber`) se range avec la carte hôte : deux sorts lancés de suite se partagent le dernier.
- **Jouer la carte qu'on vient de meuler ou d'exiler** (Ark of Hunger, Tablet of Discovery, Court of Locthwain) : un
  `Effect` à statique `MayPlay` tenue par la zone de commandement (`EffectZone$ Command | Affected$ Card.IsRemembered`).
  `ExileOnMoved$` et `ForgetOnMoved$` prennent une liste de zones ; `Duration$ UntilEndOfTurn` est connue.
- **`CheckDefinedPlayer$ Opponent.isMonarch` / `You.withMostLife`** (Queen Marchesa, Preacher of the Schism) ;
  **`Spell.ManaSpent GTX`**, X lu sur la source (Liberator) ; **`ProtectionAll | Gains$ TargetedCardColor`** (Éowyn) :
  les couleurs de la carte que l'effet vient d'exiler, lues sur son instantané ; **`Goad | Duration$ Permanent`**
  (Nettling Nuisance) ; **`Animate | AtEOT$ YourExile`** (Puppeteer Clique, lu comme le prochain `Exile` : la fin
  d'étape qui vient, pas forcément la vôtre).
- **Mettre en jeu depuis la zone de commandement** (Derevi) : `ActivationZone$ Command`, avec la même route que le
  ninjutsu du commandant.
Restent : les effets qui animent « pour chaque adversaire » ou boucle à chaque joueur (`RepeatEach`, Mardu Siegebreaker,
Delina), `RemoveCounter` sur « n'importe quels permanents » (Eventide's Shadow), les dés à sous-capacités par résultat
(Comet), `Manifest` (Orochi Soul-Reaver), les effets « ne se dégagent pas » à durée (Kill Switch, Bontu's Last Reckoning),
les chapitres et classes à effet retardé.

**Correctif : cibler un joueur pour toucher ses créatures** (`objetsForge()`, `js/forge/lecture/forgeDefini.js`). Un effet qui
porte un `ValidTgts$ Player` et un `Defined$ Valid Creature.ControlledBy TargetedPlayer` — Geode Rager : « goad each
creature target player controls » — ne touchait rien : avec un emplacement de cible, `objetsForge()` ne lisait que
les cibles, des joueurs, qu'il écarte comme non-objets, et ne regardait jamais `Defined$`. Les créatures de
l'adversaire choisi n'étaient donc jamais incitées. Quand toutes les cibles sont des joueurs et que `Defined$`
désigne autre chose que le joueur lui-même, ce sont maintenant les objets désignés qui sont touchés — pour tous les
effets qui s'écrivent ainsi, non pour le seul goad.

**Correctif : l'incitation s'impose aussi à qui a répondu** (`defenseurIncite()`, `js/jeu/jeuCombat.js`). Une créature
incitée attaque un autre joueur que celui qui l'incite, si elle le peut. `declareAttaquants()` n'appliquait
cette règle qu'à la créature que le moteur *forçait* d'attaquer parce que son contrôleur l'avait oubliée ; une
créature que l'adversaire déclarait lui-même passait telle quelle, contre l'inciteur — Geode Rager incitait
bien, et rien n'en tenait compte. La réponse est maintenant corrigée (et le journal le dit) : seuls les
joueurs autres que l'inciteur comptent — un planeswalker n'est pas « un joueur » —, et sans autre joueur à
attaquer, l'attaque reste sur l'inciteur. Une incitation expirée (au tour de qui l'a posée) ne contraint plus.

**Correctif : la propriété `greatestPower`** (`js/forge/lecture/forgeFiltresD.js`). Selvala, Heart of the Wilds pose sa condition
en deux SVars : `Z = TriggeredCard$Valid Card.greatestPower`, `Y = Count$Valid Card.greatestPower`, comparées par
`EQY`. Le moteur ne connaissait pas la propriété ; or une propriété qu'il ne sait pas juger ne laisse rien passer,
donc Z et Y valaient 0, `0 = 0` était vrai, et la question « le faire ? » sortait à chaque créature entrée. La
propriété suit Forge : une créature l'a si aucune créature du champ, de qui que ce soit, n'a une force strictement
plus grande — à égalité, toutes l'ont, `Y` compte les ex æquo et `EQY` n'est vrai que pour l'unique plus forte.
Ce n'est pas le contrôleur de Selvala qui décide mais celui de la créature entrée (`OptionalDecider$
TriggeredCardController`) : le moteur le faisait déjà, et la question ne va qu'à lui.

**Lot F81 : copier et devenir** (`js/forge/regles/forgeCopiesB.js`). Onze cartes de plus. Ce que l'effet de copie ajoute à la copie :
- `AddColors$` (Ratadrabik of Urborg, The Jolly Balloon Man) ; `RemoveCardTypes$ True` : la copie ne garde que les
  types ajoutés (Espers to Magicite) ;
- `PumpKeywords$` avec `PumpDuration$ EOT` : le mot-clé est un bonus du tour (`mods`), il n'entre pas dans la
  définition de la copie (Ashling, the Limitless, God-Pharaoh's Gift) ;
- `Clone | IntoPlayTapped$ True` (Vesuva) ; `AddSVars$` (Kimahri, Court of Vantress, Lazav, Irma) n'ajoute rien :
  la capacité copiée emporte déjà ses SVars ; `CopySpellAbility | UnlessAI$` est un indice pour l'IA de Forge
  (Chain of Vapor).
Restent : la copie d'un **sort de permanent** (Storm of Saruman, Double Major : elle devient un jeton sur la pile, que
le moteur ne sait pas poser sans le lancer), les copies **d'une carte nommée** (`DefinedName$` : le moteur ne
cherche pas une carte par son nom hors du deck), les statiques ajoutées à une copie (`AddStaticAbilities$`), les
échanges de contrôle conditionnels (Gilded Drake).

**Lot F82 : des effets et des conditions de plus** (`js/forge/regles/forgeEffetsL.js`). Quinze cartes de plus :
- **`EndTurn`** (Sundial of the Infinite, Day's Undoing) : la pile s'exile, `P.finTour` arrête les étapes, et
  `suiteDuTour()` joue alors le nettoyage — sans lui les blessures auraient survécu au tour. **`AddTurn | SkipUntap$`**
  (Savor the Moment) : le tour en plus saute le dégagement, mais ses permanents deviennent « prêts ».
- **`DealDamage | ExcessDamage$ TargetedController`** (Ravenous Tyrannosaurus) : la créature ne reçoit que de quoi
  mourir, le reste va à son contrôleur ; `ExcessSVarCondition$` (Goblin Negotiation, Hell to Pay).
- **`Token | TokenBlocking$`** (Brimaz) : le jeton entre en bloquant l'attaquant ; **`Unattach`** (Akiri) ;
  **`R:GainLife | Prevent$ True`** (Sulfuric Vortex).
- **Les restrictions de moment**, qu'un sort portait sans qu'on les tienne : `OpponentTurn$` (Delirium),
  `ActivationFirstCombat$` et `ActivationPhases$` (Berserk) valent maintenant pour le sort comme pour la capacité
  (`restrictionsSort`, `restr`). Elles sont inscrites par effet, non comme paramètres communs : un déclencheur qui
  porte `OpponentTurn$` doit la lire lui-même, comme `SpellCast` le fait.
- **`ActivationGameTypes$`** (War Room) : la capacité ne s'active que dans une partie à commandants — un joueur qui en
  a ; **`ConditionOpponentTurn$`** (Fevered Visions) ; **`ProtectionAll | ValidPlayers$ You`** (Seht's Tiger) : à l'abri
  de la couleur contre les cibles et les dégâts ; **`Goad | RememberGoaded$`** (Havoc Eater).
Restent : prendre le contrôle d'un joueur (`ControlPlayer`, Mindslaver, Sorin Markov), les attractions (`OpenAttraction`),
`Recruit`, `ExchangeTextBox` (Deadpool), `ExchangeLife`, les paramètres de pioche `NonBasicSpell` et `Forecast`, et
une dizaine de paramètres isolés (`Token.Boast`, `Tap.Tapper`, `Counter.ValidCause`, `Surveil.RememberMoved`…).

**Lot F83 : des statiques, des paliers et quatre mécaniques** (`js/forge/regles/forgeStatiquesD.js`, `js/forge/regles/forgeEffetsM.js`). Le banc
est reconstruit sur les cent premiers commandants d'EDHREC du 24 novembre (7 336 cartes avec leur script, dépôt Forge au
commit `3e1fa4ed`) : 6 552 complètes au départ, 6 603 après ce lot. Cinquante et une cartes de plus :
- **`Station$ N`** (vingt-quatre vaisseaux : Exploration Broodship, Evendo, Void Altar…) : la statique de palier n'agit
  qu'avec N marqueurs charge ou plus sur sa source — `conditionForge()` le lit comme `IsPresent`. Le mot-clé et la pose
  des marqueurs existaient (`js/forge/motsCles/forgePaliers.js`) ; sans le seuil, les vaisseaux restaient des artefacts inertes ;
- **`ActivateAbilityAsIfHaste`** (Thousand-Year Elixir, Tyvar) : `peutEngagerSoi()` laisse une créature qui vient d'arriver
  payer un coût {T}. Elle ne vaut ni pour l'attaque, que `peutAttaquer()` juge à part, ni au delà des capacités ;
- **`IgnoreLegendRule`** (Mirror Box, Cadric, Hall of Echoes) : l'action d'état des légendes saute les permanents désignés ;
- **`CantSacrifice`** et **`CantPayLife`** (Angel of Jubilation, Quark, Hithlain Rope) : `sacrificeInterdit()` et
  `payerVieInterdit()` sont lus par `coutAutrePossible()`, par le choix du sacrifice (`paieAutre()`) et par les sources
  de mana ; `sacrifie()` refuse aussi les effets, sauf pour une statique « `ForCost$ True` ». Une cause précise
  (« les sorts de vos adversaires », Tamiyo) n'est pas lue : la statique ne retient alors rien — jamais plus de garde que
  la carte n'en donne ;
- **`AttackRestrict`** (Crawlspace, The Eternal Wanderer, Mirri) et **`BlockRestrict`** (Silent Arbiter) : au plus N
  attaquants par défenseur, N bloqueurs par combat ou par défenseur. Les premiers déclarés restent
  (`limiteAttaquants()`, `blocageRestreint()`) ;
- **`Blight | Num$`** (High Perfect Morcant, Shadow Urchin) : l'effet dont le coût `Blight<N>` était déjà la moitié ;
- **`K:Exploit`** et **`Exploited`** (Sidisi, Colonel Autumn…) : à l'entrée, sacrifier une créature, si l'on veut ;
  l'évènement `exploite` garde l'instantané du sacrifié et celui de l'exploitant, qui a pu se sacrifier lui-même ;
- **`Explores`** (Nicanzil, Merfolk Cave-Diver) : l'évènement `explore` dit si la carte révélée était un terrain ;
  **`RolledDieOnce`** et `TriggerCount$Result` (Wyll, Vexing Puzzlebox) : un lancer, une fois, de total `n` ;
- **`ChooseCard | MinAmount$ 0`** (Archfiend of Depravity) : « jusqu'à N ».
Chaque famille a été jouée, non seulement comptée : un vaisseau à 3 puis 8 marqueurs gagne un terrain par tour, puis devient
une créature 4/4 volante ; Crawlspace ramène trois attaquants à deux ; Archfiend ne laisse que deux créatures à l'adversaire.
Soixante parties au hasard — des decks de cartes complètes, plus les cartes de ce lot — se jouent sans une erreur du moteur.
Restent, parmi les plus jouées : Mutate, `Continuous.GainsAbilitiesOf`, `ManaConvert`, les capacités de mana à coût
spécial (Dreadship Reef, Lion's Eye Diamond), `CanBlockAmount`, et le contrôle d'un joueur.

**Lot F84 : mana converti, dépense, compteurs, entrées coupées** (`js/forge/regles/forgeManaD.js`, `js/forge/regles/forgeEffetsN.js`,
`js/forge/regles/forgeDeclencheursF.js`, et des retouches). Vingt-six cartes de plus (6 603 → 6 629 complètes) :
- **`ManaConvert | ManaConversion$ AnyType->AnyColor`** (Chromatic Orrery, Mycosynth Lattice, Oath of Nissa) et
  `C->AnyColor` : le solveur de `js/jeu/jeuMana.js` apparie des sources à des couleurs ; `sourcesMana()` offre alors à
  chaque source toutes les couleurs, aux longueurs qu'elle produit, en gardant les siennes. `ValidPlayer$`, `ValidSA$
  Spell` et le type du sort (`ValidCard$ Planeswalker.YouCtrl`) bornent la conversion. Limite : le mana déjà en
  réserve garde sa couleur ;
- **`ManaExpend`** (Pyreswipe Hawk, Trailtracker Scout, Wandertale Mentor, Teapot Slinger) : « you expend N » à l'instant
  où le N-ième mana du tour se dépense pour lancer des sorts. `paieMana()` tient le décompte par joueur et par tour
  (`J.depenseTour`) et dit d'où il part et où il arrive ; seuls les sorts comptent ;
- **`CounterPlayerAddedAll`** (All Will Be One, The Great Goblin, Generous Patron) : une fois par lot de marqueurs posés,
  `ValidSource$ You` étant le contrôleur de ce qui les pose. Les marqueurs posés sur un joueur ne passent pas par
  `poseMarqueurs()` ; seuls ceux des permanents sont dits ;
- **`PutCounterAll`, seconde paire** (`ValidCards2`, `CounterType2`) : Ajani Steadfast, Brokers Ascendancy ;
  **`ChangeZone | DestinationAlternative$`** (Dina's Guidance, Emeria Shepherd) : le joueur choisit la destination avant la
  recherche, `DestAltSVar$` dit si l'autre est offerte ; un automate garde la première ;
- **`Phase | LifeTotal$ / LifeAmount$`** (Felidar Sovereign, Test of Endurance) : la condition de vie d'un déclencheur de phase ;
- **`DisableTriggers`** (Torpor Orb, Elesh Norn, Mother of Machines) : `forgeDeclenche()` écarte un déclencheur d'entrée en
  jeu quand la statique juge ce qui entre (`ValidCause$`) et le permanent qui porte le déclencheur (`ValidCard$`) ;
- **`RaiseCost | ValidTarget$ … | Cost$ PayLife<3>`** (Terror of the Peaks) : un sort qui vise ce permanent coûte de la vie
  de plus, par la garde non-mana des cibles (`gardeAutre()`) ;
- **`MayPlayText`** (Muldrotha) : une permission « une fois par tour » se tient par statique quand la source en porte
  plusieurs ; elle se tenait par source, et Muldrotha ne jouait qu'une seule carte du cimetière par tour au lieu d'un
  terrain et d'un permanent de chaque type. `clePermis()` (`js/jeu/jeuPermis.js`).

**Lot F85 : des coûts, des évènements, des filtres** (`js/forge/regles/forgeCout.js`, `js/forge/regles/forgeDeclencheursF.js`, `js/forge/regles/forgeEffetsN.js`,
et des retouches). Huit cartes de plus (6 629 → 6 637 complètes) :
- **`untapYType<N/Valid/desc>`** (Halo Fountain) : dégager N permanents engagés qu'on contrôle pour payer — l'inverse de
  `tapXType`. `coutAutrePossible()` les compte, `paieAutre()` les fait choisir ;
- **`Evolved`** (Watchful Radstag) : `Evolve` passe par un effet à lui, `EvolveCounter`, qui pose le marqueur et dit que
  la créature évolue ; **`BecomesCrewed`** (Mobilizer Mech) : `paieEquipage()` dit quel véhicule vient d'être équipé ;
  **`LosesGame`** (Blood Tyrant) : `elimine()` dit quel joueur quitte la partie ; **`Sacrificed | Origin$ / Destination$`**
  (Trail of Crumbs) : un sacrifice part toujours du champ ;
- **`attacking Opponent`** (Martial Impetus, Blast-Furnace Hellkite) : une créature qui en attaque un des adversaires de qui juge,
  directement ou par un planeswalker ; **`Dig | NoLooking$`** (Expressive Iteration), qui ne change rien à ce que voit le joueur.
Soixante-quinze parties au hasard supplémentaires, sans une erreur du moteur. La liste de ce qui reste, par poids, est
dans [doc/couverture-edhrec.md](doc/couverture-edhrec.md), remesurée le 24 novembre.
Le détail — par type de carte, par structure, par mécanisme, sur tout le pool Forge (34 482 cartes) comme sur les cartes d'EDHREC — est dans
[doc/couverture-detail.md](doc/couverture-detail.md).
Le même détail, set par set (éditions de Forge, un tableau par sorte de set), est dans [doc/couverture-sets.md](doc/couverture-sets.md).

**Lot F86 : les activations du tour** (`js/forge/regles/forgeActivationsB.js`). Cinq cartes de plus (6 637 → 6 642) :
- **`Count$ThisTurnActivated_Activated.<filtre>`** (The Chain Veil, Bruenor Battlehammer, Forge Anew) : chaque activation
  — et chaque équipement, qui n'émettait rien — entre dans l'historique du tour (`h.activations`) ; le filtre lit le
  genre (`Equip`, `Loyalty`), le type de la source et qui l'a activée. Un filtre plus fin (`IsTargeting…`) vaut zéro ;
- **`NumLoyaltyAct`** (Oath of Teferi, The Chain Veil, Kaito) : `Twice$ True` ou `Additional$ N` autorisent une capacité de
  loyauté de plus par tour. La limite se tient par clé (`id|loyaute`, `id|loyaute2`…) dans `P.unefois`, que
  `loyauteEpuisee()` et `noteLoyaute()` lisent à la place de l'ancienne clé unique ;
- **`AlternativeCost | ValidSA$ Activated.Equip | Cost$ 0`** (Bruenor, Forge Anew) : la première capacité d'équipement du tour
  coûte {0} (`coutEquipement()`) ; **`CastWithFlash | ValidSA$ Activated.Equip`** : équiper à vitesse d'éclair, pendant son tour ;
- **`Taps | ValidActivatingPlayer$`** (Tezzeret) : le contrôleur du permanent qui s'engage.
Kíli the Resourceful reste partielle (« an enduring story » et `Storied` ne sont pas lus).

**Lot F87 : des marqueurs de plusieurs sortes, ou répartis** (`js/forge/regles/forgeEffetsO.js`). Sept cartes de plus (6 642 → 6 649) :
- **`PutCounter | CounterTypes$`** (Qarsi Revenant, Gift of the Viper) : un marqueur de chaque sorte, de la liste. Les marqueurs
  de mot-clé — `flying`, `reach`, `deathtouch`, `first strike` — donnent désormais ce mot-clé : `car()` les lit sur
  `o.marq`, de façon qu'une créature qui en porte vole, tue au contact, etc. ;
- **`DividedAsYouChoose$ N`** (Vastwood Hydra, Lathiel, Invoke Justice, SOLDIER Military Program, Crashing Wave) : N marqueurs
  répartis entre des créatures — celles que le joueur choisit parmi `Choices$` (jusqu'à `ChoiceAmount$`, au moins
  `MinChoiceAmount$`), ou les cibles. La part de chacune n'est pas demandée : parts égales, la première gardant le reste.
`Waterbend<X>` (Crashing Wave) se lit comme {X} de mana : les artefacts et créatures qu'on pourrait engager pour le payer
ne sont pas proposés.

**Lot F88 : des dés qui ne se résument pas à une somme** (`js/forge/regles/forgeDes.js`). Sept cartes de plus (6 649 → 6 656) :
`RollDice` lance maintenant chaque dé à part quand le script le demande — `IgnoreLower$ N` (Berserker's Frenzy : on ignore
les N plus bas), `UseHighestRoll$`, `ChosenSVar$ X | OtherSVar$ Y` (Grave, Reckless et Valiant Endeavor : on choisit
l'un des résultats, qui devient X, l'autre devient Y ; un automate prend le plus haut), `EvenOddResults$` (Attempted
Murder, Luck Bobblehead : `EvenResults`, `OddResults`), `DifferentResults$` (Circuits Act) et `MaxRollsResults$`. Le lot
reprend le cas pair-impair de `js/forge/regles/forgeMarqueursC.js` (Clown Car) ; `forgeDes.js` se charge après lui, pour que sa
version s'applique la première. Restent le remplacement d'un lancer (Wyll, Barbarian Class : « roll that many dice plus
one and ignore the lowest », deux quantités à remplacer à la fois) et les dés d'une attaque (Iron Mastiff).

**Lot F89 : ce que la copie reçoit** (`js/forge/regles/forgeCopiesC.js`). Quinze cartes de plus (6 656 → 6 671) :
- **`RemoveSubTypes$ True`** (Imposter Mech, Dino DNA, Taskmaster, Benthic Anomaly) : la copie ne garde que les sous-types
  qu'on lui ajoute, comme `RemoveCardTypes` (lot F81) garde les types ; ce dernier se lit aussi pour `Clone` ;
- **`ChoiceZone$ Graveyard`** (Echoing Deeps, Invasion of Amonkhet, Voq) : on copie une carte d'un cimetière — `aCopier()` choisit
  hors du champ ;
- **`AddTriggers$`, `AddStaticAbilities$`, `AddAbilities$`** (Phantasmal Image, Sakashima of a Thousand Faces, Machine God's
  Effigy, Callidus Assassin, Estrid's Invocation, Firion) : la copie reçoit des déclencheurs, des statiques ou des capacités
  lus dans les SVars du script qui copie (`_face`, que les deux effets passent à `defCopie()`), compilés comme ceux d'une
  carte. Un morceau que le moteur ne sait pas construire est écarté : la copie en a moins, jamais plus ;
- **`AddKeywords$ Crew:3`** : un mot-clé qui porte une capacité se construit comme sur une carte ; une copie qui devient un
  véhicule peut donc être équipée d'équipage. Jusqu'ici `motsForge()` ne retenait que les mots-clés simples.
Restent les copies d'un nom (`DefinedName$`, Mutable Explorer), d'un sort permanent (`CopySpellAbility | NonLegendary`) et
la copie au choix facultatif (Brudiclad).

**Lot F90 : sept évènements de plus** (`js/forge/regles/forgeDeclencheursF.js`, et des évènements émis par les effets). Dix cartes de plus
(6 671 → 6 681) :
- **`BecomeMonarch`** (Custodi Lich) : `monarque`, émis par l'effet comme par le vol de la couronne au combat ;
  **`Connives`** (Iron Monger, Ultron) : `connive`, émis par `Connive` ; **`Countered`** (Baral, Lullmage Mentor) : `contre`,
  émis par `Counter` et `OPS.contre`, avec le contrôleur de ce qui contre — `ValidCause$ SpellAbility.YouCtrl` ;
- **`CounterRemoved`** (Protean Hydra, Dinosaurs on a Spaceship) : `marqueurRetire`, émis par `RemoveCounter` et par le coût
  « retirer des marqueurs » ; **`PayLife`** (Font of Agonies) : `payeVie`, émis par le coût en vie ;
- **`TokenCreatedOnce`** (Staff of the Storyteller) et **`MilledOnce`** (Zellix) : une fois par lot (`unSeulParLot()`).
Restent `BecomeMonarch | BeginTurn$` (Knights of the Black Rose : « si vous étiez le monarque au début du tour »),
`DamagePreventedOnce`, `Destroyed | ValidCauser$`, `Exiled` et les évènements du lancer de pièce.

**Lot F91 : fouiller, chercher** (`js/forge/regles/forgeFouilles.js`). Neuf cartes de plus (6 681 → 6 690) :
- **`SearchedLibrary`** (Archivist of Oghma, Ob Nixilis Unshackled, Wan Shi Tong) : toute recherche pose la question « Chercher »
  (`choisitCartes()`) ; elle dit désormais, par l'évènement `cherche`, quel joueur cherche. Une recherche dans la bibliothèque
  d'un autre n'existe pas dans le moteur : `SearchOwnLibrary$` vaut toujours ;
- **`Dig | RememberRevealed$`** (Dihada, Binder of Wills) : les cartes révélées se retiennent, là où elles sont allées ;
  **`DestZone2Optional$`** (Nylea, Keen-Eyed) : on peut refuser l'autre destination ;
- **`ForceRevealToController$`, `PromptToSkipOptionalAbility$`, `OptionalAbilityPrompt$`** (Explorer's Scope, Raiders' Karve, Nissa,
  Steward of Elements) : ce qu'on dit au joueur, non ce qui se joue ; **`DigMultiple | SourceZone$`, `LibraryPosition$`**
  (Kaalia, Zenith Seeker) : la bibliothèque, la seule zone que fouille `DigMultiple`.

**Lot F92 : attaquer, équiper, compter** (retouches de `js/forge/regles/forgeInterdits.js`, `js/forge/motsCles/forgeMotsCles.js`, `js/forge/lecture/forgeExpr.js`). Cinq cartes de
plus (6 690 → 6 695) :
- **`CantAttack | Target$ Player.CardOwner`** (Alexios, Xantcha : « can't attack its owner ») et **`Player.attackedBySourceThisTurn`**
  (Bloodthirster : « a player it has already attacked this turn ») : `defenseurVise()` juge le défenseur contre le propriétaire de la
  source, et contre les joueurs que la créature a déjà attaqués ce tour (`o.cibleTour`, tenu par l'historique) ;
- **`K:Equip:<coût>` avec un coût de plus que du mana** (My Precious : « {2}, pay 2 life » ; Pact Weapon : « discard a card ») :
  `def.equipeAutre` garde le reste du coût, que l'action d'équiper vérifie avant de payer le mana, puis paie ;
- **`Count$ValidAll`** et **`attackingYouOrYourPWLKI`** (Mangara, the Diplomat) : le compte se fait sur le champ, et la créature qui
  attaque le joueur ou l'un de ses planeswalkers compte.
Quand un équipement s'équipe pour {0} (Bruenor), seul le mana est remis : le reste du coût se paie quand même — simplification
annoncée.

**Lot F93 : ce qui ne s'adresse qu'à l'IA de Forge** (`js/forge/regles/forgeFouilles.js`). Six cartes de plus (6 695 → 6 701) : cinq
paramètres que le script écrit pour l'IA de Forge ou pour l'écran de son joueur, et qui ne changent rien à ce qui se joue —
`UnlessAI$` (comment l'IA répond à un « unless » : Lim-Dûl's Vault, Champions of Minas Tirith, Indulgent Tormentor),
`AiChoiceLogic$`, `ChoicePrompt$` (Sin Prodder), `PrimaryPrompt$` — et `Charm | Announce$ X` (Kozilek's Command, Profane
Command), où le {X} du coût fait déjà choisir X au lancement. `Announce$ X` d'un sort dont le coût n'a pas de {X}
(Waterbender's Restoration, Soul Immolation) reste refusé : le moteur ne demande X que pour un coût qui en porte un.
Les modes en « empreintes » (`Pawprint$`, les quatre Season of…) et au hasard (`Charm | Random$`) restent à faire :
les modes se choisissent à la construction, non à la résolution.

**Lot F94 : les capacités de mana qu'on ne paie pas qu'en mana** (`js/jeu/jeuManaAutre.js`). Huit cartes de plus (6 701 → 6 709) :
Lion's Eye Diamond, Diamond Lion, Skirge Familiar, Bog Witch, Overeager Apprentice, Wall of Roots, Dreadship Reef et les autres
terres de stockage, Mage-Ring Network. Le solveur de `js/jeu/jeuMana.js` n'engage que des sources dont le coût est {T}, du mana,
de la vie, ou le sacrifice de la source ; la construction refusait donc toute capacité de mana qui exige autre chose — défausser,
retirer des marqueurs, en poser un. Elles se construisent maintenant, et ne servent pas au paiement automatique : **à la table**
(`P.montre`), elles se proposent comme une action `{k: 'manaAutre'}`, qui paie le coût (X compris : on choisit combien de
marqueurs retirer), verse le mana dans la réserve, et le laisse au prochain sort de l'étape. L'IA ne note pas cette action ;
les lots et les essais d'IA ne la proposent pas.
- **`Discard<0/Hand>`** (Lion's Eye Diamond) : défausser toute la main, `defausseTout`. `paieAutre()` ne le faisait pas : le
  coût se lisait comme « défausser 0 carte » ;
- **les marqueurs de force** `+1/+0`, `-0/-1`, `+2/+2`… (Wall of Roots) : `car()` les applique — une carte qui s'en met
  un à chaque activation ne devenait jamais plus fragile ;
- **un mana restreint** (Crucible of the Spirit Dragon : « only for Dragon spells ») reste refusé : la réserve ne porte pas de
  restriction, et la capacité vaudrait plus que la carte.
« Toute combinaison de couleurs » d'une quantité X se choisit en bloc (« deux bleus et un noir » se compte par multi-ensembles).
Restent le mana qu'une capacité confie à un sort (Jade Orb, Hall of the Bandit Lord, Opal Palace) et les capacités de mana d'un
terrain qui double la réserve (Doubling Cube).

**Lot F95 : avoir les capacités des autres** (`js/forge/regles/forgeCapacitesAccordees.js`). Sept cartes de plus (6 709 → 6 716) :
`Continuous | GainsAbilitiesOf$ <filtre>` — Marvin, Murderous Mimic (celles des créatures qu'on contrôle), Necrotic Ooze (celles des
créatures de tous les cimetières), Myr Welder, Steward of the Harvest, Hazel's Brewmaster, Agatha's Soul Cauldron, Thranduil
(celles des cartes exilées par la source) : `capacitesAccordees()` y ajoute les capacités activées et de mana des objets que le filtre
retient, dans les zones de `GainsAbilitiesOfZones$` (le champ par défaut). Ce ne sont pas des copies : la capacité s'exécute avec
le permanent qui la reçoit pour source, comme le veut la règle — « sacrifice CARDNAME » le sacrifie, lui. Les capacités de loyauté,
les déclencheurs et les statiques restent à leur porteur. Les capacités accordées se rangent après celles de la carte, et
`capacitesDe()` garde la liste jusqu'au prochain changement de la partie.
Restent `GainsValidAbilities$` (Drana and Linvala, Nicol Bolas, Dragon-God : « toutes les capacités activées des créatures adverses
qui... »), `GainsAbilitiesOfDefined$` (Quicksilver Elemental) et la couverture du dessus de la bibliothèque (Conspicuous Snoop).

**Lot F96 : des terrains, premier tour** (`js/forge/regles/forgeChaque.js`, `js/forge/regles/forgeEntreesC.js`, `js/forge/cartes/forgeTerrains.js`). Vingt terrains de plus, dont
treize d'EDHREC. Ce qu'ils avaient en commun : une phrase de plus que le moteur ne lisait pas.
- **`EACH Forest & Plains`** (Krosan Verge, Axgard Armory) : une carte par filtre, jusqu'à une chacune, sans qu'une même carte serve deux
  filtres ; `famillesFiltre()` lit chaque morceau pour la couverture.
- **Entrer engagé, sauf…** : « révélez un Dragon de votre main, ou contrôlez-en un » (Temple of the Dragon Queen, Fortified Beachhead) se lit
  comme `saufRevele` et `sauf` ; « engagé s'il a été posé depuis la main » (Fetching Garden) comme `siJouee`, que seul `joueTerrain()` annonce
  (`terrainJoue`) ; « sacrifiez les autres permanents du même nom » (Sheltered Valley) comme `sacMemeNom`.
- **Sous-types composés** : `Assembly-Worker` (Mishra's Factory et Foundry) et `Time Lord` (Trenzalore Clocktower) ; `lisTypeLigne()` garde « time lord »
  d'un seul tenant.
- **Ce qu'une animation interdit** : `AnimateAll | CantHaveKeyword$` (Arcane Lighthouse) retire le mot-clé *et* le garde retiré, après les mods.
- **Protection contre un type** : `Protection | Gains$ Artifact` (Tower of the Magistrate) pose `protFiltresTemp`, que `protegeFiltre()` lit comme la
  protection imprimée : blocage et dégâts y passent déjà.
- **Traversée accordée ou ôtée** : `KW$ Landwalk:Land` (Fabled Path of Searo Point) et `Debuff | AllSuffixKeywords$ walk` (Hammerheim), par des mods
  que `peutBloquer()` lit à côté de la traversée imprimée.
- **`KW$ Firebending:4`** accordé pour le tour (Fire Nation Palace) : le déclencheur d'attaque du mot-clé, posé en animation.
- **`IgnoreHexproof`** (Detection Tower) : une statique d'effet que lit `ciblable()` ; les joueurs, eux, ne se protègent que par couleur.
- **`Activator$ You.!Active`** (Ghost Town) et `PlayerTurn$ True` : des restrictions d'activation, jugées avec `OpponentTurn` (`restrictionSort()`).
  `forgeValeurs(nom, valeurs)` borne un paramètre à des valeurs : toute autre reste inconnue (`param:ChangeZone.Activator=Opponent`).
- **`TargetsWithSameCreatureType`** (Secret Tunnel), **`GainControlVariant | ChangeController$ CardOwner`** (Homeward Path), et le mana d'un terrain qui
  reflète les couleurs du cimetière (**The Grey Havens**).

**Lot F97 : des terrains, deuxième tour** (`js/forge/motsCles/forgeSeek.js`, `js/forge/cartes/forgeTerrains.js`, et des retouches). Vingt-deux terrains de plus, dont trois
d'EDHREC (Opal Palace, Thran Portal, Hall of the Bandit Lord). Les capacités de mana qui s'accompagnent d'autre chose :
- **Un mana qui porte** (`js/forge/regles/forgeManaC.js`) : « si ce mana paie une créature, elle gagne la célérité » sans « until end of turn » (Hall of the Bandit
  Lord) reste permanent (`motsPermanents`) ; `AddsCounters$ …_ManaAddsCounterNum` compte les fois où le commandant a été lancé de la zone de
  commandement, ce lancer-ci compris (Opal Palace : `depuisCommandement`, posé avant le paiement) ; `TriggeredCard$CommanderCastFromCommandZone`
  donne la même quantité au déclencheur (Study Hall).
- **`RaiseCost | Type$ Ability | ValidSpell$ Activated.ManaAbility | Cost$ PayLife<1>`** (Thran Portal) : `coutManaSup()` ajoute la vie au coût des capacités de
  mana du permanent, là où `sourcesMana()` le lit.
- **`Seek`** (Gate to Manorborn et les cinq autres portes, Echoing Cavern) : N cartes tirées au hasard dans la bibliothèque parmi celles qui répondent à `Type$`,
  mises en main, sans mélange ni évènement de recherche. **`GameActivationLimit$`** : une capacité jouée N fois de la partie (`P.limites`, par carte et par texte).
- **Entrer et sortir** : `K:Phasing` (Teferi's Isle) sort au dégagement de son contrôleur, et revient au suivant — ensemble, ce qui revient ne ressort pas ;
  « return ~ to its owner's hand during your next untap step » (Undiscovered Paradise) est une marque (`rentreEnMain`) levée au dégagement ; `SkipTurn`
  (Magosi) compte les tours sautés (`P.sautes`), que `suiteDesTours()` passe.
- **Le reste** : `ChooseColor | Random$` (Gem Bazaar), `InstantSpeed$` (Rhystic Cave), `CorrectedSelf` et `Player.Chosen` (Rainbow Vale : l'adversaire choisi prend le
  terrain à la fin du tour), un jeton **Wastes** pour `CopyPermanent | DefinedName$ Wastes` (Waste Land), `WithCountersType` d'un jeton copie (Littjara Mirrorlake),
  `Dig | RevealOptional$` (Isolated Watchtower), `attackedLastTurn` (Halls of Mist : `attaqueAuTourDe`), et le flash « de toute zone » (`CastWithFlash | AffectedZone$`, Winding Canyons).
Un terrain dont la capacité de mana passe par une sous-capacité (Rainbow Vale, Gem Bazaar, Undiscovered Paradise, Tomb of Urami) est lu comme une capacité qui
passe par la pile : son mana arrive à la résolution, il ne paie donc pas un sort tout seul — la limite du moteur, pas de la carte.

**Lot F98 : des terrains, troisième tour** (`js/forge/cartes/forgeTerrains.js` et des retouches). Cinq terrains de plus, dont un d'EDHREC (Oscorp Industries).
- **Sacrifier tous ses terrains** (`Sac<All/Land>`, Tomb of Urami) : le coût se lit `{desc, n: 0, tout: true}` ; `activeCapacite()` paie alors le mana *avant* le
  reste, car après il n'y a plus de terrains pour le payer (la règle 601.2g-h des sorts, appliquée à ce coût-là seulement).
- **Deux couleurs de sa main** (`ChooseColor | TwoColors$ | UpTo$ | ColorsFrom$`, Desert Cenote) : jusqu'à deux choix successifs parmi les couleurs que la main
  porte, rangés dans `choixDe().couleurs` ; `Produced$ Combo Chosen` les offre comme options de mana (`combo`).
- **Mayhem sans coût** sur un terrain (Oscorp Industries) : `cartesPermises()` offre le terrain du cimetière le tour où il a été défaussé (`defausseTour`).
- **Deux quantités** : `PlayerCountPlayers$LowestValid<Zone>` — la plus petite bibliothèque de la table (Shelldock Isle) — et le suffixe `$CreatureType`, le nombre de types
  de créature réunis (Starfleet Academy).
Restaient, parmi les terrains (tous traités au lot F99), ce que le moteur ne savait pas encore : un mana au nombre restreint (Crucible of the Spirit Dragon, Throne of Makindi : « spend this mana only to
cast Dragon spells » avec un coût de marqueurs), des couleurs fixées en construisant le deck (Cryptic Spires, Paliano), la fusion `Meld` (Hanweir Battlements), les capacités
d'Alchemy (`MakeCard`, `Empower`), le choix d'une cible par un autre joueur (Arena, Stardew Valley), `SwitchBlock` (Sorrow's Path) et une poignée d'effets à durée
(`UntilUntaps` d'Ice Floe, la boon de Loch Larent).
Les quatre lots F96 à F99 : 6 716 → 6 753 cartes complètes parmi celles d'EDHREC (tous les terrains), 29 306 → 29 620 parmi les 34 482 scripts de Forge —
le détail est dans [doc/couverture-detail.md](doc/couverture-detail.md) et [doc/couverture-sets.md](doc/couverture-sets.md), remesurés.

**Lot F99 : les derniers terrains** (`js/forge/motsCles/forgeAlchemie.js`, `js/forge/regles/forgeDefausseDessus.js`, `js/forge/regles/forgeCopiesAbilite.js`, `js/forge/regles/forgeChoisisseur.js`, `js/forge/regles/forgeBloqueurs.js`,
`js/forge/regles/forgeManaCompteurs.js`, `js/forge/motsCles/forgeMeld.js`, `js/forge/cartes/forgeTerrains.js`). Dix-sept terrains de plus, les derniers : les 1 200 terrains de Forge sont lus entièrement, et 146 cartes d'autres
types avec eux (aucune n'a reculé). Chaque terrain avait sa propre mécanique :
- **Conjurer** (`MakeCard | Name$ | Zone$ Hand|Battlefield`, Phyrexian Scrapyard, Jace's Saga) : une carte neuve, possédée, créée d'après le script Forge de son nom
  (`defNommee()`, js/forge/forgeDepot.js) — un nom que l'appareil ne connaît pas ne produit rien. **Empower** (Theorist's Sanctum) : les marqueurs de loyauté du jeton Jace qu'on contrôle,
  créé d'abord s'il manque ; son script (`u_empower_jace`) est gardé dans le code, aucune carte ne le nomme.
- **Nephalia Academy** : la défausse par un sort ou une capacité adverse (`P.causeCtrl`, posé par `resoudre()`) range un déclencheur en attente qui propose de remettre la carte sur la
  bibliothèque. La carte a donc touché le cimetière : les déclencheurs de défausse l'ont vue, ce que le remplacement de Forge interdirait.
- **Sunken Palace** : `SpellAbilityCast` écoute le sort lancé et la capacité activée ; `activeCapacite()` retient les sources de mana de la capacité (`manaDeSources`) comme `lanceSort()` le fait du sort ;
  `CopySpellAbility` copie l'élément de pile d'une capacité, avec de nouvelles cibles. Exiler sept cartes du cimetière se paie sans choix, les premières.
- **Arena** : l'emplacement de cible porte `choisisseur` — l'adversaire répond à la question, parmi ses propres créatures. **Stardew Valley** : le joueur choisi décide de prendre le contrôle,
  et lui seul (`Chooser$ ChosenPlayer`). **Elemental Teachings** : `Chooser$ Opponent` sur un `ChangeZone` fait désigner les cartes par un adversaire — le lanceur nomme lequel
  s'ils sont plusieurs (`adversaireChoisisseur()`), et la question lui est posée à lui, pas au lanceur. `DifferentNames$ True` sur la recherche : une carte à la fois, parmi celles dont le nom n'est pas déjà pris. **Sorrow's Path** : deux bloqueurs échangent leurs attaquants (`SwitchBlock`), si l'un et l'autre le peuvent.
- **Crucible of the Spirit Dragon, Throne of Makindi** : du mana restreint payé en marqueurs. Le solveur reçoit une option par quantité possible (jusqu'à cinq mana, chaque combinaison de
  couleurs), retire les marqueurs en payant, et ne les offre qu'aux sorts et capacités que `RestrictValid$` permet — y compris « kicked » (`kickePaiement`).
- **Meld** (Hanweir Battlements, Gisela et Bruna, Urza, Mishra…) : la face fusionnée est la face arrière de la carte primaire ; le permanent est la primaire, entrée avec cette face, et la seconde
  carte, sans objet, est notée dessus (`meldAvec`). Il quitte le champ : les deux cartes arrivent dans la zone d'arrivée. `IsPresent2$` (deux présences) et le nom à virgule écrit « ; » en sont les compléments.
- **Ice Floe** : `Duration$ UntilUntaps` — l'effet dure tant que l'hôte reste engagé ; un marqueur d'**étourdissement** remplace un dégagement (règle 122.1g). **Loch Larent** : une faveur
  (`Boon$`), effet qui disparaît au premier déclenchement, offerte à un adversaire (`EffectOwner$`) ; le nom de SVar `ETBTapped` y sert deux fois, le dernier l'emporte.
- **Cryptic Spires, Paliano** : les couleurs fixées avant la partie. Le moteur ne construit ni ne draft : les couleurs entourées sont les deux que le deck porte le plus ; Paliano, hors draft, ne produit rien.
- **Thawing Glaciers** : « at the beginning of the next cleanup step » se lit comme l'étape de fin (`Cleanup` → `fin` pour un déclencheur retardé ; un déclencheur ordinaire garde son refus). **The Heron Moon** :
  `BottomLibrary`, `nonCopiedSpell`, `NameCard | ChooseFromList$`, et `Play | CopyFromChosenName$` (la carte nommée, conjurée puis lancée gratuitement) ; `ChangeZoneAll | ValidTgts$ Opponent` ne vise plus que la bibliothèque visée.
Ce que les filtres de mana ne savent pas : le solveur n'en choisit un que faute de mieux, et Opal Palace (« {1}, {T} : mana de l'identité de couleurs, des marqueurs sur le commandant »)
n'est donc jamais préféré à son mana incolore. La carte est lue entièrement ; son effet ne se produit que si un joueur l'oriente (paiement manuel).

**Lot F100 : les planeswalkers** (`js/forge/cartes/forgePlaneswalkers.js`, `B`, `C`, `js/forge/regles/forgeControle.js`, `js/forge/regles/forgeRedemarrage.js`, `js/forge/regles/forgeManaRestreint.js`, et des retouches). Soixante planeswalkers de plus
sur soixante-douze, dont les vingt-trois d'EDHREC : ils sont tous lus entièrement ; 6 753 → 6 791 cartes complètes d'EDHREC, 29 620 → 29 790 sur les 34 482 scripts de Forge. Chaque carte avait
sa phrase ; ce qui revient plusieurs fois :
- **Un bug de fond.** Une capacité de loyauté qui ajoute du mana (`AB$ Mana | Planeswalker$ True` : Chandra, Jaya Ballard, Domri) était lue comme une capacité de *mana* — une source gratuite,
  sans coût de loyauté. C'est une capacité qui passe par la pile (`js/forge/forgeDefinition.js`). Son mana, quand il est restreint (« only to cast instant or sorcery spells ») ou qu'il porte une faveur
  (riot, Domri ; « when you spend this mana to cast an Aura spell », The Unluckiest Planeswalker), va dans `J.poolR` (`js/forge/regles/forgeManaRestreint.js`) : il se mêle à la réserve le temps d'un
  paiement qui le permet, y passe en premier, et ce qui reste revient à sa liste.
- **Les marqueurs de loyauté**, posés ou retirés par le coût (`marqueur` / `marqueurRetire`), que `CounterAddedOnce` / `CounterRemovedOnce` écoutent (B.O.B., Chandra, Fire Artisan) ; un
  marqueur de **bouclier** remplace une destruction ou des dégâts ; des marqueurs d'**argent** sur une carte exilée (Karn, Scion of Urza) ; un marqueur de mot-clé **au choix dans une liste** (Elspeth Resplendent).
- **Diriger un joueur** (`ControlPlayer` : Sorin Markov, Mindslaver) : pendant son tour, `question()` pose à celui qui dirige les questions du joueur visé. **Recommencer la partie** (Karn Liberated) : tout
  retourne dans les bibliothèques, la source garde son identité pour que la suite de l'effet se résolve, les cartes exilées avec elle reviennent sur le champ. **Gauche ou droite** (Aminatou, Teyo) : un sens autour
  de la table, pour faire tourner les permanents ou pour n'attaquer que le plus proche adversaire.
- **Des emblèmes qui s'activent** (Karn, Living Legacy ; Ob Nixilis of the Black Oath) : un objet de la zone de commandement dont la capacité se joue de là. **Attaquer en payant de la vie** (`CantAttackUnless | Cost$ PayLife<2>`,
  Sivitri) ; une capacité d'artefact moins chère (`ReduceCost | Type$ Ability`, Tezzeret, Betrayer of Flesh) ; ne pas défausser ni sacrifier sous l'effet d'un adversaire (`P.causeCtrl`, Tamiyo) ; payer de la vie remplacé
  par l'exil du dessus de sa bibliothèque (`payeVie()`, Ashiok, Wicked Manipulator).
- **Choisir** : un par type de permanent (`ChooseEach$`, Liliana, Dreadhorde General), parmi ce que contrôle le joueur de la boucle (`ControlledByPlayer$ Remembered`, The Eternal Wanderer, Professor Onyx), au hasard
  (`AtRandom$`, Freyalise), parmi des cartes désignées (`DefinedCards$`), un par sorte parmi le dessus (`DigMultiple`, Kiora), un jeton Jace (`Empower`) — et des cibles qu'un adversaire choisit.
- **Les petits compléments** : plusieurs pièces (`FlipCoin | Amount$`, Ral Zarek), le rebound donné à un sort de la pile (Narset Transcendent), `Nicol Bolas` et `Kasmina` qui ont les capacités de loyauté des autres, `The Aetherspark`,
  copier avec une autre loyauté (`SetLoyalty$`), `Perpetual` pour une force et une endurance (Freyalise), un crime commis ce tour, la première phase de combat (Zariel), les attaquants d'un déclenchement, des cartes
  face cachée de la force qu'on dit (Tezzeret, Cruel Machinist), quitter le champ c'est être exilé (Personal Decoy), Gideon Jura, Oko, Lord of the Fae (un planeswalker conjuré au hasard).
Restent douze planeswalkers, tous hors d'EDHREC : l'Alchemy et ses effets « perpétuels » sur une carte (Davriel, Garruk Wrath of the Wilds, Sarkhan Wanderer to Shiv, Teyo Aegis Adept, Tibalt ×2 — `Draft`, `Spellbook`),
les secteurs d'Unfinity (Space Beleren), `Casualty` d'un permanent (Ob Nixilis, the Adversary), le phasing d'un joueur (Teferi, Timeless Voyager), un nom choisi pour en copier une carte (Svega), un effet qui dure jusqu'à la fin du tour d'un autre joueur et se défait au nettoyage
(Rowan Kenrith) et les choix au hasard d'Urza, Academy Headmaster.
Deux corrections de passage : un Spirit Guide ne se paie plus de son propre mana en se lançant (la partie bouclait), et le sort qu'on lance n'est plus une source de sa propre main (`js/forge/regles/forgeManaB.js`).

**Lot F101 : les instants d'EDHREC** (`js/forge/cartes/forgeInstants.js` à `G`, et des retouches de `js/jeu/jeuActions.js`, `js/jeu/jeuLancer.js`, `js/jeu/jeuPartie.js`, `js/forge/forgeExecute.js`). Les cinquante-huit instants d'EDHREC qui ne se jouaient
pas entièrement se jouent tous ; 6 791 → 6 868 cartes complètes d'EDHREC (les autres cartes qui partagent leurs pièces suivent). Ce qui revient :
- **La pile.** `Count$ValidStack` (Mindbreak Trap : « any number of target spells » vaut le nombre de sorts présents) ; prendre le contrôle d'un sort (`ControlSpell`, Commandeer) ; contrecarrer tout ce que les adversaires ont
  sur la pile, capacités comprises (`Defined$ ValidStack …`, Glen Elendra's Answer) ; se souvenir du sort contrecarré (`RememberForCounter`) et du mana qu'il a coûté (Mana Sculpt) ; n'être incontrecarrable que contre
  certaines couleurs (`ValidCause$`, Autumn's Veil, lue dans `P.causeContre`) ; copier un sort de permanent, qui devient un jeton à la résolution (Double Major, `NonLegendary`) ; empêcher les dégâts d'un sort visé (Dromoka's Command,
  une marque `prevPar` sur l'objet de la pile).
- **Les cibles.** `TargetsWithControllerProperty$ cmcLECardsInGraveyard` (Drown in the Loch, jugé dans `ciblesLegales()` : le lancement le sait) ; `TargetsWithEqualToughness` (V.A.T.S.) ; deux créatures qui partagent un type
  (Unbury) ; le filtre `blockedValidThisTurn` (You Cannot Pass!, l'historique des blocages du tour) et `greatestPowerControlledBy…` (Consumed by Greed, Olórin's Searing Light) ; `TargetedByTarget$Valid` et la réduction
  « relative » d'après ce que la cible vise (Not of This World : gratuit si le sort adverse vise une créature de force 7 — `reductionPossible()` le dit au moment de juger si on peut le lancer).
- **X annoncé avant les cibles.** Quand un sort porte `Announce$` et compte ses cibles en X (Waterbender's Restoration : exactement X ; March of Swirling Mist : jusqu'à X), X se choisit avant elles (`s.xAnnonce`, `js/forge/cartes/forgeInstantsG.js`).
  March propose aussi, pour chaque nombre de cartes bleues qu'on peut exiler de sa main, une façon de le lancer (`exileN`), deux mana de moins par carte. Disrupting Shoal : une variante par valeur de mana que la main offre
  (`altX3`), dont le nom porte X, que `lanceSort()` reprend. **Cleave** (Winged Portent) : un second sort sur la même carte (`def.cleave`), proposé comme variante.
- **Les coûts.** `Behold` / `RevealOrChoose` retiennent la plus grande force montrée (Dragon's Fire), et `Count$OptionalGenericCostPaid.A.B` lit si le coût facultatif a été payé (Dispelling Exhale) ; `GainLife<3/Player.Opponent>`
  (Invigorate) ; un coût `UnlessCost$ XX` double (Thassa's Intervention) ; une réduction de **mana de couleur** (`ReduceCost | Color$`, Even the Score) ; `ConditionManaSpent$ W` (Batwing Brume) ; `ConditionPhases$ Main1,Main2`
  (l'« addendum » d'Unbreakable Formation) ; l'état du lancement relevé au moment de lancer (`s.lanceeEn.forces`, Lifestream's Blessing).
- **Mémoires et marqueurs.** `Proliferate | RememberPut` puis `Phases | AnyNumber` (Ripples of Potential) ; les créatures qui ont convoqué le sort (`Convoked`, Lethal Scheme : `o.convoquees`) ; des jetons « d'origine » et un
  déclencheur réflexe répété (Faebloom Trick, `TriggerAmount`) ; `ChooseNumber | Random` et `DigUntil | ImprintRevealed` (Tibalt's Trickery) ; `AddOrRemoveCounter` (Clockspinning, la suspension comprise) ; un marqueur d'une
  sorte sur chacune des autres créatures (Contractual Safeguard) ; `ChangeZoneAll | RememberLKI` et `AtEOT$ YourExileUpkeep` (Olórin's Searing Light, Rally the Ancestors) ; la suspension donnée par un sort (Delay).
- **Tours, déclarations, votes.** Un tour en plus qui porte un déclencheur retardé (Final Fortune : `toursEnPlus` garde un objet, `demarreTourEnPlus()`) ; celui qui lance Master Warcraft répond aux questions « attaquants » et
  « bloqueurs » ; celui qui lance Illusion of Choice vote pour tous. **Vie** : `CantLoseLife` (Everybody Lives!). Hellish Rebuke : un permanent adverse qui blesse le lanceur est sacrifié et son contrôleur perd 2 points de vie.
  Storyweave : les prochains « enchantement créature » du tour entrent avec deux marqueurs, une fois (`P.entreesPlus`). Power Sink : `TapAll | Defined$`, `DrainMana`.
- **Une correction de fond.** `TargetedPlayer$Valid Artifact.YouCtrl` se lisait du côté du joueur qui lance ; « you » est le joueur visé (Curious Herd). Un `P.rng()` mal appelé (choix d'un nom au hasard) lève maintenant
  `entierHasard()`. Un tour en plus avec `SkipUntap` (Savor the Moment) reste accepté.
Limites : Waterbend ne se paie qu'en mana (on ne tape pas d'artefact ni de créature pour y aider) ; Master Warcraft et Illusion of Choice font répondre le lanceur, mais un automate répond avec ses propres yeux, non ceux du joueur
qu'il dirige ; Critical Hit lit tout jet de dé comme naturel (le moteur ne modifie aucun jet) ; une capacité sur la pile n'est pas une cible que le moteur propose (Not of This World ne contrecarre que des sorts).

**Lot F102 : le copieur Dominion Saboteur et quatre gestes de la table** (`js/forge/regles/forgeClones.js`, `js/forge/regles/forgeManaRestreintB.js`, `js/jeu/jeuManaChoix.js`, `js/jeu/jeuRevelations.js`, `js/table/tableAnnuler.js`).
- **Dominion Saboteur** : `Clone | RememberCloneOrigin` retient le modèle copié, `PutCounter | CounterType$ EachFromSource` pose sur le clone un marqueur de chaque sorte, autant que le modèle en porte ;
  la copie n'est pas légendaire (`NonLegendary`).
- **Du mana restreint, engagé à la main** (Herd Heirloom). Au paiement manuel, une source n'était proposée que si elle payait quelque chose de précis ; le mana restreint ne se juge qu'au sort qu'il paie, qu'on ne connaît
  pas en engageant. Ces sources sont proposées à part (`actionsManaRestreint()`) : l'action engage le permanent et verse son mana dans `J.poolR`, d'où seul un sort permis le tire. La réserve (`reserveHTML()`) le montre
  à part, avec ce qu'il paie.
- **Choisir quel mana paie le générique.** Quand la réserve ordinaire offre un vrai choix — plus de mana qu'il n'en faut pour le générique, de plus d'une couleur —, un siège humain se voit poser la question
  (`choisitManaPaye()`, q = `modes`, une unité de mana par choix) avant de lancer un sort ou d'activer une capacité ; la réponse est retenue dans `J.prefGen`, que `debite()` (js/jeu/jeuMana.js) honore avant le solveur.
  Un siège automatique ne la voit jamais ; le mana que paieraient des sources encore dégagées reste affaire du paiement à la main.
- **Montrer toutes les cartes révélées** (Sanar, Etali). `DigUntil` et `Dig` notent ce qu'ils révèlent (`noteRevelation()`, `P.revelees`, valable pour la résolution en cours) ; le choix de cartes qui en touche une
  (`choisitCartes()`) et la question « le faire ? » d'un effet optionnel emportent la liste (`extra.revelees`), suivie à travers les déplacements (`suit()`). L'interface montre toutes les cartes, grise celles qu'on ne
  peut pas prendre (`tGrise`). Limite : un choix à un seul candidat obligatoire se fait sans question, donc sans cette liste ; les révélations d'un adversaire ne sont montrées que dans une question qu'on se voit poser.
- **Annuler.** Le moteur étant déterministe, `annuleTable()` rejoue la partie avec les réponses qui précèdent la dernière de ce siège (`TABLE.points`, relevés par `recoitReponse()`) ; le bouton « ↶ Annuler », dans l'entête à côté de « Journal », paraît quand une
  question attend le joueur et qu'aucun autre humain ne joue à la table. Les automates sont refaits avec un agent neuf : ils peuvent jouer autrement qu'avant.

**Correctif : les Umbra** (`js/forge/cartes/forgeInstantsE.js`). `AffectedDefined$ AttachedBy Self`, qu'écrivent une cinquantaine de cartes (Snake Umbra, Hyena Umbra…), n'était pas une désignation que le moteur sût lire : la
statique n'atteignait personne, et l'aura passait pour complète sans rien faire — ni +1/+1, ni capacité accordée. Elle désigne maintenant la créature à laquelle la source est attachée.

**Lot F103 : ce que la couverture disait complet sans l'être** (`js/forge/lecture/forgeFiltresE.js`, `js/forge/forgeCouverture.js`, et des retouches de `js/jeu/jeuEtat.js`, `js/jeu/jeuActions.js`, `js/jeu/jeuPile.js`, `js/jeu/jeuCoutsB.js`, `js/jeu/jeuFaces.js`, `js/jeu/jeuDeclencheurs.js`, `js/forge/regles/forgeDeclencheurs.js`, `js/forge/regles/forgeStatiquesB.js`, `js/forge/regles/forgeStatiquesD.js`). Les Umbra
l'ont montré : une désignation ou un filtre inconnu ne laisse rien passer, et la carte qui s'en sert passait pour complète sans rien faire. La couverture ne lisait pas toutes les clés où ils se glissent ; elle lit
désormais `AffectedDefined$`, `ConditionDefined$`, `ChooseFromDefined$`, `Object$`, `PresentDefined$` (désignations), `Valid$`, `ConditionPresent$`, `ValidCause$`, et `Choices$` quand ce n'est pas une liste de SVars (filtres).
Cet audit a retrouvé cent vingt cartes « complètes » à tort ; la plupart sont maintenant lues pour de bon, les autres sont honnêtement partielles :
- **Ce qui s'est passé ce tour** : `DrawnThisTurn` (Sylvan Library : la carte piochée se souvient de son tour, `o.piocheTour`), `blockedThisTurn`, `SaddledThisTurn` (l'équipage retient qui l'a payé),
  `sneaked`, `spectacle`, `firstTurnControlled`, `ManaSpent EQ0` (Nix), `CastSa Spell.OppCtrl|Warp|Mayhem`.
- **Les extrêmes** : `leastPower`, `leastToughness`, `…ControlledByOpponent` (Penregon Besieged), `greatestCMC_…ControlledByRemembered` (Summon: Valefor, Discovery), `greatestRememberedCMC` (Cait),
  `yardGreatestPower` ; pour les joueurs, `withMostLife` (The Black Gate), `withLowestLife` (Loxodon Peacekeeper), `lifeEQX`, `OpponentOf Remembered`.
- **Le lot d'un déclencheur « one or more »** : `TriggeredCards` et `TriggeredSources` (Colossal Grave-Reaver, Twilight Diviner, Zurgo and Ojutai) — la collecte garde tous les évènements du lot
  (`P._evtsLot`), et chaque déclenchement retient ceux qui le satisfont (`e.lotIds`).
- **Ce que le coût a payé** : `Collected` (cartes exilées pour collecter des indices), `Discarded`, `Returned`, `Tapped` (`P.coutPaye`, `ctx.engages`) ; `TopThirdOfLibrary` (Assemble the Team).
- **Parenté** : `sharesControllerWith`, `sharesCardTypeWith …`, `sharesNameWith Battlefield|ThisTurnCast`, `doesNotShareNameWith Remembered`, `SharesColorWith ChosenCard|Imprinted|Valid …`, `IsTargeting …`,
  `CanBeEnchantedBy`, `CanBeSacrificedBy`, `targetedBy`, `AllColors`, `hasANonBasicLandType`, `withSuspend`, `DoubleFaced`.
- **Une protection au choix** : l'incolore (Giver of Runes) et un type de carte (Pippin) s'ajoutent aux couleurs.
- **Karn's Sylex** : « can't pay life… that aren't mana abilities » — une capacité de mana peut encore payer de la vie. **Waterbend {X}** : le coût additionnel `X` se perdait (`hausseDeCout()`), le sort partait avec X = 0.
- **Une erreur de ma façon, défaite** : au lot F101 j'avais déclaré `ValidCause` connu partout pour qu'Autumn's Veil passe ; les remplacements `Moved` et les déclencheurs `Discarded` de plusieurs cartes
  (Ajani's Last Stand, Uphill Battle…) passaient alors pour complets. Il n'est connu que de `Counter` ; `Moved.ValidCause` reste borné à ses deux valeurs lues.
Restent honnêtement partiels : `An Unearthly Child` (compagnon du Docteur), `Protective Sphere` (la couleur de l'activation), `Silumgar Scavenger` (exploité), `Uphill Battle`, `Jorn, God of Winter` (une cause de déplacement).

**Correctif F104 : les quantités lues sur le sort lancé** (`js/forge/lecture/forgeFiltresE.js`, `js/forge/lecture/forgeExprB.js`, `js/forge/forgeCouverture.js`). Wistfulness (et Vibrance, Emptiness, Catharsis, Deceit : les Incarnations d'Évoque) ne faisaient rien à l'entrée,
bien que le mana exigé fût payé. Trois causes mêlées : la condition `CastSA>Count$Adamant_2.Green.2.0` (une quantité lue sur le *sort lancé*) n'était lue de personne — le préfixe `CastSA>` la faisait passer entre les
mailles de la couverture, qui l'estimait sans expression ; `Adamant_2` demandait toujours trois mana au lieu de deux (`Adamant` sans nombre : trois) ; et `Adamant.Colorless` n'existait pas. Maintenant :
- **`CastSA>Count$…`, `CastSA>Collected$Amount`, `CastSA>Returned|Discarded$CardManaCost`** se lisent sur le lancement que le permanent garde (`o.lance` : mana dépensé, cartes exilées pour collecter des indices, cartes
  renvoyées ou défaussées par le coût). Dralnu's Pet entre ainsi avec autant de marqueurs que la valeur de mana de la créature défaussée au coût de kicker.
- **`Spawner>Sacrificed$CardPower`, `Spawner>TriggeredCard$…`** : la quantité d'un déclencheur réflexe ou retardé se lit dans le contexte de la capacité qui l'a créé (Heart-Piercer Manticore, Bolg of the North, Nine-Lives
  Familiar). Le coût « sacrifier une créature » garde son instantané (`P.coutPaye.sacrifies`) ; un `ImmediateTrigger` et un `DelayedTrigger` emportent `spawner`.
- **La couverture** lit le préfixe `Préfixe>` d'une expression : trois cartes qui passaient pour complètes sans l'être sont apparues, puis sont lues pour de bon.

**Précision : une capacité sans cible légale se dit** (`js/jeu/jeuPile.js`). Gladiolus Amicitia, quand il va chercher un terrain à l'entrée, déclenche bien son *landfall* sur ce terrain — mais « another target creature you control » demande une autre créature : seul, le déclencheur n'a
aucune cible légale et est retiré de la pile, comme le veulent les règles. Le moteur le faisait sans rien dire, d'où l'impression qu'il ne se déclenchait pas : le journal écrit maintenant « aucune cible légale, la capacité déclenchée est retirée ».

**Lot F105 : les rituels d'EDHREC** (`js/forge/cartes/forgeRituels.js`, `js/forge/cartes/forgeRituelsB.js`, et des retouches de `js/forge/lecture/forgeExpr.js`, `js/forge/lecture/forgeValide.js`, `js/forge/regles/forgeEffetsE.js`, `js/jeu/jeuHistorique.js`, `js/forge/motsCles/forgeMotsCles.js`, `js/forge/cartes/forgeInstants.js`, `js/forge/cartes/forgeInstantsG.js`, `js/forge/regles/forgeCoutsC.js`, `js/jeu/jeuActions.js`, `js/forge/forgeCouverture.js`). Des 63 rituels que le moteur ne jouait pas entièrement, 39 le sont maintenant ; d'autres cartes en profitent au passage (le banc mesure 97 cartes complètes de plus sur l'ensemble des scripts, 42 sur EDHREC). Ce qu'il a fallu apprendre :
- **Des cibles qui dépendent de X ou les unes des autres** : `TargetsWithDifferentCMC` (Agadeem's Awakening : des valeurs toutes différentes, au plus X), `TargetsWithDifferentNames`, `MaxTotalTargetPower` (Reunion of the House : dix de force au total).
  X est annoncé avant les cibles (`s.xAnnonce`), et le seuil `cmcLEX` le lit ; l'IA prend X au plus grand, sauf pour un nombre exact de cibles.
- **Ce que le coût a payé** : `Discarded$Valid` (Grab the Prize), `Sacrificed$Amount` (Devouring Greed) ; un sort lancé de l'exil à son coût de présage (`Count$Foretold`, Haunting Voyage) ; `MayFlashCost` : lancer comme avec la célérité en payant un coût de plus, à la vitesse d'un éphémère seulement
  (Tegwyll's Scouring) ; un rappel dont le coût s'engage ou montre (`Flashback` avec `tapXType`…) ; `CastWithFlash | ValidSA$ Spell.XCostLE3` (Silver Scrutiny : hors de la vitesse d'un rituel, X ne passe pas trois).
- **Les joueurs** : désignés par ce qu'ils contrôlent (`Player.controlsA,controlsB`, Fade from History), la valeur la plus haute parmi eux (`PlayerCountPlayers$HighestCardsInHand`, `HighestValid …`), ceux qui sont adversaires parmi les contrôleurs des cartes retenues,
  les joueurs à la moitié de leur vie de départ (Game Over), la vie et la main du joueur de la boucle (Pox Plague), l'échange de vie avec la différence retenue (Profane Transfusion), les commandants lancés depuis leur zone (Commander's Insight), `ParentTargetedController` (Season of the Burrow).
- **Boucles et votes** : `RepeatEach | RepeatTargeted`, le vote de cartes (`VoteCard`, Council's Judgment), `ChangeZoneAll | Defined$ Player.IsRemembered` — Molten Psyche ne mélangeait la main de personne : le filtre de propriétaire n'était jamais accolé au type (`Card.RememberedPlayerOwn`, pas `Card+…`).
- **Les saisons** : les modes à « pattes » (`Pawprint`), cinq au total, choisis l'un après l'autre jusqu'à ce que le budget soit épuisé ou que le joueur s'arrête (Season of Gathering, Season of the Burrow).
- **Ce qui s'est passé avant** : le tour d'avant (`P.histPrec` : Command the Stage), ce qui a quitté le champ ce tour (Tale of Momo), les terrains qui ne se dégagent pas à la prochaine étape (Bontu's Last Reckoning, `terrainsGeles`), un second lancement du même nom (`J.lancesNom` : Approach of the Second Sun gagne
  la partie au deuxième lancement depuis la main) ; le sort qui se résout compte encore parmi `ValidStack` pour lui-même.
- **Une régression que la mesure a révélée** : `expressionsDe` ne suivait pas `SVar$Nom` (la quantité d'une autre SVar), ce qui laissait passer sans lecture six cartes tenues pour complètes ; elle le suit désormais, et ces six sont jouables (les expressions manquantes sont écrites).

Restaient injouables à ce lot, et se lisent depuis : les Attractions (Step Right Up), Planeswalk et le chaos (Path of the Pyromancer), `Beam me up` (Federation Resupply), `Demonstrate`, `Overload`, `Replicate`, `Escalate` avec un coût d'engagement, `Forecast`, les choix secrets
(`Secretly` : Wheel of Misfortune, Prisoner's Dilemma), `AssignGroup` (Khorvath's Fury, Pir's Whim), le vote avec plusieurs voix (Mob Verdict, Expropriate), `ChangeText` (New Blood), `Prowl` et `Bloodthirst`, le mot-clé `decayed`, le coût « payer la moitié de sa vie » payé par n'importe quel joueur
(Temporal Extortion) et celui qui choisit un type de créature (Celestial Reunion). Aucun n'est cher à écrire seul ; aucun ne vaut ce que coûte un mécanisme de plus pour une carte.

**Lot F106 : les artefacts d'EDHREC** (`js/forge/cartes/forgeArtefacts.js`, `js/forge/cartes/forgeArtefactsB.js`, et des retouches de `js/forge/cartes/forgeRituelsB.js`, `js/forge/cartes/forgeInstants.js`, `js/forge/regles/forgeStatiques.js`, `js/forge/regles/forgeInterdits.js`, `js/jeu/jeuVariantes.js`). Des 68 artefacts que le moteur ne jouait pas entièrement, 21 le sont maintenant,
et les 47 autres ne sont pas oubliés : chacun demande un mécanisme à lui seul (voir plus bas). Ce qui a été appris, carte par carte :
- **Whip of Erebos** : `Animate | LeaveBattlefield$ Exile` — la créature revenue s'exile si elle quitte le champ (`o.exilSiQuitte`, déjà lu par `destinationRemplacee`) ; `sVars` n'est qu'un indice pour l'IA (Vorpal Sword aussi).
- **Teferi's Puzzle Box** : `ChangeZoneAll | DefinedPlayer` ne déplace que les cartes du joueur désigné (le joueur du déclencheur), le temps du déplacement ; la main entière part sous la bibliothèque, puis autant de cartes sont piochées.
- **The Skullspore Nexus** : `TriggerObjectsCards$CardPower`, la force totale du lot de créatures mortes ensemble (le lot que `noteLotDeclencheur` garde, js/forge/lecture/forgeFiltresE.js).
- **Aligned Hedron Network** : `ChangeZoneAll | Duration$ UntilHostLeavesPlay` — ce qui est exilé revient quand la source part ; si elle est déjà partie, rien n'est exilé.
- **Sarevok's Tome** (`Count$Initiative.2.1`), **Hope of Ghirapur** (le joueur blessé en combat par cette source), **Iron Mastiff** (`HasPropertyDefending` : les joueurs qui font face à un attaquant), **Darksteel Angel** (`CantPutCounter`, lu par `poseMarqueurs`), **Tangle Wire** (`Tap | Tapper`, sans effet de jeu).
- **Norn's Annex** : la taxe d'attaque `{W/P}` par attaquant — du mana blanc si l'on en a, sinon deux points de vie, au choix de celui qui attaque ; sans paiement, la créature n'attaque pas.
- **Trinisphere** : `SetCost | RaiseTo` — un sort coûte au moins trois mana tant que l'artefact est dégagé (le générique complète). Un sort à X compte X pour zéro, comme dans la règle.
- **Darksteel Monolith** : `MayPlayAltManaCost$ 0` d'une carte de la main — elle se lance pour {0} une fois par tour ; la mécanique des permissions le tenait déjà, seule la lecture de la statique le refusait.
- **Wedding Ring** (`controlsArtifact.namedWedding Ring`), **Blitzball Stadium** (`Count$DifferentCounterKinds`), **Bounty Board** (`Player.OpponentOf TriggeredCardController`), **Zenith Chronicler** (`NonTriggeredCardController`), **Unidentified Hovership** (`Player.HasCardsInExile_…_GE1`) : des joueurs ou des quantités désignés par rapport à une carte du déclencheur.
- **Rammas Echor** : l'exaltation accordée pour le tour (`PumpAll | KW$ Exalted`) — le déclencheur de l'exaltation est compilé une fois, puis posé sur chaque créature visée.
- **Weathered Sentinels** : un défenseur n'attaque que les joueurs qui nous ont attaqués à leur dernier tour (`CanAttackDefender | ValidAttacked`) ; on relève, par joueur, qui il a attaqué à son tour et à celui d'avant.
- **`Count$ValidStack` compte le sort qui se résout** : il n'est déjà plus dans la pile, et `Card.Self` ne le trouvait plus (c'est ce qui empêchait Approach of the Second Sun de gagner la partie, lot F105).

Restaient injouables ou partiels à ce lot, et se lisent depuis : le mana noté ou dépensé (Jade Orb of Dragonkind, Jeweled Amulet, Doubling Cube, Coin of Mastery, Thousand Moons Smithy), les remplacements de copie ou de jeton (Twinning Staff, Mirrormind Crown), `Moved` avec `Prevent` ou `Discard`
(Grafdigger's Cage, Library of Leng), les changements de contrôle et de combattants (Coveted Jewel, Gustha's Scepter, Misleading Signpost, Midnight Crusader Shuttle), les mots-clés accordés qui se déclenchent à la mort (Cauldron of Souls : persist), les dés (Celebr-8000), les clones à choix (Brudiclad),
les véhicules et leur équipage (Mechtitan Core, Luxurious Locomotive, Mighty Servant of Leuk-o, Mindlink Mech), les verrous de mana de Damping Sphere, un coût qui se lit dans une SVar (Draco) et les métamorphoses (Ratchet, The Irencrag, Skrelv).

**Lot F107 : les derniers rituels d'EDHREC** (`js/forge/cartes/forgeRituelsC.js` à `js/forge/cartes/forgeRituelsF.js`, et des retouches de `js/forge/motsCles/forgeMotsCles.js`, `js/jeu/jeuActions.js`). Les 26 rituels qui restaient sont désormais tous lus entièrement par le moteur — avec, pour quelques-uns, une
simplification assumée (en dernier). Ce qu'il a fallu écrire :
- **Voter, assigner, choisir en secret** (`js/forge/cartes/forgeRituelsD.js`). Chaque joueur répond à son tour ; le « secret » n'est qu'un affichage, car aucune réponse ne dépend d'une autre. `Vote | EachVote` (Expropriate : chaque voix joue son choix, le votant en mémoire),
  `Vote | VotePlayer` (Mob Verdict : voter pour un autre joueur, puis `RepeatEach | AmountFromVotes` joue le nombre de voix reçues dans la SVar `Votes`), `ChooseNumber | Secretly | Highest | NotLowest` (Wheel of Misfortune), `AssignGroup`
  (Khorvath's Fury, Pir's Whim : le lanceur dit ami ou ennemi pour chaque joueur, le premier choix de `Choices` est celui des amis), `RepeatEach | ClearRememberedBeforeLoop`, `GenericChoice | Secretly` et les joueurs « notés » (`Bookkeeping | NoteCardsFor`,
  Prisoner's Dilemma), `DamageAll | ValidPlayers$ Remembered`, et `UnlessCost$ LifeTotalHalfUp` (Temporal Extortion : n'importe quel joueur peut payer la moitié de sa vie, arrondie au-dessus, pour la faire contrecarrer ; l'IA répond non par défaut).
- **Des mots-clés qui changent le coût** (`js/forge/cartes/forgeRituelsE.js`). `Escalate` et `Replicate` payés en engageant des créatures (`tapXType`), `Forecast` (une capacité qui s'active de la main, à son entretien, une fois par tour : Skyscribing), `Demonstrate` (copier le sort ; si on le fait, un adversaire
  choisi en copie un aussi), `Prowl` (la variante n'existe que si une créature du même type a blessé un adversaire en combat ce tour) et `Count$BloodthirstAmount`, `Decayed` (ne bloque pas, se sacrifie à la fin du combat où elle a attaqué ; accordée par `Pump` ou imprimée),
  `PutCounter | RememberPut` (Overload de Fangs of Kalonia et de Spectacular Showdown : l'Overload lui-même était déjà recompilé par `js/forge/motsCles/forgeMotsClesE.js`, il ne manquait que de retenir les créatures touchées).
- **Les derniers choix** (`js/forge/cartes/forgeRituelsF.js`). Secret of Bloodbending : `ControlPlayer | Combat` — diriger un adversaire pendant son prochain combat, ou tout son tour si le coût facultatif est payé (`Condition$ OptionalCost` avec `ConditionOptionalPaid`), `P.controles` portant
  désormais un drapeau `combat` ; Celestial Reunion : « choose a creature type and behold two » comme coût facultatif (`ChooseCreatureType`, le type se lit ensuite par `ChosenType`) ; Green Sun's Twilight : `DigMultiple | ChangeLater` (révéler, choisir sans déplacer, retenir, imprimer le reste), `DestAltSVarCompare` et `RandomOrder` ;
  Mythos of Snapdax : `ChooseCard | ChooseEach` et `ConditionManaNotSpent` ; New Blood : `ChangeText`.
- **Petites pièces** (`js/forge/cartes/forgeRituelsC.js`). `Beam me up` (un rappel qui renvoie une créature en main), `SetState | TurnFaceDown` (Illithid Harvester : 2/2 Horreur face cachée), `Play | CopyCard` avec `Amount$ All` (Psionic Ritual), `PutCounter | ChoiceOptional` (Finality), et — faute de pioche d'attractions ou de deck de plans —
  `OpenAttraction`, `Planeswalk`, `ChaosEnsues` qui le disent au journal et ne font rien d'autre.

Les simplifications : **New Blood** remplace le mot du type choisi partout dans la définition recopiée de la créature (types, filtres des capacités), pas dans l'oracle qu'on lit à l'écran. **Step Right Up** et **Path of the Pyromancer** jouent leur part sans attractions ni plans :
c'est la règle quand on n'a pas de pioche d'attractions ou de deck de plans, et le moteur n'en tient aucun. **Skyscribing** : le sort lui-même et sa prévision de la main sont joués ; la révélation de la carte que la prévision demande est sans objet (la main n'est cachée à personne dans l'atelier).

**Lot F108 : les derniers artefacts d'EDHREC** (`js/forge/cartes/forgeArtefactsC.js` à `js/forge/cartes/forgeArtefactsJ.js`, et des retouches de `js/forge/cartes/forgeInstantsD.js`, `js/forge/regles/forgeStatiques.js`, `js/forge/cartes/forgeRituelsB.js`, `js/forge/cartes/forgeRituelsC.js`, `js/jeu/jeuMana.js`, `js/jeu/jeuActions.js`, `js/jeu/jeuPile.js`, `js/jeu/jeuOpsA.js`, `js/jeu/jeuCoutsX.js`, `js/jeu/jeuDeclencheurs.js`). Les 49 artefacts qui restaient sont tous lus entièrement. Un mécanisme chacun, par fichier :
- **Petites pièces** (`C`). `PutCounter | RandomType | UniqueType` (Crystalline Giant), le coût d'une SVar (Draco : `coutUnless()` lit tout nom), `Mode$ Devotion` (Altar of the Pantheon), `UntapAll` (The Millennium Calendar : les marqueurs « time » sur le champ sont des marqueurs ordinaires, `forgeInstantsD.js` ne les prenait que sur une carte exilée), `GameLoss | ReplaceWith` (The Golden Throne : exiler la source, vie à 1),
  `Animate | Name` (The Irencrag devient Everflame, équipement légendaire à 3).
- **L'équipage** (`D`). `TapPowerValue` (Interface Ace équipe par sa solidité, Hotshot Mechanic avec deux de plus), `BecomesCrewed` (la première fois du tour, le nombre exact d'équipiers : Mighty Servant of Leuk-o), `TriggeredCrew` et l'évènement lisible quand on choisit les cibles d'une capacité déclenchée (`P.evtCible` : Mindlink Mech), `Count$CrewSize` et `Crew:N:ActivationLimit$ 1`.
- **Le mana** (`E`). Le mana d'une source qui change le sort (Jade Orb of Dragonkind : un marqueur et le mauvais œil jusqu'au prochain tour ; Coin of Mastery : un marqueur par mana d'artefact, d'après `lance.manaDe`), `Spell.ManaFromCard.StrictlySelf` (Thousand Moons Smithy, Brass's Tunnel-Grinder), `ManaRestriction` (Myr Superion : seules les sources voulues paient ; le mana déjà flottant n'est pas jugé),
  les capacités de mana « spéciales » qui passent par la pile — noter la couleur dépensée (Jeweled Amulet), doubler la réserve (Doubling Cube) —, `Ripple` (Thrumming Stone), « you descended », deux couleurs choisies (Tablet of the Guilds), `HasXManaCost` (Brass Infiniscope), le mana qui dure tout le tour (`PersistentMana`, Birgi).
- **Des cartes qui changent de règle** (`F`). `Animate | Replacements` (Realmbreaker : un terrain volé s'exile s'il part ; The Book of Exalted Deeds : « you can't lose the game »), l'embaumement donné à une carte du cimetière (Cursecloth Wrappings), `Persist` accordé pour le tour (Cauldron of Souls), `Dig | FaceDown | GainControl` (Cybership), les créatures de Grimoire of the Dead qui reviennent Zombies noirs.
- **L'équipement** (`G`). `blockingValid` (Sting), `Unattach` en coût (Sunforger), `Unattached` et `TriggeredObjectLKICopy` (Grafted Exoskeleton : la créature est sacrifiée quand l'équipement se rattache ailleurs ou quitte le champ), `ChangesController` (Gustha's Scepter), toxique et « hexproof from » une couleur choisie (Skrelv).
- **Dés, jetons, début de tour** (`H`). `RollDice | SubsForEach | NoteDoubles` (Celebr-8000), `sharesCreatureTypeWithAll Tapped` (Cryptic Gateway), `TurnBegin` (Planetarium of Wan Shi Tong), `Clone | CloneTarget` (Brudiclad), une carte exilée qui reçoit un déclencheur et des marqueurs (Cosima : `o.animeExil`, lu par `capacitesDe()` et `sourcesHorsChamp()`).
- **Le combat** (`I`). `AttackerUnblockedOnce` (Coveted Jewel), `ChangeCombatants` (Misleading Signpost : l'attaquant change de cible ; Midnight Crusader Shuttle : une créature volée entre au combat), `VillainousChoice`, `GainControl | Choices`.
- **Les remplacements** (`J`). `Moved | Prevent` (Grafdigger's Cage), la défausse remplacée par la bibliothèque (Library of Leng), `CopySpell` (Twinning Staff : une copie de plus par lot de copies — tempête, réplication, copie d'un sort), `CreateToken | Layer$ Copy` (Mirrormind Crown), `ProduceMana` et `RaiseCost | Relative` (Damping Sphere), les cartes exilées en payant rendues quand le jeton part (Mechtitan Core), `More Than Meets the Eye` et `Living metal` (Ratchet).

Les écarts : **Library of Leng** propose de remettre la carte au dessus après la défausse (les déclencheurs de la défausse ont donc déjà eu lieu). **Myr Superion** ne juge pas le mana qui flotte déjà dans la réserve. **Damping Sphere** ne change que le mana produit par le paiement automatique, pas celui qu'un joueur tire d'un terrain à la main. **Twinning Staff** compte un lot par mot-clé ou par effet de copie, jamais par copie isolée.
**Market Gnome** : son second déclencheur (exilé pendant un « craft ») ne sert à rien, le moteur n'a pas de carte jouable qui lance un craft. **Birgi** : la statique des « boast » ne change rien, le moteur n'a pas de capacité de ce genre ; son mana persistant, lui, joue.

**Lot F109 : les enchantements d'EDHREC** (`js/forge/cartes/forgeEnchantements.js` à `js/forge/cartes/forgeEnchantementsH.js`, `js/forge/regles/forgeBlocMultiple.js`, `js/forge/regles/forgeDephasage.js`, et des retouches de `js/forge/regles/forgeStatiques.js`, `js/forge/regles/forgeEffetsE.js`, `js/forge/cartes/forgeRituels.js`, `js/forge/cartes/forgeRituelsD.js`, `js/forge/regles/forgeCopies.js`, `js/forge/regles/forgeDurees.js`, `js/forge/lecture/forgeExpr.js`, `js/forge/regles/forgeManaB.js`, `js/forge/regles/forgeDes.js`, `js/jeu/jeuCombat.js`, `js/jeu/jeuCouches.js`, `js/jeu/jeuCaracteristiques.js`, `js/jeu/jeuLancer.js`, `js/jeu/jeuOpsB.js`, `js/jeu/jeuFaces.js`). Les 66 enchantements qui n'étaient pas complets sont tous lus entièrement : les 905 enchantements d'EDHREC le sont. Un mécanisme chacun, par fichier :
- **Petites pièces et sagas** (`forgeEnchantements.js`, `B`). Jouer depuis plusieurs zones dont le commandement (Dracogenesis, As Foretold), `WitherDamage` (Everlasting Torment), les Cas (`Solved`, `IsSolved`), `TapAll`, `Read ahead` (la saga commence au chapitre choisi : `chapitreInitial()`), le dernier chapitre qui se déclenche (`AbilityTriggered`), les marqueurs de radiation, `Recruit`, `Vote | UpTo`.
- **Des effets au détail** (`C`). Un Dragon de chaque couleur (`PutCounter | ForColor`), les dégâts de trop (`ExcessDamage`), `MayFlashSac` (Necromancy : lancée hors rituel, la créature ranimée est sacrifiée au nettoyage), une carte exilée jouable sous condition (Monk Class), `Exiled$CardManaCost` (Food Chain), `DisableTriggers` (Nowhere to Run).
- **Filtres et déclencheurs** (`D`). `sharesCreatureTypeWith Valid …` (Descendants' Path), `attacking TriggeredAttackedTarget` et `attacking Valid Planeswalker.OppCtrl` (Echoing Assault, Roar of Resistance), `Destroyed` avec le contrôleur de ce qui détruit (`TriggeredCauser`, Karmic Justice), `DungeonCompleted` (Loot Dispute), `SpellCast | IsSingleTarget` (Vesuvan Duplimancy), `SetState | Choices` (Ugin's Mastery), des copies de jetons de noms différents (Battle for Bretagard), la statique `CantBeActivated` depuis un cimetière (Ashes of the Abhorrent).
- **Des effets de plus** (`E`). `Effect | ImprintOnHost` (Furious Rise : le nouvel effet remplace l'ancien, seule la dernière carte exilée reste jouable), le mana d'un terrain sacrifié (Squandered Resources, par la pile), `PlayerCountPlayers$LowestValid` (Sothera), `SurveilNum`, `Tap | CardChoices` (Guild Summit), deux kickers distincts `Kicker:G:W` (Stronghold Arena : variantes `kickD1`, `kickD2`, `kickD12`, et `/Thrice` dans les expressions), `CanEnchantEquippedBy` (Mantle of the Ancients), `Conspire` donné aux sorts de la pile (Raiding Schemes), `RemoveArtifactTypes` (Swift Reconfiguration).
- **Le hasard et la pile** (`F`). `ChangeX` double le X d'un sort, `SpellAbilityCast | HasXManaCost` (Unbound Flourishing), `BecomesTargetOnce` (Leyline of Combustion : une fois par sort, quel que soit le nombre de cibles), `Explore` remplacé (Twists and Turns : surveiller 1 d'abord, le remplacement ne rejoue pas l'exploration), `FlipCoin | FlipUntilYouLose` avec les victoires en réserve (Mirror March), un dé de plus et le plus bas ignoré (Barbarian Class), payer 1 point de vie pour décaler un dé (Night Shift of the Living Dead), `TargetsWithSameCardType` (The Trickster-God's Heist).
- **Le déphasage lié à un hôte** (`G`, `forgeDephasage.js`). Out of Time (les permanents reviennent dès que l'enchantement part) et The Phasing of Zhalfir (ils ne reviennent pas tant qu'on le contrôle) marquent des entrées de `P.horsPhase` ; le phasing, qui était dans `forgeEffetsG.js`, a son fichier.
- **Types notés, jouer gratuitement** (`H`). `ChooseType | Note` (Long List of the Ents : un type que la saga n'a pas déjà noté), Triple Triad (les cartes exilées se jouent gratuitement ce tour : `jouableGratuit`), `RememberedPlayer` (Noble Heritage), dix dégâts d'une même source à un joueur (la face arrière de Hidetsugu Consumes All).
- **Un bloqueur, plusieurs attaquants** (`forgeBlocMultiple.js`, Brave the Sands). `cb.bloqueurs` range un bloqueur contre un seul attaquant ; les attaquants de plus se rangent dans `cb.blocsSup`, et `cb.bloquesPar` les connaît tous. Le bloqueur répartit sa force, le létal à chacun dans l'ordre, le reste au dernier.

Les écarts : **`SetName`** (Witness Protection, Honest Work) ne change que le nom affiché, le jeu ne lit jamais le nom d'une créature enchantée. **Squandered Resources** passe par la pile (le moteur ne tient pas une capacité de mana dont le type se choisit à la résolution après un sacrifice). **Echoes of Eternity** : `Panharmonicon | ValidZone$ Stack` est lu, mais seuls les déclencheurs de permanents sont doublés, pas ceux d'un sort sur la pile. **Brave the Sands** : l'IA ne déclare qu'un blocage par bloqueur, le second ne vient que d'une réponse du joueur. **Triple Triad** : une terre exilée n'est pas jouable (seuls les sorts le sont). **Night Shift** : un seul dé à la fois est décalé. **Unbound Flourishing** copie une capacité à X quand son X est supérieur à zéro. **Welcome to . . .** : « as long as you control » est lu comme « tant que la saga est sur le champ ». **Enhanced Surveillance** prend toujours les deux cartes de plus, sans demander.

**Une propriété de filtre inconnue ne laisse rien passer**, une condition inconnue est fausse, un
morceau de coût inconnu fait écarter la capacité : un script mal compris rend la carte plus faible,
jamais plus forte.

**Correctif : trois cartes qui ne jouaient pas** (`js/forge/lecture/forgeExpr.js`, `js/forge/lecture/forgeCiblesPile.js`, `js/forge/regles/forgeVieDuTour.js`).
- **Champions from Beyond** : le X payé reste sur le permanent (`o.x`, posé par `metEnJeu()`), mais `Count$xPaid` ne le lisait que dans
  le contexte d'un sort ou d'une capacité activée — la capacité déclenchée d'entrée créait zéro jeton. Elle le relit désormais sur sa source,
  si elle est sur le champ et qu'un évènement l'a déclenchée.
- **Spider-Sense** : `TargetType$ Instant,Sorcery,Triggered` ne dit jamais « Spell » ; les types nomment des sorts. Le moteur n'y voyait que les
  capacités déclenchées, et la carte ne se proposait contre aucun sort. `emplacementForge()` lit maintenant ces types comme des sorts visables,
  restreints à ces types (`pile.typesSort`, jugés au choix des cibles comme à la résolution).
- **Davros, Dalek Creator** : `Defined$ Opponent.LostLifeThisTurn GE3` désigne les adversaires qui ont perdu au moins trois points de vie
  ce tour (l'historique du tour, `quantiteJoueur()`) ; chacun fait le choix cruel, les autres ne sont pas interrogés.

**Correctif : l'autre face à la loupe** (`js/jeu/jeuVue.js`, `js/table/tableLoupe.js`, `js/table/gestesTable.js`). La table nomme une carte par la face qu'elle montre, et la vue
n'exposait jamais l'autre : la loupe d'une carte recto-verso (transformable, modale, aventure) n'avait que son image et son texte. `autreFaceDeJeu()`
joint à chaque carte vue (`dos`) le nom de son autre face, et sa fiche à `cartes` ; un bouton de la loupe (`tFaceLoupe`, `TABLE.loupeDos`) l'affiche,
image comprise, en ne lisant que ce qui est imprimé. Une carte face cachée n'expose rien : sa vraie face est un secret. Le nom `autreFace()` est déjà
celui de l'atelier (`js/cloud/versions.js`) : deux fonctions globales de même nom s'écrasent sans un mot, le moteur emploie donc le suffixe `DeJeu`.

**Correctif : le libellé du mana restreint** (`js/forge/regles/forgeManaRestreintB.js`). Les boutons de couleur de Herd Heirloom (et de toute source de mana
restreint payée à la main) affichaient « [object Object] ([object Object]) » : le libellé est un message codé (`msg()`), et l'on y accolait
la restriction avec `+`. Un message codé ne se concatène jamais à du texte — on l'emboîte dans les paramètres d'un autre message
(`act.engagerManaRestreint`). Au passage, les types de la restriction portent leur préposition (« sorts d'instant ou de rituel seulement »).

**Lots F110 à F114 : les cartes qui butaient encore, par le plus petit mécanisme** (`js/forge/regles/forgeIncrement.js`, `js/forge/regles/forgePompesB.js`, `js/forge/lecture/forgeFiltresF.js`, `js/forge/regles/forgeAttaches.js`, `js/forge/regles/forgeDeclencheursG.js`, `js/forge/regles/forgeInterditsB.js`, `js/forge/regles/forgeDestructions.js`, `js/forge/regles/forgeCoutsD.js`, `js/forge/motsCles/forgeWarp.js`, `js/forge/regles/forgeFinalite.js`, `js/forge/regles/forgeDefausseDefinie.js`, `js/forge/lecture/forgeExprE.js`, `js/forge/regles/forgeManaChaque.js`, et des retouches de `js/forge/forgeCouverture.js`, `js/forge/lecture/forgeDefini.js`, `js/forge/lecture/forgeExpr.js`, `js/forge/regles/forgeStatiques.js`, `js/forge/regles/forgeStatiquesB.js`, `js/forge/regles/forgeEffetsG.js`, `js/forge/forgeDefinition.js`, `js/forge/regles/forgeCopies.js`, `js/jeu/jeuActions.js`, `js/jeu/jeuPermis.js`, `js/jeu/jeuEtat.js`, `js/jeu/jeuTour.js`). Une liste de cartes demandées a servi de fil ; chaque mécanisme a été pris pour toutes les cartes de Forge qui le demandent, non pour la seule carte de la liste. Sur les 34 075 scripts de Forge, 30 580 se lisaient entièrement avant ces lots, 30 700 après : 122 cartes montent d'un cran, aucune ne descend.

- **Les quantités et les choix** (`forgeExprE.js`). `Count$ChosenSize` et `ChosenCard$Amount` comptent les cartes qu'on vient de choisir ; un `ChooseCard` dont le titre dit « You may » se décline (Nightsnare, Reckoner Shakedown). Une sous-capacité de `Branch` sans cible à elle lit celle de son parent (`joueSous()`, js/forge/regles/forgeEffetsG.js) — sans cela, « that player discards… » visait le lanceur.
- **Défausser ce qu'on désigne** (`forgeDefausseDefinie.js`). `Discard | Mode$ Defined | DefinedCards$ …` : la carte choisie, les cartes retenues, celles d'une main qui répondent à un filtre. Dix-sept cartes de plus.
- **Les coûts qui retiennent une carte** (`forgeCoutsD.js`). `BeholdExile` exile le Kithkin montré et le rattache à la source (`ExiledWith`) : à sa sortie du champ, la créature rend la carte (Champion of the Clachan). `ChooseCard` au coût choisit une créature ou une carte, et sa force se lit par `RevealedCards$CardPower` (Close Encounter).
- **Warp** (`forgeWarp.js`). Le coût de warp porte aussi de la vie (Timeline Culler) ; une statique `MayPlay | ValidSA$ Spell.Warp` ouvre le cimetière à la seule variante warp, non au coût ordinaire — d'où sa mise à l'écart des permissions de jeu (`jeuPermis.js`). `MayPlayPlayer$ CardOwner` donne la permission au propriétaire de la carte (Suspend // Aggression).
- **Entrer avec un marqueur parce qu'on a été lancé d'ailleurs** (`forgeFinalite.js`). Le déclencheur statique de Forge (`SpellCast | Static$ True` + effet de remplacement) se lit pour ce qu'il fait : `def.entreePermis`. Un marqueur de finalité envoie le permanent en exil au lieu du cimetière (`deplace()`). Hundred-Battle Veteran, Storied Veteran, Undead Sprinter.
- **Le mana en plusieurs fois** (`forgeManaChaque.js`). `Each$` répète chaque mana du choix (Brigid, Open the Omenpaths). Le solveur de paiement (`planPaiement()`) ne lit qu'une part par source : une source qui verse « GG » ou « WW » est essayée option après option, figée sur chacune. Slobad, Iron Goblin : `Sacrificed$` lit aussi le sacrifice d'un coût sur la pile, et le mana restreint d'une capacité va à la réserve restreinte.
- **Le reste**. `Increment` (le mana dépensé contre la plus petite mesure), wither et la prévention du combat accordés par pompe, `Attached`, `Forage`, `CantTransform`, `CantCrew`, les remplacements de destruction, `RaiseCost` sur soi, `GameActivationLimit`, et un flashback accordé depuis le cimetière même (Viral Spawning : `horsChampTenable()`).
- **Ce qui reste** (de la liste demandée) : March of Reckless Joy (`Dig | Announce`, une annonce au lancement), Churning Reservoir (`CountersRemovedThisTurn` : le retrait de marqueurs passe par douze endroits, sans évènement commun).

**Lots F115 à F119 : les dernières cartes d'EDHREC** (`js/forge/lecture/forgeFiltresG.js`, `js/forge/lecture/forgeExprF.js`, `js/forge/regles/forgeDeclencheursH.js`, `js/forge/motsCles/forgeMotsClesH.js`, `js/forge/regles/forgeEffetsP.js`, `js/forge/regles/forgeCoutsE.js`, `js/forge/regles/forgeEchanges.js`, `js/forge/regles/forgeDessusBib.js`, et des retouches de `js/forge/regles/forgeInterdits.js`, `js/forge/regles/forgeBlocMultiple.js`, `js/forge/regles/forgeStatiques.js`, `js/jeu/jeuCombat.js`, `js/jeu/jeuLancer.js`, `js/jeu/jeuPile.js`, `js/forge/motsCles/forgeMotsClesC.js`). Même méthode que les lots F110 à F114, appliquée à ce que la liste d'EDHREC (`doc/couverture-edhrec.md`) comptait encore d'incomplet : un mécanisme par fichier, pris pour toutes les cartes de Forge qui le demandent. Sur les 34 075 scripts, 30 698 se lisaient entièrement avant le lot F115, 30 827 après le lot F119 : 129 cartes montent d'un cran, aucune ne descend (mesuré script par script après chaque lot). Dans la liste d'EDHREC, 7 245 cartes sur 7 336 sont complètes.

- **Interdits et filtres** (F115). `CantBeCast` par phase ou valeur de mana, `CanBlockAny`, `CantBlockBy` avec un défenseur désigné (`P.combat.forces`), `Partner`, `GainLifeRadiation`, des filtres qui lisent la protection, le partenaire ou la décomposition d'un nom.
- **Déclencheurs et expressions** (F116, F118). `TriggeredTarget$Valid`, `TriggeredActivator`, `attackedBySourceThisTurn`, « can only attack alone », `GiveGift`, `Discover`, `AbilityResolves` (le dernier chapitre d'une saga), les étapes de fin de plus.
- **Mots-clés** (F117). Offering, Transfigure (la valeur de mana de ce qu'on sacrifie se relit sur l'objet qui vient de partir), Reinforce:X, Mobilize:X, Champion (la carte exilée revient quand le champion part), Ward dont le coût est la force, Myriad et Annihilator accordés.
- **Effets et choix** (F118). Boast, les mots-clés cachés d'une animation, le monarque au début du tour, `CanEnchantSource`, `doesNotShareNameWith`.
- **Plot et déverrouillage moins chers** (`forgeCoutsE.js`, F119). `ReduceCost | ValidSpell$ Static.Plotting` et `Static.Unlock` ne visent ni un sort ni une capacité du champ : les réductions de sorts les ignoraient déjà, et la statique est lue à part, là où le coût se paie (`coutComplot()` pour le plot, `capaciteReduite()` pour la capacité de déverrouillage d'une Room). Seul le générique baisse (Doc Aurlock, Inquisitive Glimmer).
- **Échange de contrôle** (`forgeEchanges.js`, F119). `CantFizzle$ True` : la pile ne contrecarre pas l'effet dont la cible a disparu (`resoudre()` dans `jeuPile.js`), et la suite se joue — Gilded Drake se sacrifie faute d'échange. `RememberExchanged$ True` retient la créature reprise, que la suite atteint (Volatile Stormdrake).
- **Le dessus de la bibliothèque** (`forgeDessusBib.js`, F119). `TopCardOfLibraryIs$ Card.Black` subordonne une statique à la carte du dessus (Vampire Nocturnus, Conspicuous Snoop) ; la condition s'ajoute à `conditionForge()`.
- **Ce qui reste** : voir le lot F120 et F121, ci-dessous.

**Lots F120 et F121 : les cartes restantes d'EDHREC** (`js/forge/regles/forgeMarqueursD.js`, `js/forge/lecture/forgeDefiniD.js`, `js/forge/regles/forgeMelange.js`, `js/forge/regles/forgeDegatsTour.js`, `js/forge/regles/forgePhasesEnPlus.js`, `js/forge/lecture/forgeChoixPuissances.js`, `js/forge/regles/forgeXMin.js`, `js/forge/regles/forgeEffetsQ.js`, `js/forge/lecture/forgeChoixJoueurs.js`, `js/forge/lecture/forgeExprG.js`, `js/forge/regles/forgeLoyauteTaxe.js`, `js/forge/regles/forgeCimetiereCouts.js`, `js/forge/regles/forgeCauseEntree.js`, `js/forge/regles/forgeCouleursTout.js`, et des retouches de `js/forge/regles/forgeDeclencheursE.js`, `js/forge/regles/forgeRemplacements.js`, `js/jeu/jeuActions.js`). Même méthode : un mécanisme par fichier, pris pour toutes les cartes de Forge qui le demandent. Sur les 34 075 scripts, 30 827 se lisent entièrement après le lot F119, 30 876 après le lot F121 ; aucune carte ne descend (mesuré script par script après chaque lot). Dans la liste d'EDHREC, 7 268 cartes sur 7 336 sont complètes.

- **Marqueurs et dés** (F120). `MoveCounter` vers une créature qu'on choisit (`forgeMarqueursD.js`, Forgotten Ancient) ; le dé à `RollDice` sans `Sides$` est un dé à six faces (il en valait vingt : 61 scripts le lisaient faux).
- **Ce que le coût a payé** (F120). `DiscardedCards`, `ExiledCards` et `Exiled` désignent ce que le coût vient de défausser ou d'exiler (`P.coutPaye.defausses`, `.exiles`, rangés par `jeuActions.js`) ; un `ChangeZone` désigné vers la bibliothèque joue son `Shuffle$` (`forgeMelange.js`, Kogla).
- **Dégâts, phases, X** (F120). Les dégâts de trop du tour et ceux reçus par contrôleur (`forgeDegatsTour.js`) ; `AddPhase` avec son déclencheur retardé (`forgePhasesEnPlus.js`, Moraug, Bumi) et une liste de phases sur un `ChangesZone` (`forgeDeclencheursE.js`) ; `XMin` (« X can't be 0 », `forgeXMin.js`) ; `ChooseCard` à puissances différentes (`forgeChoixPuissances.js`) ; `PumpAll` à mots-clés partagés et `CombatMana` (`forgeEffetsQ.js`, Odric, Roku).
- **Joueurs choisis et éliminés** (F121). `ChoosePlayer` retient le joueur et `Player.!IsRemembered` désigne l'autre (`forgeChoixJoueurs.js`, Gluntch) ; `PlayerCountHasLost` compte les joueurs éliminés (`forgeExprG.js`).
- **Impôt de loyauté** (F121). `RaiseCost` sur les capacités de loyauté : +1 de loyauté par statique qui s'applique (`forgeLoyauteTaxe.js`, Carth the Lion).
- **Depuis le cimetière** (F121). Un coût de blitz ou un coût alternatif (`EffectZone$ Graveyard`) n'est offert que depuis le cimetière, et plus depuis la main (`forgeCimetiereCouts.js`, Sabin, Squee). Ce fichier se charge **après** `forgeWarp.js` : le dernier script chargé enveloppe les autres, et `statiqueTenable()` est enveloppée par les deux.
- **« Pas avec cette capacité »** (F121). Un déplacement vers le champ porte la source de l'effet qui l'a causé (`parCapacite`, posée par `deplace()` pendant un `ChangeZone`) ; `NotThisAbility$ True` écarte alors l'entrée qu'elle a elle-même provoquée (`forgeCauseEntree.js`, Kodama of the East Tree). L'objet étant recréé à chaque changement de zone, la marque ne survit pas à un passage ultérieur.
- **Toutes les couleurs** (F121). `Colors$ All` donne les cinq couleurs (`forgeCouleursTout.js`, Tam).
- **Ce qui reste**. La plupart des cartes laissées à ce lot se lisent depuis : Mutate (`forgeMutation.js`), l'impôt sur le blocage d'Archangel of Tithes, les capacités qu'un autre joueur active, Judith, Jinnie Fay. **Les remplacements de transformation** (Sephiroth, Zenos), la conversion de mana de Grell Philosopher, certaines copies de sort (Tawnos, Gogo) et Quicksilver Elemental attendent encore. Trois approximations assumées : Acererak lit « n'importe quel donjon terminé » (le moteur n'a qu'un donjon générique), la durée « jusqu'à la fin du combat » de Master of Cruelties vaut la fin du tour, et Osgir, Aeon Engraver est comptée complète alors que son coût d'exil filtré sur X (`cmcEQX`) ne se joue pas : X y est pris au maximum, et le filtre ne le lit pas.

**Lots F122 à F129 : toutes les cartes de Forge, plus seulement celles d'EDHREC** (`js/forge/motsCles/forgeMotsAccordes.js`, `js/forge/motsCles/forgeConjure.js`, `js/forge/motsCles/forgePerpetuel.js`, `js/forge/lecture/forgeExprH.js`, `js/forge/lecture/forgeChoixD.js`, `js/forge/regles/forgeDefausseReveleN.js`, `js/forge/regles/forgeBloqueSur.js`, `js/forge/motsCles/forgeMotsClesJ.js`, `js/forge/motsCles/forgeMiracle.js`, `js/forge/regles/forgeSeuls.js`, `js/forge/motsCles/forgeTribut.js`, `js/forge/motsCles/forgeEntretienCumulatif.js`, `js/forge/motsCles/forgeRecuperation.js`, et de petites retouches de `js/jeu/jeuCombat.js` et `js/jeu/jeuOpsB.js`). Les cartes d'EDHREC étant presque toutes lues, la méthode change de fil : on classe ce qui manque sur l'ensemble des 34 075 scripts (fréquence de chaque élément inconnu, et nombre de cartes qu'il est seul à retenir), on prend les plus rentables, et on mesure script par script après chaque lot. Sur les 34 075 scripts, 30 876 se lisent entièrement avant le lot F122, 31 243 après le lot F129 ; aucune carte ne descend. Un lot reste un mécanisme par fichier.
- **Évasions accordées** (F122). `Landwalk:<terrain>`, `Shadow` et `Horsemanship` donnés par une pompe pour le tour : le bonus du tour porte `passage`, `ombre`, `cavalerie`, et `peutBloquer()` les lit à côté des mots imprimés (`forgeMotsAccordes.js`).
- **Conjurer plus que par son nom** (F122). `MakeCard` lit `DefinedName`, `Names`, `Spellbook`, `Amount` et `Zone` avec sa position dans la bibliothèque (`forgeConjure.js`). Ni `Booster$` ni `Filter$` ne sont lus.
- **« Perpetually »** (F123). Un don perpétuel appartient à la carte, pas à l'objet : l'objet est recréé à chaque changement de zone, l'enregistrement `P.cartes[cid]` non. Les mots-clés, types et capacités accordés s'y rangent comme des animations sans fin (`k.perpAnime`) que chaque objet neuf de la carte reprend à sa naissance (`forgePerpetuel.js`). **Contrainte de chargement** : ce fichier se charge **après** `forgePlaneswalkersB.js`, dont l'enveloppe de `Pump.gen` ne rappelle pas la fonction d'avant pour un don perpétuel. Une garde (`ACCORDS_EN_COURS`) coupe aussi la récursion d'une carte qui s'accorde elle-même un déclencheur (Snarlfang Vermin reste partielle).
- **Expressions, choix, défausses, blocs** (F124). Force de l'attaquant déclencheur, `Count$Random`, types et couleurs à exclusions, « révélez N, défaussez-en une », `Blocks | ValidBlocked`.
- **Mots-clés d'attaque** (F125). Ingest, Provoke, Enlist, Double team, chacun un déclencheur synthétique (`forgeMotsClesJ.js`). **Approximation** : Enlist se paie à la résolution du déclencheur, non comme un coût de l'attaque ; Provoke dégage la créature choisie puis la force à bloquer. **Un bogue trouvé en route** : le miracle ne se lançait jamais depuis un script de Forge, `motClePioche()` comparant le mot-clé à un message codé ; `forgeMiracle.js` pose maintenant `def.miracle`, que la pioche savait déjà jouer.
- **Jamais seul** (F126). « Can't attack alone », « can't block alone », « can't attack or block alone » : un attaquant seul est retiré à la déclaration (`limiteAttaquants()`), un bloqueur seul à la fin des blocs (`retireBloqueursSeuls()`, appelée par `declareBloqueurs()`).
- **Tribute** (F127). Le tribut se paie dans `metEnJeu()`, avant l'émission de l'entrée : l'adversaire met les marqueurs, ou il ne le fait pas. Le déclencheur « if tribute wasn't paid » est l'SVar `TrigNotTribute`, gardé par l'absence de marqueur +1/+1 sur la créature, ce qui est exact pour toutes les cartes à tribut.
- **Entretien cumulatif, suite** (F128). Mana et vie ensemble, coût qui est un effet (piocher, défausser, exiler le dessus), et le déclencheur `PayCumulativeUpkeep` à `Paid$ True` ou `False`. L'évènement de l'entretien refusé part **avant** le sacrifice et se collecte aussitôt (`collecteDeclencheurs()`), faute de quoi la carte, déjà au cimetière, n'écoute plus ; l'état de l'entretien en cours est porté par la partie (`P.cumulEn`), pas par une substitution de fonction qui survivrait à une question restée sans réponse. **Limite** : `Count$TriggeredPayingMana` (Balduvian Fallen) n'est pas calculé, la carte se lit « complète » sans que son bonus soit juste.
- **Recover** (F129). Un déclencheur de cimetière : retour en main si l'on paie, exil sinon. Le coût est du mana, ou la moitié de la vie depuis le lot F346 (Garza's Assassin).
- **Dix lots de plus, F130 à F139** (`forgeExprI.js`, `forgeFiltresH.js`, `forgeParamsD.js` à `forgeParamsH.js`, `forgeMotsClesK.js`, `forgeHante.js`, `forgeExprJ.js`, et de petites retouches de `forgeEffetsE.js`, `forgeConjure.js`, `forgeStatiques.js`, `jeuOpsB.js`). Sur les 34 075 scripts, 31 243 se lisent entièrement après le lot F129, 31 464 après le lot F139 ; aucune carte ne descend. Le fil est resté le même : le plus petit mécanisme qui libère le plus de cartes, mesuré script par script.
  - **Expressions et filtres du tour** (F130, F131, F137, F138). Les dégâts d'une source, les joueurs qui ont attaqué, les scrys du tour (tenus dans l'historique du tour, `histoire(P)`, par une enveloppe de `noteHistorique()`) ; ce que le coût a défaussé ou exilé ; le chroma ; les filtres `CrewedThisTurn`, `NoAbilities`, `attackingAlone`, `blockingAlone`, `dealtDamageToYouThisTurn`… Chaque propriété de filtre passe par `proprieteDesignee()`, enveloppée tant de fois que le dernier fichier chargé la lit en premier.
  - **Paramètres** (F132 à F134, F139). Un bloc de plus pour le tour (`blocsPlus` sur le bonus du tour, additionné par `blocsSupDe()`), `ManaNotSpent` / `ManaSpent` / `Metalcraft` comme conditions de déclencheur, la fouille qui ne déplace pas (`NoMoveRevealed`), la mémoire de ce qu'un effet de masse a engagé ou blessé, « exilé au lieu de mourir » étendu à `DamageAll` et `Pump`, Radiance, le choix au hasard.
  - **Mots-clés** (F135, F136). Amplify (les marqueurs se posent dans `metEnJeu()`, comme le tribut ; toutes les cartes qui conviennent sont révélées, sans question), Ripple sur le sort lui-même, Haunt (la carte exilée porte l'identité de la créature hantée, et écoute depuis l'exil ; la carte morte étant un objet neuf, on la retrouve par sa carte, non par son ancien numéro).
  - **Limites** : l'`ActivationFirstCombat` se lit comme l'étape (un combat de plus ne se distingue pas) ; « any player may activate » (`Activator$ Player`) reste hors du moteur, l'IA risquant d'activer les capacités de l'adversaire à son profit ; les jetons de Belfry Spirit et consorts dépendent des scripts de jetons de Forge, absents du banc hors ligne.
- **Lots F140 à F177 : convertir les cartes « partielles » en complètes** (`forgeVitesseMax.js`, `forgeAttacheHote.js`, `forgeTaxeExil.js`, `forgeMainVisee.js`, `forgeChoixE.js`, `forgeHausseCouleur.js`, `forgeControleEngage.js`, `forgeFinCombat.js`, `forgeActiveurs.js`, `iaActiveurs.js`, `forgeSansDegats.js`, `forgeRetraits.js`, `forgeMarqueursJoueur.js`, `forgeMarqueursPlafond.js`, `forgeHistoire.js`, `forgeAnte.js`, `forgeSuspensionX.js`, `forgeLimiteActivations.js`, `forgeMarqueursChaque.js`, `forgeCloneProchain.js`, `forgeMorphAutre.js`, `forgeSoifX.js`, `forgePietinePW.js`, `forgeChampionListe.js`, `forgeReductionVariante.js`, `forgeReduitTypes.js`, `forgeAttaqueVers.js`, `forgeTravailEquipe.js`, `forgeEpique.js`, `forgePermisFlash.js`, `forgeVoyageTemps.js`, `forgeTypeAuHasard.js`, `forgeTransforme.js`, `forgeCompteRetraits.js`, `forgeReflexeChaque.js`, `forgeGardeCouts.js`, `forgeDevores.js`, `forgeFiltresTour.js`, `forgeTapeur.js`, `forgeCartesJeton.js`, `forgeSoiCimetiere.js`, `forgeCamoufle.js`, `forgeParamsSimples.js`, `forgeMainVide.js`, et de petites retouches de `jeuLancer.js`, `jeuCombat.js`, `forgeMotsClesE.js`, `forgeArtefactsH.js`, `forgeEffetsD.js`, `forgeDurees.js`, `forgePlaneswalkersB.js`, `forgeEffetsB.js`). Même méthode, mais on ne vise plus que les cartes dont **un seul élément** manque : on classe ces éléments (`rankp`), on lit pourquoi la ligne ne se compile pas (`diag`), on écrit le plus petit mécanisme, on le vérifie par assertion sur une partie jouée, on mesure les 34 075 scripts. Sur les 34 075 scripts, 31 464 se lisent entièrement après le lot F139, 31 650 après le lot F167, 31 717 après le lot F177 (1 425 partielles, 931 injouables) ; aucune carte ne descend, mesuré script par script après chaque lot.
  - **Décisions qui engagent la suite.** *N'importe quel joueur peut activer* (`Activator$ Player`, F148) : l'activation d'un permanent d'autrui passe par `activeParAutrui()`, que `actionsLegales()` lit ; elle est réservée aux capacités sans {T} ni dégagement dans le coût, et l'IA les **ignore** (`iaActiveurs.js` les note −1) plutôt que d'activer celles de l'adversaire à son profit. *Une réduction ou une hausse de coût qui tient à la façon de lancer* (marchandage, face cachée, F162) ne passe pas par `coutSort()`, qui ne connaît pas la variante : la statique est réécrite à la lecture du script en `ReduceCostVariante`, que `coutsForge()` ignore, et la réduction se retire du coût de la variante au moment où elle est proposée (`variantesEtendues()` et `variantesFaces()` reçoivent un `essaie` qui l'applique). *Le script se réécrit à la lecture* (enveloppe de `lisScriptForge()`) chaque fois que la forme de Forge n'a pas d'équivalent direct : Max speed, taxe d'exil fondue dans la permission, réduction par type de sort. La couverture se calcule sur le script réécrit, donc reste cohérente avec ce que le moteur joue.
  - **Mots-clés** : Suspend à X variable (F154), Epic (F166 : le joueur ne lance plus de sort, une copie à chaque entretien, cibles rechoisies), Teamwork (F165 : une variante de lancer qui engage des créatures comme un équipage, lue par `Card.Self+Teamwork` et `Count$Teamwork`), Morph payé en révélant, renvoyant ou sacrifiant (F158), Bloodthirst X (F159), Trample sur les planeswalkers (F160), Champion à deux types (F161), Splice dont le coût n'est pas du mana (F167), Storied (F153), l'ante (F153, accepté et sans effet).
  - **Effets et paramètres** : copie « jusqu'à votre prochain tour » (F157, et la copie des jetons de Brudiclad ne capte plus que `CloneTarget$ Valid …`, ce qui faisait copier Shapesharer sur lui-même), « attacks target opponent this turn if able » (F164, `o.attaqueVers`), `ConditionActivationLimit` (F155), un marqueur de plus de chaque genre (F156), plafond de marqueurs (F152), marqueurs sur un joueur (F151), contrôle rendu au dégagement (F146), exil en fin de combat (F147), dégâts sur soi prévenus (F149), retrait de types (F150).
  - **Lots F168 à F177.** *L'historique du tour garde les retraits* (`h.retraits`, F174) pour `Count$CountersRemovedThisTurn` : l'énergie payée s'y note par `noteEnergiePerdue()` sans émettre d'évènement de marqueur, car un évènement réveillerait à tort les « whenever a counter is removed ». *Une garde qui se paie autrement qu'en mana* (Blight, indices, poison, F175) devient un coût de plus au lancement, comme « Ward—Pay life ». *Qui engage* (F176) : l'évènement d'engagement reçoit `tapeur`, le joueur dont l'effet Tap, TapAll ou TapOrUntap tourne, et le déclencheur `Taps` le juge par `ValidPlayer`. *Une source partie reste la même carte* : `Card.Self` reconnaît le dernier état connu d'une carte à son identifiant de carte, où qu'elle soit allée (Bone Rattler s'exile du cimetière après sa mort). *Cloak* (F177) est Manifest avec la garde {2} ; le coût `Discard<1/Random>` est tiré par le hasard du jeu. Temps (Time Travel), type au hasard, Forecast, `Reveal<X>`, flash permis par une statique, `Drawn.ForReveal` (Keranos, Primitive Etchings) complètent la liste.
  - **Lots F178 à F185** (`forgeAvecMots.js`, `forgeExprJoueurs.js`, `forgeParamsI.js` à `forgeParamsN.js`, et de petites retouches de `jeuCaracteristiques.js`, `jeuCouches.js`, `jeuLancer.js`, `jeuActions.js`, `jeuPile.js`, `forgeDefinition.js`, `forgeExecute.js`, `forgeDefini.js`, `forgeEffetsA.js`, `forgeEffetsB.js`). *Un supertype se retire dans la couche* (`retireSuper`, F181) : Melting, un jeton d'Aeve qui n'est pas légendaire. *Un charme « choose one ; if …, choose both »* (F182) n'a pas de minimum écrit : `modes.exact` exige autant de modes que le plafond calculé au lancement. *Le mana de trésor se compte au paiement* (`manaTresors`, F179), car à la résolution le trésor sacrifié n'a plus d'instantané. Deux défauts trouvés en vérifiant : `OptionalDecider$ True` ne désignait personne et sautait l'effet en silence (Harbor Guardian, Kwain…) — chaque joueur touché décide désormais pour lui-même, par `env.seuls` (F183) ; `Remembered$CardCounters.X` se lisait à zéro (Ochre Jelly, F184). Sur les 34 075 scripts, 31 867 se lisent entièrement après le lot F185 (1 300 partielles, 906 injouables) ; aucune carte ne descend.
  - **Lots F186 à F188** (`forgeParamsO.js` à `forgeParamsQ.js`, une retouche de `jeuVariantes.js`). *Une statique qui accorde une protection protège enfin* : `AddKeyword$ Protection from …` ne posait que le bit du mot-clé, sans couleurs ni filtre — les créatures « protégées » restaient ciblables. Les couleurs et filtres sont relus comme sur une carte qui imprime la protection (`motCleForge()`), puis rangés sur l'objet à chaque calcul de `car()` (`o._statProt`, `o._statProtF`). *Un déclencheur retardé garde l'image de ce qu'il retient* (`P.imagesRetenues`) : les instantanés s'effacent à chaque résolution, et Ochre Jelly lisait zéro marqueur à l'étape de fin. *Une permission depuis la main vaut dès qu'elle change le coût*, pas seulement quand elle le rend nul. Sur les 34 075 scripts, 31 913 se lisent entièrement après le lot F188 (1 259 partielles, 901 injouables) ; aucune carte ne descend.
  - **Lots F189 à F191** (`forgeParamsR.js` à `forgeParamsT.js`, des retouches de `jeuOpsB.js`, `jeuLancer.js`, `forgeDescripteurs.js` et `forgeValide.js`). *La cible qu'un autre joueur choisit* vaut pour tout effet ciblé : le descripteur garde la désignation de `TargetingPlayer$` (un adversaire, ou le joueur que le déclencheur nomme), lue quand vient le choix (`adversaireChoisisseur()`). *Les dégâts se souviennent* : de qui un joueur ou un permanent a été blessé toute la partie (`blessesParJeu`, `blesseParJeu`), et combien ce tour (`degatsTour`). *Un permanent garde les créatures qui ont convoqué son sort* (`convoquees`). *Un filtre `named…` lit les espaces écrites en soulignés.* Sur les 34 075 scripts, 31 976 se lisent entièrement après le lot F191 (1 208 partielles, 889 injouables) ; aucune carte ne descend.
  - **Lots F192 à F373** (`forgeParamsU.js` à `forgeParamsZ.js`, une retouche de `forgeParamsV.js`), puis F198 et F199 (`forgeUniques.js`, `forgeUniquesB.js`). *Le tour garde sa mémoire* : ce qui est revenu en main, les marqueurs reçus, les dégâts infligés à chaque joueur par chaque source (`degatsJoueurPar`), les dés lancés, les jetons créés ; et *le tour de chaque joueur reste lisible jusqu'au suivant* (`P.tourDe`, « their last turn »). *Un mot-clé qui n'est qu'un déclencheur s'accorde* comme il s'imprime — mêlée, flanquement, cri de guerre, double équipe — pour le tour ou pour toujours (`perpetue()`). *`Spawner>…` se lit dans le contexte du créateur* du déclencheur retardé ou réflexe. *Le joueur qui contrôle le plus* de créatures, de terrains ou d'un type, et une condition de joueur sur un déclencheur (`CheckDefinedPlayer$ Player.…`). F200 à F204 (`forgePompesAccords.js`, `forgeUniquesC.js` à `forgeUniquesF.js`, `forgeDeclencheursI.js`) : *une protection accordée par une pompe* tient le tour ou pour toujours ; *une cible « chosen at random »* est tirée par le hasard, sans question au joueur ; *les marqueurs de temps d'une carte suspendue* émettent l'évènement d'un retrait de marqueur ; *un déplacement retient qui contrôlait ce qui se résolvait* (`causeCtrl`) ; *exercer, enrôler, piloter, copier un sort, gagner à pile ou face* émettent leur évènement ; *une taxe de blocage se paie une fois les bloqueurs posés*, ceux qu'on ne peut payer renoncent. F206 (`forgeUniquesG.js`) : *un mot-clé à valeur accordé hors du champ* (unearth, escape, storm, ward…) se compile sur une copie de la définition, que l'objet porte jusqu'au nettoyage ou que la carte garde pour toujours ; *chaque dé lancé porte son rang dans le tour et son nombre de faces*. F207 (`forgeDeclencheursJ.js`) : *choisir des modes, revenir de phase, devenir renommé, mentorer, comploter, chercher* émettent leur évènement. F208 (`forgeUniquesH.js`) : *échanger sa vie contre une caractéristique* la fixe pour toujours par une animation ; *piocher par le bas* fait passer la carte du dessous dessus le temps de la pioche. F209 : *les mots-clés partagés* (« the same is true for… ») ne se lisent que s'ils sont tous en bits ; une statique qui partage aussi la protection ou la traversée est refusée, plutôt que de tout accorder. F210 (`forgeUniquesI.js`) : *le terrain joué grâce à une permission* retient sa source, qu'un terrain joué de la main efface ; *une copie peut entrer attachée*. F211 (`forgeUniquesJ.js`) : *le sort lancé grâce à une permission qui l'exile* porte la marque d'exil jusqu'à sa résolution ; *un Panharmonicon peut exiger que la cible de l'évènement passe un filtre*. F212 (`forgeUniquesK.js`) : *« spend only red mana on X »* fait de X autant de symboles de cette couleur, pour la recherche des sources comme pour le paiement ; *l'évènement d'une capacité activée retient son élément de pile*, dont les cibles se jugent ensuite. F213 (`forgeUniquesL.js`) : *des dégâts d'effet peuvent rester des dégâts de combat* ; *l'attaque d'une bataille se note sur l'attaquant*. F214 (`forgeIntensite.js`) : *l'intensité se garde sur la carte*, non sur l'objet, et la suit donc de zone en zone. F215 (`forgeLicides.js`) : *une Licid change de définition*, comme le Bestow, pour une aura sans la capacité qui l'a transformée ; *mettre fin à l'effet est une action spéciale* (`k: 'licide'`), proposée à chaque priorité, payée sans la pile, que l'automate ne prend pas. F216 (`forgeMutation.js`) : *la mutation prête au sort une définition d'aura* le temps du lancement, pour la cible ; *le permanent fusionné reste le même objet* (`o.mutation`, les cartes du dessus au dessous) et *ses cartes partent ensemble* quand il quitte le champ. F217 (`forgeSpecialisation.js`) : *les faces `SPECIALIZE:<couleur>` s'étiquettent à la lecture* et la définition de base les porte toutes ; *se spécialiser change la définition de la carte*, perpétuellement, selon la couleur — ou le type de terrain de base — de la carte défaussée. F218 (`forgeDraft.js`) : *le grimoire se tire parmi les cartes dont l'appareil a le script*, comme la conjuration. F219 (`forgeHeist.js`) : *le double volé se donne à lui-même la permission d'être lancé de l'exil*, avec n'importe quel mana. F220 (`forgeJourNuit.js`) : *le jour et la nuit ne changent que par `changeJourNuit()`*, début de tour compris, pour que la statique qui l'interdit et le déclencheur le voient ; passer de rien au jour n'est pas un changement. F221 (`forgeMelanges.js`) : *l'état du hasard est relié à sa partie*, pour qu'un mélange de bibliothèque, qui ne la porte pas, émette son évènement. F222 (`forgeAssimilation.js`) : *l'assimilé est Borg par une animation sans fin*, qui tient tant qu'il reste sur le champ. F223 (`forgeCopiesChaque.js`) : *les copies « pour chaque autre cible » se jugent sur l'emplacement de l'unique cible du sort*, avec les candidats que la copie aurait le droit de viser. F224 (`forgePaieFois.js`) : *un coût payé « any number of times » s'annonce puis se paie d'un bloc* ; comme coût d'activation, il est refusé. F225 (`forgeUniquesM.js`) : *les blocages du tour se jugent contre les créatures retenues*, dans les deux sens. F226 : *un saut d'étape porte sa borne*, le tour où il expire ou celui après lequel il commence à valoir. F227 (`forgeSansMarqueurs.js`) : *les marqueurs d'un joueur passent par des accesseurs*, posés à la création de la partie, qui refusent la hausse qu'une statique interdit — l'infection comme `PutCounter` ; *les marqueurs d'entrée interdits sont ôtés* dès l'entrée. F228 : *un attaquant peut devenir bloqué sans bloqueur* ; *une réduction de couleur posée par un permanent* ne déborde pas sur le générique quand `IgnoreGeneric$` l'interdit. F229 : *un effet juge ses déclencheurs avec ce qu'il a retenu* (`forgeDeclenche()`), comme il les résout. F230 (`forgeUniquesF.js`) : *la taxe de blocage juge l'attaquant bloqué* (`Attacker$`) et *se paie aussi en vie*. F231 : *le lancement par la folie se lit dans la variante* que la résolution porte. F232 : *un marqueur de temps posé ou ôté en exil va au compte de la suspension*, et le dernier ôté lance la carte comme à l'entretien. F233 (`forgeUniquesN.js`) : *le sort qu'un effet lance avec du mana de tout type se reconnaît à sa carte*, l'objet changeant en montant sur la pile ; *les noms à chercher se relèvent avant la recherche*. F234 : *incorporer un coût change la définition de la carte*, pour toujours ; *une capacité accordée pour toujours écoute le lancement du sort* ; *une statique peut accorder un remplacement*, que chaque objet visé porte comme le sien. F235 (`forgeEntretiensEffets.js`) : *l'écho se paie comme un coût d'activation*, défausse et sacrifices compris ; *l'entretien cumulatif qu'on ne peut faire autant de fois que de marqueurs d'âge fait sacrifier d'office*. F236 (`forgeUniquesO.js`) : *la surcharge ignore les textes de pile*, et le contre surchargé vise chaque sort de la pile ; *un sort lit ses propres statiques de pile* (« can't be prevented », « can't choose an untapped permanent ») ; *le X payé se lit sur la pile* pour la condition d'une statique ou d'un remplacement — Banefire n'est plus incontrecarrable à X=4. F237 : *un supertype animé va aux supertypes* — « becomes snow » se rangeait parmi les sous-types, où `Snow` ne le voyait pas —, ajouté puis ôté dans l'ordre des animations ; *la défausse « you may choose » après révélation* laisse n'en prendre aucune. F238 : *une attaque imposée vers un joueur désigné* (vous, le joueur choisi, le contrôleur de la créature enchantée) se lit comme l'incitation ; *« doesn't untap during your next untap step » accordé par un effet* pose à la résolution le drapeau que le dégagement consomme. Sur les 34 075 scripts, 33 059 se lisent entièrement après le lot F321 (621 partielles, 393 injouables) ; aucune carte ne descend. Le lot F274 répare trois lectures qui ne faisaient rien sans que la couverture le voie : le mode d’un `GenericChoice` perdait la cible du parent, `Targeted.…+sameName` cherchait un type « Targeted », et la remise des « March » ne portait pas sur X. Depuis le lot F276, refuser un déclencheur facultatif (`OptionalDecider$` du `T:`) le saute en entier, comme Forge : seule sa première étape l’était. Depuis le lot F282, la mesure lit le filtre entier d’une désignation (`Targeted$Valid Card.sharesNameWith MovedToGrave`), argument compris : quatorze cartes passaient avec une propriété que le moteur ne connaissait pas, leur condition ne tenant jamais ; douze sont désormais lues, deux redescendent. Le lot F286 applique `TargetUnique$` (« another target »), qui passait pour commun sans rien faire : Legerdemain pouvait échanger un permanent avec lui-même. Le lot F287 fige l’instantané de la carte qu’un remplacement exile au lieu du cimetière : la suite lisait l’objet déjà parti. Le lot F291 fait écouter du cimetière la carte qui se déclenche quand on la défausse (`Discarded | ValidCard$ Card.Self`) et nomme la carte sur l’évènement de défausse  : Metrognome et huit autres passaient pour complètes sans jamais se déclencher, la carte n’écoutant que depuis le champ ; Psychic Purge s’y ajoute. Depuis le lot F297, la déclaration des bloqueurs émet aussi un évènement unique (`bloqueurs`), pour « whenever one or more creatures block ». Depuis le lot F299, la condition d’un déclencheur réflexe à coût (`ImmediateTrigger | Cost$ … | ConditionDefined$ Sacrificed`) se juge après le paiement : Three Dog ne voyait jamais l’aura qu’il venait de sacrifier. Le lot F302 fait lire `Defined$ Sacrificed` dans le coût payé d’une capacité activée : Lyzolda, the Blood Witch passait pour complète sans jamais infliger ses dégâts ni piocher, et neuf autres cartes (Boneyard Desecrator, Thallid Omnivore, Vraska, Golgari Queen…) lisaient un sacrifié vide. Le lot F305 fait payer le X d’un coût interne (« you may pay {X}{R} ») : le coût résolu l’avait déjà lu à zéro, et trente-quatre cartes (Flameblast Dragon, Hollow Specter, Isareth the Awakener…) infligeaient ou rendaient X sans rien payer. Depuis le lot F306, le déclencheur réflexe créé par un coût interne emporte le X payé (« when you do, it deals that much damage ») : il montait sur la pile avec X nul. Le lot F320 découpe une capacité sur chaque « | », espacé ou non, comme Forge : une coquille (`DBCleanup| TriggerDescription$ …`) avalait la suite dans la valeur d’avant ; Seasoned Cryomancer et trois autres se lisent désormais, et The Ash Lizard comme The Crab Queen redescendent, leur seconde moitié n’ayant jamais été lue. Le lot F319 compte comme marqueurs de suspension les marqueurs de temps posés en exilant une carte qui gagne ensuite la suspension (`WithCountersType$ TIME`, puis `KW$ Suspend`) : Epochrasite et les cartes du même chemin se lançaient gratuitement sur-le-champ, sans attendre aucun entretien. Le lot F318 fait passer au permanent l’animation sans fin posée sur un sort : Strago and Relm donnait la célérité, jamais le sacrifice de fin de tour. Le lot F308 propose « unless you sacrifice it » au contrôleur d’une source encore sur le champ : Withercrown et Preferred Selection passaient pour complètes sans jamais offrir ce sacrifice. Le lot F292 attache tout l’ensemble que désigne `Attach | Object$ Valid …`, au choix quand l’effet est facultatif : Vulshok Battlemaster ou Heavenly Blademaster n’attachaient que le premier équipement. Le lot F282 répare aussi `CantPlayLand`, qui ignorait `ValidCard$` et `Origin$` : Tomik, Shaman’s Trance ou Conjurer’s Ban interdisaient tous les terrains. Depuis le lot F277, la mesure charge aussi les scripts de jetons, comme l’application le fait depuis son archive : dix-neuf remplacements de jetons (Xorn, Chatterfang…) se lisaient déjà, la mesure ne les voyait pas. Le lot F330 fait payer le mana phyrexian en vie et {2/W} de deux manas quelconques quand la couleur manque ; à la table, une variante « en payant de la vie » le propose même quand elle ne manque pas. Un hybride phyrexian ({G/U/P}), illisible, rendait quatre planeswalkers gratuits. Le lot F331 joue les mots-clés qu’une statique donne à un joueur : Winter Orb, Static Orb, Mindlock Orb, Runed Halo et une quinzaine d’autres passaient pour complètes sans rien faire ; un mot-clé de joueur que rien ne tient rend désormais la carte partielle. Les lots F332 à F335 ont ajouté le retour de vie de Channel, le changement d’un mot de couleur ou de type (la carte se relit depuis son script réécrit), les boucliers partagés et les portes des Rooms ; ils ont aussi fait noter à `ChangeZoneAll` ce que la source exile en bloc (Day of the Dragons, Realm Razer), et rendu à un effet plus récent le mot-clé qu’un effet plus ancien avait retiré. Refaite sur les 34 483 scripts actuels de Forge, la mesure passe de 33 123 cartes entières avant le lot F322 à 33 279 après le lot F335 (786 partielles, 418 injouables), puis 33 479 après le lot F346. *Une cible peut dépendre de la précédente* (`lienParent`, `js/forge/cartes/forgeRaresN.js`) : « target creature that player controls » se juge au moment du choix, contre la cible d'avant ; jugée plus tôt, elle ne laissait passer personne et le sort ne se lançait pas. *Un porteur parti se lit sur son instantané* (`lki.attaches`) : c'est par lui que « whenever equipped creature dies » se déclenche. *La couverture range une expression sous sa famille* (`Count$Landfall`) sans regarder ses arguments (`Landfall.3.1`) : le lot F338 vient d'un audit qui a évalué toutes les expressions des cartes complètes et relevé celles qui tombaient dans le « sinon 0 » de `forgeExpression()` — une centaine de cartes, dont Fatal Push et les Myojin.
  - **Limites assumées** : Max speed ne vaut que pour la carte elle-même ; l'`Activator$ Player` exclut les coûts {T} et l'IA n'en profite pas ; Storied se juge à la demande ; Teamwork et Epic sont vérifiés par une partie courte, non par une partie entière ; le plafond de marqueurs des Clockwork n'a pas de test de comportement ; `ConditionActivationLimit` compte toutes les capacités activées de la source, non la seule capacité écrite (les trois cartes n'en ont qu'une) ; Trample sur planeswalker ne répartit le surplus vers le joueur que si la créature est bloquée. ; Battletide Alchemist ne prévient que les dégâts de son contrôleur.
  - **Lots F336 à F346 : relire les cartes qu'on croyait complètes.** Une bonne part du travail a porté sur des cartes déjà comptées entières qui jouaient faux. *Un audit évalue ce que la couverture ne fait que nommer* : les expressions qui retombaient à zéro (F338, F344), les filtres que rien ne jugeait (F339), les cibles qu'aucun plateau garni ne satisfait (F343). *Attaquer un joueur est un évènement par joueur* (F345) : `attaquantsContre`, émis par `emetParDefenseur()` après `attaquants`, si bien que « whenever you attack a player » se déclenche une fois par défenseur. *Un sort peut porter des mots-clés sur la pile* (`MOTS_SUR_PILE`, F345 ; `o.motsPile`, F346) : lien de vie et contact mortel accordés à un sort sont lus par ses dégâts. *La condition d'une ligne de sort retient le lancement* (`sortInterdit()`, F346) : « cast this spell only if you've been attacked this step » n'était jugé qu'à la résolution, et le sort se lançait pour rien. *Un effet confié à un autre joueur garde la mémoire de qui l'a créé* (`EffectOwner$`, F346) : « ses créatures ne peuvent pas vous attaquer » appartient à l'adversaire et se souvient de nous.
  - **Lots F348 et F349 : des remplacements qui manquaient, et la protection entière.** *Un remplacement ne s'applique pas à ce qu'il fait lui-même* (`P.gestesEnCours`). *Une protection fait tomber ce qui était attaché* (règle 702.16) : aura au cimetière, équipement détaché, sauf ce que la carte épargne (`_statSauf`). *Un filtre de protection se juge depuis la carte qui l'accorde* (`repondProtection()`), qui seule porte la couleur, le type, le nombre ou le joueur choisi : Flickering Ward, True-Name Nemesis ou Riders of Gavony étaient comptées entières et ne protégeaient de rien. *Les suites immédiates se jouent avant que quiconque ait la priorité* (`priorite()`), et non après l'action suivante.
  - **Lot F350 : des statiques rares.** *Un porte-drapeau s'impose au choix des cibles* (`drapeauExige()`, lu par `choisitCibles()`) des sorts et des capacités activées, jamais des déclencheurs. *Tout déphasage passe par `dephase()`*, qui émet l'évènement et respecte `CantPhaseOut`. *La statique d'un terrain qui se donne son propre type ne s'efface pas elle-même* (`soi`, js/jeu/jeuCouches.js) : Multiversal Passage faisait osciller les couches jusqu'à la partie nulle.
  - **Lot F351 : des gestes que personne n'annonçait.** *Un vote est noté au passage de la question* (`choisitUn()`, `choisitCartes()`), quelle que soit sa forme, et l'évènement `vote` porte toutes les voix une fois le vote joué. *Enfourcher n'est pas équiper* : les deux paient de la même façon, mais `Crewed` n'entend plus un `Saddle`. *« Au hasard » veut dire que personne ne choisit* : `ChangeZone | AtRandom$ True` laissait le joueur prendre la carte qu'il voulait — une quarantaine de cartes comptées entières (Make a Wish, Charmbreaker Devils) jouaient trop fort.
  - **Lot F352 : une ligne manquante, une carte.** *Fixer un total de vie, c'est gagner ou perdre la différence* (`fixeVie()`) : les déclencheurs l'entendent, et l'échange avec un seul joueur ciblé (Mirror Universe) se fait enfin avec soi. *Le sort quitte la pile en se résolvant, et ses cibles avec lui* : `emet()` les joint aux dégâts qu'il inflige, sans quoi Imodane ne saurait pas qu'il n'en avait qu'une. *« Any number of » se choisit d'un bloc* : une quinzaine de cartes ne faisaient défausser qu'une carte. *`CardCounters.ALL` compte tous les genres*, là où il cherchait un marqueur nommé « all ».
  - **Lot F353 : des cartes « complètes » qui ne faisaient pas ce qu'elles disent.** Aucune carte de plus, mais une centaine de corrigées. *Une restriction de mana inconnue répondait non* : le mana d'une pierre de force ne payait rien du tout. `manaPermis()` apprend ce qu'un mana **ne peut pas** payer (`CantCastNonArtifactSpells`…), ce que le coût doit contenir, et les gestes ; en échange, qui paie dit ce qu'il paie — `{capacite, cap}`, `{retourne}`, `{presage}`, `{equip}`, `{cumul}`. *Un mana restreint le reste* quand il en reste. *`Defined$` nomme celui qui reçoit* : le mana de Vernal Bloom va au contrôleur de la Forêt engagée, non à celui de l'enchantement.
  - **Lot F354 : ce qui se décide en lançant.** *Une statique qui vise un sort sur la pile compte dès la main* quand elle accorde une façon de le lancer (Henzie, Amazing Spider-Man) : elle devient une variante de plus (`AccordeLancer`). *Un effet posé par le lancement promet des marqueurs au sort lui-même* (`marqueursPromis`), qui les porte jusqu'à son arrivée. *Une carte modale peut se transformer* (`modaleTransformable`) : Eddie Brock, Norman Osborn et neuf autres, comptées entières, ne changeaient jamais de face. *`Remembered$Amount` compte des cartes, non des images* : une créature sacrifiée était retenue telle qu'elle était et telle qu'elle repose. *Une permission réservée à une variante* (`ValidSA$ Spell.Blitz`) n'en est pas une de jouer la carte à son coût ordinaire (Tenacious Underdog). [doc/couverture-detail.md](doc/couverture-detail.md) est remesurée.
  - **Lot F355 : les cartes de Commander encore incomplètes, et la copie d'une capacité.** Opposition Agent détourne la fouille : c'est lui qui choisit, la carte part en exil et il peut la jouer avec n'importe quel mana ; pour cela, `ChangeZone` ne pose plus `qv.chercher` que si la bibliothèque est vraiment fouillée. Quinze autres cartes : Gollum, Gonti, Gogo, Tamiyo, Nils, Hela, Quicksilver Elemental, Grell Philosopher, Master of the Wild Hunt, Rebbec, Ghostly Dancers, Deification, Mila, The Holodeck, Vulcan Mind-Meld. Trois défauts corrigés au passage : copier une capacité **visée** sur la pile (Strionic Resonator, Lithoform Engine, et douze autres) ne copiait rien (`copieCapacite()`) ; un choix dont la condition n'est pas tenue ne se propose plus ; les coups d'un même combat se jugent sur le monarque d'avant le premier (`roi`).
  - **Lot F356 : vingt-trois commandants et voisins, et cinq défauts de cartes dites complètes.** Hogaak ne se paie d'aucun mana, Draugr Necromancer accepte le mana neigeux pour toute couleur, Avatar Aang entend les quatre maîtrises, Kytheon compte ses compagnons d'attaque, Alania compte le premier sort de chaque sorte, Soulfire Grand Master offre un rachat. En les jouant, cinq défauts sont apparus, qui touchaient des cartes déjà comptées : une carte qui « revient transformée » entre maintenant directement par sa face arrière (`faceArriere()`) — les planeswalkers de Magic Origins arrivaient sans loyauté et mouraient aussitôt ; un filtre dont le premier mot désigne une carte (`TargetedCard.sameName`, `Remembered.sameName`) se juge depuis elle — Surgical Extraction, Extirpate ou Lobotomy ne trouvaient rien ; un remplacement par l'exil pose ses marqueurs (Dauthi Voidwalker, Rayami, Darigaaz) ; la convocation paie un mana hybride ; `SetState | RememberChanged` retient ce qui a changé de face.
  - **Lot F357 : les sorts muets.** Chaque éphémère et chaque rituel dit complet (6 700) est lancé deux fois sur la même table, une fois vidé de ses effets : ceux dont les deux tables se ressemblent ne font rien. Une vingtaine de causes en sont sorties, pour une soixantaine de cartes que la couverture croyait comprises (`js/forge/regles/forgeMuets.js`) : « support N » ne visait personne (dix-neuf cartes) ; un sort de hantise n'avait pas d'effet et ne hantait pas ; « you gain hexproof » ou « shroud » ne protégeait que des permanents, jamais le joueur ; Friendly Rivalry, Cytoshape, Sinister Reflections, Endemic Plague, Strip Bare, Enchantment Alteration et Spoils of War ne trouvaient pas leur objet ; `TargetedPlayer$CreaturesInPlay` et `ConditionGE2 SpellsCastThisTurn` (Mindbreak Trap, Lavaball Trap, Smuggler's Share) valaient zéro. La couverture dit que chaque mot est connu ; elle ne dit pas que la phrase fait quelque chose.
  - **Lot F358 : les capacités muettes.** Le même crible, passé sur 12 300 entrées en jeu et capacités activées (`js/forge/regles/forgeMuetsB.js`). Le plus gênant : le X d'une capacité activée n'était jamais demandé, il valait toujours le maximum payable ; et « target creature with mana value X » se jugeait avant que X soit choisi, donc avec X nul — une trentaine de capacités ne visaient que les jetons. X se choisit désormais d'abord, parmi les valeurs pour lesquelles il existe une cible. Nykthos et Nyx Lotus ne versaient aucun mana ; « target opponent gains control of it » ne donnait rien (quinze cartes) ; « a card an opponent owns » n'était cherchée que dans son propre exil (les processeurs d'Eldrazi) ; « you may tap it » ne se proposait pas ; « that player adds {G}{G} » payait le contrôleur de la source ; et un effet sans cible ni désignation porte enfin sur sa source.
  - **Lot F359 : les coûts dont les cartes se tiennent.** `cout.lot` (`js/forge/regles/forgeCoutsLies.js`) porte un descripteur par carte à prendre et ce qui les lie. Deux morceaux du même genre s'effaçaient l'un l'autre : Jarad revenait contre une seule forêt, les cinq Hérauts d'Alara contre une seule créature, Foil contre une seule carte. « Two cards with the same name », « with different names », « that share a color », « that share a creature type » n'étaient jamais payables (Sphinx of the Chimes, Ormos, Illuminated Folio, Weight of Conscience), pas plus que « the last card you drew this turn » (Jandor's Ring). « Remove a +1/+1 counter from a creature you control » ôtait le marqueur de la source au lieu de la créature choisie (Ghave, Quillspike, Bolrac-Clan Crusher, une quinzaine de cartes). Goblin Welder et Mutiny visent leur seconde cible chez le contrôleur de la première, et Magewright's Stone voit les capacités de mana.
  - **Lot F360 : « arrivée ce tour depuis… », et trois filtres muets.** `ThisTurnEnteredFrom_Battlefield` ne regardait que les cartes entrées **en jeu** : une carte mise au cimetière ou en exil ce tour n'y répondait jamais, et Faith's Reward, Second Sunrise, Thrilling Encore, Brought Back, Salvager of Ruin et une trentaine d'autres ne rendaient rien. Chaque carte porte désormais sa provenance (`o.venuDe`, `o.venuTour`, posés par `deplace()`). Un nom à virgule (« another card named Baru, Fist of Krosa ») se coupait en deux filtres : les six capacités de grandeur étaient impayables. Wicked Akuba et Hope of Ghirapur ne trouvaient pas le joueur que la source a blessé ce tour, faute de contexte de cible.
  - **Lot F361 : ce qu'une seule carte demandait encore, I.** `forgeDerniersA.js` joue vingt-cinq cartes dont chacune butait sur un paramètre à elle : un modèle choisi par chaque ami (Zndrsplt's Judgment), un second viseur nommé par la première cible (Mogg Assassin), un coût lu sur la créature enchantée (Merseine), un échange avec un sort (Perplexing Chimera), une hausse si l'on ne vise pas chez soi (Mavinda), Teferi, Timeless Voyager, Soulfire Eruption, Serpentine Spike, Death in Heaven… **« X cibles » n'en offrait qu'une** : le mécanisme attendait un `Announce$` que les scripts n'écrivent plus, et 88 cartes dites complètes (Curse of the Swine, Crackle with Power, By Force, Candelabra of Tawnos) ne visaient qu'un objet ; `forgeCiblesX.js` lit le X payé lui-même, y compris quand il vient d'une défausse (Vengeful Dreams). Trois autres défauts trouvés en chemin : un déclencheur réflexe né d'un sort n'avait plus de source une fois le sort parti, et ses dégâts se perdaient ; un marqueur « de plus ou de moins » d'une sorte dite ne se posait jamais le premier (Plague Boiler) ; un permanent qui se sacrifie lui-même n'était pas retenu.
  - **Lot F362 : ce qu'une seule carte demandait encore, II.** Vingt-deux cartes de plus (`forgeDerniersB.js`). Un modèle qui n'est dans aucune zone, nommé au hasard puis copié en jeton (The Ash Lizard, The Crab Queen, Who's That Praetor?, The Disciple of Nissa, Svega) ; le flashback plus ou moins cher (Catalyst Stone) et les capacités du cimetière (Convergence of Dominion) ; le travail d'équipe, son flash réservé à cette façon de lancer, et ce qui l'écoute (Quantum Reduction, Virtual Assistant, Agent Maria Hill) ; la carte qui se permet elle-même d'être jouée du dessus de la bibliothèque (Pearl Lake Warden) ou gratuitement de la main (Qasali Ambusher) ; des marqueurs de plusieurs sortes promis au prochain sort (Tenacious Pup, Arcane Archery) ; la prévention selon ce qui inflige (Bronze Horse, Silhouette). En chemin : « a card chosen at random from among… » posait la question au joueur ; le hasard tranche désormais.
  - **Lot F363 : ce qu'une seule carte demandait encore, III.** Trente cartes de plus (`forgeDerniersC.js`, `forgeDerniersD.js`), et des lectures fausses sur des cartes que l'on disait tenues. « You gain life equal to the life lost this way » ne rendait rien (Gray Merchant of Asphodel, Exsanguinate, Kokusho et une quinzaine d'autres) : `LoseLife` range maintenant ce qu'il a pris dans `AFLifeLost`. « Deals exactly N damage » partait pour n'importe quelle quantité (Ghyrson Starn, Taii Wakeen, Dragonborn Champion). « The second time this ability has resolved this turn » comptait toutes les capacités du permanent. Le X doublé d'un sort de permanent ne suivait pas la carte (Unbound Flourishing). Les cartes neuves : des coûts qui se lisent au moment de payer (Skeleton Scavengers, Back from the Brink), un autre coût que seuls des trésors paient (Security Rhox), la couleur du mana neigeux (Boreal Outrider) ; des choix rendus à qui les fait (Infernal Denizen, Turf War) ; des copies dont on garde ou retire un trait (The Fourteenth Doctor, Killer Cosplay, Inchblade Companion) ; des effets bornés par le dégagement d'un autre (Orcish Farmer, Telekinesis). Liquid Fire choisit son nombre à la résolution, et Personal Incarnation ne s'active que par un propriétaire qui la contrôle : deux simplifications.
  - **Lot F364 : ce qu'une animation donne, et ce qu'une seule carte demandait encore, V.** Trente-deux cartes de plus (`forgeDerniersE.js`, `forgeDerniersF.js`), et une désignation qui manquait : « la créature que l'on vient de blesser » (`TriggeredTarget` d'une blessure à une créature) ne désignait personne, si bien que Stinkweed Imp, Phage, Kashi-Tribe Reaver et une cinquantaine d'autres se déclenchaient pour rien. Une animation porte maintenant des remplacements, pour un tour ou pour toujours, jusque sur le sort qui se résout (Elemental Expressionist, Ethereal Grasp, Conductive Current) ; une capacité qui s'accorde elle-même se compile un étage à la fois (Snarlfang Vermin). Une garde laisse choisir entre se défausser et payer (Titania) ; un autre joueur peut payer le prix d'un sort pour le contrecarrer (Ice Cave) ; une carte de la main devient un commandant (Champions of Archery). Simplifications : « waterbend » reste du mana ordinaire (Hama), et Wall of Shadows juge ce qu'une source sait viser sur toutes ses capacités à la fois.
  - **Lot F365 : du mana venu d'ailleurs, et ce qu'une seule carte demandait encore, VI.** Vingt-cinq cartes de plus (`forgeDerniersG.js`, `forgeDerniersH.js`), et trois défauts corrigés au passage. « You may tap X untapped Myr » (Myr Battlesphere, Campsite Cuisine, Nyssa, Sephiroth) : le X d'un coût payé à la résolution, quand il n'est pas du mana, valait toujours zéro ; il se choisit. Retirer un marqueur à tous (`RemoveCounterAll`) n'annonçait rien à ce qui attend « when a counter is removed ». Et une capacité donnée à une carte hors du champ n'était jamais proposée. Côté mana : une capacité que chacun active à son tour (Mana Cache), depuis le cimetière (Jack-o'-Lantern), ou selon le terrain adverse qu'on dégage (Benthic Explorers) ; un mana teinté par un effet (`manaTeinte` : False Dawn, Chaos Moon, Quarum Trench Gnomes). Une carte changée pour toujours l'est dans sa définition, copiée pour elle seule (`refaitCarte()` : Thought Partition, Phyresis Roach). Simplifications : Sabertooth Cobra propose de payer à chaque étape de fin plutôt qu'à tout moment, et la carte que Firestorm Phoenix laisse en main n'est pas montrée.
  - **Lot F366 : ce qu'une seule carte demandait encore, VII.** Quatorze cartes de plus (`forgeDerniersI.js`). *Jouer ce qu'on ne pouvait pas* : la main d'un adversaire (Sen Triplets : `cartesPermises()` y regarde, et `variantesSort()` accepte une permission sur une main qui n'est pas la sienne), deux des cartes exilées et pas trois (`MayPlayLimit$ 2`, compté sur ce qui donne la permission : March of Reckless Joy), le premier sort de chacun gratuit (Weftwalking), un sort trouvé en cherchant dans sa bibliothèque (Panglacial Wurm, proposé juste avant la recherche et non pendant). *Copier et prendre* : ce qui entrera ensuite entre comme la copie d'une créature déjà choisie, marqueurs d'entrée compris (`P.reflet` : Mystic Reflection) ; le jeton de The Book of Vile Darkness reçoit les déclencheurs des cartes exilées pour lui ; Sarkhan change pour toujours le coût des Dragons de la main (`refaitCarte()`). *Combat et pile* : des blessures qu'on ne prévient ni ne détourne (Whippoorwill), un attaquant non bloqué qui frappe une créature (`cibleNonBloque()` : Cunning Giant), la seconde fendue selon le mana dépensé (Shadow the Hedgehog), un sort contrecarré seulement s'il détruirait un de nos terrains, lu sur ses effets et ses cibles (`detruirait()` : Equinox).
  - **Lot F367 : les coûts, les dés et l'échange de textes.** Vingt-trois cartes de plus (`forgeDerniersJ.js`, `forgeDerniersK.js`), dont Deadpool et Xenosquirrels, que le relevé EDHREC réclamait, et un défaut corrigé : une enveloppe de `maxX()` (`forgeRaresF.js`) perdait ce qu'on payait, si bien que le mana réservé (Eldrazi Temple) ne comptait plus dans le X d'un sort, et que sa couleur imposée n'y bornait rien. *Les coûts* : un X qui n'est pas du mana se borne par le bas et par le haut (Corpseweft, Baba Lysaga) ou ne prend que les sommes qu'on peut faire (Fabrication Foundry), un X en noir ou en rouge (Soul Burn) ou d'autant de couleurs différentes (Emblazoned Golem), du mana offert en plus (Chorus of the Conclave). *Les dés* : un jet gardé sur la carte et relancé (Centaur of Attention), un jet qu'un marqueur corrige (Xenosquirrels), et `hasard` sur les évènements où le sort a choisi (Chira). *Les permanents* : une fortification est un équipement de terrain (Darksteel Garrison, C.A.M.P.) ; deux créatures échangent tout ce qui n'est pas leur nom, leur coût, leurs types ni leur force (`texteDe()` : Deadpool, Exchange of Words) ; `P.causeDeclenchee` dit quel déclencheur fait partir un permanent (The Master, Multiplied). Trois cartes ne parlent que du dé planaire ou du voyage entre les plans : hors d'une partie de plans, ces lignes-là ne font rien, et la carte est entière.
  - **Lot F368 : les cibles détournées, les devinettes et le mana des autres.** Vingt cartes de plus (`forgeDerniersL.js`, `forgeDerniersM.js`). *Les cibles* : `retireAuSort()` rechoisit une cible au hasard parmi les légales (Grip of Chaos, qui entend aussi les capacités déclenchées ; Chef's Kiss, dont la copie se retient à part puisqu'elle n'est pas un objet), `Chooser` la donne à choisir à un autre (Psychic Battle, Sudden Substitution), et un sort peut porter une capacité qui s'active pendant qu'il attend sur la pile (Lightning Storm, `zone: 'pile'`). *Les nombres* : tenus secrets, devinés ou comparés (The Toymaker's Trap, Expert-Level Safe), et comptés par tour (The Celestial Toymaker) ; une enchère à deux (Mages' Contest), une ronde de paiements en vie (Plague of Vermin), des totaux redistribués (Reverse the Sands). *Le mana* : les terrains d'un autre donnent pour lui, puis sa réserve passe chez nous (Drain Power) ou se compte (Pygmy Hippo) ; un coût additionnel payé tant de fois en deux couleurs fait une façon de lancer par compte (Primitive Justice) ; un marais dû par symbole noir (Drought), sauf quand le coût sacrifie déjà autre chose : là, l'action se tait. *Le reste* : une pile exilée et mélangée qu'on pioche à la place de la sienne (Parallel Thoughts, Mangara's Tome), un remplacement de pioche qui lit enfin la mémoire du permanent.
  - **Lot F369 : la réserve, et les cartes tirées de toutes celles qui existent.** Trente-deux cartes de plus, et une trentaine qui étaient dites jouées mais ne faisaient rien (`js/forge/regles/forgeReserve.js`, `forgeDerniersN.js`, `forgeDerniersO.js`). *La réserve* : `J.reserve`, une zone que les effets lisent comme une autre (`ZONES_FORGE.Sideboard`) mais que `ZONES_JOUEUR` ignore, remplie par le siège. `reserveDuDeck()` ne l'apporte que si une carte du deck puise hors de la partie ou fait apprendre : la partie, la signature et les fiches demandées des autres decks ne changent pas. Burning Wish, Karn, the Great Creator ou Spawnsire of Ulamog y trouvent enfin des cartes, « apprendre » y prend une leçon, et Wish ou Frontier Explorer laissent en jouer une. *Les grimoires* : filtrés, tirés à plusieurs, posés avec des marqueurs ou attachés (Tajic, Volatile Orbit, Perforator Crocodile) ; « a random creature card with mana value X » tire parmi les scripts de l'appareil (Pool of Vigorous Growth, Momir Vig). *Les faveurs* servent autant de fois que `BoonAmount$` le dit. *Une panne ancienne* : `forgeCartesJeton.js`, chargé après `forgeConjure.js`, avalait toute conjuration vers la bibliothèque ou le cimetière qui n'était pas un simple nom ; Oracle of the Alpha ne mélangeait rien.
  - **Lot F370 : le hasard des vieilles cartes, tous les noms, et la source qui s'en va.** Dix-huit cartes de plus (`forgeDerniersP.js`, `forgeDerniersQ.js`). *Le hasard* : créatures et joueurs ne font qu'un lot (`cibleAuHasard()`), les sorts en cours peuvent être tirés (Faerie Dragon, Whimsy), trois offres sortent parmi huit (Davriel), et Typhoid Mary ne laisse choisir qu'après une défausse (`modes.hasardSi`). *Les noms* : une créature équipée de Spy Kit répond à tout filtre `named…` qui désigne une créature non légendaire. *Les coûts* : la convocation sans couleurs (Explosive Singularity), l'équipement lancé (Captain America), l'artefact exilé du champ ou du cimetière (Cogwork Progenitor), la première exhumation gratuite (Highway Reaver). *Trois objets qui changent de nature* : Takklemaggot passe d'une victime à l'autre puis reste en enchantement, Magar pose un rituel face cachée, Tahngarth se prête le temps d'un combat (`o.preteCombat`). *Une panne ancienne* : une capacité déclenchée dont la source quittait le champ avant de se résoudre perdait cette source. `deplace()` laisse désormais son instantané à ce qui attend, et `sourcePartie()` retrouve la carte dans la zone que l'effet nomme ; Nurgle's Rot revient enfin en main.
  - **Lot F371 : les rives, le cercueil, les brumes et le tour à l'envers.** Dix-sept cartes de plus (`forgeDerniersR.js`, `forgeDerniersS.js`), dont chacune a sa règle à elle. *Le combat* : Raging River note une rive par créature (`P.combat.rives`), Camouflage répond à la question des bloqueurs avec des piles tirées au sort. *Ce qui part et revient* : Tawnos's Coffin tient la créature, ses marqueurs et ses auras sous l'objet qu'il est (`P.cercueils`). *Les textes* : Swirl the Mists relit chaque définition avec un seul mot de couleur, et rend la vraie quand elle s'en va. *Le tour* : Topsy Turvy remplace la file des étapes, puis inverse l'ordre des joueurs à partir de trois. *Les pioches* : Shared Fate exile chez l'adversaire (`MayPlayPlayer$ Exiler`), Unpredictable Cyclone reconnaît la pioche d'un recyclage. *Deux pannes anciennes* : une carte manifestée ou camouflée ne se retournait jamais pour son coût de mana, elle le peut maintenant (`js/forge/regles/forgeManifeste.js`) ; et la copie d'une carte qu'un effet laisse lancer était toujours gratuite, elle se paie désormais quand la carte ne dit pas le contraire (Demilich, God-Eternal Kefnet, Founding the Third Path, Blue Mage's Cane).
  - **Lot F372 : la téléportation, les secteurs et ce qui quitte la partie, et trois pannes anciennes.** Dix-huit cartes de plus (`forgeDerniersT.js`, `forgeDerniersU.js`) : Scotty accorde « beam me up » comme on accorde un flashback ; Summitfest écoute de n'importe quelle zone ; Tazri donne un mana des couleurs de la créature, si elle a une autre capacité ; Space Beleren range les créatures en trois secteurs (`o.secteur`) ; Urza tire une capacité parmi celles qui ont une cible ; Booster Tutor et Roalesk puisent dans les scripts de l'appareil (`cartesDesScripts()`), sans rareté ni édition ; une carte « retirée de la partie » passe par l'exil puis n'est plus nulle part (`retireDeLaPartie()`). *Trois pannes trouvées en chemin* : un tuteur « sur le dessus » (Worldly Tutor, Vampiric Tutor, une centaine de cartes) posait la carte puis mélangeait, et la perdait ; un coût « défaussez votre main » écrit `Discard<1/Hand>` ne se payait jamais (Slate of Ancestry et une vingtaine d'autres) ; « whenever a player loses the game » ne s'entendait pas, le perdant ne répondant plus à aucun filtre. La copie d'une aura naît maintenant attachée. *Simplification* : personne n'aide à payer un sort (« assist »), le déclencheur de Yume n'a donc rien à entendre.
  - **Lot F373 : la mise, la propriété et les parties dans la partie.** Quinze cartes de plus (`forgeDerniersV.js`, `forgeDerniersW.js`, `forgeSousPartie.js`) : une carte misée part en exil marquée (`o.mise`) ; Bronze Tablet, Tempest Efreet, Timmerian Fiends et Darkpact changent le propriétaire d'une carte (`changeProprietaire()`) ; Volrath's Shapeshifter prend le texte de la créature du dessus du cimetière ; Discord laisse lancer une copie tirée au sort (`o.lancable`, dont se sert aussi Ice Cauldron) ; Ertai's Meddling remet sur la pile le sort même, avec ses cibles ; Word of Command fait répondre celui qui le lance à la place de l'adversaire (`P.ordre`). Shahrazad, Enter the Dungeon et The Countdown Is at One jouent une vraie petite partie : `changeEtatPartie()` prête le même objet `P` à une partie neuve, puis lui rend son état ; seuls le hasard, le journal, la consigne et les numéros d'objets sont communs. *Simplifications* : Blood of the Martyr demande quelles créatures protéger avant les dégâts, et non à chaque point ; Martyrdom demande le nombre de points plutôt que d'être activé autant de fois ; une carte de la grande partie ne se va pas chercher depuis la petite. Restent Chaos Orb et Falling Star (un jeu d'adresse) et trois cartes qui parlent de la couleur de la bordure, que les scripts ne donnent pas.
  - **Où l'on en est après le lot F373**, sur les 34 483 scripts de Forge : **33 926 cartes entières**, 425 partielles, 132 injouables. Plus de la moitié du reste (490 cartes) appartient à des jeux à part.
- **Ce qu'on a laissé** et pourquoi : les plans et le chaos (178 cartes), les machinations (101), les autocollants (93), les engins (65), les attractions qu'on visite (30) et les conspirations (23), des sous-jeux entiers avec leur propre paquet. Les 67 autres cartes manquent chacune d'une ligne rare : une réduction de coût qui ne se construit pas, un déclencheur rare. L'IA, elle, ne forme pas de bande.

**La force du moment, ou l'imprimée** (`js/jeu/jeuCaracteristiques.js`, `js/forge/regles/forgeStatiques.js`, `js/forge/lecture/forgeValide.js`, `js/forge/regles/forgeManaChaque.js`)

- **Un filtre juge sur la force du moment, sauf pendant qu'elle se calcule.** Fanatic of Rhonas ignorait une 2/2 portée à 4 par un marqueur et un équipement : sa condition se lisait sur l'imprimé, comme toute statique. Ce repli n'est nécessaire que dans `car()`, qui tournerait en rond ; `jugeSurImprime()` le borne à ce calcul, à la passe des couches et aux statiques accordées. Activations, combat et dégagement (Meekstone) lisent la force réelle.
- **Les interdictions viennent après la force** (`poseInterdits()`) : « can't attack or block unless you control another creature with power 4 or greater » (Rhonas), « creatures you control with power or toughness 1 or less can't be blocked » (Tetsuko). `car()` pose d'abord les caractéristiques, puis ce qu'elles interdisent.
- **Les couleurs et les mots-clés avant la force** (`avantForce()`, lot F347) : « creatures you control with flying get +1/+1 » (Favorable Winds) ignorait le vol tenu d'une aura, d'un équipement, d'un marqueur ou d'une pompe. Un filtre lu pendant le calcul demande désormais les mots-clés et les couleurs du moment ; seul celui qu'on lit pour les établir s'en tient à l'imprimé, ce qui ferme la boucle. Les types passent, eux, par `couchesStatiques()`.
- **Une source à choix inégaux** (« G » ou « GGGG ») : quand le paiement automatique échoue, il essaie chaque option entière. Avant, une telle source ne payait qu'un mana de couleur.

## La synchronisation entre appareils

Un même atelier sur deux PC, par un dossier d'application Dropbox — aucun serveur de l'atelier
n'est en jeu, les données vont de ce navigateur au nuage et en reviennent. Trois décisions la
gouvernent.

**Trois étages, fusionnés différemment** (`js/cloud/nuagePaquet.js`). Le **fond** — la collection, les
acquisitions en cours, les decks avec tout ce qu'ils portent, les cubes, le format personnalisé, les préférences d'achat — est l'intention
du joueur, et se fusionne carte par carte. Les decks y forment un étage à eux, fusionné **dossier par
dossier puis carte par carte** (`fusionneDecks()`, `js/cloud/nuageFusion.js`) ; **aucun marqueur de
suppression n'est nécessaire**, la base à trois côtés tranchant seule les deux cas qui comptent — un
dossier présent dans la base et absent d'un côté y a été supprimé, un dossier absent de la base et
présent d'un côté y a été créé. Les clés de deck sont tirées au sort et non numérotées : deux
appareils qui créent chacun un deck hors ligne ne doivent pas se réclamer la même. Le deck **ouvert**
ne voyage pas — c'est de la vue, comme l'onglet. La **vue** — vues, colonnes, groupements, tris, filtres, barre de mana, onglet, plis,
thème, et les réglages qui dépendent de la machine comme le nombre de cartes examinées ou
l'archivage du catalogue — **ne voyage pas** : un vingt-sept pouces et un portable ne veulent pas le
même nombre de colonnes. Le **cache** des cartes complétées par Scryfall — visuels, textes, prix —
voyage en union sans conflit possible, et c'est lui qui fait le vrai gain : sans lui, le second
appareil refait des centaines d'appels pour retrouver ce que le premier savait déjà. Le paquet est
une projection de `snapshot()` et se verse par `restore()` : la vue reste locale **par son absence
du paquet**, non par une liste d'exceptions à tenir à jour.

**Un calendrier court** (`js/cloud/nuage.js`). Un seul tour est automatique : celui de l'ouverture, si « Synchroniser à
l'ouverture » est cochée ; ensuite, rien ne part chez Dropbox sans « Synchroniser maintenant ». Il y avait aussi un tour
après chaque geste (au plus toutes les quinze secondes) et au retour sur l'onglet, et il tournait en pleine partie. Surtout,
il bouclait : « *N* cartes reçues », le même *N* à chaque tour. Deux causes. `restore()` ne recopiait ni le texte
complet ni le prix d'une carte que l'appareil connaissait déjà (un import de liste, sans texte) : la copie du nuage
restait « plus garnie » que la nôtre après chaque versement, donc « reçue » de nouveau — et le versement relançait une
sauvegarde, donc un tour. `restore()` les recopie maintenant, et `fusionnePaquets()` ne compte plus rien comme reçu
quand la révision du distant est celle de notre dernier accord (`NUAGE.rev`) : personne n'a écrit depuis. Qui ne
synchronise plus après chaque geste doit donc penser au bouton avant de changer d'appareil.

**Une fusion à trois côtés** (`js/cloud/nuageFusion.js`) : le local, le distant, et la **base** — le fond
au dernier accord, gardée dans IndexedDB. Sans elle, trois exemplaires d'un côté et deux de l'autre
sont indiscernables d'une suppression. Un seul cas reste indécidable — les deux côtés ont bougé
différemment sur la même carte —, la plus grande quantité est retenue et la carte est **nommée**
dans la fenêtre : une fusion qui tranche en silence est une perte de données polie. `idbVider()`
épargne cette base, sans quoi décocher l'archivage du catalogue effacerait la mémoire des accords.

**Un vrai verrou d'écriture** (`js/cloud/nuageDropbox.js`). Dropbox a été préféré à Google Drive pour
trois raisons tenant à ce qu'une page sans serveur peut faire : le flux PKCE n'exige aucun secret
d'application, `token_access_type=offline` rend un jeton de rafraîchissement sans échéance — on se
connecte une fois par appareil —, et `files/upload` en mode `update` exige le `rev` du fichier qu'on
croit remplacer, refusant en 409 si l'autre appareil a écrit entre-temps. L'API de Google Drive n'a
pas d'équivalent depuis qu'elle a retiré les `ETag`, et son jeton ne vit qu'une heure. Un tour se
fait toujours dans le même ordre — **tirer, fusionner, verser, pousser** — et un conflit de `rev` se
rejoue une fois sur le nouveau distant.

**Revenir en arrière** (`js/cloud/nuageVersions.js`, `js/fenetres/fenVersions.js`). Dropbox garde chaque écriture du fichier
comme une révision — trente jours, cent quatre-vingts sur une offre professionnelle — et l'atelier n'en tient
aucune copie : `dbxVersions()` lit la liste (`files/list_revisions`), `dbxLire('rev:…')` une version. Choisir
une ligne ne fait que **lire** ; seul « Restaurer cette version » agit. Restaurer **ajoute une page à
l'histoire, il ne la réécrit pas** : la version choisie est versée, puis poussée comme la plus récente,
et celle qu'elle remplace reste dans la liste. Un tour ordinaire passe d'abord, pour que ce que cet appareil
avait de non envoyé figure dans la révision remplacée. L'autre appareil la reçoit comme n'importe quel
accord, par la fusion à trois côtés. Lister demande la permission `files.metadata.read`, que la
synchronisation seule n'exige pas : un jeton accordé avant qu'on la coche ne l'a pas, et il faut
reconnecter l'appareil. Une réponse `missing_scope` est donc distinguée d'un jeton mort (`err.portee`) — elle
ne doit pas effacer les jetons.

La sauvegarde locale, elle, garde son marqueur `v: 1`. Le passer à 2 ferait qu'un atelier resté sur
le code d'hier rejetterait la sauvegarde — `restore()` refuse `d.v !== 1` — puis l'écraserait par un
état vide à la première sauvegarde différée : une perte de données. La migration se reconnaît donc à
l'**absence de `d.decks`**, comme celle de `d.view`, `d.colonnes` et `d.sort` avant elle ; le deck
d'hier devient « Mon deck », avec ses cartes, son commandant, son format, son budget et ses
objectifs. Par la même prudence, `snapshot()` recopie le deck ouvert sous les anciennes clés le temps
d'une version : quelques centaines d'octets, négligeables devant `cartes` et `enrich`, qui rendent
son deck à un atelier resté en arrière au lieu d'une page vide.

La configuration — jetons, chemin, `rev`, nom de l'appareil — vit dans une **clé à elle**,
`mtg-atelier-nuage`, et non dans `snapshot()` : versée dans l'instantané, elle voyagerait jusqu'à
l'autre PC et y écraserait son jeton et son `rev`, les deux appareils se battant alors pour le même
verrou. C'est la seconde exception à la règle, après le thème. Se connecter demande une origine
`http` — Dropbox ne revient que sur une adresse qu'il a pu enregistrer, et `file://` n'en est pas
une : la section le dit et propose GitHub Pages ou `python3 -m http.server`. Tout le reste de
l'atelier fonctionne sans cela.

La feuille de style et les modules portent un marqueur de version dans leur adresse
(`?v=…`, `index.html`). Sans lui, un navigateur relit la page en gardant en cache ce qu'elle
charge : tant que chacun tenait son rôle de son côté la dérive passait inaperçue, mais depuis
que la coque des onglets vit dans la page, un cache en retard donne des boutons nus et des
gestes sans effet. Le marqueur est à rehausser dès qu'un changement touche à la fois `index.html`
et ce qu'il charge.

L'ordre de chargement compte : `effets.js` définit l'analyseur qu'utilise `cartes.js`
au moment de construire la base livrée, et `liens.js` le tri des liens dont la notation, la fiche et
les pastilles se servent ensuite. Les modules partagent la portée globale ;
aucun système de modules n'est employé, afin que l'application reste utilisable
par simple ouverture du fichier, sans serveur local.

## Flux de données

```
texte oracle ──▶ effets.js (analyse) ──▶ arcs (déclencheur → effet)
                                          │
collection ──▶ etat.js (filtrage) ────────┼──▶ graphe.js (visualisation)
                                          └──▶ suggestions.js (notation) ──▶ deck.js
scryfall.js ──▶ catalogue, visuels, prix ─────▶ stockage.js (cache local)
```

## Modules

L'inventaire — chaque module, chaque fonction, son rôle — est dans
[doc/fonctions.md](doc/fonctions.md), **écrit par la machine** :

```
node outils/genDoc.js            # réécrit doc/fonctions.md
node outils/genDoc.js --verifie  # sort en erreur s'il est périmé
```

Il n'y a donc rien à tenir à la main. Le rôle de chaque fonction y est repris du commentaire qui la
précède dans le code, l'ordre des modules est lu dans `index.html`, et un nom qui change se propage
à la génération suivante. Ce tableau vivait ici : quatre cent cinquante lignes qui paraphrasaient ce
que le code affirme déjà, et qu'il fallait reprendre à chaque fonction ajoutée ou renommée — la doc
dérivait, ou coûtait un détour à chaque commit. Le présent document garde ce que le code ne dit
pas : l'architecture ci-dessus, les repères ci-dessous.

Le découpage des fichiers suit une règle : **un fichier par zone de l'écran, par fenêtre modale ou
par mécanisme**, et le plus petit possible. Ni `ui.js` ni aucun autre fourre-tout : la fenêtre des
paramètres, l'aperçu volant, l'ancre de défilement et les tuiles d'une carte vivent chacun chez eux,
et leur nom le dit — `fen*` pour une fenêtre modale. Un fichier qui passe les trois cents lignes est
un fichier à couper : on lit moins pour comprendre une pièce, et on réécrit moins pour la changer.

Ces fichiers se rangent par catégorie dans les sous-répertoires de `js/` :

| Sous-répertoire | Ce qu'il porte |
|---|---|
| `socle/` | l'état, la sauvegarde, la langue, le thème, le rendu, l'aiguillage |
| `cartes/` | la base de cartes, le catalogue, Scryfall, les éditions |
| `graphe/`, `oracle/` | le graphe et ses synergies ; le texte des cartes, compilé pour le jeu |
| `decks/`, `collection/`, `suggestions/`, `analyse/`, `simulation/` | une page de l'atelier chacun, avec ses gestes |
| `cube/` | les cubes, leur composition, le draft et ses bots |
| `table/` | la table interactive, la liaison entre navigateurs, les QR codes |
| `interface/`, `fenetres/` | les tuiles, l'aperçu, les icônes ; les fenêtres modales |
| `cloud/` | Dropbox, les versions, les réglages |
| `jeu/`, `bots/` | les règles du jeu ; le joueur automatique (`ia*.js`) |
| `forge/` | lire un script de Forge, l'exécuter, mesurer sa couverture |
| `forge/lecture/` | paramètres, expressions, filtres, désignations, cibles |
| `forge/regles/` | effets, déclencheurs, coûts, statiques, remplacements |
| `forge/motsCles/` | les mots-clés |
| `forge/cartes/` | les lots écrits pour des cartes rares ou uniques |
| `versions/` | les dictionnaires, par langue |

**Le répertoire ne dit rien de l'ordre de chargement** : seul `index.html` le fixe, et il passe d'un
répertoire à l'autre. Beaucoup de fichiers de `forge/` enveloppent une fonction posée par un autre ;
les charger répertoire par répertoire casserait le moteur. Un nom de fichier reste unique dans tout
`js/`, si bien qu'on peut le citer sans son chemin.

## Combien de cartes le moteur joue

[doc/couverture-detail.md](doc/couverture-detail.md) est **écrit par la machine**, lui aussi, après
chaque lot de cartes :

```
git clone --depth 1 https://github.com/Card-Forge/forge <forge>
node outils/genCouverture.js <forge>/forge-gui/res --edhrec=<dossier du relevé>
```

Chaque script de Forge passe par `definitionForge()`, chargé dans un `vm` de Node dans l'ordre
d'`index.html`. Le dossier du relevé garde les pages d'EDHREC : ce qui y manque est téléchargé, ce
qui y est ressert — le même dossier d'un lot à l'autre rend deux mesures comparables, un dossier neuf
refait le relevé. Le numéro du lot est le dernier que nomme ce README ; `--mesure=<fichier.json>`
garde l'état de chaque carte, pour voir ce qui avance ou recule. Ni le dépôt de Forge ni le relevé ne
se versionnent ici : les cloner et les garder hors du projet. `doc/couverture-sets.md` et
`doc/couverture-edhrec.md` ne viennent pas de cet outil.

## Qui appelle qui

L'inventaire dit ce que chaque fonction fait ; un second outil dit à qui elle parle :

```
node outils/genAppels.js                 # doc/appels.md, doc/appels.json, les deux .dot
node outils/genAppels.js --module=deck.js  # le graphe réduit à un module et ses voisins
node outils/genAppels.js --seuil=1        # le graphe des modules sans seuil
```

Il relève chaque fonction, le fichier où elle est définie et les fonctions du projet qu'elle
appelle — directement, en la passant en rappel, ou depuis un gestionnaire posé dans le HTML que
l'atelier fabrique. Le résultat va dans [doc/appels.md](doc/appels.md) et dans deux graphes
Graphviz : `doc/graphe-fonctions.dot`, où chaque fichier est une boîte et chaque fonction un nœud,
et `doc/graphe-modules.dot`, où les appels sont agrégés fichier par fichier et rangés dans les
couches déclarées par la carte ci-dessus.

Tout vivant dans la portée globale, un appel est un nom suivi d'une parenthèse : il suffit de
savoir lequel des noms rencontrés est l'un des nôtres. Encore faut-il ne pas confondre du code avec
de la prose — les fichiers sont pleins de commentaires français et de gabarits de cent lignes —, ni
prendre une clé d'objet ou un paramètre pour une référence. D'où la passe qui efface commentaires
et textes en gardant les interpolations, qui sont bien du code.

Le graphe des fonctions porte tous les appels. Celui des modules ne trace, par défaut, que les
liens d'au moins trois appels, et son titre le dit : sans seuil, tout le monde parle à tout le
monde et six cents traits ne disent plus rien. Graphviz absent, les `.dot` sont écrits quand même.


## Repères

- L'apparence tient dans des jetons (`css/jetons.css`) et rien d'autre ne pose de valeur à la main :
  sept tailles de texte, de 12 à 28 px (et une vedette pour le score de synergie), un espacement de
  quatre en quatre, quatre rayons et la pastille, trois ombres. Chaque encre des deux thèmes est mesurée
  contre les trois fonds de son thème et dépasse 4,5:1 ; c'est pourquoi `--ok`, `--bad`, `--warn` et
  `--edh` sont foncés en clair — le JavaScript s'en sert aussi pour écrire du texte. Les fontes sont
  celles du système, pour que l'atelier s'ouvre hors ligne sans rien télécharger. Seules les annotations
  posées sur une carte de la table de jeu (marqueurs, compteurs, étiquettes) gardent des tailles sous
  12 px : elles suivent la taille de la carte.
- Un contrôle mesure 36 px sous la souris et 44 px sous le doigt (`pointer:coarse`) ; le petit bouton
  (`.btn.sm`) garde 36 px de dessin et étend sa zone tactile par une marge invisible.
- Les seuils de largeur sont 640 et 1024 px, partout, table de jeu comprise ; seule l'en-tête en ajoute
  un, 1440 px, où sa ligne de tête tient enfin sur une seule ligne.
- Les icônes sont des tracés Lucide recopiés dans `js/interface/icones.js`, avec la notice de leur licence
  (ISC) : un CDN qui ne répond pas laissait l'engrenage vide. Une icône est décorative, c'est le
  libellé qui dit à quoi sert le bouton, et aucun libellé de navigation ne s'efface à aucune largeur.
- Une marge qui s'écrivait en style en ligne s'écrit en classe utilitaire. Ces classes sont
  `!important` et chargées les dernières : elles gardent ainsi la priorité du style en ligne qu'elles
  remplacent.
- L'état applicatif tient dans l'objet `S` de `etat.js` ; aucune autre variable globale mutable n'est partagée entre modules, hormis les caches explicites (`CAT`, `NOTES_DECK`, `VISUELS_CHARGES`, et pour le mode de jeu `DEFS`, `SIM_CARTES`, `SIM_RES`, `COUV_TABLE`), `SIM`, l'avancement du lot en cours, et `TABLE`, la table interactive ouverte — deux états qui ne survivent pas à la page (la partie hébergée, elle, se rejoue depuis IndexedDB). L'état d'une partie, lui, vit dans son propre objet `P`, que le moteur ne partage avec personne.
- Les évènements de l'interface passent tous par la délégation en place dans `app.js`, sur les attributs `data-act`, `data-card`, `data-node`, `data-onglet`, `data-filtre` et `data-card-name`.
- La fenêtre des paramètres porte trois sections : la sauvegarde locale, l'apparence, le catalogue.
  Une quatrième tenait le décompte des cartes de la collection, des exemplaires et leur valeur, avec
  trois boutons. Les chiffres, la section Collection les donne déjà et mieux — sa phrase de causes
  dit en plus ce que chaque filtre écarte —, et les trois boutons sont ceux de sa barre : deux
  endroits pour une même chose, dont l'un obligeait à ouvrir une fenêtre pour lire ce qui était
  affiché derrière.
- Les données restent sur l'appareil : `localStorage` pour la collection et le deck, IndexedDB pour le catalogue des cartes,
  pour l'index des archétypes EDHREC et pour celui des sets.
- Le filtre par set retient une carte dès qu'elle a paru dans un des sets cochés, possédée ou non dans cette édition.
  Trois sources y concourent, de la plus locale à la plus complète : le code relevé à l'import (`card.impressions`),
  celui que porte l'archive du catalogue, et la composition du set telle que Scryfall la publie — cherchée à la
  première utilisation du set, puis gardée en cache. Les deux premières répondent sans réseau ; l'archive
  `oracle-cards`, qui ne publie qu'une impression par carte, n'en donne qu'une, tandis qu'une archive par
  impressions (`default-cards`) les donne toutes.
- Le catalogue des cartes existantes se tient à jour tout seul. Au lancement, `demarrerCatalogue()` regarde d'abord ce
  que l'appareil garde — archive IndexedDB, puis fichier posé à côté de la page. S'il n'a rien, l'archive Scryfall est
  téléchargée et extraite immédiatement, sans rien demander. S'il a une archive mais que Scryfall en publie une plus
  récente, une fenêtre modale le signale et propose la mise à jour, qui passe par le même téléchargement ; « Plus tard »
  retient la version refusée dans `S.majIgnoree`, si bien que la question n'est reposée qu'à la publication suivante.
  Le même enchaînement est derrière le bouton « Mettre à jour » de la fenêtre de sauvegarde : il teste la version
  publiée et ne retélécharge que si l'archive manque ou a vieilli, sinon il se contente de rafraîchir les prix.
- Les rôles ne se lisent pas dans le texte brut : `categories()` croise le type de la carte avec ce que `analyze()` a
  relevé — ce que chaque capacité produit, sur qui porte l'effet (`textEff`), ce que les coûts consomment
  (`sacOutlet`) et ce qui la déclenche. Un terrain qui n'ajoute qu'un mana n'est pas du ramp, une carte qui se blesse
  elle-même ne fait pas de l'interaction, une contrainte qu'on s'impose n'est pas du stax.
- Une carte de la collection déjà montée dans le deck se voit : liseré vert (`--ok`) doublé d'un anneau
  intérieur sur sa vignette comme sur sa ligne, et étiquette « dans le deck », suffixée de `×N` au-delà
  d'un exemplaire, dont le titre dit la part montée sur le total possédé. `tagDeck()` (`js/interface/tuiles.js`)
  ne rend rien hors du contexte `collection` : au deck l'étiquette serait vraie de toutes les cartes,
  et les listes annexes ont la leur (`tagAnnexe()`). Le vert fait la paire avec le rouge de « à
  acheter » (`.achat`), qui est l'état inverse — et le seul autre liseré d'état d'une carte. La classe
  `zero`, posée quand plus aucun exemplaire n'est disponible, ne recouvre pas cette notion et reste
  sans style : une carte possédée en quatre exemplaires dont un est monté n'est pas `zero`, et une
  carte possédée à zéro l'est sans être au deck.

- L'onglet Deck porte, sous la courbe de mana, un bloc **« Mana coloré »** : une ligne par couleur,
  la part des symboles que le deck demande en regard de la part des sources qui les produisent, avec
  les nombres et un liseré qui juge l'écart. La courbe dit combien de cartes à chaque coût ; elle ne
  disait rien des couleurs, qui décident pourtant qu'un deck fonctionne. Contrairement à elle, le
  bloc porte sur le **deck entier** et non sur les cartes affichées — comme les jauges de rôle et le
  contrôle de conformité : filtrer sur « créatures » ferait disparaître les terrains qui les lancent,
  et le verdict n'aurait plus de sens. Le bloc le dit en une phrase.
- **Ce que le deck demande** se lisait déjà : `parseCost()` découpe `{2}{G}{G}` en `card.symbols`,
  tableau que seul `manaHTML()` consommait. Un hybride se répartit entre ses façons d'être payé — un
  symbole divisé par le nombre d'options —, si bien que `{W/U}` vaut un demi-blanc et un demi-bleu :
  le compter pour un plein symbole de chaque couleur ferait passer un deck hybride pour deux fois
  plus exigeant qu'il n'est.
- **Ce qu'il produit** n'était connu nulle part. Le nœud `MANA` du graphe le réduit à un booléen —
  son motif `/add \{/` consomme l'accolade sans capturer la lettre — et `card.identity` ressemble à
  une production sans en être une : un Sol Ring qui fait `{C}{C}` a une identité vide, un Farseek qui
  va chercher une Plaine a l'identité verte. `manaProduitDe()` (`js/cartes/mana.js`) lit donc `produced_mana`
  quand Scryfall l'a dit, et retombe sinon sur la ligne de type — les types de terrain règlent d'un
  coup les duals, les shocks et les triomes — puis sur les clauses « add » du texte oracle. Le champ
  `card.manaProduit` est **facultatif partout** : un atelier qui n'a jamais vu le réseau lit quand
  même son mana dans le texte.
- La colonne `CH.MANA_PROD` est venue en dernier dans l'archive du catalogue, et **n'a demandé aucune
  migration** : une archive d'hier a dix-sept colonnes, l'indice y rend `undefined`, donc « on ne sait
  pas », donc le texte prend le relais. C'est le chemin qu'avait déjà suivi `CH.NUMERIQUE`.
- Une source compte **une fois par couleur qu'elle produit**, rangée selon qu'elle est un terrain ou
  un accélérateur : un Birds of Paradise est bien une source de vert, sans valoir tout à fait une
  Forêt, et les deux nombres se lisent séparément.
- `repartitionCmc()` (`js/collection/stats.js`) est la seule copie du calcul de la courbe : il était écrit deux
  fois à l'identique, et seule celle de la collection arrondissait. `totalBarre()` arrondit en outre
  la **somme** d'une barre au moment où elle s'écrit — arrondir chaque couleur ne suffisait pas,
  `0,3 + 0,3 + 0,3` ne faisant pas `0,9` en virgule flottante, et la barre annonçait
  « 0.8999999999999999 ».
- La page **Decks** répond à la question qui précède toutes les autres : sur quoi travaille-t-on.
  « Mes decks » montre une vignette par deck — avancement, taille visée, part possédée, reste à
  acheter, budget, restrictions — et porte les gestes : *Nouveau*, *Travailler dessus*, *Configurer*,
  *Dupliquer*, *Supprimer*. La liste d'achats, qui montre le total consolidé, a sa propre page **Wishlist**. La pastille de
  l'en-tête mène à Decks et dit le deck ouvert. Cet onglet ne montre aucune des cinq listes de cartes — des vignettes
  de deck ne se règlent ni en colonnes ni en groupes —, d'où son `liste` nul
  dans `ONGLETS` : le bouton « Affichage » s'efface alors, plutôt que de régler une liste
  qu'on ne voit pas.
- **L'acquisition en cours** est l'entre-deux de la collection et de la liste d'achats : ce qui est
  commandé et pas encore reçu. `S.enCours` (nom -> exemplaires) est sauvegardé par `snapshot()` ;
  `restore()` ne le touche que si le champ est présent, si bien qu'une sauvegarde d'hier ou un paquet
  de synchronisation laisse les commandes de l'appareil intactes — elles ne voyagent pas : une fusion
  par le maximum ressusciterait une commande reçue sur l'autre poste. Une carte en route compte comme
  **couverte** pour les paniers (`aAcheter()`, `wishlist()`, `coutDeck()`, `bilanDeck()`) et donc pour le
  budget, mais **pas comme possédée** — suggestions, légalité et jeu lisent toujours la collection. C'est une
  décision : le budget dit ce qu'il reste à acheter, non ce qu'on a engagé. « Reçue » verse tout à la
  collection ; « Annuler » rend la carte à la liste d'achats.
- Le dernier deck ne se supprime pas : l'atelier n'a pas d'état sans deck ouvert, et « supprimer »
  vaudrait « vider », qui a son propre bouton. Deux decks ne peuvent pas porter le même nom — un
  doublon reçoit un numéro —, sans quoi ils seraient indiscernables dans la pastille comme dans
  chaque ligne de la liste d'achats.
- `copieEtat()` et `memeEtat()` (`js/fenetres/brouillon.js`) descendent désormais dans les `Map` et les `Set`.
  `JSON` ne sait rendre ni l'un ni l'autre — une `Map` en ressortait vide —, et la fenêtre de
  configuration d'un deck met au brouillon un dossier entier, listes comprises.
- Deux seuils voisins ont été ramenés à un : le plafond par carte se comparait au **prix de
  tendance** dans `js/suggestions/candidats.js` et au **prix ajusté** dans `bestOffer()`, si bien qu'une carte à
  5,00 € passait le pré-filtre avec un plafond à 5 € pour être rejetée ensuite dès que l'état
  recherché la portait à 6,75 €. `prixBrutMax()` (`js/collection/marche.js`) ramène le plafond au brut, et les
  deux étages écartent au même endroit.
- `aAcheter()` lisait la collection à la clé brute du deck, là où `deckEntries()` passe par `find()` :
  une carte importée sous un autre nom passait pour manquante. `quantiteCollection()` (`js/collection/achats.js`)
  fait le détour, et la liste d'achats — qui rendait ce décalage bien plus visible — ne réclame plus
  ce qu'on possède.
- La mise en page d'une liste de cartes — vue, nombre de colonnes, groupement, tri — se règle dans sa
  fenêtre « Affichage » (`js/fenetres/fenAffichage.js`), qu'ouvre le bouton du même nom, au coin haut-droit de
  l'en-tête. Les sept listes de l'atelier en ont une : la collection, le deck (avec ses listes
  annexes), les pistes du graphe, les recommandations d'EDHREC, le catalogue, les achats, un cube ouvert —
  `LISTES_AFFICHAGE` (`js/socle/etat.js`) les nomme. Les quatre réglages valent pour les sept. Ces réglages
  occupaient les barres des sections en quatre ou cinq contrôles posés entre les boutons d'action, six
  dans celle du deck : les lignes débordaient sur un écran étroit, et chaque geste repeignait aussitôt
  des centaines de vignettes. La fenêtre les prend au brouillon et n'agit qu'à « Appliquer » — on
  choisit tout d'un coup, et la liste n'est redessinée qu'une fois.
- Le bouton est unique et vit dans l'en-tête, à côté de celui des filtres : les deux font la paire,
  l'un choisit ce qu'on voit, l'autre comment on le voit. Cinq boutons identiques, un par page,
  poussaient les actions de chaque section vers la droite pour un réglage qu'on ne change qu'en
  regardant la liste. Il vise la liste de l'onglet ouvert — `ONGLETS` porte le nom de celle que
  chacun montre — et change de cible avec la page, sans que l'en-tête soit repeint
  (`majBoutonAffichage()`, `js/interface/entete.js`). Son infobulle porte le résumé du réglage en vigueur, qui
  n'est plus visible nulle part ailleurs. Son libellé reste lisible à toutes les largeurs — une
  icône seule ne dit pas ce qu'on règle —, et c'est la réserve du coin qui s'élargit pour lui.
- « Appliquer partout », dans la même fenêtre, pose le réglage choisi sur les sept listes : c'est le
  geste de qui veut tout l'atelier rangé de la même façon, au lieu d'ouvrir sept fois la même
  fenêtre. Seul un tri qu'une liste n'offre pas (`TRIS_SECTION`, `js/decks/groupes.js` — le taux
  d'inclusion d'EDHREC pour la collection, la quantité pour une proposition) la laisse avec le sien.
  Il en va de même d'un groupement réservé : `GROUPES.section.listes` ne propose les sections d'un
  cube qu'aux cubes (`groupesDe()`).
- La vue appartient à la liste (`S.vues`), non plus à l'atelier : un seul champ `view` obligeait la
  collection et le deck à la même, alors qu'on lit volontiers l'une en vignettes et l'autre en
  lignes. Les trois listes de propositions l'ont aussi : `sugLigne()` (`js/interface/tuiles.js`) donne à une
  proposition la ligne que seule la collection et le deck avaient — nom, coût, type, étiquettes,
  note, prix, bouton —, et parcourir un classement de trois cents cartes en lignes tient dix fois
  plus de monde à l'écran que leurs vignettes. Une sauvegarde d'hier ne porte que `view`, qui ne
  valait que pour la collection et le deck : les trois autres gardent leurs vignettes.
- Les pistes du graphe se groupent et se trient comme le reste depuis qu'elles ont leur fenêtre :
  elles ne montraient que l'ordre de la notation, et trente pistes autour de deux nœuds se lisent
  mieux rangées par type ou par coût. La pagination d'une catégorie porte désormais sa section —
  `cleLimiteSug()` (`js/suggestions/sugListes.js`) rend « graphe », « edhrec » ou « suggestions » pour une liste
  sans groupe, « section:catégorie » pour une catégorie —, sans quoi « Créature » partagerait son
  compte entre les trois pages.
- « Vider » ne vide que la liste de sa section : celui de la collection emportait aussi le deck, la
  réserve et l'étude. Le deck survit donc à sa collection — il n'a jamais eu besoin d'elle pour
  exister, une carte qu'on ne possède pas y est comptée à l'achat —, et la fenêtre de confirmation
  annonce ce qu'elle retire, ce qu'elle garde, et combien de cartes du deck passeront à l'achat. Le
  geste qui prend tout reste « Effacer les données locales », dans la fenêtre des paramètres.
- **Supprimer une carte, et garder la date de son ajout** (`js/collection/collectionDates.js`). Chaque ligne et
  chaque vignette de la collection porte un « ✕ » qui retire la carte entière, tous exemplaires, après
  une fenêtre de confirmation (`openSupprCarteModal()`, `js/collection/collection.js`) ; le « − » du champ de
  recherche, lui, ôte un exemplaire. `S.collectionDates` dit quand les exemplaires sont venus — nom ->
  `[[AAAA-MM-JJ, n], …]` : un jour où l'on ajoute deux exemplaires fait une entrée, non deux. Elle
  n'est jamais écrite à la main : toute écriture dans la collection passe par `ajouteACollection()`,
  `retireDeCollection()`, `supprimeDeCollection()` ou `videCollection()`, qui tiennent les deux tables
  d'accord (un retrait ôte les exemplaires les plus récents). **Les dates ne couvrent pas forcément
  toute la quantité** : une collection saisie avant elles n'en porte aucune, et l'on n'en invente pas ;
  l'écart se lit « date inconnue ». La sauvegarde (`snapshot()`) les range ; `restore()` lit une
  sauvegarde d'hier sans elles. Elles voyagent avec le fond de la synchronisation
  (`fusionneDates()`, `js/cloud/nuageFusion.js`) : pour chaque date, le plus grand nombre vu d'un côté ou de
  l'autre, puis rien au-delà de la quantité fusionnée. Une ligne affiche la première date et combien
  d'autres (`05/01/2026 (+1)`), l'infobulle et la fiche les détaillent, et la collection se trie par
  date d'ajout.
- La collection et le deck portent les mêmes trois boutons — **Importer**, **Exporter**, **Vider** —
  et le même champ de recherche sous eux. Les deux barres divergeaient : « Ajouter » ouvrait une
  fenêtre, « Importer MTGO » n'était nommé que d'un côté, « Exporter » n'existait que pour le deck,
  et un « Compléter N cartes » s'y glissait quand des cartes arrivaient sans texte — il vit désormais
  dans l'encadré qui l'explique, où il a sa raison sous les yeux. La collection s'exporte comme le
  deck, aux trois mêmes formats (`exportModal()`, `js/fenetres/fenExport.js`).
- Le champ de recherche d'une section (`js/suggestions/rechercheSection.js`) remplace le bouton « Ajouter » et sa
  fenêtre : on tape, les cartes se proposent, le nom survolé montre son visuel comme partout
  ailleurs, et le clic en ajoute un exemplaire à la liste de la section. Chaque proposition porte à
  droite un **compteur** — ce que la liste en contient déjà —, et ce que l'autre liste en porte quand
  elle en porte : on voit d'un coup d'œil qu'une carte est déjà montée au deck. Le compteur se fait
  défiler, par ses deux boutons ou à la molette au-dessus de lui, ce qui remplace le champ
  « Exemplaires » de la fenêtre d'avant : on ajuste en voyant ce qu'on a. C'est le seul endroit où
  l'atelier retienne la molette, et l'infobulle du compteur le dit. Les deux listes annexes gardent
  la fenêtre (`js/fenetres/fenAjout.js`) : elles n'ont pas de barre à elles.
- La frappe ne réécrit que les propositions ; la section entière l'est à chaque ajout, et le champ y
  perdrait sa frappe et le curseur. Ils sont donc gardés dans `RECHERCHE` et rendus après coup par
  `restaureRecherche()`, qui ne reprend le curseur que si plus rien ne l'a — un rendu déclenché
  ailleurs ne doit pas l'arracher à autre chose.
- **Les trois listes de propositions ne se notent que sous les yeux.** Elles lisent une même
  sélection notée — des dizaines de milliers de cartes —, et tout geste qui touche l'état la
  périme : manipuler un deck coûtait une notation complète par clic, pour des pages qu'on ne
  regardait pas. `suggestionsVisibles()` (`js/socle/differe.js`) dit si l'onglet ouvert en porte une ;
  sinon `renderSuggestions()` renonce, `currentSuggestions()` rend la dernière sélection connue
  sans renoter, et `recalculLong()` retombe sur la voie courte — un simple `renderAll()`, qui
  refait la courbe de mana, les jauges, la collection et le graphe comme avant. L'onglet laissé
  en arrière porte un point posé, et `activerOnglet()` reprend sa page à l'ouverture
  (`rattraperSuggestions()`), annoncée comme n'importe quel recalcul. Les trois sont différées
  ensemble parce qu'elles partagent cette sélection : n'en différer qu'une ne gagnerait rien. La
  requête EDHREC, elle, part toujours — c'est du réseau, non du calcul, et la note des cartes du
  deck en dépend.
- Les jauges d'équilibre des rôles de la section Deck sont des filtres à part entière : les cocher agit partout, comme
  n'importe quel filtre de l'en-tête, et les mêmes boutons figurent dans la fenêtre des filtres.
- Leurs objectifs se règlent à la main : le pinceau posé contre le titre ouvre la fenêtre
  « Objectifs par rôle » (`js/fenetres/fenCibles.js`), un champ par rôle, avec le décompte du deck et ce que le
  format propose en regard. Comme les filtres, elle tient un brouillon et n'agit qu'à « Appliquer » —
  les cibles pèsent dans la notation, et renoter à chaque frappe coûterait une seconde pour un chiffre
  qu'on n'a pas fini de taper ; « Réinitialiser » vide le brouillon, « Annuler » le jette. Les champs
  ont d'abord vécu dans les jauges elles-mêmes, le temps d'un mode : mais une jauge est un filtre, et
  lui faire porter tantôt un bouton tantôt un champ, c'était un geste pour deux intentions.
- `ciblesParDefaut()` donne ce que le format propose, `targets()` y superpose ce qu'on a réglé
  (`js/decks/legalite.js`), et tout l'atelier passe par cette seconde : les jauges, la fiche d'une carte et
  la notation, qui pèse ce qui manque au deck. Les réglages tiennent dans `S.ciblesRoles`, **par
  format** — une cible de terrains pensée pour cent cartes n'a rien à dire d'un deck de soixante —,
  et l'état ne garde que ce qui s'écarte : une valeur rendue à celle du format disparaît d'elle-même.
  Une jauge dont l'objectif a été réglé le dit d'un point, sans quoi rien ne la distinguerait d'une
  jauge qui suit le format.
- La fiche d'une carte ne montre qu'**un visuel**, celui que la carte porte. Sa largeur suit celle des cartes de la grille
  qu'on a sous les yeux (`largeurCarteGrille()`, mesurée, bornée à 320 px) : un cinquième au-dessus, entre 260 et 360 px, et
  jamais moins que la grille — la carte domine sans écraser le texte. Dessous, un
  bouton — vert « 3 dans la collection — voir toutes les versions », rouge « Hors collection — … » — ouvre la
  **fenêtre des éditions** (`js/fenetres/fenEditions.js`), une grille de toutes les éditions. Elle remplace le défilement
  « Mes éditions / Toutes » : un défilement montrait une édition à la fois, la grille les montre toutes, et le
  nombre d'exemplaires de chacune.
- La grille réunit `chercheToutesEditions()` (Scryfall, « unique=prints », papier seulement, lancée à l'ouverture
  de la fenêtre et non à celle de la fiche — une carte peut compter des dizaines d'impressions) et `card.impressions`,
  relevées à l'import, dont `chercheImpressions()` rapporte les visuels en une requête. Elle s'écrit d'abord avec ce
  qu'on possède et se complète sur place (défilement conservé) ; une réponse tardive ne repeint que la fenêtre qui
  l'attend, jamais une autre. Les cartes y ont la **taille exacte** de celles de la grille (la fenêtre s'élargit pour en
  tenir plusieurs de front) ; sous chacune, « 2x ECL n°241 » dit combien on en possède — pas de pastille, elle cachait un
  coin de la carte — puis son **prix d'achat estimé** : le prix de tendance de l'édition, passé par
  `multiplicateurAchat()` (état, langue, type et pays du vendeur de la fenêtre Budget), comme toute estimation de
  l'atelier (`estimeAchat()`, `js/collection/marche.js`). Il passe en rouge au-dessus du plafond par carte, sauf pour une édition
  qu'on possède ; une édition sans prix publié montre un tiret. Les critères retenus se lisent au-dessus de la grille, un halo doré marque l'édition retenue, et
  « Griser les versions hors collection » (`S.versionsGrisees`, rangé) efface les autres — sans effet pour une carte
  dont les exemplaires ont été importés sans édition : on ne saurait pas lesquelles griser.
- Toucher une édition la **retient** (`choisirVersion()`, `js/cloud/versions.js`) : elle écrit `card.impressionChoisie` et
  recopie visuel et illustrateur dans la carte : tout ce qui lit `card.img*` suit sans rien changer — vignettes de la
  collection, aperçu au survol, deck. La fenêtre reste ouverte, seul le halo bouge. L'édition de référence, le nom de
  set, le prix et le lien d'achat ne suivent que si l'édition est possédée : choisir une illustration ne doit ni laisser
  croire qu'on possède l'impression, ni fausser le budget. Un choix explicite fait ensuite autorité —
  `besoinScryfall()` cesse de vouloir corriger le visuel, et `applyScryfall()` ne le remplace que sur réponse portant
  sur cette impression.
- **Les exemplaires d'une édition** (`card.impressions[].qty`) ne dépassent jamais ceux de la collection
  (`accordeImpressions()`, `js/cartes/impressions.js`) : appelée par chaque retrait (`js/collection/collectionDates.js`) et à la
  restauration, qui répare une sauvegarde d'hier. Une liste de **deck** importée note l'édition à zéro exemplaire :
  elle dit ce qu'on joue, non ce qu'on possède. Quand le total dépasse la collection, la plus fournie perd une unité à
  la fois — on ne sait pas laquelle des éditions a été retirée.
- Le visuel d'une fiche a trois états : présent, en cours de recherche — une carte vide à ses proportions et son
  icône de chargement — ou introuvable, auquel cas le panneau de texte prend sa place. Le second s'appuie sur des
  drapeaux posés le temps de l'aller-retour (`imgEnCours`, `visuelsEnCours`, `editionsEtat`) : `imgTried`, posé dès la
  mise en file, dit qu'on a demandé, pas qu'on a reçu. `rafraichirFiche()` reconstruit la fiche ouverte quand la file
  Scryfall aboutit ou renonce, sans quoi l'attente resterait affichée.
- Seule l'édition choisie est conservée d'une session à l'autre ; les visuels des autres sont redemandés à l'ouverture
  de la fiche, pour ne pas alourdir la sauvegarde.
- La fenêtre des filtres applique en direct : le décompte de cartes retenues suit la frappe. « Annuler » ne renonce
  donc pas à appliquer, il revient à l'instantané pris à l'ouverture — critères et couleurs comprises. Seul
  « Appliquer » garde ce qui est en vigueur ; la croix, Échap et l'arrière-plan valent Annuler.
- Un filtre posé une fois vaut partout : `carteFiltree()` filtre la collection, le deck et sa courbe de mana,
  les statistiques, le graphe et les suggestions d'ajout. La taille du deck, sa conformité au format et
  l'équilibre des rôles restent calculés sur le deck entier.
- Les archétypes viennent entièrement d'EDHREC, sans geste de l'utilisateur : la liste des thèmes se charge au
  démarrage si rien n'est en cache, et se revérifie une fois par semaine. EDHREC ne publiant aucun manifeste daté,
  cette vérification relit l'index et ne remplace la liste que si elle diffère vraiment ; si EDHREC ne répond pas, la
  liste déjà connue reste en place et la date n'est pas touchée, si bien que le lancement suivant retente. Les cartes
  d'un thème ne sont cherchées qu'à sa première utilisation, puis gardées en cache. `ARCH_LABELS` et `ARCH_RESUMES` ne servent qu'à l'affichage : un libellé français
  et une phrase de fonctionnement pour les thèmes les plus courants. Chaque thème affiche une phrase, sans exception :
  la nôtre, sinon celle qu'EDHREC publie, sinon une phrase formée sur son nom.

## Vérifications

Il n'y a pas de suite versionnée : l'atelier n'a pas de build et ses fonctions vivent dans la portée
globale d'une page, si bien qu'on le vérifie là où il tourne. Un serveur statique et un navigateur
piloté suffisent :

```
python3 -m http.server 8123
```

puis Playwright sur `http://127.0.0.1:8123/index.html`, qui interroge la page comme le ferait un
lecteur : présence des fonctions, textes rendus, styles calculés, état de `S` après un geste. Le
réseau vers Scryfall et EDHREC étant coupé dans un bac à sable, les données extérieures s'injectent
à la main (`S.edhrec = …`) ; les 404 sur `oracle-cards.json*` au démarrage sont normaux — l'atelier
cherche une archive locale qui n'est pas dans le dépôt.

`node outils/genDoc.js --verifie` sort en erreur si `doc/fonctions.md` ne correspond plus aux
sources : c'est la seule vérification qui se prête à un contrôle automatique.
