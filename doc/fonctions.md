# Inventaire des fonctions

*Écrit par `node outils/genDoc.js` à partir des sources — ne pas modifier à la main.*

Le rôle de chaque fonction est repris du commentaire qui la précède dans le code : ce
fichier est un index, la source reste la référence. Pour l'ordre dans lequel ces
fonctions s'appellent, voir [PARCOURS.md](../PARCOURS.md) ; pour l'architecture,
[README.md](../README.md).

**3222 fonctions**, 737 modules, 4930 Ko de JavaScript.

| Module | Rôle | Fonctions | Lignes |
|---|---|--:|--:|
| [`socle/langue.js`](#jssoclelanguejs) | L'atelier en français ou en anglais | 16 | 146 |
| [`versions/fr/analyses.js`](#jsversionsfranalysesjs) | Le dictionnaire français : le graphe, l'analyse du deck, les simulations | 0 | 268 |
| [`versions/fr/analyses2.js`](#jsversionsfranalyses2js) | Le dictionnaire français : le graphe, l'analyse du deck, les simulations | 0 | 268 |
| [`versions/fr/analyses3.js`](#jsversionsfranalyses3js) | Le dictionnaire français : le graphe, l'analyse du deck, les simulations | 0 | 120 |
| [`versions/fr/simSeries.js`](#jsversionsfrsimseriesjs) | Le dictionnaire français : les courbes d'un lot, tour après tour | 0 | 42 |
| [`versions/fr/simDetails.js`](#jsversionsfrsimdetailsjs) | Le dictionnaire français : la marge d'un gain, la durée d'un lot, les victoires selon le départ | 0 | 28 |
| [`versions/fr/atelier.js`](#jsversionsfratelierjs) | Le dictionnaire français : l'atelier : decks, deck, listes, suggestions, collection, achats | 0 | 297 |
| [`versions/fr/atelier2.js`](#jsversionsfratelier2js) | Le dictionnaire français : l'atelier : decks, deck, listes, suggestions, collection, achats | 0 | 277 |
| [`versions/fr/atelier3.js`](#jsversionsfratelier3js) | Le dictionnaire français : l'atelier : decks, deck, listes, suggestions, collection, achats | 0 | 174 |
| [`versions/fr/commun.js`](#jsversionsfrcommunjs) | Le dictionnaire français : la page fixe, les onglets, les Paramètres | 0 | 67 |
| [`versions/fr/fenetres.js`](#jsversionsfrfenetresjs) | Le dictionnaire français : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation | 0 | 280 |
| [`versions/fr/fenetres2.js`](#jsversionsfrfenetres2js) | Le dictionnaire français : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation | 0 | 268 |
| [`versions/fr/fenetres3.js`](#jsversionsfrfenetres3js) | Le dictionnaire français : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation | 0 | 176 |
| [`versions/fr/magic.js`](#jsversionsfrmagicjs) | Le dictionnaire français : le vocabulaire de Magic : mots-clés, types, étapes, zones | 0 | 149 |
| [`versions/fr/moteur.js`](#jsversionsfrmoteurjs) | Le dictionnaire français : les messages du moteur : journal, libellés, questions | 0 | 338 |
| [`versions/fr/moteur2.js`](#jsversionsfrmoteur2js) | Le dictionnaire français : les messages du moteur : journal, libellés, questions | 0 | 172 |
| [`versions/fr/table.js`](#jsversionsfrtablejs) | Le dictionnaire français : la table de jeu : salon, ligne de front, questions, menu | 0 | 242 |
| [`versions/fr/tableLecture.js`](#jsversionsfrtablelecturejs) | Le dictionnaire français : lire la table — mots-clés, panneau d'un joueur, bilan | 0 | 73 |
| [`versions/fr/statsProfil.js`](#jsversionsfrstatsprofiljs) | Le dictionnaire français : le profil de la collection et le générateur de deck | 0 | 68 |
| [`versions/fr/decksTrouves.js`](#jsversionsfrdeckstrouvesjs) | Le dictionnaire français : les préconstruits et le top cEDH | 0 | 46 |
| [`versions/fr/cube.js`](#jsversionsfrcubejs) | Le dictionnaire français : les cubes et le draft | 0 | 202 |
| [`versions/fr/epreuve.js`](#jsversionsfrepreuvejs) | Le dictionnaire français : le test d'un cube par des bots | 0 | 83 |
| [`versions/en/analyses.js`](#jsversionsenanalysesjs) | Le dictionnaire anglais : le graphe, l'analyse du deck, les simulations | 0 | 268 |
| [`versions/en/analyses2.js`](#jsversionsenanalyses2js) | Le dictionnaire anglais : le graphe, l'analyse du deck, les simulations | 0 | 268 |
| [`versions/en/analyses3.js`](#jsversionsenanalyses3js) | Le dictionnaire anglais : le graphe, l'analyse du deck, les simulations | 0 | 120 |
| [`versions/en/simSeries.js`](#jsversionsensimseriesjs) | Le dictionnaire anglais : les courbes d'un lot, tour après tour | 0 | 42 |
| [`versions/en/simDetails.js`](#jsversionsensimdetailsjs) | Le dictionnaire anglais : la marge d'un gain, la durée d'un lot, les victoires selon le départ | 0 | 28 |
| [`versions/en/atelier.js`](#jsversionsenatelierjs) | Le dictionnaire anglais : l'atelier : decks, deck, listes, suggestions, collection, achats | 0 | 297 |
| [`versions/en/atelier2.js`](#jsversionsenatelier2js) | Le dictionnaire anglais : l'atelier : decks, deck, listes, suggestions, collection, achats | 0 | 277 |
| [`versions/en/atelier3.js`](#jsversionsenatelier3js) | Le dictionnaire anglais : l'atelier : decks, deck, listes, suggestions, collection, achats | 0 | 174 |
| [`versions/en/commun.js`](#jsversionsencommunjs) | Le dictionnaire anglais : la page fixe, les onglets, les Paramètres | 0 | 67 |
| [`versions/en/fenetres.js`](#jsversionsenfenetresjs) | Le dictionnaire anglais : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation | 0 | 280 |
| [`versions/en/fenetres2.js`](#jsversionsenfenetres2js) | Le dictionnaire anglais : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation | 0 | 268 |
| [`versions/en/fenetres3.js`](#jsversionsenfenetres3js) | Le dictionnaire anglais : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation | 0 | 176 |
| [`versions/en/magic.js`](#jsversionsenmagicjs) | Le dictionnaire anglais : le vocabulaire de Magic : mots-clés, types, étapes, zones | 0 | 149 |
| [`versions/en/moteur.js`](#jsversionsenmoteurjs) | Le dictionnaire anglais : les messages du moteur : journal, libellés, questions | 0 | 338 |
| [`versions/en/moteur2.js`](#jsversionsenmoteur2js) | Le dictionnaire anglais : les messages du moteur : journal, libellés, questions | 0 | 172 |
| [`versions/en/table.js`](#jsversionsentablejs) | Le dictionnaire anglais : la table de jeu : salon, ligne de front, questions, menu | 0 | 242 |
| [`versions/en/tableLecture.js`](#jsversionsentablelecturejs) | Le dictionnaire anglais : lire la table — mots-clés, panneau d'un joueur, bilan | 0 | 73 |
| [`versions/en/statsProfil.js`](#jsversionsenstatsprofiljs) | The English dictionary: the collection profile and the deck generator | 0 | 68 |
| [`versions/en/decksTrouves.js`](#jsversionsendeckstrouvesjs) | Le dictionnaire anglais : les préconstruits et le top cEDH | 0 | 46 |
| [`versions/en/cube.js`](#jsversionsencubejs) | Le dictionnaire anglais : les cubes et le draft | 0 | 202 |
| [`versions/en/epreuve.js`](#jsversionsenepreuvejs) | Le dictionnaire anglais : le test d'un cube par des bots | 0 | 83 |
| [`graphe/reglesEffets.js`](#jsgrapheregleseffetsjs) | Le vocabulaire du graphe : nœuds, effets, déclencheurs | 0 | 276 |
| [`graphe/effets.js`](#jsgrapheeffetsjs) | Qualifier un déclencheur, un effet, et les accorder | 11 | 264 |
| [`graphe/synergies.js`](#jsgraphesynergiesjs) | Ce qu'une carte apporte à une autre | 5 | 61 |
| [`cartes/cartesBrutes.js`](#jscartescartesbrutesjs) | La base livrée avec l'atelier | 0 | 141 |
| [`graphe/analyse.js`](#jsgrapheanalysejs) | Lire une carte : coût, capacités, déclencheurs, effets | 9 | 190 |
| [`graphe/grapheForgeQualif.js`](#jsgraphegrapheforgequalifjs) | Ce que disent les filtres, les coûts et les jetons de Forge | 13 | 245 |
| [`graphe/grapheForgeTables.js`](#jsgraphegrapheforgetablesjs) | Le vocabulaire de Forge dans celui du graphe | 11 | 252 |
| [`graphe/grapheForgeMotsCles.js`](#jsgraphegrapheforgemotsclesjs) | Les mots-clés, statiques et remplacements de Forge dans le graphe | 4 | 133 |
| [`graphe/grapheForge.js`](#jsgraphegrapheforgejs) | Lire le graphe d'une carte dans son script de Forge | 13 | 294 |
| [`decks/archetypesLibelles.js`](#jsdecksarchetypeslibellesjs) | Le nom français des thèmes EDHREC | 0 | 18 |
| [`cartes/categories.js`](#jscartescategoriesjs) | Les rôles d'une carte | 2 | 131 |
| [`cartes/mana.js`](#jscartesmanajs) | Ce qu'une carte demande en mana, et ce qu'elle en produit | 11 | 209 |
| [`cartes/impressions.js`](#jscartesimpressionsjs) | Les éditions d'une carte, et celle qu'on possède | 9 | 96 |
| [`cartes/cartes.js`](#jscartescartesjs) | La base de cartes et ses index | 23 | 250 |
| [`graphe/liens.js`](#jsgrapheliensjs) | Le tri des liens : interaction précise ou déclencheur large | 6 | 74 |
| [`socle/formats.js`](#jssocleformatsjs) | Les formats de jeu, et ce que chacun impose | 9 | 113 |
| [`socle/etat.js`](#jssocleetatjs) | État global de l'application & utilitaires | 1 | 233 |
| [`collection/collectionDates.js`](#jscollectioncollectiondatesjs) | Les dates d'ajout des cartes de la collection | 15 | 156 |
| [`decks/decks.js`](#jsdecksdecksjs) | Les decks, et celui sur lequel on travaille | 12 | 204 |
| [`decks/archetypesSets.js`](#jsdecksarchetypessetsjs) | Deux vocabulaires venus du dehors | 12 | 175 |
| [`cartes/rarete.js`](#jscartesraretejs) | La rareté d'une carte, et son filtre | 5 | 46 |
| [`decks/filtres.js`](#jsdecksfiltresjs) | Les critères de la fenêtre « Filtres » | 14 | 163 |
| [`decks/restrictions.js`](#jsdecksrestrictionsjs) | La restriction d'un deck | 12 | 128 |
| [`decks/retenue.js`](#jsdecksretenuejs) | Ce qui reste après les filtres | 11 | 132 |
| [`cartes/catalogueEtat.js`](#jscartescatalogueetatjs) | L'archive en mémoire, et les nœuds qu'elle touche | 5 | 72 |
| [`decks/groupes.js`](#jsdecksgroupesjs) | Grouper et trier les listes de cartes | 8 | 263 |
| [`decks/barreGroupes.js`](#jsdecksbarregroupesjs) | L'enveloppe d'un groupe, et la mise en page d'une liste | 8 | 118 |
| [`collection/marche.js`](#jscollectionmarchejs) | Marché Cardmarket, estimations & panier d'achat | 7 | 76 |
| [`collection/achats.js`](#jscollectionachatsjs) | Ce qu'il reste à acheter | 12 | 177 |
| [`oracle/oracleTexte.js`](#jsoracleoracletextejs) | Préparer le texte oracle pour le compilateur | 7 | 123 |
| [`oracle/oracleMotsCles.js`](#jsoracleoraclemotsclesjs) | Les mots-clés que le moteur sait jouer | 3 | 75 |
| [`oracle/oracleCouts.js`](#jsoracleoraclecoutsjs) | Lire un coût : celui d'un sort, celui d'une capacité | 5 | 87 |
| [`oracle/oracleCibles.js`](#jsoracleoracleciblesjs) | Une seule grammaire pour désigner des objets | 6 | 172 |
| [`oracle/oracleEffetsA.js`](#jsoracleoracleeffetsajs) | Les motifs d'effet : dégâts, vie, cartes, retraits | 3 | 140 |
| [`oracle/oracleEffetsB.js`](#jsoracleoracleeffetsbjs) | Les motifs d'effet : jetons, marqueurs, pompes, | 4 | 206 |
| [`oracle/oracleDeclencheurs.js`](#jsoracleoracledeclencheursjs) | Lire ce qui déclenche une capacité | 4 | 88 |
| [`oracle/oracleStatiques.js`](#jsoracleoraclestatiquesjs) | Lire une capacité statique, et la façon d'entrer | 4 | 94 |
| [`oracle/oracleLignes.js`](#jsoracleoraclelignesjs) | Ranger chaque ligne d'une carte | 7 | 155 |
| [`oracle/definitions.js`](#jsoracledefinitionsjs) | D'une carte à sa définition de jeu | 12 | 191 |
| [`forge/forgeScript.js`](#jsforgeforgescriptjs) | Lire un script de carte de Forge | 9 | 133 |
| [`forge/forgeCouverture.js`](#jsforgeforgecouverturejs) | Ce qu'une carte de Forge demande au moteur | 9 | 206 |
| [`jeu/jeuHasard.js`](#jsjeujeuhasardjs) | Le hasard semé du moteur | 5 | 52 |
| [`jeu/jeuEtat.js`](#jsjeujeuetatjs) | Une partie : ses joueurs, ses objets, ses zones | 20 | 258 |
| [`jeu/jeuCommun.js`](#jsjeujeucommunjs) | Un seul paquet pour toute la table : le cubelet | 8 | 71 |
| [`jeu/jeuGestes.js`](#jsjeujeugestesjs) | Les gestes qui font un évènement : engager, dégager, | 4 | 55 |
| [`jeu/jeuHistorique.js`](#jsjeujeuhistoriquejs) | Ce qui s'est passé ce tour | 5 | 80 |
| [`jeu/jeuCaracteristiques.js`](#jsjeujeucaracteristiquesjs) | Ce qu'un permanent est en ce moment | 14 | 215 |
| [`jeu/jeuCibles.js`](#jsjeujeuciblesjs) | Juger un objet contre un descripteur | 13 | 177 |
| [`jeu/jeuMana.js`](#jsjeujeumanajs) | La réserve de mana, et le paiement automatique | 13 | 286 |
| [`jeu/jeuManaChoix.js`](#jsjeujeumanachoixjs) | Choisir quel mana de la réserve paie le générique | 2 | 48 |
| [`jeu/jeuOpsA.js`](#jsjeujeuopsajs) | Exécuter les opérations : références, dégâts, vie, | 11 | 233 |
| [`jeu/jeuOpsB.js`](#jsjeujeuopsbjs) | Exécuter les opérations : jetons, marqueurs, pompes, | 4 | 207 |
| [`jeu/jeuDeclencheurs.js`](#jsjeujeudeclencheursjs) | Des évènements aux capacités déclenchées | 7 | 152 |
| [`jeu/jeuEtatsDeJeu.js`](#jsjeujeuetatsdejeujs) | Les actions d'état, et un joueur qui perd | 4 | 109 |
| [`jeu/jeuLancer.js`](#jsjeujeulancerjs) | Ce qu'un joueur peut faire de sa priorité, et le faire | 13 | 291 |
| [`jeu/jeuActions.js`](#jsjeujeuactionsjs) | Exécuter une action choisie à la priorité | 7 | 296 |
| [`jeu/jeuEquipe.js`](#jsjeujeuequipejs) | Équiper | 1 | 28 |
| [`jeu/jeuVariantes.js`](#jsjeujeuvariantesjs) | Les autres façons de lancer et de payer | 12 | 234 |
| [`jeu/jeuConvocation.js`](#jsjeujeuconvocationjs) | Payer autrement qu'en mana | 6 | 89 |
| [`jeu/jeuVariantesB.js`](#jsjeujeuvariantesbjs) | Les façons de lancer, suite | 6 | 74 |
| [`jeu/jeuCoutsB.js`](#jsjeujeucoutsbjs) | Les morceaux de coût de plus | 6 | 98 |
| [`jeu/jeuCoutsX.js`](#jsjeujeucoutsxjs) | Les coûts dont la quantité est X, et ceux qui | 11 | 140 |
| [`jeu/jeuManaFiltres.js`](#jsjeujeumanafiltresjs) | Le mana qui coûte du mana : les filtres | 6 | 142 |
| [`jeu/jeuManaManuel.js`](#jsjeujeumanamanueljs) | Engager son mana soi-même, et choisir sa couleur | 9 | 113 |
| [`jeu/jeuManaAutre.js`](#jsjeujeumanaautrejs) | Les capacités de mana qu'on paie autrement qu'en mana | 5 | 83 |
| [`jeu/jeuDurees.js`](#jsjeujeudureesjs) | Ce qui dure : effets, déclencheurs retardés, retours | 11 | 162 |
| [`jeu/jeuFaces.js`](#jsjeujeufacesjs) | Les faces d'une carte, et les objets qui changent de | 14 | 150 |
| [`jeu/jeuFacesB.js`](#jsjeujeufacesbjs) | Les faces, suite : jour et nuit, loups-garous, | 7 | 75 |
| [`jeu/jeuPermis.js`](#jsjeujeupermisjs) | Jouer une carte depuis une autre zone | 9 | 103 |
| [`jeu/jeuPrepare.js`](#jsjeujeupreparejs) | Lancer le sort d'une créature préparée | 2 | 38 |
| [`jeu/jeuPile.js`](#jsjeujeupilejs) | La priorité, la pile, la résolution | 5 | 162 |
| [`jeu/jeuCombat.js`](#jsjeujeucombatjs) | Attaquants, bloqueurs, dégâts de combat | 16 | 283 |
| [`jeu/jeuRepartition.js`](#jsjeujeurepartitionjs) | Répartir des blessures : celui qui les inflige décide | 2 | 46 |
| [`jeu/jeuSeries.js`](#jsjeujeuseriesjs) | Chaque joueur, à la fin de son tour | 2 | 42 |
| [`jeu/jeuBilan.js`](#jsjeujeubilanjs) | Ce qu'une partie de la table retient d'elle-même | 3 | 41 |
| [`jeu/jeuTour.js`](#jsjeujeutourjs) | Les étapes d'un tour | 6 | 138 |
| [`jeu/jeuPartie.js`](#jsjeujeupartiejs) | Une partie, du mélange à la fin | 4 | 79 |
| [`jeu/jeuPilote.js`](#jsjeujeupilotejs) | Dérouler une partie, question après question | 6 | 99 |
| [`jeu/jeuCopie.js`](#jsjeujeucopiejs) | Copier une partie, et la reprendre | 7 | 118 |
| [`jeu/jeuVue.js`](#jsjeujeuvuejs) | Ce qu'un joueur voit de la partie | 10 | 181 |
| [`jeu/jeuPileExplique.js`](#jsjeujeupileexpliquejs) | Dire ce qui est sur la pile, et ce qui se résout | 7 | 99 |
| [`jeu/jeuArrets.js`](#jsjeujeuarretsjs) | Quand demander à un joueur humain | 2 | 33 |
| [`forge/lecture/forgeValide.js`](#jsforgelectureforgevalidejs) | Le langage de filtres de Forge | 13 | 312 |
| [`forge/lecture/forgeDescripteurs.js`](#jsforgelectureforgedescripteursjs) | Ce que les filtres de Forge deviennent pour | 4 | 80 |
| [`forge/lecture/forgeExpr.js`](#jsforgelectureforgeexprjs) | Les quantités de Forge | 9 | 190 |
| [`forge/lecture/forgeExprB.js`](#jsforgelectureforgeexprbjs) | Les expressions de Forge, suite : la mémoire, les | 7 | 166 |
| [`forge/lecture/forgeDefini.js`](#jsforgelectureforgedefinijs) | Ce que `Defined$` désigne | 8 | 183 |
| [`forge/lecture/forgeDesignations.js`](#jsforgelectureforgedesignationsjs) | Ce que Forge désigne encore : des joueurs | 5 | 117 |
| [`forge/regles/forgeCout.js`](#jsforgereglesforgecoutjs) | Lire un coût de Forge | 3 | 156 |
| [`forge/regles/forgeEffetsA.js`](#jsforgereglesforgeeffetsajs) | Exécuter une capacité de Forge : le registre, et les | 8 | 261 |
| [`forge/regles/forgeChaque.js`](#jsforgereglesforgechaquejs) | « Search for a Forest card and a Plains card » | 2 | 26 |
| [`forge/forgeExecute.js`](#jsforgeforgeexecutejs) | La porte des effets de Forge : `executeForge()` | 6 | 173 |
| [`forge/regles/forgeEffetsB.js`](#jsforgereglesforgeeffetsbjs) | Les effets de Forge : regarder la bibliothèque, | 7 | 268 |
| [`forge/regles/forgeEffetsC.js`](#jsforgereglesforgeeffetscjs) | Les effets de Forge : pompes, engagements, mana, | 6 | 219 |
| [`forge/regles/forgeEffetsD.js`](#jsforgereglesforgeeffetsdjs) | Les effets de Forge qui durent : régénération, | 8 | 213 |
| [`forge/regles/forgeEffetsE.js`](#jsforgereglesforgeeffetsejs) | Les effets de Forge : la bibliothèque et ce qu'on | 1 | 154 |
| [`forge/motsCles/forgeBatailles.js`](#jsforgemotsclesforgebataillesjs) | Les batailles (Siege) : points de défense, | 4 | 63 |
| [`forge/lecture/forgeChoix.js`](#jsforgelectureforgechoixjs) | Les choix de Forge : une couleur, un type, une | 7 | 199 |
| [`forge/regles/forgeCopies.js`](#jsforgereglesforgecopiesjs) | Les copies de Forge : un jeton copie d'un | 4 | 139 |
| [`forge/regles/forgeTraine.js`](#jsforgereglesforgetrainejs) | La traîne : des mots-clés et des effets moins | 3 | 108 |
| [`forge/regles/forgeEffetsF.js`](#jsforgereglesforgeeffetsfjs) | Les paramètres de plus des effets courants | 4 | 225 |
| [`forge/regles/forgeCopiesB.js`](#jsforgereglesforgecopiesbjs) | Des copies de plus (lot F81) | 0 | 43 |
| [`forge/regles/forgeCopiesC.js`](#jsforgereglesforgecopiescjs) | Des copies de plus, III (lot F89) | 0 | 66 |
| [`forge/regles/forgeEffetsG.js`](#jsforgereglesforgeeffetsgjs) | Les mécaniques de partie de Forge | 10 | 291 |
| [`forge/regles/forgeDephasage.js`](#jsforgereglesforgedephasagejs) | Le phasing : hors du champ sans le quitter | 3 | 38 |
| [`forge/regles/forgeEffetsH.js`](#jsforgereglesforgeeffetshjs) | Les marqueurs qu'on double ou déplace, le nom | 8 | 265 |
| [`forge/regles/forgeEntrees.js`](#jsforgereglesforgeentreesjs) | Ce qui se passe en entrant, et qui le décide | 10 | 172 |
| [`forge/regles/forgeDurees.js`](#jsforgereglesforgedureesjs) | Ce qui dure sur un objet, et les attributs | 7 | 151 |
| [`forge/regles/forgeRemplacementsC.js`](#jsforgereglesforgeremplacementscjs) | Les dégâts remplacés | 12 | 211 |
| [`jeu/jeuPioche.js`](#jsjeujeupiochejs) | La pioche remplacée, Dredge, Miracle | 7 | 128 |
| [`forge/regles/forgeDeclencheurs.js`](#jsforgereglesforgedeclencheursjs) | Quand une capacité déclenchée de Forge se | 11 | 159 |
| [`forge/regles/forgeDeclencheursB.js`](#jsforgereglesforgedeclencheursbjs) | Les déclencheurs de Forge, suite : engager, | 6 | 132 |
| [`forge/regles/forgeStatiques.js`](#jsforgereglesforgestatiquesjs) | Les capacités statiques de Forge | 16 | 276 |
| [`forge/regles/forgeInterdits.js`](#jsforgereglesforgeinterditsjs) | Ce que les statiques de Forge interdisent, | 35 | 317 |
| [`jeu/jeuCouches.js`](#jsjeujeucouchesjs) | Ce qu'une statique fait devenir un permanent : son | 5 | 121 |
| [`forge/regles/forgeStatiquesB.js`](#jsforgereglesforgestatiquesbjs) | Les statiques hors du champ | 18 | 222 |
| [`forge/regles/forgeRemplacements.js`](#jsforgereglesforgeremplacementsjs) | Les remplacements de Forge (`R:`) | 10 | 182 |
| [`forge/regles/forgeEntreesB.js`](#jsforgereglesforgeentreesbjs) | « Ce sort entre avec des marqueurs de plus » | 1 | 46 |
| [`forge/regles/forgeEntreesC.js`](#jsforgereglesforgeentreescjs) | Deux façons d'entrer que le moteur ne lisait pas | 0 | 45 |
| [`forge/regles/forgeRemplacementsB.js`](#jsforgereglesforgeremplacementsbjs) | Les remplacements de Forge, suite, et | 4 | 49 |
| [`forge/motsCles/forgePaliers.js`](#jsforgemotsclesforgepaliersjs) | Les paliers : Station, classes, Rooms, vitesse | 6 | 161 |
| [`forge/motsCles/forgeMotsCles.js`](#jsforgemotsclesforgemotsclesjs) | Les mots-clés de Forge (`K:`) | 4 | 231 |
| [`forge/motsCles/forgeMotsClesB.js`](#jsforgemotsclesforgemotsclesbjs) | Les mots-clés des permanents, suite | 5 | 170 |
| [`forge/motsCles/forgeMotsClesC.js`](#jsforgemotsclesforgemotsclescjs) | Les mots-clés de lancement, suite | 14 | 219 |
| [`forge/motsCles/forgeMotsClesD.js`](#jsforgemotsclesforgemotsclesdjs) | Les mots-clés des permanents, troisième partie | 8 | 247 |
| [`forge/motsCles/forgeMotsClesE.js`](#jsforgemotsclesforgemotsclesejs) | Les mots-clés de lancement, II | 10 | 286 |
| [`forge/regles/forgeEffetsI.js`](#jsforgereglesforgeeffetsijs) | Les effets nouveaux, II | 4 | 289 |
| [`forge/regles/forgeAuras.js`](#jsforgereglesforgeaurasjs) | Les auras de joueur, Bestow, Reconfigure | 3 | 104 |
| [`forge/forgeDefinition.js`](#jsforgeforgedefinitionjs) | D'un script de Forge à une définition de jeu | 13 | 337 |
| [`forge/regles/forgeDeclencheursC.js`](#jsforgereglesforgedeclencheurscjs) | Les déclencheurs qui butaient encore | 2 | 95 |
| [`forge/regles/forgeDegagements.js`](#jsforgereglesforgedegagementsjs) | Dégager et piocher « jusqu'à » | 2 | 79 |
| [`forge/regles/forgeRemplacementsD.js`](#jsforgereglesforgeremplacementsdjs) | Les remplacements, IV | 7 | 188 |
| [`forge/regles/forgeManaB.js`](#jsforgereglesforgemanabjs) | Le mana, II | 4 | 173 |
| [`forge/regles/forgeManaC.js`](#jsforgereglesforgemanacjs) | Le mana qui porte quelque chose | 2 | 96 |
| [`forge/regles/forgeEmpreinte.js`](#jsforgereglesforgeempreintejs) | L'empreinte | 6 | 150 |
| [`forge/cartes/forgeTerrains.js`](#jsforgecartesforgeterrainsjs) | Ce que les terrains font de plus | 5 | 207 |
| [`forge/motsCles/forgeSeek.js`](#jsforgemotsclesforgeseekjs) | Chercher au hasard, et ne le faire qu'une fois la partie | 2 | 45 |
| [`forge/motsCles/forgeAlchemie.js`](#jsforgemotsclesforgealchemiejs) | Des cartes qui n'existent que dans la partie | 5 | 133 |
| [`forge/regles/forgeDefausseDessus.js`](#jsforgereglesforgedefaussedessusjs) | « Vous pouvez la remettre sur votre bibliothèque » | 1 | 75 |
| [`forge/regles/forgeCopiesAbilite.js`](#jsforgereglesforgecopiesabilitejs) | Copier un sort ou une capacité qu'on vient de payer | 2 | 55 |
| [`forge/regles/forgeChoisisseur.js`](#jsforgereglesforgechoisisseurjs) | La cible que choisit quelqu'un d'autre | 1 | 39 |
| [`forge/regles/forgeBloqueurs.js`](#jsforgereglesforgebloqueursjs) | Échanger deux bloqueurs | 0 | 30 |
| [`forge/regles/forgeManaCompteurs.js`](#jsforgereglesforgemanacompteursjs) | Du mana contre des marqueurs de la source | 2 | 45 |
| [`forge/motsCles/forgeMeld.js`](#jsforgemotsclesforgemeldjs) | Fusionner deux cartes en un seul permanent | 0 | 47 |
| [`forge/forgeMemoire.js`](#jsforgeforgememoirejs) | La mémoire, II | 4 | 202 |
| [`forge/regles/forgeModes.js`](#jsforgereglesforgemodesjs) | Les modes qu'on paie, le mode qu'on retient | 3 | 87 |
| [`forge/motsCles/forgeMotsClesF.js`](#jsforgemotsclesforgemotsclesfjs) | Les mots-clés, III | 2 | 147 |
| [`forge/motsCles/forgeParadigme.js`](#jsforgemotsclesforgeparadigmejs) | Paradigm | 1 | 39 |
| [`forge/lecture/forgeDesignes.js`](#jsforgelectureforgedesignesjs) | Désigner, filtrer, choisir parmi | 1 | 74 |
| [`forge/regles/forgeDeclencheursD.js`](#jsforgereglesforgedeclencheursdjs) | Des déclencheurs de plus | 2 | 96 |
| [`forge/regles/forgeDeclencheursE.js`](#jsforgereglesforgedeclencheursejs) | Des paramètres de déclencheurs de plus | 3 | 97 |
| [`forge/regles/forgeRadiation.js`](#jsforgereglesforgeradiationjs) | Les marqueurs de radiation | 0 | 49 |
| [`forge/motsCles/forgeAnneau.js`](#jsforgemotsclesforgeanneaujs) | L'Anneau vous tente, aux quatre niveaux | 2 | 51 |
| [`forge/motsCles/forgeProtections.js`](#jsforgemotsclesforgeprotectionsjs) | Se protéger : de tout, de chaque couleur, d'une | 6 | 122 |
| [`forge/lecture/forgeFiltresC.js`](#jsforgelectureforgefiltrescjs) | Des propriétés de filtre de plus | 1 | 58 |
| [`forge/lecture/forgeFiltresD.js`](#jsforgelectureforgefiltresdjs) | Des propriétés de filtre de plus, II | 2 | 106 |
| [`forge/motsCles/forgeHideaway.js`](#jsforgemotsclesforgehideawayjs) | Hideaway : cacher une carte, la jouer plus tard | 0 | 35 |
| [`forge/forgeAlias.js`](#jsforgeforgealiasjs) | Ce que Forge a tiré de « Pump » | 0 | 53 |
| [`forge/regles/forgeActivations.js`](#jsforgereglesforgeactivationsjs) | Lancer et activer autrement | 6 | 167 |
| [`forge/regles/forgeCoutsC.js`](#jsforgereglesforgecoutscjs) | Ce que les statiques font au coût de jouer et au | 6 | 145 |
| [`forge/lecture/forgeChoixC.js`](#jsforgelectureforgechoixcjs) | Choisir, défausser, répéter, sacrifier : ce que les | 3 | 217 |
| [`forge/lecture/forgeExprC.js`](#jsforgelectureforgeexprcjs) | Des quantités de plus | 1 | 102 |
| [`forge/lecture/forgeExprD.js`](#jsforgelectureforgeexprdjs) | Des quantités sur les joueurs | 3 | 147 |
| [`forge/lecture/forgeDefiniC.js`](#jsforgelectureforgedefinicjs) | Ce que `Defined$` désigne encore | 1 | 71 |
| [`forge/regles/forgeStatiquesC.js`](#jsforgereglesforgestatiquescjs) | Des statiques que la construction refusait | 1 | 55 |
| [`forge/regles/forgeStatiquesD.js`](#jsforgereglesforgestatiquesdjs) | Des statiques que le moteur ne connaissait pas | 10 | 164 |
| [`forge/regles/forgeInterditsB.js`](#jsforgereglesforgeinterditsbjs) | Ce qu'on ne peut pas faire, II | 0 | 51 |
| [`forge/regles/forgeDestructions.js`](#jsforgereglesforgedestructionsjs) | « Si elle devait être détruite, à la place… » | 2 | 62 |
| [`forge/regles/forgeEffetsM.js`](#jsforgereglesforgeeffetsmjs) | Des effets et des déclencheurs de plus | 0 | 57 |
| [`forge/regles/forgeEffetsN.js`](#jsforgereglesforgeeffetsnjs) | Des paramètres d'effets de plus | 0 | 43 |
| [`forge/regles/forgeEffetsO.js`](#jsforgereglesforgeeffetsojs) | Poser des marqueurs de plusieurs sortes, ou les répartir | 1 | 41 |
| [`forge/regles/forgeActivationsB.js`](#jsforgereglesforgeactivationsbjs) | Compter les activations du tour | 5 | 99 |
| [`forge/regles/forgeCapacitesAccordees.js`](#jsforgereglesforgecapacitesaccordeesjs) | Avoir les capacités des autres | 0 | 44 |
| [`forge/regles/forgeManaD.js`](#jsforgereglesforgemanadjs) | Dépenser du mana d'une autre couleur, et en compter la dépense | 2 | 81 |
| [`forge/regles/forgeDeclencheursF.js`](#jsforgereglesforgedeclencheursfjs) | Des déclencheurs de plus, III | 1 | 79 |
| [`forge/motsCles/forgeMotsClesG.js`](#jsforgemotsclesforgemotsclesgjs) | Les mots-clés, IV | 0 | 73 |
| [`forge/regles/forgeIncrement.js`](#jsforgereglesforgeincrementjs) | Increment : le mana dépensé contre la plus petite mesure | 0 | 30 |
| [`forge/regles/forgePompesB.js`](#jsforgereglesforgepompesbjs) | Les mots-clés qu'une pompe pose pour le tour, II | 0 | 42 |
| [`forge/regles/forgeDeclencheursG.js`](#jsforgereglesforgedeclencheursgjs) | Les déclencheurs, VII | 0 | 30 |
| [`forge/regles/forgeCoutsD.js`](#jsforgereglesforgecoutsdjs) | Des coûts qui retiennent une carte | 3 | 69 |
| [`forge/regles/forgeCoutsE.js`](#jsforgereglesforgecoutsejs) | Les coûts de plot et de déverrouillage qui baissent | 2 | 57 |
| [`forge/regles/forgeEchanges.js`](#jsforgereglesforgeechangesjs) | L'échange de contrôle, ses suites et sa cible évanouie | 0 | 22 |
| [`forge/regles/forgeDessusBib.js`](#jsforgereglesforgedessusbibjs) | La condition « la carte du dessus de sa bibliothèque » | 0 | 22 |
| [`forge/regles/forgeMarqueursD.js`](#jsforgereglesforgemarqueursdjs) | Déplacer des marqueurs vers une créature qu'on choisit | 0 | 30 |
| [`forge/lecture/forgeDefiniD.js`](#jsforgelectureforgedefinidjs) | Ce que le coût vient de défausser ou d'exiler | 0 | 24 |
| [`forge/regles/forgeMelange.js`](#jsforgereglesforgemelangejs) | Mélanger la bibliothèque après un déplacement désigné | 0 | 17 |
| [`forge/regles/forgeDegatsTour.js`](#jsforgereglesforgedegatstourjs) | Ce que les dégâts de ce tour ont laissé derrière eux | 0 | 55 |
| [`forge/regles/forgePhasesEnPlus.js`](#jsforgereglesforgephasesenplusjs) | Une phase de plus, et ce qui s'y passe | 0 | 45 |
| [`forge/lecture/forgeChoixPuissances.js`](#jsforgelectureforgechoixpuissancesjs) | Choisir des créatures de forces toutes différentes | 0 | 28 |
| [`forge/regles/forgeXMin.js`](#jsforgereglesforgexminjs) | « X can't be 0 » | 1 | 25 |
| [`forge/regles/forgeEffetsQ.js`](#jsforgereglesforgeeffetsqjs) | Des paramètres d'effet de plus | 0 | 42 |
| [`forge/lecture/forgeChoixJoueurs.js`](#jsforgelectureforgechoixjoueursjs) | Se souvenir des joueurs qu'on a choisis | 0 | 24 |
| [`forge/lecture/forgeExprG.js`](#jsforgelectureforgeexprgjs) | Des expressions de plus, pour les dernières cartes d'EDHREC | 0 | 18 |
| [`forge/regles/forgeLoyauteTaxe.js`](#jsforgereglesforgeloyautetaxejs) | Une capacité de loyauté qui coûte un marqueur de plus | 1 | 29 |
| [`forge/motsCles/forgeWarp.js`](#jsforgemotsclesforgewarpjs) | Warp, depuis la main et depuis le cimetière | 2 | 57 |
| [`forge/regles/forgeCimetiereCouts.js`](#jsforgereglesforgecimetierecoutsjs) | Se lancer depuis le cimetière, par un coût propre | 4 | 54 |
| [`forge/regles/forgeCauseEntree.js`](#jsforgereglesforgecauseentreejs) | Ce qui a causé une entrée, et « pas avec cette capacité » | 0 | 33 |
| [`forge/regles/forgeCouleursTout.js`](#jsforgereglesforgecouleurstoutjs) | `Colors$ All` : les cinq couleurs | 0 | 13 |
| [`forge/motsCles/forgeMotsAccordes.js`](#jsforgemotsclesforgemotsaccordesjs) | Des évasions accordées pour le tour | 0 | 40 |
| [`forge/motsCles/forgeConjure.js`](#jsforgemotsclesforgeconjurejs) | Conjurer une carte qu'on désigne, ou une parmi plusieurs | 2 | 81 |
| [`forge/regles/forgeFinalite.js`](#jsforgereglesforgefinalitejs) | Entrer avec un marqueur parce qu'on a été lancé d'ailleurs | 1 | 50 |
| [`forge/regles/forgeDefausseDefinie.js`](#jsforgereglesforgedefaussedefiniejs) | Défausser des cartes désignées | 0 | 22 |
| [`forge/lecture/forgeExprE.js`](#jsforgelectureforgeexprejs) | Des quantités de choix et de seuils | 0 | 30 |
| [`forge/regles/forgeManaChaque.js`](#jsforgereglesforgemanachaquejs) | « X de l'une ou X de l'autre » | 3 | 80 |
| [`forge/regles/forgeMarqueursC.js`](#jsforgereglesforgemarqueurscjs) | Marqueurs et dés : des paramètres de plus | 0 | 65 |
| [`forge/regles/forgeFouilles.js`](#jsforgereglesforgefouillesjs) | Fouiller, chercher : ce que le moteur en dit | 0 | 46 |
| [`jeu/jeuRevelations.js`](#jsjeujeurevelationsjs) | Montrer toutes les cartes révélées | 2 | 42 |
| [`forge/regles/forgeDes.js`](#jsforgereglesforgedesjs) | Des dés de plus | 0 | 46 |
| [`forge/regles/forgeEffetsJ.js`](#jsforgereglesforgeeffetsjjs) | Des effets durables : un nombre retenu | 0 | 16 |
| [`forge/regles/forgeEffetsK.js`](#jsforgereglesforgeeffetskjs) | Des effets de plus (lot F80) | 1 | 21 |
| [`forge/regles/forgeEffetsL.js`](#jsforgereglesforgeeffetsljs) | Des effets et des conditions de plus (lot F82) | 2 | 141 |
| [`forge/regles/forgeZonesC.js`](#jsforgereglesforgezonescjs) | Chercher, creuser, déplacer : des paramètres de plus | 0 | 82 |
| [`forge/lecture/forgeChoixMultiples.js`](#jsforgelectureforgechoixmultiplesjs) | Choisir à plusieurs, en plusieurs fois | 1 | 150 |
| [`forge/cartes/forgePlaneswalkers.js`](#jsforgecartesforgeplaneswalkersjs) | Des planeswalkers, un à un | 4 | 231 |
| [`forge/cartes/forgePlaneswalkersB.js`](#jsforgecartesforgeplaneswalkersbjs) | Des planeswalkers, un à un (suite) | 0 | 284 |
| [`forge/motsCles/forgePerpetuel.js`](#jsforgemotsclesforgeperpetueljs) | « Perpetually » : ce que la carte garde | 3 | 113 |
| [`forge/lecture/forgeExprH.js`](#jsforgelectureforgeexprhjs) | Des expressions de plus | 0 | 28 |
| [`forge/lecture/forgeChoixD.js`](#jsforgelectureforgechoixdjs) | Choisir un type ou des couleurs, avec ses exclusions | 0 | 84 |
| [`forge/regles/forgeDefausseReveleN.js`](#jsforgereglesforgedefausserevelenjs) | Révéler N cartes, en faire défausser une | 0 | 22 |
| [`forge/regles/forgeBloqueSur.js`](#jsforgereglesforgebloquesurjs) | « Whenever ~ blocks a creature » | 0 | 16 |
| [`forge/motsCles/forgeMotsClesJ.js`](#jsforgemotsclesforgemotsclesjjs) | Ingest, Provoke, Enlist, Double team | 0 | 62 |
| [`forge/regles/forgeSeuls.js`](#jsforgereglesforgeseulsjs) | « Can't attack alone », « can't block alone » | 1 | 34 |
| [`forge/motsCles/forgeTribut.js`](#jsforgemotsclesforgetributjs) | Tribute | 1 | 38 |
| [`forge/motsCles/forgeEntretienCumulatif.js`](#jsforgemotsclesforgeentretiencumulatifjs) | Cumulative upkeep : les coûts qui sont | 2 | 94 |
| [`forge/motsCles/forgeRecuperation.js`](#jsforgemotsclesforgerecuperationjs) | Recover | 0 | 22 |
| [`forge/lecture/forgeExprI.js`](#jsforgelectureforgeexprijs) | Des expressions que le tour et le coût ont rempli | 0 | 41 |
| [`forge/lecture/forgeFiltresH.js`](#jsforgelectureforgefiltreshjs) | Des propriétés de filtre de plus | 0 | 42 |
| [`forge/motsCles/forgeMiracle.js`](#jsforgemotsclesforgemiraclejs) | Miracle, tel que Forge l'écrit | 0 | 21 |
| [`forge/cartes/forgePlaneswalkersC.js`](#jsforgecartesforgeplaneswalkerscjs) | Des planeswalkers, un à un (fin) | 0 | 87 |
| [`forge/regles/forgeControle.js`](#jsforgereglesforgecontrolejs) | Diriger le tour d'un autre joueur | 1 | 39 |
| [`forge/regles/forgeRedemarrage.js`](#jsforgereglesforgeredemarragejs) | Recommencer la partie | 0 | 52 |
| [`forge/regles/forgeManaRestreint.js`](#jsforgereglesforgemanarestreintjs) | Du mana en réserve qui ne paie pas n'importe quoi | 2 | 81 |
| [`forge/cartes/forgeInstants.js`](#jsforgecartesforgeinstantsjs) | Les instants : conditions, cibles, quantités | 2 | 100 |
| [`forge/cartes/forgeInstantsB.js`](#jsforgecartesforgeinstantsbjs) | Les instants : mémoires, tours en plus, combats | 4 | 219 |
| [`forge/cartes/forgeInstantsC.js`](#jsforgecartesforgeinstantscjs) | Les instants : la pile, les coûts facultatifs | 0 | 131 |
| [`forge/cartes/forgeInstantsD.js`](#jsforgecartesforgeinstantsdjs) | Les instants : mots accordés, vie, déclarations | 5 | 140 |
| [`forge/cartes/forgeInstantsE.js`](#jsforgecartesforgeinstantsejs) | Les instants : filtres, marqueurs, piles, coûts | 0 | 236 |
| [`forge/cartes/forgeInstantsF.js`](#jsforgecartesforgeinstantsfjs) | Les instants : la pile, la réserve, les dés | 1 | 127 |
| [`forge/cartes/forgeInstantsG.js`](#jsforgecartesforgeinstantsgjs) | Les instants : un nombre de cibles annoncé | 5 | 88 |
| [`forge/regles/forgeManaRestreintB.js`](#jsforgereglesforgemanarestreintbjs) | Engager à la main une source de mana restreint | 2 | 62 |
| [`forge/regles/forgeClones.js`](#jsforgereglesforgeclonesjs) | Un clone qui garde les marqueurs de son modèle | 0 | 34 |
| [`forge/lecture/forgeFiltresE.js`](#jsforgelectureforgefiltresejs) | Des filtres et des désignations qui n'étaient lus de personne | 6 | 242 |
| [`forge/lecture/forgeFiltresF.js`](#jsforgelectureforgefiltresfjs) | Des propriétés de filtre, VI | 0 | 24 |
| [`forge/regles/forgeVieDuTour.js`](#jsforgereglesforgeviedutourjs) | Les joueurs que la vie perdue ce tour désigne | 0 | 19 |
| [`forge/cartes/forgeRituels.js`](#jsforgecartesforgerituelsjs) | Les rituels d'EDHREC | 0 | 187 |
| [`forge/cartes/forgeRituelsB.js`](#jsforgecartesforgerituelsbjs) | Les rituels d'EDHREC : boucles, votes, saisons | 2 | 189 |
| [`forge/cartes/forgeArtefacts.js`](#jsforgecartesforgeartefactsjs) | Les artefacts d'EDHREC | 0 | 79 |
| [`forge/cartes/forgeArtefactsB.js`](#jsforgecartesforgeartefactsbjs) | Les artefacts d'EDHREC : coûts, joueurs, mots-clés | 1 | 138 |
| [`forge/cartes/forgeRituelsC.js`](#jsforgecartesforgerituelscjs) | Les rituels d'EDHREC : les derniers, premier lot | 1 | 64 |
| [`forge/cartes/forgeRituelsD.js`](#jsforgecartesforgerituelsdjs) | Les rituels d'EDHREC : votes, groupes, choix secrets | 0 | 179 |
| [`forge/cartes/forgeRituelsE.js`](#jsforgecartesforgerituelsejs) | Les rituels d'EDHREC : les mots-clés qui changent le coût | 5 | 165 |
| [`forge/cartes/forgeRituelsF.js`](#jsforgecartesforgerituelsfjs) | Les rituels d'EDHREC : les derniers choix | 2 | 169 |
| [`forge/cartes/forgeArtefactsC.js`](#jsforgecartesforgeartefactscjs) | Les artefacts d'EDHREC : de petites pièces | 0 | 102 |
| [`forge/cartes/forgeArtefactsD.js`](#jsforgecartesforgeartefactsdjs) | Les artefacts d'EDHREC : l'équipage | 1 | 80 |
| [`forge/cartes/forgeArtefactsE.js`](#jsforgecartesforgeartefactsejs) | Les artefacts d'EDHREC : le mana et les sorts lancés | 2 | 198 |
| [`forge/cartes/forgeArtefactsF.js`](#jsforgecartesforgeartefactsfjs) | Les artefacts d'EDHREC : des cartes qui changent de règle | 2 | 119 |
| [`forge/cartes/forgeArtefactsG.js`](#jsforgecartesforgeartefactsgjs) | Les artefacts d'EDHREC : l'équipement | 0 | 82 |
| [`forge/cartes/forgeArtefactsH.js`](#jsforgecartesforgeartefactshjs) | Les artefacts d'EDHREC : dés, jetons, début de tour | 0 | 105 |
| [`forge/regles/forgeAttaches.js`](#jsforgereglesforgeattachesjs) | Quand un attachement se pose | 0 | 66 |
| [`forge/cartes/forgeArtefactsI.js`](#jsforgecartesforgeartefactsijs) | Les artefacts d'EDHREC : le combat | 0 | 97 |
| [`forge/cartes/forgeArtefactsJ.js`](#jsforgecartesforgeartefactsjjs) | Les artefacts d'EDHREC : les remplacements | 3 | 175 |
| [`forge/cartes/forgeEnchantements.js`](#jsforgecartesforgeenchantementsjs) | Les enchantements d'EDHREC : de petites pièces | 0 | 105 |
| [`forge/cartes/forgeEnchantementsB.js`](#jsforgecartesforgeenchantementsbjs) | Les enchantements d'EDHREC : les sagas | 1 | 65 |
| [`forge/cartes/forgeEnchantementsC.js`](#jsforgecartesforgeenchantementscjs) | Les enchantements d'EDHREC : des effets au détail | 1 | 115 |
| [`forge/cartes/forgeEnchantementsD.js`](#jsforgecartesforgeenchantementsdjs) | Les enchantements d'EDHREC : des filtres, des déclencheurs | 0 | 122 |
| [`forge/cartes/forgeEnchantementsE.js`](#jsforgecartesforgeenchantementsejs) | Les enchantements d'EDHREC : des effets au détail (suite) | 0 | 127 |
| [`forge/cartes/forgeEnchantementsF.js`](#jsforgecartesforgeenchantementsfjs) | Les enchantements d'EDHREC : le hasard et la pile | 2 | 132 |
| [`forge/cartes/forgeEnchantementsG.js`](#jsforgecartesforgeenchantementsgjs) | Les enchantements d'EDHREC : le déphasage | 1 | 83 |
| [`forge/cartes/forgeEnchantementsH.js`](#jsforgecartesforgeenchantementshjs) | Les enchantements d'EDHREC : les types notés | 2 | 73 |
| [`forge/regles/forgeBlocMultiple.js`](#jsforgereglesforgeblocmultiplejs) | Un bloqueur qui arrête plusieurs attaquants | 5 | 57 |
| [`forge/lecture/forgeParamsD.js`](#jsforgelectureforgeparamsdjs) | Quelques paramètres de plus | 0 | 35 |
| [`forge/lecture/forgeParamsE.js`](#jsforgelectureforgeparamsejs) | Retenir ce qu'un effet de masse a touché | 0 | 57 |
| [`forge/lecture/forgeParamsF.js`](#jsforgelectureforgeparamsfjs) | Des paramètres d'effets de plus | 0 | 25 |
| [`forge/motsCles/forgeMotsClesK.js`](#jsforgemotsclesforgemotscleskjs) | Amplify, Ripple | 1 | 37 |
| [`forge/motsCles/forgeHante.js`](#jsforgemotsclesforgehantejs) | Haunt | 0 | 42 |
| [`forge/lecture/forgeExprJ.js`](#jsforgelectureforgeexprjjs) | Chroma, le dessus de la bibliothèque, les scrys, et | 0 | 66 |
| [`forge/lecture/forgeParamsG.js`](#jsforgelectureforgeparamsgjs) | Paramètres que le moteur jugeait déjà, filtres de combat | 0 | 37 |
| [`forge/lecture/forgeParamsH.js`](#jsforgelectureforgeparamshjs) | Radiance, « destroy instead of sacrifice », Seek à plusieurs types | 2 | 49 |
| [`forge/regles/forgeVitesseMax.js`](#jsforgereglesforgevitessemaxjs) | « Max speed — … » : ce que la vitesse maximale accorde | 2 | 62 |
| [`forge/regles/forgeAttacheHote.js`](#jsforgereglesforgeattachehotejs) | « Equipped creature has "{T}, Unattach ~: …" » | 1 | 35 |
| [`forge/regles/forgeTaxeExil.js`](#jsforgereglesforgetaxeexiljs) | « Its owner may play it. A spell cast this way costs {2} more. » | 1 | 36 |
| [`forge/regles/forgeMainVisee.js`](#jsforgereglesforgemainviseejs) | Une carte de la main d'un joueur visé | 0 | 29 |
| [`forge/lecture/forgeChoixE.js`](#jsforgelectureforgechoixejs) | « Choose a card type » | 2 | 15 |
| [`forge/regles/forgeHausseCouleur.js`](#jsforgereglesforgehaussecouleurjs) | « Black spells you cast cost {B} more to cast » | 1 | 31 |
| [`forge/regles/forgeControleEngage.js`](#jsforgereglesforgecontroleengagejs) | « …for as long as ~ remains tapped » | 2 | 33 |
| [`forge/regles/forgeFinCombat.js`](#jsforgereglesforgefincombatjs) | « Exile the token at end of combat » | 1 | 27 |
| [`forge/regles/forgeActiveurs.js`](#jsforgereglesforgeactiveursjs) | « Any player may activate this ability » | 1 | 48 |
| [`forge/regles/forgeSansDegats.js`](#jsforgereglesforgesansdegatsjs) | « Prevent all damage that would be dealt to ~ » | 0 | 31 |
| [`forge/regles/forgeRetraits.js`](#jsforgereglesforgeretraitsjs) | « …is no longer an Equipment / a creature » | 1 | 37 |
| [`forge/regles/forgeMarqueursJoueur.js`](#jsforgereglesforgemarqueursjoueurjs) | « Whenever you get one or more {E} » | 0 | 19 |
| [`forge/regles/forgeMarqueursPlafond.js`](#jsforgereglesforgemarqueursplafondjs) | « This ability can't cause the total number of counters to be greater than N » | 0 | 16 |
| [`forge/regles/forgeHistoire.js`](#jsforgereglesforgehistoirejs) | Storied et l'histoire durable | 1 | 30 |
| [`forge/regles/forgeAnte.js`](#jsforgereglesforgeantejs) | « Remove CARDNAME from your deck before playing if you're not playing for ante » | 0 | 13 |
| [`forge/motsCles/forgeSuspensionX.js`](#jsforgemotsclesforgesuspensionxjs) | la suspension à X variable | 0 | 42 |
| [`forge/regles/forgeLimiteActivations.js`](#jsforgereglesforgelimiteactivationsjs) | « si cette capacité a été activée quatre fois ce tour » | 0 | 23 |
| [`forge/regles/forgeMarqueursChaque.js`](#jsforgereglesforgemarqueurschaquejs) | « for each kind of counter on target, give another counter of that kind » | 1 | 32 |
| [`forge/regles/forgeCloneProchain.js`](#jsforgereglesforgecloneprochainjs) | copier « jusqu'à votre prochain tour » | 0 | 28 |
| [`forge/motsCles/forgeMorphAutre.js`](#jsforgemotsclesforgemorphautrejs) | retourner en payant autre chose que du mana | 0 | 36 |
| [`forge/motsCles/forgeSoifX.js`](#jsforgemotsclesforgesoifxjs) | « Bloodthirst X » | 0 | 25 |
| [`forge/regles/forgePietinePW.js`](#jsforgereglesforgepietinepwjs) | « Trample over planeswalkers » | 1 | 24 |
| [`forge/motsCles/forgeChampionListe.js`](#jsforgemotsclesforgechampionlistejs) | « Champion a Goblin or Shaman » | 0 | 17 |
| [`forge/regles/forgeReductionVariante.js`](#jsforgereglesforgereductionvariantejs) | « costs {2} less to cast if it's bargained » | 3 | 63 |
| [`forge/regles/forgeReduitTypes.js`](#jsforgereglesforgereduittypesjs) | « the first instant or sorcery spell you cast each turn costs {3} less » | 0 | 26 |
| [`forge/regles/forgeAttaqueVers.js`](#jsforgereglesforgeattaqueversjs) | « target creature attacks target opponent this turn if able » | 2 | 40 |
| [`forge/motsCles/forgeTravailEquipe.js`](#jsforgemotsclesforgetravailequipejs) | Teamwork N | 0 | 43 |
| [`forge/motsCles/forgeEpique.js`](#jsforgemotsclesforgeepiquejs) | Epic | 0 | 46 |
| [`forge/regles/forgePermisFlash.js`](#jsforgereglesforgepermisflashjs) | « you may cast them as though they had flash » | 0 | 18 |
| [`forge/regles/forgeVoyageTemps.js`](#jsforgereglesforgevoyagetempsjs) | « time travel » | 0 | 28 |
| [`forge/regles/forgeTypeAuHasard.js`](#jsforgereglesforgetypeauhasardjs) | « choose a random creature type from those in target opponent's deck » | 1 | 24 |
| [`forge/regles/forgeTransforme.js`](#jsforgereglesforgetransformejs) | Le permanent qui montre sa face arrière | 0 | 19 |
| [`forge/regles/forgeCompteRetraits.js`](#jsforgereglesforgecompteretraitsjs) | « counters removed this turn » | 2 | 49 |
| [`forge/regles/forgeReflexeChaque.js`](#jsforgereglesforgereflexechaquejs) | un déclencheur réflexe par objet retenu | 0 | 26 |
| [`forge/motsCles/forgeGardeCouts.js`](#jsforgemotsclesforgegardecoutsjs) | la garde qui se paie en autre chose que du mana | 0 | 26 |
| [`forge/regles/forgeDevores.js`](#jsforgereglesforgedevoresjs) | « for each creature it devoured » | 0 | 21 |
| [`forge/lecture/forgeFiltresTour.js`](#jsforgelectureforgefiltrestourjs) | des filtres qui se lisent sur le tour ou la pile | 0 | 42 |
| [`forge/regles/forgeTapeur.js`](#jsforgereglesforgetapeurjs) | « whenever you tap an untapped creature an opponent controls » | 0 | 30 |
| [`forge/forgeCartesJeton.js`](#jsforgeforgecartesjetonjs) | « create four Reassembling Skeleton token cards » | 0 | 41 |
| [`forge/regles/forgeSoiCimetiere.js`](#jsforgereglesforgesoicimetierejs) | « when ~ is put into your graveyard, exile it » | 0 | 21 |
| [`forge/regles/forgeCamoufle.js`](#jsforgereglesforgecamouflejs) | Cloak | 0 | 26 |
| [`forge/lecture/forgeParamsSimples.js`](#jsforgelectureforgeparamssimplesjs) | des paramètres que le moteur lisait déjà | 0 | 16 |
| [`forge/regles/forgeMainVide.js`](#jsforgereglesforgemainvidejs) | Hellbent, hors des conditions de capacité | 0 | 18 |
| [`forge/motsCles/forgeAvecMots.js`](#jsforgemotsclesforgeavecmotsjs) | Les mots-clés imprimés comme filtre, et des | 1 | 73 |
| [`forge/lecture/forgeExprJoueurs.js`](#jsforgelectureforgeexprjoueursjs) | Ce que les joueurs ont subi, et le mana payé | 2 | 84 |
| [`forge/lecture/forgeParamsI.js`](#jsforgelectureforgeparamsijs) | Des paramètres d'effet de plus, et le leurre choisi | 0 | 65 |
| [`forge/lecture/forgeParamsJ.js`](#jsforgelectureforgeparamsjjs) | Lot F181 : supertypes retirés, attaque seule | 0 | 49 |
| [`forge/lecture/forgeParamsK.js`](#jsforgelectureforgeparamskjs) | Lot F182 : la condition jugée sur la carte qui | 0 | 39 |
| [`forge/lecture/forgeParamsL.js`](#jsforgelectureforgeparamsljs) | Lot F183 : propriétaires désignés, et l'attaque | 0 | 64 |
| [`forge/lecture/forgeParamsM.js`](#jsforgelectureforgeparamsmjs) | Lot F184 : la source retenue par ses jetons, la | 0 | 40 |
| [`forge/lecture/forgeParamsN.js`](#jsforgelectureforgeparamsnjs) | Lot F185 : quelques désignations et quantités de plus | 0 | 29 |
| [`forge/lecture/forgeParamsO.js`](#jsforgelectureforgeparamsojs) | Lot F186 : couleurs comptées, combat et marqueurs | 3 | 146 |
| [`forge/lecture/forgeParamsP.js`](#jsforgelectureforgeparamspjs) | Lot F187 : auras, dessus et dessous, joueurs désignés | 0 | 97 |
| [`forge/lecture/forgeParamsQ.js`](#jsforgelectureforgeparamsqjs) | Lot F188 : jouer avec un autre coût que le sien | 1 | 41 |
| [`forge/lecture/forgeParamsR.js`](#jsforgelectureforgeparamsrjs) | Lot F189 : des lots qui se mesurent, des dégâts | 2 | 139 |
| [`forge/lecture/forgeParamsS.js`](#jsforgelectureforgeparamssjs) | Lot F190 : la cible qu'un autre joueur choisit | 0 | 91 |
| [`forge/lecture/forgeParamsT.js`](#jsforgelectureforgeparamstjs) | Lot F191 : traversées ignorées, pair ou impair, | 2 | 94 |
| [`forge/lecture/forgeParamsU.js`](#jsforgelectureforgeparamsujs) | Lot F192 : ce dont le tour se souvient, et des | 2 | 137 |
| [`forge/lecture/forgeParamsV.js`](#jsforgelectureforgeparamsvjs) | Lot F193 : des mots-clés qu'un effet accorde | 4 | 89 |
| [`forge/lecture/forgeParamsW.js`](#jsforgelectureforgeparamswjs) | Lot F194 : partager avec un filtre, ce que le | 1 | 120 |
| [`forge/lecture/forgeParamsX.js`](#jsforgelectureforgeparamsxjs) | Lot F195 : joueurs qui contrôlent le plus, dégâts | 2 | 146 |
| [`forge/lecture/forgeParamsY.js`](#jsforgelectureforgeparamsyjs) | Lot F196 : prévention accordée, contexte du | 0 | 58 |
| [`forge/lecture/forgeParamsZ.js`](#jsforgelectureforgeparamszjs) | Lot F197 : des paramètres isolés | 0 | 105 |
| [`forge/cartes/forgeUniques.js`](#jsforgecartesforgeuniquesjs) | Lot F198 : ce qu'une seule carte demandait | 1 | 111 |
| [`forge/cartes/forgeUniquesB.js`](#jsforgecartesforgeuniquesbjs) | Lot F199 : ce qu'une seule carte demandait, II | 0 | 110 |
| [`forge/regles/forgePompesAccords.js`](#jsforgereglesforgepompesaccordsjs) | Lot F200 : protection, équipement et | 6 | 112 |
| [`forge/cartes/forgeUniquesC.js`](#jsforgecartesforgeuniquescjs) | Lot F201 : ce qu'une seule carte demandait, III | 1 | 134 |
| [`forge/cartes/forgeUniquesD.js`](#jsforgecartesforgeuniquesdjs) | Lot F202 : ce qu'une seule carte demandait, IV | 2 | 80 |
| [`forge/cartes/forgeUniquesE.js`](#jsforgecartesforgeuniquesejs) | Lot F203 : ce qu'une seule carte demandait, V | 0 | 84 |
| [`forge/regles/forgeDeclencheursI.js`](#jsforgereglesforgedeclencheursijs) | Lot F204 : des déclencheurs nouveaux | 1 | 75 |
| [`forge/cartes/forgeUniquesF.js`](#jsforgecartesforgeuniquesfjs) | Lot F205 : bloquer, garder ses blessures, conjurer | 2 | 113 |
| [`forge/cartes/forgeUniquesG.js`](#jsforgecartesforgeuniquesgjs) | Lot F206 : des mots à valeur hors du champ, des | 5 | 204 |
| [`forge/regles/forgeDeclencheursJ.js`](#jsforgereglesforgedeclencheursjjs) | Lot F207 : des gestes qui deviennent des | 2 | 99 |
| [`forge/cartes/forgeUniquesH.js`](#jsforgecartesforgeuniqueshjs) | Lots F208 et F209 : la vie, la pioche par le bas, | 5 | 136 |
| [`forge/cartes/forgeUniquesI.js`](#jsforgecartesforgeuniquesijs) | Lot F210 : préparée, portes, permissions de | 1 | 83 |
| [`forge/cartes/forgeUniquesJ.js`](#jsforgecartesforgeuniquesjjs) | Lot F211 : l'exil au lieu du cimetière, le X | 0 | 69 |
| [`forge/cartes/forgeUniquesK.js`](#jsforgecartesforgeuniqueskjs) | Lot F212 : le X d'une couleur, qui pose les | 4 | 136 |
| [`forge/cartes/forgeUniquesL.js`](#jsforgecartesforgeuniquesljs) | Lot F213 : des dégâts d'effet tenus pour du | 0 | 61 |
| [`forge/motsCles/forgeIntensite.js`](#jsforgemotsclesforgeintensitejs) | Lot F214 : l'intensité (Alchemy) | 2 | 59 |
| [`forge/motsCles/forgeLicides.js`](#jsforgemotsclesforgelicidesjs) | Lot F215 : les Licids | 3 | 85 |
| [`forge/motsCles/forgeMutation.js`](#jsforgemotsclesforgemutationjs) | Lot F216 : la mutation (Ikoria) | 3 | 109 |
| [`forge/motsCles/forgeSpecialisation.js`](#jsforgemotsclesforgespecialisationjs) | Lot F217 : la spécialisation (Alchemy) | 1 | 83 |
| [`forge/motsCles/forgeDraft.js`](#jsforgemotsclesforgedraftjs) | Lot F218 : « draft a card from CARDNAME's spellbook » | 0 | 24 |
| [`forge/motsCles/forgeHeist.js`](#jsforgemotsclesforgeheistjs) | Lot F219 : « heist target opponent's library » | 1 | 45 |
| [`forge/regles/forgeJourNuit.js`](#jsforgereglesforgejournuitjs) | Lot F220 : le jour et la nuit, par effet | 1 | 62 |
| [`forge/regles/forgeMelanges.js`](#jsforgereglesforgemelangesjs) | Lot F221 : « whenever a player shuffles their | 0 | 36 |
| [`forge/motsCles/forgeAssimilation.js`](#jsforgemotsclesforgeassimilationjs) | Lot F222 : assimiler (Star Trek) | 0 | 32 |
| [`forge/regles/forgeCopiesChaque.js`](#jsforgereglesforgecopieschaquejs) | Lot F223 : « copy the spell for each other | 2 | 83 |
| [`forge/regles/forgePaieFois.js`](#jsforgereglesforgepaiefoisjs) | Lot F224 : « you may pay {1}{G} any number of | 1 | 50 |
| [`forge/cartes/forgeUniquesM.js`](#jsforgecartesforgeuniquesmjs) | Lot F225 et suivants : des pièces isolées | 3 | 201 |
| [`forge/regles/forgeSansMarqueurs.js`](#jsforgereglesforgesansmarqueursjs) | Lot F227 : « players can't get counters », | 3 | 60 |
| [`forge/cartes/forgeUniquesN.js`](#jsforgecartesforgeuniquesnjs) | Des tournures qui ne reviennent que sur deux ou trois cartes | 2 | 198 |
| [`forge/regles/forgeEntretiensEffets.js`](#jsforgereglesforgeentretienseffetsjs) | L'écho et l'entretien cumulatif qui ne se paient pas en mana | 1 | 85 |
| [`forge/cartes/forgeUniquesO.js`](#jsforgecartesforgeuniquesojs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesN.js | 8 | 211 |
| [`forge/cartes/forgeUniquesP.js`](#jsforgecartesforgeuniquespjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesO.js | 4 | 259 |
| [`forge/cartes/forgeUniquesQ.js`](#jsforgecartesforgeuniquesqjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesP.js | 2 | 251 |
| [`forge/cartes/forgeUniquesR.js`](#jsforgecartesforgeuniquesrjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesQ.js | 7 | 270 |
| [`forge/cartes/forgeUniquesS.js`](#jsforgecartesforgeuniquessjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesR.js | 3 | 270 |
| [`forge/cartes/forgeUniquesT.js`](#jsforgecartesforgeuniquestjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesS.js | 1 | 296 |
| [`forge/cartes/forgeUniquesU.js`](#jsforgecartesforgeuniquesujs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesT.js | 10 | 280 |
| [`forge/cartes/forgeUniquesV.js`](#jsforgecartesforgeuniquesvjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesU.js | 5 | 230 |
| [`forge/cartes/forgeUniquesW.js`](#jsforgecartesforgeuniqueswjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesV.js | 1 | 257 |
| [`forge/cartes/forgeUniquesX.js`](#jsforgecartesforgeuniquesxjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesW.js | 0 | 295 |
| [`forge/cartes/forgeUniquesY.js`](#jsforgecartesforgeuniquesyjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesX.js | 2 | 256 |
| [`forge/cartes/forgeUniquesZ.js`](#jsforgecartesforgeuniqueszjs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesY.js | 1 | 245 |
| [`forge/cartes/forgeRaresA.js`](#jsforgecartesforgeraresajs) | D'autres tournures rares, suite de js/forge/cartes/forgeUniquesZ.js | 1 | 266 |
| [`forge/cartes/forgeRaresB.js`](#jsforgecartesforgeraresbjs) | D'autres tournures rares, suite de js/forge/cartes/forgeRaresA.js | 3 | 263 |
| [`forge/cartes/forgeRaresC.js`](#jsforgecartesforgerarescjs) | D'autres tournures rares, suite de js/forge/cartes/forgeRaresB.js | 5 | 225 |
| [`forge/cartes/forgeRaresD.js`](#jsforgecartesforgeraresdjs) | Lot F308 et suivants : des cartes rares, une à une | 3 | 266 |
| [`forge/cartes/forgeRaresE.js`](#jsforgecartesforgeraresejs) | Lots F315 et suivants : ce qui manque encore à des | 6 | 215 |
| [`forge/regles/forgeReecritures.js`](#jsforgereglesforgereecrituresjs) | Deux façons d'écrire la même chose | 0 | 72 |
| [`forge/cartes/forgeRaresF.js`](#jsforgecartesforgeraresfjs) | Lots F322 et F323 : des filtres et des quantités | 3 | 156 |
| [`forge/cartes/forgeRaresG.js`](#jsforgecartesforgeraresgjs) | Lots F324 et F325 : ce qui se décide en entrant | 1 | 159 |
| [`forge/cartes/forgeRaresH.js`](#jsforgecartesforgerareshjs) | Lots F326 à F328 : des coûts qu'on ne voit qu'une fois | 9 | 223 |
| [`forge/regles/forgeManaSpecial.js`](#jsforgereglesforgemanaspecialjs) | Du mana qui se lit ailleurs que sur la carte | 2 | 62 |
| [`forge/motsCles/forgeMotsJoueur.js`](#jsforgemotsclesforgemotsjoueurjs) | Les mots-clés qu'une statique donne à un joueur | 7 | 137 |
| [`forge/regles/forgeVieOuMana.js`](#jsforgereglesforgevieoumanajs) | Payer un symbole autrement que par sa couleur | 3 | 115 |
| [`forge/cartes/forgeRaresI.js`](#jsforgecartesforgeraresijs) | Des règles du jeu qu'une carte change seule | 2 | 146 |
| [`forge/cartes/forgeRaresJ.js`](#jsforgecartesforgeraresjjs) | D'autres prix, d'autres entrées | 13 | 195 |
| [`forge/motsCles/forgeMotsTexte.js`](#jsforgemotsclesforgemotstextejs) | Changer les mots d'une carte | 11 | 140 |
| [`forge/regles/forgeExtensions.js`](#jsforgereglesforgeextensionsjs) | Les cartes jugées sur leur première extension | 0 | 60 |
| [`forge/regles/forgeCombatMots.js`](#jsforgereglesforgecombatmotsjs) | Attaquer, bloquer, tuer sous condition | 3 | 156 |
| [`forge/cartes/forgeRaresK.js`](#jsforgecartesforgerareskjs) | Boucliers, portes et pioches en plus | 8 | 206 |
| [`forge/cartes/forgeRaresL.js`](#jsforgecartesforgeraresljs) | À l'abri d'un joueur, X annoncé avec un sacrifice | 4 | 202 |
| [`forge/regles/forgeProtegeAttaches.js`](#jsforgereglesforgeprotegeattachesjs) | Ce que la protection fait tomber | 2 | 53 |
| [`forge/cartes/forgeRaresM.js`](#jsforgecartesforgeraresmjs) | Des échéances et des échanges que peu de cartes demandent | 3 | 213 |
| [`forge/cartes/forgeRaresN.js`](#jsforgecartesforgeraresnjs) | Ce qu'une carte devient pour un temps | 6 | 264 |
| [`forge/lecture/forgeExprK.js`](#jsforgelectureforgeexprkjs) | Les comptes qui valaient toujours zéro | 6 | 175 |
| [`forge/lecture/forgeFiltresI.js`](#jsforgelectureforgefiltresijs) | Les filtres que la couverture tenait et que rien | 2 | 130 |
| [`forge/regles/forgeDefausseModes.js`](#jsforgereglesforgedefaussemodesjs) | Trois façons de défausser qui ne faisaient rien | 0 | 37 |
| [`forge/regles/forgeExilAvec.js`](#jsforgereglesforgeexilavecjs) | Ce qu'une carte exile en creusant, elle l'a exilé | 0 | 24 |
| [`forge/regles/forgeFinEtape.js`](#jsforgereglesforgefinetapejs) | Partir plus tard : quand, et comment | 2 | 45 |
| [`forge/lecture/forgeDefiniE.js`](#jsforgelectureforgedefiniejs) | Ce qui était attaché, et des joueurs de plus | 1 | 130 |
| [`forge/regles/forgeEntreContre.js`](#jsforgereglesforgeentrecontrejs) | Entrer « attaquant ce joueur » | 2 | 34 |
| [`forge/regles/forgeClonesB.js`](#jsforgereglesforgeclonesbjs) | Devenir la copie d'un modèle désigné | 1 | 63 |
| [`jeu/jeuBandes.js`](#jsjeujeubandesjs) | Le regroupement (règle 702.22) | 8 | 155 |
| [`forge/regles/forgeBoucliersSuite.js`](#jsforgereglesforgebouclierssuitejs) | « If damage is prevented this way… » | 2 | 56 |
| [`forge/cartes/forgeRaresO.js`](#jsforgecartesforgeraresojs) | Conditions de joueur, modes d'en face, vieux jetons | 2 | 150 |
| [`forge/lecture/forgeCiblesContexte.js`](#jsforgelectureforgeciblescontextejs) | Choisir une cible en sachant pourquoi | 4 | 70 |
| [`forge/lecture/forgeExprL.js`](#jsforgelectureforgeexprljs) | Des quantités et des joueurs qu'on lisait à zéro | 1 | 55 |
| [`forge/regles/forgeVerrous.js`](#jsforgereglesforgeverrousjs) | Ce qu'une statique a choisi, exilé ou empreint | 2 | 65 |
| [`forge/cartes/forgeRaresP.js`](#jsforgecartesforgerarespjs) | Les règles du jeu qu'un permanent change | 6 | 174 |
| [`forge/cartes/forgeRaresQ.js`](#jsforgecartesforgeraresqjs) | Ce qui vient d'arriver, et quelques gestes rares | 3 | 173 |
| [`forge/cartes/forgeRaresR.js`](#jsforgecartesforgeraresrjs) | Ce qu'on aurait reçu, changé en autre chose | 4 | 263 |
| [`forge/lecture/forgeCiblesPile.js`](#jsforgelectureforgeciblespilejs) | Viser une capacité sur la pile | 6 | 126 |
| [`forge/lecture/forgeFiltresG.js`](#jsforgelectureforgefiltresgjs) | Des filtres de plus, pour EDHREC | 0 | 64 |
| [`forge/lecture/forgeExprF.js`](#jsforgelectureforgeexprfjs) | Des expressions et des joueurs désignés, pour EDHREC | 0 | 74 |
| [`forge/regles/forgeDeclencheursH.js`](#jsforgereglesforgedeclencheurshjs) | Les déclencheurs, VIII | 0 | 72 |
| [`forge/motsCles/forgeMotsClesH.js`](#jsforgemotsclesforgemotscleshjs) | Des mots-clés de plus, pour EDHREC | 0 | 98 |
| [`forge/regles/forgeEffetsP.js`](#jsforgereglesforgeeffetspjs) | Des effets et des filtres de plus, pour EDHREC | 0 | 61 |
| [`forge/regles/forgeRemplFaces.js`](#jsforgereglesforgeremplfacesjs) | Ce qui se fait au moment où une face apparaît | 2 | 67 |
| [`forge/regles/forgeRemplGestes.js`](#jsforgereglesforgeremplgestesjs) | Les gestes qu'un remplacement change ou accompagne | 3 | 147 |
| [`forge/regles/forgeStatiquesObjets.js`](#jsforgereglesforgestatiquesobjetsjs) | Des statiques rares, sur les objets et leurs cibles | 3 | 117 |
| [`forge/regles/forgeStatiquesGestes.js`](#jsforgereglesforgestatiquesgestesjs) | Des statiques rares, sur le combat et les gestes d'un joueur | 7 | 114 |
| [`forge/regles/forgeDeclencheursRares.js`](#jsforgereglesforgedeclencheursraresjs) | Des gestes que personne n'annonçait | 4 | 114 |
| [`forge/regles/forgePilesEchanges.js`](#jsforgereglesforgepilesechangesjs) | Piles, échanges et ordre du cimetière | 1 | 94 |
| [`forge/regles/forgeCopiesFormes.js`](#jsforgereglesforgecopiesformesjs) | Des copies de sorts retouchées | 1 | 133 |
| [`forge/regles/forgeViesEchangees.js`](#jsforgereglesforgeviesechangeesjs) | Un total de vie qu'on fixe | 1 | 34 |
| [`forge/regles/forgeCommandantsRares.js`](#jsforgereglesforgecommandantsraresjs) | Une ligne manquante, une carte | 2 | 181 |
| [`forge/regles/forgeManaUsages.js`](#jsforgereglesforgemanausagesjs) | Ce qu'un mana restreint paie, au-delà d'un type de sort | 6 | 117 |
| [`forge/regles/forgePourQui.js`](#jsforgereglesforgepourquijs) | L'effet va au joueur que la carte nomme | 1 | 56 |
| [`forge/regles/forgeCoutsAccordes.js`](#jsforgereglesforgecoutsaccordesjs) | Une façon de lancer qu'une autre carte accorde | 3 | 75 |
| [`forge/regles/forgeSeuilsPayes.js`](#jsforgereglesforgeseuilspayesjs) | Des coûts jugés au total, et des statiques d'une carte | 4 | 157 |
| [`forge/regles/forgeFouilleDetournee.js`](#jsforgereglesforgefouilledetourneejs) | Opposition Agent | 1 | 52 |
| [`forge/cartes/forgeCommanderRestes.js`](#jsforgecartesforgecommanderrestesjs) | Les dernières cartes des decks Commander | 1 | 117 |
| [`forge/regles/forgeManaPermis.js`](#jsforgereglesforgemanapermisjs) | Le mana qu'un sort refuse, accepte ou retient | 2 | 59 |
| [`forge/regles/forgeMaitrises.js`](#jsforgereglesforgemaitrisesjs) | Maîtriser les quatre éléments | 1 | 40 |
| [`forge/regles/forgePiecesNotees.js`](#jsforgereglesforgepiecesnoteesjs) | Des pièces que l'on retient | 1 | 37 |
| [`forge/cartes/forgeCommanderRestesB.js`](#jsforgecartesforgecommanderrestesbjs) | D'autres commandants et leurs voisins | 5 | 215 |
| [`forge/regles/forgeMuets.js`](#jsforgereglesforgemuetsjs) | Des sorts compris, et pourtant sans effet | 3 | 154 |
| [`forge/regles/forgeMuetsB.js`](#jsforgereglesforgemuetsbjs) | Des capacités comprises, et pourtant sans effet | 2 | 106 |
| [`forge/regles/forgeCoutsLies.js`](#jsforgereglesforgecoutsliesjs) | Des coûts dont les cartes se tiennent | 3 | 130 |
| [`forge/regles/forgeCiblesX.js`](#jsforgereglesforgeciblesxjs) | « X target … » : autant de cibles que X | 2 | 43 |
| [`forge/cartes/forgeDerniersA.js`](#jsforgecartesforgederniersajs) | Lot F361 : ce qu'une seule carte demandait encore, I | 0 | 241 |
| [`forge/cartes/forgeDerniersB.js`](#jsforgecartesforgederniersbjs) | Lot F362 : ce qu'une seule carte demandait encore, II | 6 | 180 |
| [`forge/cartes/forgeDerniersC.js`](#jsforgecartesforgedernierscjs) | Lot F363 : ce qu'une seule carte demandait encore, III | 3 | 192 |
| [`forge/cartes/forgeDerniersD.js`](#jsforgecartesforgederniersdjs) | Lot F363 : ce qu'une seule carte demandait encore, IV | 4 | 185 |
| [`forge/cartes/forgeDerniersE.js`](#jsforgecartesforgederniersejs) | Ce qu'une animation donne et reprend | 3 | 142 |
| [`forge/cartes/forgeDerniersF.js`](#jsforgecartesforgederniersfjs) | Ce qu'une seule carte demandait encore, V | 4 | 282 |
| [`forge/cartes/forgeDerniersG.js`](#jsforgecartesforgederniersgjs) | Du mana venu d'ailleurs, et teinté | 6 | 133 |
| [`forge/cartes/forgeDerniersH.js`](#jsforgecartesforgederniershjs) | Ce qu'une seule carte demandait encore, VI | 8 | 269 |
| [`forge/cartes/forgeDerniersI.js`](#jsforgecartesforgederniersijs) | Ce qu'une seule carte demandait encore, VII | 9 | 233 |
| [`forge/cartes/forgeDerniersJ.js`](#jsforgecartesforgederniersjjs) | Ce qu'une seule carte demandait encore, VIII | 7 | 222 |
| [`forge/cartes/forgeDerniersK.js`](#jsforgecartesforgedernierskjs) | Ce qu'une seule carte demandait encore, IX | 3 | 152 |
| [`forge/cartes/forgeDerniersL.js`](#jsforgecartesforgederniersljs) | Ce qu'une seule carte demandait encore, X | 7 | 221 |
| [`forge/cartes/forgeDerniersM.js`](#jsforgecartesforgederniersmjs) | Ce qu'une seule carte demandait encore, XI | 4 | 154 |
| [`forge/regles/forgeReserve.js`](#jsforgereglesforgereservejs) | La réserve : les cartes hors de la partie | 0 | 72 |
| [`forge/cartes/forgeDerniersN.js`](#jsforgecartesforgederniersnjs) | Les grimoires, et les cartes tirées de toutes celles qui existent | 4 | 130 |
| [`forge/cartes/forgeDerniersO.js`](#jsforgecartesforgederniersojs) | Les faveurs, les seuils doubles et les mains échangées | 1 | 138 |
| [`forge/cartes/forgeDerniersP.js`](#jsforgecartesforgedernierspjs) | Le hasard des vieilles cartes, tous les noms, les coûts singuliers | 5 | 165 |
| [`forge/cartes/forgeDerniersQ.js`](#jsforgecartesforgederniersqjs) | L'aura qui saute, le sort devenu créature, l'attaquant prêté | 1 | 126 |
| [`forge/cartes/forgeDerniersR.js`](#jsforgecartesforgederniersrjs) | Les rives, les piles, le cercueil et les brumes | 6 | 208 |
| [`forge/regles/forgeManifeste.js`](#jsforgereglesforgemanifestejs) | Retourner une carte manifestée pour son coût de mana | 3 | 42 |
| [`forge/cartes/forgeDerniersS.js`](#jsforgecartesforgedernierssjs) | Le tour à l'envers, le destin partagé et les visages d'emprunt | 0 | 165 |
| [`forge/cartes/forgeDerniersT.js`](#jsforgecartesforgedernierstjs) | La téléportation, le contrat, les masques et les commandants de rechange | 4 | 202 |
| [`forge/cartes/forgeDerniersU.js`](#jsforgecartesforgederniersujs) | Les secteurs, le booster et ce qui quitte la partie pour de bon | 2 | 159 |
| [`forge/cartes/forgeDerniersV.js`](#jsforgecartesforgederniersvjs) | La mise, la propriété, et les textes qui changent | 7 | 195 |
| [`forge/cartes/forgeDerniersW.js`](#jsforgecartesforgedernierswjs) | Les martyrs, le masque, le retard et l'ordre | 5 | 197 |
| [`forge/regles/forgeSousPartie.js`](#jsforgereglesforgesouspartiejs) | Une partie dans la partie | 3 | 58 |
| [`bots/iaValeur.js`](#jsbotsiavaleurjs) | Ce que vaut une carte, un permanent, un adversaire | 8 | 85 |
| [`bots/iaChoix.js`](#jsbotsiachoixjs) | Les choix du joueur automatique hors de la priorité | 7 | 132 |
| [`bots/iaPriorite.js`](#jsbotsiaprioritejs) | Ce que le joueur automatique fait de sa priorité | 12 | 230 |
| [`bots/iaCubelet.js`](#jsbotsiacubeletjs) | Quelle carte poser en terrain, au cubelet | 1 | 23 |
| [`bots/iaActiveurs.js`](#jsbotsiaactiveursjs) | L'IA et les capacités que tout joueur peut activer | 0 | 12 |
| [`bots/iaCombat.js`](#jsbotsiacombatjs) | Attaquer et bloquer, pour le joueur automatique | 6 | 95 |
| [`bots/iaEvaluation.js`](#jsbotsiaevaluationjs) | Ce que vaut une position | 6 | 92 |
| [`bots/iaCombatCalcul.js`](#jsbotsiacombatcalculjs) | Le combat calculé | 10 | 208 |
| [`bots/iaMulligan.js`](#jsbotsiamulliganjs) | Garder sa main, ou non, par tirages | 5 | 97 |
| [`bots/iaAgent.js`](#jsbotsiaagentjs) | Un joueur automatique | 2 | 51 |
| [`bots/iaRecherche.js`](#jsbotsiarecherchejs) | Essayer ses coups avant de les jouer | 4 | 95 |
| [`interface/symboles.js`](#jsinterfacesymbolesjs) | Les symboles de mana | 7 | 72 |
| [`oracle/champsJeu.js`](#jsoraclechampsjeujs) | Ce que le moteur de jeu demande à une carte | 7 | 91 |
| [`cartes/scryfallApplique.js`](#jscartesscryfallappliquejs) | Verser une réponse de Scryfall dans une carte | 2 | 150 |
| [`cartes/scryfall.js`](#jscartesscryfalljs) | La file d'attente vers Scryfall | 7 | 183 |
| [`suggestions/recherches.js`](#jssuggestionsrecherchesjs) | Les recherches nommées chez Scryfall | 10 | 210 |
| [`decks/decksStockage.js`](#jsdecksdecksstockagejs) | Les dossiers de deck, rangés et relus | 4 | 128 |
| [`socle/stockage.js`](#jssoclestockagejs) | La sauvegarde locale | 9 | 326 |
| [`fenetres/fenSauvegarde.js`](#jsfenetresfensauvegardejs) | Les sections « Sauvegarde » et « Catalogue » des paramètres | 6 | 200 |
| [`socle/idb.js`](#jssocleidbjs) | Le magasin IndexedDB | 6 | 76 |
| [`cloud/nuagePaquet.js`](#jscloudnuagepaquetjs) | Ce qui voyage d'un appareil à l'autre | 7 | 127 |
| [`cloud/nuageFusion.js`](#jscloudnuagefusionjs) | Fusionner deux appareils sans rien perdre | 12 | 256 |
| [`cloud/nuageDropbox.js`](#jscloudnuagedropboxjs) | L'adaptateur Dropbox | 18 | 262 |
| [`cloud/nuage.js`](#jscloudnuagejs) | La synchronisation : sa configuration, et son calendrier | 11 | 245 |
| [`cloud/nuageDiagnostic.js`](#jscloudnuagediagnosticjs) | Éprouver la connexion, étape par étape | 3 | 93 |
| [`cloud/nuageVersions.js`](#jscloudnuageversionsjs) | Revenir à une version d'hier | 6 | 181 |
| [`suggestions/edhrec.js`](#jssuggestionsedhrecjs) | Les statistiques d'EDHREC pour un commandant | 6 | 242 |
| [`suggestions/edhrecForme.js`](#jssuggestionsedhrecformejs) | Deviner la forme des pages de thèmes d'EDHREC | 7 | 142 |
| [`suggestions/edhrecThemes.js`](#jssuggestionsedhrecthemesjs) | L'index des thèmes EDHREC | 10 | 181 |
| [`cartes/sets.js`](#jscartessetsjs) | Les sets publiés par Scryfall | 8 | 156 |
| [`cartes/gameChangers.js`](#jscartesgamechangersjs) | La liste des « Game Changers » | 4 | 77 |
| [`cartes/archive.js`](#jscartesarchivejs) | Lire l'archive Scryfall | 11 | 228 |
| [`cartes/catalogue.js`](#jscartescataloguejs) | Tenir le catalogue à jour | 10 | 230 |
| [`suggestions/candidats.js`](#jssuggestionscandidatsjs) | Des enregistrements de l'archive aux cartes candidates | 14 | 252 |
| [`decks/inconnues.js`](#jsdecksinconnuesjs) | Les cartes importées sans fiche, complétées par l'archive | 3 | 77 |
| [`graphe/graphe.js`](#jsgraphegraphejs) | Visualisation circulaire interactive des capacités | 4 | 168 |
| [`collection/stats.js`](#jscollectionstatsjs) | Statistiques, répartitions & courbes de mana | 5 | 113 |
| [`suggestions/notation.js`](#jssuggestionsnotationjs) | La note d'une carte candidate | 5 | 239 |
| [`suggestions/vivier.js`](#jssuggestionsvivierjs) | Le vivier des candidates, et son empreinte | 9 | 207 |
| [`suggestions/sugOrdre.js`](#jssuggestionssugordrejs) | L'ordre gelé des propositions | 6 | 80 |
| [`suggestions/sugAttente.js`](#jssuggestionssugattentejs) | Un ajout au deck ne renote pas sans qu'on le demande | 6 | 74 |
| [`suggestions/sugCommandants.js`](#jssuggestionssugcommandantsjs) | Les commandants du deck, en tête de l'onglet EDHREC | 4 | 138 |
| [`suggestions/sugListes.js`](#jssuggestionssuglistesjs) | Le fond commun des trois listes de propositions | 11 | 141 |
| [`suggestions/sugGraphe.js`](#jssuggestionssuggraphejs) | La section du graphe : ce qui se branche sur les nœuds | 1 | 40 |
| [`suggestions/sugEdhrec.js`](#jssuggestionssugedhrecjs) | La section EDHREC : ce que les decks recensés recommandent | 1 | 52 |
| [`suggestions/sugCatalogue.js`](#jssuggestionssugcataloguejs) | La section du catalogue : tout le classement | 1 | 33 |
| [`suggestions/suggestions.js`](#jssuggestionssuggestionsjs) | Les trois sections des propositions | 13 | 245 |
| [`decks/decksIllustration.js`](#jsdecksdecksillustrationjs) | L'illustration d'un deck | 6 | 72 |
| [`decks/decksResume.js`](#jsdecksdecksresumejs) | Ce qu'une vignette de deck montre par-dessus son image | 4 | 65 |
| [`decks/decksSection.js`](#jsdecksdeckssectionjs) | Les sections « Mes decks » et « Decks externes » | 5 | 156 |
| [`decks/decksTrouves.js`](#jsdecksdeckstrouvesjs) | Un deck trouvé ailleurs : le montrer, le lire, l'ajouter | 17 | 177 |
| [`decks/precons.js`](#jsdeckspreconsjs) | Le sous-onglet « Préconstruits » | 11 | 125 |
| [`decks/topCedh.js`](#jsdeckstopcedhjs) | Le sous-onglet « EDHREC » de l'espace Decks | 5 | 93 |
| [`collection/wishlistSection.js`](#jscollectionwishlistsectionjs) | La section « Liste d'achats » | 5 | 119 |
| [`collection/acquisitionSection.js`](#jscollectionacquisitionsectionjs) | La section « Acquisition en cours » | 2 | 48 |
| [`collection/collection.js`](#jscollectioncollectionjs) | La section Collection | 12 | 193 |
| [`fenetres/fenImport.js`](#jsfenetresfenimportjs) | Importer une liste de cartes | 4 | 234 |
| [`fenetres/fenAjout.js`](#jsfenetresfenajoutjs) | Ajouter une carte à la main | 5 | 126 |
| [`suggestions/rechercheSection.js`](#jssuggestionsrecherchesectionjs) | Le champ de recherche d'une section | 11 | 176 |
| [`socle/annexes.js`](#jssocleannexesjs) | La réserve et l'étude | 11 | 124 |
| [`decks/deck.js`](#jsdecksdeckjs) | Ce qu'il y a dans le deck, et les gestes qui l'y mettent | 9 | 121 |
| [`decks/legaliteFormat.js`](#jsdeckslegaliteformatjs) | Ce que le format reproche au deck | 8 | 81 |
| [`decks/legalite.js`](#jsdeckslegalitejs) | Ce que le format exige, et l'équilibre des rôles | 13 | 158 |
| [`decks/deckSection.js`](#jsdecksdecksectionjs) | La section Deck | 6 | 223 |
| [`analyse/anaTirages.js`](#jsanalyseanatiragesjs) | Ce que le hasard réserve au deck : mains, pioches, mana | 16 | 244 |
| [`analyse/anaCombos.js`](#jsanalyseanacombosjs) | Les combos infinis à deux cartes les plus connus | 1 | 92 |
| [`analyse/anaPalier.js`](#jsanalyseanapalierjs) | Le palier du Commander qu'un deck peut revendiquer | 7 | 129 |
| [`analyse/anaFamilles.js`](#jsanalyseanafamillesjs) | Ce que le deck fait : familles, mots-clés, interaction, terrains | 7 | 130 |
| [`analyse/anaSynergie.js`](#jsanalyseanasynergiejs) | À quel point les cartes du deck se parlent | 5 | 111 |
| [`analyse/anaGraphiques.js`](#jsanalyseanagraphiquesjs) | Les pièces dont l'onglet Analyse est fait | 9 | 99 |
| [`analyse/anaVueDeck.js`](#jsanalyseanavuedeckjs) | La synthèse, la courbe et les types, le prix | 3 | 106 |
| [`analyse/anaVuePalier.js`](#jsanalyseanavuepalierjs) | Le bloc du palier : l'échelle, les critères, les combos | 4 | 64 |
| [`analyse/anaVueMana.js`](#jsanalyseanavuemanajs) | Couleurs, mains de départ, mise en place | 5 | 139 |
| [`analyse/anaVueFamilles.js`](#jsanalyseanavuefamillesjs) | Les blocs des familles de capacités et des rôles | 4 | 59 |
| [`analyse/anaVueSynergie.js`](#jsanalyseanavuesynergiejs) | Le bloc de la synergie | 3 | 63 |
| [`analyse/anaMain.js`](#jsanalyseanamainjs) | La main d'essai | 5 | 59 |
| [`analyse/anaSection.js`](#jsanalyseanasectionjs) | L'onglet Analyse | 6 | 101 |
| [`collection/statsProfil.js`](#jscollectionstatsprofiljs) | Le profil de la collection | 7 | 97 |
| [`collection/statsThemes.js`](#jscollectionstatsthemesjs) | Charger un lot de thèmes EDHREC, pour les statistiques | 2 | 65 |
| [`collection/statsSection.js`](#jscollectionstatssectionjs) | La page « Statistiques » de la collection | 9 | 126 |
| [`collection/genVivier.js`](#jscollectiongenvivierjs) | Le vivier du générateur de deck | 8 | 102 |
| [`collection/genTerrains.js`](#jscollectiongenterrainsjs) | Le générateur de deck : les terrains | 3 | 75 |
| [`collection/genDeck.js`](#jscollectiongendeckjs) | Le générateur de deck : les cartes à jouer | 6 | 123 |
| [`decks/deckInconnues.js`](#jsdecksdeckinconnuesjs) | Les cartes du deck que l'atelier ne connaît que de nom | 5 | 87 |
| [`interface/ficheVisuel.js`](#jsinterfacefichevisueljs) | Le visuel de la fiche, et la porte de ses éditions | 7 | 83 |
| [`fenetres/fenEditions.js`](#jsfenetresfeneditionsjs) | La fenêtre des éditions d'une carte | 11 | 159 |
| [`interface/fiche.js`](#jsinterfacefichejs) | La fiche détaillée d'une carte | 2 | 181 |
| [`interface/ficheParcours.js`](#jsinterfaceficheparcoursjs) | Ouvrir une fiche, et feuilleter la liste d'où elle vient | 4 | 117 |
| [`simulation/simCartes.js`](#jssimulationsimcartesjs) | D'un nom de carte à sa fiche de jeu | 10 | 132 |
| [`simulation/simSources.js`](#jssimulationsimsourcesjs) | Ce qui peut s'asseoir à un siège de la simulation | 9 | 50 |
| [`simulation/simPreparation.js`](#jssimulationsimpreparationjs) | D'un deck à un siège de table | 14 | 150 |
| [`simulation/simStats.js`](#jssimulationsimstatsjs) | Ce qu'on retient d'une partie, et d'un lot | 8 | 130 |
| [`simulation/simIncertitude.js`](#jssimulationsimincertitudejs) | Ce qu'un chiffre d'un lot vaut vraiment | 6 | 55 |
| [`simulation/simDetails.js`](#jssimulationsimdetailsjs) | La durée des parties, et ce qui les décide tôt | 5 | 74 |
| [`simulation/simStockage.js`](#jssimulationsimstockagejs) | Les résultats des lots, gardés et comparés | 9 | 67 |
| [`simulation/simulation.js`](#jssimulationsimulationjs) | Un lot de parties, par tranches | 11 | 156 |
| [`simulation/simSection.js`](#jssimulationsimsectionjs) | La section « Simulation », sous « Construire » | 9 | 146 |
| [`simulation/simCollection.js`](#jssimulationsimcollectionjs) | Ce que le moteur comprend de la collection | 9 | 146 |
| [`forge/forgeDepot.js`](#jsforgeforgedepotjs) | Les scripts de cartes de Forge, téléchargés et gardés | 15 | 215 |
| [`forge/forgeVue.js`](#jsforgeforgevuejs) | Les cartes Forge sous les yeux | 11 | 171 |
| [`graphe/lectureGraphe.js`](#jsgraphelecturegraphejs) | Quelle lecture pour le graphe : le script ou le texte | 8 | 115 |
| [`simulation/simResultats.js`](#jssimulationsimresultatsjs) | Les résultats d'un lot, l'historique, le classement | 8 | 115 |
| [`simulation/simSeries.js`](#jssimulationsimseriesjs) | Les courbes d'un lot : chaque mesure, tour après tour | 5 | 112 |
| [`socle/outils.js`](#jssocleoutilsjs) | Menue monnaie de l'atelier | 4 | 38 |
| [`socle/theme.js`](#jssoclethemejs) | Le thème clair et le thème sombre | 4 | 59 |
| [`fenetres/dialogue.js`](#jsfenetresdialoguejs) | La fenêtre modale, une à la fois | 2 | 42 |
| [`fenetres/brouillon.js`](#jsfenetresbrouillonjs) | Le brouillon des fenêtres à « Appliquer » | 13 | 153 |
| [`cartes/couleurs.js`](#jscartescouleursjs) | Le vocabulaire des couleurs | 1 | 65 |
| [`interface/apercu.js`](#jsinterfaceapercujs) | L'aperçu volant sous le curseur | 7 | 101 |
| [`cloud/versions.js`](#jscloudversionsjs) | Les éditions d'une même carte | 5 | 79 |
| [`interface/tuiles.js`](#jsinterfacetuilesjs) | Les rendus d'une carte dans une liste | 13 | 260 |
| [`interface/ancre.js`](#jsinterfaceancrejs) | L'ancre de défilement | 3 | 57 |
| [`socle/differe.js`](#jssocledifferejs) | Les propositions ne se notent que sous les yeux | 4 | 76 |
| [`socle/recalcul.js`](#jssoclerecalculjs) | Les recalculs annoncés | 8 | 200 |
| [`interface/icones.js`](#jsinterfaceiconesjs) | Les icônes de l'atelier, dessinées sur place | 2 | 89 |
| [`interface/entete.js`](#jsinterfaceentetejs) | L'en-tête et les onglets | 7 | 267 |
| [`socle/espaces.js`](#jssocleespacesjs) | Les cinq espaces de l'atelier | 5 | 108 |
| [`socle/rendu.js`](#jssoclerendujs) | Le rendu d'ensemble | 2 | 46 |
| [`fenetres/fenFormat.js`](#jsfenetresfenformatjs) | Fenêtre « Format » | 5 | 69 |
| [`fenetres/fenNuage.js`](#jsfenetresfennuagejs) | La section « Synchronisation » de la fenêtre des paramètres | 9 | 143 |
| [`fenetres/fenVersions.js`](#jsfenetresfenversionsjs) | La fenêtre des versions synchronisées | 10 | 122 |
| [`fenetres/fenParametres.js`](#jsfenetresfenparametresjs) | Fenêtre « Paramètres » | 10 | 139 |
| [`fenetres/fenBudget.js`](#jsfenetresfenbudgetjs) | Fenêtre « Budget » | 6 | 105 |
| [`fenetres/fenDeck.js`](#jsfenetresfendeckjs) | Fenêtre « Configuration du deck » | 10 | 238 |
| [`cube/cubePlan.js`](#jscubecubeplanjs) | Ce qu'un cube doit contenir | 6 | 92 |
| [`cube/cubeCouleurs.js`](#jscubecubecouleursjs) | Les couleurs qu'un cube emploie | 8 | 61 |
| [`cube/cubeVivier.js`](#jscubecubevivierjs) | Les cartes où un cube puise, et ce qu'elles valent | 8 | 128 |
| [`cube/cubelet.js`](#jscubecubeletjs) | Le cubelet : un cube qui se joue sans draft | 15 | 94 |
| [`cube/cubeSynergie.js`](#jscubecubesynergiejs) | Les liens entre les cartes d'un cube | 11 | 132 |
| [`cube/cubeGenere.js`](#jscubecubegenerejs) | Composer un cube | 11 | 169 |
| [`cube/cubes.js`](#jscubecubesjs) | Les cubes de l'atelier | 16 | 167 |
| [`cube/draft.js`](#jscubedraftjs) | Le draft : les boosters, et leur passage de main en main | 8 | 79 |
| [`cube/draftBots.js`](#jscubedraftbotsjs) | Ce qu'un bot prend dans un booster | 4 | 50 |
| [`cube/draftDeck.js`](#jscubedraftdeckjs) | Des cartes draftées à un deck de quarante | 8 | 96 |
| [`cube/cubeCartes.js`](#jscubecubecartesjs) | Les cartes d'un cube, en lignes ou en vignettes | 8 | 85 |
| [`cube/cubeStats.js`](#jscubecubestatsjs) | Les statistiques d'un cube, sur sa page | 7 | 108 |
| [`cube/cubeSection.js`](#jscubecubesectionjs) | La page « Cubes » : la liste, puis un cube ouvert | 12 | 132 |
| [`cube/draftSection.js`](#jscubedraftsectionjs) | Le draft à l'écran | 9 | 100 |
| [`cube/epreuve.js`](#jscubeepreuvejs) | Mettre un cube à l'épreuve : des drafts de bots, puis des duels | 10 | 122 |
| [`cube/epreuveBilan.js`](#jscubeepreuvebilanjs) | Ce qu'une épreuve retient, et ce qu'on en déduit | 14 | 133 |
| [`cube/epreuveStockage.js`](#jscubeepreuvestockagejs) | Les épreuves gardées, une par cube | 7 | 45 |
| [`cube/epreuveSection.js`](#jscubeepreuvesectionjs) | L'épreuve d'un cube à l'écran | 16 | 111 |
| [`fenetres/fenGenere.js`](#jsfenetresfengenerejs) | Fenêtre « Générer un deck » | 6 | 109 |
| [`fenetres/fenCube.js`](#jsfenetresfencubejs) | Les fenêtres du cube | 13 | 176 |
| [`fenetres/fenEpreuve.js`](#jsfenetresfenepreuvejs) | Préparer l'épreuve d'un cube | 3 | 40 |
| [`fenetres/fenFiltres.js`](#jsfenetresfenfiltresjs) | Fenêtre « Filtres » | 10 | 215 |
| [`fenetres/fenAffichage.js`](#jsfenetresfenaffichagejs) | Fenêtre « Affichage » d'une liste de cartes | 9 | 187 |
| [`fenetres/fenCibles.js`](#jsfenetresfenciblesjs) | Fenêtre « Objectifs par rôle » | 5 | 78 |
| [`fenetres/fenListes.js`](#jsfenetresfenlistesjs) | Les deux listes déroulantes des filtres | 6 | 121 |
| [`cartes/boiteCatalogue.js`](#jscartesboitecataloguejs) | Boîte de chargement de l'archive Scryfall | 6 | 72 |
| [`fenetres/fenExport.js`](#jsfenetresfenexportjs) | Fenêtres d'export et d'effacement | 3 | 174 |
| [`fenetres/fenComportement.js`](#jsfenetresfencomportementjs) | Décrire à la main ce que fait une carte | 6 | 84 |
| [`fenetres/fenJournal.js`](#jsfenetresfenjournaljs) | Revoir une partie d'un lot | 2 | 41 |
| [`decks/gestesDecks.js`](#jsdecksgestesdecksjs) | Les gestes des decks | 3 | 188 |
| [`decks/gestesTrouves.js`](#jsdecksgestestrouvesjs) | Les gestes des préconstruits et du top cEDH | 2 | 48 |
| [`cube/gestesCube.js`](#jscubegestescubejs) | Les gestes du cube et du draft | 4 | 99 |
| [`collection/gestesStats.js`](#jscollectiongestesstatsjs) | Les gestes de la page Statistiques et du générateur | 2 | 29 |
| [`collection/gestesAcquisition.js`](#jscollectiongestesacquisitionjs) | Les gestes de l'acquisition en cours | 2 | 59 |
| [`decks/gestesVue.js`](#jsdecksgestesvuejs) | Les gestes qui règlent la vue | 1 | 118 |
| [`cloud/gestesReglages.js`](#jscloudgestesreglagesjs) | Les fenêtres de réglage et leurs boutons | 1 | 140 |
| [`decks/gestesDeck.js`](#jsdecksgestesdeckjs) | Les gestes du deck, de ses annexes et de la fiche | 1 | 213 |
| [`cloud/gestesDonnees.js`](#jscloudgestesdonneesjs) | Les gestes qui touchent aux données | 1 | 149 |
| [`cloud/gestesNuage.js`](#jscloudgestesnuagejs) | Les gestes de la synchronisation | 2 | 97 |
| [`suggestions/gestesGraphe.js`](#jssuggestionsgestesgraphejs) | Les gestes du graphe et des listes | 1 | 108 |
| [`simulation/gestesSimulation.js`](#jssimulationgestessimulationjs) | Les gestes de la section « Simulation » | 3 | 60 |
| [`analyse/gestesAnalyse.js`](#jsanalysegestesanalysejs) | Les gestes de l'onglet Analyse | 1 | 26 |
| [`table/qrCorps.js`](#jstableqrcorpsjs) | Le corps fini du QR code, et Reed–Solomon | 8 | 118 |
| [`table/qrMatrice.js`](#jstableqrmatricejs) | La grille d'un QR code | 8 | 111 |
| [`table/qrEcrit.js`](#jstableqrecritjs) | Écrire un QR code | 6 | 110 |
| [`table/qrBinarise.js`](#jstableqrbinarisejs) | D'une image de caméra à du noir et du blanc | 3 | 57 |
| [`table/qrReperes.js`](#jstableqrreperesjs) | Trouver un QR code dans une image | 7 | 119 |
| [`table/qrLit.js`](#jstableqrlitjs) | Lire un QR code repéré | 10 | 168 |
| [`table/camera.js`](#jstablecamerajs) | Lire un QR code avec la caméra | 5 | 82 |
| [`table/liaisonCode.js`](#jstableliaisoncodejs) | Ce que les deux QR codes transportent, au plus court | 10 | 127 |
| [`table/liaisonSdp.js`](#jstableliaisonsdpjs) | Lire une description WebRTC, en rebâtir une | 5 | 75 |
| [`table/liaison.js`](#jstableliaisonjs) | Deux navigateurs reliés sans serveur | 7 | 114 |
| [`table/tableHote.js`](#jstabletablehotejs) | La partie que ce navigateur héberge | 20 | 270 |
| [`interface/visuels.js`](#jsinterfacevisuelsjs) | Le visuel de chaque face, par son nom | 12 | 143 |
| [`interface/visuelsLocaux.js`](#jsinterfacevisuelslocauxjs) | Les visuels gardés sur l'appareil, et chargés d'avance | 12 | 167 |
| [`cartes/cartesFr.js`](#jscartescartesfrjs) | Les cartes en français : nom, type et texte imprimés | 15 | 193 |
| [`table/tableImages.js`](#jstabletableimagesjs) | Le visuel d'une carte, à la table | 3 | 51 |
| [`table/tableMotsCles.js`](#jstabletablemotsclesjs) | Les mots-clés d'un permanent, d'un coup d'œil | 7 | 81 |
| [`table/tableCartes.js`](#jstabletablecartesjs) | Une carte posée sur la table | 12 | 135 |
| [`table/tableJoueurs.js`](#jstabletablejoueursjs) | Ce qu'on sait d'un joueur, d'un coup d'œil | 6 | 78 |
| [`table/tableDispositions.js`](#jstabletabledispositionsjs) | Trois façons de disposer la table | 14 | 142 |
| [`table/tableLoupe.js`](#jstabletableloupejs) | Voir une carte en grand | 14 | 173 |
| [`table/tablePhases.js`](#jstabletablephasesjs) | Où en est le tour, et qui a la main | 2 | 46 |
| [`table/tablePanneau.js`](#jstabletablepanneaujs) | Ce que disent les petits nombres, en mots | 7 | 70 |
| [`table/tableLiens.js`](#jstabletableliensjs) | Qui vise qui, qui attaque qui, qui bloque qui | 11 | 129 |
| [`table/tableFleches.js`](#jstabletableflechesjs) | Ce qui vise quoi : les liens d'or, et les traits gardés | 11 | 170 |
| [`table/tableFaisceaux.js`](#jstabletablefaisceauxjs) | Les flèches du combat, réunies | 7 | 116 |
| [`table/tableAttaque.js`](#jstabletableattaquejs) | Attaquer en tirant une créature vers sa cible | 6 | 93 |
| [`table/tableEclairs.js`](#jstabletableeclairsjs) | Les liens d'or, en arcs électriques | 8 | 136 |
| [`table/tableBilanCourbe.js`](#jstabletablebilancourbejs) | La courbe de vie du bilan | 7 | 97 |
| [`table/tableBilan.js`](#jstabletablebilanjs) | Le bilan d'une partie finie | 8 | 95 |
| [`table/tableRendu.js`](#jstabletablerendujs) | La table, peinte depuis une vue | 11 | 181 |
| [`table/tableQuestions.js`](#jstabletablequestionsjs) | Répondre à une question du moteur, à la main | 14 | 170 |
| [`table/tableCombat.js`](#jstabletablecombatjs) | Attaquer et bloquer, au doigt | 4 | 49 |
| [`table/tableBloque.js`](#jstabletablebloquejs) | Bloquer en glissant une créature sur son attaquant | 9 | 129 |
| [`table/tableFront.js`](#jstabletablefrontjs) | La ligne de front et le bouton de tour | 8 | 135 |
| [`table/tablePile.js`](#jstabletablepilejs) | La pile en profondeur | 15 | 219 |
| [`table/tableDecale.js`](#jstabletabledecalejs) | Descendre la ligne de front sur son propre champ | 6 | 75 |
| [`table/tableEclats.js`](#jstabletableeclatsjs) | Ce que l'œil voit d'un coup | 15 | 224 |
| [`table/tableCoups.js`](#jstabletablecoupsjs) | Les coups qui portent | 18 | 256 |
| [`table/tableLever.js`](#jstabletableleverjs) | Lever une carte, puis la jouer | 7 | 113 |
| [`table/tableSons.js`](#jstabletablesonsjs) | Les sons et les vibrations de la table | 7 | 128 |
| [`table/tableRessenti.js`](#jstabletableressentijs) | Ce qu'on entend et ce qu'on sent, d'une vue à la | 3 | 66 |
| [`table/tableMouvements.js`](#jstabletablemouvementsjs) | Les cartes voyagent | 11 | 138 |
| [`table/tableSalon.js`](#jstabletablesalonjs) | Le salon : qui s'assoit à la table, avec quel deck | 16 | 167 |
| [`table/jouerSection.js`](#jstablejouersectionjs) | La page « Jouer » : une nouvelle partie | 4 | 82 |
| [`table/tableLiaison.js`](#jstabletableliaisonjs) | Les invités de l'hôte | 23 | 188 |
| [`table/tableInvite.js`](#jstabletableinvitejs) | Rejoindre la table d'un autre | 14 | 139 |
| [`table/tableReprise.js`](#jstabletablereprisejs) | Reprendre une partie après un rechargement | 5 | 76 |
| [`table/tableAnnuler.js`](#jstabletableannulerjs) | Revenir en arrière d'une réponse | 3 | 47 |
| [`fenetres/fenArrets.js`](#jsfenetresfenarretsjs) | Les arrêts de la table | 5 | 55 |
| [`table/gestesTable.js`](#jstablegestestablejs) | Les gestes de la table interactive | 6 | 118 |
| [`socle/app.js`](#jssocleappjs) | L'aiguillage et le démarrage | 1 | 368 |

## js/socle/langue.js

L'atelier en français ou en anglais. *16 fonctions, 146 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `langue()` | La langue de l'affichage : le choix, sinon celle du navigateur. |
| `pluriel(l, n)` | Le pluriel d'une langue : en français, zéro et un sont au singulier. |
| `t(cle, p)` | Le texte d'une clé, ou d'un message codé `{cle, p}`. |
| `remplit(s, p)` | Les paramètres d'une phrase : un message codé s'y traduit à son tour. |
| `pairesTraduites(cles, prefixe)` | Des paires [clé, libellé] — les listes des sélecteurs — dont le libellé se lit dans la langue de l'affichage à chaque lecture. |
| `tableTraduite(cles, prefixe)` | Une table dont chaque clé se lit dans la langue de l'affichage. |
| `msg(cle, p)` | Un message codé, pour le moteur : traduit plus tard, chez chacun. |
| `cleDe(x)` | La clé d'un message codé, ou le texte tel quel : ce que le moteur compare pour savoir de quoi il s'agit, sans dépendre de la langue. |
| `estMessage(x)` | — |
| `lisMessages(x)` | Une vue ou une question venue du moteur porte des messages codés : chacun devient un champ qui se lit dans la langue de l'affichage, à chaque lecture — changer de langue retraduit la… |
| `localeAffichage()` | Les nombres, les dates et l'ordre alphabétique suivent la langue. |
| `formatNombre(n, o)` | — |
| `formatDate(d, o)` | — |
| `formatHeure(d, o)` | — |
| `appliqueLangueStatique()` | Le texte fixe de la page : `data-t` pour le contenu, `data-t-title`, `data-t-aria` et `data-t-placeholder` pour les attributs. |
| `changeLangue(l)` | Changer de langue : la page fixe, l'atelier, la fenêtre ouverte et la table se repeignent dans la nouvelle. |

| Donnée | Rôle |
|---|---|
| `VERSION_FR` | — |
| `VERSIONS` | — |
| `LANGUES` | — |

## js/versions/fr/analyses.js

Le dictionnaire français : le graphe, l'analyse du deck, les simulations. *0 fonctions, 268 lignes, 15 Ko.*

## js/versions/fr/analyses2.js

Le dictionnaire français : le graphe, l'analyse du deck, les simulations. *0 fonctions, 268 lignes, 16 Ko.*

## js/versions/fr/analyses3.js

Le dictionnaire français : le graphe, l'analyse du deck, les simulations. *0 fonctions, 120 lignes, 6.7 Ko.*

## js/versions/fr/simSeries.js

Le dictionnaire français : les courbes d'un lot, tour après tour. *0 fonctions, 42 lignes, 2.6 Ko.*

## js/versions/fr/simDetails.js

Le dictionnaire français : la marge d'un gain, la durée d'un lot, les victoires selon le départ. *0 fonctions, 28 lignes, 1.7 Ko.*

## js/versions/fr/atelier.js

Le dictionnaire français : l'atelier : decks, deck, listes, suggestions, collection, achats. *0 fonctions, 297 lignes, 20 Ko.*

## js/versions/fr/atelier2.js

Le dictionnaire français : l'atelier : decks, deck, listes, suggestions, collection, achats. *0 fonctions, 277 lignes, 19 Ko.*

## js/versions/fr/atelier3.js

Le dictionnaire français : l'atelier : decks, deck, listes, suggestions, collection, achats. *0 fonctions, 174 lignes, 15 Ko.*

## js/versions/fr/commun.js

Le dictionnaire français : la page fixe, les onglets, les Paramètres. *0 fonctions, 67 lignes, 4.2 Ko.*

## js/versions/fr/fenetres.js

Le dictionnaire français : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation. *0 fonctions, 280 lignes, 19 Ko.*

## js/versions/fr/fenetres2.js

Le dictionnaire français : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation. *0 fonctions, 268 lignes, 19 Ko.*

## js/versions/fr/fenetres3.js

Le dictionnaire français : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation. *0 fonctions, 176 lignes, 11 Ko.*

## js/versions/fr/magic.js

Le dictionnaire français : le vocabulaire de Magic : mots-clés, types, étapes, zones. *0 fonctions, 149 lignes, 5.7 Ko.*

## js/versions/fr/moteur.js

Le dictionnaire français : les messages du moteur : journal, libellés, questions. *0 fonctions, 338 lignes, 16 Ko.*

## js/versions/fr/moteur2.js

Le dictionnaire français : les messages du moteur : journal, libellés, questions. *0 fonctions, 172 lignes, 7.9 Ko.*

## js/versions/fr/table.js

Le dictionnaire français : la table de jeu : salon, ligne de front, questions, menu. *0 fonctions, 242 lignes, 11 Ko.*

## js/versions/fr/tableLecture.js

Le dictionnaire français : lire la table — mots-clés, panneau d'un joueur, bilan. *0 fonctions, 73 lignes, 3.1 Ko.*

## js/versions/fr/statsProfil.js

Le dictionnaire français : le profil de la collection et le générateur de deck. *0 fonctions, 68 lignes, 4.1 Ko.*

## js/versions/fr/decksTrouves.js

Le dictionnaire français : les préconstruits et le top cEDH. *0 fonctions, 46 lignes, 2.5 Ko.*

## js/versions/fr/cube.js

Le dictionnaire français : les cubes et le draft. *0 fonctions, 202 lignes, 13 Ko.*

## js/versions/fr/epreuve.js

Le dictionnaire français : le test d'un cube par des bots. *0 fonctions, 83 lignes, 5.1 Ko.*

## js/versions/en/analyses.js

Le dictionnaire anglais : le graphe, l'analyse du deck, les simulations. *0 fonctions, 268 lignes, 14 Ko.*

## js/versions/en/analyses2.js

Le dictionnaire anglais : le graphe, l'analyse du deck, les simulations. *0 fonctions, 268 lignes, 15 Ko.*

## js/versions/en/analyses3.js

Le dictionnaire anglais : le graphe, l'analyse du deck, les simulations. *0 fonctions, 120 lignes, 6.2 Ko.*

## js/versions/en/simSeries.js

Le dictionnaire anglais : les courbes d'un lot, tour après tour. *0 fonctions, 42 lignes, 2.4 Ko.*

## js/versions/en/simDetails.js

Le dictionnaire anglais : la marge d'un gain, la durée d'un lot, les victoires selon le départ. *0 fonctions, 28 lignes, 1.6 Ko.*

## js/versions/en/atelier.js

Le dictionnaire anglais : l'atelier : decks, deck, listes, suggestions, collection, achats. *0 fonctions, 297 lignes, 19 Ko.*

## js/versions/en/atelier2.js

Le dictionnaire anglais : l'atelier : decks, deck, listes, suggestions, collection, achats. *0 fonctions, 277 lignes, 18 Ko.*

## js/versions/en/atelier3.js

Le dictionnaire anglais : l'atelier : decks, deck, listes, suggestions, collection, achats. *0 fonctions, 174 lignes, 14 Ko.*

## js/versions/en/commun.js

Le dictionnaire anglais : la page fixe, les onglets, les Paramètres. *0 fonctions, 67 lignes, 4 Ko.*

## js/versions/en/fenetres.js

Le dictionnaire anglais : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation. *0 fonctions, 280 lignes, 18 Ko.*

## js/versions/en/fenetres2.js

Le dictionnaire anglais : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation. *0 fonctions, 268 lignes, 18 Ko.*

## js/versions/en/fenetres3.js

Le dictionnaire anglais : les fenêtres : affichage, filtres, fiche, import, export, sauvegarde, synchronisation. *0 fonctions, 176 lignes, 10 Ko.*

## js/versions/en/magic.js

Le dictionnaire anglais : le vocabulaire de Magic : mots-clés, types, étapes, zones. *0 fonctions, 149 lignes, 5.4 Ko.*

## js/versions/en/moteur.js

Le dictionnaire anglais : les messages du moteur : journal, libellés, questions. *0 fonctions, 338 lignes, 15 Ko.*

## js/versions/en/moteur2.js

Le dictionnaire anglais : les messages du moteur : journal, libellés, questions. *0 fonctions, 172 lignes, 7.4 Ko.*

## js/versions/en/table.js

Le dictionnaire anglais : la table de jeu : salon, ligne de front, questions, menu. *0 fonctions, 242 lignes, 10 Ko.*

## js/versions/en/tableLecture.js

Le dictionnaire anglais : lire la table — mots-clés, panneau d'un joueur, bilan. *0 fonctions, 73 lignes, 2.9 Ko.*

## js/versions/en/statsProfil.js

The English dictionary: the collection profile and the deck generator. *0 fonctions, 68 lignes, 3.7 Ko.*

## js/versions/en/decksTrouves.js

Le dictionnaire anglais : les préconstruits et le top cEDH. *0 fonctions, 46 lignes, 2.3 Ko.*

## js/versions/en/cube.js

Le dictionnaire anglais : les cubes et le draft. *0 fonctions, 202 lignes, 12 Ko.*

## js/versions/en/epreuve.js

Le dictionnaire anglais : le test d'un cube par des bots. *0 fonctions, 83 lignes, 4.9 Ko.*

## js/graphe/reglesEffets.js

Le vocabulaire du graphe : nœuds, effets, déclencheurs. *0 fonctions, 276 lignes, 13 Ko.*

| Donnée | Rôle |
|---|---|
| `GROUPS` | 1. Nœuds et groupes du graphe |
| `NODES` | — |
| `NODE` | — |
| `IMPLICIT` | Arcs "règles du jeu" : ce qu'un effet permet mécaniquement d'enchaîner |
| `EFFECT_RULES` | Règles d'extraction : effets produits |
| `TRIGGER_RULES` | Règles d'extraction : déclencheurs |

## js/graphe/effets.js

Qualifier un déclencheur, un effet, et les accorder. *11 fonctions, 264 lignes, 16 Ko.*

| Fonction | Rôle |
|---|---|
| `sousTypesDeSort(clause)` | Les sous-types d'un sort lancé, lus entre « cast » et « spell ». |
| `memeSousType(a, b)` | Deux sous-types se comparent au singulier : la phrase dit « turtle spells » là où la ligne de type dit « Turtle ». |
| `qualifieDeclencheur(clause, selfNames)` | — |
| `qualifieProduction(clause, card)` | — |
| `libelleQual(q)` | — |
| `compat(prod, trig)` | — |
| `coupeDeclencheur(body)` | — |
| `coutsDe(cost, selfNames)` | — |
| `refineTriggers(list, clause)` | — |
| `scopeOf(s)` | — |
| `refineEffects(list, clause)` | — |

| Donnée | Rôle |
|---|---|
| `SUJETS` | 2. Qualification et analyse contextuelle |
| `MOTS_NON_SOUSTYPE` | Ce qui qualifie un sort sans être un sous-type : les types de carte, les tournures de compte, de couleur et de nombre. |
| `DEBUTS_EFFET` | — |
| `COUTS` | — |

## js/graphe/synergies.js

Ce qu'une carte apporte à une autre. *5 fonctions, 61 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `feeds(concept)` | — |
| `feedsDe(p)` | — |
| `croise(prods, trigs, dir, out)` | — |
| `synergyBetween(a, b)` | — |
| `partnersFor(card, pool)` | — |

| Donnée | Rôle |
|---|---|
| `EQUIV` | 3. Synergies & équivalences entre effets |

## js/cartes/cartesBrutes.js

La base livrée avec l'atelier. *0 fonctions, 141 lignes, 19 Ko.*

| Donnée | Rôle |
|---|---|
| `RAW` | — |

## js/graphe/analyse.js

Lire une carte : coût, capacités, déclencheurs, effets. *9 fonctions, 190 lignes, 9.6 Ko.*

| Fonction | Rôle |
|---|---|
| `parseCost(cost)` | — |
| `stripReminder(t)` | — |
| `splitAbilities(text)` | — |
| `matchAll(rules, s)` | — |
| `natureCarte(card)` | Une carte est un sort si elle est éphémère ou rituel, une permanente si elle n'est ni sort ni terrain : les deux lectures partagent ce partage-là. |
| `analyze(card)` | La lecture que le graphe retient pour une carte : celle du script de Forge quand `lectureForgeDe()` en rend une (js/graphe/lectureGraphe.js décide si les scripts sont là et si on les… |
| `analyseTexte(card)` | — |
| `capacitesTexte(card, texte)` | Les capacités qu'un texte décrit, chacune avec ce qui la déclenche (`from`), ce qu'elle produit (`to`) et leurs qualifications. |
| `assembleAnalyse(card, abilities)` | Des capacités, quelle que soit leur lecture, aux arcs du graphe, aux déclencheurs qu'une autre carte peut nourrir et aux productions qui nourrissent les autres. |

## js/graphe/grapheForgeQualif.js

Ce que disent les filtres, les coûts et les jetons de Forge. *13 fonctions, 245 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `alternativesForge(valide)` | `Creature.Other+YouCtrl,Card.Self` → [{tete, props}, …]. |
| `estSoiForge(alt)` | — |
| `qualifieAlternative(alt, sort)` | Ce qu'une alternative dit, dans la forme de `qualifieDeclencheur()` : `sort` vrai quand l'objet est un sort lancé, dont les types deviennent des filtres de sort plutôt qu'un sujet. |
| `qualifieValideForge(valide, sort)` | Les alternatives réunies. Celles qui désignent la carte elle-même ne qualifient rien (« ~ ou une autre créature meurt » porte sur les autres) ; une portée ou un sujet ne tient que s'il… |
| `porteeJoueurForge(valide)` | La portée d'un joueur désigné : `You`, `Opponent`, `Player.Opponent`… |
| `versAdversaireForge(t)` | Un effet tourné vers l'adversaire : il le vise, le désigne, ou lui donne ce qu'il crée. |
| `qDeclencheurForge(t)` | Ce qu'un déclencheur écoute, qualifié : quel objet (`ValidCard`, la source ou la cible des blessures), de qui, à quelles conditions. |
| `pqForge(u, adv)` | Ce qu'une production qualifie : pour qui, jeton ou non, de quelle force, de quel type — les jetons de Forge disent ce qu'ils sont. |
| `morceauxCoutForge(cout)` | Les morceaux d'un coût de Forge : `T`, `Sac<1/Creature.Other/another creature>`, `PayLife<2>`, `2 W`… Les chevrons peuvent porter des espaces. |
| `coutsGrapheForge(cout)` | Les entrées de `COUTS` (js/graphe/effets.js) que le coût porte : la même table que la lecture du texte, si bien qu'un exutoire consomme les mêmes choses quelle que soit la lecture. |
| `qualifCoutForge(cout)` | Ce qu'un coût consomme : la créature, l'artefact, le gobelin qu'on sacrifie ou qu'on engage. |
| `jetonForge(nom, texte)` | Ce qu'un jeton est, lu dans son script quand on l'a (`texte`), sinon dans son nom — `w_1_1_spirit_flying`, `c_a_treasure_sac` : couleur, force, endurance, puis types et mots-clés. |
| `texteGrapheForge(desc, card)` | Une description de Forge rendue comparable au texte oracle : le nom de la carte à la place de `CARDNAME`, en minuscules, le rappel retiré. |

| Donnée | Rôle |
|---|---|
| `GF_TETES` | La tête d'une alternative, quand c'est un type de carte, ou un joueur. |
| `GF_JOUEURS` | — |
| `GF_TYPES_SORT` | — |
| `GF_PAS_SOUS_TYPE` | Les mots capitalisés qui ne sont pas des sous-types : couleurs, super-types, pseudo-types. |
| `GF_MOTS_JETON` | — |

## js/graphe/grapheForgeTables.js

Le vocabulaire de Forge dans celui du graphe. *11 fonctions, 252 lignes, 16 Ko.*

| Fonction | Rôle |
|---|---|
| `zonesForge(v)` | — |
| `noeudMarqueur(type)` | — |
| `noeudsZoneDeclencheur(t)` | Un déclencheur de changement de zone : arriver, mourir, partir, aller au cimetière. |
| `noeudsDegatsDeclencheur(t)` | Des blessures : infligées à un joueur ou à une créature, en combat ou non, ou subies — quand le déclencheur ne dit que la cible. |
| `noeudsDeplacement(t)` | Un effet de changement de zone, lu d'après ses zones. |
| `estTerrainForge(type)` | — |
| `noeudsJeton(t, ctx)` | — |
| `noeudsPompe(t)` | — |
| `restreintForge(t)` | Une désignation (`Defined$`) nomme des objets précis ; un filtre ne restreint que s'il le dit sans négation (`!IsRemembered` exclut, il ne restreint pas). |
| `masseForge(api, t, r, n)` | — |
| `rolesForge(ch)` | Ce que les rôles d'une carte lisent sur une capacité de Forge. |

| Donnée | Rôle |
|---|---|
| `GF_PHASES` | — |
| `GF_MARQUEURS` | — |
| `GF_DECLENCHEURS` | — |
| `GF_TERRAINS` | Ce qu'on va chercher est un terrain : `Land.Basic`, `Island,Swamp`, `Plains.Basic`… |
| `GF_EFFETS` | — |
| `GF_DESTRUCTIFS` | Ce qui balaie et sur qui porte ce qui détruit, lu dans la structure plutôt que dans « all », « each » ou « you control » : `categories()` (js/cartes/categories.js) s'y fie quand la… |
| `GF_RESTREINT` | — |

## js/graphe/grapheForgeMotsCles.js

Les mots-clés, statiques et remplacements de Forge dans le graphe. *4 fonctions, 133 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `noeudsMotsClesDonnes(liste)` | Les mots-clés donnés par un effet ou une statique : `Flying & Trample`. |
| `nomMotCleForge(k)` | — |
| `contrainteAutrui(t)` | Les statiques autres que `Continuous` (lue à part : elle donne des mots-clés, des capacités, des permissions). |
| `amplifie(noeud)` | Un remplacement : ce dont il se nourrit (`nourri`) et ce qu'il produit. |

| Donnée | Rôle |
|---|---|
| `GF_Q_SORT_NC` | Les mots-clés : un nœud qu'ils donnent (`to`), ou un déclencheur entier — ce qui le fait partir (`from`, avec sa qualification `q`), ce qu'il produit. |
| `GF_MOTS_CLES` | — |
| `GF_STATIQUES` | — |
| `GF_REMPLACEMENTS` | — |

## js/graphe/grapheForge.js

Lire le graphe d'une carte dans son script de Forge. *13 fonctions, 294 lignes, 16 Ko.*

| Fonction | Rôle |
|---|---|
| `analyseForge(card, script, opts)` | Le graphe d'une carte d'après son script (texte brut ou déjà lu). |
| `listeGraphe(v, sep)` | — |
| `uniteForge(ctx)` | Une capacité qui en accorde une qui l'accorde à son tour ne finirait pas : au-delà de six unités imbriquées, on cesse de descendre. |
| `fermeUnite(u, ctx, out, desc, capacite)` | Fermer une unité. Si un élément est inconnu, sa description est relue dans le texte et ce qu'on en avait tiré s'efface ; sinon sa capacité et celles qu'elle accorde rejoignent la carte. |
| `chaineForge(t0, face, ctx, u, racine)` | Une chaîne d'effets : la table, ses `SubAbility$`, et tout ce qu'elle ouvre — les modes d'un charme, ce qu'un effet retardé exécutera, les statiques et déclencheurs d'un `Effect` ou… |
| `affineChaineForge(to)` | Un exil suivi d'un retour en jeu est un blink, quelle que soit la distance entre les deux dans la chaîne ; un exil seul reste un exil, un retour seul — celui de l'anneau d'oubli — ne… |
| `declencheurGraphe(t, face, ctx, out, octroyee)` | Un déclencheur, ou un déclencheur accordé (`octroyee`) par une statique ou un effet. |
| `capaciteJoueeForge(t, face, ctx, out, octroyee)` | Un sort ou une capacité activée (ou accordée). |
| `noeudsStatique(t, face, ctx, u)` | Les nœuds d'une statique. `Continuous` donne des mots-clés, de la force, la permission de jouer depuis une zone, et des capacités entières, lues chacune comme une unité accordée. |
| `noeudsContinue(t, face, ctx, u)` | — |
| `statiqueGraphe(t, face, ctx, out)` | — |
| `remplacementGraphe(t, face, ctx, out)` | Un remplacement. Ceux qui amplifient — doubler les jetons, ajouter un marqueur, augmenter des blessures — se nourrissent de ce qu'ils amplifient : la lecture du texte n'en voyait que la… |
| `motCleGraphe(k, face, ctx, out)` | Un mot-clé. Les chapitres d'une saga et les « en entrant » renvoient à des SVars, lues comme des chaînes ; un mot-clé inconnu est relu dans le texte, comme le fait la lecture de… |

| Donnée | Rôle |
|---|---|
| `GF_SOI` | — |

## js/decks/archetypesLibelles.js

Le nom français des thèmes EDHREC. *0 fonctions, 18 lignes, 1.9 Ko.*

| Donnée | Rôle |
|---|---|
| `ARCH_LABELS` | — |
| `ARCH_RESUMES` | Résumés de fonctionnement affichés dans la liste déroulante. |

## js/cartes/categories.js

Les rôles d'une carte. *2 fonctions, 131 lignes, 7.3 Ko.*

| Fonction | Rôle |
|---|---|
| `categories(card)` | — |
| `reanalyser(card)` | Une carte dont le texte ou la force changent voit son analyse refaite. |

| Donnée | Rôle |
|---|---|
| `CATLABEL` | Le nom de chaque rôle, dans la langue de l'affichage (js/socle/langue.js) : lu à chaque fois, il suit un changement de langue sans rien rebâtir. |

## js/cartes/mana.js

Ce qu'une carte demande en mana, et ce qu'elle en produit. *11 fonctions, 209 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `ordonneMana(lettres)` | Une chaîne de lettres en ordre WUBRGC, sans doublon : c'est la forme sous laquelle le mana produit se range, se compare et se sauvegarde. |
| `manaVide()` | — |
| `pipsCarte(card)` | Ce qu'une carte demande, symbole par symbole. |
| `manaProduitTexte(card)` | Ce qu'une carte produit, lu dans ce qu'on a sous la main : sa ligne de type d'abord, son texte oracle ensuite. |
| `manaProduitDe(card)` | Le mana produit d'une carte. `card.manaProduit` vient de `produced_mana`, que Scryfall fait autorité — par une réponse ou par l'archive du catalogue — et l'emporte donc ; le texte prend… |
| `bilanMana()` | Le bilan du deck **entier**, sans passer par `carteFiltree()` : l'équilibre du mana est une propriété du deck, comme les jauges de rôle et le contrôle de conformité. |
| `verdictMana(partPips, partSources)` | Ce qu'on peut dire de l'écart entre la part demandée et la part servie, sans en dire plus qu'on ne sait : c'est un rapport de parts, non une promesse de main de départ. |
| `pourcentMana(x)` | — |
| `nombreMana(x)` | Un nombre de symboles peut tomber sur un demi — un hybride — : une décimale suffit, et l'entier reste écrit sans virgule. |
| `ligneMana(l)` | — |
| `blocMana()` | — |

| Donnée | Rôle |
|---|---|
| `MANA_LETTRES` | — |
| `TERRAINS_MANA` | Les types de terrain qui disent à eux seuls ce qu'un terrain produit. |

## js/cartes/impressions.js

Les éditions d'une carte, et celle qu'on possède. *9 fonctions, 96 lignes, 4 Ko.*

| Fonction | Rôle |
|---|---|
| `cleImpression(set, num)` | — |
| `noterImpression(card, set, num, qty)` | Édition lue dans une liste importée. La première qui porte un numéro devient l'édition de référence de la carte : c'est elle qui sera demandée à Scryfall. |
| `completeImpression(card, sc)` | Édition rapportée par Scryfall : elle ne prend la place de celle relevée à l'import que si la carte n'en avait pas. |
| `libelleImpression(card)` | — |
| `versionsCarte(card)` | Éditions de la carte présentes dans la collection : ce sont celles que la fiche fait défiler. |
| `cleVersion(v)` | — |
| `versionRetenue(card)` | L'édition retenue pour l'affichage : celle que l'utilisateur a choisie, sinon celle relevée à l'import. |
| `accordeImpressions(card)` | Les exemplaires rattachés à une édition ne peuvent pas dépasser ceux qu'on possède : « 7 exemplaires de cette édition » pour une carte qu'on n'a qu'une fois est un compte qui a survécu à… |
| `accordeToutesImpressions()` | — |

## js/cartes/cartes.js

La base de cartes et ses index. *23 fonctions, 250 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `norm(s)` | — |
| `loose(s)` | — |
| `buildCard(name, cost, type, price, text)` | — |
| `majTexteOracle(card, texte)` | La base intégrée ne garde qu'un résumé du texte des cartes : dès qu'une source officielle (Scryfall ou catalogue local) fournit le texte oracle complet, il remplace le résumé et… |
| `indexCard(card)` | — |
| `unindexCard(card)` | — |
| `registerCard(card)` | — |
| `find(name)` | — |
| `peutCommander(c, f = fmt()` | Une créature légendaire, une carte qui le dit (« can be your commander »), ou — règle de 2025 — un Véhicule ou un Vaisseau légendaire qui a force et endurance. |
| `typeChefPauper(c)` | En Pauper Commander : une créature, un Véhicule ou un Vaisseau peu commun, légendaire ou non. |
| `peutEtreDesignee(c)` | Qu'on puisse la désigner, même si sa rareté reste à vérifier : l'étoile des tuiles. |
| `commandantActif()` | Le commandant du deck, si le format en a un. |
| `commandantsPossibles()` | — |
| `commandantsPrincipaux()` | Les commandants principaux du deck. Un seul se désigne aujourd'hui — l'étoile de l'onglet Deck, `S.commander` —, mais la liste en attend plusieurs : deux cartes liées par « Partner »… |
| `commandantsSecondairesPossibles()` | Toutes les cartes du deck qui pourraient commander, les commandants principaux mis à part : la liste que l'onglet EDHREC affiche, cochées ou non. |
| `commandantsSecondaires()` | Celles qu'on traite effectivement comme commandants secondaires : les autres ont été décochées dans l'onglet EDHREC (`S.secondairesOff`). |
| `mainType(c)` | — |
| `nomType(id)` | Le nom d'un type principal à l'affichage : `mainType()` rend un identifiant (sa forme française d'origine), qui sert de clé aux groupes et aux tris. |
| `carteLivree(line)` | Une ligne de la base livrée devient une carte. |
| `initBuiltin()` | — |
| `frontFace(n)` | — |
| `mergeInto(card, canonical)` | — |
| `renameCard(card, newName)` | — |

| Donnée | Rôle |
|---|---|
| `DB` | Base de données & indexation |
| `BY_NAME` | — |
| `LOOSE` | — |
| `FRONT` | — |
| `TYPE_ORDER` | — |
| `BUILTIN` | — |

## js/graphe/liens.js

Le tri des liens : interaction précise ou déclencheur large. *6 fonctions, 74 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `seuilLiensLarges(taille)` | Le plancher de quatre évite de traiter de large le déclencheur d'un deck de six cartes, où le quart ne veut encore rien dire. |
| `cleLien(l)` | — |
| `classeLiens(partners, taille)` | Range les partenaires en deux tas — ceux qu'au moins un lien précis relie, ceux que seul un déclencheur large atteint — et nomme les familles larges, la plus nourrie d'abord. |
| `libelleFamilleLarge(f)` | Le nom d'une famille large, tel qu'on le montre : « lancement de sort » suffit, le sens du lien n'apprend rien à qui lit une infobulle. |
| `libelleFamillesLarges(familles)` | — |
| `primeLiensLarges(familles)` | Ce qu'un déclencheur large vaut : une prime, non soixante interactions. |

## js/socle/formats.js

Les formats de jeu, et ce que chacun impose. *9 fonctions, 113 lignes, 7.5 Ko.*

| Fonction | Rôle |
|---|---|
| `fmt()` | Le format en vigueur : celui du deck ouvert, ou les réglages du format personnalisé. |
| `optionsFormats(valeur, cles = Object.keys(FORMATS)` | Les options d'un choix de format, par famille ; `cles` en restreint la liste. |
| `resumeFormat(f = fmt()` | Ce qu'un format impose, en une ligne. |
| `codeLegalite(legalities)` | La légalité que Scryfall publie, réduite aux formats de l'atelier : trois suites de lettres — légale, restreinte à un exemplaire, bannie — séparées par des barres. |
| `codeLegalAncien(code)` | Un code d'avant les barres ne parle que du Commander et du Standard. |
| `statutLegal(code, cle)` | Ce qu'un code dit d'un format : 'legale', 'restreinte', 'bannie', 'non', ou `null` quand il n'en dit rien — un code d'hier devant un format d'aujourd'hui. |
| `statutJouable(s)` | Jouable d'après ce qu'on en sait : l'ignorance n'écarte pas. |
| `archiveSansFormats()` | L'archive de cet appareil date d'avant ces formats : elle ne sait juger que le Commander et le Standard. |
| `maxExemplaires(card, f = fmt()` | Combien d'exemplaires d'une carte le format admet : tous pour un terrain de base, un pour une carte restreinte, et ce que la carte dit quand elle le dit. |

| Donnée | Rôle |
|---|---|
| `FORMATS` | `exact` : la taille est un compte juste, et non un minimum. |
| `FAMILLES_FORMATS` | — |
| `EXEMPLAIRES_LETTRES` | Les cartes qui se dispensent de la limite d'exemplaires le disent elles-mêmes, comme les Nains et les Nazgûl. |

## js/socle/etat.js

État global de l'application & utilitaires. *1 fonctions, 233 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `ongletDeSection(id)` | L'onglet qui porte une section, pour les gestes qui traversent l'atelier — la fiche d'une carte qui renvoie au graphe, par exemple. |

| Donnée | Rôle |
|---|---|
| `ANNEXES` | Les deux listes annexes de la section Deck : la réserve — le sideboard — et les cartes à l'étude — le considering des sites de decks. |
| `CLES_ANNEXES` | — |
| `ONGLETS` | `liste` : la liste de cartes que l'onglet montre, celle que règle le bouton « Affichage » de l'entête (`LISTES_AFFICHAGE` plus bas). |
| `CLES_ONGLETS` | — |
| `ONGLETS_ANCIENS` | L'onglet unique d'hier, tel qu'une sauvegarde le nomme encore : elle rouvrait sinon la collection, et l'on perdait la page qu'on regardait en quittant l'atelier. |
| `SECTIONS_SUGGESTIONS` | Les trois sections que la notation alimente, dans l'ordre des onglets. |
| `COLONNES` | Les nombres de colonnes offerts par les grilles, zéro valant « autant que la largeur en permet ». |
| `LISTES_AFFICHAGE` | Les sept listes de cartes de l'atelier, et ce que chacune sait montrer. |
| `CLES_AFFICHAGE` | — |
| `RETOURNEES` | — |
| `apercuEl` | — |
| `apercuCardName` | — |
| `S` | — |

## js/collection/collectionDates.js

Les dates d'ajout des cartes de la collection. *15 fonctions, 156 lignes, 6.2 Ko.*

| Fonction | Rôle |
|---|---|
| `dateDuJour()` | — |
| `datesDe(nom)` | Les dates d'une carte, copiées : `[[date, n], …]`. |
| `nbDates(nom)` | Les exemplaires dont on connaît la date. |
| `ajusteDates(nom)` | Remettre les dates d'une carte d'accord avec sa quantité : celles de trop, les plus récentes d'abord, sont ôtées ; une carte qui n'est plus en collection n'a plus de date. |
| `ajouteACollection(nom, q = 1, date = dateDuJour()` | Ajouter `q` exemplaires, venus à `date` (aujourd'hui par défaut). |
| `retireDeCollection(nom, q = 1)` | Retirer `q` exemplaires, les plus récents d'abord. |
| `supprimeDeCollection(nom)` | Supprimer la carte de la collection, tous exemplaires et toutes dates. |
| `videCollection()` | Vider la collection, ses dates avec. |
| `deplaceDates(de, vers)` | Une carte change de nom (fusion avec sa version canonique) : ses dates suivent. |
| `restaureDates(brut)` | Relire des dates enregistrées : ce qui n'a pas la forme attendue est écarté, et rien ne dépasse la quantité. |
| `dateFr(d)` | « 12/11/2026 » |
| `resumeDates(nom)` | Ce que la ligne et la vignette disent : la première date, et combien d'autres. |
| `detailDates(nom)` | Le détail, pour l'infobulle et la fiche : une ligne par date. |
| `derniereDate(nom)` | La date la plus récente d'une carte, ou '' : sert au tri. |
| `fusionneDates(local, distant, valeurs)` | Fusionner les dates de deux appareils (js/cloud/nuageFusion.js) : pour chaque date, le plus grand nombre vu d'un côté ou de l'autre — une même date n'est pas additionnée, puisque c'est… |

| Donnée | Rôle |
|---|---|
| `DATE_VALIDE` | — |

## js/decks/decks.js

Les decks, et celui sur lequel on travaille. *12 fonctions, 204 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `cleDeckNeuve()` | Une clé tirée au sort plutôt qu'un compteur : deux appareils qui créent chacun un deck hors ligne ne doivent pas se réclamer la même, sans quoi la synchronisation fusionnerait deux decks… |
| `deckNeuf(nom, modele)` | Un dossier neuf, ou la copie d'un dossier existant quand `modele` est donné. |
| `clesDecks()` | Les decks dans l'ordre où ils ont été créés : un deck ne doit pas changer de place dans la liste parce qu'on y a touché. |
| `deckCourant()` | Le dossier ouvert. Il en existe toujours un : une sauvegarde abîmée, une suppression mal menée ou un tout premier lancement en trouvent un ou en font un, plutôt que de rendre `undefined`… |
| `nomDeckLibre(base)` | Un nom libre : « Deck », puis « Deck 2 ». Deux decks du même nom seraient indiscernables dans la pastille comme dans la liste d'achats. |
| `creerDeck(nom, modele)` | — |
| `activerDeck(cle)` | Changer de deck, c'est changer tout ce que l'atelier propose : les candidates du catalogue, la notation, les listes. |
| `renommerDeck(cle, nom)` | — |
| `dupliquerDeck(cle, nom)` | — |
| `supprimerDeck(cle)` | Le dernier deck ne se supprime pas : l'atelier n'a pas d'état sans deck ouvert, et « supprimer » vaudrait « vider », qui a son propre bouton. |
| `carteDansUnDeck(nom)` | Une carte tenue par l'un quelconque des decks — liste, réserve ou étude. |
| `bilanDeck(cle)` | Ce qu'un deck pèse, pour les vignettes de la page « Decks » et la pastille de l'en-tête. |

| Donnée | Rôle |
|---|---|
| `DECK_STATUTS` | Où en est un deck. C'est du suivi, non une règle : rien n'en dépend que l'affichage et le rangement de la page « Decks ». Un deck archivé ne disparaît pas de la liste d'achats — on le… |
| `CHAMPS_DECK` | Les huit champs du dossier que `S` montre sous leur ancien nom. |

## js/decks/archetypesSets.js

Deux vocabulaires venus du dehors. *12 fonctions, 175 lignes, 7.9 Ko.*

| Fonction | Rôle |
|---|---|
| `libelleArchetype(slug)` | Libellé d'un thème : le nôtre s'il en existe un, sinon celui d'EDHREC. |
| `resumeArchetype(slug)` | Court résumé du fonctionnement d'un archétype. |
| `archetypesDisponibles()` | Les archétypes proposés : ceux qu'EDHREC publie. |
| `archetypesCarte(card)` | Archétypes d'une carte, d'après les thèmes EDHREC chargés. |
| `archetypesAChargerEdhrec()` | Un thème coché dont les cartes ne sont pas encore chargées. |
| `archetypesFiltre(crit)` | Archétypes cochés, conservés sous forme de liste séparée par des virgules. |
| `basculerArchetype(id)` | — |
| `setsFiltre(crit)` | Sets cochés, conservés comme les archétypes : une liste de codes séparés par des virgules. |
| `basculerSet(code)` | — |
| `libelleSet(code)` | Nom du set, s'il figure dans la liste Scryfall ; sinon son code. |
| `setsACharger()` | Un set coché dont les cartes ne sont pas encore chargées, ceux de la restriction du deck compris. |
| `setsCarte(card)` | Sets d'une carte. Scryfall fait autorité pour les sets déjà chargés, mais on y joint ce que l'appareil sait déjà : le set relevé dans l'archive, les éditions possédées et celles que la… |

| Donnée | Rôle |
|---|---|
| `FILTRES_VIDE` | — |
| `FILTRES_BORNES` | Bornes numériques : [clé min, clé max, champ de la carte]. |
| `ARCH_BASE` | — |
| `SETS_BASE` | — |

## js/cartes/rarete.js

La rareté d'une carte, et son filtre. *5 fonctions, 46 lignes, 1.9 Ko.*

| Fonction | Rôle |
|---|---|
| `codeRarete(brut)` | L'initiale d'une rareté de Scryfall, ou rien. |
| `raretesFiltre(crit)` | Les raretés cochées, conservées comme les rôles : une chaîne séparée par des virgules, que `FILTRES_VIDE` connaît. |
| `basculerRarete(code)` | — |
| `libelleRarete(code)` | — |
| `archiveSansRarete()` | Une archive tirée avant cette colonne ne dit la rareté d'aucune carte : la fenêtre le signale, plutôt que de laisser un filtre vider la liste sans un mot. |

| Donnée | Rôle |
|---|---|
| `RARETES` | Les quatre cases de la fenêtre « Filtres », dans l'ordre des raretés. |

## js/decks/filtres.js

Les critères de la fenêtre « Filtres ». *14 fonctions, 163 lignes, 7 Ko.*

| Fonction | Rôle |
|---|---|
| `rolesFiltre(crit)` | Rôles cochés dans la section Deck, conservés comme les archétypes. |
| `basculerRole(role)` | — |
| `roleOK(card, crit)` | Une carte tient au moins un des rôles cochés. |
| `nombreFiltre(v)` | — |
| `reinitFiltres()` | — |
| `majFiltre(cle, valeur)` | Écrit un champ de la fenêtre dans l'état. |
| `effacerFiltre(cles)` | Efface un filtre depuis sa puce dans l'en-tête. |
| `filtresActifs(crit)` | Filtres en vigueur : un libellé et les clés à effacer pour chacun. |
| `texteFiltresActifs(sep)` | Libellés seuls, pour les infobulles et les phrases de résumé. |
| `carteFiltree(card)` | Prédicat unique de l'atelier : couleurs, rôles et critères de la fenêtre. |
| `carteFiltreeEtRestreinte(card)` | La même chose, plus la restriction du deck ouvert. |
| `valeurFiltre(x, vide)` | Une valeur peut être donnée telle quelle ou par une fonction, pour que les critères coûteux — sets, archétypes, type développé — ne soient calculés que si le filtre correspondant est posé. |
| `motsFiltre(valeur, saisie, cle)` | Chaque mot de la saisie doit se retrouver dans la valeur, dans n'importe quel ordre. |
| `filtresValeursOK(v, crit)` | — |

## js/decks/restrictions.js

La restriction d'un deck. *12 fonctions, 128 lignes, 5.4 Ko.*

| Fonction | Rôle |
|---|---|
| `restrictionsDuDeck()` | La restriction du deck ouvert. Toujours un objet : un dossier d'hier qui n'en porte pas se lit comme un dossier sans restriction. |
| `couleursRestriction(r)` | Les couleurs que la restriction impose, ou `null` si elle n'en impose aucune. |
| `couleursRestrictionOK(card)` | — |
| `restrictionOK(card)` | Le prédicat, sur une carte bâtie. Les rôles demandent l'analyse du texte : ils ne valent donc que de ce côté-ci, comme pour les filtres. |
| `restrictionOKRec(rec)` | Le même, sur un enregistrement brut du catalogue : c'est ce qui évite de bâtir des dizaines de milliers de cartes pour les écarter ensuite. |
| `restrictionPosee()` | Y a-t-il quoi que ce soit à restreindre ? Sert à ne pas parcourir le deck pour rien, et à ne pas afficher une rangée de puces vide. |
| `restrictionsActives()` | Les restrictions en vigueur, sous la même forme que `filtresActifs()` mais **sans clés** : c'est l'absence de `cles` qui fait qu'aucune croix n'est dessinée, et non une exception dans le… |
| `texteRestrictionsActives(sep)` | — |
| `cartesHorsRestriction()` | Les cartes du deck que sa propre restriction écarterait. |
| `poseCouleursCommandant(rest)` | Un deck neuf peut hériter de l'identité couleur de son commandant sans qu'on ait à cocher six cases : c'est le geste de la fenêtre de configuration, et le seul endroit où la restriction… |
| `majRestriction(cle, valeur)` | — |
| `reinitRestrictions()` | — |

| Donnée | Rôle |
|---|---|
| `RESTRICTION_CHAMPS` | Rien ne s'y écrit hors de la fenêtre de configuration, mais le garde-fou est le même que celui de `majFiltre()` : une clé inconnue ne doit pas s'installer en silence dans le dossier. |

## js/decks/retenue.js

Ce qui reste après les filtres. *11 fonctions, 132 lignes, 5.6 Ko.*

| Fonction | Rôle |
|---|---|
| `gameChangersConnus()` | — |
| `estGameChanger(card)` | Vrai, faux, ou `null` quand la liste n'est pas là : une carte qu'on ne sait pas juger n'est pas déclarée ordinaire pour autant. |
| `carteLegale(card)` | Légalité d'une carte dans le format en cours. |
| `chefPauper(card, f)` | En Pauper Commander, le deck est fait de communes et son commandant est peu commun : Scryfall ne le dit donc pas « légal ». |
| `legaliteOK(card)` | Le filtre de légalité, tel que la case de la fenêtre Format le règle. |
| `carteRetenue(card)` | Ce que la collection et les suggestions retiennent : les critères de la fenêtre, plus la légalité. |
| `valeursCarte(card)` | Les valeurs d'une carte que les critères comparent. |
| `filtreOK(card)` | Applique les filtres avancés à une carte. |
| `setsRec(rec)` | Sets d'un enregistrement du catalogue : ceux que porte l'archive, réunis à ce que Scryfall a rapporté pour les sets déjà chargés. |
| `filtreOKRec(rec)` | Les mêmes critères, lus sur un enregistrement du catalogue : c'est ce qui permet de filtrer les dizaines de milliers de cartes de l'archive sans en construire autant d'objets. |
| `valeursRec(rec)` | Les mêmes valeurs, lues sur un enregistrement du catalogue. |

| Donnée | Rôle |
|---|---|
| `GC_BASE` | — |

## js/cartes/catalogueEtat.js

L'archive en mémoire, et les nœuds qu'elle touche. *5 fonctions, 72 lignes, 3.2 Ko.*

| Fonction | Rôle |
|---|---|
| `catalogueAbsent()` | Vrai tant que cet appareil n'a pas les cartes existantes : archive jamais chargée, ou chargée mais vide. |
| `noeudsActifs()` | — |
| `carteTouche(c, noeuds)` | — |
| `getCardOrAnalyzedRec(rec)` | — |
| `recToucheNoeuds(rec, noeuds)` | — |

| Donnée | Rôle |
|---|---|
| `CH` | `MANA_PROD` est venue en dernier : une archive d'hier n'a que dix-sept colonnes, l'indice y rend `undefined`, et la carte retombe alors sur la lecture de son texte (`manaProduitDe()`,… |
| `CAT` | — |

## js/decks/groupes.js

Grouper et trier les listes de cartes. *8 fonctions, 263 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `sousTypesCarte(card)` | — |
| `seauCmc(card)` | Le seau de coût, celui de la courbe de mana : au-delà de sept, tout ensemble — une carte à onze et une carte à huit se rangent côte à côte. |
| `groupesDe(section)` | Les regroupements qu'une liste offre, dans l'ordre de la fenêtre « Affichage ». |
| `tauxEdhrec(e, champ)` | — |
| `scoreEntree(e)` | — |
| `notesCollectionAJour()` | — |
| `notesCollection(entrees)` | — |
| `groupeCartes(entrees, modeId, triId)` | `triId` valant `null`, l'ordre reçu est gardé tel quel : c'est ce dont les suggestions ont besoin pour leur ordre gelé, qui n'est celui d'aucun tri. |

| Donnée | Rôle |
|---|---|
| `COULEUR_LABEL` | La couleur d'une carte, ramenée aux sept cases qu'on lit d'un coup d'œil : les cinq couleurs, le multicolore, l'incolore. |
| `COULEUR_ORDRE` | — |
| `SANS` | — |
| `GROUPES` | — |
| `SANS_EDHREC` | Le taux qu'EDHREC donne à une carte : sa part dans les decks recensés du commandant (`inclusion`), ou l'écart avec les autres decks de la même identité couleur (`synergy`). |
| `TRIS` | — |
| `TRIS_SECTION` | Les tris proposés par chaque section : la quantité n'a pas de sens pour une suggestion, qui n'est encore nulle part, et les deux taux d'EDHREC n'en ont que là où toute carte en porte —… |
| `NOTES_COLLECTION` | — |

## js/decks/barreGroupes.js

L'enveloppe d'un groupe, et la mise en page d'une liste. *8 fonctions, 118 lignes, 5.8 Ko.*

| Fonction | Rôle |
|---|---|
| `clePli(section, modeId, id)` | — |
| `groupePlie(section, modeId, id)` | — |
| `enveloppeGroupe(section, modeId, g, titre, badge, corps)` | Une catégorie, repliable, sur le patron des parties de la section Deck (`partieDeck`, js/decks/deckSection.js) : mêmes classes, même chevron, même geste. |
| `rendGroupes(section, groupes, modeId, rendEntrees, compte)` | — |
| `noteMultiple(modeId)` | Un regroupement où une carte compte plusieurs fois le dit, sans quoi la somme des en-têtes contredirait le total affiché juste au-dessus. |
| `colonnesDe(section)` | — |
| `ouvreGrille(section, base)` | L'ouverture d'une grille : la classe et la variable qui portent le choix, ou la grille d'avant si l'on s'en remet à la largeur. |
| `vueDe(section)` | La vue d'une liste : ses vignettes en grille, ou une ligne par carte. |

| Donnée | Rôle |
|---|---|
| `COMPTEUR_GROUPE` | L'identifiant que le bouton commande, tiré d'un compteur de rendu : un libellé de sous-type ou d'édition n'a pas à être un identifiant HTML. |

## js/collection/marche.js

Marché Cardmarket, estimations & panier d'achat. *7 fonctions, 76 lignes, 3.3 Ko.*

| Fonction | Rôle |
|---|---|
| `cmLink(card)` | — |
| `multiplicateurAchat()` | Ce que les préférences d'achat font au prix de tendance. |
| `prixBrutMax()` | Le prix de tendance au-delà duquel l'estimation dépasserait le plafond par carte du deck ouvert. |
| `estimeAchat(base)` | Un prix de tendance, ajusté aux préférences d'achat. |
| `cmEstimate(card)` | — |
| `resumeCriteresAchat()` | Les préférences d'achat en clair, pour dire sur quoi repose une estimation. |
| `bestOffer(card)` | — |

| Donnée | Rôle |
|---|---|
| `CONDITIONS` | — |
| `COND_MULT` | — |
| `CM_LANGS` | — |
| `LANG_MULT` | — |
| `SELLER_TYPES` | — |
| `SELLER_MULT` | — |
| `CM_COUNTRIES` | — |

## js/collection/achats.js

Ce qu'il reste à acheter. *12 fonctions, 177 lignes, 7.5 Ko.*

| Fonction | Rôle |
|---|---|
| `quantiteCollection(nom)` | Ce que la collection porte d'une carte. Le nom du deck et celui de la collection peuvent différer — un import a pu nommer la carte autrement — et `find()` les ramène au même objet : sans… |
| `quantiteEnCours(nom)` | Ce qui est commandé et pas encore reçu : ni dans la collection, ni à acheter. |
| `prixAchat(c)` | Le prix unitaire dont se chiffre un achat hors de tout deck : le prix de tendance ajusté par les préférences d'achat, jamais en dessous de deux centimes. |
| `nomCanonique(nom)` | Le nom sous lequel une carte se compte, quel que soit celui par lequel on y arrive : sans quoi deux decks qui l'orthographient différemment demanderaient deux lignes d'achat pour une… |
| `aAcheter(cle)` | Le panier d'un deck : ce qui lui manque, à lui seul. |
| `spent(cle)` | — |
| `demandesTousDecks()` | La demande de chaque carte, deck par deck. |
| `invaliderAchats()` | — |
| `signatureAchats()` | `spent()` fait déjà une estimation d'offre par carte manquante, et l'en-tête l'appelle à chaque rendu. |
| `wishlist()` | — |
| `bilanWishlist()` | Le pied de la liste : ce qu'elle coûte, combien d'exemplaires elle porte, et ce que les decks se sont fixé comme plafonds — à titre d'information, rien ne le contraint. |
| `acquisitionsEnCours()` | Les acquisitions en cours, rangées par nom : c'est une liste d'attente, que l'on parcourt pour cocher ce qui est arrivé, non un classement par prix. |

| Donnée | Rôle |
|---|---|
| `ACHATS` | — |

## js/oracle/oracleTexte.js

Préparer le texte oracle pour le compilateur. *7 fonctions, 123 lignes, 6.1 Ko.*

| Fonction | Rôle |
|---|---|
| `nombreOracle(s)` | Un nombre écrit en chiffres ou en toutes lettres ; « x » reste la variable du coût. |
| `echappeRegex(s)` | — |
| `normaliseOracle(texte, nom)` | Réduire le texte d'une face : minuscules, nom → `~`, rappel retiré, tirets et apostrophes unifiés, « enters the battlefield » ramené à « enters » (la formulation de 2024). |
| `phrasesOracle(ligne)` | Couper une ligne en phrases. Un point dans des guillemets — une capacité accordée — ne coupe pas. |
| `propositionsOracle(phrase)` | Couper une phrase en propositions qu'un seul motif peut lire. |
| `faceJouee(fiche)` | La face que le moteur joue. Une carte à faces porte ses faces à part (js/oracle/champsJeu.js) ; seule la première se joue au lot 1, le dos est rapporté. Sans faces connues, le texte… |
| `lisTypeLigne(type)` | La ligne de type, lue une fois : types, sous-types, supertypes. |

| Donnée | Rôle |
|---|---|
| `NOMBRES_MOTS` | — |
| `SOI_ORACLE` | Les tournures qui désignent la carte elle-même, réduites à `~`. |
| `VERBES_ORACLE` | Les verbes qui ouvrent une nouvelle proposition après « , and » ou « and » : sans eux, « destroy target creature and its controller gains 2 life » serait un seul bloc, et « create a 1/1… |
| `COUPE_ORACLE` | — |

## js/oracle/oracleMotsCles.js

Les mots-clés que le moteur sait jouer. *3 fonctions, 75 lignes, 3.5 Ko.*

| Fonction | Rôle |
|---|---|
| `masqueMots(txt)` | Lire une liste de mots-clés simples (« flying and trample », « flying, vigilance »). |
| `motCleSeul(p)` | Un morceau de ligne de mots-clés, avec son paramètre éventuel. |
| `ligneMotsCles(ligne)` | Une ligne n'est une ligne de mots-clés que si **tous** ses morceaux en sont : « Flying, haste » oui, « Flying, then draw a card » non. |

| Donnée | Rôle |
|---|---|
| `MOT` | — |
| `MOTS_ANGLAIS` | Le nom anglais de chaque mot-clé simple, tel que l'oracle et Scryfall l'écrivent. |
| `COULEURS_ANGLAIS` | — |

## js/oracle/oracleCouts.js

Lire un coût : celui d'un sort, celui d'une capacité. *5 fonctions, 87 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `coutMana(str)` | Un coût en mana : symboles, part générique, couleurs exigées, hybrides, nombre de X, et sa valeur de mana. |
| `valeurMana(c)` | La valeur de mana d'un coût : `{2/W}` y compte pour deux, quoi qu'on paie (règle 202.3f). |
| `coutManaVide()` | Un coût vide, pour les capacités qui ne coûtent qu'un engagement. |
| `morceauCout(p)` | Un morceau de coût d'activation. Rend la clé et la valeur à poser sur le coût, ou `null`. |
| `coutActivation(txt)` | Le coût d'une capacité activée, morceau par morceau. |

## js/oracle/oracleCibles.js

Une seule grammaire pour désigner des objets. *6 fonctions, 172 lignes, 9.3 Ko.*

| Fonction | Rôle |
|---|---|
| `singulier(w)` | — |
| `descVide()` | — |
| `adjectifDesc(d, w)` | Les adjectifs en tête, relus tant qu'il en reste. |
| `lisDescripteur(txt, o = {})` | Lire un descripteur. `o.cartes` : on parle de cartes hors du champ par défaut (bibliothèque), `o.objets` : d'objets du champ. Rend `null` dès qu'un mot reste incompris. |
| `lisReference(txt, c, o = {})` | Lire ce sur quoi porte un effet : une cible (qu'on inscrit dans le contexte), un groupe (« each », « all », un pluriel), un joueur, la carte elle-même, un pronom. |
| `contexteOracle(evt)` | Le contexte de compilation d'une capacité : les cibles qu'elle déclare, le dernier objet nommé (pour « it »), et ce que l'évènement déclencheur apporte (« that creature », « that player »). |

| Donnée | Rôle |
|---|---|
| `TYPES_CARTE` | — |
| `PLURIELS_ORACLE` | Les pluriels irréguliers des sous-types ; les autres perdent leur « s ». |
| `PAS_SOUSTYPE` | Des mots qui ne sont jamais un sous-type : sans eux, « target » ou « that » seraient lus comme une race de créature et un motif réussirait à tort. |
| `QUEUES_DESC` | Les queues de phrase qui précisent un descripteur, relues tant qu'il en reste. |

## js/oracle/oracleEffetsA.js

Les motifs d'effet : dégâts, vie, cartes, retraits. *3 fonctions, 140 lignes, 7.2 Ko.*

| Fonction | Rôle |
|---|---|
| `lisQuantite(txt, c)` | Une quantité : un nombre, X, « that much », « the number of … », « its power ». |
| `lisSource(txt, c)` | La source qui inflige des dégâts : la carte, ce qu'elle désigne, ou la créature qu'elle équipe. |
| `motif(id, famille, re, fait, ex)` | — |

| Donnée | Rôle |
|---|---|
| `EFFETS_ORACLE` | — |

## js/oracle/oracleEffetsB.js

Les motifs d'effet : jetons, marqueurs, pompes,. *4 fonctions, 206 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `lisSigne(s, c)` | Un nombre signé d'une pompe : « +2 », « -1 », « +x ». |
| `compileProposition(txt, c)` | Lire une proposition : « you may », « if you do », « for each » s'ôtent d'abord, puis chaque motif est essayé dans l'ordre. |
| `remplaceX(ops, x)` | Remplacer le X d'une capacité par ce que « where X is … » en dit. |
| `compileEffet(texte, c)` | Lire un effet entier : ses phrases, puis leurs propositions. |

| Donnée | Rôle |
|---|---|
| `JETONS_NOMMES` | Les jetons nommés, décrits dans le vocabulaire même du compilateur : ils se compilent comme n'importe quelle carte (js/oracle/definitions.js). |

## js/oracle/oracleDeclencheurs.js

Lire ce qui déclenche une capacité. *4 fonctions, 88 lignes, 5.2 Ko.*

| Fonction | Rôle |
|---|---|
| `declencheur(re, fait, ex)` | — |
| `sujetDecl(txt)` | Le sujet d'un évènement : la carte elle-même, ou un descripteur. |
| `lisDeclencheur(txt)` | Lire la condition d'un déclencheur, déjà privée de « when / whenever / at ». |
| `apportDecl(ecoutes)` | Ce que l'évènement apporte au texte de l'effet : un objet (« that creature ») quand le sujet en est un autre que la carte, un joueur (« that player ») quand il s'agit de dégâts infligés. |

| Donnée | Rôle |
|---|---|
| `DECLENCHEURS_ORACLE` | — |
| `EVTS_SOI` | — |

## js/oracle/oracleStatiques.js

Lire une capacité statique, et la façon d'entrer. *4 fonctions, 94 lignes, 4.9 Ko.*

| Fonction | Rôle |
|---|---|
| `statique(re, fait, ex)` | — |
| `bonusPT(f, e)` | « +1/+1 » en deux nombres. |
| `lisStatique(txt)` | Lire une statique. |
| `lisEntree(ligne)` | La façon d'entrer d'un permanent, ou `null` si la ligne n'en parle pas. |

| Donnée | Rôle |
|---|---|
| `STATIQUES_ORACLE` | — |

## js/oracle/oracleLignes.js

Ranger chaque ligne d'une carte. *7 fonctions, 155 lignes, 7.3 Ko.*

| Fonction | Rôle |
|---|---|
| `deuxPoints(ligne)` | L'indice du premier deux-points hors guillemets, ou -1. |
| `compileEffetModal(texte, c, puces)` | Un effet, éventuellement modal : « choose one — » suivi de puces. |
| `oteRythme(txt)` | Les mentions de rythme qui suivent une capacité activée ou déclenchée. |
| `compileDeclenchee(ligne, puces)` | Une ligne déclenchée : on essaie chaque virgule comme frontière entre la condition et l'effet, la première qui se lise des deux côtés l'emporte — « Whenever ~ enters or attacks, create… |
| `compileActivee(ligne, puces)` | Une ligne activée ou de loyauté. |
| `compileLigne(ligne, estSort, cs, puces)` | Ranger une ligne. `estSort` : la carte est un éphémère ou un rituel, et ce qui n'est ni mot-clé ni activée est son effet ; `cs` est alors le contexte partagé par toutes ses lignes, qui y… |
| `compileLignes(lignes, estSort)` | Grouper les puces sous la ligne qui les annonce, puis ranger chaque ligne. |

## js/oracle/definitions.js

D'une carte à sa définition de jeu. *12 fonctions, 191 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `empreinte(s)` | Une empreinte courte d'un texte, pour la clé du mémo et les signatures. |
| `nombreFiche(v)` | — |
| `couleursDe(cout, fiche)` | Les couleurs d'une carte, lues dans son coût ; un jeton dit les siennes. |
| `verseLigne(def, res, texte)` | Verser une ligne comprise dans la définition. |
| `etatLigne(res)` | L'état d'une ligne pour la couverture. |
| `capacitesImplicites(def, fiche)` | Les capacités qu'une carte a sans les écrire : le mana d'un terrain de base ou d'un dual (le texte n'en est qu'un rappel, effacé), et à défaut le mana que Scryfall dit qu'un terrain produit. |
| `cycleImplicite(def)` | Le cycle que l'oracle a lu (« Cycling {2} ») devient une capacité de main : défausser la carte, piocher (js/jeu/jeuLancer.js la propose). |
| `compileDefinition(fiche, comportement)` | Compiler une fiche. `comportement` remplace le texte oracle quand l'utilisateur a décrit la carte à la main (js/fenetres/fenComportement.js). |
| `couverture(compilees, def, fiche, directive, manuel)` | La couverture : l'état de chaque ligne, celui de la carte, et un taux. |
| `rangCouverture(c)` | Le rang d'une couverture : complète, puis partielle, puis injouable, et à état égal le meilleur taux. |
| `definitionDe(fiche, comportement)` | La définition d'une fiche, gardée sous son nom, l'empreinte de son texte et celle de son comportement manuel. |
| `definitionJeton(j)` | La définition d'un jeton décrit par un effet (« create a 2/2 black Zombie creature token »). |

| Donnée | Rôle |
|---|---|
| `COMPILO_V` | À rehausser dès que le compilateur change ce qu'il comprend : la signature d'un lot de simulations l'inclut, et un rejeu fait avec un autre compilateur ne rejouerait pas la même partie. |
| `DEFS` | — |
| `CONTREPARTIE` | Ce qui, ignoré, rendrait la carte **plus forte** qu'elle n'est : une contrepartie, une interdiction, un prix. |
| `MANA_DES_TYPES` | — |

## js/forge/forgeScript.js

Lire un script de carte de Forge. *9 fonctions, 133 lignes, 6.4 Ko.*

| Fonction | Rôle |
|---|---|
| `forgeTable(txt)` | Une capacité `Clé$ Valeur \| Clé$ Valeur` en table. |
| `forgeApi(t)` | L'effet d'une capacité : la valeur de sa première clé SP, AB ou DB. |
| `forgeLigneType(types)` | `Legendary Creature Human Soldier` → la ligne de type de l'atelier, `Legendary Creature — Human Soldier`. |
| `symboleForge(x)` | Un symbole de Forge, avec ses barres. Le `P` d'un hybride phyrexian se range à la fin, où que Forge l'écrive (`GWP`, `PRG`). |
| `forgeCoutMana(c)` | `4 B B`, `X R`, `W/U W/U`, `2/G`, `W/P` → `{4}{B}{B}`… ; `no cost` → ''. |
| `faceVide()` | — |
| `lisScriptForge(texte)` | Lire un script. Rend `{faces: [face, …], mode}` ; `mode` dit comment les faces se rapportent (`DoubleFaced`, `Split`, `Adventure`, `Modal`, `Flip`…). |
| `forgeSousCapacite(face, nom)` | La sous-capacité nommée par une SVar, lue en table — ou `null` si la SVar n'est pas une capacité (`X:Count$…`, un indice pour l'IA). |
| `ficheDeScriptForge(s)` | La fiche de l'atelier qu'un script décrit : nom, coût, type, texte, force et endurance — de quoi afficher la carte et nourrir les statistiques, même sans la jouer. |

| Donnée | Rôle |
|---|---|
| `FORGE_SUPERTYPES` | — |
| `FORGE_TYPES` | — |

## js/forge/forgeCouverture.js

Ce qu'une carte de Forge demande au moteur. *9 fonctions, 206 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `forgeValeurs(nom, valeurs)` | `valeurs` : une liste, ou une fonction qui dit si la valeur est lue. |
| `forgeSait(genre, ...noms)` | Inscrire ce qu'un module du moteur sait faire. |
| `forgeConnu(el)` | — |
| `morceauxCout(cout)` | Les morceaux d'un coût Forge (`2 T Sac<1/CARDNAME> PayLife<2>`) autres que le mana. |
| `expressionsDe(v, face, vus)` | Les expressions d'une valeur de SVar : `Count$Valid Creature.YouCtrl` → `expr:Count$Valid`, et les propriétés de son filtre (`filtre:YouCtrl`) : un filtre mal lu dans un compte rend la… |
| `elementsTable(face, t, genre, out, vus)` | Les éléments d'une table, en suivant ses renvois dans les SVars. |
| `unitesForge(face)` | Les unités d'une face, chacune avec ses éléments et son texte. |
| `couvertureForge(script, echecs)` | La couverture d'un script : l'état de chaque unité, celui de la carte, et les éléments qui manquent. |
| `manquesForge(scripts)` | Les éléments qui manquent, classés par nombre de cartes qu'ils rendraient complètes ou meilleures. |

| Donnée | Rôle |
|---|---|
| `FORGE_SAIT` | — |
| `FORGE_CLES_FILTRE` | Les paramètres dont la valeur est un filtre (js/forge/lecture/forgeValide.js), et ceux qui désignent (js/forge/lecture/forgeDefini.js) : leurs propriétés et leurs valeurs comptent dans… |
| `FORGE_CLES_DEFINI` | — |
| `FORGE_VALEURS` | Les paramètres qu'on ne lit que pour certaines valeurs : `forgeValeurs('ChangeZone.Activator', ['You.!Active'])`. |
| `FORGE_DESCRIPTIFS` | Les paramètres qui ne font que décrire — pour l'humain, pour l'IA de Forge — et ne changent rien au jeu. |
| `FORGE_COMMUNS` | Les paramètres communs à toutes les capacités : le reste se compte par effet (`param:ChangeZone.Origin`), parce que le même nom ne veut pas dire la même chose d'un effet à l'autre, et… |
| `FORGE_RENVOIS` | Les paramètres dont la valeur nomme une autre SVar à suivre. |

## js/jeu/jeuHasard.js

Le hasard semé du moteur. *5 fonctions, 52 lignes, 1.8 Ko.*

| Fonction | Rôle |
|---|---|
| `brasse(a, b)` | Brasser deux entiers en un troisième, pour dériver une graine d'une autre. |
| `etatHasard(graine)` | L'état d'un générateur, chauffé quinze tirages pour qu'une graine voisine ne donne pas une suite voisine. |
| `tireHasard(st)` | Un tirage dans [0, 1). |
| `entierHasard(st, n)` | Un entier dans [0, n). |
| `melangeHasard(st, t)` | Mélanger un tableau sur place (Fisher-Yates). |

## js/jeu/jeuEtat.js

Une partie : ses joueurs, ses objets, ses zones. *20 fonctions, 258 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `nouvellePartie(cfg)` | Créer une partie. `cfg.sieges` : `[{nom, format, vie, cartes:[{def, n}], commandants:[def], manuel, reglable}]` ; `cfg.premier` : le siège qui commence. |
| `nouvelleCarte(P, def, prop, cmd, jeton)` | Inscrire une carte de la partie. Un jeton aussi en reçoit une, pour que ses statistiques et son nom aient un support. |
| `creeObjet(P, cid, prop, zone, ctrl)` | — |
| `obj(P, id)` | — |
| `suit(P, id)` | L'identifiant qu'un objet porte aujourd'hui, en suivant ses changements de zone pendant la résolution en cours (« exile it, then return it »). |
| `tableauZone(P, o)` | Le tableau d'une zone : le champ de bataille est commun, le reste appartient au propriétaire. |
| `retireDe(t, id)` | — |
| `instantane(P, o)` | Ce qu'on savait d'un objet au moment où il est parti : le moteur s'en sert pour « when ~ dies » et « equal to its power » (règle 608.2h). |
| `deplace(P, id, vers, opts = {})` | Déplacer un objet. Rend l'identifiant du nouvel objet, ou `null` pour un jeton qui quitte le champ (il cesse d'exister). `vers` : une zone, ou `dessus` / `dessous` de la bibliothèque. |
| `noteEntree(P, de, vers, o)` | Ce qui est arrivé dans une zone ce tour, pour « the number of creatures that died this turn » : l'instantané d'un objet parti du champ, l'objet lui-même sinon. |
| `emet(P, e)` | Un évènement, que la collecte des déclencheurs lira (js/jeu/jeuDeclencheurs.js). |
| `jn(P, cle, p)` | Une ligne de journal — rien du tout quand la partie ne se journalise pas, ce qui est le cas de toutes celles d'un lot. |
| `nomObj(P, id)` | — |
| `vivants(P)` | — |
| `suivantVivant(P, i)` | Le joueur suivant encore en lice, dans l'ordre des sièges. |
| `ordreApnap(P)` | Les joueurs en lice dans l'ordre APNAP : le joueur actif d'abord. |
| `adversaires(P, i)` | — |
| `champDe(P, j)` | Les objets du champ qu'un joueur contrôle. |
| `piocheN(P, j, n)` | Piocher. Une bibliothèque vide ne fait pas perdre sur-le-champ : elle le note, et l'action d'état tranche (règle 704.5b). |
| `question(P, j, q, options, x = {})` | Une question posée à un joueur : le moteur la rend par `yield`, le pilote la porte à l'agent du joueur et renvoie sa réponse (js/jeu/jeuPilote.js). |

| Donnée | Rôle |
|---|---|
| `ZONES_JOUEUR` | — |

## js/jeu/jeuCommun.js

Un seul paquet pour toute la table : le cubelet. *8 fonctions, 71 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `zoneCommune(P, z)` | Cette zone est-elle la même pour tous ? |
| `estCommune(P, o)` | Une carte qui n'est à personne en particulier : « a card in your graveyard » et « in an opponent's graveyard » la désignent aussi bien l'un que l'autre. |
| `porteurs(P, z)` | Les joueurs chez qui lire une zone quand on les parcourt tous : un seul quand elle est commune, sinon chaque carte y compterait autant de fois qu'il y a de joueurs. |
| `tientCommun(P, j)` | Les cartes communes passent à qui agit : il pioche, lance ou ressort les siennes. |
| `proprietaireApres(P, o, depuis)` | À qui est une carte qui change de zone : à qui agit quand elle sort d'une zone commune, au même que devant sinon. |
| `defTerrainCache()` | — |
| `terrainsCaches(P, j)` | Les cartes de la main que `j` peut poser en terrain. |
| `siegesCommuns(sieges, commun)` | Les sièges d'une partie à paquet commun : le premier apporte les cartes, les autres viennent les mains vides, et tous partent des mêmes points de vie. |

| Donnée | Rôle |
|---|---|
| `ZONES_COMMUNES` | — |
| `TERRAIN_CACHE` | Le terrain qu'est n'importe quelle carte posée face cachée : non de base, les cinq types, un mana au choix. |

## js/jeu/jeuGestes.js

Les gestes qui font un évènement : engager, dégager,. *4 fonctions, 55 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `engageObjet(P, o, pourMana, attaque)` | Engager un permanent : pour du mana, pour attaquer, ou autrement. |
| `degageObjet(P, o)` | — |
| `poseMarqueurs(P, o, genre, n, src)` | Poser des marqueurs sur un permanent. Entrer avec des marqueurs compte aussi (règle 122.6). Rend le nombre posé. |
| `emetCibles(P, j, src, effets)` | Les cibles d'un sort ou d'une capacité qui vient de monter sur la pile : un évènement par cible, et un crime si l'une est un adversaire, ou à un adversaire (règle 700.13). |

## js/jeu/jeuHistorique.js

Ce qui s'est passé ce tour. *5 fonctions, 80 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `histoire(P)` | — |
| `plusUn(m, k, n)` | — |
| `noteHistorique(P, e)` | — |
| `noteResolution(P, item)` | Une capacité qui se résout : « the Nth time this ability has resolved this turn ». |
| `manaDepenseDe(o)` | Le mana dépensé pour lancer un objet, sur la pile ou en jeu. |

## js/jeu/jeuCaracteristiques.js

Ce qu'un permanent est en ce moment. *14 fonctions, 215 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `jugeSurImprime(P, f)` | Tant que les caractéristiques se calculent, un filtre juge sur l'imprimé : demander alors la force du moment, celle qu'on est en train d'établir, tournerait en rond. |
| `surImprime(P)` | — |
| `statiquesEnJeu(P)` | Les statiques en vigueur, relevées une fois par version de l'état. |
| `statiqueVise(P, src, s, o)` | Une statique s'applique-t-elle à cet objet ? Le sujet se juge sur les caractéristiques **imprimées** de l'objet : les juger sur ses caractéristiques calculées ferait dépendre le calcul… |
| `car(P, o)` | Les caractéristiques calculées d'un objet du champ (ou d'une carte, pour laquelle seule la définition compte). |
| `avantForce(P, o)` | Les couleurs et les mots-clés s'établissent avant la force (règle 613, couches 5, 6 et 7) : « creatures you control with flying get +1/+1 » vaut aussi pour qui tient le vol d'une aura ou… |
| `calculeCar(P, o)` | — |
| `poseInterdits(P, o)` | Les interdictions d'attaquer, de bloquer et d'être bloqué viennent après la force, dont elles peuvent dépendre : « ~ can't attack unless you control another creature with power 4 or… |
| `animation(o)` | La couche propre à l'objet : ce qu'un effet l'a fait devenir — un terrain qui devient créature, un véhicule piloté (`o.anime`, une liste, la dernière force fixée l'emportant : règle 613,… |
| `aMot(P, o, m)` | — |
| `estType(o, t)` | — |
| `estCreature(o)` | — |
| `peutEngagerSoi(P, o)` | Une créature peut-elle s'engager pour attaquer ou pour une capacité {T} : elle est là depuis le début du tour de son contrôleur, ou elle a la célérité (règle 302.6). |
| `mvDe(o)` | La valeur de mana d'un objet ou d'une définition. |

## js/jeu/jeuCibles.js

Juger un objet contre un descripteur. *13 fonctions, 177 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `caracsJugees(P, o, base)` | Les caractéristiques à juger : celles du moment pour un permanent, celles qu'on a retenues pour un objet parti, l'imprimé pour une carte ailleurs. |
| `etatCombat(P, o, etat)` | — |
| `correspondObjet(P, o, d, src, ctrl, base)` | Le cœur : un objet (ou un instantané) répond-il au descripteur, vu du joueur `ctrl` qui contrôle la source `src` ? |
| `correspond(P, o, d, src, ctrl)` | — |
| `correspondBase(P, o, d, src, ctrl)` | — |
| `joueurCorrespond(P, j, d, ctrl)` | Un joueur répond-il au descripteur ? |
| `defCorrespond(def, d)` | Une définition de sort répond-elle (déclencheurs « whenever you cast a noncreature spell ») ? |
| `ciblable(P, o, ctrl, couleurs, src)` | Linceul, défense talismanique, protection : un objet peut-il être ciblé par ce joueur, avec une source de ces couleurs ? La garde se paie au lancement (js/jeu/jeuLancer.js), elle… |
| `protectionsDe(o)` | Les couleurs dont un objet est protégé : imprimées, ou gagnées jusqu'à la fin du tour (`o.protTemp`, js/forge/regles/forgeEffetsG.js). |
| `protegeFiltre(P, o, src)` | La protection par filtre (« protection from artifacts ») : la source répond-elle à l'un des filtres de l'objet protégé ? |
| `repondProtection(P, v, src, de)` | La source répond-elle à ce filtre de protection ? `de` porte la protection : c'est lui qui a choisi le type, le nombre ou le joueur. |
| `ciblesLegales(P, slot, src, ctrl, couleurs)` | Les candidats légaux d'un emplacement de cible : des identifiants d'objets, ou `{j}` pour un joueur. |
| `cibleEncoreLegale(P, cand, slot, src, ctrl, couleurs)` | Une cible choisie l'est-elle encore à la résolution (règle 608.2b) ? |

## js/jeu/jeuMana.js

La réserve de mana, et le paiement automatique. *13 fonctions, 286 lignes, 16 Ko.*

| Fonction | Rôle |
|---|---|
| `identiteJoueur(P, j)` | Les couleurs de l'identité d'un joueur : celles de ses commandants. |
| `manaPermis(P, j, filtre, pour)` | Une source au mana restreint (« spend this mana only to cast creature spells ») sert-elle à payer ceci ? `pour` : `{sort}` ou `{capacite}` — sans lui, jamais : on ne sait pas ce qu'on paie. |
| `sourcesMana(P, j, pour)` | — |
| `couleursParmi(P, j, o, valid)` | Les couleurs parmi les permanents qu'on contrôle qui répondent au filtre, une lettre chacune — Bloom Tender. |
| `compteObjets(P, desc, src, j)` | Compter les objets du champ qui répondent à un descripteur, vus d'un joueur — « for each Elf you control ». |
| `planPaiement(P, j, cout, x, pour)` | Le plan d'un paiement : quelles sources activer, et pour quelle option. |
| `manaDispo(P, j)` | Ce qu'un joueur peut produire en tout : sa réserve et toutes ses sources. |
| `ajouteMana(P, j, lettres)` | — |
| `debite(pool, cout, x)` | — |
| `paieMana(P, j, cout, x, pour)` | Payer un coût en mana : activer les sources du plan, verser leur mana dans la réserve, puis en retirer le coût. |
| `activeSource(P, j, s, option, pour)` | Activer une source de mana : l'engager (ou la sacrifier, la payer en vie…) et verser son mana dans la réserve. |
| `videReserves(P)` | Les réserves se vident à la fin de chaque étape (règle 500.4). |
| `manaReflete(P, j, o, k)` | Le mana « reflété » : ce que les permanents désignés pourraient produire, une couleur par option ; l'incolore seulement pour un type. |

| Donnée | Rôle |
|---|---|
| `LETTRES_MANA` | — |
| `PREF_GEN` | Retirer un coût d'une réserve qui suffit : couleurs exigées, hybrides, puis le générique, pris d'abord dans l'incolore puis dans les couleurs les plus abondantes. |

## js/jeu/jeuManaChoix.js

Choisir quel mana de la réserve paie le générique. *2 fonctions, 48 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `manaAChoisir(P, j, cout, x)` | Ce que le générique laisse à choisir : les mana de la réserve, un par unité, ou `null` s'il n'y a rien à décider. |
| `choisitManaPaye(P, j, cout, x)` | La question : quel mana dépenser pour la part incolore du coût. |

| Donnée | Rôle |
|---|---|
| `NOMS_MANA_CHOIX` | — |

## js/jeu/jeuOpsA.js

Exécuter les opérations : références, dégâts, vie,. *11 fonctions, 233 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `sourceCtx(P, ctx)` | La source d'une capacité ou d'un sort, telle qu'elle est maintenant, ou telle qu'on l'a connue si elle est partie. |
| `passeOuPresent(P, id)` | Un objet tel qu'il était, si la résolution en cours l'a fait partir, sinon tel qu'il est. |
| `resous(P, ref, ctx, passe)` | Résoudre une référence en objets et en joueurs (`{j}`). |
| `joueursDe(P, ref, ctx)` | Les joueurs d'une référence, objets ramenés à leur contrôleur. |
| `valeur(P, q, ctx)` | La valeur d'une quantité. |
| `gagneVie(P, j, n)` | — |
| `infligeDegats(P, src, cible, n, combat)` | Infliger des dégâts : à un joueur, à une créature, à un planeswalker. |
| `loyauteApresDegats(P, o, reste)` | La loyauté qui reste à un planeswalker blessé ; Deification la retient (js/forge/cartes/forgeCommanderRestes.js). |
| `infligeUnePart(P, src, cible, n, combat)` | — |
| `choisitCartes(P, j, ids, n, texte, q = 'cartes', min)` | Choisir des cartes : une question au joueur, sauf quand le choix est forcé (autant de cartes que d'options, ou aucune). |
| `sacrifie(P, id)` | Sacrifier, c'est mettre au cimetière en le disant : « whenever you sacrifice » l'écoute. |

| Donnée | Rôle |
|---|---|
| `OPS` | — |

## js/jeu/jeuOpsB.js

Exécuter les opérations : jetons, marqueurs, pompes,. *4 fonctions, 207 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `entreeConditionnee(P, ctrl, o, ent)` | Ce que les conditions d'une entrée engagée disent, sur le champ d'à présent : vrai pour engagé, faux pour dégagé, `null` sans condition. |
| `metEnJeu(P, id, ctrl, opts = {})` | Un permanent arrive sur le champ, avec sa façon d'entrer : engagé, engagé sauf si, en payant de la vie, avec des marqueurs, et la loyauté d'un planeswalker. |
| `proposePaiement(P, op, ctx)` | Proposer à un joueur de payer pour empêcher une opération (« unless that player pays {1} »). |
| `executeOps(P, ops, ctx)` | Dérouler une liste d'opérations. |

| Donnée | Rôle |
|---|---|
| `PLAFOND_CHAMP` | Le plafond d'objets sur le champ : une boucle de jetons mal comprise ne doit pas faire tomber la page, elle fait finir la partie au plafond. |
| `TYPES_PERMANENTS` | — |

## js/jeu/jeuDeclencheurs.js

Des évènements aux capacités déclenchées. *7 fonctions, 152 lignes, 7.7 Ko.*

| Fonction | Rôle |
|---|---|
| `ecoute(def)` | Une définition a-t-elle une capacité déclenchée ou la prouesse ? Gardé sur la définition : le test se fait pour chaque permanent à chaque collecte. |
| `quiConvient(qui, j, ctrl)` | — |
| `rangDuSort(P, e, desc)` | Le rang d'un sort parmi ceux que son lanceur a lancés ce tour et qui répondent au même descripteur : « their first noncreature spell ». |
| `ecouteRepond(P, ec, e, s)` | Une écoute répond-elle à un évènement, pour la source `s` ? |
| `collecteDeclencheurs(P)` | Lire les évènements émis depuis la dernière collecte, et ranger en attente les capacités qu'ils déclenchent. |
| `sourcesHorsChamp(P)` | Les cartes qui écoutent hors du champ : depuis un cimetière, la zone de commandement (« eminence ») ou l'exil. |
| `declencheursDeLancement(P, item)` | Les déclencheurs de « when you cast ~ », qui écoutent un sort sur la pile et non un permanent : le lancement les range lui-même. |

| Donnée | Rôle |
|---|---|
| `CAP_PROUESSE` | La prouesse, écrite une fois comme une capacité déclenchée ordinaire. |

## js/jeu/jeuEtatsDeJeu.js

Les actions d'état, et un joueur qui perd. *4 fonctions, 109 lignes, 5.1 Ko.*

| Fonction | Rôle |
|---|---|
| `elimine(P, j, raison)` | Un joueur perd : il quitte la partie avec tout ce qu'il possède (règle 800.4a). |
| `enduranceLetale(P, o)` | Combien de blessures tuent une créature : son endurance, sauf Zilortha (js/forge/cartes/forgeRaresI.js). |
| `mortParCommandant(J)` | Le seuil est celui du format du joueur : vingt et une blessures en Commander, seize en Pauper Commander, aucun en Duel ni en Brawl. |
| `appliqueSBA(P)` | Les actions d'état, une passe. Rend vrai si quelque chose a changé. |

## js/jeu/jeuLancer.js

Ce qu'un joueur peut faire de sa priorité, et le faire. *13 fonctions, 291 lignes, 19 Ko.*

| Fonction | Rôle |
|---|---|
| `enPhasePrincipale(P, j)` | — |
| `estEphemere(def)` | — |
| `coutSort(P, j, o, depuis, imprime)` | Le coût total d'un sort : imprimé (ou flashback, ou présage, ou le coût `imprime` d'une variante), plus les taxes de tout le monde (Thalia), moins les réductions de son lanceur et… |
| `effetCiblable(P, j, src, effet, couleurs)` | Les emplacements de cible d'un effet ont-ils assez de candidats ? |
| `assezDeControleurs(P, sl, l)` | « Chacune d'un joueur différent » : le nombre de cibles possibles se compte en joueurs, pas en créatures. |
| `enTournante(P, sl, l)` | Les candidats en tournante d'un joueur à l'autre : la réponse par défaut (les premiers) respecte alors la restriction. |
| `coutAutrePossible(P, j, o, c)` | Le coût d'activation, hors mana, peut-il être payé ? |
| `actionsLegales(P, j)` | Les actions légales d'un joueur qui a la priorité. |
| `actionsPossibles(P, j)` | La passe rapide : hors de sa phase principale, un joueur qui n'a ni éphémère, ni flash, ni capacité activable n'a rien à décider, et on ne calcule même pas ses actions. |
| `choisitCibles(P, j, src, slots, couleurs, extra)` | Choisir les cibles d'un effet ; rend `null` si un emplacement obligatoire n'a pas assez de candidats. |
| `prepareEffets(P, j, src, effet, couleurs, extra)` | Les effets d'un sort ou d'une capacité, modes choisis et cibles prises. |
| `coutDeGarde(P, j, effets)` | La garde des permanents adverses ciblés s'ajoute au coût. |
| `restreintCibles(P, sl, l)` | « Targets with the same controller », « with different names », « one per player » : les cibles choisies qui enfreignent la restriction sont écartées, dans l'ordre du choix. |

| Donnée | Rôle |
|---|---|
| `PASSE` | — |

## js/jeu/jeuActions.js

Exécuter une action choisie à la priorité. *7 fonctions, 296 lignes, 17 Ko.*

| Fonction | Rôle |
|---|---|
| `paieAutre(P, j, o, c)` | Payer la part d'un coût qui n'est pas du mana : engager, sacrifier, défausser, payer de la vie, retirer des marqueurs. |
| `maxX(P, j, cout, pour)` | Le plus grand X qu'un joueur peut payer en plus d'un coût ; `pour` dit ce qu'on paie, sans quoi un mana restreint n'y compterait pas. |
| `coutColoreVise(P, j, o, effets, cout)` | Ce que les cibles prises ôtent au mana de couleur du sort : rien, tant qu'aucune carte ne le dit. |
| `lanceSort(P, j, a)` | Lancer un sort. Rend vrai s'il est allé sur la pile. |
| `activeCapacite(P, j, a)` | Activer une capacité, ou une capacité de loyauté. |
| `joueTerrain(P, j, a)` | Jouer un terrain : pas de pile, un par tour (règle 305). |
| `executeAction(P, j, a)` | Exécuter une action choisie. |

## js/jeu/jeuEquipe.js

Équiper. *1 fonctions, 28 lignes, 1.6 Ko.*

| Fonction | Rôle |
|---|---|
| `equipe(P, j, a)` | Équiper : une capacité à vitesse de rituel qui attache l'équipement. |

## js/jeu/jeuVariantes.js

Les autres façons de lancer et de payer. *12 fonctions, 234 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `coutComplet(c)` | Un coût ramené à `{mana, …}` : l'oracle range un coût en mana seul. |
| `autresCout(c)` | La part d'un coût qui n'est pas du mana, ou `null`. |
| `sommeMana(a, b)` | Deux coûts en mana, additionnés. |
| `fusionAutres(a, b)` | Deux parts non-mana réunies, ou `undefined` si elles se recouvrent : le moteur ne sait pas payer deux sacrifices différents d'un même coût. |
| `payableAvec(P, j, o, mana, x)` | Un coût en mana est-il payable, réductions comprises ? |
| `variantesSort(P, j, o, depuis)` | Les façons légales de lancer une carte d'où elle est : `[{variante, mana, autre}]`, la façon ordinaire en tête. |
| `varianteDe(P, j, o, depuis, v)` | Une variante choisie, retrouvée au moment de lancer. |
| `presage(P, j, a)` | Présager : exiler la carte face cachée pour {2}, pendant son tour. |
| `exhumeesFin(P)` | — |
| `suspendable(P, j, o, rituel)` | La suspension : payer et exiler la carte avec des marqueurs de temps ; à chaque entretien de son propriétaire, un marqueur part ; au dernier, elle se lance sans payer son coût, et une… |
| `suspend(P, j, a)` | — |
| `suspensionsEntretien(P)` | — |

| Donnée | Rôle |
|---|---|
| `MANA_DEUX` | — |
| `VARIANTE_ESSAYEE` | La façon de lancer dont on juge le coût : un mana peut ne payer que celle-là (js/forge/regles/forgeManaUsages.js). |
| `CAP_EVOCATION` | Un permanent évoqué est sacrifié en entrant : une capacité déclenchée, comme le dit la règle 702.74a. |
| `CAP_ECHO` | L'écho : au premier entretien de son contrôleur, payer ou sacrifier. |
| `CAP_FOLIE` | La folie : la carte défaussée attend en exil ; sa capacité propose de la lancer pour son coût de folie, sinon elle va au cimetière. |
| `CAP_SUSPENSION` | — |
| `CAP_CUMUL` | L'entretien cumulatif : à chaque entretien, un marqueur d'âge, puis payer le coût autant de fois qu'il y a de marqueurs, ou sacrifier. |

## js/jeu/jeuConvocation.js

Payer autrement qu'en mana. *6 fonctions, 89 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `convocables(P, j, o)` | Les créatures qu'on peut engager pour convoquer : pas celles qui produisent du mana, que le paiement compte déjà. |
| `moinsGenerique(c, n)` | — |
| `convoque(c, creatures)` | Un coût réduit par des créatures convoquées : chacune paie un mana de l'une de ses couleurs encore dû, sinon un générique (règle 702.51a). |
| `ordreConvocation(P, j, c, o)` | Les créatures à convoquer, les plus utiles d'abord : celles dont une couleur est due. |
| `reduit(o, c, creatures, m)` | Le coût après convocation des `n` premières créatures et exploration de `m` cartes. |
| `paieReductions(P, j, o, mana, x)` | Payer par convocation et exploration ce qu'il faut pour que le reste se paie en mana. |

## js/jeu/jeuVariantesB.js

Les façons de lancer, suite. *6 fonctions, 74 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `variantesEtendues(P, j, o, depuis, essaie)` | — |
| `lancableDuCimetiere(d, o, P)` | Une carte qui se lance du cimetière autrement que par flashback. |
| `secondeFendue(P)` | Split second : tant qu'il est sur la pile, personne ne lance ni n'active. |
| `exileApresResolution(item)` | Où va un sort résolu : l'exil pour le flashback et le jump-start, et pour le rebound s'il vient de la main. |
| `rebondsEntretien(P)` | Rebound : à l'entretien de son propriétaire, lancé gratuitement depuis l'exil. |
| `apresDash(P, o)` | Dash : la célérité, et le retour en main à l'étape de fin. |

## js/jeu/jeuCoutsB.js

Les morceaux de coût de plus. *6 fonctions, 98 lignes, 5.9 Ko.*

| Fonction | Rôle |
|---|---|
| `coutSpecial(c)` | Un coût porte-t-il l'un de ces morceaux ? Une capacité de mana qui en porte n'est pas une source gratuite (js/jeu/jeuMana.js). |
| `indicesPossibles(P, j, o, c)` | Les cartes du cimetière dont la valeur totale paie : toutes, ou celles que le coût nomme (The Capitoline Triad). |
| `marqueursRetirables(P, j, o, c)` | — |
| `coutAutrePossibleB(P, j, o, c)` | — |
| `exilesPourCout(P, j, o, c)` | Les cartes exilées que le coût peut renvoyer au cimetière : de son propre exil, ou, pour « a card exiled with ~ » et « a card an opponent owns », de l'exil de chacun. |
| `paieAutreB(P, j, o, c)` | — |

| Donnée | Rôle |
|---|---|
| `CHAMPS_COUTS_B` | — |

## js/jeu/jeuCoutsX.js

Les coûts dont la quantité est X, et ceux qui. *11 fonctions, 140 lignes, 7.2 Ko.*

| Fonction | Rôle |
|---|---|
| `valeurX(c, a, b)` | — |
| `aCoutX(c)` | Le coût porte-t-il une quantité à résoudre (X, ou « tous ») ? |
| `coutResolu(c, x, o)` | Le coût, X remplacé par `x`, « tous » par ce que porte la carte. |
| `maxXAutre(P, j, o, c)` | Le plus grand X qu'on peut payer de ce coût non-mana ; payer sa vie s'arrête avant de la perdre. |
| `choisitXAutre(P, j, o, c, max, source)` | Choisir X pour une capacité ou un sort dont le coût non-mana en porte un ; l'IA prend le plus grand, sauf pour sa vie, qu'elle ménage. |
| `coutAutrePossibleX(P, j, o, c)` | — |
| `paieAutreX(P, j, o, c)` | — |
| `gardeAutre(P, j, effets)` | La part non-mana de la garde des permanents adverses ciblés (« Ward—Discard a card », « Ward—Pay 3 life »), réunie, ou `null`. |
| `coutUnless(P, v, env)` | Le coût d'un « unless … pays » : `Y` (une SVar), `X` (la SVar, sinon le X du sort) valent un mana générique calculé ; X dans un morceau (« pay X life ») se résout de même. |
| `cumulEffet(P, ctx, s)` | L'entretien cumulatif qui se paie par un effet : du mana ajouté (il se dépense pendant l'entretien), ou la vie qu'un adversaire gagne — le premier après son contrôleur ; on peut refuser,… |
| `cumulAutre(P, ctx, s)` | L'entretien cumulatif payé en vie ou en sacrifices, autant de fois qu'il y a de marqueurs d'âge (js/jeu/jeuVariantes.js `OPS.cumul`). |

| Donnée | Rôle |
|---|---|
| `CHAMPS_X` | Les champs d'un coût qui peuvent valoir X : direct, ou `.n`. |

## js/jeu/jeuManaFiltres.js

Le mana qui coûte du mana : les filtres. *6 fonctions, 142 lignes, 7.2 Ko.*

| Fonction | Rôle |
|---|---|
| `aUnFiltre(d)` | Les permanents qu'on contrôle et qui portent un filtre, relevés une fois par définition. |
| `filtresMana(P, j, pour)` | Les filtres utilisables maintenant : `{id, cout, options, engage, renvoie}`. |
| `coutMoins(cout, produit, x)` | Le coût, X plié dans le générique, moins ce que produit un filtre : une lettre paie sa couleur, sinon un hybride qui la contient, sinon le générique ; le reste est perdu. |
| `planAvecFiltres(P, j, cout, x, pour, base)` | Le plan d'un paiement qui passe par un ou deux filtres, ou `null`. |
| `activeFiltre(P, j, s, option, sup)` | Activer un filtre : son coût hors mana, puis son mana dans la réserve. |
| `manaSortSansFiltres(depense, sup)` | Le mana qu'un sort a coûté, hors ce que ses filtres ont dépensé pour s'activer : le coût d'un filtre n'est pas du mana dépensé pour le sort. |

| Donnée | Rôle |
|---|---|
| `EXCLUS_MANA` | Ce que le solveur doit ignorer le temps d'un essai : le permanent dont le filtre est déjà pris pour payer. |

## js/jeu/jeuManaManuel.js

Engager son mana soi-même, et choisir sa couleur. *9 fonctions, 113 lignes, 5.6 Ko.*

| Fonction | Rôle |
|---|---|
| `paiementManuel(P, j)` | Ce joueur paie-t-il son mana à la main ? |
| `actionsManuelles(P, j)` | Les actions de mana d'un joueur au paiement manuel : chaque source, pour chacune de ses options. |
| `activeManaManuel(P, j, a)` | Engager une source pour la couleur choisie : son mana va dans la réserve. |
| `basculeReglage(P, j, a)` | Basculer entre le paiement automatique et le paiement manuel. |
| `actionsManaFiltre(P, j)` | Les capacités de mana payantes qu'on peut jouer maintenant. |
| `manaPayableSansSoi(P, j, f, o)` | — |
| `activeManaFiltre(P, j, a)` | Payer le coût sur la réserve, engager, verser le mana choisi. |
| `libelleManaOption(option)` | Une option de mana, en mots : « rouge », « rouge ×2 », « blanc + bleu ». |
| `choisitManaOption(P, j, options, source, prefere)` | Choisir ce que produit un effet de mana. `prefere` : l'indice que prend un joueur automatique, qui ne se pose pas la question. Rend l'option. |

| Donnée | Rôle |
|---|---|
| `NOMS_COULEURS_MANA` | — |

## js/jeu/jeuManaAutre.js

Les capacités de mana qu'on paie autrement qu'en mana. *5 fonctions, 83 lignes, 4.4 Ko.*

| Fonction | Rôle |
|---|---|
| `degageables(P, j, o, d)` | Les permanents engagés qu'un coût peut dégager : les siens, ou — quand le filtre le dit — ceux d'un adversaire (Benthic Explorers). |
| `manaSansSolveur(c)` | Cette capacité de mana a-t-elle un coût que le solveur ne sait pas payer ? |
| `actionsManaAutre(P, j)` | Les actions : chaque capacité de mana de ce genre qu'on peut payer maintenant. |
| `optionsManaAutre(k, n)` | Les options d'une quantité calculée : n manaux de n'importe quelle combinaison des lettres que la capacité offre. |
| `activeManaAutre(P, j, a)` | Payer, puis verser le mana. |

## js/jeu/jeuDurees.js

Ce qui dure : effets, déclencheurs retardés, retours. *11 fonctions, 162 lignes, 7.6 Ko.*

| Fonction | Rôle |
|---|---|
| `durees(P)` | Les listes de la partie, créées au premier besoin : une partie d'avant ce lot, reprise, n'en porte pas. |
| `poseEffet(P, e)` | Poser un effet. `fin` : 'tour', 'prochainTour', 'hote' ou null. |
| `finDuTour(P)` | Les effets et les déclencheurs retardés qui finissent au nettoyage. |
| `debutDuTour(P)` | Au début d'un tour : ce qui durait « jusqu'à votre prochain tour ». |
| `hotePart(P, id)` | Un hôte quitte le champ : les cartes exilées jusque-là reviennent sous le contrôle de leur propriétaire, et les effets qui duraient avec lui cessent (règle 610.3). |
| `suiviPart(P, id, depuis)` | Un objet qu'un effet suit quitte sa zone (`ExileOnMoved$`) : l'effet cesse. |
| `sourcesEffets(P)` | Les sources de déclencheurs qui ne sont pas des cartes : les effets. |
| `collecteRetardes(P, e)` | Les déclencheurs retardés qu'un évènement fait partir. |
| `capacitesDe(P, o)` | Les capacités d'un permanent en ce moment : les siennes, plus celles que des statiques lui accordent (« equipped creature has… »). |
| `detruitObjet(P, o, sansRegen)` | Détruire un permanent, sauf s'il se régénère : il s'engage, ses blessures partent, il quitte le combat (règle 701.15). |
| `defausseCarte(P, id, j)` | Défausser une carte : au cimetière, ou en exil pour une carte à folie, dont la capacité déclenchée propose alors de la lancer (règle 702.35). |

## js/jeu/jeuFaces.js

Les faces d'une carte, et les objets qui changent de. *14 fonctions, 150 lignes, 6.8 Ko.*

| Fonction | Rôle |
|---|---|
| `defFaceCachee(d)` | La face cachée : une créature 2/2 sans nom, sans couleur, sans capacité (règle 708.2) — avec la garde 2 d'un déguisement. |
| `defVariante(o, variante)` | La définition qu'une variante de lancement joue. |
| `variantesFaces(P, j, o, depuis, essaie)` | Les variantes qui tiennent aux faces : lancer la face arrière (modale, partagée, aventure) ou lancer face cachée. |
| `retournable(P, j, o)` | Retourner une créature face cachée : une action spéciale, sans la pile (règle 702.37e). |
| `retourne(P, j, a)` | — |
| `retourneFace(P, o)` | — |
| `faceArriere(P, o)` | La face que montre la carte une fois retournée, si elle peut l'être. |
| `transforme(P, o)` | Transformer une carte à deux faces : la face avant devient l'arrière, et inversement. |
| `ajouteLore(P, o, n)` | La saga : un marqueur de lore à son entrée et au début de chaque première phase principale de son contrôleur ; chaque marqueur déclenche son chapitre (règle 714). |
| `loreDebutPrincipale(P)` | — |
| `sagasFinies(P)` | Les sagas arrivées au bout, que plus aucun chapitre n'attend : elles sont sacrifiées (action d'état, règle 714.4). |
| `equipiers(P, j, o)` | L'équipage : engager des créatures dont la force totale atteint N ; le véhicule devient une créature jusqu'à la fin du tour (règle 702.122). |
| `equipagePossible(P, j, o, n)` | — |
| `paieEquipage(P, j, o, n)` | — |

| Donnée | Rôle |
|---|---|
| `MANA_TROIS` | — |

## js/jeu/jeuFacesB.js

Les faces, suite : jour et nuit, loups-garous,. *7 fonctions, 75 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `noteSortsDuTour(P)` | Les sorts du tour qui s'achève, notés avant que `tour()` ne les efface. |
| `estJourNuit(o)` | — |
| `jourNuitDebut(P)` | Au début d'un tour : la nuit tombe, ou le jour revient, et les permanents jour/nuit prennent la face qui convient. |
| `accordeJourNuit(P)` | Chaque permanent jour/nuit montre la face du moment. |
| `jourNuitEntree(P, o)` | Un permanent jour/nuit qui entre : le jour s'il n'y avait ni jour ni nuit, et la face de la nuit s'il fait nuit. |
| `defFusionnee(d)` | Fuse : les deux moitiés d'une carte partagée, lancées ensemble. |
| `defPrototype(d)` | Prototype : la carte lancée pour un coût moindre, plus petite, de la couleur de ce coût. |

## js/jeu/jeuPermis.js

Jouer une carte depuis une autre zone. *9 fonctions, 103 lignes, 5 Ko.*

| Fonction | Rôle |
|---|---|
| `statiquesPermis(P)` | Les statiques de permission en jeu, relevées une fois par version. |
| `dansZonesForge(o, zones)` | — |
| `clePermis(x)` | La clé de la limite d'une permission : celle de sa source — et, quand la source en porte plusieurs avec leur `MayPlayText$` (Muldrotha : un terrain, et un permanent de chaque type), la… |
| `joueurDuPermis(P, x, o, j)` | Qui peut se servir d'une permission : son contrôleur, ou — `MayPlayPlayer$` — le propriétaire de la carte (Suspend // Aggression : « its owner may play it »), ou le joueur dont c'est le… |
| `permisDeJouer(P, j, o)` | La permission qui laisse `j` jouer `o` depuis sa zone : `{src, s}`, ou `null`. |
| `cartesPermises(P, j)` | Les cartes qu'un joueur peut jouer d'ailleurs que sa main : l'exil de tous (une carte adverse exilée par un de ses permanents), son cimetière, le dessus de sa bibliothèque. |
| `coutPermis(P, j, o, depuis, x)` | Le coût d'un sort joué avec une permission. |
| `autrePermis(d, x)` | La part non-mana d'un sort joué avec une permission : son coût additionnel, et celui que la permission ajoute (« by removing six counters »). |
| `permisUtilise(P, j, o)` | Une permission « une fois par tour » a servi. |

## js/jeu/jeuPrepare.js

Lancer le sort d'une créature préparée. *2 fonctions, 38 lignes, 1.8 Ko.*

| Fonction | Rôle |
|---|---|
| `actionsPrepare(P, j, rituel)` | Les copies que `j` peut lancer de ses créatures préparées. |
| `lancePrepare(P, j, a)` | — |

## js/jeu/jeuPile.js

La priorité, la pile, la résolution. *5 fonctions, 162 lignes, 9.5 Ko.*

| Fonction | Rôle |
|---|---|
| `retireDeLaPile(P, id)` | — |
| `prepareDeclencheur(P, t)` | Une capacité déclenchée en attente devient un élément de pile : ses modes, ses cibles. |
| `stabilise(P)` | Stabiliser avant une priorité (règle 117.5). |
| `resoudre(P, item)` | Résoudre un élément de pile (règle 608). Les cibles sont revérifiées ; un sort dont toutes les cibles sont devenues illégales est contrecarré par la règle. |
| `priorite(P)` | Un tour de priorité, jusqu'à ce que tous passent sur une pile vide. |

| Donnée | Rôle |
|---|---|
| `PLAFOND_ACTIONS` | Le plafond d'actions par tour : une boucle que l'IA ne saurait pas arrêter fait finir la partie, nulle, plutôt que figer la page. |

## js/jeu/jeuCombat.js

Attaquants, bloqueurs, dégâts de combat. *16 fonctions, 283 lignes, 16 Ko.*

| Fonction | Rôle |
|---|---|
| `peutAttaquer(P, o)` | — |
| `peutBloquer(P, b, a)` | — |
| `emetParDefenseur(P, j)` | « Whenever you attack a player » se juge joueur par joueur : deux adversaires attaqués, deux déclenchements, chacun ne voyant que ses attaquants. |
| `declareAttaquants(P)` | Déclarer les attaquants (règle 508). Rend leur nombre. |
| `defenseurIncite(P, o, defenseurs, def)` | Le défenseur qu'une créature incitée doit viser : un joueur autre que celui qui l'incite (701.15b), qu'elle peut attaquer sans taxe ; à défaut d'un tel joueur, `def` reste. |
| `paieTaxesAttaque(P, j, choisis)` | La taxe d'attaque (Ghostly Prison) : l'attaquant la paie en une fois, ou les attaquants taxés restent chez eux — les plus chers d'abord, tant que le total dépasse ce qu'il peut payer. |
| `defenseurDe(P, def)` | Le joueur que vise un attaquant, directement ou par son planeswalker. |
| `declareBloqueurs(P)` | Déclarer les bloqueurs (règle 509), défenseur par défenseur. |
| `initiativeEnJeu(P)` | Y a-t-il une étape de dégâts d'initiative ? |
| `frappe(P, o, passe, avecInitiative)` | Une créature frappe-t-elle dans cette passe ? |
| `repartitionAuto(P, a, bs, force)` | La répartition la plus utile : des blessures mortelles à chaque bloqueur, du plus fragile au plus solide, le reste au défenseur s'il piétine. |
| `mortelPour(P, a, b)` | Ce qu'il faut de blessures pour tuer ce bloqueur : une seule au contact. |
| `repartition(P, a, bs, force, cible)` | Répartir les dégâts d'un attaquant bloqué : c'est son contrôleur qui choisit, bloqueur par bloqueur, sans ordre d'assignation. |
| `forceDeCombat(P, o)` | Doran : une créature peut infliger ses dégâts de combat selon son endurance. |
| `degatsCombat(P, passe)` | Les dégâts de combat d'une passe (règle 510) : tout est assigné, puis infligé d'un coup. |
| `finCombat(P)` | La fin du combat ; les copies de myriad partent en exil. |

## js/jeu/jeuRepartition.js

Répartir des blessures : celui qui les inflige décide. *2 fonctions, 46 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `repartitDegats(P, j, srcNom, total, parts, x = {})` | Les parts d'un total, une question par cible sauf la dernière. |
| `nomCibleDegats(P, c)` | Le nom qu'on montre d'une cible de blessures : un joueur ou une créature. |

## js/jeu/jeuSeries.js

Chaque joueur, à la fin de son tour. *2 fonctions, 42 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `capaciteDeMana(P, j)` | Ce que les sources d'un joueur donneraient, toutes dégagées : en fin de tour la plupart sont engagées, et ne diraient rien. |
| `noteSerie(P)` | — |

| Donnée | Rôle |
|---|---|
| `ETATS_SERIE` | Les états lus sur le champ, puis les flux lus dans `J.stats`. |
| `FLUX_SERIE` | — |
| `MESURES_SERIE` | — |

## js/jeu/jeuBilan.js

Ce qu'une partie de la table retient d'elle-même. *3 fonctions, 41 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `noteBilan(P)` | — |
| `carteLaPlusForte(P, j)` | La carte d'un joueur qui a infligé le plus de blessures, ses exemplaires et ses jetons de même nom réunis. |
| `bilanDe(P)` | Le bilan d'une partie finie, tel qu'il part vers chaque joueur ; `null` si elle ne l'est pas, ou si une erreur l'a arrêtée. |

## js/jeu/jeuTour.js

Les étapes d'un tour. *6 fonctions, 138 lignes, 5.9 Ko.*

| Fonction | Rôle |
|---|---|
| `degagement(P)` | Le dégagement : les permanents du joueur actif se dégagent, ses créatures cessent d'avoir le mal d'invocation (règle 302.6). |
| `nettoyage(P)` | Le nettoyage : défausse jusqu'à sept, blessures retirées, fin des effets « jusqu'à la fin du tour » (règle 514). |
| `etape(P, e)` | Une étape. |
| `notePrincipale(P)` | Ce que les statistiques relèvent au début de chaque phase principale : le mana que le joueur aurait pu produire, et ses terrains au quatrième tour — de quoi dire un manque ou un… |
| `tour(P)` | Un tour entier. |
| `suiteDuTour(P)` | Les étapes du tour, de celle où l'on est jusqu'à la dernière : le tour les déroule toutes, la reprise d'une copie repart de la sienne (js/jeu/jeuCopie.js). |

| Donnée | Rôle |
|---|---|
| `ETAPES` | — |

## js/jeu/jeuPartie.js

Une partie, du mélange à la fin. *4 fonctions, 79 lignes, 3.1 Ko.*

| Fonction | Rôle |
|---|---|
| `mulligans(P)` | Les mulligans, joueur par joueur dans l'ordre du tour. |
| `partie(P)` | La partie entière : le générateur que le pilote déroule. |
| `suiteDesTours(P)` | Les tours qui suivent celui qui s'achève, jusqu'à la fin ou au plafond : la partie les enchaîne, la reprise d'une copie aussi (js/jeu/jeuCopie.js). |
| `cloturePartie(P)` | Ce que la fin d'une partie retient. |

## js/jeu/jeuPilote.js

Dérouler une partie, question après question. *6 fonctions, 99 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `creePartie(cfg)` | Une partie prête à dérouler. |
| `valideReponse(q, r)` | Une réponse est-elle recevable ? Sinon on retient le défaut de la question, et on le dit dans le journal. |
| `reponseRecevable(q, r)` | Ce qui ne va pas dans la réponse d'un humain, en une phrase, ou rien. |
| `avance(h, agents, budgetMs, horloge)` | Dérouler une partie. `agents[j]` répond pour le joueur j : `{humain, repond(P, q)}`. Rend `finie`, `attente` (un humain doit répondre), `pause` (budget épuisé) ou `erreur`. `horloge` est… |
| `repondre(h, agents, r, budgetMs, horloge)` | Répondre à la question en attente (lot 2), puis reprendre. |
| `joueJusquauBout(cfg, agents)` | Jouer une partie jusqu'au bout d'une traite (tests, rejeu). |

## js/jeu/jeuCopie.js

Copier une partie, et la reprendre. *7 fonctions, 118 lignes, 5.2 Ko.*

| Fonction | Rôle |
|---|---|
| `estDefinition(x)` | Une définition se reconnaît à ses types, ses capacités et ses statiques. |
| `marqueDefinition(d)` | — |
| `copiePartie(P)` | Une copie profonde de l'état, qui garde les références partagées et partage les définitions. |
| `pointDeReprise(P, q)` | Le point de reprise d'une question, ou `null` si elle n'en est pas un. |
| `reprise(P, point)` | Le moteur repris d'une copie, au point dit, jusqu'à la fin. |
| `memeQuestion(a, b)` | La reprise repose-t-elle bien la question d'origine ? |
| `essaieCoup(P, q, reponse, horizon, agents)` | Essayer une réponse sur une copie : copier, reprendre, répondre `reponse` à la question `q`, puis laisser jouer `agents` jusqu'à ce que `horizon` (une question et la copie) dise… |

| Donnée | Rôle |
|---|---|
| `PARTIES_DEF` | Tout ce qu'une définition contient, marqué une fois pour toutes. |

## js/jeu/jeuVue.js

Ce qu'un joueur voit de la partie. *10 fonctions, 181 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `ficheVue(def)` | La fiche d'affichage d'une carte : ce qu'un humain lit sur elle. |
| `autreFaceDeJeu(P, o, cartes)` | L'autre face d'une carte à deux faces — verso d'une carte transformable ou modale, aventure, ou recto quand c'est le verso qui est montré —, nommée, et sa fiche jointe à la vue : la… |
| `objetVue(P, o, cartes)` | Un permanent tel qu'on le voit : ses caractéristiques du moment, son état, sa place dans le combat. |
| `carteVue(P, id, cartes)` | Une carte d'une zone publique, ou de sa propre main. |
| `libelleRef(P, c)` | Le libellé d'une cible ou d'un joueur. |
| `refPublique(P, c)` | — |
| `vue(P, j)` | La vue du joueur `j`. |
| `suffixeLancer(P, o, a)` | Ce qu'ajoute au nom d'un sort la façon de le lancer : la zone d'où il part, puis la variante. |
| `libelleAction(P, a)` | Le libellé d'une action de priorité, en message codé : l'hôte le calcule, chaque joueur le lit dans sa langue. |
| `questionPourUI(P, q)` | Une question telle qu'un humain la reçoit : des libellés, des références, des bornes — et rien de ce que le moteur garde pour lui (définitions, opérations, descripteurs). |

| Donnée | Rôle |
|---|---|
| `ZONES_PUBLIQUES` | Une cible ou une source qu'on peut montrer du doigt : un joueur, ou un objet d'une zone publique. |
| `NOMS_VARIANTES` | Les façons de lancer qui se nomment d'un mot. |

## js/jeu/jeuPileExplique.js

Dire ce qui est sur la pile, et ce qui se résout. *7 fonctions, 99 lignes, 5.6 Ko.*

| Fonction | Rôle |
|---|---|
| `texteCourt(txt, max = 420)` | Un texte de carte lisible d'une ligne : les retours à la ligne se lisent « // » dans les définitions. |
| `descriptionPile(P, it)` | Un élément de pile tel qu'on le décrit à un humain. |
| `resolvantDe(P)` | — |
| `agissantDe(P)` | — |
| `enAgissant(g, decrit)` | — |
| `decritObjet(o, j, genre, texte)` | — |
| `contexteQuestion(P, q)` | À quoi se rapporte une question de choix : la carte et ce qu'elle fait. |

| Donnée | Rôle |
|---|---|
| `GENRES_PILE` | Le genre d'un élément de pile, en message codé : la vue part chez chaque joueur. |
| `RESOLVANTS` | Le temps d'une résolution, l'élément est noté ici : les questions s'y rapportent. |
| `AGISSANTS` | Ce qu'on fait avant que ce soit sur la pile : lancer un sort (modes, cibles, X, coûts à choisir), activer une capacité, mettre un déclencheur en pile (ses cibles). |

## js/jeu/jeuArrets.js

Quand demander à un joueur humain. *2 fonctions, 33 lignes, 1.6 Ko.*

| Fonction | Rôle |
|---|---|
| `arretsParDefaut()` | Les arrêts de départ : mes deux phases principales et le moment où les bloqueurs sont posés ; chez les autres, leurs attaquants déclarés, leurs bloqueurs, leur fin de tour. |
| `doitDemander(P, j, q, A)` | Faut-il poser cette question de priorité au joueur ? `A.passeJusqua` : le numéro du tour où il a demandé « passer jusqu'à mon tour » ; il tombe de lui-même au début de son tour suivant. |

## js/forge/lecture/forgeValide.js

Le langage de filtres de Forge. *13 fonctions, 312 lignes, 20 Ko.*

| Fonction | Rôle |
|---|---|
| `forgeFiltre(txt)` | Compiler un filtre : un tableau d'alternatives `{tete, props}`. |
| `famillesFiltre(txt)` | Les propriétés d'un filtre, pour la couverture : `filtre:YouCtrl`… Les propriétés à seuil (`powerGE3`) et à mot-clé (`withFlying`) se rangent sous leur famille. |
| `sousTypeProbable(p)` | — |
| `familleProp(p)` | — |
| `teteConnue(t)` | — |
| `compareForge(v, op, n)` | — |
| `aQualite(c, mot)` | Un objet, une carte ou un instantané a-t-il ce type, ce sous-type, cette couleur ou ce supertype ? |
| `teteObjet(t, c, o)` | — |
| `propObjet(P, o, c, p, src, ctrl, env)` | Une propriété d'objet. `env` porte la face et le contexte de la résolution en cours, pour `IsRemembered`, `TargetedPlayerCtrl` et les seuils écrits en SVar (`cmcLEX`). |
| `ciblesJoueurs(env)` | Les joueurs ciblés par la capacité en cours, ou par celle qu'elle suit. |
| `forgeValideObjet(P, o, valid, src, ctrl, env, base)` | Un objet répond-il à un filtre Forge ? |
| `ciblesObjets(P, env)` | Les objets que la capacité en cours a ciblés (`TargetedCard.Self`, Maelstrom Pulse). |
| `forgeValideJoueur(P, j, valid, ctrl, env)` | Un joueur répond-il à un filtre Forge ? |

| Donnée | Rôle |
|---|---|
| `FORGE_TYPES_CARTE` | — |
| `FORGE_COULEURS` | — |
| `FORGE_SUPERS` | — |
| `FORGE_TETES_JOUEUR` | — |
| `FORGE_FILTRES` | — |
| `SOUSTYPES_NON_CREATURE` | Les sous-types qui ne sont pas des types de créature : un changelin ne les a pas. |
| `FORGE_PROPS` | Les propriétés que ce fichier sait juger : les autres ne laissent rien passer. |
| `FORGE_PAS_SOUSTYPES` | Des mots en capitale qui ne sont pas des sous-types : lus comme tels, ils ne laisseraient rien passer ; ils restent inconnus. |
| `SOUSTYPES_COMPOSES` | Les sous-types qui ne s'écrivent pas en un mot simple : un trait d'union (Assembly-Worker) ou une espace (Time Lord). |

## js/forge/lecture/forgeDescripteurs.js

Ce que les filtres de Forge deviennent pour. *4 fonctions, 80 lignes, 6.1 Ko.*

| Fonction | Rôle |
|---|---|
| `forgeValideDef(def, valid, ctrl, lanceur, id, P = null, source = null, depuis = null, env = null)` | Une définition — un sort lancé, une carte qu'on réduit — répond-elle ? La partie (`P`) n'est donnée que par qui en a besoin : un filtre qui regarde les commandants (« shares a creature… |
| `genreMarqueur(t)` | Le genre de marqueur de Forge (`P1P1`) dans le vocabulaire du moteur. |
| `descForge(valid, zone, sort)` | Un descripteur d'emplacement de cible, lu dans `ValidTgts$` et `TgtZone$`. |
| `emplacementForge(t, face)` | Un emplacement de cible d'une table de Forge : son descripteur, son nombre de cibles, et les restrictions entre elles. |

| Donnée | Rôle |
|---|---|
| `ZONES_FORGE` | — |

## js/forge/lecture/forgeExpr.js

Les quantités de Forge. *9 fonctions, 190 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `forgeNombre(P, v, env)` | Une quantité : un entier, `X`, ou une SVar. |
| `mathForge(n, op, k)` | Appliquer l'opération qui suit une expression. |
| `objetsZone(P, zone)` | Les objets d'une zone, chez tous les joueurs. |
| `caracForge(P, o, quoi)` | Une caractéristique d'un objet, telle que Forge la nomme. |
| `cibleForge(P, env, parent)` | Le premier objet ciblé par la capacité en cours, ou par celle qu'elle suit. |
| `objetEvt(P, ctx)` | L'objet de l'évènement déclencheur. |
| `agregeForge(P, l, agg)` | Le total d'une liste d'objets : leur nombre, ou la somme d'une caractéristique (`$CardPower`), ou le nombre de types de carte qu'ils réunissent (`$CardTypes`, Tarmogoyf). |
| `cartesRetenues(P, memo)` | Combien de cartes sont retenues : une créature sacrifiée l'est parfois deux fois, telle qu'on l'a vue sur le champ et telle qu'elle repose au cimetière (Gluttonous Hellkite). |
| `forgeExpression(P, expr, env, prof)` | Une expression de SVar. |

| Donnée | Rôle |
|---|---|
| `FORGE_MATHS` | L'opérande est un nombre, le nom d'une SVar (`SVar$X/Times.Y`), ou une expression entière (`…/Minus.Remembered$Amount`). |

## js/forge/lecture/forgeExprB.js

Les expressions de Forge, suite : la mémoire, les. *7 fonctions, 166 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `caracEtendue(P, o, q, env)` | Une caractéristique de plus que `caracForge()` : les marqueurs, et « répond-il au filtre » (1 ou 0). |
| `quantiteJoueur(P, j, q)` | La taille de main ou de cimetière, la vie d'un joueur désigné. |
| `exprEtendue(P, tete, q, env)` | — |
| `devotion(P, j, lettres)` | La dévotion : les symboles de ces couleurs dans les coûts des permanents qu'on contrôle, hybrides compris. |
| `siAlors(P, q, vrai, env)` | « a.b » : `a` si la condition tient, `b` sinon. |
| `compteDuTour(P, q, env)` | — |
| `compteJoueurs(P, tete, q, env)` | Le plus grand (ou le plus petit) d'un compte, joueur par joueur : « the greatest number of lands an opponent controls ». |

| Donnée | Rôle |
|---|---|
| `COULEURS_FORGE_LETTRE` | — |

## js/forge/lecture/forgeDefini.js

Ce que `Defined$` désigne. *8 fonctions, 183 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `ciblesForge(P, env, parent)` | Les cibles prises par l'emplacement de la capacité en cours, ou de celle qu'elle suit. |
| `ciblesDeLaChaine(P, env)` | « Destroy target artifact, target creature, target enchantment, and target land » : quatre emplacements, puis un effet qui les nomme tous d'un mot. |
| `joueurDe(x, proprio)` | Le contrôleur d'un objet, ou le joueur lui-même. |
| `uniquesJ(liste)` | — |
| `sourcePartie(P, src, env)` | « Return ~ to its owner's hand » dit par une source qui a quitté le champ depuis (`Origin$ Graveyard`) : la carte, là où elle est tombée du champ, non son dernier instantané, qu'on ne… |
| `forgeDefinis(P, val, env)` | Résoudre une valeur de `Defined$`. Plusieurs se joignent par ` & `. |
| `joueursForge(P, t, env, cle = 'Defined')` | Les joueurs d'une capacité : ceux qu'elle cible, sinon ceux que `Defined$` nomme, sinon son contrôleur. |
| `objetsForge(P, t, env, defaut = 'Self')` | Les objets d'une capacité : ceux qu'elle cible, sinon ceux que `Defined$` nomme, sinon sa source. |

| Donnée | Rôle |
|---|---|
| `FORGE_DEFINIS` | — |
| `DEFINIS_AVANT_CIBLE` | — |

## js/forge/lecture/forgeDesignations.js

Ce que Forge désigne encore : des joueurs. *5 fonctions, 117 lignes, 7.7 Ko.*

| Fonction | Rôle |
|---|---|
| `definisEtendus(P, v, env)` | Les désignations de plus. Rend `[]` si la valeur est inconnue. |
| `cartesChoisies(P, env)` | Les cartes choisies : celles qu'un effet a gardées en naissant (js/forge/regles/forgeRemplacementsC.js), sinon celles de la source. |
| `marqueursJoueur(J, g)` | Les marqueurs d'un joueur autres que l'énergie et le poison : expérience, rad, ticket… (js/forge/regles/forgeEffetsB.js, `PutCounter`). |
| `exprDesignations(P, tete, q, env)` | Les comptes de plus, après ceux de js/forge/lecture/forgeExprB.js. |
| `proprieteDesignee(P, o, p)` | Les propriétés de plus des filtres (js/forge/lecture/forgeValide.js). |

## js/forge/regles/forgeCout.js

Lire un coût de Forge. *3 fonctions, 156 lignes, 9.5 Ko.*

| Fonction | Rôle |
|---|---|
| `manaForge(morceaux)` | Le mana d'un coût de Forge : `2 W W`, `X R`, `W/U`, `2/W`, `W/P`, `C`. |
| `estManaForge(m)` | — |
| `coutForge(txt)` | Lire un coût. Rend `{cout, loyaute}` — `loyaute` : le changement de loyauté d'une capacité de planeswalker, un nombre ou `'X'`. |

| Donnée | Rôle |
|---|---|
| `COUTS_B` | Les morceaux de coût de plus (js/jeu/jeuCoutsB.js les paie). |
| `X_COUTS_B` | Les morceaux de COUTS_B qui savent une quantité X. |

## js/forge/regles/forgeEffetsA.js

Exécuter une capacité de Forge : le registre, et les. *8 fonctions, 261 lignes, 17 Ko.*

| Fonction | Rôle |
|---|---|
| `forgeEffet(api, params, gen, ia, opts = {})` | — |
| `seuilForge(P, v, cmp, env)` | Un seuil de Forge : `GE1`, `EQ0`, `LTX`. |
| `conditionForge(P, t, env)` | Les conditions d'une table : `Condition*`, `CheckSVar`, `IsPresent`, `PlayerTurn`. |
| `zoneForge(z)` | Une zone de destination de Forge, dans le vocabulaire du moteur. |
| `deplaceForge(P, o, dest, env, opts = {})` | Déplacer un objet où Forge le dit. Rend le nouvel identifiant. |
| `dansOrigine(o, origine)` | Les objets d'une zone d'origine (`Battlefield,Graveyard`, `Any`). |
| `nombreIA(v)` | Le nombre qu'une table annonce, pour l'IA : un entier, ou X. |
| `quiIA(t, op)` | À qui une table profite ou nuit, pour l'IA. |

| Donnée | Rôle |
|---|---|
| `FORGE_API` | — |
| `FORGE_CONDITIONS` | — |

## js/forge/regles/forgeChaque.js

« Search for a Forest card and a Plains card ». *2 fonctions, 26 lignes, 1.1 Ko.*

| Fonction | Rôle |
|---|---|
| `chaqueFiltres(ct)` | Les filtres d'un « EACH A & B », ou rien. |
| `choisitChacun(P, qui, ids, filtres, env)` | Une carte par filtre, dans l'ordre, parmi `ids`. |

## js/forge/forgeExecute.js

La porte des effets de Forge : `executeForge()`. *6 fonctions, 173 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `questionPayer(cout)` | La question d'un coût qu'on offre de payer. |
| `paieUnlessForge(P, t, env)` | « Unless … pays » : rend vrai si le payeur a payé. |
| `memoireForge(P, ctx, src)` | La mémoire de la carte source : les objets et les joueurs retenus. |
| `retiensForge(ctx, x)` | — |
| `executeForge(P, op, ctx)` | La porte : une table de Forge, résolue. |
| `cibleOuDefinis(P, t, env)` | Les objets qu'un effet touche : ses cibles, ou ce que `Defined$` désigne, ou — pour un effet de masse — ce qui répond à `ValidCards$`. |

| Donnée | Rôle |
|---|---|
| `RETENIR_APRES` | Les paramètres qui retiennent ce que l'effet a fait, jugés après lui. |

## js/forge/regles/forgeEffetsB.js

Les effets de Forge : regarder la bibliothèque,. *7 fonctions, 268 lignes, 18 Ko.*

| Fonction | Rôle |
|---|---|
| `fouilleForge(P, t, env, j)` | Fouiller le dessus d'une bibliothèque : en prendre, renvoyer le reste. |
| `regardeForge(P, j, n, cimetiere)` | Regarder le dessus et en envoyer une part dessous (regard) ou au cimetière (surveillance). |
| `sourceDegats(P, t, env)` | La source des dégâts : `DamageSource$`, sinon la source de la capacité. |
| `letalPour(P, c)` | Ce qu'il faut pour tuer la cible : l'endurance moins les blessures déjà marquées, ou la loyauté. |
| `infligeAvecExces(P, t, env, src, c, n)` | Infliger, et noter ce qui dépasse le létal : `ExcessSVar$ Excess` pose la somme dans la variable que lira `ConditionCheckSVar$ Excess` (« if excess damage was dealt this way »). |
| `detruitForge(P, objets, sansRegeneration)` | Détruire : l'indestructible reste. |
| `creeJetonsForge(P, defs, n0, qui, engage, env, retenir)` | Créer des jetons, d'après leurs scripts (`TokenScript$ b_2_2_zombie`). |

## js/forge/regles/forgeEffetsC.js

Les effets de Forge : pompes, engagements, mana,. *6 fonctions, 219 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `motsForge(kw)` | Les mots-clés d'un `KW$ Flying & Trample`, en bits. |
| `bonusIA(v)` | Un `+3` ou un `-X` de Forge, pour l'IA. |
| `pompeForge(P, objets, t, env)` | Poser un bonus sur des objets du champ. |
| `optionsMana(produit, montant)` | Les options d'un `Produced$` : `G`, `C`, `Combo W U`, `Any`, `W W`. |
| `multiensembles(l, k)` | Les façons de tirer k éléments de l, répétitions permises, sans compter l'ordre. |
| `combinaisons(l, k)` | — |

| Donnée | Rôle |
|---|---|
| `KW_SANS_DEGAGER` | « HIDDEN This card doesn't untap during your next untap step. |
| `KW_DOIT_ETRE_BLOQUE` | « HIDDEN CARDNAME must be blocked if able. |
| `CACHES_DU_TOUR` | Les autres mots-clés cachés qu'une pompe pose pour la durée : des interdictions et des obligations de combat, que `car()` et `bloqueursImposes()` lisent dans le bonus. |

## js/forge/regles/forgeEffetsD.js

Les effets de Forge qui durent : régénération,. *8 fonctions, 213 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `statiqueForge(face, t, jetons)` | Une statique de Forge, prête pour le moteur — avec les capacités qu'elle accorde, construites d'avance. |
| `capacitesAccordees(P, o)` | Les capacités que les statiques en jeu accordent à cet objet. |
| `regenere(P, objets)` | La régénération : un bouclier, jusqu'au nettoyage (js/jeu/jeuDurees.js `detruitObjet()`). |
| `zonesDe(v)` | « Graveyard,Exile » : les zones que l'objet suivi ne doit pas quitter ; `null` si l'une est inconnue ou s'il n'y en a pas. |
| `finAnimation(t)` | La fin d'une animation : jamais, au prochain tour de son auteur, avec son hôte, sinon au nettoyage. |
| `animeForge(P, objets, t, env)` | — |
| `accordeAnimation(t, op)` | Les capacités, déclencheurs et statiques qu'une animation accorde, compilés une fois ; une seule qu'on ne sait pas jouer refuse le tout. |
| `animationTenable(t, op)` | Ce qu'une animation sait tenir : une durée connue, des couleurs nommées. |

| Donnée | Rôle |
|---|---|
| `FORGE_DUREES` | Les durées qu'un effet de Forge sait tenir, dans le vocabulaire du moteur ; une autre rend la table injouable. |
| `PARAMS_ANIME` | — |

## js/forge/regles/forgeEffetsE.js

Les effets de Forge : la bibliothèque et ce qu'on. *1 fonctions, 154 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `lanceDepuisEffet(P, j, o, gratuit, mana)` | Lancer une carte depuis un effet (cascade, « cast it without paying its mana cost »), ou jouer un terrain si l'on a encore droit à un terrain ce tour. |

## js/forge/motsCles/forgeBatailles.js

Les batailles (Siege) : points de défense,. *4 fonctions, 63 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `protecteurDeBataille(P, o)` | L'adversaire qui protège la bataille : le premier vivant après son contrôleur. |
| `poseDefense(P, o)` | À l'entrée : les marqueurs défense, et celui qui protège. |
| `bataillesAttaquables(P, j)` | Les batailles que `j` peut attaquer : celles qu'il contrôle. |
| `vaincBataille(P, id)` | — |

| Donnée | Rôle |
|---|---|
| `CAP_DEFAITE` | Vaincue : exil, puis la face arrière se lance gratuitement. |

## js/forge/lecture/forgeChoix.js

Les choix de Forge : une couleur, un type, une. *7 fonctions, 199 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `choixDe(P, src)` | La mémoire des choix d'une carte. |
| `choisitUn(P, j, options, texte, prefere, source)` | Poser une question à choix unique. Rend l'indice choisi. |
| `couleursFrequentes(P, joueurs)` | Les couleurs des cartes d'un ou de plusieurs joueurs, la plus fréquente d'abord : ce que l'IA choisit, chez elle ou chez l'adversaire. |
| `typesFrequents(P, j)` | Les types de créature les plus fréquents chez un joueur. |
| `majuscule(s)` | — |
| `entreeForgeMotCle(def, face, jetons, reste)` | « As ~ enters, choose… », « you may have ~ enter as a copy… » : l'effet se joue au moment où l'objet arrive, avant que quiconque le voie (js/jeu/jeuOpsB.js `metEnJeu()`). |
| `effetsEntree(P, no)` | Jouer les effets d'entrée d'un objet qui vient d'arriver. |

| Donnée | Rôle |
|---|---|
| `NOMS_COULEURS` | Des messages codés : la question part chez un joueur qui la lit dans sa langue. |

## js/forge/regles/forgeCopies.js

Les copies de Forge : un jeton copie d'un. *4 fonctions, 139 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `defCopie(def, t, capaciteCopie)` | La définition d'une copie, avec ce que l'effet ajoute : des types (et « Legendary »), des mots-clés, une force, un nom (`NewName$`), une couleur (`SetColor$`), des types de créature qui… |
| `aCopier(P, t, env)` | Ce qu'on copie : la cible, sinon ce qu'on choisit parmi `Choices`. |
| `copieSort(P, j, o, it, nouvelles)` | Une copie d'un sort de la pile, avec de nouvelles cibles si l'on veut : la copie de Twincast, celles de la tempête. |
| `copiesFin(P)` | Les jetons copiés « jusqu'à la fin du tour » partent à l'étape de fin. |

## js/forge/regles/forgeTraine.js

La traîne : des mots-clés et des effets moins. *3 fonctions, 108 lignes, 5.5 Ko.*

| Fonction | Rôle |
|---|---|
| `declencheurSynthetique(def, face, jetons, nom, table, effet)` | Un déclencheur synthétique : une face prolongée d'une SVar, puis `declencheurForge()` comme pour une ligne `T:`. |
| `motCleTraine(def, k, face, jetons, tete, reste)` | Un mot-clé de la traîne. Rend `null` s'il n'en est pas un. |
| `apresExilCascade()` | Ce qui se glisse entre le dernier exil et le choix de lancer (Averna, js/forge/regles/forgeCombatMots.js). |

## js/forge/regles/forgeEffetsF.js

Les paramètres de plus des effets courants. *4 fonctions, 225 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `etendEffet(api, params, avant, apres)` | Envelopper un effet : `avant(P, t, env)` peut rendre une table changée, `apres(P, t, env, touches, nouveaux)` reçoit les objets visés avant l'effet et les objets entrés pendant. |
| `finEtapeForge(objets, v, cond, j)` | « At the beginning of the next end step, sacrifice / exile it » : le départ que js/forge/regles/forgeCopies.js `copiesFin()` joue à l'étape de fin. |
| `conditionFinEtape(P, t, env)` | « … unless you have the city's blessing » (`AtEOTCondition$ Y`) : la SVar se juge à l'étape de fin, avec la face, le contrôleur et la source de l'effet qui a posé le départ. |
| `entreAttaquant(P, o, env)` | Entrer « tapped and attacking » : dans le combat en cours, contre le défenseur de la source si elle attaque, sinon le premier adversaire. |

## js/forge/regles/forgeCopiesB.js

Des copies de plus (lot F81). *0 fonctions, 43 lignes, 2.2 Ko.*

## js/forge/regles/forgeCopiesC.js

Des copies de plus, III (lot F89). *0 fonctions, 66 lignes, 4.1 Ko.*

| Donnée | Rôle |
|---|---|
| `PARAMS_AJOUTS_COPIE` | — |

## js/forge/regles/forgeEffetsG.js

Les mécaniques de partie de Forge. *10 fonctions, 291 lignes, 20 Ko.*

| Fonction | Rôle |
|---|---|
| `sousEffets(op, noms)` | Compiler les sous-capacités qu'une table nomme ; refuser s'il en est une qu'on ne sait pas jouer, ou qui cible. |
| `joueSous(P, env, nom)` | Une sous-capacité qui n'a pas de cible à elle lit celle de son parent : « that player discards that card » (Nightsnare) vise le joueur que la capacité d'avant a visé. |
| `varsDe(ctx)` | — |
| `tranchesDe(v)` | `1-9:DBA,10-19:DBB,20:DBC` : la sous-capacité de la tranche tirée. |
| `monarqueFin(P)` | Le monarque pioche à son étape de fin (js/jeu/jeuTour.js). |
| `gainsProtection(t)` | Ce que la protection gagnée sait lire : des couleurs, nommées ou au choix ; pas encore « protection from artifacts ». |
| `typeProtege(c)` | « Protection from artifacts » (Tower of the Magistrate) : un type de carte, jugé comme un filtre sur la source. |
| `goadActif(P, o)` | — |
| `couleursProtection(P, t, env)` | Les couleurs d'une protection gagnée : nommées (`Gains$ Red,Blue`), ou une au choix — l'IA prend celle que l'adversaire joue le plus. |
| `manifeste(P, j, id)` | Manifester : le dessus de la bibliothèque, face cachée, en 2/2. |

| Donnée | Rôle |
|---|---|
| `PROFONDEUR_SOUS` | — |

## js/forge/regles/forgeDephasage.js

Le phasing : hors du champ sans le quitter. *3 fonctions, 38 lignes, 2 Ko.*

| Fonction | Rôle |
|---|---|
| `dephase(P, o)` | Un permanent sort avec ce qui lui est attaché, sauf si une statique le retient (js/forge/regles/forgeStatiquesObjets.js). |
| `dephaseTous(P, l)` | — |
| `phasesEntrent(P)` | — |

## js/forge/regles/forgeEffetsH.js

Les marqueurs qu'on double ou déplace, le nom. *8 fonctions, 265 lignes, 17 Ko.*

| Fonction | Rôle |
|---|---|
| `surChampForge(P, l)` | Les objets du champ qu'un effet touche, sans les joueurs. |
| `genresMarqueurs(P, o, type, j, src)` | Les genres de marqueurs qu'un effet déplace ou retire : un genre nommé, tous (`All`), ou un au choix (`Any`) — l'IA prend le plus nombreux. |
| `nomsDesignables(P, j, valid)` | Les noms qu'on peut désigner : ceux des cartes de la partie qui répondent au filtre — le moteur ne connaît pas d'autres cartes. |
| `detenu(P, o)` | — |
| `attaquantImpose(P, b, atts)` | L'attaquant qu'une créature doit bloquer si elle le peut : celui qu'un effet lui a imposé, sinon — « blocks each combat if able » — le premier qu'elle peut bloquer. |
| `defJetonCreature(nom, sousType, f, e, couleurs)` | Un jeton créature simple, fait par le moteur plutôt que lu d'un script. |
| `memeCible(a, b)` | —— Détourner un sort ——————————————————————————————————————————— |
| `ajoutePhase(P, t, n)` | « After this main phase, there is an additional combat phase followed by an additional main phase » : les étapes s'insèrent dans la file du tour (js/jeu/jeuTour.js `tour()`), après la… |

| Donnée | Rôle |
|---|---|
| `MARQUEURS_GENANTS` | Des marqueurs qui gênent celui qui les porte : on les retire chez soi, on les ajoute chez l'adversaire. |
| `ETAPES_COMBAT` | —— Une phase de plus ——————————————————————————————————————————— |
| `PHASES_FORGE` | — |
| `ETAPES_FORGE` | — |
| `FINS_DE_PHASE` | — |

## js/forge/regles/forgeEntrees.js

Ce qui se passe en entrant, et qui le décide. *10 fonctions, 172 lignes, 9.7 Ko.*

| Fonction | Rôle |
|---|---|
| `entreeAutres(def, effet, valid, optionnel)` | Un remplacement d'entrée pour les autres, porté par la définition. |
| `entreesAutres(P, no)` | Jouer, sur l'objet qui vient d'entrer, les remplacements que portent les autres permanents. |
| `entreeJeton(P, o)` | Un jeton entre comme une carte : la copie d'un Clone choisit son modèle, celle d'une créature à marqueurs les reçoit, et ce que les autres permanents font à ce qui entre lui est fait. |
| `entreeSoiForge(def, face, r)` | `R:Event$ Moved \| ValidCard$ Card.Self \| Destination$ Battlefield \| ReplaceWith$ …` dont la chaîne ne fait que préparer l'entrée : un effet d'entrée comme ceux de `K:ETBReplacement`. |
| `payeAvantForge(def, face, w)` | « If CARDNAME would enter, sacrifice a Forest instead. |
| `payeAvantEntree(P, id, j, pa)` | Payer avant d'entrer : rend faux si l'on ne peut, ou ne veut, pas — la carte va alors au cimetière (js/jeu/jeuOpsB.js `metEnJeu()`). |
| `conditionEntree(P, cond, no, j)` | Les conditions d'un marqueur d'entrée qu'aucune table ne dit autrement : Adamant (trois manas d'une couleur dépensés), Revolt (un permanent qu'on contrôlait a quitté le champ ce tour). |
| `candidatsDuControleur(P, sl, cands, src, j, extra, choix)` | « Target instant or sorcery card in that player's graveyard » : les candidats d'un emplacement dont le contrôleur est désigné par le déclencheur (`TargetsWithDefinedController$… |
| `restreintValeurTotale(P, max, l)` | « Any number of target creature cards with total mana value 6 or less » : les cibles prises dans l'ordre, tant que le total tient. |
| `avecDefinisEnPlus(P, t, env, l)` | « This creature and the targets » : `ThisDefinedAndTgts$ Self` ajoute la désignée aux cibles (js/forge/lecture/forgeDefini.js `objetsForge()`). |

| Donnée | Rôle |
|---|---|
| `API_ENTREE` | Ce qu'un effet d'entrée peut faire sans décider si la carte entre : choisir, poser des marqueurs, s'engager, s'animer, payer de la vie. |

## js/forge/regles/forgeDurees.js

Ce qui dure sur un objet, et les attributs. *7 fonctions, 151 lignes, 8.5 Ko.*

| Fonction | Rôle |
|---|---|
| `finForge(t, env)` | La durée d'un effet sur un objet : `{fin, …}` à fondre dans l'entrée de `o.mods` ou `o.anime`, ou `null` pour une durée qu'on ne sait pas tenir. |
| `dureeTenable(t)` | — |
| `leveDureesObjets(P, finit)` | Lever les modifications d'objets dont la durée finit. |
| `hotePartObjets(P, id)` | Le départ d'un hôte : ce qui durait avec lui, et le contrôle pris « for as long as you control CARDNAME » qui revient. |
| `restaureClones(P)` | Le clone d'un tour (« becomes a copy … until end of turn ») redevient lui-même au nettoyage. |
| `estPasDeDegagement(t, op)` | — |
| `motCleSelle(def, reste)` | Saddle N : engager d'autres créatures de force totale N ou plus, à la vitesse d'un rituel ; la monture est enfourchée jusqu'à la fin du tour. |

## js/forge/regles/forgeRemplacementsC.js

Les dégâts remplacés. *12 fonctions, 211 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `chaineDegats(face, nom)` | Lire la chaîne d'un remplacement de dégâts. |
| `formeRemplacementC(face, r)` | La forme d'un remplacement de dégâts, lue par js/forge/regles/forgeRemplacements.js `formeRemplacement()`. |
| `remplacementDegatsVaut(P, x, src, c, n, combat)` | Un remplacement qui s'applique à ces dégâts-ci. |
| `degatsRemplaces(P, src, cible, n, combat)` | Les parts de dégâts après les remplacements : `[[cible, n], …]`. |
| `appliqueRemplacementDegats(P, x, src, p, combat, file)` | — |
| `bouclierDegats(P, h, nom, env)` | Ce qu'un bouclier prévient encore. « Prevent the next N damage » posé par un effet (`ShieldAmount` de `Number$N`) s'use ; un montant calculé (Temple Altisaur) se recalcule à chaque fois. |
| `useBouclier(P, h, b, q)` | — |
| `cibleDetournee(P, h, v, env)` | À qui vont les dégâts détournés : un joueur en jeu, ou un permanent. |
| `finEffet(P, e)` | — |
| `ctxRemplacement(h, src, cible, n)` | Le contexte de la chaîne qui suit : `ReplacedTarget`, `ReplacedSource` et `ReplaceCount$DamageAmount` y lisent l'évènement remplacé. |
| `suiteRemplacement(P, ops, ctx)` | —— La chaîne qui suit, un instant plus tard ———————————————————————— |
| `joueSuitesRemplacement(P)` | Une chaîne qui en relance une autre sans fin s'arrête à dix niveaux : garde-fou, la règle ne le demande pas. |

| Donnée | Rôle |
|---|---|
| `CHAINES_DEGATS` | Les chaînes compilées, par face et par nom : la tête, et ce qui suit. |

## js/jeu/jeuPioche.js

La pioche remplacée, Dredge, Miracle. *7 fonctions, 128 lignes, 6.8 Ko.*

| Fonction | Rôle |
|---|---|
| `chainePioche(face, nom)` | La chaîne qui remplace une pioche, compilée une fois. |
| `formePioche(face, r)` | La forme d'un remplacement de pioche, lue par js/forge/regles/forgeRemplacements.js `formeRemplacement()`. |
| `pioche(P, j, n)` | Piocher N cartes, une à une, sous les remplacements. |
| `piocheRemplacee(P, j)` | Un remplacement de pioche qui vaut : joué à la place, et rend vrai. |
| `dragage(P, j)` | Dredge N : au lieu de piocher, meuler N et reprendre la carte. |
| `miracle(P, j, id)` | Miracle : la carte se lance pour son coût de miracle, par la voie des lancements depuis un effet (`o.lanceEffet`, js/jeu/jeuVariantes.js). |
| `motClePioche(def, tete, reste)` | Les mots-clés de la pioche, lus par js/forge/motsCles/forgeMotsCles.js `motCleForge()`. |

| Donnée | Rôle |
|---|---|
| `CHAINES_PIOCHE` | — |

## js/forge/regles/forgeDeclencheurs.js

Quand une capacité déclenchée de Forge se. *11 fonctions, 159 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `dansPhases(P, v)` | — |
| `phasesForge(t)` | « At the beginning of your next main phase » : `Phase$ Main1,Main2`, l'une ou l'autre. |
| `phaseConnue(t)` | — |
| `forgeMode(mode, params, juge)` | — |
| `objetZone(P, e)` | L'objet dont parle un évènement de zone : l'instantané s'il quitte le champ, le nouvel objet sinon. |
| `valideOuRien(P, o, v, s, env)` | — |
| `joueurOuRien(P, j, v, s, env)` | — |
| `joueurDeCarte(j, v, ctrl)` | Ce que « Card.YouOwn » veut dire d'une pioche ou d'une défausse, dont l'évènement ne nomme que le joueur. |
| `attaqueVise(P, valid, d, s, env)` | « Whenever a creature attacks you or a planeswalker you control » : ce qui est attaqué, joueur ou permanent, répond-il au filtre ? |
| `ciblesDuSort(P, id)` | Les cibles d'un sort encore sur la pile. |
| `forgeDeclenche(P, ec, e, s)` | Une écoute de Forge répond-elle à un évènement, pour la source `s` ? La zone d'où l'on écoute est le champ — ou, pour qui vient de le quitter, l'instantané qui regarde son propre départ. |

| Donnée | Rôle |
|---|---|
| `FORGE_PHASES` | — |
| `FORGE_ETAPES` | « Activate only during your upkeep », « only during combat » : l'étape en cours tombe-t-elle dans l'une des plages `A->B` ? |
| `FORGE_MODES` | — |
| `FORGE_PARAMS_DECL` | Les paramètres que `forgeDeclenche()` juge pour tous les modes. |

## js/forge/regles/forgeDeclencheursB.js

Les déclencheurs de Forge, suite : engager,. *6 fonctions, 132 lignes, 8.7 Ko.*

| Fonction | Rôle |
|---|---|
| `defenseurDeclare(P, d, v, s, env)` | Le défenseur d'une attaque répond-il à `AttackedTarget$` ? |
| `attaquantsDeclares(P, t, e, s, env)` | — |
| `sourceCiblante(P, e, v, s, env)` | « Becomes the target of a spell or ability an opponent controls » : la source se juge comme un sort (`Spell`) ou comme un sort ou une capacité (`SpellAbility`), puis par ses propriétés. |
| `capaciteActivee(v, e, s)` | « Whenever you activate an ability that isn't a mana ability » : le moteur n'émet pas l'activation d'une capacité de mana. |
| `marqueurPose(P, t, e, s, env)` | — |
| `declencheursEtat(P)` | — |

| Donnée | Rôle |
|---|---|
| `MODES_PAR_LOT` | Les modes « one or more » : une seule fois pour un lot d'évènements, c'est-à-dire par collecte (js/jeu/jeuDeclencheurs.js). |

## js/forge/regles/forgeStatiques.js

Les capacités statiques de Forge. *16 fonctions, 276 lignes, 18 Ko.*

| Fonction | Rôle |
|---|---|
| `typesForge(txt)` | `Creature,Elemental` ou `Swamp & Forest` → types et sous-types du moteur. |
| `supersForge(txt)` | `Legendary`, `Snow` → les supertypes du moteur, que `typesForge` prend pour des sous-types. |
| `couleursMots(txt)` | `Red`, `Black & Green`, `Colorless` → des couleurs du moteur. |
| `statiqueTenable(t)` | Les valeurs qu'on sait tenir dans une statique. |
| `forgeStatique(mode, params, f)` | — |
| `envStatique(src, s)` | Le contexte d'une statique : sa source en est le seul repère. |
| `envCout(src, s)` | Le contexte d'une statique qui fixe un coût : le coût se calcule hors des couches, si bien que rien n'oblige à juger sur les caractéristiques imprimées. |
| `viseForge(P, src, s, o, cle)` | La statique vise-t-elle cet objet, et ses conditions tiennent-elles ? |
| `parcourtStatiques(P, o, r, interdits)` | Parcourir les statiques de Forge pour un objet : les interdictions, ou tout le reste. |
| `releveVide()` | — |
| `interditsForgeSur(P, o)` | Ce que les statiques interdisent à un objet : attaquer, bloquer, être bloqué. |
| `statiquesForgeSur(P, o)` | Ce que les statiques de Forge font à un objet : bonus, mots-clés, force fixée. |
| `zoneDeLancement(o)` | D'où l'on lance ce sort : la zone où il est, ou celle d'où il est venu sur la pile (« spells you cast from exile cost {1} less »). |
| `coutsForge(P, j, o)` | Les réductions et les hausses de coût de Forge pour un sort que `j` lance : `[plus, moins]`. |
| `reductionParCibles(P, j, o, effets)` | « This spell costs {2} less to cast if it targets a creature you control » : la réduction se juge une fois les cibles prises (js/jeu/jeuActions.js `lanceSort()`). |
| `reductionPossible(P, j, o)` | La plus grande réduction selon la cible qu'un sort peut espérer : une cible qui la donne est en jeu. |

| Donnée | Rôle |
|---|---|
| `FORGE_STATIQUES` | — |
| `CACHES_TENUS` | Les mots-clés cachés que le moteur tient : des interdictions. |
| `MODES_INTERDITS` | Les interdictions, que `car()` pose une fois la force connue. |

## js/forge/regles/forgeInterdits.js

Ce que les statiques de Forge interdisent,. *35 fonctions, 317 lignes, 19 Ko.*

| Fonction | Rôle |
|---|---|
| `statiquesMode(P, mode)` | Les statiques de Forge en jeu d'un mode, relevées une fois par version. |
| `statiqueQui(P, mode, f, o)` | Parcourir les statiques d'un mode dont la condition tient : rend la première pour laquelle `f` est vraie. |
| `joueurStatique(P, j, v, src, env)` | — |
| `objetOuRien(P, o, v, src, env)` | — |
| `zoneOuRien(v, zone)` | — |
| `sortInterdit(P, j, o, depuis, d)` | Un sort que `j` ne peut pas lancer depuis `depuis` (Rule of Law, « your opponents can't cast spells during your turn »). |
| `flashAccorde(P, j, o, d)` | « You may cast creature spells as though they had flash ». |
| `flashPossible(P, j)` | Quelqu'un peut-il recevoir le flash d'une statique, d'un permanent ou d'une carte de sa main ? Le raccourci de la passe rapide (js/jeu/jeuLancer.js `actionsPossibles()`) le demande. |
| `capaciteVisee(v, k)` | La capacité `k` de `o` répond-elle au filtre `ValidSA` d'une statique ? `Activated`, `Activated.!ManaAbility`, `Activated.!Loyalty`. |
| `activationInterdite(P, j, o, k)` | Null Rod, Pithing Needle, Arrest : la capacité ne s'active pas. |
| `doitAttaquer(P, o)` | —— Le combat ————————————————————————————————————————————————— |
| `doitBloquer(P, o)` | — |
| `defenseurAttaque(P, o)` | — |
| `degatsParEndurance(P, o)` | — |
| `bornesBlocage(P, a)` | Le nombre de bloqueurs permis contre un attaquant : `{min, max}`. |
| `defenseurVise(P, def, v, src, env)` | Le défenseur visé par une attaque répond-il à `Target$` (« can't attack you or planeswalkers you control ») ? |
| `proprieteDefenseur(P, d, prop, o)` | — |
| `attaquePermise(P, o, def)` | `o` peut-il attaquer ce défenseur (`{j}` ou `{pw}`) ? |
| `taxeAttaque(P, o, def)` | La taxe d'attaque (Ghostly Prison, Propaganda) : le mana générique que coûte `o` attaquant ce défenseur. |
| `vieBloquee(P, j)` | —— Vie, dégâts, cibles ————————————————————————————————————————— |
| `preventionInterdite(P, s, combat)` | — |
| `cibleInterdite(P, o, s, ctrl)` | « ~ can't be the target of spells your opponents control » : une statique qui interdit à cette source de cibler cet objet. |
| `saInterdit(v, s)` | `ValidSA$ Spell,Activated` : chaque forme compte. |
| `mouvementEvt(P, e)` | Le mouvement que décrit un évènement, pour `Origin$`, `Destination$` et `ValidCause$`. |
| `declenchementsEnPlus(P, s, cap, e)` | Panharmonicon : combien de fois de plus la capacité `cap` de `s` se déclenche pour l'évènement `e`. |
| `statiquesJoueur(P, j, cle)` | Les statiques `Continuous` qui visent ce joueur (`Affected$ You`). |
| `tailleMainMax(P, j)` | La taille maximale de la main au nettoyage (Reliquary Tower). |
| `terrainsParTour(P, j)` | Le nombre de terrains que `j` peut jouer ce tour (Exploration, Azusa). |
| `sansDegatsDeCombat(P, o)` | —— Combat et dégagement, suite (lot F24) ———————————————————————— |
| `commeNonBloque(P, o)` | — |
| `sansRegenerationStat(P, o)` | — |
| `terrainsInterdits(P, j)` | Plus aucun terrain : seule une statique sans `ValidCard$` ni `Origin$` ferme tout ; les autres se jugent terrain par terrain. |
| `terrainInterdit(P, j, o, depuis)` | Ce terrain-là, joué d'où il est (« can't play land cards from graveyards », Cornered Market). |
| `degageAussi(P)` | Seedborn Muse : ses permanents se dégagent au dégagement des autres. |
| `goadStatique(P, o)` | Une statique qui incite (« enchanted creature is goaded »). |

| Donnée | Rôle |
|---|---|
| `DEFENSEUR_PROPRIETE` | « … unless defending player controls an Island » : une propriété du joueur qui défend, jugée pour l'attaquant. |
| `MODES_ECOUTE` | Le mode de Forge d'une écoute, pour `ValidMode$`. |
| `ZONES_LANCEMENT` | — |

## js/jeu/jeuCouches.js

Ce qu'une statique fait devenir un permanent : son. *5 fonctions, 121 lignes, 7.2 Ko.*

| Fonction | Rôle |
|---|---|
| `statiquesCouches(P)` | Les statiques qui font une couche, relevées une fois par version. |
| `typesCouche(P, src, v)` | Les types qu'ajoute une statique : `Creature & Artifact`, `ChosenType`, `AllCreatureTypes` (tous les types de créature, comme le changelin). |
| `couchesStatiques(P)` | Une passe : ce que chaque permanent doit être selon les statiques, posé s'il diffère de ce qu'il est. |
| `sansCapacites(o)` | Un permanent qui a perdu toutes ses capacités (« loses all abilities »), ou un terrain dont les types de terrain sont remplacés (Blood Moon) : il perd celles de son texte (règle 305.7). |
| `capacitesTerrain(o)` | Un terrain dont une statique change les types de terrain (Urborg, Blood Moon, Spreading Seas) : ses capacités de mana suivent ses types, les intrinsèques des types de base (règle 305.6). |

| Donnée | Rôle |
|---|---|
| `TYPES_TERRAIN` | Les types de terrain que les statiques retirent avec `RemoveLandTypes`. |
| `SOUSTYPES_ARTEFACT` | Les sous-types d'artefact, que `RemoveArtifactTypes` retire. |

## js/forge/regles/forgeStatiquesB.js

Les statiques hors du champ. *18 fonctions, 222 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `zoneChamp(t)` | La statique touche-t-elle le champ ? `All` et une liste qui le nomme : oui, et seulement lui — simplification annoncée, le reste des zones est ignoré. |
| `horsChampTenable(t)` | Une statique qui n'accorde que des mots-clés hors du champ, tous lus. |
| `texteCoutForge(c)` | Le coût de mana d'une carte écrit comme Forge l'écrit (`2 U U`). |
| `motNormalise(k, cout)` | « Flashback » sans coût, `CardManaCost` : le coût de mana de la carte. |
| `defEssai()` | — |
| `motAccordable(k)` | Le mot-clé se lit-il ? Essayé sur une définition factice. |
| `defAvecMots(base, mots)` | — |
| `statiquesAccord(P)` | Les statiques qui accordent un mot-clé hors du champ, une fois par version. |
| `statiquePourLancer(s)` | « Les sorts que tu lances » s'écrit souvent `Card.YouCtrl+wasCast` : jugée sur la carte qu'on s'apprête à lancer, cette part tient d'avance. |
| `couchesHorsChamp(P)` | La passe : chaque carte visée reçoit sa définition augmentée, chaque carte qui ne l'est plus retrouve la sienne. |
| `couleursStatique(P, src, v)` | `All`, la couleur choisie, ou des couleurs nommées. |
| `variantesOptionnelles(P, j, o, depuis, essaie)` | « As an additional cost to cast this spell, you may collect evidence 6 » : une façon de lancer de plus, et la condition `OptionalCost` que l'effet lit (js/jeu/jeuPile.js pose… |
| `optionnelTenable(t)` | — |
| `exertTenable(t)` | « You may exert CARDNAME as it attacks. When you do, … » : il ne se dégagera pas à son prochain dégagement, et la capacité réflexe monte sur la pile. |
| `exertsAttaque(P, j, choisis)` | — |
| `hausseTenable(t)` | « As an additional cost to cast this spell, waterbend {5} / sacrifice a creature » : la statique de la carte devient une part de son coût, posée à la construction… |
| `hausseDeCout(def)` | — |
| `coutEquipement(P, j, o)` | Le coût d'équipement, réduit par « equip abilities you activate cost {1} less » (`ValidSpell$ Activated.Equip`). |

| Donnée | Rôle |
|---|---|
| `ZONES_ACCORD` | Ce que « AffectedZone » désigne hors du champ : pour « Stack » (« les sorts que tu lances »), les cartes qu'on pourrait lancer. |
| `CLES_ACCORD` | — |
| `DEFS_ACCORDEES` | Une définition augmentée de mots-clés, une fois par définition et par liste : les copies d'une même carte la partagent. |
| `MOTS_SUR_PILE` | Ce qui compte encore une fois le sort sur la pile, au moment où il blesse. |

## js/forge/regles/forgeRemplacements.js

Les remplacements de Forge (`R:`). *10 fonctions, 182 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `formeRemplacement(face, r)` | Les formes connues, chacune avec ce qu'elle lit. |
| `remplacementsEnJeu(P)` | Les remplacements en jeu, relevés une fois par version de l'état : ceux des permanents du champ. |
| `envRemplacement(src, x)` | — |
| `destinationRemplacee(P, o, depuis, vers)` | « If ~ would be put into a graveyard, exile it instead » : la zone où l'objet va vraiment. |
| `exilsApplicables(P, o, depuis)` | Les remplacements « au lieu du cimetière » qui valent pour cet objet, d'où il part. |
| `entreeEngageeParAutre(P, d, ctrl, o)` | Un permanent qui entre sous le coup d'un « enters tapped » d'un autre permanent : jugé sur sa définition et sur qui le contrôlera. |
| `degagementEmpeche(P, o)` | « ~ doesn't untap during your untap step ». |
| `incontrecarrable(P, o)` | « ~ can't be countered », ou « creature spells you control can't be countered ». |
| `degatsApresPrevention(P, src, cible, n, combat)` | La prévention : les dégâts qu'un remplacement empêche, et les boucliers « prevent the next N damage » posés sur un objet ou un joueur. |
| `quantiteRemplacee(P, evenement, n, quoi)` | Le nombre qu'un évènement devient sous les remplacements de quantité : `quoi` est `{genre, o, src, j, cible, combat, def}` selon l'évènement. |

## js/forge/regles/forgeEntreesB.js

« Ce sort entre avec des marqueurs de plus ». *1 fonctions, 46 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `entreAvecPrevu(P, id)` | Ce que ce sort recevra en entrant : `[{genre, n}]` des marqueurs, ou `{engage: true}`, à lever avant que `deplace()` ne referme l'effet. |

## js/forge/regles/forgeEntreesC.js

Deux façons d'entrer que le moteur ne lisait pas. *0 fonctions, 45 lignes, 3 Ko.*

## js/forge/regles/forgeRemplacementsB.js

Les remplacements de Forge, suite, et. *4 fonctions, 49 lignes, 3.1 Ko.*

| Fonction | Rôle |
|---|---|
| `formeRemplacementB(r)` | Les formes de plus, lues par js/forge/regles/forgeRemplacements.js `formeRemplacement()`. |
| `nePeutPerdre(P, j, raison)` | Un joueur que rien ne fait perdre pour cette raison. |
| `etapeSautee(P, e)` | Une étape que le joueur actif saute (pioche, dégagement). |
| `flashbackAccorde(P, o)` | Le flashback accordé jusqu'à la fin du tour (« target instant card in your graveyard gains flashback ») : une marque sur la carte, que js/jeu/jeuVariantesB.js `lancableDuCimetiere()` lit. |

## js/forge/motsCles/forgePaliers.js

Les paliers : Station, classes, Rooms, vitesse. *6 fonctions, 161 lignes, 9 Ko.*

| Fonction | Rôle |
|---|---|
| `motClePalier(def, tete, reste, face, jetons)` | Les mots-clés des paliers, lus par js/forge/motsCles/forgeMotsCles.js `motCleForge()`. |
| `niveauForge(def, reste, face, jetons)` | `K:Class:N:coût:AddTrigger$ … \| AddStaticAbility$ …` : la capacité de monter au niveau N, et ce que ce niveau accorde, gardé par la condition « ce permanent est au niveau N ou plus ». |
| `palierInterdit(o, k)` | Une capacité de palier ne s'active qu'au niveau d'avant (js/forge/regles/forgeInterdits.js `activationInterdite()`). |
| `portesRoom(def)` | Une Room : chaque moitié porte la capacité de déverrouiller l'autre, à la vitesse d'un rituel. |
| `defRoomOuverte(k)` | Les deux portes ouvertes : une définition qui les réunit, gardée sur la carte. |
| `vitesseMonte(P, e)` | Une perte de vie d'un adversaire pendant ton tour : ta vitesse monte, une fois par tour, jusqu'à 4 (js/jeu/jeuHistorique.js `noteHistorique()`). |

## js/forge/motsCles/forgeMotsCles.js

Les mots-clés de Forge (`K:`). *4 fonctions, 231 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `cycleForge(def, face, jetons, cout, type)` | Le cycle : défausser la carte depuis la main, pour piocher — ou, pour un cycle de type (`TypeCycling:Plains:2`), chercher une carte de ce type. |
| `manaSeul(txt)` | Un coût de mot-clé en mana seul (évocation, écho, présage). |
| `protectionFiltre(tete, reste)` | Le filtre d'une protection qui n'est pas de couleur, ou `'couleurs'` pour « from each color », ou `null`. |
| `motCleForge(def, k, face, jetons)` | Verser un mot-clé dans une définition. Rend vrai s'il est compris. |

| Donnée | Rôle |
|---|---|
| `FORGE_MOTS_PARAMETRES` | — |
| `PROTECTIONS_MOTS` | — |

## js/forge/motsCles/forgeMotsClesB.js

Les mots-clés des permanents, suite. *5 fonctions, 170 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `synthese(def, face, jetons, nom, table, effet, svars)` | Un déclencheur synthétique, avec les SVars dont son effet a besoin. |
| `activeeSynthese(def, face, jetons, table)` | Une capacité activée synthétique (level up, outlast). |
| `marqueursEntree(def, n, genre)` | — |
| `motCleTraineB(def, k, face, jetons, tete, reste)` | — |
| `jetonSimple(P, j, nom, sousType, f, e, couleurs, mots)` | Un jeton de Forge écrit à la main : une créature d'un type, d'une force, de couleurs et de mots-clés donnés. |

| Donnée | Rôle |
|---|---|
| `MEURT` | — |
| `ENTRE` | — |
| `ENTRETIEN` | — |

## js/forge/motsCles/forgeMotsClesC.js

Les mots-clés de lancement, suite. *14 fonctions, 219 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `motCleLancement(def, k, face, jetons, tete, reste)` | Un mot-clé de lancement. Rend `null` s'il n'en est pas un. |
| `defEnlacee(d)` | Un sort modal lancé avec entwine : tous ses modes. |
| `variantesLancement(P, j, o, depuis, essaie)` | Les variantes de ce fichier, pour `variantesSort()`. |
| `foisVariante(v, nom)` | Le nombre de fois qu'une variante répétable a été payée. |
| `variantesExilLancement(P, j, o, essaie)` | Lancée depuis l'exil après plot ou warp : gratuitement, ou à son coût, à partir du tour suivant. |
| `exilLancable(P, o, rituel)` | Une carte de l'exil que plot ou warp laissent lancer ; un sort comploté ne se lance qu'à la vitesse d'un rituel. |
| `declencheursDeVariante(P, item)` | Replicate et casualty : « when you cast this spell, copy it » — une capacité déclenchée, comme la tempête. |
| `capArrivee(texte, op)` | —— À l'arrivée : ce que la variante ajoute au permanent ————————— |
| `apresVariante(P, o, v)` | Blitz : la célérité, une carte à sa mort, sacrifié à l'étape de fin. |
| `defJetonCopie(d, plus)` | Une copie-jeton d'une définition, avec ce qu'on lui change. |
| `carteDuCout(P, ctx)` | La carte d'une capacité qui s'est exilée ou défaussée en coût. |
| `attaqueForcee(P, o)` | — |
| `complote(P, j, a)` | Comploter : payer le coût et exiler la carte de sa main, à la vitesse d'un rituel ; elle se lancera gratuitement à partir du tour suivant. |
| `actionsComplot(P, j, rituel)` | Les actions de plot d'un joueur. |

| Donnée | Rôle |
|---|---|
| `CAP_REPLIQUE` | —— Au lancement : les copies ——————————————————————————————————— |
| `CAP_BLITZ` | — |

## js/forge/motsCles/forgeMotsClesD.js

Les mots-clés des permanents, troisième partie. *8 fonctions, 247 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `capMoteur(texte, ecoute, op)` | Une capacité déclenchée sur un évènement du moteur. |
| `motClePermanent(def, k, face, jetons, tete, reste)` | Un mot-clé des permanents. Rend `null` s'il n'en est pas un. |
| `joueurAttaque(P, e)` | Le joueur qu'attaque une créature, d'après l'évènement d'attaque. |
| `doitEtreBloque(P, id, fg)` | « Must be blocked if able » : un bloqueur libre qui le peut s'y met. |
| `bloqueursImposes(P, atts, blqs, pose)` | — |
| `benediction(P, j, src)` | Ascend : dix permanents et une source qui monte, et la bénédiction reste pour toute la partie. |
| `coutStrive(P, j, s, d, effets, cout, x)` | Le coût d'un sort strive : un supplément par cible au-delà de la première. |
| `effetsOuverture(P)` | Les Leylines, Gemstone Caverns : après les mulligans, chacun, dans l'ordre du tour, peut jouer l'effet des cartes de sa main de départ. |

| Donnée | Rôle |
|---|---|
| `ATTAQUE_SOI` | — |

## js/forge/motsCles/forgeMotsClesE.js

Les mots-clés de lancement, II. *10 fonctions, 286 lignes, 17 Ko.*

| Fonction | Rôle |
|---|---|
| `texteTable(t)` | Un tableau de Forge réécrit en texte, pour une face recompilée. |
| `motCleLancementB(def, face, jetons, tete, reste)` | Les mots-clés de ce fichier, lus par js/forge/motsCles/forgeMotsCles.js `motCleForge()`. |
| `surchargeForge(def, face, jetons, cout)` | Le sort surchargé : chaque cible devient « chacun de ceux-là ». |
| `eveilForge(def, face, jetons, n, c)` | Awaken N : au bout de la chaîne du sort, N marqueurs +1/+1 sur un terrain qu'on contrôle, qui devient une créature Élémental 0/0 avec la célérité. |
| `variantesMotsClesE(P, j, o, depuis, essaie)` | Les façons de lancer de ce fichier, ajoutées par js/jeu/jeuVariantesB.js `variantesEtendues()`. |
| `sneakPossible(P, j)` | Sneak se lance à l'étape des bloqueurs, quelle que soit la vitesse du sort (js/jeu/jeuLancer.js). |
| `conspirateurs(P, j, o)` | Ce que payent Conspire et Emerge en plus : deux créatures qui partagent une couleur avec le sort, engagées ; la créature choisie, sacrifiée. |
| `epissures(P, j, s, d, cout, effets)` | Au lancement d'un sort Arcane (ou d'un type que dit le mot-clé), les cartes de la main qui s'y greffent : on les révèle, on paie leur coût en plus, et leurs effets s'ajoutent au sort,… |
| `donneCadeau(P, d, id, ctx)` | Donner le cadeau : l'adversaire choisi (`Promised`) le reçoit. |
| `encodeChiffre(P, item)` | Après la résolution, exiler la carte encodée sur une créature qu'on contrôle (js/jeu/jeuPile.js). |

| Donnée | Rôle |
|---|---|
| `CAP_CONSPIRE` | Conspire : « when you do, copy it » — un déclencheur au lancement. |
| `CAP_CADEAU` | À l'arrivée : la créature de Sneak attaque ; le cadeau d'un permanent se donne en entrant ; le marchandage se retient. |
| `CAP_CHIFFRE` | — |

## js/forge/regles/forgeEffetsI.js

Les effets nouveaux, II. *4 fonctions, 289 lignes, 18 Ko.*

| Fonction | Rôle |
|---|---|
| `sortPermanentForge(def, t, c)` | « As an additional cost to cast this spell, tap two untapped artifacts… » : la capacité de lancement d'un permanent, lue par js/forge/forgeDefinition.js `capaciteForge()` ; elle ne porte… |
| `prendInitiative(P, j, env)` | Prendre l'initiative, c'est s'aventurer dans l'Undercity — le donjon simplifié de `Venture` (js/forge/regles/forgeEffetsG.js). |
| `initiativeVolee(P, e)` | Les blessures de combat au joueur qui a l'initiative (js/jeu/jeuHistorique.js). |
| `epuisable(k)` | Exhaust : une capacité qu'un objet n'active qu'une fois. |

| Donnée | Rôle |
|---|---|
| `ETAPES_SAUTEES` | —— Sauter une étape ————————————————————————————————————————————— |
| `ETAPES_DU_COMBAT` | — |
| `CAP_TERRE` | Earthbend N : un terrain qu'on contrôle devient une créature 0/0 avec la célérité, et reçoit N marqueurs +1/+1 ; mort ou exilé, il revient engagé. |

## js/forge/regles/forgeAuras.js

Les auras de joueur, Bestow, Reconfigure. *3 fonctions, 104 lignes, 5.8 Ko.*

| Fonction | Rôle |
|---|---|
| `motCleAura(def, tete, reste)` | Les mots-clés de ce fichier, lus par js/forge/motsCles/forgeMotsCles.js `motCleForge()`. |
| `defBestow(d)` | La carte lancée comme aura : un enchantement Aura qui enchante une créature, sans force ni types de créature (règle 702.103b). |
| `auraOrpheline(P, o)` | Une aura qui n'enchante plus rien de légal va au cimetière (js/jeu/jeuEtatsDeJeu.js) — sauf celle de bestow, qui redevient une créature, et celle d'un joueur, qui tient tant qu'il joue. |

## js/forge/forgeDefinition.js

D'un script de Forge à une définition de jeu. *13 fonctions, 337 lignes, 21 Ko.*

| Fonction | Rôle |
|---|---|
| `tableJouable(t)` | Une table est-elle jouable : son effet est-il connu, et chacun de ses paramètres est-il lu par lui ? |
| `texteForge(face, t)` | Le texte d'une capacité, pour la table et le journal. |
| `effetForge(face, t0, jetons, racine)` | `racine` : la table est celle d'un sort ou d'une capacité activée, dont le coût se paie au lancement. |
| `jetonsForge(textes)` | Les définitions des jetons qu'un script crée, d'après leurs scripts. |
| `capaciteForge(def, face, t, jetons)` | Une capacité `A:` de Forge, versée dans la définition. |
| `declencheurForge(def, face, t, jetons)` | Un déclencheur `T:`. |
| `remplacementForge(def, face, r)` | Un remplacement `R:`. Deux formes seulement, les plus courantes : la carte entre engagée (sauf si l'on contrôle tel terrain, ou en payant de la vie), ou avec des marqueurs. |
| `entreeForge(def, face, r)` | L'entrée sur le champ remplacée : engagée, ou avec des marqueurs. |
| `couleursForge(txt)` | Les couleurs d'un `Colors:black,green` de jeton. |
| `definitionDepuisScript(s, fiche, jetons)` | La définition d'un script lu, avec ce qui n'a pas pu être construit : `echecs`, l'indice de l'unité (dans l'ordre de `unitesForge()`) et la raison. |
| `definitionForge(fiche)` | La définition Forge d'une fiche qui porte son script (`fiche.forge`), ou `null`. |
| `nomsJetonsForge(texte)` | Les noms des jetons qu'un script crée, pour les joindre à sa fiche. |
| `definitionAFaces(s, fiche, jetons)` | Une carte à deux faces : la définition de chacune, la face arrière rangée dans `def.dos`. |

| Donnée | Rôle |
|---|---|
| `CHAINES_FORGE` | L'effet d'une table et de sa chaîne : `{ops, cibles, modes}`, ou `null` si une table n'est pas jouable. |
| `FORGE_UID` | — |
| `FORGE_FACES` | Les modes de cartes à deux faces que le moteur sait jouer : la face arrière d'une carte modale, partagée ou à aventure se lance ; celle d'une carte transformable n'est jouée que si un… |

## js/forge/regles/forgeDeclencheursC.js

Les déclencheurs qui butaient encore. *2 fonctions, 95 lignes, 5.6 Ko.*

| Fonction | Rôle |
|---|---|
| `saLisible(v)` | Un `ValidSA$` de sort lancé qu'on sait lire. |
| `saValide(P, v, e, s, env)` | — |

| Donnée | Rôle |
|---|---|
| `JOUEUR_COCHE` | Les joueurs que `CheckDefinedPlayer$ You.isMonarch` sait juger. |

## js/forge/regles/forgeDegagements.js

Dégager et piocher « jusqu'à ». *2 fonctions, 79 lignes, 4.6 Ko.*

| Fonction | Rôle |
|---|---|
| `entreeDegageeParAutre(P, d, ctrl, o)` | Un permanent qui entrerait engagé et qu'un autre fait entrer dégagé : le dégagé l'emporte (js/jeu/jeuOpsB.js `metEnJeu()`) — le contrôleur choisit l'ordre des remplacements,… |
| `manaDeCouleurChoisie(P, cout, pour)` | Le générique payé dans la couleur choisie : des symboles de cette couleur à la place. |

## js/forge/regles/forgeRemplacementsD.js

Les remplacements, IV. *7 fonctions, 188 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `infoRemp(face, nom, f)` | — |
| `formeRemplacementD(face, r)` | — |
| `remplacementsPour(P, forme, j)` | Les remplacements d'une forme qui valent pour ce joueur. |
| `nombreRemplace(P, x, n)` | Un nombre refait par la chaîne `ReplaceEffect` (`ReplaceCount$…`). |
| `sourceDeMarqueurs(P, v, s, h, env)` | « If you would put one or more counters » (`ValidSource$ You`) : le contrôleur de la source, pas la source (js/forge/regles/forgeRemplacements.js `quantiteRemplacee()`). |
| `vieReduite(P, j, n, degats)` | Ce qu'un joueur perd vraiment (js/jeu/jeuOpsA.js, js/forge/regles/forgeEffetsB.js) : doublé pendant le tour de Bloodletter of Aclazotz, arrêté à 1 par Angel's Grace (`Result$ LT1`, «… |
| `tourEnPlusSaute(P, j)` | « If an opponent would begin an extra turn, that player skips that turn instead » (js/jeu/jeuPartie.js). |

| Donnée | Rôle |
|---|---|
| `JETONS_COURANTS` | Les jetons de la compilation en cours : une forme de remplacement qui crée un jeton en a besoin, et `formeRemplacement()` ne les reçoit pas. |
| `INFOS_REMP` | Ce qu'une forme a lu de sa chaîne, par face et par nom. |

## js/forge/regles/forgeManaB.js

Le mana, II. *4 fonctions, 173 lignes, 9.6 Ko.*

| Fonction | Rôle |
|---|---|
| `manaDeLaMain(def, face, t)` | « Exile CARDNAME from your hand: Add {R} ». |
| `foisKicke(env)` | — |
| `manaGarde(P, J)` | Ce qu'un joueur garde quand les réserves se vident : la couleur que dit `UnspentMana`, ou tout son mana devenu rouge (`LoseMana`, Ozai). |
| `produitCouleur(P, v, mana, s)` | `Produced$` : ce qu'on vient de produire contient-il cette couleur ? |

| Donnée | Rôle |
|---|---|
| `MANA_B` | Ces règles touchent des gestes très fréquents (engager, vider les réserves) : on ne les cherche que si une carte qui les porte a été compilée. |
| `LETTRE_TYPE` | — |

## js/forge/regles/forgeManaC.js

Le mana qui porte quelque chose. *2 fonctions, 96 lignes, 6.2 Ko.*

| Fonction | Rôle |
|---|---|
| `manaPorte(P, j, s, option, pour)` | À chaque mana que le paiement tire d'une source : le sort retient d'où il vient, et reçoit ce que ce mana-là accorde s'il lui convient. |
| `remplacementsOptionnels(P, o)` | « You may exile that spell instead » : un remplacement optionnel se demande à la résolution, avant que le sort ne parte ; refusé, il ne vaut plus (`o.refuseRemp`,… |

## js/forge/regles/forgeEmpreinte.js

L'empreinte. *6 fonctions, 150 lignes, 7.9 Ko.*

| Fonction | Rôle |
|---|---|
| `empreinteDe(P, ctx, src)` | L'empreinte de la source : celle de la carte, que ses déplacements ne vident pas (le script la vide lui-même), ou celle d'un effet. |
| `retiensEmpreinte(l, x)` | — |
| `oublieObjets(P, l, objets)` | Oublier des objets : par leur numéro, ou par celui qu'ils avaient. |
| `empreinteEnv(P, env)` | L'empreinte d'un environnement de jugement, qui n'a pas toujours de contexte de résolution (un filtre de déclencheur, une capacité de mana). |
| `objetsEmpreinte(P, env)` | — |
| `empreinteAuLieu(api, imprime, retiens)` | « Imprint » plutôt que « remember » : l'effet retient comme d'habitude, puis ce qu'il vient de retenir passe dans l'empreinte. |

## js/forge/cartes/forgeTerrains.js

Ce que les terrains font de plus. *5 fonctions, 207 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `partageTypeCreature(P, a, b)` | Ces deux objets partagent-ils un type de créature ? Un changelin en partage avec toute créature. |
| `suivantNonSaute(P, j)` | Le joueur qui suit, en passant ceux dont c'est le tour sauté (js/jeu/jeuPartie.js `suiteDesTours()`). |
| `defWastes()` | — |
| `couleursFixees(P, j, genre)` | — |
| `usagesFaveur(env, t)` | `Effect \| Boon$ True` : un effet à usage unique, que son premier déclenchement défait (js/jeu/jeuDeclencheurs.js) ; `BoonAmount$ N` sur son déclencheur en donne N (« a three-time boon »,… |

| Donnée | Rôle |
|---|---|
| `DEF_WASTES` | `CopyPermanent \| DefinedName$ Wastes` (Waste Land) : le jeton est une copie de la carte nommée — ici le terrain de base sans type, qui produit {C}. |
| `DESIGNATIONS_NOM` | Une copie d'une carte qu'on nomme (« a Lord of the Pit token », Thomil ; « a Black Lotus token », Arzakon) : la définition vient du script Forge de ce nom… |
| `KW_RENTRE_EN_MAIN` | « During your next untap step, as you untap your permanents, return ~ to its owner's hand » (Undiscovered Paradise) : une marque posée par la pompe, levée au dégagement de son contrôleur. |

## js/forge/motsCles/forgeSeek.js

Chercher au hasard, et ne le faire qu'une fois la partie. *2 fonctions, 45 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `cleLimite(o, k)` | —— Une capacité limitée à la partie —————————————————————————————— |
| `noteLimitePartie(P, o, k)` | La capacité vient d'être payée : elle compte pour la partie. |

## js/forge/motsCles/forgeAlchemie.js

Des cartes qui n'existent que dans la partie. *5 fonctions, 133 lignes, 7.7 Ko.*

| Fonction | Rôle |
|---|---|
| `ficheConjuree(nom, script)` | La fiche qu'un script Forge dit de sa propre carte, quand l'atelier n'en connaît pas d'autre. |
| `defNommee(nom)` | — |
| `conjure(P, j, def)` | Une carte neuve, possédée par `j`, dans sa main. |
| `defJace()` | — |
| `nomsPlaneswalkers()` | — |

| Donnée | Rôle |
|---|---|
| `SCRIPT_JACE` | Le script du jeton Jace d'Empower (tokenscripts/u_empower_jace.txt), gardé ici : aucune carte ne le nomme. |
| `DEFS_CONJUREES` | La définition d'une carte par son nom : celle de l'atelier si elle porte son script, sinon le script seul. |
| `DEF_JACE` | —— Empower ———————————————————————————————————————————————————— |
| `NOMS_PLANESWALKERS` | « Conjure a random planeswalker card » (Oko, Lord of the Fae) : `NameCard \| AtRandom$ True \| ValidCards$ Planeswalker` nomme un planeswalker au hasard parmi les scripts de l'appareil… |

## js/forge/regles/forgeDefausseDessus.js

« Vous pouvez la remettre sur votre bibliothèque ». *1 fonctions, 75 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `payeVie(P, j, n, evt = true)` | Payer N points de vie, d'un coût ou d'un « may pay ». |

| Donnée | Rôle |
|---|---|
| `CAP_DEFAUSSE_DESSUS` | — |

## js/forge/regles/forgeCopiesAbilite.js

Copier un sort ou une capacité qu'on vient de payer. *2 fonctions, 55 lignes, 3.5 Ko.*

| Fonction | Rôle |
|---|---|
| `incopiable(it)` | « This ability can't be copied » (Gogo, Master of Mimicry). |
| `copieCapacite(P, j, it, nouvelles)` | Copier un élément de pile qui n'est pas un sort, avec de nouvelles cibles si l'on veut. |

## js/forge/regles/forgeChoisisseur.js

La cible que choisit quelqu'un d'autre. *1 fonctions, 39 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `adversaireChoisisseur(P, j, src)` | — |

## js/forge/regles/forgeBloqueurs.js

Échanger deux bloqueurs. *0 fonctions, 30 lignes, 1.7 Ko.*

## js/forge/regles/forgeManaCompteurs.js

Du mana contre des marqueurs de la source. *2 fonctions, 45 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `combinaisonsCouleurs(n)` | Toutes les combinaisons de `n` couleurs, sans ordre : « WWU », « WUR »… |
| `optionsCompteurs(P, o, k)` | Les options d'une telle capacité, selon les marqueurs que son porteur a. |

## js/forge/motsCles/forgeMeld.js

Fusionner deux cartes en un seul permanent. *0 fonctions, 47 lignes, 2.7 Ko.*

## js/forge/forgeMemoire.js

La mémoire, II. *4 fonctions, 202 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `retiensPartis(P, env, avant)` | Ce qui a quitté le champ, retenu par son instantané. |
| `caracsDe(P, x)` | — |
| `typesDe(P, x)` | — |
| `sousTypesCreature(c)` | — |

| Donnée | Rôle |
|---|---|
| `PARTAGES` | « Shares a card type / a creature type / a name with » : avec l'un des objets désignés. |
| `DESIGNES_PARTAGE` | — |

## js/forge/regles/forgeModes.js

Les modes qu'on paie, le mode qu'on retient. *3 fonctions, 87 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `coutDuMode(op)` | Le coût d'un mode : du mana seulement (tous les scripts de Forge le sont). |
| `coutDesModes(P, j, s, d, effets, cout, x)` | Le coût total, modes compris (js/jeu/jeuActions.js, après Strive). |
| `modesPayables(P, q, ordre)` | L'IA prend les modes dans l'ordre de sa préférence (`ordre`), tant qu'elle peut payer ce qu'ils ajoutent (js/bots/iaChoix.js `iaModes()`). |

## js/forge/motsCles/forgeMotsClesF.js

Les mots-clés, III. *2 fonctions, 147 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `defenseurLePlusRiche(P, e)` | « Attacks the player with the most life or tied for most life ». |
| `paireDe(P, o)` | Le partenaire d'une créature : tant que les deux sont en jeu, chez le même contrôleur, l'une désignant l'autre. |

## js/forge/motsCles/forgeParadigme.js

Paradigm. *1 fonctions, 39 lignes, 2 Ko.*

| Fonction | Rôle |
|---|---|
| `paradigmesDebutPrincipale(P)` | Au début de la première phase principale de son propriétaire : une copie gratuite de chaque carte au paradigme qu'il a en exil, s'il le veut. |

## js/forge/lecture/forgeDesignes.js

Désigner, filtrer, choisir parmi. *1 fonctions, 74 lignes, 4.8 Ko.*

| Fonction | Rôle |
|---|---|
| `parmiDesignes(P, o, v, src, ctrl, env)` | L'objet est-il parmi ceux que la désignation nomme ? |

| Donnée | Rôle |
|---|---|
| `DESIGNES_FILTRABLES` | Les désignations qu'un filtre ou une désignation pointée peut nommer. |

## js/forge/regles/forgeDeclencheursD.js

Des déclencheurs de plus. *2 fonctions, 96 lignes, 5.4 Ko.*

| Fonction | Rôle |
|---|---|
| `unSeulParLot(P, s, t, cle)` | « One or more » : le premier évènement du lot déclenche, les autres non. |
| `meulee(P, t, e, s, env)` | — |

## js/forge/regles/forgeDeclencheursE.js

Des paramètres de déclencheurs de plus. *3 fonctions, 97 lignes, 5.6 Ko.*

| Fonction | Rôle |
|---|---|
| `enPremierCombat(P)` | —— La première phase de combat ———————————————————————————————————— |
| `carteLanceeLisible(v)` | Un `ValidSAonCard$` : des alternatives, chacune `Spell.<filtre>` ou `Spell.ManaSpent LTX`. |
| `carteLanceeValide(P, v, e, s, env)` | — |

## js/forge/regles/forgeRadiation.js

Les marqueurs de radiation. *0 fonctions, 49 lignes, 2.1 Ko.*

## js/forge/motsCles/forgeAnneau.js

L'Anneau vous tente, aux quatre niveaux. *2 fonctions, 51 lignes, 2.8 Ko.*

| Fonction | Rôle |
|---|---|
| `capacitesAnneau(niveau)` | Les capacités d'un niveau, compilées une fois. |
| `poseNiveauAnneau(P, j, niveau)` | Le niveau atteint par la tentation : pose, une fois par joueur et par niveau, l'effet qui porte ses déclencheurs. |

| Donnée | Rôle |
|---|---|
| `NIVEAUX_ANNEAU` | — |
| `ANNEAU_DEFS` | — |

## js/forge/motsCles/forgeProtections.js

Se protéger : de tout, de chaque couleur, d'une. *6 fonctions, 122 lignes, 6.4 Ko.*

| Fonction | Rôle |
|---|---|
| `motsCaches(t)` | — |
| `linceulsDe(t)` | — |
| `joueurProtegeTout(P, j)` | Un joueur est-il protégé de tout en ce moment ? « Until your next turn » tient jusqu'au début du prochain tour de celui qui l'a posé, et pas au-delà : le début de ce tour lève la… |
| `joueurLinceulDe(P, j, ctrl, couleurs)` | Un joueur est-il à l'abri de cette source (de ses couleurs) ? |
| `joueursPompe(P, t, env)` | Les joueurs qu'une pompe désigne : ses cibles, ou ce que `Defined$` nomme. |
| `vieFigee(P, j)` | — |

| Donnée | Rôle |
|---|---|
| `KW_PROTEGE_TOUT` | — |
| `KW_PROTEGE_COULEURS` | — |
| `KW_LINCEUL_COULEUR` | — |

## js/forge/lecture/forgeFiltresC.js

Des propriétés de filtre de plus. *1 fonctions, 58 lignes, 3.6 Ko.*

| Fonction | Rôle |
|---|---|
| `defsCommandants(P, j)` | Les cartes que `j` a choisies pour commandants, en définitions. |

| Donnée | Rôle |
|---|---|
| `TERRAINS_DE_BASE` | — |

## js/forge/lecture/forgeFiltresD.js

Des propriétés de filtre de plus, II. *2 fonctions, 106 lignes, 8.1 Ko.*

| Fonction | Rôle |
|---|---|
| `comptesTerrains(P, j)` | — |
| `proprieteJoueurEtendue(P, j, p, ctrl)` | Un joueur qui a plus de terrains que celui qui juge (Cartographer's Hawk). |

| Donnée | Rôle |
|---|---|
| `COMPARAISONS` | — |

## js/forge/motsCles/forgeHideaway.js

Hideaway : cacher une carte, la jouer plus tard. *0 fonctions, 35 lignes, 1.9 Ko.*

## js/forge/forgeAlias.js

Ce que Forge a tiré de « Pump ». *0 fonctions, 53 lignes, 3.2 Ko.*

| Donnée | Rôle |
|---|---|
| `API_TIREES_DE_PUMP` | — |

## js/forge/regles/forgeActivations.js

Lancer et activer autrement. *6 fonctions, 167 lignes, 9.3 Ko.*

| Fonction | Rôle |
|---|---|
| `sousTension(k)` | —— La mise sous tension ——————————————————————————————————————————————— |
| `moinsMana(c, m)` | Un coût de mana moins un autre : chaque couleur ôtée de la même couleur, le reste et le générique ôtés du générique. |
| `coutDeJeu(t)` | « You may cast the copy by paying {3} rather than paying its mana cost » : js/forge/regles/forgeEffetsI.js le passe à `lanceDepuisEffet()`, que la variante « permis » lit… |
| `capaciteReduite(P, j, o, k)` | Le coût de mana d'une capacité vue par le joueur qui l'active : le générique en moins, jamais en dessous de zéro, et jamais une couleur. |
| `restrictionActivation(t)` | — |
| `activationPermise(P, j, o, k)` | — |

| Donnée | Rôle |
|---|---|
| `MANA_DE` | —— Le mana venu de créatures —————————————————————————————————————————— |
| `CLES_RESTRICTION_ACTIVATION` | « Ferocious — {T}: Add {G}{G}{G}{G}. Activate only if you control a creature with power 4 or greater » (Fanatic of Rhonas) s'écrit, sur la capacité même, `IsPresent$… |

## js/forge/regles/forgeCoutsC.js

Ce que les statiques font au coût de jouer et au. *6 fonctions, 145 lignes, 8.3 Ko.*

| Fonction | Rôle |
|---|---|
| `vieEgaleMV(x)` | —— Jouer depuis une autre zone, pour de la vie ou pour rien ——————— |
| `alternativeLisible(t)` | Le coût alternatif d'une statique est-il de ceux qu'on sait jouer ? La carte qui se le donne à elle-même, ou un permanent qui l'offre aux sorts de son contrôleur (`ValidSA$ Spell`,… |
| `capacitesLisibles(t)` | La statique de coût vise-t-elle des capacités que `viseCapacite()` sait reconnaître ? |
| `viseCapacite(P, t, src, j, o, k)` | Ce que la statique dit d'une capacité : `Type$ Ability` pour celles du permanent qu'elle vise, `ValidSpell$ Activated.Cycling` pour une famille. |
| `flashLisible(v)` | Les formes de `ValidSA$` d'un `CastWithFlash` qu'on sait lire. |
| `loyauteEclair(P, j, o)` | Teferi, Master of Time : ses capacités de loyauté, quand on pourrait lancer un éphémère. |

## js/forge/lecture/forgeChoixC.js

Choisir, défausser, répéter, sacrifier : ce que les. *3 fonctions, 217 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `joueursAPartirDe(P, liste, debut)` | Les joueurs dans l'ordre du tour, en commençant par `debut`. |
| `premierJoueur(P, t, env)` | — |
| `defausseSpecifique(t)` | —— Défausser ————————————————————————————————————————————————————— |

## js/forge/lecture/forgeExprC.js

Des quantités de plus. *1 fonctions, 102 lignes, 7.4 Ko.*

| Fonction | Rôle |
|---|---|
| `siSinon(P, q, vrai, env)` | La forme `a.b` : `a` si `vrai`, `b` sinon. |

## js/forge/lecture/forgeExprD.js

Des quantités sur les joueurs. *3 fonctions, 147 lignes, 9.9 Ko.*

| Fonction | Rôle |
|---|---|
| `aProprieteJoueur(P, j, prop, env)` | Un joueur a-t-il cette propriété ? (`HasProperty<propriété>`) |
| `groupeJoueurs(P, qui, env)` | —— Un groupe de joueurs —————————————————————————————————————————— |
| `quantiteGroupe(P, qui, q, env)` | La quantité d'un groupe : `undefined` si l'on ne la sait pas lire. |

## js/forge/lecture/forgeDefiniC.js

Ce que `Defined$` désigne encore. *1 fonctions, 71 lignes, 4.8 Ko.*

| Fonction | Rôle |
|---|---|
| `sacrifiesDe(env)` | Ce qui vient d'être sacrifié : par l'effet, sinon au coût de la capacité, sinon au coût du sort lui-même (Endemic Plague), que lui seul retient. |

## js/forge/regles/forgeStatiquesC.js

Des statiques que la construction refusait. *1 fonctions, 55 lignes, 2.8 Ko.*

| Fonction | Rôle |
|---|---|
| `piocheInterdite(P, j)` | Le joueur `j` ne peut-il pas piocher une carte de plus ? |

## js/forge/regles/forgeStatiquesD.js

Des statiques que le moteur ne connaissait pas. *10 fonctions, 164 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `legendeIgnoree(P, o)` | La règle des légendes laisse-t-elle ce permanent tranquille ? (js/jeu/jeuEtatsDeJeu.js) |
| `sacrificeInterdit(P, o, pourCout)` | Ce permanent ne peut-il pas être sacrifié ? `pourCout` : c'est pour payer un coût. |
| `defenseurRestreint(P, d, t, src, env)` | Le défenseur désigné par la statique : un joueur (`You`) ou une carte (`Card.Self`). |
| `limiteAttaquants(P, choisis)` | Les attaques déclarées, ramenées à ce que les restrictions permettent : les premières, dans l'ordre où l'attaquant les a déclarées, restent. |
| `blocageRestreint(P, cb, d)` | Le défenseur `d` ne peut-il plus poser de bloqueur ? Sans `ValidDefender$`, la limite vaut pour tout le combat (Silent Arbiter) ; avec, pour les bloqueurs du défenseur désigné (Mirri). |
| `payerVieInterdit(P, j, capaciteDeMana)` | `j` ne peut-il pas payer de vie pour un coût ? (Angel of Jubilation) |
| `hausseVieTenable(t)` | `RaiseCost \| ValidTarget$ Card.Self \| Activator$ Player.Opponent \| Cost$ PayLife<3>` (Terror of the Peaks) : un sort qui vise ce permanent coûte de la vie de plus à son lanceur. |
| `hausseManaVieTenable(t)` | « Mana abilities of ~ cost an additional 1 life to activate » (Thran Portal) : une hausse de vie sur les capacités de mana du permanent lui-même. |
| `coutManaSup(P, o, c)` | Le coût d'une capacité de mana de cet objet, vie en plus s'il y a lieu (js/jeu/jeuMana.js `sourcesMana()`). |
| `hexproofIgnore(P, o, ctrl)` | Qui cible (`ctrl`) peut-il ignorer la défense talismanique de cet objet ? Seuls les objets sont jugés : le linceul d'un joueur ne vient que d'effets d'un tour… |

## js/forge/regles/forgeInterditsB.js

Ce qu'on ne peut pas faire, II. *0 fonctions, 51 lignes, 2.8 Ko.*

| Donnée | Rôle |
|---|---|
| `NOM_COULEUR_FORGE` | —— Devenir de la couleur choisie —————————————————————————————————————— Foraging Wickermaw, Mondo Gecko, Blind Seer… : `Animate \| Colors$ ChosenColor`. |

## js/forge/regles/forgeDestructions.js

« Si elle devait être détruite, à la place… ». *2 fonctions, 62 lignes, 3.1 Ko.*

| Fonction | Rôle |
|---|---|
| `chaineDestruction(face, nom)` | La chaîne d'un remplacement de destruction, ou `null`. |
| `remplacementDestruction(P, o)` | Le remplacement qui vaut pour cet objet, s'il y en a un. |

| Donnée | Rôle |
|---|---|
| `CHAINES_DESTRUCTION` | — |

## js/forge/regles/forgeEffetsM.js

Des effets et des déclencheurs de plus. *0 fonctions, 57 lignes, 3.2 Ko.*

## js/forge/regles/forgeEffetsN.js

Des paramètres d'effets de plus. *0 fonctions, 43 lignes, 2.5 Ko.*

## js/forge/regles/forgeEffetsO.js

Poser des marqueurs de plusieurs sortes, ou les répartir. *1 fonctions, 41 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `repartitCompteurs(P, t, env)` | — |

## js/forge/regles/forgeActivationsB.js

Compter les activations du tour. *5 fonctions, 99 lignes, 5 Ko.*

| Fonction | Rôle |
|---|---|
| `loyautesPermises(P, o)` | Combien de capacités de loyauté ce planeswalker peut-il activer ce tour ? |
| `cleLoyaute(o, k)` | — |
| `loyauteEpuisee(P, o)` | A-t-il épuisé ses activations de loyauté ? |
| `noteLoyaute(P, o)` | Une activation de loyauté de plus a eu lieu. |
| `equipEclair(P, j, o)` | Peut-on équiper maintenant, hors d'une phase principale ? |

## js/forge/regles/forgeCapacitesAccordees.js

Avoir les capacités des autres. *0 fonctions, 44 lignes, 2.6 Ko.*

## js/forge/regles/forgeManaD.js

Dépenser du mana d'une autre couleur, et en compter la dépense. *2 fonctions, 81 lignes, 4.9 Ko.*

| Fonction | Rôle |
|---|---|
| `conversionsMana(P, j, pour)` | Ce que la conversion permet à `j` pour ce paiement : tout, ou seulement l'incolore. |
| `sourceConvertie(s)` | Une source qui offre, en plus des siennes, chaque couleur à chaque longueur qu'elle produit. |

| Donnée | Rôle |
|---|---|
| `TOUTES_COULEURS_MANA` | — |

## js/forge/regles/forgeDeclencheursF.js

Des déclencheurs de plus, III. *1 fonctions, 79 lignes, 5.2 Ko.*

| Fonction | Rôle |
|---|---|
| `declencheurEntreeCoupe(P, e, s)` | Un déclencheur d'entrée en jeu — `ChangesZone` ou `ChangesZoneAll` — est-il coupé par une statique `DisableTriggers` ? `ValidCause$` juge ce qui entre, `ValidCard$` le permanent qui… |

## js/forge/motsCles/forgeMotsClesG.js

Les mots-clés, IV. *0 fonctions, 73 lignes, 4.7 Ko.*

| Donnée | Rôle |
|---|---|
| `MOTS_SANS_EFFET_EN_JEU` | — |

## js/forge/regles/forgeIncrement.js

Increment : le mana dépensé contre la plus petite mesure. *0 fonctions, 30 lignes, 1.6 Ko.*

## js/forge/regles/forgePompesB.js

Les mots-clés qu'une pompe pose pour le tour, II. *0 fonctions, 42 lignes, 2.3 Ko.*

## js/forge/regles/forgeDeclencheursG.js

Les déclencheurs, VII. *0 fonctions, 30 lignes, 1.5 Ko.*

## js/forge/regles/forgeCoutsD.js

Des coûts qui retiennent une carte. *3 fonctions, 69 lignes, 3.5 Ko.*

| Fonction | Rôle |
|---|---|
| `cartesDeZoneCout(P, j, zone)` | Les cartes qu'une zone nommée par Forge offre à un choix. |
| `partiesChoixCout(texte)` | « Creature.YouCtrl+inZoneBattlefield;Creature.YouOwn+inZoneExile+warped » : chaque partie dit sa zone et son filtre. |
| `candidatsChoixCout(P, j, o, c)` | — |

## js/forge/regles/forgeCoutsE.js

Les coûts de plot et de déverrouillage qui baissent. *2 fonctions, 57 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `reductionFamille(P, j, famille)` | Ce que les statiques de la famille retirent au générique d'un coût payé par le joueur j. |
| `coutComplot(P, j, o)` | Le coût de plot d'une carte de la main, une fois les réductions retranchées : elles ne mordent que sur le générique. |

| Donnée | Rôle |
|---|---|
| `FAMILLES_COUT` | La famille de coût que la statique vise, ou null si elle vise autre chose. |

## js/forge/regles/forgeEchanges.js

L'échange de contrôle, ses suites et sa cible évanouie. *0 fonctions, 22 lignes, 1.3 Ko.*

## js/forge/regles/forgeDessusBib.js

La condition « la carte du dessus de sa bibliothèque ». *0 fonctions, 22 lignes, 1.1 Ko.*

## js/forge/regles/forgeMarqueursD.js

Déplacer des marqueurs vers une créature qu'on choisit. *0 fonctions, 30 lignes, 1.8 Ko.*

## js/forge/lecture/forgeDefiniD.js

Ce que le coût vient de défausser ou d'exiler. *0 fonctions, 24 lignes, 1.3 Ko.*

## js/forge/regles/forgeMelange.js

Mélanger la bibliothèque après un déplacement désigné. *0 fonctions, 17 lignes, 1 Ko.*

## js/forge/regles/forgeDegatsTour.js

Ce que les dégâts de ce tour ont laissé derrière eux. *0 fonctions, 55 lignes, 2.8 Ko.*

## js/forge/regles/forgePhasesEnPlus.js

Une phase de plus, et ce qui s'y passe. *0 fonctions, 45 lignes, 2.6 Ko.*

## js/forge/lecture/forgeChoixPuissances.js

Choisir des créatures de forces toutes différentes. *0 fonctions, 28 lignes, 1.4 Ko.*

## js/forge/regles/forgeXMin.js

« X can't be 0 ». *1 fonctions, 25 lignes, 1.1 Ko.*

| Fonction | Rôle |
|---|---|
| `xMinDe(k)` | — |

## js/forge/regles/forgeEffetsQ.js

Des paramètres d'effet de plus. *0 fonctions, 42 lignes, 2.2 Ko.*

## js/forge/lecture/forgeChoixJoueurs.js

Se souvenir des joueurs qu'on a choisis. *0 fonctions, 24 lignes, 1.1 Ko.*

## js/forge/lecture/forgeExprG.js

Des expressions de plus, pour les dernières cartes d'EDHREC. *0 fonctions, 18 lignes, 0.8 Ko.*

## js/forge/regles/forgeLoyauteTaxe.js

Une capacité de loyauté qui coûte un marqueur de plus. *1 fonctions, 29 lignes, 1.4 Ko.*

| Fonction | Rôle |
|---|---|
| `taxeLoyaute(t)` | — |

## js/forge/motsCles/forgeWarp.js

Warp, depuis la main et depuis le cimetière. *2 fonctions, 57 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `estPermisWarp(t)` | La statique qui ouvre le cimetière à la variante warp. |
| `warpDuCimetiere(d)` | — |

## js/forge/regles/forgeCimetiereCouts.js

Se lancer depuis le cimetière, par un coût propre. *4 fonctions, 54 lignes, 3.1 Ko.*

| Fonction | Rôle |
|---|---|
| `estPermisBlitz(t)` | — |
| `blitzDuCimetiere(d)` | — |
| `estAltCimetiere(t)` | — |
| `altDuCimetiere(d)` | — |

## js/forge/regles/forgeCauseEntree.js

Ce qui a causé une entrée, et « pas avec cette capacité ». *0 fonctions, 33 lignes, 1.6 Ko.*

## js/forge/regles/forgeCouleursTout.js

`Colors$ All` : les cinq couleurs. *0 fonctions, 13 lignes, 0.7 Ko.*

## js/forge/motsCles/forgeMotsAccordes.js

Des évasions accordées pour le tour. *0 fonctions, 40 lignes, 2.6 Ko.*

| Donnée | Rôle |
|---|---|
| `TERRAINS_ACCORDES` | — |

## js/forge/motsCles/forgeConjure.js

Conjurer une carte qu'on désigne, ou une parmi plusieurs. *2 fonctions, 81 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `listeNoms(txt)` | Les cartes de la liste, séparées par des virgules ; une virgule du nom s'écrit « ; ». |
| `placeConjuree(P, j, o, t, env)` | Où va la carte conjurée : la main d'abord (`conjure()`), puis la zone dite. |

| Donnée | Rôle |
|---|---|
| `DEFINIS_DE_CARTE` | — |

## js/forge/regles/forgeFinalite.js

Entrer avec un marqueur parce qu'on a été lancé d'ailleurs. *1 fonctions, 50 lignes, 2.9 Ko.*

| Fonction | Rôle |
|---|---|
| `marqueurDEntreeForge(face, t)` | Le marqueur que cet effet de remplacement ajoute à l'entrée, ou `null`. |

## js/forge/regles/forgeDefausseDefinie.js

Défausser des cartes désignées. *0 fonctions, 22 lignes, 1.1 Ko.*

## js/forge/lecture/forgeExprE.js

Des quantités de choix et de seuils. *0 fonctions, 30 lignes, 1.6 Ko.*

## js/forge/regles/forgeManaChaque.js

« X de l'une ou X de l'autre ». *3 fonctions, 80 lignes, 3.9 Ko.*

| Fonction | Rôle |
|---|---|
| `multiOptions(s)` | — |
| `optionsLarges(s)` | Une source à choix inégaux : « G » ou « GGGG » (Fanatic of Rhonas), « C » ou « CC » (Crystal Vein). |
| `combineOptions(l, options)` | Toutes les façons de figer ces sources, chacune sur l'une de ses options. |

| Donnée | Rôle |
|---|---|
| `MANA_CHAQUE` | Le nombre de répétitions de l'effet de mana en cours : le temps de lire ses options. |
| `SOURCES_FIGEES` | —— Le paiement : une source qui verse N mana d'une seule couleur, au choix —————————— Le solveur (js/jeu/jeuMana.js `planPaiement()`) ne lit qu'une part par source quand elle a plusieurs… |

## js/forge/regles/forgeMarqueursC.js

Marqueurs et dés : des paramètres de plus. *0 fonctions, 65 lignes, 3.7 Ko.*

## js/forge/regles/forgeFouilles.js

Fouiller, chercher : ce que le moteur en dit. *0 fonctions, 46 lignes, 2.8 Ko.*

## js/jeu/jeuRevelations.js

Montrer toutes les cartes révélées. *2 fonctions, 42 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `noteRevelation(P, ids)` | Retenir des cartes révélées. Plusieurs révélations d'une même résolution s'ajoutent (Etali : une par joueur). |
| `revelationPour(P, ids)` | La liste à montrer avec ce choix, ou `null` : les cartes révélées encore présentes, si le choix en touche une. |

## js/forge/regles/forgeDes.js

Des dés de plus. *0 fonctions, 46 lignes, 3.1 Ko.*

## js/forge/regles/forgeEffetsJ.js

Des effets durables : un nombre retenu. *0 fonctions, 16 lignes, 0.9 Ko.*

## js/forge/regles/forgeEffetsK.js

Des effets de plus (lot F80). *1 fonctions, 21 lignes, 1 Ko.*

| Fonction | Rôle |
|---|---|
| `couleursDeLaCible(P, env)` | Les couleurs de la première carte visée de la chaîne, vivante ou son instantané. |

## js/forge/regles/forgeEffetsL.js

Des effets et des conditions de plus (lot F82). *2 fonctions, 141 lignes, 7.1 Ko.*

| Fonction | Rôle |
|---|---|
| `restrictionSort(t)` | Les restrictions de moment d'une capacité ou d'un sort, ou `null`. |
| `restrictionTenue(P, j, r)` | — |

## js/forge/regles/forgeZonesC.js

Chercher, creuser, déplacer : des paramètres de plus. *0 fonctions, 82 lignes, 5.1 Ko.*

## js/forge/lecture/forgeChoixMultiples.js

Choisir à plusieurs, en plusieurs fois. *1 fonctions, 150 lignes, 9.2 Ko.*

| Fonction | Rôle |
|---|---|
| `sortHorsPile(v)` | Chez Forge, `Spell` hors de la pile est un éphémère ou un rituel (une aura aussi, hors du champ : `!Aura` l'écarte d'ordinaire). |

| Donnée | Rôle |
|---|---|
| `CTRL_DECLENCHEUR` | « Tap target creature defending player controls » : `ControlledBy TriggeredDefendingPlayer` dans `ValidTgts$` ne se juge qu'avec l'évènement, que le choix des cibles n'a pas sous la main. |

## js/forge/cartes/forgePlaneswalkers.js

Des planeswalkers, un à un. *4 fonctions, 231 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `voisinDansLeSens(P, j, sens)` | Le joueur suivant dans ce sens (+1 : gauche, −1 : droite), en passant les éliminés. |
| `taxeVieAttaque(P, o, def)` | « Creatures can't attack you … unless their controller pays 2 life for each of those creatures » (Sivitri, Dragon Master). |
| `reduitCapaciteTenable(t)` | Tezzeret, Betrayer of Flesh : la première capacité activée d'un artefact qu'on contrôle chaque tour coûte {2} de moins. |
| `aGauche(P, j)` | Le voisin de gauche ne dépend pas du sens du tour (Grenzo's Rebuttal). |

## js/forge/cartes/forgePlaneswalkersB.js

Des planeswalkers, un à un (suite). *0 fonctions, 284 lignes, 19 Ko.*

| Donnée | Rôle |
|---|---|
| `FACE_CACHEE_FORCEE` | « Put any number of cards from your hand onto the battlefield face down. |

## js/forge/motsCles/forgePerpetuel.js

« Perpetually » : ce que la carte garde. *3 fonctions, 113 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `perpetue(P, o, a)` | Donner à la carte de cet objet une animation sans fin, et à l'objet lui-même. |
| `objetsDesZones(P, zones, filtre, env)` | — |
| `motsLus(kw)` | Des mots-clés sans fin, sur les cartes qu'une pompe vise ou qu'un filtre retient ; les mots à valeur et les choix restent hors de portée. |

| Donnée | Rôle |
|---|---|
| `ZONES_DE_LA_CARTE` | Les objets d'une liste de zones de Forge (`Hand,Graveyard`, `All`) qui répondent au filtre. |
| `NOMBRE_PERP` | Un bonus qu'on sait calculer : un nombre, X ou Y (SVar), ou une expression de comptage. |
| `ACCORDS_EN_COURS` | Une capacité accordée qui s'accorde elle-même (Snarlfang Vermin : « it perpetually gains this ability ») se compilerait sans fin : la seconde lecture est refusée, la carte reste partielle. |

## js/forge/lecture/forgeExprH.js

Des expressions de plus. *0 fonctions, 28 lignes, 1.4 Ko.*

## js/forge/lecture/forgeChoixD.js

Choisir un type ou des couleurs, avec ses exclusions. *0 fonctions, 84 lignes, 4.5 Ko.*

| Donnée | Rôle |
|---|---|
| `TYPES_DE_CARTE_CHOISIS` | — |

## js/forge/regles/forgeDefausseReveleN.js

Révéler N cartes, en faire défausser une. *0 fonctions, 22 lignes, 1.4 Ko.*

## js/forge/regles/forgeBloqueSur.js

« Whenever ~ blocks a creature ». *0 fonctions, 16 lignes, 0.8 Ko.*

## js/forge/motsCles/forgeMotsClesJ.js

Ingest, Provoke, Enlist, Double team. *0 fonctions, 62 lignes, 3.5 Ko.*

| Donnée | Rôle |
|---|---|
| `DEGATS_AU_JOUEUR` | — |
| `ATTAQUE_CARTE` | — |

## js/forge/regles/forgeSeuls.js

« Can't attack alone », « can't block alone ». *1 fonctions, 34 lignes, 1.6 Ko.*

| Fonction | Rôle |
|---|---|
| `retireBloqueursSeuls(P, cb)` | — |

## js/forge/motsCles/forgeTribut.js

Tribute. *1 fonctions, 38 lignes, 1.7 Ko.*

| Fonction | Rôle |
|---|---|
| `tribut(P, o)` | — |

## js/forge/motsCles/forgeEntretienCumulatif.js

Cumulative upkeep : les coûts qui sont. *2 fonctions, 94 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `cumulMixte(P, ctx, s, m)` | — |
| `cumulEffetJoue(P, ctx, s, e)` | — |

| Donnée | Rôle |
|---|---|
| `COUTS_CUMUL_EFFET` | — |

## js/forge/motsCles/forgeRecuperation.js

Recover. *0 fonctions, 22 lignes, 1.3 Ko.*

## js/forge/lecture/forgeExprI.js

Des expressions que le tour et le coût ont rempli. *0 fonctions, 41 lignes, 2.4 Ko.*

## js/forge/lecture/forgeFiltresH.js

Des propriétés de filtre de plus. *0 fonctions, 42 lignes, 2.2 Ko.*

## js/forge/motsCles/forgeMiracle.js

Miracle, tel que Forge l'écrit. *0 fonctions, 21 lignes, 0.8 Ko.*

## js/forge/cartes/forgePlaneswalkersC.js

Des planeswalkers, un à un (fin). *0 fonctions, 87 lignes, 5.8 Ko.*

## js/forge/regles/forgeControle.js

Diriger le tour d'un autre joueur. *1 fonctions, 39 lignes, 1.9 Ko.*

| Fonction | Rôle |
|---|---|
| `directeurDe(P, j)` | Qui dirige ce joueur en ce moment ? Le contrôle commence au tour suivant du joueur visé, et finit avec lui. |

## js/forge/regles/forgeRedemarrage.js

Recommencer la partie. *0 fonctions, 52 lignes, 3.3 Ko.*

## js/forge/regles/forgeManaRestreint.js

Du mana en réserve qui ne paie pas n'importe quoi. *2 fonctions, 81 lignes, 5 Ko.*

| Fonction | Rôle |
|---|---|
| `restreintsPermis(P, j, pour)` | Les lettres que ce paiement permet : sans restriction, ou celles que la restriction accepte. |
| `porteDuPoolR(P, j, e, pour)` | Ce que le mana dépensé apporte au sort : le marqueur de riot, la source qui a payé. |

| Donnée | Rôle |
|---|---|
| `RESTREINT_FUSIONNE` | Le temps d'un paiement, le restreint est déjà dans la réserve : le plan ne le compte pas deux fois. |

## js/forge/cartes/forgeInstants.js

Les instants : conditions, cibles, quantités. *2 fonctions, 100 lignes, 5.2 Ko.*

| Fonction | Rôle |
|---|---|
| `forcesAuLancement(P, j)` | Ce que le lanceur avait en jeu à l'instant où il lance le sort : les forces de ses créatures. |
| `recherchesAdversaires(P, j)` | — |

## js/forge/cartes/forgeInstantsB.js

Les instants : mémoires, tours en plus, combats. *4 fonctions, 219 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `contreElement(P, it, env, dest)` | Un élément de la pile, qu'il soit un sort ou une capacité, retiré de la pile. |
| `elementDePileValide(P, it, filtre, env)` | « Spell.OppCtrl,Activated.OppCtrl,Triggered.OppCtrl » : l'élément de la pile répond-il à l'un des filtres ? |
| `totalMarqueurs(o)` | —— Proliférer, puis faire disparaître quelques-uns de ceux qui ont reçu un marqueur ——— |
| `demarreTourEnPlus(P, e)` | — |

## js/forge/cartes/forgeInstantsC.js

Les instants : la pile, les coûts facultatifs. *0 fonctions, 131 lignes, 7 Ko.*

## js/forge/cartes/forgeInstantsD.js

Les instants : mots accordés, vie, déclarations. *5 fonctions, 140 lignes, 8.5 Ko.*

| Fonction | Rôle |
|---|---|
| `suspendEnExil(P, objets)` | Les marqueurs de temps posés en exilant la carte (`WithCountersType$ TIME`) sont des marqueurs ordinaires : la suspension les compte à part (`o.temps`), sans quoi la carte se lancerait… |
| `pompeSuspend(t)` | — |
| `vieInperdable(P, j)` | — |
| `estRebuke(t, face)` | Le motif d'une capacité qui n'a pas d'autre forme : l'effet pose, pour le tour, « quand ce permanent blesse celui qui a lancé le sort, sacrifie-le ; son contrôleur perd 2 points de vie ». |
| `marqueDirection(P, cle, j)` | Pour un tour, celui qui a lancé le sort répond à la place du joueur qui déclare. |

## js/forge/cartes/forgeInstantsE.js

Les instants : filtres, marqueurs, piles, coûts. *0 fonctions, 236 lignes, 14 Ko.*

| Donnée | Rôle |
|---|---|
| `marqueurDeSorteDite` | Un marqueur d'une sorte dite (Plague Boiler, Guile) se pose même quand il n'y en a aucun : js/forge/regles/forgeEffetsH.js. |

## js/forge/cartes/forgeInstantsF.js

Les instants : la pile, la réserve, les dés. *1 fonctions, 127 lignes, 7.6 Ko.*

| Fonction | Rôle |
|---|---|
| `motifStoryweave(t, face)` | — |

| Donnée | Rôle |
|---|---|
| `PREVENT_PAR` | — |

## js/forge/cartes/forgeInstantsG.js

Les instants : un nombre de cibles annoncé. *5 fonctions, 88 lignes, 5.6 Ko.*

| Fonction | Rôle |
|---|---|
| `sortXCibles(effet)` | Un sort dont un emplacement de cible se compte en X ? |
| `choisitXAvant(P, j, s, d, cout0, nid, autre)` | Choisir X avant les cibles : au plus ce que le mana permet, et ce que les cibles légales offrent. |
| `exileFacultatif(t)` | « As an additional cost, you may exile any number of blue cards from your hand » : le nombre, `Y`, n'est pas écrit ; la statique est acceptée, et chaque nombre possible devient une façon… |
| `avecRemise(c, n)` | La remise d'un sort à X (March of Wretched Sorrow : {X}{B}, deux de moins par carte exilée) porte sur tout le générique, X compris : X se choisit, puis la remise s'applique. |
| `sansRemise(cout, x)` | Le solveur, le paiement et le choix du mana voient un coût sans X, déjà remisé. |

## js/forge/regles/forgeManaRestreintB.js

Engager à la main une source de mana restreint. *2 fonctions, 62 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `actionsManaRestreint(P, j)` | Les actions de mana restreint d'un joueur qui paie à la main : une par source et par couleur. |
| `libelleRestriction(valid)` | Ce que ce mana paie, en mots : « créatures », « instants et rituels », sinon la restriction de Forge. |

## js/forge/regles/forgeClones.js

Un clone qui garde les marqueurs de son modèle. *0 fonctions, 34 lignes, 1.9 Ko.*

## js/forge/lecture/forgeFiltresE.js

Des filtres et des désignations qui n'étaient lus de personne. *6 fonctions, 242 lignes, 18 Ko.*

| Fonction | Rôle |
|---|---|
| `noteLotDeclencheur(P, t, e, s, env, juge)` | Tous les évènements du lot qui répondent au déclencheur : ce que `TriggeredCards` désigne ensuite. |
| `lotDe(env)` | — |
| `objetsDeIds(P, ids)` | — |
| `memoObjets(P, env)` | — |
| `creaturesDe(P, pred)` | — |
| `refObjetFiltre(P, ref, env)` | L'objet que désigne la fin d'un `sharesCardTypeWith X` : `Exiled`, `TriggeredCardLKICopy`, `AttachedBy Targeted.Creature`. |

| Donnée | Rôle |
|---|---|
| `BASIQUES_F` | —— Les filtres ———————————————————————————————————————————————————— |
| `TYPES_PARTAGES` | — |
| `SOUSTYPES_TERRAIN_F` | Les sous-types de terrain (hors basiques) : Desert, Gate, Locus, Urza's… sans les confondre avec ceux d'une créature. |
| `TYPES_AU_CHOIX` | Giver of Runes : « protection from colorless or from the color of your choice » ; Pippin : « from the card type of your choice ». |

## js/forge/lecture/forgeFiltresF.js

Des propriétés de filtre, VI. *0 fonctions, 24 lignes, 1 Ko.*

## js/forge/regles/forgeVieDuTour.js

Les joueurs que la vie perdue ce tour désigne. *0 fonctions, 19 lignes, 1.3 Ko.*

## js/forge/cartes/forgeRituels.js

Les rituels d'EDHREC. *0 fonctions, 187 lignes, 12 Ko.*

## js/forge/cartes/forgeRituelsB.js

Les rituels d'EDHREC : boucles, votes, saisons. *2 fonctions, 189 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `animeRevenus(P, t, env, touches, nouveaux)` | `StaticEffect$ Animate` (Dance of the Manse : des créatures 4/4 si X vaut 6 ou plus ; Ghouls' Night Out : des Zombies noirs). |
| `plafondXEclair(P, j, d)` | Silver Scrutiny : « as though it had flash if X is 3 or less » — hors de la vitesse d'un rituel, X ne passe pas le plafond. |

## js/forge/cartes/forgeArtefacts.js

Les artefacts d'EDHREC. *0 fonctions, 79 lignes, 4.8 Ko.*

## js/forge/cartes/forgeArtefactsB.js

Les artefacts d'EDHREC : coûts, joueurs, mots-clés. *1 fonctions, 138 lignes, 8.3 Ko.*

| Fonction | Rôle |
|---|---|
| `taxePhyrexienneAttaque(P, o, def)` | —— Attaquer en payant {W/P} —————————————————————————————————————————— |

## js/forge/cartes/forgeRituelsC.js

Les rituels d'EDHREC : les derniers, premier lot. *1 fonctions, 64 lignes, 4 Ko.*

| Fonction | Rôle |
|---|---|
| `metFaceCachee(P, o, force, endurance, typesTxt)` | Une créature face cachée : 2/2 sans nom (ou ce que l'effet dit), ses types et sa force à elle (Illithid Harvester, Cybership). |

## js/forge/cartes/forgeRituelsD.js

Les rituels d'EDHREC : votes, groupes, choix secrets. *0 fonctions, 179 lignes, 11 Ko.*

## js/forge/cartes/forgeRituelsE.js

Les rituels d'EDHREC : les mots-clés qui changent le coût. *5 fonctions, 165 lignes, 9.3 Ko.*

| Fonction | Rôle |
|---|---|
| `coutRepetable(c)` | — |
| `foisAutre(autre, k)` | — |
| `coutEscaladeAutre(P, j, s, d, effets, autre)` | Autant de fois la part de plus que de modes au-delà du premier ; on lâche les derniers modes tant qu'on ne peut pas. |
| `prowlPossible(P, j, d)` | Un joueur a-t-il blessé en combat un adversaire, ce tour, avec une créature du même type que le sort ? |
| `aDecay(o)` | — |

| Donnée | Rôle |
|---|---|
| `PARTS_REPETABLES` | Une part de coût non-mana qui sait se payer plusieurs fois : des créatures engagées, une défausse, de l'énergie, de la vie, des cartes exilées du cimetière. |
| `REPETES` | — |

## js/forge/cartes/forgeRituelsF.js

Les rituels d'EDHREC : les derniers choix. *2 fonctions, 169 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `typesContemplables(P, j, o, n)` | Les types de créature qu'au moins n créatures — sur le champ ou en main — portent. |
| `defTexteChange(def, de, vers)` | La définition, recopiée, avec un mot de type remplacé partout où il s'écrit (sous-types en minuscules, filtres en majuscule initiale). |

| Donnée | Rôle |
|---|---|
| `ETAPES_COMBAT_DIRIGE` | —— Diriger un adversaire, le temps d'un combat —————————————————————————— |

## js/forge/cartes/forgeArtefactsC.js

Les artefacts d'EDHREC : de petites pièces. *0 fonctions, 102 lignes, 6.6 Ko.*

## js/forge/cartes/forgeArtefactsD.js

Les artefacts d'EDHREC : l'équipage. *1 fonctions, 80 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `valeurEquipage(P, x)` | — |

## js/forge/cartes/forgeArtefactsE.js

Les artefacts d'EDHREC : le mana et les sorts lancés. *2 fonctions, 198 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `rippleTenable(t)` | « Spells you cast have ripple 4 » : à chaque sort lancé, on peut révéler le dessus et lancer gratuitement les cartes de même nom ; le reste file sous la bibliothèque. |
| `CAP_RIPPLE(n)` | — |

| Donnée | Rôle |
|---|---|
| `statiqueSansRipple` | — |

## js/forge/cartes/forgeArtefactsF.js

Les artefacts d'EDHREC : des cartes qui changent de règle. *2 fonctions, 119 lignes, 8 Ko.*

| Fonction | Rôle |
|---|---|
| `remplAnime(op, t)` | — |
| `CAP_PERSIST(id)` | —— Persist ————————————————————————————————————————————————— |

| Donnée | Rôle |
|---|---|
| `REMPL_ANIME` | —— Des remplacements portés par la carte ——————————————————————————— |

## js/forge/cartes/forgeArtefactsG.js

Les artefacts d'EDHREC : l'équipement. *0 fonctions, 82 lignes, 5.2 Ko.*

## js/forge/cartes/forgeArtefactsH.js

Les artefacts d'EDHREC : dés, jetons, début de tour. *0 fonctions, 105 lignes, 6.5 Ko.*

## js/forge/regles/forgeAttaches.js

Quand un attachement se pose. *0 fonctions, 66 lignes, 3.4 Ko.*

## js/forge/cartes/forgeArtefactsI.js

Les artefacts d'EDHREC : le combat. *0 fonctions, 97 lignes, 6.2 Ko.*

## js/forge/cartes/forgeArtefactsJ.js

Les artefacts d'EDHREC : les remplacements. *3 fonctions, 175 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `aForme(P, forme, j)` | — |
| `lotDeCopies(f)` | Un lot de copies : la boucle d'un mot-clé, ou l'effet d'une carte ; s'il y en a eu, une de plus. |
| `vivifie(P, o)` | « During your turn, this Vehicle is also an artifact creature » : à l'entrée et au début de chaque tour de son contrôleur. |

## js/forge/cartes/forgeEnchantements.js

Les enchantements d'EDHREC : de petites pièces. *0 fonctions, 105 lignes, 6.4 Ko.*

## js/forge/cartes/forgeEnchantementsB.js

Les enchantements d'EDHREC : les sagas. *1 fonctions, 65 lignes, 3.5 Ko.*

| Fonction | Rôle |
|---|---|
| `chapitreInitial(P, o)` | Le premier chapitre — ou, pour une saga qui se lit à l'avance, celui qu'on choisit, seul. |

## js/forge/cartes/forgeEnchantementsC.js

Les enchantements d'EDHREC : des effets au détail. *1 fonctions, 115 lignes, 8 Ko.*

| Fonction | Rôle |
|---|---|
| `jouableExilSi(P, o)` | — |

## js/forge/cartes/forgeEnchantementsD.js

Les enchantements d'EDHREC : des filtres, des déclencheurs. *0 fonctions, 122 lignes, 7.3 Ko.*

## js/forge/cartes/forgeEnchantementsE.js

Les enchantements d'EDHREC : des effets au détail (suite). *0 fonctions, 127 lignes, 7.5 Ko.*

## js/forge/cartes/forgeEnchantementsF.js

Les enchantements d'EDHREC : le hasard et la pile. *2 fonctions, 132 lignes, 7.7 Ko.*

| Fonction | Rôle |
|---|---|
| `changeX(P, it, x)` | Le X d'un sort se lit sur la pile, et sur la carte elle-même : c'est elle que lit un permanent qui entre avec X marqueurs. |
| `modifieJet(P, j, total, faces)` | Un seul dé, un seul décalage par tour et par source (Night Shift of the Living Dead). |

## js/forge/cartes/forgeEnchantementsG.js

Les enchantements d'EDHREC : le déphasage. *1 fonctions, 83 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `phaseSelonHote(t, face)` | Les deux effets sont des marques sur les entrées déphasées. |

## js/forge/cartes/forgeEnchantementsH.js

Les enchantements d'EDHREC : les types notés. *2 fonctions, 73 lignes, 5 Ko.*

| Fonction | Rôle |
|---|---|
| `estTripleTriad(t, face)` | — |
| `gratuitCeTour(P, o)` | — |

## js/forge/regles/forgeBlocMultiple.js

Un bloqueur qui arrête plusieurs attaquants. *5 fonctions, 57 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `blocsSupDe(P, b)` | Combien d'attaquants de plus ce bloqueur peut arrêter. |
| `blocSupplementaire(P, cb, b, a)` | Un deuxième blocage de `b`, contre un attaquant qu'il n'arrête pas déjà. |
| `retireBloc(cb, b, a)` | Un bloqueur ne bloque plus cet attaquant ; il garde les autres. |
| `attaquantsBloques(P, b)` | Les attaquants, encore sur le champ, que ce bloqueur arrête. |
| `repartitionBloqueur(P, b, a, force)` | Les coups d'un bloqueur : un seul attaquant, ou sa force répartie comme son contrôleur le décide ; faute de choix, de quoi tuer chaque attaquant dans l'ordre, le reste au dernier. |

## js/forge/lecture/forgeParamsD.js

Quelques paramètres de plus. *0 fonctions, 35 lignes, 1.7 Ko.*

## js/forge/lecture/forgeParamsE.js

Retenir ce qu'un effet de masse a touché. *0 fonctions, 57 lignes, 3 Ko.*

## js/forge/lecture/forgeParamsF.js

Des paramètres d'effets de plus. *0 fonctions, 25 lignes, 1.2 Ko.*

## js/forge/motsCles/forgeMotsClesK.js

Amplify, Ripple. *1 fonctions, 37 lignes, 1.6 Ko.*

| Fonction | Rôle |
|---|---|
| `amplifieEntree(P, o)` | — |

## js/forge/motsCles/forgeHante.js

Haunt. *0 fonctions, 42 lignes, 2.3 Ko.*

## js/forge/lecture/forgeExprJ.js

Chroma, le dessus de la bibliothèque, les scrys, et. *0 fonctions, 66 lignes, 3.3 Ko.*

| Donnée | Rôle |
|---|---|
| `LETTRE_COULEUR` | — |

## js/forge/lecture/forgeParamsG.js

Paramètres que le moteur jugeait déjà, filtres de combat. *0 fonctions, 37 lignes, 2.4 Ko.*

## js/forge/lecture/forgeParamsH.js

Radiance, « destroy instead of sacrifice », Seek à plusieurs types. *2 fonctions, 49 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `memeCouleur(P, a, b)` | — |
| `compagnesDeCouleur(P, c)` | — |

## js/forge/regles/forgeVitesseMax.js

« Max speed — … » : ce que la vitesse maximale accorde. *2 fonctions, 62 lignes, 3.3 Ko.*

| Fonction | Rôle |
|---|---|
| `nomAccordeVitesse(t, cle)` | Le nom unique d'un SVar accordé par la statique, ou null. |
| `defaitVitesseMax(f)` | Défait les statiques « Max speed » d'une face, en place. |

## js/forge/regles/forgeAttacheHote.js

« Equipped creature has "{T}, Unattach ~: …" ». *1 fonctions, 35 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `hoteDuCout(P, o, c)` | L'Équipement attaché à cette créature qui lui accorde la capacité de ce coût. |

## js/forge/regles/forgeTaxeExil.js

« Its owner may play it. A spell cast this way costs {2} more. ». *1 fonctions, 36 lignes, 1.9 Ko.*

| Fonction | Rôle |
|---|---|
| `fondTaxePermission(f)` | Fond la hausse de coût dans la permission, face par face. |

| Donnée | Rôle |
|---|---|
| `HAUSSE_PERMISSION` | — |

## js/forge/regles/forgeMainVisee.js

Une carte de la main d'un joueur visé. *0 fonctions, 29 lignes, 1.9 Ko.*

| Donnée | Rôle |
|---|---|
| `MAIN_VISEE` | — |

## js/forge/lecture/forgeChoixE.js

« Choose a card type ». *2 fonctions, 15 lignes, 1 Ko.*

| Fonction | Rôle |
|---|---|
| `choixTypeCarteLibre(t)` | — |
| `avecTousLesTypes(t)` | — |

## js/forge/regles/forgeHausseCouleur.js

« Black spells you cast cost {B} more to cast ». *1 fonctions, 31 lignes, 1.7 Ko.*

| Fonction | Rôle |
|---|---|
| `hausseCouleur(t)` | Un coût de mana pur, qui frappe les sorts selon un filtre. |

## js/forge/regles/forgeControleEngage.js

« …for as long as ~ remains tapped ». *2 fonctions, 33 lignes, 1.9 Ko.*

| Fonction | Rôle |
|---|---|
| `controleJusquaDegage(t)` | — |
| `sansDegage(t)` | — |

| Donnée | Rôle |
|---|---|
| `PARTS_CONTROLE` | — |

## js/forge/regles/forgeFinCombat.js

« Exile the token at end of combat ». *1 fonctions, 27 lignes, 1.4 Ko.*

| Fonction | Rôle |
|---|---|
| `sansExileCombat(t)` | — |

## js/forge/regles/forgeActiveurs.js

« Any player may activate this ability ». *1 fonctions, 48 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `activeParAutrui(k, j, o)` | Le joueur j peut-il activer cette capacité sur un permanent qu'il ne contrôle pas ? |

| Donnée | Rôle |
|---|---|
| `ACTIVEURS_FORGE` | — |

## js/forge/regles/forgeSansDegats.js

« Prevent all damage that would be dealt to ~ ». *0 fonctions, 31 lignes, 1.7 Ko.*

| Donnée | Rôle |
|---|---|
| `TEXTE_SANS_DEGATS` | — |

## js/forge/regles/forgeRetraits.js

« …is no longer an Equipment / a creature ». *1 fonctions, 37 lignes, 1.9 Ko.*

| Fonction | Rôle |
|---|---|
| `retraitsTenables(t)` | — |

## js/forge/regles/forgeMarqueursJoueur.js

« Whenever you get one or more {E} ». *0 fonctions, 19 lignes, 1.1 Ko.*

## js/forge/regles/forgeMarqueursPlafond.js

« This ability can't cause the total number of counters to be greater than N ». *0 fonctions, 16 lignes, 0.9 Ko.*

## js/forge/regles/forgeHistoire.js

Storied et l'histoire durable. *1 fonctions, 30 lignes, 1.4 Ko.*

| Fonction | Rôle |
|---|---|
| `histoireDe(P, j)` | — |

## js/forge/regles/forgeAnte.js

« Remove CARDNAME from your deck before playing if you're not playing for ante ». *0 fonctions, 13 lignes, 0.7 Ko.*

| Donnée | Rôle |
|---|---|
| `TEXTE_ANTE` | — |

## js/forge/motsCles/forgeSuspensionX.js

la suspension à X variable. *0 fonctions, 42 lignes, 1.9 Ko.*

## js/forge/regles/forgeLimiteActivations.js

« si cette capacité a été activée quatre fois ce tour ». *0 fonctions, 23 lignes, 1.1 Ko.*

## js/forge/regles/forgeMarqueursChaque.js

« for each kind of counter on target, give another counter of that kind ». *1 fonctions, 32 lignes, 1.6 Ko.*

| Fonction | Rôle |
|---|---|
| `genresPortes(P, x)` | — |

| Donnée | Rôle |
|---|---|
| `ECRITURE_GENRE` | L'écriture de Forge pour un genre que le moteur nomme autrement. |

## js/forge/regles/forgeCloneProchain.js

copier « jusqu'à votre prochain tour ». *0 fonctions, 28 lignes, 1.5 Ko.*

## js/forge/motsCles/forgeMorphAutre.js

retourner en payant autre chose que du mana. *0 fonctions, 36 lignes, 1.7 Ko.*

## js/forge/motsCles/forgeSoifX.js

« Bloodthirst X ». *0 fonctions, 25 lignes, 1.2 Ko.*

## js/forge/regles/forgePietinePW.js

« Trample over planeswalkers ». *1 fonctions, 24 lignes, 1.3 Ko.*

| Fonction | Rôle |
|---|---|
| `coupsPietinePW(P, a, cible, n, reste)` | Les coups d'une part de dégâts : un seul, sauf piétineur sur planeswalker au-delà de sa loyauté. |

## js/forge/motsCles/forgeChampionListe.js

« Champion a Goblin or Shaman ». *0 fonctions, 17 lignes, 1 Ko.*

## js/forge/regles/forgeReductionVariante.js

« costs {2} less to cast if it's bargained ». *3 fonctions, 63 lignes, 3.6 Ko.*

| Fonction | Rôle |
|---|---|
| `montantVariante(v)` | Un nombre, ou une SVar qu'on évalue au lancement (Henzie : les fois où le commandant a été lancé). |
| `reductionVariante(P, j, o, variante)` | Ce que la variante retire au coût générique, en additionnant les statiques en jeu et celles du sort lui-même. |
| `essaieReduit(P, j, o, essaie)` | — |

| Donnée | Rôle |
|---|---|
| `VARIANTES_REDUITES` | Le dash aussi (Warbringer, « dash costs you pay cost {2} less »), lot F242. |

## js/forge/regles/forgeReduitTypes.js

« the first instant or sorcery spell you cast each turn costs {3} less ». *0 fonctions, 26 lignes, 1.3 Ko.*

| Donnée | Rôle |
|---|---|
| `TYPE_SORT` | — |
| `SORTS_PAR_TYPES` | — |

## js/forge/regles/forgeAttaqueVers.js

« target creature attacks target opponent this turn if able ». *2 fonctions, 40 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `estAttaqueVers(t, face)` | — |
| `attaqueVersActive(P, o)` | — |

## js/forge/motsCles/forgeTravailEquipe.js

Teamwork N. *0 fonctions, 43 lignes, 2.1 Ko.*

## js/forge/motsCles/forgeEpique.js

Epic. *0 fonctions, 46 lignes, 2.2 Ko.*

## js/forge/regles/forgePermisFlash.js

« you may cast them as though they had flash ». *0 fonctions, 18 lignes, 0.8 Ko.*

## js/forge/regles/forgeVoyageTemps.js

« time travel ». *0 fonctions, 28 lignes, 1.6 Ko.*

## js/forge/regles/forgeTypeAuHasard.js

« choose a random creature type from those in target opponent's deck ». *1 fonctions, 24 lignes, 1.4 Ko.*

| Fonction | Rôle |
|---|---|
| `typeDuDeck(t)` | — |

## js/forge/regles/forgeTransforme.js

Le permanent qui montre sa face arrière. *0 fonctions, 19 lignes, 0.9 Ko.*

## js/forge/regles/forgeCompteRetraits.js

« counters removed this turn ». *2 fonctions, 49 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `noteEnergiePerdue(P, j, n)` | — |
| `forgeJoueurOk(P, j, filtre, env)` | Un joueur répond à « You » ou « Opp » vu du contrôleur de la source. |

## js/forge/regles/forgeReflexeChaque.js

un déclencheur réflexe par objet retenu. *0 fonctions, 26 lignes, 1.6 Ko.*

## js/forge/motsCles/forgeGardeCouts.js

la garde qui se paie en autre chose que du mana. *0 fonctions, 26 lignes, 1.4 Ko.*

## js/forge/regles/forgeDevores.js

« for each creature it devoured ». *0 fonctions, 21 lignes, 1 Ko.*

## js/forge/lecture/forgeFiltresTour.js

des filtres qui se lisent sur le tour ou la pile. *0 fonctions, 42 lignes, 2.2 Ko.*

## js/forge/regles/forgeTapeur.js

« whenever you tap an untapped creature an opponent controls ». *0 fonctions, 30 lignes, 1.6 Ko.*

## js/forge/forgeCartesJeton.js

« create four Reassembling Skeleton token cards ». *0 fonctions, 41 lignes, 2.5 Ko.*

## js/forge/regles/forgeSoiCimetiere.js

« when ~ is put into your graveyard, exile it ». *0 fonctions, 21 lignes, 1.3 Ko.*

## js/forge/regles/forgeCamoufle.js

Cloak. *0 fonctions, 26 lignes, 1.6 Ko.*

## js/forge/lecture/forgeParamsSimples.js

des paramètres que le moteur lisait déjà. *0 fonctions, 16 lignes, 1.1 Ko.*

## js/forge/regles/forgeMainVide.js

Hellbent, hors des conditions de capacité. *0 fonctions, 18 lignes, 0.9 Ko.*

## js/forge/motsCles/forgeAvecMots.js

Les mots-clés imprimés comme filtre, et des. *1 fonctions, 73 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `porteurDe(P, src)` | La créature à laquelle la source est attachée, si elle est au champ. |

| Donnée | Rôle |
|---|---|
| `MOTS_FILTRE` | Le filtre et la tête de ligne `K:` qu'il cherche. |

## js/forge/lecture/forgeExprJoueurs.js

Ce que les joueurs ont subi, et le mana payé. *2 fonctions, 84 lignes, 5.1 Ko.*

| Fonction | Rôle |
|---|---|
| `tresorsDe(P, sources)` | Combien des sources d'un paiement étaient des Trésors. |
| `manaPaye(env)` | Le mana payé pour ce qui se résout : celui de la capacité, sinon celui du sort. |

## js/forge/lecture/forgeParamsI.js

Des paramètres d'effet de plus, et le leurre choisi. *0 fonctions, 65 lignes, 2.9 Ko.*

## js/forge/lecture/forgeParamsJ.js

Lot F181 : supertypes retirés, attaque seule. *0 fonctions, 49 lignes, 2.5 Ko.*

| Donnée | Rôle |
|---|---|
| `COMPTE_COMME` | — |

## js/forge/lecture/forgeParamsK.js

Lot F182 : la condition jugée sur la carte qui. *0 fonctions, 39 lignes, 1.7 Ko.*

## js/forge/lecture/forgeParamsL.js

Lot F183 : propriétaires désignés, et l'attaque. *0 fonctions, 64 lignes, 3.4 Ko.*

## js/forge/lecture/forgeParamsM.js

Lot F184 : la source retenue par ses jetons, la. *0 fonctions, 40 lignes, 2.3 Ko.*

## js/forge/lecture/forgeParamsN.js

Lot F185 : quelques désignations et quantités de plus. *0 fonctions, 29 lignes, 1.4 Ko.*

## js/forge/lecture/forgeParamsO.js

Lot F186 : couleurs comptées, combat et marqueurs. *3 fonctions, 146 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `imageAvantDepart(P, id)` | La mémoire peut tenir la carte déjà arrivée au cimetière : sa dernière image sur le champ de bataille est celle de l'objet qui y menait. |
| `protectionsDuMot(kw)` | Les couleurs et les filtres d'une protection, lus comme le fait la carte qui l'imprime (js/forge/motsCles/forgeMotsCles.js `motCleForge()`). |
| `couleursChoisies(P, src)` | Les couleurs choisies en entrant (Flickering Ward, Pentarch Ward) : une ou plusieurs selon la carte. |

| Donnée | Rôle |
|---|---|
| `COMPARE_COULEURS` | — |

## js/forge/lecture/forgeParamsP.js

Lot F187 : auras, dessus et dessous, joueurs désignés. *0 fonctions, 97 lignes, 5.3 Ko.*

## js/forge/lecture/forgeParamsQ.js

Lot F188 : jouer avec un autre coût que le sien. *1 fonctions, 41 lignes, 2 Ko.*

| Fonction | Rôle |
|---|---|
| `coutRemplacePermis(t)` | Le coût de remplacement, s'il en est un qu'on sait payer ; `null` pour « 0 » et la vie, que js/forge/regles/forgeCoutsC.js tient déjà. |

## js/forge/lecture/forgeParamsR.js

Lot F189 : des lots qui se mesurent, des dégâts. *2 fonctions, 139 lignes, 7.9 Ko.*

| Fonction | Rôle |
|---|---|
| `lotDeTete(P, tete, env)` | Les objets qu'une tête d'expression rassemble, ou rien si elle n'est pas de ce lot. |
| `partagentUnType(P, l)` | « If all cards exiled with this Saga share a card type » : Forge compare ce nombre à celui des cartes exilées ; il vaut donc ce nombre quand un type de carte leur est commun à toutes, et… |

| Donnée | Rôle |
|---|---|
| `GROUPE` | — |

## js/forge/lecture/forgeParamsS.js

Lot F190 : la cible qu'un autre joueur choisit. *0 fonctions, 91 lignes, 5.9 Ko.*

| Donnée | Rôle |
|---|---|
| `CHOISISSEURS_DESIGNES` | — |
| `API_CHOISISSEUR` | — |

## js/forge/lecture/forgeParamsT.js

Lot F191 : traversées ignorées, pair ou impair,. *2 fonctions, 94 lignes, 5.1 Ko.*

| Fonction | Rôle |
|---|---|
| `traverseesIgnorees(P, b)` | Les traversées que le bloqueur peut ignorer : `Landwalk:Swamp` donne « Swamp ». |
| `pariteSouhaitee(P, j)` | L'IA choisit la parité où l'adversaire a le plus de force, moins la sienne : ce que Thanos détruit, ce dont Lavabrink se protège. |

## js/forge/lecture/forgeParamsU.js

Lot F192 : ce dont le tour se souvient, et des. *2 fonctions, 137 lignes, 9.5 Ko.*

| Fonction | Rôle |
|---|---|
| `defenseurCle(d)` | Le défenseur d'un attaquant, joueur ou planeswalker, sous une forme qu'on compare. |
| `chromaDe(o, lettre)` | Les symboles d'une couleur dans un coût de mana, hybrides compris. |

| Donnée | Rôle |
|---|---|
| `LETTRES_COULEUR` | — |

## js/forge/lecture/forgeParamsV.js

Lot F193 : des mots-clés qu'un effet accorde. *4 fonctions, 89 lignes, 4.9 Ko.*

| Fonction | Rôle |
|---|---|
| `capacitesDuMot(kw, env)` | Les capacités d'un mot-clé, compilées hors de toute carte. |
| `partageMots(t)` | Sépare les mots-clés qu'on accorde ici de ceux que la pompe sait déjà. |
| `accordeMots(P, l, ici, t, env)` | — |
| `CAP_UNDYING(id)` | —— Undying accordé ———————————————————————————————————————————————— |

| Donnée | Rôle |
|---|---|
| `KW_DECLENCHEURS` | — |

## js/forge/lecture/forgeParamsW.js

Lot F194 : partager avec un filtre, ce que le. *1 fonctions, 120 lignes, 7.4 Ko.*

| Fonction | Rôle |
|---|---|
| `typesTerrain(P, x)` | Les types de terrain d'un objet, pour « shares a land type ». |

| Donnée | Rôle |
|---|---|
| `ZONES_VALID` | — |

## js/forge/lecture/forgeParamsX.js

Lot F195 : joueurs qui contrôlent le plus, dégâts. *2 fonctions, 146 lignes, 9.8 Ko.*

| Fonction | Rôle |
|---|---|
| `compteType(P, j, type)` | Combien de permanents d'un type un joueur contrôle (`Creature`, `Wizard`, `Land`). |
| `estPremier(n)` | —— Des nombres ———————————————————————————————————————————————————— |

## js/forge/lecture/forgeParamsY.js

Lot F196 : prévention accordée, contexte du. *0 fonctions, 58 lignes, 3.8 Ko.*

## js/forge/lecture/forgeParamsZ.js

Lot F197 : des paramètres isolés. *0 fonctions, 105 lignes, 6.1 Ko.*

| Donnée | Rôle |
|---|---|
| `MODES_PAR_ETAPE` | Les statiques qui ne valent qu'à une étape (Closing Statement, Final Word Phantom, Hand to Hand). |

## js/forge/cartes/forgeUniques.js

Lot F198 : ce qu'une seule carte demandait. *1 fonctions, 111 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `toursDepuis(P, j)` | Les tours joués depuis le début du dernier tour de ce joueur, celui en cours compris. |

## js/forge/cartes/forgeUniquesB.js

Lot F199 : ce qu'une seule carte demandait, II. *0 fonctions, 110 lignes, 6.5 Ko.*

## js/forge/regles/forgePompesAccords.js

Lot F200 : protection, équipement et. *6 fonctions, 112 lignes, 6 Ko.*

| Fonction | Rôle |
|---|---|
| `motsDe(t)` | — |
| `filtreProtection(v)` | Les filtres de protection écrits pour un sort (`Spell.Instant`) se lisent sur la carte du sort. |
| `protectionsAccordees(t)` | — |
| `coutTotal(c)` | —— Un second coût d'équipement ————————————————————————————————————— |
| `motsAPart(t)` | Ce que la pompe de base ne doit pas voir : l'équipement perpétuel, la mobilisation d'un sort. |
| `seulsAPart(t, reste)` | Une pompe sur la pile qui n'accorde que ces mots : la pompe de base, qui ne sait pas la pile, n'a rien à faire. |

| Donnée | Rôle |
|---|---|
| `KW_PROTECTION_ACCORDEE` | — |
| `KW_EQUIPE` | —— Les mots retirés de la pompe, accordés à part —————————————————————— |

## js/forge/cartes/forgeUniquesC.js

Lot F201 : ce qu'une seule carte demandait, III. *1 fonctions, 134 lignes, 7.3 Ko.*

| Fonction | Rôle |
|---|---|
| `retireMarqueursFin(P, quand)` | — |

## js/forge/cartes/forgeUniquesD.js

Lot F202 : ce qu'une seule carte demandait, IV. *2 fonctions, 80 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `tempsEnExil(P)` | —— Les marqueurs de temps d'une carte suspendue ——————————————————— |
| `emetTempsRetires(P, avant, par)` | Celui qui retire est nommé (`par`) : le déclencheur « whenever you remove » le lit (js/forge/cartes/forgeUniquesC.js). |

## js/forge/cartes/forgeUniquesE.js

Lot F203 : ce qu'une seule carte demandait, V. *0 fonctions, 84 lignes, 5.1 Ko.*

## js/forge/regles/forgeDeclencheursI.js

Lot F204 : des déclencheurs nouveaux. *1 fonctions, 75 lignes, 4.8 Ko.*

| Fonction | Rôle |
|---|---|
| `exercees(l)` | L'exertion se lit sur le drapeau `exerce` : posé à l'attaque (js/forge/regles/forgeStatiquesB.js) ou par un coût (js/jeu/jeuCoutsB.js). |

## js/forge/cartes/forgeUniquesF.js

Lot F205 : bloquer, garder ses blessures, conjurer. *2 fonctions, 113 lignes, 6.3 Ko.*

| Fonction | Rôle |
|---|---|
| `taxeBlocage(P, o, vie)` | La taxe d'un bloqueur, en mana ou en vie (`PayLife<1>`, Heat Wave). |
| `retireBloqueur(cb, b)` | — |

## js/forge/cartes/forgeUniquesG.js

Lot F206 : des mots à valeur hors du champ, des. *5 fonctions, 204 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `defAvecMot(def, kw)` | La définition d'un objet, avec un mot-clé de plus ; `CardManaCost` est le coût imprimé de la carte. |
| `motsAccordables(t)` | — |
| `resteDesMots(t, ici)` | — |
| `accordeMotsValeur(P, objets, mots, perpetuel)` | Accorder : pour toujours, la carte change de définition ; pour le tour, l'objet seul, que le nettoyage rend. |
| `zonesPompe(t)` | — |

| Donnée | Rôle |
|---|---|
| `KW_ACCORDABLE` | Le moteur ne lit pas ces mots en bits (`motsForge()`) : il faut la définition entière, compilée de nouveau. |
| `FACE_VIDE` | — |
| `LETTRE_PRODUITE` | « A land that could produce {C} » (Obsidian Charmaw) : les capacités de mana de l'objet, telles qu'elles sont en jeu. |

## js/forge/regles/forgeDeclencheursJ.js

Lot F207 : des gestes qui deviennent des. *2 fonctions, 99 lignes, 6 Ko.*

| Fonction | Rôle |
|---|---|
| `dephases(P)` | Ce qui était déphasé et se retrouve au champ : chaque chemin de retour passe par l'une de ces trois portes. |
| `emetRetoursDePhase(P, avant)` | — |

## js/forge/cartes/forgeUniquesH.js

Lots F208 et F209 : la vie, la pioche par le bas,. *5 fonctions, 136 lignes, 8.3 Ko.*

| Fonction | Rôle |
|---|---|
| `plusRiche(P)` | Le joueur qui a plus de vie que chacun des autres : personne, s'ils sont plusieurs en tête. |
| `piocheParLeBas(P, j)` | — |
| `celeritePretee(P, o)` | — |
| `motsPartages(P, liste, zone, filtre, env)` | « Gains flying if you control a creature with flying. |
| `partageLisible(v)` | — |

## js/forge/cartes/forgeUniquesI.js

Lot F210 : préparée, portes, permissions de. *1 fonctions, 83 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `portesOuvertes(P, j)` | —— Les portes ouvertes ——————————————————————————————————————————————— |

## js/forge/cartes/forgeUniquesJ.js

Lot F211 : l'exil au lieu du cimetière, le X. *0 fonctions, 69 lignes, 3.7 Ko.*

| Donnée | Rôle |
|---|---|
| `filtreExilPlay` | Le filtre du lancement en cours : `lanceDepuisEffet` ôte la marque d'exil à ce qu'il refuse. |
| `evtPanharmonicon` | L'évènement en cours de jugement, que `conditionForge` lit pour `ValidTarget$`. |

## js/forge/cartes/forgeUniquesK.js

Lot F212 : le X d'une couleur, qui pose les. *4 fonctions, 136 lignes, 7.9 Ko.*

| Fonction | Rôle |
|---|---|
| `manaXCouleur(c, x)` | Le coût où X devient autant de symboles de sa couleur : la recherche de sources n'a plus qu'à le payer. |
| `avecXSort(c, pour)` | Un sort lancé porte la couleur de son X sur sa définition, au cas où une réduction aurait recomposé le coût. |
| `decideurForge(P, v, env)` | Le joueur désigné décide à la place du contrôleur ; ce qui change reste à qui il est. |
| `cibleDuFiltre(P, c, v, s, env)` | Un des termes du filtre convient-il à cette cible ? Les joueurs par les termes de joueur, le reste par ceux d'objet. |

| Donnée | Rôle |
|---|---|
| `LETTRE_XCOULEUR` | —— Le X d'une seule couleur ————————————————————————————————————————— |

## js/forge/cartes/forgeUniquesL.js

Lot F213 : des dégâts d'effet tenus pour du. *0 fonctions, 61 lignes, 3.2 Ko.*

| Donnée | Rôle |
|---|---|
| `degatsDeCombatForces` | Vrai le temps d'un `DealDamage \| CombatDamage$ True` : `infligeDegats` le lit. |

## js/forge/motsCles/forgeIntensite.js

Lot F214 : l'intensité (Alchemy). *2 fonctions, 59 lignes, 2.6 Ko.*

| Fonction | Rôle |
|---|---|
| `intensiteDe(P, o)` | L'intensité d'un objet : celle de sa carte. |
| `objetsPartout(P)` | Tous les objets d'un joueur ou d'une table, où qu'ils soient : le champ, la pile et chaque zone de joueur. |

## js/forge/motsCles/forgeLicides.js

Lot F215 : les Licids. *3 fonctions, 85 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `coutLicide(t)` | Le coût qui met fin à l'effet, en mana seulement. |
| `licideTenable(t)` | — |
| `licidesRevocables(P, j)` | Les Licids qu'un joueur peut rendre à leur forme de créature maintenant. |

## js/forge/motsCles/forgeMutation.js

Lot F216 : la mutation (Ikoria). *3 fonctions, 109 lignes, 5.8 Ko.*

| Fonction | Rôle |
|---|---|
| `defMutation(d)` | La carte lancée en mutation : elle vise une créature non-Humain qu'on possède. |
| `defMutee(cartes)` | La définition du permanent fusionné : la carte du dessus, et les capacités de toutes. |
| `fusionne(P, item, sp, cible, base)` | — |

## js/forge/motsCles/forgeSpecialisation.js

Lot F217 : la spécialisation (Alchemy). *1 fonctions, 83 lignes, 4.4 Ko.*

| Fonction | Rôle |
|---|---|
| `couleursSpecialisation(o)` | Les couleurs selon lesquelles une carte défaussée spécialise. |

| Donnée | Rôle |
|---|---|
| `LETTRES_SPECIALISATION` | — |
| `COULEUR_DU_TERRAIN` | — |

## js/forge/motsCles/forgeDraft.js

Lot F218 : « draft a card from CARDNAME's spellbook ». *0 fonctions, 24 lignes, 1.4 Ko.*

## js/forge/motsCles/forgeHeist.js

Lot F219 : « heist target opponent's library ». *1 fonctions, 45 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `defVolee(d)` | Le double volé : la carte, et la permission de la lancer depuis l'exil. |

| Donnée | Rôle |
|---|---|
| `DEFS_VOLEES` | — |
| `TEXTE_PERMIS_VOL` | — |

## js/forge/regles/forgeJourNuit.js

Lot F220 : le jour et la nuit, par effet. *1 fonctions, 62 lignes, 2.9 Ko.*

| Fonction | Rôle |
|---|---|
| `changeJourNuit(P, v)` | Le seul endroit où le jour et la nuit changent : la statique qui l'interdit est consultée, les faces s'accordent, et un vrai changement émet son évènement. |

## js/forge/regles/forgeMelanges.js

Lot F221 : « whenever a player shuffles their. *0 fonctions, 36 lignes, 1.6 Ko.*

| Donnée | Rôle |
|---|---|
| `PARTIE_DU_HASARD` | — |

## js/forge/motsCles/forgeAssimilation.js

Lot F222 : assimiler (Star Trek). *0 fonctions, 32 lignes, 1.5 Ko.*

| Donnée | Rôle |
|---|---|
| `TYPE_ASSIMILE` | — |

## js/forge/regles/forgeCopiesChaque.js

Lot F223 : « copy the spell for each other. *2 fonctions, 83 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `autresCiblesDuSort(P, it, j, filtre, src, env)` | L'emplacement de l'unique cible d'un sort, et les autres candidats qu'il accepterait pour le joueur `j`, au filtre `filtre` près. |
| `copieVisant(P, j, it, pos, c)` | Une copie dont l'unique cible est remplacée. |

## js/forge/regles/forgePaieFois.js

Lot F224 : « you may pay {1}{G} any number of. *1 fonctions, 50 lignes, 2.5 Ko.*

| Fonction | Rôle |
|---|---|
| `manaFois(base, n)` | Le coût de base répété `n` fois. |

| Donnée | Rôle |
|---|---|
| `COUT_FOIS` | — |

## js/forge/cartes/forgeUniquesM.js

Lot F225 et suivants : des pièces isolées. *3 fonctions, 201 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `estRetenue(P, env, id)` | Une créature retenue, même si elle a changé d'identifiant depuis. |
| `domaineDe(P, j)` | Les types de terrain de base parmi les terrains d'un joueur. |
| `objetsDeZoneForge(P, t, env)` | Les cartes d'une zone autre que le champ (`ValidZone$ Exile`) : leurs marqueurs de temps changent sans passer par les remplacements des permanents. |

## js/forge/regles/forgeSansMarqueurs.js

Lot F227 : « players can't get counters »,. *3 fonctions, 60 lignes, 2.9 Ko.*

| Fonction | Rôle |
|---|---|
| `marqueurJoueurInterdit(P, j, genre)` | Une statique interdit-elle au joueur `j` les marqueurs de ce genre ? |
| `gardeMarqueurJoueur(P, J, champ, genre)` | Un champ numérique du joueur qui refuse les hausses interdites. |
| `mandataireMarqueurs(P, J, m)` | Les autres marqueurs du joueur (radiation, expérience…) : un mandataire. |

## js/forge/cartes/forgeUniquesN.js

Des tournures qui ne reviennent que sur deux ou trois cartes. *2 fonctions, 198 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `modelesDuNom(P, t, env)` | Les permanents dont on cherche le nom : les cartes choisies plus tôt, ou `Valid <filtre>`. |
| `incorporeCout(P, o, texte)` | « That card perpetually incorporates {1}{G} » : le coût s'allonge et les couleurs suivent. |

| Donnée | Rôle |
|---|---|
| `QUESTION_TYPE_DE_BASE` | Les clés sont écrites en entier : le vérificateur des langues ne lit que des clés littérales. |

## js/forge/regles/forgeEntretiensEffets.js

L'écho et l'entretien cumulatif qui ne se paient pas en mana. *1 fonctions, 85 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `cumulFaisable(P, s, genre, j)` | Combien de fois l'effet peut se faire : `Infinity` quand rien ne le borne. |

| Donnée | Rôle |
|---|---|
| `CUMUL_EFFETS_B` | Chaque forme : l'effet d'un paiement, écrit en Forge, et ce qu'il faut sur la table pour en faire `k`. |

## js/forge/cartes/forgeUniquesO.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesN.js. *8 fonctions, 211 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `sansTextesDePile(t)` | Une capacité sans ses textes d'affichage ; le contre d'un sort, pour chaque sort qui répond. |
| `statiquesPropresDuSort(P, s, mode)` | `EffectZone$ Stack` (Banefire, Demonfire, Dream Leash) : la statique vaut tant que le sort se lance ou se résout. |
| `avecXDuSort(P, s, env)` | « If X is 5 or more » : le X payé se lit sur la pile, que l'environnement d'une statique ou d'un remplacement ne porte pas. |
| `supersDe(s)` | — |
| `sansSupersAnimes(s)` | — |
| `defausseRegardeeFacultative(t)` | « Target opponent reveals their hand. You may choose a … card from it » (Extract the Truth) : le choix est à qui regarde, et il peut n'en prendre aucune. |
| `joueurImpose(P, o)` | Le joueur qu'une statique impose à cet attaquant, ou `null`. |
| `statiqueEngourdit(t, face)` | — |

| Donnée | Rôle |
|---|---|
| `SOI_LE_SORT` | — |
| `SUPERS_ANIMES` | « Becomes snow », « isn't snow » (Thermal Flux) : un supertype animé va aux supertypes, non aux sous-types où l'animation rangeait tout ce qui n'est pas un type de carte —… |
| `ATTAQUE_DESIGNEE` | « Attacks you each combat if able » (Alluring Siren), « attacks the chosen player » (Ruhan), « attack enchanted creature's controller » (Public Enemy) : la statique force l'attaque… |
| `KW_PAS_DE_DEGAGEMENT` | Exhaustion, Misstep, Mana Vapors : un effet accorde « doesn't untap during your next untap step » aux permanents d'un joueur, et s'exile au début de son dégagement. |
| `DEFENSEUR_PROPRIETE_B` | Les conditions sur le défenseur que le moteur ne lisait pas : le poison (Chained Throatseeker), la couronne (Crown-Hunter Hireling), le compte de terrains (Monstrous Hound), le cimetière… |

## js/forge/cartes/forgeUniquesP.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesO.js. *4 fonctions, 259 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `taxeEnPermanents(t)` | Le coût lisible d'une taxe en permanents, ou rien. |
| `taxesPermanentsDe(P, o, def)` | Les coûts en permanents qui frappent cet attaquant. |
| `zonesCibleInterdite(t)` | Les zones où une statique `CantTarget` protège : le champ si elle n'en dit rien (Tomik en nomme deux). |
| `familleDe(k, nom)` | — |

| Donnée | Rôle |
|---|---|
| `TAXE_ATTAQUE_PERMANENTS` | —— La taxe d'attaque en permanents ————————————————————————————————— |
| `FAMILLES_CAPACITE` | « Exhaust abilities of other permanents you control cost {2} less » (Boom Scholar), et de même les capacités de mise sous tension (Hulk) et de vantardise (Dragonkin Berserker) : la… |
| `FAMILLE_VISEE` | — |
| `SA_VARIANTES` | « Whenever you cast a kicked spell » (Verazol), « when you cast a spell for its warp cost » (Cantor of the Refrain) : la façon de lancer reste sur le sort (`varianteLance`,… |

## js/forge/cartes/forgeUniquesQ.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesP.js. *2 fonctions, 251 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `sansRegard(t)` | `Mode$ LookYouChoose` (Mind Warp, Extortion) : on regarde la main au lieu qu'elle soit révélée, le choix est le même — celui du lanceur. |
| `partsChacun(t)` | `SacValid$ Artifact & Land \| SacEachValid$ True` (Structural Collapse) : un permanent de chaque sorte, choisis l'un après l'autre — celui qui sert pour l'un ne sert plus pour l'autre —,… |

| Donnée | Rôle |
|---|---|
| `MEMOIRE_SEULE` | Un déclencheur statique sans zone qui ne fait que retenir ou oublier écoute de partout : Suffocation doit savoir, depuis la main, qu'un sort rouge vient de blesser son joueur. |
| `ZONES_MEMOIRE` | — |
| `ENCORE_VALEUR` | `Encore:X:XAlternative$ Number$ConvertedManaCost` (Graywaters Fixer) : X est la valeur de mana de la carte qui le reçoit, du mana générique. |
| `DEFENSEUR_CONTROLE_LISTE` | `UnlessDefender$ controlsEnchantment,Permanent.enchanted` (Godhunter Octopus) : la virgule sépare des filtres de carte, l'un ou l'autre suffit. |
| `LANCEUR_PIECE` | `Flipper$ TriggeredActivator` (Planar Chaos) : c'est le lanceur du sort qui joue la pièce ; ce qu'elle déclenche (« whenever a player wins a coin flip ») lui revient. |
| `COMPARE_DECLENCHEUR` | Les Oaths : « target player who controls more creatures than they do and is their opponent » — le joueur de référence est celui dont c'est l'entretien (`TriggeredPlayer`), non le… |

## js/forge/cartes/forgeUniquesR.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesQ.js. *7 fonctions, 270 lignes, 16 Ko.*

| Fonction | Rôle |
|---|---|
| `profaneTenable(t)` | La statique d'un permanent (`Activator$ You \| ReduceColor$ G`) et non celle du sort lui-même : le coût facultatif de base ne la voit pas. |
| `sortsExilables(P, j, o, c)` | — |
| `unlessLisible(s)` | La couverture : un coût « unless » qu'on ne sait pas lire rend la carte incomplète (Tourach's Chant, Kuroki) ; il passait inaperçu, n'étant qu'une suite de mots-clés de coût connus. |
| `porteursMarqueur(P, j, o, m)` | — |
| `attachInterdit(P, a, h)` | — |
| `typesCarteDe(P, o)` | — |
| `effetEveille(P, e)` | Azor, the Lawbringer, Sphinx's Decree : chaque tour de boucle pose un effet au nom du joueur (`EffectOwner$ Remembered`), qui dort jusqu'au prochain tour de ce joueur et s'éteint à la… |

| Donnée | Rôle |
|---|---|
| `QUANTITE_NOMMEE` | `PayLife<Y>`, `DamageYou<X>`, `Discard<Y/Card>`, `PayEnergy<N>` : la quantité est une SVar, calculée au moment de payer. |
| `PIOCHE_DE` | `Draw<1/Player.Activator>` (Shakedown Heavy, Academy Loremaster, Kuroki) : payer, c'est faire piocher ce joueur-là — le contrôleur de la capacité, le joueur du déclencheur ou le joueur visé. |
| `PIOCHEUR` | — |
| `MARQUEUR_UNLESS` | `AddCounter<1/M1M1/Creature.YouCtrl/…>` (Tourach's Chant) : le payeur pose le marqueur sur une créature à lui ; `…/CARDNAME>` (Cheering Crowd) : sur la carte même. |
| `TYPES_DE_BOUCLE` | Atraxa, Grand Unifier, Portent of Calamity : la boucle passe sur les types de carte présents parmi les cartes désignées (`ValidLibrary Card.IsImprinted`), chacun posé le temps d'un tour… |

## js/forge/cartes/forgeUniquesS.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesR.js. *3 fonctions, 270 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `entreeDeclenche(e)` | L'évènement part quand l'élément est prêt, juste avant qu'il monte : la collecte suivante de `stabilise()` place la réponse au-dessus de lui. |
| `capaciteDeclenchee(P, env)` | L'élément de pile que l'évènement désigne, s'il y est encore. |
| `conversionEmpruntee(t)` | Drana and Linvala, Scheming Fence : « you may spend mana as though it were mana of any type to activate those abilities ». |

## js/forge/cartes/forgeUniquesT.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesS.js. *1 fonctions, 296 lignes, 18 Ko.*

| Fonction | Rôle |
|---|---|
| `blessuresAdverses(P, j)` | « An opponent has been dealt damage this turn » (Bloodcrazed Goblin, Antagonism) : les blessures reçues par les adversaires du joueur nommé. |

| Donnée | Rôle |
|---|---|
| `JOUEUR_DE_TETE` | — |
| `PARAMS_AFFICHES` | Le titre d'une annonce, l'invite d'un choix, un message au journal de Forge : ils décrivent ce que le joueur voit, sans rien changer au jeu. |
| `JUGE_DEPUIS` | `TargetedCard.sameName`, `Remembered.sameName` (Surgical Extraction, Extirpate, Crumble to Dust, Lobotomy), `Targeted.Creature+sameName` (Bifurcate), `Aura.AttachedTo Targeted` (Strip… |
| `JUGE_DEPUIS_MOT` | — |

## js/forge/cartes/forgeUniquesU.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesT.js. *10 fonctions, 280 lignes, 17 Ko.*

| Fonction | Rôle |
|---|---|
| `joueurCibleInterdit(P, j, s, ctrl)` | Peace Talks : « players and permanents can't be the targets of spells or activated abilities ». |
| `entreeChezAdversaire(face, r)` | Captive Audience, Pendant of Prosperity, Abby : « enters under the control of an opponent of your choice ». |
| `hausseRetenues(t)` | Invasion of Gobakhan : « spells cast from among cards exiled this way cost {2} more ». |
| `typeSA(f)` | — |
| `formeSA(f)` | — |
| `formesSA(v)` | — |
| `listeSA(v)` | — |
| `taxeManaLoyaute(t)` | Eidolon of Obstruction : « loyalty abilities of planeswalkers your opponents control cost {1} more to activate ». |
| `manaLoyaute(P, j, o, k)` | — |
| `reduitVariante(t)` | — |

| Donnée | Rôle |
|---|---|
| `DESSUS_AUTRUI` | Etrata : « cloak the top card of that player's library » ; Thieving Amalgam : « manifest the top card of that player's library ». |
| `SA_TYPE` | Danitha : « whenever you cast an Equipment spell or a spell that targets a creature you control » (`ValidSA$ Spell.Equipment,Spell.IsTargeting Valid Creature.YouCtrl`). |
| `VARIANTE_SPELL` | Vine Gecko : « the first kicked spell you cast each turn costs {1} less » ; Memory Crystal : « buyback costs cost {2} less ». |

## js/forge/cartes/forgeUniquesV.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesU.js. *5 fonctions, 230 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `rachatEffet(t, face)` | Nafs Asp, Glass Asp, Quenchable Fire : un effet qui frappera « at the beginning of their next draw step unless they pay {1} before that step ». |
| `jusquEntretien(t, face)` | Elkin Bottle, Grinning Totem : « until the beginning of your next upkeep, you may play that card ». |
| `couleursDominantes(P)` | — |
| `ctrlOuProp(x)` | — |
| `marqueurSorteLibre(t)` | Mister Hyde : « remove a counter from a creature you control. |

| Donnée | Rôle |
|---|---|
| `COULEURS_CINQ` | La mesure lit désormais le filtre entier d'un `Targeted$Valid …` ou d'un `Remembered$Valid …`, argument compris (js/forge/forgeCouverture.js) : ces propriétés passaient sans que le… |

## js/forge/cartes/forgeUniquesW.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesV.js. *1 fonctions, 257 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `copieRetenue(t, face)` | Nalfeshnee, Mizzix, Spider-Verse : « if it's a permanent spell, the copy gains haste [and is sacrificed at the beginning of the end step] ». |

| Donnée | Rôle |
|---|---|
| `AGREGAT_RETENU` | Scalpelexis : « if two or more of those cards have the same name, repeat this process » (`Remembered$DifferentCardNames` contre le nombre retenu) ; Atemsis : « cards with at least six… |

## js/forge/cartes/forgeUniquesX.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesW.js. *0 fonctions, 295 lignes, 18 Ko.*

| Donnée | Rôle |
|---|---|
| `PROPRIETES_RELATIVES` | Puca's Mischief : « with mana value less than or equal to that permanent's » ; Spawnbroker : « with power less than or equal to that creature's » (`TargetsWithRelatedProperty$ LECMC \|… |

## js/forge/cartes/forgeUniquesY.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesX.js. *2 fonctions, 256 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `attachable(P, s, h)` | « Attach all Equipment » (Vulshok Battlemaster), « you may attach any number of Equipment » (Battlefield Improvisation, Heavenly Blademaster) : `Object$ Valid …` désigne un ensemble,… |
| `estDephase(P, o)` | — |

## js/forge/cartes/forgeUniquesZ.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesY.js. *1 fonctions, 245 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `depuisEntretien(P, j)` | Pendant l'entretien de ce joueur, « your last upkeep » est le précédent. |

## js/forge/cartes/forgeRaresA.js

D'autres tournures rares, suite de js/forge/cartes/forgeUniquesZ.js. *1 fonctions, 266 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `rayonne(P, t, env, objets)` | Les autres permanents du même genre que la cible qui partagent une de ses couleurs : la cible dit le genre par son propre filtre de ciblage. |

## js/forge/cartes/forgeRaresB.js

D'autres tournures rares, suite de js/forge/cartes/forgeRaresA.js. *3 fonctions, 263 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `forceDe(P, o)` | La force d'une carte, où qu'elle soit. |
| `contrainteForge(P, t, env)` | La contrainte que dit la table, ou `null`. |
| `sousContrainte(P, t, env, g)` | — |

| Donnée | Rôle |
|---|---|
| `PAIRES_COULEURS` | « For each color pair, choose a card that's exactly those colors from among them » (Niv-Mizzet Reborn) : une carte par paire, le reste dessous dans un ordre au hasard. |

## js/forge/cartes/forgeRaresC.js

D'autres tournures rares, suite de js/forge/cartes/forgeRaresB.js. *5 fonctions, 225 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `versFaceCachee(t)` | « Turn it face down » (Skittish Valesk) : l'autre façon de l'écrire. |
| `teteXMax(P, o, k)` | « X can't be greater than the greatest toughness among creatures you control » (Blighted Nightmare) : le X d'une capacité activée se borne par le `XMax$` de sa tête. |
| `xMaxDe(P, j, o, op)` | — |
| `avecXInterne(P, c)` | — |
| `voixEnPlus(P, j, cle)` | « While voting, you get an additional vote » (Brago's Representative), « you may vote an additional time » (Ballot Broker) : chaque voix de plus fait revenir le votant dans la liste,… |

## js/forge/cartes/forgeRaresD.js

Lot F308 et suivants : des cartes rares, une à une. *3 fonctions, 266 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `sortesDeMarqueurs(P, filtre, env)` | « For each kind of counter on permanents you control » : les sortes de marqueurs que portent les permanents du filtre (`EachType_Permanent.YouCtrl`). |
| `ignorable(t)` | « Its controller may exile three cards from their graveyard for that player to ignore this effect until end of turn » : une action spéciale, comme celle des Licids… |
| `effetsIgnorables(P, j)` | — |

## js/forge/cartes/forgeRaresE.js

Lots F315 et suivants : ce qui manque encore à des. *6 fonctions, 215 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `marqueursEnZone(o, genre)` | Les marqueurs de temps d'une carte suspendue vivent à part (`o.temps`, js/forge/cartes/forgeUniquesM.js) : le dernier ôté la fait lancer, comme à l'entretien. |
| `chaineDegagement(x)` | — |
| `degagementRemplace(P, o)` | Le remplacement qui vaut pour ce permanent, le sien d'abord. |
| `motsDeLaPompe(t)` | « When you cast a creature spell, it gains your choice of prowess or haste » (Swiftspear's Teachings) : `Pump \| PumpZone$ Stack \| Duration$ Permanent`. |
| `pompePilePermanente(t)` | — |
| `motPourPermanent(k, env)` | — |

| Donnée | Rôle |
|---|---|
| `SOURCE_UNIQUE` | — |
| `CHAINES_DEGAGEMENT` | « If a permanent with a wind counter on it would untap during its controller's untap step, remove all wind counters from it instead » (Freyalise's Winds), ou le remplacement qu'une aura… |

## js/forge/regles/forgeReecritures.js

Deux façons d'écrire la même chose. *0 fonctions, 72 lignes, 7.1 Ko.*

| Donnée | Rôle |
|---|---|
| `FORGE_REECRITURES` | `[motif, remplacement]`, appliqués dans l'ordre au texte entier. |

## js/forge/cartes/forgeRaresF.js

Lots F322 et F323 : des filtres et des quantités. *3 fonctions, 156 lignes, 9.2 Ko.*

| Fonction | Rôle |
|---|---|
| `ciblesPrises(effets)` | Les cibles d'un lancement en cours, sans compter deux fois la même. |
| `coutsParCible(P, j, o, cibles)` | — |
| `xParCible(d)` | — |

| Donnée | Rôle |
|---|---|
| `PAR_CIBLE` | « Spells you cast cost {1} less to cast for each target they have » (Hinata), « for each creature it targets » (Battlefield Thaumaturge) : le nombre de cibles n'est connu qu'une fois prises. |

## js/forge/cartes/forgeRaresG.js

Lots F324 et F325 : ce qui se décide en entrant. *1 fonctions, 159 lignes, 9.6 Ko.*

| Fonction | Rôle |
|---|---|
| `formeDeSoi(t, op)` | « CARDNAME is 2/2 with flying » : la carte devient la copie d'elle-même, avec une force et des mots en plus — des valeurs copiables, qu'un clone reprendra. |

| Donnée | Rôle |
|---|---|
| `API_ENTREE_CHOIX` | Les effets qu'une carte peut jouer sur elle-même en entrant sans qu'aucun autre remplacement les lise : les mêmes que porte `K:ETBReplacement`, écrits ici comme un remplacement `Moved`. |
| `CLES_ENTREE_SOI` | — |
| `FORME_ENTREE` | Une force écrite `*` et décidée en entrant n'est pas une force que le moteur ignore. |
| `PAIE_VIE_ENTREE` | « As it enters, pay any amount of life » : le montant reste sur la carte, que ses autres lignes liront plus tard par le nom de la variable. |
| `TERRAINS_CHOISIS` | « Choose Island or Swamp » : le type de terrain de base, moins ceux que la carte écarte. |

## js/forge/cartes/forgeRaresH.js

Lots F326 à F328 : des coûts qu'on ne voit qu'une fois. *9 fonctions, 223 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `cimetieresQuiSuffisent(P, j, o, m)` | Les cimetières qui ont à eux seuls de quoi payer. |
| `effetDe(face, jetons, svars, texte)` | L'effet d'une capacité que le mot-clé ne détaille pas, écrite comme Forge l'aurait écrite. |
| `morphReduit(P, j, o)` | Le coût réduit se calcule au moment de retourner la carte. |
| `avecMorphReduit(P, j, o, f)` | — |
| `artisanatForge(def, txt, face)` | `3 W ExileCtrlOrGrave<1/Artifact.Other>`, `5 XMin1 ExileCtrlOrGrave<X/Creature.Other>` : chaque morceau, le nombre qu'il faut — au moins, pour X — et d'où il vient. |
| `candidatsMateriau(P, j, o, m)` | Les cartes qui peuvent servir à un morceau : ses permanents, et son cimetière. |
| `memeTypeDeCarte(P, a, b)` | — |
| `materiauxPossibles(P, j, o, l, pris = [])` | Une même carte ne sert qu'à un morceau : on cherche une répartition, morceau par morceau. |
| `paieMateriaux(P, j, o, l)` | — |

## js/forge/regles/forgeManaSpecial.js

Du mana qui se lit ailleurs que sur la carte. *2 fonctions, 62 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `manaDuCout(P, env, cout, couleur)` | Le mana d'un coût, symbole par symbole ; un symbole à deux couleurs se choisit. |
| `manaSpecial(P, t, env)` | — |

| Donnée | Rôle |
|---|---|
| `MANA_PARMI` | Les deux premières sortes sont des capacités de mana comme les autres : le détour par la pile les rendait muettes. |

## js/forge/motsCles/forgeMotsJoueur.js

Les mots-clés qu'une statique donne à un joueur. *7 fonctions, 137 lignes, 9.1 Ko.*

| Fonction | Rôle |
|---|---|
| `viseJoueur(t)` | — |
| `motsAccordes(t)` | — |
| `clesJoueur(P, j, genre)` | Les mots-clés de ce genre que ce joueur a en ce moment : `[{x, mot}]`, `x` la statique qui le donne. |
| `choixDegagement(P)` | « Players can't untap more than one land during their untap steps » : le joueur actif choisit avant que rien ne se dégage. |
| `portee(P, j)` | Combien de cartes du dessus ce joueur peut voir en cherchant : aucune, quatre, toutes. |
| `joueurProtegeDe(P, j, s, ctrl)` | Cette source se heurte-t-elle à une protection du joueur ? |
| `joueurHors(P, c, s, ctrl)` | — |

| Donnée | Rôle |
|---|---|
| `CLES_JOUEUR` | — |
| `PHRASE_SANS_CHERCHE` | —— Chercher dans une bibliothèque ————————————————————————————————————— |

## js/forge/regles/forgeVieOuMana.js

Payer un symbole autrement que par sa couleur. *3 fonctions, 115 lignes, 6 Ko.*

| Fonction | Rôle |
|---|---|
| `symbolesSouples(P, j, cout)` | Les autres prix d'un coût : `[{lettres, vie}]`, un par symbole qui en a un. |
| `sansSymbole(cout, lettres, plus)` | Le coût sans ce symbole, `null` s'il n'y est plus (une réduction l'a déjà pris). |
| `coutSouple(P, j, cout, plan)` | Le coût tel qu'on va le payer : `{cout, vie}`, `null` si rien n'y suffit. |

| Donnée | Rôle |
|---|---|
| `SYMBOLE_SOUPLE` | — |
| `planMana` | Le plan en mana seul, avant toute conversion : ce que `paieMana()` juge aussi, sans quoi un coût déjà converti le serait deux fois. |

## js/forge/cartes/forgeRaresI.js

Des règles du jeu qu'une carte change seule. *2 fonctions, 146 lignes, 9.1 Ko.*

| Fonction | Rôle |
|---|---|
| `taxeDePile(t)` | —— Un sort qui coûte plus cher à viser ———————————————————————————————— |
| `lettresProduites(P, o)` | Ce qu'un terrain pourrait produire, sans regarder s'il est engagé. |

| Donnée | Rôle |
|---|---|
| `COUT_DESIGNE` | —— Le coût d'une carte désignée ——————————————————————————————————————— |

## js/forge/cartes/forgeRaresJ.js

D'autres prix, d'autres entrées. *13 fonctions, 195 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `cyclageGratuit(t)` | —— Le cyclage et l'équipage à un autre prix —————————————————————————————— |
| `miseSousTensionGratuite(t)` | « The first power-up ability you activate during each of your turns » (Advancing the Spirit) : toute la capacité pour rien. |
| `equipageAutre(t)` | — |
| `loyauteEquipage(P, j, o)` | Les planeswalkers dont ce véhicule peut prendre un marqueur au lieu d'engager un équipage. |
| `taxeEnVie(t)` | —— La taxe de commandant en vie ——————————————————————————————————————————— |
| `paieTaxeEnVie(d)` | — |
| `sacrificeEnPlus(t)` | —— Des capacités plus chères ————————————————————————————————————————————— |
| `morphPlus(t)` | — |
| `morphTaxe(P, o)` | — |
| `vieDuCanal(P, j, cout, plan)` | Combien de vie il faut verser pour payer ce coût, 0 si rien n'y suffit. |
| `planSansCanal(P, j, cout, x, pour)` | — |
| `interditPropre(t)` | « You may cast CARDNAME from your graveyard, but not from anywhere else ». |
| `entreeRemplacee(P, forme, def, ctrl, id, depuis, o)` | Le remplacement qui touche ce qui va entrer sous le contrôle de `ctrl`, venant de `depuis`. |

| Donnée | Rôle |
|---|---|
| `EQUIPAGE_AUTRE` | — |

## js/forge/motsCles/forgeMotsTexte.js

Changer les mots d'une carte. *11 fonctions, 140 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `remplaceMot(texte, de, vers)` | Le même mot, avec sa majuscule, en minuscules, ou précédé de « non ». |
| `horsTexte(l, jeton)` | Ce qui, dans un script, n'est pas du texte de règle : le nom et le coût, les couleurs d'une carte ; pour une couleur, la ligne de types non plus. |
| `scriptChange(s, de, vers, jeton)` | — |
| `scriptPorte(s, mot)` | — |
| `defAuxMotsChanges(def, de, vers)` | La définition dont le texte a changé : relue depuis son script quand on l'a, recopiée sinon. |
| `motsDuTexte(def, mots)` | — |
| `changeMotEnPile(P, o, de, vers)` | Un sort en pile garde ses effets déjà choisis : leurs mots changent sur place, les cibles restent. |
| `quelMotChange(t)` | — |
| `typesEnPresence(P)` | Les types de créature qu'on voit dans la partie : deux mille types ne se proposent pas un par un. |
| `estPartageLarge(t)` | — |
| `empruntsLarges(P, o)` | Ce que la carte emprunte : {couleurs, filtres, passage, peur}, ou null. |

| Donnée | Rôle |
|---|---|
| `MOTS_COULEUR` | — |
| `MOTS_TERRAIN` | — |
| `FICHES_DEF` | La fiche dont vient une définition, pour pouvoir la relire autrement. |
| `MOT_CHANGEABLE` | — |
| `PARTAGE_A_OBJET` | —— Les mots-clés à objet qu'une statique partage ——————————————————————————————— |

## js/forge/regles/forgeExtensions.js

Les cartes jugées sur leur première extension. *0 fonctions, 60 lignes, 6.3 Ko.*

| Donnée | Rôle |
|---|---|
| `NOMS_EXTENSION` | — |
| `EXTENSIONS` | — |

## js/forge/regles/forgeCombatMots.js

Attaquer, bloquer, tuer sous condition. *3 fonctions, 156 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `parUneSource(P, o)` | — |
| `partageLibre(P, a, def, cible, force)` | Par défaut, le partage ordinaire : tuer ce qui bloque, sinon frapper le défenseur. |
| `etourdiReste(r)` | — |

| Donnée | Rôle |
|---|---|
| `PHRASES_COMBAT` | — |

## js/forge/cartes/forgeRaresK.js

Boucliers, portes et pioches en plus. *8 fonctions, 206 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `defRoomFermee(k)` | Une Room aux deux portes fermées : ni nom, ni texte, seulement de quoi les rouvrir. |
| `cotesOuverts(s, k)` | — |
| `poseEtatRoom(P, s, k, cotes)` | — |
| `estRoom(P, s)` | — |
| `ouvrePorte(P, s, cote)` | — |
| `piochesEnPlus(P, j)` | Les pioches du tour, sans celle de l'étape de pioche : vaut zéro tant que rien ne s'est ajouté. |
| `manaDesCouleurs(t)` | « Add three mana in any combination of its colors » : la carte révélée donne ses couleurs, une à une. |
| `equilibreTerres(face, r)` | — |

## js/forge/cartes/forgeRaresL.js

À l'abri d'un joueur, X annoncé avec un sacrifice. *4 fonctions, 202 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `protegeDeQui(P, t, env)` | Contre qui, au moment où l'effet se résout ; `null` si le texte ne parle pas d'un joueur. |
| `joueurProtegeContre(P, j, ctrl)` | — |
| `estSortModal(P, e)` | —— Un sort à modes ——————————————————————————————————————————————————————————— |
| `toxiqueDe(o)` | —— Compter, désigner ————————————————————————————————————————————————————————— |

| Donnée | Rôle |
|---|---|
| `MOT_PROT_JOUEUR` | —— La protection contre un joueur ————————————————————————————————————————————— |

## js/forge/regles/forgeProtegeAttaches.js

Ce que la protection fait tomber. *2 fonctions, 53 lignes, 2.8 Ko.*

| Fonction | Rôle |
|---|---|
| `epargnee(P, x, a)` | L'aura de la carte elle-même, ou toute aura ou tout équipement du même contrôleur (Spectra Ward), ou toute aura. |
| `rejetteAttache(P, a, h)` | L'hôte est-il protégé contre ce qui lui est attaché ? |

## js/forge/cartes/forgeRaresM.js

Des échéances et des échanges que peu de cartes demandent. *3 fonctions, 213 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `sansEcheance(t)` | — |
| `effetSExile(face, nom)` | L'effet du commandement qui s'exile lui-même. |
| `contreInterdit(P)` | —— Rien ne se contrecarre ————————————————————————————————————————————————— |

| Donnée | Rôle |
|---|---|
| `DON_CHOISI` | —— Donner au voisin ——————————————————————————————————————————————————————— |
| `ECHEANCES_JETON` | —— Le jeton d'un combat, le jeton d'un tour ————————————————————————————————— |
| `TAXE_ENGAGE` | —— Attaquer et bloquer contre un prix ————————————————————————————————————— |
| `PLEINE_PAIX` | Arboria retient les joueurs qui ont agi ; le moteur garde déjà le dernier tour de chacun (js/forge/lecture/forgeParamsZ.js). |

## js/forge/cartes/forgeRaresN.js

Ce qu'une carte devient pour un temps. *6 fonctions, 264 lignes, 19 Ko.*

| Fonction | Rôle |
|---|---|
| `entreeAccordee(face, r)` | Ce que donne « this permanent enters tapped », ou « with an additional counter » ; `null` pour autre chose. |
| `listeAnime(t)` | — |
| `rendCopies(P, juge)` | — |
| `auCimetiere(t)` | — |
| `engourditTout(t, face)` | « Creatures don't untap during target player's next untap step » : le joueur s'en souvient jusqu'à son dégagement. |
| `lienDuFiltre(p)` | — |

| Donnée | Rôle |
|---|---|
| `COPIE_BORNEE` | —— La copie qui ne dure qu'un temps ————————————————————————————————————————————— |
| `TYPE_DE` | « Choose a nonbasic land type », « a planeswalker type » : ceux qu'on a sous les yeux, puis ceux de son deck. |
| `PERD_TOUT` | `couchesHorsChamp()` ne connaît que des mots-clés : une perte ou un type passe par un mot d'emprunt. |
| `DEFS_CIMETIERE` | — |
| `CAP_CASCADE` | Bloodbraid Marauder : la cascade ne se lit qu'au lancement, sous sa condition. |
| `PAR_LA_CIBLE` | « Target creature that target Wall blocked this turn » (Glyph of Delusion), « target creature that player controls » (Chandra, Pyromaster), « any other target » : la seconde cible se… |

## js/forge/lecture/forgeExprK.js

Les comptes qui valaient toujours zéro. *6 fonctions, 175 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `presentOuParti(P, id)` | — |
| `coupsDuTour(P, deQui, aQui, env)` | Les coups du tour dont la source et la victime répondent aux filtres. |
| `comptesAuLancement(P, s)` | — |
| `compteChamp(P, f, env)` | — |
| `compteK(P, q, env)` | `undefined` : ce n'est pas d'ici. |
| `effetsNommes(P, j, nom)` | `Coolness Badge` (Rainbow Dash), `Wandering Effect` (Yidaro) : l'effet ne fait rien, son nombre seul importe. |

| Donnée | Rôle |
|---|---|
| `AU_LANCEMENT` | Ce qu'un sort devra savoir de l'instant où il a été lancé, compté avant que rien ne change. |
| `PLUSIEURS_ZONES` | —— Les comptes ———————————————————————————————————————————————————————————————— |
| `VRAI_OU_FAUX` | — |

## js/forge/lecture/forgeFiltresI.js

Les filtres que la couverture tenait et que rien. *2 fonctions, 130 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `defenseursDesRetenus(P, env)` | Le défenseur qu'attaque une créature retenue par la capacité en cours. |
| `aAideHote(P, o, hote)` | L'attache est-elle la seule de son nom sur l'hôte, ou la première ? Une seule des deux Animal Friend se tait. |

| Donnée | Rôle |
|---|---|
| `SEUIL_MARQUEURS` | — |
| `VITESSE_MAX` | — |
| `PARTAGE_DEUX` | « That shares a color with the sacrificed creature », « with the same name as a card exiled with ~ » : le second terme est toujours une désignation, que `forgeDefinis()` sait lire —… |

## js/forge/regles/forgeDefausseModes.js

Trois façons de défausser qui ne faisaient rien. *0 fonctions, 37 lignes, 2 Ko.*

## js/forge/regles/forgeExilAvec.js

Ce qu'une carte exile en creusant, elle l'a exilé. *0 fonctions, 24 lignes, 1.2 Ko.*

## js/forge/regles/forgeFinEtape.js

Partir plus tard : quand, et comment. *2 fonctions, 45 lignes, 2.6 Ko.*

| Fonction | Rôle |
|---|---|
| `echeanceForge(v, j)` | — |
| `partSelonFin(P, o)` | — |

| Donnée | Rôle |
|---|---|
| `SORTS_DE_FIN` | — |

## js/forge/lecture/forgeDefiniE.js

Ce qui était attaché, et des joueurs de plus. *1 fonctions, 130 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `etatsAttaches(P, qui, env)` | Le dernier état connu d'un objet désigné, celui qui portait encore ses attaches. |

## js/forge/regles/forgeEntreContre.js

Entrer « attaquant ce joueur ». *2 fonctions, 34 lignes, 1.7 Ko.*

| Fonction | Rôle |
|---|---|
| `entreContre(P, o, v, env)` | — |
| `attachesDe(P, o)` | Ce qui est attaché à un objet ; pour un état connu, ce qui l'était quand il est parti. |

## js/forge/regles/forgeClonesB.js

Devenir la copie d'un modèle désigné. *1 fonctions, 63 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `modeleDesigne(t)` | — |

## js/jeu/jeuBandes.js

Le regroupement (règle 702.22). *8 fonctions, 155 lignes, 8.1 Ko.*

| Fonction | Rôle |
|---|---|
| `bandesAvec(P, o)` | Les qualités de « bands with other X » que porte cette créature. |
| `estDeQualite(P, o, f)` | — |
| `recruesDe(P, m, libres)` | Ceux qui peuvent rejoindre la bande que mène `m`, et si le nombre des étrangers au mot-clé y est compté. |
| `formeBandes(P, j, choisis)` | Former les bandes, défenseur par défenseur. |
| `compagnonsDe(P, id)` | Les autres membres, encore au combat, de la bande de cet attaquant. |
| `etendBlocs(P)` | Qui bloque un membre bloque toute la bande (702.22h). |
| `partageSubi(P, a, l, force)` | Le partage le moins douloureux pour celui qui le subit : tout sur une créature qui y survit, sinon juste assez peu sur chacune pour n'en perdre aucune, sinon tout sur celle qui vaut le… |
| `campRepartit(P, l)` | Cette bande de bloqueurs répartit-elle ce qu'elle subit ? Un seul regroupement suffit, ou deux X dont l'une a « bands with other X ». |

## js/forge/regles/forgeBoucliersSuite.js

« If damage is prevented this way… ». *2 fonctions, 56 lignes, 3.1 Ko.*

| Fonction | Rôle |
|---|---|
| `faceBouclier(face, n)` | — |
| `suiteBouclier(op, t, n)` | — |

## js/forge/cartes/forgeRaresO.js

Conditions de joueur, modes d'en face, vieux jetons. *2 fonctions, 150 lignes, 8.7 Ko.*

| Fonction | Rôle |
|---|---|
| `sansConstat(t)` | — |
| `sansCompagnie(P, param, ids, retire)` | En retirer une peut en priver une autre de sa compagnie : on recommence jusqu'à ce que rien ne bouge. |

| Donnée | Rôle |
|---|---|
| `ACCOMPAGNE` | —— Attaquer, bloquer accompagné —————————————————————————————————————————————— |

## js/forge/lecture/forgeCiblesContexte.js

Choisir une cible en sachant pourquoi. *4 fonctions, 70 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `filtreLie(valid, face)` | Ce filtre a-t-il besoin du contexte ? X payé se lit déjà sur le sort (`xAnnonce`). |
| `contexteCible(t)` | Le contexte d'un déclencheur ou d'un élément de pile. |
| `avecContexteCible(P, ctx, suite)` | — |
| `jugeEnContexte(P, slot, src, ctrl, juge)` | Juger avec les variables du script : `correspondObjet()` et `joueurCorrespond()` (js/jeu/jeuCibles.js) lisent `P.envCibles`. |

| Donnée | Rôle |
|---|---|
| `FILTRE_LIE` | — |

## js/forge/lecture/forgeExprL.js

Des quantités et des joueurs qu'on lisait à zéro. *1 fonctions, 55 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `joueursAttaques(P)` | Les joueurs que l'attaque du moment vise. |

## js/forge/regles/forgeVerrous.js

Ce qu'une statique a choisi, exilé ou empreint. *2 fonctions, 65 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `cartesTenues(P, src, ref)` | Les cartes que la source tient : son empreinte, ou ce qu'elle a exilé et qui l'est encore. |
| `terrainRepond(x, valid)` | Un terrain joué répond-il à `Card.!inRealZoneHand,Card.YouDontOwn` ? Sa zone est celle d'où il fut joué. |

| Donnée | Rôle |
|---|---|
| `TOUR_PRECIS` | « If you've cast a spell from anywhere other than your hand this turn » (The Twelfth Doctor), « for each noncreature spell that player has cast » (Magebane Lizard) : la liste des… |

## js/forge/cartes/forgeRaresP.js

Les règles du jeu qu'un permanent change. *6 fonctions, 174 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `peutRegner(P, j)` | Lue aussi quand la couronne se prend au combat (js/jeu/jeuHistorique.js). |
| `bloqueEngage(P, o)` | — |
| `sourceIncolore(P, src)` | « Black and/or red permanents and spells » : la tête `Spell` d'un filtre désigne ici ce qui est sur la pile. |
| `pieceGagnee(P, j)` | La pièce gardée est la bonne dès qu'une des deux l'est : personne n'a d'intérêt à la perdre. |
| `relatifALaSource(P, r, src, cible, env)` | « By another creature that shares a color with it » : la cible se juge comme si la source du dégât portait l'effet. |
| `avecSourceDeVie(P, s, f)` | La source d'un gain de vie : celle de l'effet, ou celle du dégât qui lie la vie. |

| Donnée | Rôle |
|---|---|
| `MIEUX_POURVU` | « A player who controls more permanents than each other player » : seul en tête, sans quoi personne. |

## js/forge/cartes/forgeRaresQ.js

Ce qui vient d'arriver, et quelques gestes rares. *3 fonctions, 173 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `ciblesUniques(P, e)` | Les cibles de ce qu'on vient de lancer ou d'activer, sans doublon. |
| `poseBloc(P, b, a)` | La créature bloque, même si l'attaquant n'était pas bloqué : « reselect ». |
| `nombresSubis(P, t, env)` | Goblin Game : chacun subit son nombre, puis celui qui a dit le plus petit subit davantage. |

## js/forge/cartes/forgeRaresR.js

Ce qu'on aurait reçu, changé en autre chose. *4 fonctions, 263 lignes, 19 Ko.*

| Fonction | Rôle |
|---|---|
| `coutRabattu(cout, n)` | Un coût écrit à la Forge, son mana générique baissé de n : jamais sous zéro. |
| `pompePile(t)` | Le sort sur la pile reçoit deathtouch et lifelink (Judith) : ses dégâts les lisent parmi ses caractéristiques. |
| `echangeParAttaquants(t)` | Les bloqueurs de deux attaquants changent de vis-à-vis, tous ou aucun : « if each of those creatures could block the other attacker ». |
| `viseRetenu(v)` | — |

| Donnée | Rôle |
|---|---|
| `DEFENSEUR_RETENU` | « … can't attack you or permanents you control during their next turn » : l'effet appartient à l'adversaire et se souvient de nous ; ses créatures ne peuvent s'en prendre ni au joueur… |

## js/forge/lecture/forgeCiblesPile.js

Viser une capacité sur la pile. *6 fonctions, 126 lignes, 7.1 Ko.*

| Fonction | Rôle |
|---|---|
| `capacitePile(P, id)` | L'élément de pile d'une capacité, par son identifiant. |
| `sortDuType(P, id, types)` | Le sort visé est-il d'un des types que l'emplacement nomme ? |
| `ciblesDeCapacite(it)` | — |
| `capaciteVisable(P, it, d, src, ctrl)` | Cette capacité répond-elle à l'emplacement ? Son genre, son contrôleur, et, si le filtre en dit plus que « Card », sa source. |
| `elementsVises(P, t, env)` | Les éléments de pile visés par l'effet : sorts et capacités. |
| `changeCibles(P, t, env)` | « Change the target of target spell or ability » : chaque emplacement à une cible en reçoit une autre, légale pour celui qui contrôle l'élément. |

| Donnée | Rôle |
|---|---|
| `TYPES_DE_SORT_VISE` | Ce que `TargetType$` laisse viser sur la pile. |

## js/forge/lecture/forgeFiltresG.js

Des filtres de plus, pour EDHREC. *0 fonctions, 64 lignes, 3.5 Ko.*

## js/forge/lecture/forgeExprF.js

Des expressions et des joueurs désignés, pour EDHREC. *0 fonctions, 74 lignes, 4.1 Ko.*

## js/forge/regles/forgeDeclencheursH.js

Les déclencheurs, VIII. *0 fonctions, 72 lignes, 4 Ko.*

## js/forge/motsCles/forgeMotsClesH.js

Des mots-clés de plus, pour EDHREC. *0 fonctions, 98 lignes, 6 Ko.*

## js/forge/regles/forgeEffetsP.js

Des effets et des filtres de plus, pour EDHREC. *0 fonctions, 61 lignes, 3.6 Ko.*

## js/forge/regles/forgeRemplFaces.js

Ce qui se fait au moment où une face apparaît. *2 fonctions, 67 lignes, 3.2 Ko.*

| Fonction | Rôle |
|---|---|
| `suitesDeFace(P, o, quand)` | La face vient d'apparaître : ce qu'elle porte pour ce moment-là se met en attente. |
| `resteCachee(P, o)` | « Permanents your opponents control can't be turned face up during your turn. |

| Donnée | Rôle |
|---|---|
| `EVENEMENTS_FACE` | — |

## js/forge/regles/forgeRemplGestes.js

Les gestes qu'un remplacement change ou accompagne. *3 fonctions, 147 lignes, 8.3 Ko.*

| Fonction | Rôle |
|---|---|
| `suiteGeste(face, r)` | La chaîne jouée à la place, si elle ne cible rien : personne ne la lance. |
| `gestesApplicables(P, forme, quoi, tous)` | Les remplacements d'une forme qui valent pour ce geste : `quoi` porte le joueur, l'objet, le nombre. |
| `remplaceGeste(P, forme, quoi, tous)` | Jouer la chaîne du premier remplacement accepté ; rend vrai si le geste est remplacé. |

| Donnée | Rôle |
|---|---|
| `GESTES_REMPLACES` | — |

## js/forge/regles/forgeStatiquesObjets.js

Des statiques rares, sur les objets et leurs cibles. *3 fonctions, 117 lignes, 7.8 Ko.*

| Fonction | Rôle |
|---|---|
| `statiqueObjet(mode, cle)` | — |
| `drapeauExige(P, j, src, slots, si, cands, choix, extra, couleurs)` | Les candidats dont l'un doit être pris à cet emplacement, ou `null`. |
| `linceulIgnore(P, o, ctrl)` | — |

| Donnée | Rôle |
|---|---|
| `dephasageInterdit` | — |
| `loyauteNulleIgnoree` | — |
| `controleInterdit` | — |

## js/forge/regles/forgeStatiquesGestes.js

Des statiques rares, sur le combat et les gestes d'un joueur. *7 fonctions, 114 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `defenseurExige(P, d, v, src, env)` | Le défenseur répond-il à « you or a planeswalker you control » ? |
| `joueurDoitAttaquer(P, j, cands, defenseurs, choisis)` | — |
| `bloqueCommePortee(P, a, b)` | « ~ can block Dragons as though it had reach. |
| `presageTousTours(P, j)` | — |
| `coutPresager(P, j)` | — |
| `complotDuDessus(P, j)` | La carte du dessus qu'on peut comploter pour son coût de mana (Fblthp), ou `null`. |
| `piecesDuTour(P, j)` | — |

| Donnée | Rôle |
|---|---|
| `attaqueSansEngager` | — |

## js/forge/regles/forgeDeclencheursRares.js

Des gestes que personne n'annonçait. *4 fonctions, 114 lignes, 7.3 Ko.*

| Fonction | Rôle |
|---|---|
| `noteVoix(P, j, texte, choix)` | — |
| `votesAdverses(P, j, e, memes)` | Les adversaires de `j` qui ont voté pour un choix que `j` a pris aussi, ou au contraire pour un choix qu'il n'a pas pris. |
| `estMonture(o)` | —— Enfourcher, équiper, mettre en station ———————————————————————————————————— |
| `emetEnquetes(P, j, n)` | `rang` : la combientième enquête du joueur ce tour. |

| Donnée | Rôle |
|---|---|
| `QUESTIONS_DE_VOTE` | —— Voter ————————————————————————————————————————————————————————————————————— |

## js/forge/regles/forgePilesEchanges.js

Piles, échanges et ordre du cimetière. *1 fonctions, 94 lignes, 6.3 Ko.*

| Fonction | Rôle |
|---|---|
| `contientOp(effet, op)` | L'effet contient-il cette opération, dans sa chaîne ou dans une sous-capacité ? |

## js/forge/regles/forgeCopiesFormes.js

Des copies de sorts retouchées. *1 fonctions, 133 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `capaciteVisant(P, source)` | Agrus Kos : la capacité qui ne vise que lui, copiée pour chaque autre créature qu'elle pourrait viser. |

| Donnée | Rôle |
|---|---|
| `VISE_FILTRE` | —— Ce que vise un sort ——————————————————————————————————————————————————————— |
| `VISE_LES_AUTRES` | Zevlor : pour chaque adversaire que le sort ne touche pas, une copie qui le vise, lui ou un permanent à lui. |

## js/forge/regles/forgeViesEchangees.js

Un total de vie qu'on fixe. *1 fonctions, 34 lignes, 1.8 Ko.*

| Fonction | Rôle |
|---|---|
| `fixeVie(P, j, n)` | — |

## js/forge/regles/forgeCommandantsRares.js

Une ligne manquante, une carte. *2 fonctions, 181 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `sousAura(t)` | Le contrôle dure autant que l'aura qui l'a donné : l'évènement qui la détache le rend. |
| `choixCruelsEnPlus(P, j)` | The Valeyard : combien de fois de plus ce joueur fait face au même choix cruel (js/forge/cartes/forgeArtefactsI.js). |

## js/forge/regles/forgeManaUsages.js

Ce qu'un mana restreint paie, au-delà d'un type de sort. *6 fonctions, 117 lignes, 6.8 Ko.*

| Fonction | Rôle |
|---|---|
| `avecCoutPaye(f)` | — |
| `opCapacite(pour)` | — |
| `lanceDe(s)` | — |
| `coutAvecX(pour)` | — |
| `retourneAdmis(P, pour, quoi)` | Retourner une créature, qu'elle porte ou non son type face visible. |
| `lettresColorees(cout)` | Les lettres qu'un coût réclame, une par symbole coloré : un hybride en réclame une, n'importe laquelle des siennes. |

| Donnée | Rôle |
|---|---|
| `COUT_PAYE` | Le coût en train de se payer : une restriction peut porter sur lui, et non sur ce qu'il achète. |
| `USAGES_MANA` | Chaque restriction que Forge écrit d'un seul tenant, et ce qu'elle laisse payer. |
| `VERSES_RESTREINTS` | Une source de deux manas engagée pour un coût d'un seul laisse l'autre en réserve : il garde sa restriction, au lieu de payer ensuite n'importe quoi. |

## js/forge/regles/forgePourQui.js

L'effet va au joueur que la carte nomme. *1 fonctions, 56 lignes, 3.2 Ko.*

| Fonction | Rôle |
|---|---|
| `pourLeNomme(api, quantites)` | L'effet se joue pour chaque joueur nommé, comme s'il l'avait lancé ; ses quantités se comptent avant, chez le contrôleur. |

## js/forge/regles/forgeCoutsAccordes.js

Une façon de lancer qu'une autre carte accorde. *3 fonctions, 75 lignes, 5.6 Ko.*

| Fonction | Rôle |
|---|---|
| `lancerAccorde(t)` | — |
| `mutationDuCimetiere(t)` | —— Mutate du cimetière ——————————————————————————————————————————————— |
| `muteDuCimetiere(d)` | — |

| Donnée | Rôle |
|---|---|
| `ACCORDE_LANCER` | —— Blitz et web-slinging accordés ————————————————————————————————————— |

## js/forge/regles/forgeSeuilsPayes.js

Des coûts jugés au total, et des statiques d'une carte. *4 fonctions, 157 lignes, 9.6 Ko.*

| Fonction | Rôle |
|---|---|
| `typesUneCible(v)` | — |
| `entreeDeChef(face, t)` | Deux remplacements accordés d'un coup aux commandants : le leur, et celui des autres créatures de leur contrôleur. |
| `promesseEntree(t, face)` | L'effet que le lancement pose sur le sort lui-même : le nombre se compte à ce moment-là, et le sort le porte jusqu'à son arrivée. |
| `suiteDeCopie(t, face)` | « If you do, those spells gain wither » (Spinerock Tyrant) : l'original flétrit, et la copie, qui a la même source, avec lui. |

| Donnée | Rôle |
|---|---|
| `ATTAQUE_PLUS_VIVANT` | — |
| `CIBLE_UNIQUE_TYPE` | — |
| `DEFENSE_RETENUE` | « Player.IsRemembered,Planeswalker.ControlledBy Remembered » : le joueur que l'effet retient, et ses planeswalkers. |

## js/forge/regles/forgeFouilleDetournee.js

Opposition Agent. *1 fonctions, 52 lignes, 3.3 Ko.*

| Fonction | Rôle |
|---|---|
| `laisseJouerTrouvee(P, agent, id)` | — |

| Donnée | Rôle |
|---|---|
| `EFFET_AGENT` | L'effet qui laisse jouer la carte exilée : la table de Forge (`MayPlay`), à la carte près. |

## js/forge/cartes/forgeCommanderRestes.js

Les dernières cartes des decks Commander. *1 fonctions, 117 lignes, 7.9 Ko.*

| Fonction | Rôle |
|---|---|
| `effetNomme(t)` | « Each opponent dealt combat damage this game by a creature named ~ » : Forge pose chez le joueur blessé un effet qui ne fait que porter un nom. |

| Donnée | Rôle |
|---|---|
| `PORTE_EFFET` | — |

## js/forge/regles/forgeManaPermis.js

Le mana qu'un sort refuse, accepte ou retient. *2 fonctions, 59 lignes, 3.5 Ko.*

| Fonction | Rôle |
|---|---|
| `sansMana(o)` | —— Hogaak ————————————————————————————————————————————————————————————— |
| `paieEnNeige(P, j, o)` | La permission se lit tant que la carte est en exil ; une fois le sort sur la pile, c'est lui qui la retient. |

## js/forge/regles/forgeMaitrises.js

Maîtriser les quatre éléments. *1 fonctions, 40 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `maitrise(P, j, element)` | — |

## js/forge/regles/forgePiecesNotees.js

Des pièces que l'on retient. *1 fonctions, 37 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `ontEuPile(P)` | — |

## js/forge/cartes/forgeCommanderRestesB.js

D'autres commandants et leurs voisins. *5 fonctions, 215 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `rachatOffert(t, face)` | — |
| `bestowDuCimetiere(t)` | `Bestow:R CollectEvidence<6>`, et la permission qui n'ouvre le cimetière qu'au bestow. |
| `octroiDuCimetiere(d)` | — |
| `partMotsAObjet(t)` | — |
| `joueeParPermission(P, id)` | Jouée grâce à une permission : le sort porte sa variante, le terrain est celui qu'on vient de jouer d'ailleurs que de la main. |

| Donnée | Rôle |
|---|---|
| `RACHAT_OFFERT` | « The next time you cast an instant or sorcery spell from your hand this turn, put that card into your hand » : deux effets emboîtés dans le script, un rachat offert au prochain sort… |
| `MOTS_A_OBJET` | « The same is true for fear, … landwalk, protection » : ces mots portent un objet, et se partagent tels que chacun les a. |

## js/forge/regles/forgeMuets.js

Des sorts compris, et pourtant sans effet. *3 fonctions, 154 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `texteSoutien(qui, n)` | — |
| `estUnSort(def)` | —— Le sort lui-même ——————————————————————————————————————————————— |
| `joueurAbrite(P, c, ctrl)` | — |

## js/forge/regles/forgeMuetsB.js

Des capacités comprises, et pourtant sans effet. *2 fonctions, 106 lignes, 6.4 Ko.*

| Fonction | Rôle |
|---|---|
| `viseSurX(effet)` | — |
| `xPossibles(P, j, o, k, couleurs)` | Les X que le coût permet, et pour lesquels il reste de quoi viser. |

| Donnée | Rôle |
|---|---|
| `FILTRE_SUR_X` | —— X se choisit avant la cible ———————————————————————————————————————— |

## js/forge/regles/forgeCoutsLies.js

Des coûts dont les cartes se tiennent. *3 fonctions, 130 lignes, 7 Ko.*

| Fonction | Rôle |
|---|---|
| `candidatsLies(P, j, o, champ, desc)` | —— Payer ————————————————————————————————————————————————————————————————— |
| `choixLies(P, lot, cands, pris)` | Les cartes qu'on peut prendre à cette place sans empêcher de remplir les suivantes. |
| `portentMarqueurs(P, j, o, r)` | — |

| Donnée | Rôle |
|---|---|
| `LIENS_COUT` | —— Lire ————————————————————————————————————————————————————————————————— |
| `LIEN_ECRIT` | — |
| `CHAMPS_LIES` | — |
| `SOI_COUT` | — |
| `TEXTE_LIE` | — |

## js/forge/regles/forgeCiblesX.js

« X target … » : autant de cibles que X. *2 fonctions, 43 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `vientDeX(face, nom, vus = new Set()` | La valeur de cette variable vient-elle du X payé, fût-ce par une autre variable ? |
| `plafondDeX(P, sl, src, j)` | Le nombre de cibles que vaut le X annoncé. |

## js/forge/cartes/forgeDerniersA.js

Lot F361 : ce qu'une seule carte demandait encore, I. *0 fonctions, 241 lignes, 15 Ko.*

| Donnée | Rôle |
|---|---|
| `CAUSE_JOUEE_ADVERSE` | « Creatures played by your opponents enter tapped » (Uphill Battle) : jouée, donc venue de la pile ; `entreeEngageeParAutre()` (js/forge/regles/forgeRemplacements.js) le juge. |
| `COUT_ENCHANTEE` | « This ability costs {1} more to activate for each card in your hand » (Loreseeker's Stone). |

## js/forge/cartes/forgeDerniersB.js

Lot F362 : ce qu'une seule carte demandait encore, II. *6 fonctions, 180 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `planeswalkersNommables(P, j, valid, env)` | Les planeswalkers connus qui répondent au filtre : un premier tri sur le texte évite de compiler des centaines de scripts pour en garder cinq. |
| `coutFlashback(t)` | « Flashback costs you pay cost {2} less », « … your opponents pay cost {2} more » : les autres sorts n'y sont pour rien, et le mode à part empêche les réductions de sorts de s'en saisir. |
| `reduitAuCimetiere(t)` | « Activated abilities of cards in your graveyard cost {2} less » (Convergence of Dominion) : au cimetière, et nulle part ailleurs. |
| `flashEquipe(o)` | — |
| `flashSoiPermis(o)` | — |
| `sortesPromises(face, r)` | « That creature enters with an additional +1/+1 counter, a trample counter, and a vigilance counter on it » : une sorte à la fois, le reste est à js/forge/regles/forgeEntreesB.js. |

| Donnée | Rôle |
|---|---|
| `NOMME_PLANESWALKER` | — |
| `FLASH_RESERVE` | — |
| `CAUSES_PREVENUES` | « Prevent all damage that would be dealt to ~ by spells that target it » (Bronze Horse) ; « … by spells or abilities » (Silhouette) : ce qui se résout vise-t-il celui qui serait blessé ?… |

## js/forge/cartes/forgeDerniersC.js

Lot F363 : ce qu'une seule carte demandait encore, III. *3 fonctions, 192 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `signatureResolution(item)` | Deux capacités d'un permanent se distinguent par ce qu'elles font : Sahir dit la même chose dans deux déclencheurs, qui n'en sont qu'un. |
| `exilablesPayables(P, j, o, k)` | Les cartes du cimetière dont on peut payer le prix ; un terrain n'en a pas. |
| `restrictionVariante(pour)` | « You may pay {R}{G} rather than this spell's mana cost. |

| Donnée | Rôle |
|---|---|
| `COUT_PAR_FOIS` | « Pay {1} for each +1/+1 counter on ~ » (Skeleton Scavengers), « exile a creature card from your graveyard and pay its mana cost » (Back from the Brink) : le prix se lit au moment de payer. |
| `PREND_AU_CHOIX` | « That player chooses a contested land and gains control of it » (Turf War), « an opponent may gain control of a creature you control of their choice » (Infernal Denizen) : le choix… |

## js/forge/cartes/forgeDerniersD.js

Lot F363 : ce qu'une seule carte demandait encore, IV. *4 fonctions, 185 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `FORCE_NOMMEE(txt)` | « Choose a creature card name with the same mana cost as that creature » (Killer Cosplay) : les scripts connus en proposent parfois des centaines ; on garde les soixante plus imposantes. |
| `creaturesDeMemeCout(nom)` | — |
| `borneDegagement(t, face)` | — |
| `deuxDegagements(t, face)` | — |

| Donnée | Rôle |
|---|---|
| `BORNE_DEGAGEMENT` | « Until its controller's next untap step » : le déclencheur muet que Forge pose sur l'étape de dégagement n'a pas d'évènement ici ; l'effet porte la borne, et l'étape le juge. |

## js/forge/cartes/forgeDerniersE.js

Ce qu'une animation donne et reprend. *3 fonctions, 142 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `prepareRemplPorte(p, soi, t, op, neuve)` | `neuve` : la lecture d'avant ignore le remplacement au lieu de le tenir ; sa réponse ne vaut rien. |
| `remplacementsPortes(o)` | — |
| `seRetire(t)` | « Then this creature loses this ability » : l'opération qui se résout est celle de la capacité, qui la porte. |

| Donnée | Rôle |
|---|---|
| `REMPL_PORTES` | Le drapeau évite de parcourir le champ à chaque question tant qu'aucune carte de la partie n'accorde rien. |
| `BONUS_CALCULE` | Doubler pour toujours : la force d'un objet hors du champ est celle qui est imprimée, avec ce que la carte a déjà gagné. |

## js/forge/cartes/forgeDerniersF.js

Ce qu'une seule carte demandait encore, V. *4 fonctions, 282 lignes, 18 Ko.*

| Fonction | Rôle |
|---|---|
| `gardesOu(P, j, effets)` | — |
| `entreAttaquante(face, r)` | « If you control an attacking creature, creatures you control enter tapped and attacking » : l'arrivée se corrige avant que ses déclencheurs se lisent. |
| `CIBLE_SEULE(f)` | « Can't be the target of spells that can target only Walls » : on lit ce que la source sait viser. |
| `neViseQue(o, genre)` | — |

| Donnée | Rôle |
|---|---|
| `MV_EN_MANA` | « By waterbending {X}, where X is its mana value » : la valeur de mana de la carte, en générique. |
| `TRAVERSEE_CHOISIE` | « Gains snow landwalk of the chosen type » : la traversée se lit sur le terrain choisi, enneigé. |

## js/forge/cartes/forgeDerniersG.js

Du mana venu d'ailleurs, et teinté. *6 fonctions, 133 lignes, 8.2 Ko.*

| Fonction | Rôle |
|---|---|
| `autresCoutsDeMana(c)` | — |
| `manaDAilleurs(o, k, j)` | Cette capacité-ci échappe-t-elle au geste ordinaire, qui ne connaît que ses propres permanents et des couleurs écrites d'avance ? |
| `payableDAilleurs(P, j, o, k)` | — |
| `lettresDesTerrains(P, terrains)` | Ce que ces terrains-là savent produire, une lettre par option. |
| `teinteForge(face, r)` | `ReplaceOnly$` : la seule lettre changée ; `ReplaceColor$` : toutes les couleurs, l'incolore reste ; `ReplaceType$` : tout. |
| `convertitLeBlanc(P, j)` | — |

## js/forge/cartes/forgeDerniersH.js

Ce qu'une seule carte demandait encore, VI. *8 fonctions, 269 lignes, 20 Ko.*

| Fonction | Rôle |
|---|---|
| `symbolesDe(P, id, l)` | « Exile any number of black cards with fifteen or more black mana symbols among their mana costs ». |
| `candidatsSymboles(P, j, o, c)` | — |
| `totalSymboles(P, ids, l)` | — |
| `hatePourLeSort(t)` | — |
| `suiteDuRetour(face, r)` | — |
| `refaitCarte(P, o, change)` | Ce qui change pour toujours dans une carte se change dans sa définition, à elle seule : une copie, que ses objets à venir liront. |
| `coutSansFin(t)` | « It perpetually becomes white and its mana cost becomes {5} » (Thought Partition). |
| `estCoutManaForge(s)` | — |

| Donnée | Rôle |
|---|---|
| `VIE_DU_SORT` | « Pay life equal to its mana value » au lieu du coût : la valeur n'est connue qu'avec le sort, elle attend sous un nom. |
| `mvDuCoutLu` | — |
| `REMPL_RETOUR` | — |
| `TOXIQUE_PERPETUEL` | « Insects you control perpetually gain toxic 1 » : un mot à valeur, que la carte garde partout. |

## js/forge/cartes/forgeDerniersI.js

Ce qu'une seule carte demandait encore, VII. *9 fonctions, 233 lignes, 15 Ko.*

| Fonction | Rôle |
|---|---|
| `limiteMultiple(t)` | Une permission bornée à N cartes se compte sur ce qui la donne : l'effet, ou le permanent pour ce tour-ci. |
| `permisEpuise(P, x)` | — |
| `MAIN_D_AUTRUI(t)` | — |
| `refletVaut(P, d)` | — |
| `statiquesSansFin(t, face)` | Des statiques données pour toujours à des cartes de sa main : elles entrent dans la définition de chacune, qui les lit de partout. |
| `degatsFermes(c)` | — |
| `cibleNonBloque(P, a, def, cible)` | Non bloqué, l'attaquant peut frapper une créature du défenseur plutôt que lui (Cunning Giant) ; un automate garde le joueur, sauf s'il tue plus gros que ses dégâts. |
| `fendParArtefact(t)` | — |
| `detruirait(P, id, valide, env)` | « Counter target spell if it would destroy a land you control » : lu sur les effets du sort, avec ses cibles déjà choisies. |

| Donnée | Rôle |
|---|---|
| `PHRASES_CLES` | Des phrases entières que Forge donne pour mots-clés. |
| `DEGATS_FERMES` | —— Combat, blessures, pile —————————————————————————————————————————————— |
| `cibleFermee` | — |
| `FENDUE_PAR_ARTEFACT` | — |

## js/forge/cartes/forgeDerniersJ.js

Ce qu'une seule carte demandait encore, VIII. *7 fonctions, 222 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `plusFrequent(l)` | Les résultats que la carte garde, et ceux qu'elle relance. |
| `exilablesSomme(P, j, o, c)` | — |
| `sommesDe(P, ids)` | — |
| `sommesExil(P, j, o, c)` | — |
| `lotsCouleurs(x, de = LETTRES_MANA.filter(k => k !== 'C')` | Une couleur différente pour chaque mana de X : on essaie les lots de couleurs, de X en X. |
| `enArcEnCiel(cout, x, pour)` | — |
| `couleursEnPlus(c, l)` | — |

| Donnée | Rôle |
|---|---|
| `CLES_DITES` | —— Les dés ————————————————————————————————————————————————————————————— |
| `auSort` | Un évènement où le sort a choisi le dit : la défausse, les cibles, les modes. |

## js/forge/cartes/forgeDerniersK.js

Ce qu'une seule carte demandait encore, IX. *3 fonctions, 152 lignes, 9.5 Ko.*

| Fonction | Rôle |
|---|---|
| `texteDe(corps, texte)` | — |
| `departInterdit(P, o, mode)` | — |
| `gardeAuDepart(P, l)` | À l'heure dite, chacun part par la capacité de son contrôleur ; ce qui reste n'est plus attendu. |

| Donnée | Rôle |
|---|---|
| `HORS_TEXTE` | Ce qui n'est pas la boîte de texte : le nom, le coût, les couleurs, la ligne de types, la force et l'endurance. |

## js/forge/cartes/forgeDerniersL.js

Ce qu'une seule carte demandait encore, X. *7 fonctions, 221 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `elementEntendu(P, e)` | L'élément de pile dont parle l'évènement : un sort lancé ou copié, une capacité activée ou déclenchée, ce qui vient de viser. |
| `retireAuSort(P, item, restriction)` | « Reselect its target at random » : parmi toutes les cibles légales, l'ancienne comprise. |
| `griffe(t)` | La capacité déclenchée d'un permanent qui vient de monter sur la pile, si rien d'autre ne l'annonçait (Grip of Chaos). |
| `uniqueCible(it)` | — |
| `activablesPile(P, j)` | — |
| `noteDevinette(P, j)` | Une pile choisie, un nombre deviné : une fois par effet, à celui qui l'a demandé. |
| `nombreDevine(t)` | — |

## js/forge/cartes/forgeDerniersM.js

Ce qu'une seule carte demandait encore, XI. *4 fonctions, 154 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `sortFois(face, t, jetons, r, v)` | — |
| `taxeNoire(t)` | Drought : « for each black mana symbol in their mana costs », un marais de plus, par permanent qui le dit. |
| `symbolesNoirs(c)` | — |
| `maraisDus(P, genre, cout)` | — |

| Donnée | Rôle |
|---|---|
| `FOIS_DEUX` | « {1}{R} any number of times and/or {1}{G} any number of times » : une façon de lancer par compte, chacune avec ses cibles. |

## js/forge/regles/forgeReserve.js

La réserve : les cartes hors de la partie. *0 fonctions, 72 lignes, 3.9 Ko.*

## js/forge/cartes/forgeDerniersN.js

Les grimoires, et les cartes tirées de toutes celles qui existent. *4 fonctions, 130 lignes, 7.5 Ko.*

| Fonction | Rôle |
|---|---|
| `tireGrimoire(P, t, env, j)` | Les définitions du grimoire que retient la conjuration : filtrées, puis tirées. |
| `GRIMOIRE_FIN(t)` | — |
| `nomsCreatures(mv)` | — |
| `creatureAuHasard(P, mv)` | Une créature au hasard qu'on sait définir : un script que le compilateur refuserait tout entier est écarté, et l'on tire de nouveau. |

| Donnée | Rôle |
|---|---|
| `NOMS_CREATURES` | Les noms des créatures d'une valeur de mana, parmi les scripts de l'appareil : l'index se relève une fois, une seconde carte ne relit rien. |
| `CREATURE_DE_VM` | — |

## js/forge/cartes/forgeDerniersO.js

Les faveurs, les seuils doubles et les mains échangées. *1 fonctions, 138 lignes, 8.3 Ko.*

| Fonction | Rôle |
|---|---|
| `viseUneCreature(P, effets)` | — |

| Donnée | Rôle |
|---|---|
| `DESSUS_SEUL` | —— Le dessus de la bibliothèque ————————————————————————————————————————— |
| `VISE_CREATURE` | « The first spell you cast during each of your turns that targets a creature costs {W}{B} less » (Head of the Class) : on ne sait ce que le sort vise qu'une fois ses cibles prises, et un… |

## js/forge/cartes/forgeDerniersP.js

Le hasard des vieilles cartes, tous les noms, les coûts singuliers. *5 fonctions, 165 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `cibleAuHasard(P, t, env)` | « Random creature or player » : les deux filtres font un seul lot, d'où un seul sort. |
| `portePlusieursNoms(P, o)` | L'équipement n'ajoute que les noms des cartes de créature non légendaires (Spy Kit). |
| `nomDeCreatureSimple(d)` | — |
| `equipementsPortes(P, o)` | — |
| `exilablesIciOuLa(P, j, o, d)` | — |

## js/forge/cartes/forgeDerniersQ.js

L'aura qui saute, le sort devenu créature, l'attaquant prêté. *1 fonctions, 126 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `motsVusPerpetuels(t)` | Les mots des cartes regardées, gagnés pour toujours ; une protection se prend telle qu'elle est écrite sur la carte. |

## js/forge/cartes/forgeDerniersR.js

Les rives, les piles, le cercueil et les brumes. *6 fonctions, 208 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `auSol(P, o)` | —— Raging River ———————————————————————————————————————————————————————— |
| `pilesCamouflees(P, q)` | — |
| `laveEnPile(P)` | — |
| `partageRecyclee(P, o)` | — |
| `defBrumee(def, c)` | Une définition dont chaque mot de couleur est devenu celui-là, relue une seule fois. |
| `brumes(P)` | Tant que les brumes durent, les textes du champ et de la pile sont changés ; ils redeviennent les leurs quand elles se lèvent. |

| Donnée | Rôle |
|---|---|
| `DRAPEAUX_R` | Un mot-clé qui n'est qu'un drapeau sur la définition. |
| `ABRI_LAVE` | —— Torrent of Lava ————————————————————————————————————————————————————— |
| `CADAVRES` | « Exile X creature cards from your graveyard. |
| `PAR_RECYCLAGE` | La carte recyclée se retient le temps que sa pioche se résolve : c'est elle, la source du remplacement. |
| `RECYCLEE_A_JOUER` | — |
| `DEFS_BRUMEES` | —— Swirl the Mists ————————————————————————————————————————————————————— |

## js/forge/regles/forgeManifeste.js

Retourner une carte manifestée pour son coût de mana. *3 fonctions, 42 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `noteManifeste(P, n)` | — |
| `coutManifeste(P, o)` | Le coût de mana d'une créature manifestée, taxé et réduit comme une mue ; `null` si elle ne se retourne pas ainsi. |
| `manifesteRetournable(P, j, o)` | — |

## js/forge/cartes/forgeDerniersS.js

Le tour à l'envers, le destin partagé et les visages d'emprunt. *0 fonctions, 165 lignes, 12 Ko.*

| Donnée | Rôle |
|---|---|
| `DRAPEAUX_S` | — |
| `PHASES_A_REBOURS` | Les phases s'inversent, pas les étapes de chacune. |
| `JETS_FAITS` | Des jets faits d'avance, que le lancer suivant reprend tels quels : le hasard a déjà parlé, il ne reste qu'à en écarter un. |

## js/forge/cartes/forgeDerniersT.js

La téléportation, le contrat, les masques et les commandants de rechange. *4 fonctions, 202 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `cartesDesScripts()` | — |
| `retourneGUPossible(P, j, o)` | — |
| `nomsDePortes(P, o)` | Une Room au champ n'a que les noms de ses portes ouvertes ; ailleurs, elle a les deux. |
| `portesDe(P, j)` | — |

| Donnée | Rôle |
|---|---|
| `DRAPEAUX_T` | — |
| `CARTES_SCRIPTS` | Les noms des cartes dont l'appareil a le script, avec leurs types et leur valeur de mana : une seule lecture par état du dépôt. |
| `COUT_GU` | « {G/U}: Turn this creature face up » : une façon de plus de se retourner, la moins chère. |

## js/forge/cartes/forgeDerniersU.js

Les secteurs, le booster et ce qui quitte la partie pour de bon. *2 fonctions, 159 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `nomsSecteurs()` | — |
| `retireDeLaPartie(P, o)` | La carte passe par l'exil, que les déclencheurs de départ entendent, puis elle n'est plus nulle part. |

| Donnée | Rôle |
|---|---|
| `SECTEURS` | —— Les secteurs ———————————————————————————————————————————————————————— |
| `RETIRE_PARTIE` | — |

## js/forge/cartes/forgeDerniersV.js

La mise, la propriété, et les textes qui changent. *7 fonctions, 195 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `changeProprietaire(P, o, j)` | La carte appartient à `j` pour le reste de la partie ; hors du champ, elle passe dans ses zones. |
| `paieDixVies(P, j, src)` | « That player may pay 10 life » : proposé à qui les a, et accepté d'office par un automate qui garde de quoi vivre. |
| `carteDeLaSource(P, env)` | La carte de la source, où qu'elle soit maintenant : son coût l'a souvent sacrifiée. |
| `OP_PROPRIETE(t, op)` | — |
| `defVolrath(def, sienne)` | Le texte de la créature du dessus, augmenté de « {2} : défaussez-vous d'une carte ». |
| `textesDuCimetiere(P)` | — |
| `tireDiscorde(P, src, j)` | Une carte au hasard, hors terrain : une copie en exil, que Discord laisse lancer. |

| Donnée | Rôle |
|---|---|
| `DRAPEAUX_V` | — |
| `DEFS_VOLRATH` | —— Volrath's Shapeshifter —————————————————————————————————————————————— |

## js/forge/cartes/forgeDerniersW.js

Les martyrs, le masque, le retard et l'ordre. *5 fonctions, 197 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `OP_W(hostile)` | — |
| `choisitMartyrs(P, ids)` | — |
| `itemBlesse(it)` | — |
| `manaAuraitPaye(c, depense)` | Le mana dépensé pour X aurait-il payé ce coût ? Les couleurs d'abord, le reste pour le générique. |
| `devoile(P, o)` | « If it would assign or deal damage, be dealt damage, or become tapped, instead it's turned face up » et le fait. |

| Donnée | Rôle |
|---|---|
| `BLESSE` | — |
| `CAP_RETARD` | —— Le retard ——————————————————————————————————————————————————————————— |

## js/forge/regles/forgeSousPartie.js

Une partie dans la partie. *3 fonctions, 58 lignes, 3.3 Ko.*

| Fonction | Rôle |
|---|---|
| `changeEtatPartie(P, etat)` | Remplace tout l'état de `P` par `etat`, sauf ce que les deux parties partagent. |
| `siegesDeSousPartie(P, vie)` | Les sièges de la petite partie : chacun y joue sa bibliothèque, et son commandant s'il est dans la zone de commandement. |
| `joueSousPartie(P, vie)` | Joue la petite partie jusqu'au bout. Rend le siège du vainqueur, ou `null` si elle est nulle. |

| Donnée | Rôle |
|---|---|
| `COMMUN_AUX_PARTIES` | — |

## js/bots/iaValeur.js

Ce que vaut une carte, un permanent, un adversaire. *8 fonctions, 85 lignes, 3.9 Ko.*

| Fonction | Rôle |
|---|---|
| `primeMots(m)` | — |
| `valeurDef(d)` | La valeur d'une définition, hors de toute partie. |
| `valeurObjet(P, o)` | La valeur d'un permanent tel qu'il est : marqueurs, bonus et blessures compris. |
| `forceDeFrappe(P, j)` | La force de frappe qu'un joueur a sur le champ. |
| `menace(P, j)` | La menace qu'un adversaire fait peser : son plateau, sa main, et à quel point il est près de gagner. |
| `estAMoi(P, c, j)` | Un objet est-il à moi, du point de vue d'un joueur ? |
| `opHostile(op)` | Une opération nuit-elle à ce qu'elle désigne ? |
| `opsSurCible(ops, i)` | Les opérations d'une liste qui portent sur l'emplacement de cible `i`. |

| Donnée | Rôle |
|---|---|
| `PRIME_MOTS` | — |
| `OPS_HOSTILES` | Les opérations qui nuisent à ce qu'elles visent. |

## js/bots/iaChoix.js

Les choix du joueur automatique hors de la priorité. *7 fonctions, 132 lignes, 6.5 Ko.*

| Fonction | Rôle |
|---|---|
| `terrainsEnMain(P, j)` | — |
| `utiliteEnMain(P, j, id)` | Trier des cartes de la main de la moins utile à la plus utile : les terrains en trop d'abord, puis les sorts qu'on ne pourra pas lancer de sitôt, les injouables en tête. |
| `iaCibles(P, q)` | Choisir les cibles d'un emplacement : un effet hostile vise ce que l'adversaire a de mieux et qu'il peut atteindre, un effet favorable ce que j'ai de mieux. |
| `iaCartes(P, q)` | Choisir parmi des cartes ou des permanents selon ce qu'on en fait. |
| `iaScrute(P, q)` | Scruter : renvoyer dessous ce qui ne servira pas — des terrains quand on en a assez, des sorts trop chers sinon. |
| `iaOui(P, q)` | « You may » : oui, sauf à payer pour empêcher ce qui ne gêne guère. |
| `iaModes(P, q)` | Choisir des modes : ceux qui ont le plus d'effet. |

## js/bots/iaPriorite.js

Ce que le joueur automatique fait de sa priorité. *12 fonctions, 230 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `meilleureCibleHostile(P, j, slot, src, n)` | Le meilleur candidat hostile d'un emplacement, et sa valeur. |
| `scoreEffet(P, j, effet, src)` | Ce qu'un effet rapporte, à grands traits. |
| `impactSort(P, j, o)` | L'effet d'un sort qu'on lancerait maintenant. |
| `manaDePileUtile(P, j)` | Un sort non-terrain de la main, qu'une réserve d'un mana de plus rendrait payable ? |
| `impactCapacite(P, j, o, k, ag)` | L'effet d'une capacité qu'on activerait maintenant. |
| `scoreTerrain(P, j, o)` | Le meilleur terrain à jouer : celui qui ouvre les couleurs que réclame la main, et qui entre dégagé. |
| `iaReponse(P, j, actions, ag)` | Hors phase principale : faut-il agir maintenant ? |
| `iaPriorite(P, q, ag)` | La réponse à une question de priorité. |
| `notesPriorite(P, j, actions, ag)` | Les actions de la phase principale, notées : un terrain vaut cent et plus, pour passer avant tout ; une action qui ne vaut pas 1 ne se joue pas. |
| `regenUtile(P, j, o)` | Une régénération sert-elle maintenant : la créature est au combat, ou un sort adverse au sommet de la pile pourrait la détruire ? |
| `scoreLancer(P, j, a)` | Ce que vaut une façon de lancer : le kicker seulement s'il change l'effet, le rachat parce qu'il rend la carte, l'évocation faute de mieux. |
| `noteActivation(P, a, ag, i)` | Compter les activations d'une capacité dans le tour, pour qu'une capacité gratuite ne soit pas activée sans fin. |

## js/bots/iaCubelet.js

Quelle carte poser en terrain, au cubelet. *1 fonctions, 23 lignes, 1.3 Ko.*

| Fonction | Rôle |
|---|---|
| `noteTerrainCache(P, j, id)` | Ce que vaut de poser cette carte face cachée. |

| Donnée | Rôle |
|---|---|
| `TERRAINS_CUBELET_MIN` | En dessous, on pose toujours : une main qui ne lance rien ne vaut rien. |

## js/bots/iaActiveurs.js

L'IA et les capacités que tout joueur peut activer. *0 fonctions, 12 lignes, 0.7 Ko.*

## js/bots/iaCombat.js

Attaquer et bloquer, pour le joueur automatique. *6 fonctions, 95 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `tue(P, b, a)` | B tue-t-il A ? |
| `choisitDefenseur(P, j, defenseurs)` | L'adversaire visé : celui qu'on peut achever, sinon le plus faible en points de vie, sinon le plus menaçant. |
| `iaAttaquants(P, q)` | Les attaquants : calculés (js/bots/iaCombatCalcul.js), sinon par les règles ci-dessous quand le plateau est trop grand pour le calcul. |
| `attaqueParRegles(P, q)` | Les attaquants par les règles. |
| `iaBloqueurs(P, q)` | Les bloqueurs : calculés, sinon par les règles. |
| `blocageParRegles(P, q)` | Les bloqueurs par les règles. |

## js/bots/iaEvaluation.js

Ce que vaut une position. *6 fonctions, 92 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `baseEval(P)` | — |
| `noteVie(v)` | Ce que pèse un total de vie. |
| `etatApres(P, b, i, d)` | La vie, le poison et ce qui reste du plateau d'un joueur, l'écart `d` appliqué : `d.vie[i]`, `d.poison[i]` (en plus), `d.morts` (des ids). |
| `noteJoueur(P, i, d)` | Ce que pèse la situation d'un joueur, prise seule. |
| `toursPourTuer(force, vie)` | En combien de tours une force de frappe vient à bout d'une vie (au plus dix : au-delà, l'horloge ne dit plus rien). |
| `evalue(P, j, d)` | La note d'une position, du point de vue du joueur j : sa situation, moins celle de ses adversaires (le plus menaçant compte pour moitié, les autres en moyenne pour l'autre moitié), plus… |

| Donnée | Rôle |
|---|---|
| `POIDS_EVAL` | — |
| `BASES_EVAL` | Le plateau de chaque joueur, une fois par version de l'état : la valeur et la force de chaque créature, la somme des valeurs, les terrains. |

## js/bots/iaCombatCalcul.js

Le combat calculé. *10 fonctions, 208 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `combattant(P, o)` | Ce que le combat lit d'une créature. |
| `issueCombat(atts, blocs)` | L'issue d'un combat : `blocs` lie chaque attaquant à ses bloqueurs. |
| `ecartCombat(P, j, defenseur, issue, rip)` | L'écart que `evalue()` lit : la vie et le poison du défenseur, la vie gagnée, les morts ; et, pour l'attaquant, ce que la riposte du tour suivant lui coûterait avec les bloqueurs qui lui… |
| `preparationRiposte(P, j, engages)` | Ce que la riposte lit, préparé une fois par ensemble d'attaquants : nos créatures qui resteront dégagées, et les créatures de chaque adversaire, les plus fortes d'abord. |
| `riposte(rip, morts)` | Ce que l'adversaire le plus fort frapperait au tour suivant : ses créatures qui restent, moins celles que nos créatures restées dégagées arrêtent (chacune la plus grosse qu'elle peut… |
| `chercheBlocs(P, atts, blqs, note, borne, signe, compte, plafond = BUDGET_COMBAT)` | Les blocages possibles, bloqueur par bloqueur : ne pas bloquer, ou l'un des attaquants qu'il peut bloquer. |
| `bloqueursUtiles(P, d, atts)` | Les bloqueurs que le calcul retient : ceux qui peuvent bloquer un attaquant, les plus utiles d'abord, au plus quelques-uns. |
| `meilleureAttaque(P, j, d, cands, compte)` | La meilleure attaque contre un défenseur : l'ensemble d'attaquants dont la pire réponse vaut le plus. |
| `attaqueCalculee(P, q)` | Les attaquants calculés, au format de la question : `null` si le calcul ne s'applique pas (trop de créatures, budget dépassé). |
| `blocageCalcule(P, q)` | Les bloqueurs calculés, au format de la question, ou `null`. |

| Donnée | Rôle |
|---|---|
| `BUDGET_COMBAT` | — |
| `POIDS_COMBAT` | — |

## js/bots/iaMulligan.js

Garder sa main, ou non, par tirages. *5 fonctions, 97 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `couleursProduites(d)` | Les couleurs qu'un terrain produit. |
| `payeParTerrains(d, dispo, couleurs)` | Un sort se paie-t-il avec ces terrains (son coût total, et chaque couleur exigée parmi celles produites) ? |
| `goldfish(main, tirages, commandants, sansPioche)` | Une main jouée seule quelques tours : ce qu'elle rapporte. |
| `apresDessous(main, k)` | Les cartes qu'on remettrait dessous : les terrains au-delà de trois, puis les sorts les plus chers. |
| `iaMulligan(P, q, ag)` | Garder (0) ou rendre (1) sa main. |

| Donnée | Rôle |
|---|---|
| `TIRAGES_MULLIGAN` | Ce que vaut une carte de la main de départ : une main de six part avec une ressource de moins pour toute la partie, ce que quatre tours de jeu seul ne voient pas. |
| `VALEUR_CARTE_MULLIGAN` | — |

## js/bots/iaAgent.js

Un joueur automatique. *2 fonctions, 51 lignes, 2.3 Ko.*

| Fonction | Rôle |
|---|---|
| `agentNiveau(niveau, graine, siege)` | Un joueur automatique du niveau dit : le rapide calcule son combat, les autres essaient leurs coups sur une copie de la partie (js/bots/iaRecherche.js). |
| `agentIA(graine, siege)` | — |

| Donnée | Rôle |
|---|---|
| `IA_V` | La version du joueur automatique : un lot joué par une autre ne se rejoue plus à l'identique (js/simulation/simStockage.js `lotPerime()`). |
| `NIVEAUX_IA` | Les niveaux de jeu qu'un lot peut choisir, du plus rapide au plus fort. |

## js/bots/iaRecherche.js

Essayer ses coups avant de les jouer. *4 fonctions, 95 lignes, 4.6 Ko.*

| Fonction | Rôle |
|---|---|
| `agentRecherche(graine, siege, niveau)` | Un joueur automatique qui essaie ses coups : il enveloppe un joueur rapide, à qui il laisse tout ce qu'il ne cherche pas. |
| `candidatsRecherche(P, q, base, reglage)` | Les coups candidats d'une question : la réponse rapide d'abord, qui l'emporte à note égale. |
| `horizonRecherche(P, q, loin)` | Jusqu'où suivre un essai (`loin` : jusqu'au tour suivant). |
| `reponseCherchee(P, q, base, reglage, graine)` | La réponse cherchée, ou `undefined` s'il n'y a rien à chercher (un seul candidat, ou aucun essai n'a abouti). |

| Donnée | Rôle |
|---|---|
| `RECHERCHE_IA` | — |
| `ETAPES_APRES_COMBAT` | — |

## js/interface/symboles.js

Les symboles de mana. *7 fonctions, 72 lignes, 2.9 Ko.*

| Fonction | Rôle |
|---|---|
| `loadSymbology()` | — |
| `pipHTML(inner, taille)` | — |
| `symBg(inner)` | — |
| `symIcon(inner, taille)` | — |
| `manaFb(img)` | — |
| `manaHTML(card, sm)` | — |
| `stripeColor(card)` | — |

| Donnée | Rôle |
|---|---|
| `SYMS` | — |
| `MAJ_CARTES` | Chaque carte complétée par Scryfall — texte, coût, prix, légalité — peut changer sa note. |

## js/oracle/champsJeu.js

Ce que le moteur de jeu demande à une carte. *7 fonctions, 91 lignes, 4 Ko.*

| Fonction | Rôle |
|---|---|
| `nombreOuRien(v)` | Un nombre ou rien : « X », « * » et « 1+* » ne se jouent pas comme un nombre, et le moteur doit le savoir plutôt que lire zéro. |
| `champsJeuScryfall(sc)` | Les champs de jeu d'une réponse de Scryfall. |
| `colonnesJeu(sc)` | Les mêmes champs, dans l'ordre des colonnes que `compacte()` ajoute en fin d'enregistrement (`CH.MOTS_CLES` … `CH.PT_BRUT`). |
| `champsJeuRec(rec)` | Les champs de jeu d'un enregistrement de l'archive. |
| `appliqueChampsJeu(card, j)` | Verser des champs de jeu dans une carte, sans effacer ce qu'elle savait déjà par une source plus riche. |
| `jeuSnap(c)` | Ce qu'une carte sauvegardée emporte de ses champs de jeu — rien quand elle n'en a pas, pour ne pas alourdir la sauvegarde de clés vides. |
| `jeuRestore(card, o)` | L'inverse de `jeuSnap()`. |

## js/cartes/scryfallApplique.js

Verser une réponse de Scryfall dans une carte. *2 fonctions, 150 lignes, 7 Ko.*

| Fonction | Rôle |
|---|---|
| `scryTarget(sc, map)` | — |
| `applyScryfall(sc, requested, imagesOnly)` | — |

## js/cartes/scryfall.js

La file d'attente vers Scryfall. *7 fonctions, 183 lignes, 7.6 Ko.*

| Fonction | Rôle |
|---|---|
| `identScryfall(c)` | Identifiant demandé à Scryfall : l'édition relevée à l'import quand la carte en a une, le nom sinon. |
| `cibleImpression(sc, parImpression)` | Retrouve la carte visée par une réponse, d'abord par l'édition demandée. |
| `indexImpressions(cartes)` | — |
| `besoinScryfall(c)` | Une carte mérite un aller-retour Scryfall tant qu'il lui manque son visuel ou son texte oracle complet : la base intégrée n'en garde qu'un résumé, ce qui coupait par exemple… |
| `queueScryfall(cards)` | — |
| `runScryQueue()` | — |
| `completeUnknown(names)` | — |

| Donnée | Rôle |
|---|---|
| `scryQueue` | — |
| `scryBusy` | — |

## js/suggestions/recherches.js

Les recherches nommées chez Scryfall. *10 fonctions, 210 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `majRecherches(cible)` | La réponse de Scryfall met à jour ce qui est ouvert : la fenêtre d'ajout des listes annexes, ou le champ de recherche d'une section — jamais les deux, et chacune se tait si elle n'est… |
| `chercheScryfall(q, cible)` | — |
| `semeVisuelVersion(card)` | Visuels de chaque édition possédée, pour les faire défiler dans la fiche. |
| `visuelDepuisScryfall(sc)` | — |
| `chercheImpressions(card)` | — |
| `chercheToutesEditions(card)` | Toutes les éditions publiées d'une carte, à la demande seulement : une recherche « unique=prints », dont on suit les pages jusqu'à trois. |
| `chercheVerso(card)` | — |
| `chercheTexte(card)` | Complète le texte oracle d'une seule carte, pour la fiche ouverte : sans cela une carte de la base intégrée reste affichée avec son résumé. |
| `carteDepuisScryfall(sc)` | — |
| `enrichAllUnknown()` | — |

| Donnée | Rôle |
|---|---|
| `scrySeq` | — |

## js/decks/decksStockage.js

Les dossiers de deck, rangés et relus. *4 fonctions, 128 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `deckSnap(cle)` | Un dossier de deck tel qu'il se range : les Map en paires, les Set en tableaux, comme le reste de la sauvegarde. |
| `ciblesPropres(src)` | Les objectifs par rôle, format par format : une valeur qui n'est pas un nombre positif est écartée, et le rôle reprend la cible que le format lui donne. |
| `restaureDecks(d)` | Les decks, et la sauvegarde d'hier qui n'en connaissait qu'un. |
| `migreAdversaires(brut)` | La bibliothèque d'adversaires d'hier : chaque adversaire devient un deck externe, sous la même clé — les sièges et les lots qui la nommaient la retrouvent. |

## js/socle/stockage.js

La sauvegarde locale. *9 fonctions, 326 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `storageOK(()` | — |
| `impressionSnap(c)` | Éditions relevées à l'import : le code d'édition et le numéro de collection de l'impression possédée, et la liste de celles qui ont été vues. |
| `impressionRestore(card, o)` | — |
| `snapshot()` | — |
| `ecrire(payload)` | — |
| `save()` | — |
| `scheduleSave()` | — |
| `restore(d)` | — |
| `chargerSauvegarde()` | — |

| Donnée | Rôle |
|---|---|
| `STORE_KEY` | — |
| `STORE_OFF` | — |
| `saveTimer` | — |
| `saveState` | — |
| `saveError` | — |
| `dernierEtatSignale` | — |

## js/fenetres/fenSauvegarde.js

Les sections « Sauvegarde » et « Catalogue » des paramètres. *6 fonctions, 200 lignes, 9.7 Ko.*

| Fonction | Rôle |
|---|---|
| `corpsSauvegarde()` | — |
| `blocCatalogue()` | — |
| `rafraichirFenetreSauvegarde()` | La fenêtre des paramètres reste ouverte pendant qu'une archive se charge : son contenu est réécrit sur place quand l'état du catalogue a bougé. |
| `brancherSauvegarde()` | L'interrupteur de la sauvegarde, dans la section « Sauvegarde locale » de la fenêtre des paramètres : cocher réactive et réécrit tout, décocher efface sur-le-champ ce que cet appareil… |
| `brancherCatalogue()` | — |
| `brancherRestauration()` | — |

## js/socle/idb.js

Le magasin IndexedDB. *6 fonctions, 76 lignes, 3.3 Ko.*

| Fonction | Rôle |
|---|---|
| `idbGardee(cle)` | — |
| `idb()` | — |
| `idbLire(cle)` | — |
| `idbEcrire(cle, val)` | — |
| `idbOublier(cle)` | Oublier une seule entrée, quand on sait laquelle. |
| `idbVider()` | Vider le magasin, sauf ce qui doit survivre : on efface entrée par entrée plutôt que d'un `clear()`, seul moyen d'en épargner une. |

| Donnée | Rôle |
|---|---|
| `IDB_NOM` | — |
| `IDB_NUAGE_BASE` | La base de fusion de la synchronisation (js/cloud/nuage.js) dort ici, faute de place dans `localStorage`. |
| `IDB_GARDES` | Ce que `idbVider()` épargne : la base de la synchronisation, les fiches des cartes adverses et les résultats des simulations (js/simulation/simCartes.js, js/simulation/simStockage.js),… |

## js/cloud/nuagePaquet.js

Ce qui voyage d'un appareil à l'autre. *7 fonctions, 127 lignes, 5.5 Ko.*

| Fonction | Rôle |
|---|---|
| `nuagePaquet(appareil)` | Le paquet tel qu'il part : le fond, le cache, et de quoi dire qui a écrit quand — un conflit se raconte mal sans nom d'appareil. |
| `nuageFond(paquet)` | Le fond seul, pour la base de fusion : les quantités et les réglages de deck, sans le cache des cartes. |
| `nuageVerse(paquet)` | Verser un paquet fusionné dans l'état. Le passer à `restore()` plutôt que d'écrire une seconde application : celui-là sait déjà inscrire une carte inconnue dans la base, écarter un nom… |
| `nuageComprime(txt)` | Le gzip du navigateur, sans dépendance : un instantané de quatre mille cartes passe de trois mégaoctets à moins de cinq cents kilo-octets, et part en octets bruts — Dropbox prend le… |
| `nuageDecomprime(octets)` | — |
| `nuageEmballe(paquet)` | Un paquet vers les octets qui partent, et l'inverse. |
| `nuageDeballe(octets)` | — |

| Donnée | Rôle |
|---|---|
| `NUAGE_PAQUET_V` | — |
| `NUAGE_QTES` | Les quantités par nom de carte, qui se fusionnent entrée par entrée. |
| `NUAGE_SCALAIRES` | Ce qui ne vaut qu'une valeur, et se tranche en bloc. |
| `NUAGE_OBJETS` | `achats` — comment on achète — voyage ; le plafond, lui, appartient au deck et part avec son dossier. |
| `NUAGE_ENSEMBLES` | — |

## js/cloud/nuageFusion.js

Fusionner deux appareils sans rien perdre. *12 fonctions, 256 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `nuageStable(v)` | Une écriture JSON aux clés ordonnées : les deux appareils ne construisent pas forcément leurs objets dans le même ordre, et une comparaison naïve verrait une différence là où il n'y en a… |
| `fusionneQuantites(base, local, distant)` | Les quantités d'une liste, entrée par entrée. |
| `fusionneEnsemble(base, local, distant)` | Un ensemble — les commandants secondaires écartés, par exemple. |
| `fusionneValeur(base, local, distant, champ)` | Une valeur qui ne se coupe pas en deux — le commandant, le format, le budget. |
| `nuageGarniture(o)` | Combien de champs une entrée de cache porte vraiment : c'est ce qui tranche entre deux versions d'une même carte, l'une complétée par Scryfall et l'autre non. |
| `fusionneCache(local, distant)` | Le cache des cartes : une union, jamais un conflit. |
| `indexDecks(liste)` | — |
| `fusionneDecks(base, local, distant)` | — |
| `fusionneCubes(base, local, distant)` | Les cubes, un par un : créé ou supprimé se lit dans la base, comme pour un deck. |
| `empreinteDeck(o)` | L'empreinte d'un dossier, aux listes ordonnées : sans quoi deux dossiers identiques aux paires rangées autrement passeraient pour différents, et chaque tour pousserait pour rien. |
| `empreinteFond(fond)` | L'empreinte du fond, ordonnée : deux fonds égaux la partagent, quel que soit l'ordre où leurs tables ont été bâties. |
| `fusionnePaquets(base, local, distant, distantDejaVu)` | La fusion entière. `base` est le fond du dernier accord, et peut manquer : au premier accord, ou après un effacement des données locales. On retombe alors sur une fusion à deux côtés —… |

| Donnée | Rôle |
|---|---|
| `DECK_CHAMPS_SIMPLES` | Les decks, dossier par dossier puis carte par carte. |

## js/cloud/nuageDropbox.js

L'adaptateur Dropbox. *18 fonctions, 262 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `dbxRetour()` | Ce que Dropbox doit retrouver à l'identique dans sa liste d'adresses autorisées. |
| `dbxBase64Url(octets)` | — |
| `dbxDefi()` | Le code de preuve : un secret tiré au hasard qu'on garde, et son empreinte qu'on annonce. |
| `dbxErreurReseau(err)` | Un échec de `fetch` sans réponse est presque toujours la barrière CORS ou l'absence de réseau, jamais un refus de Dropbox : le dire ainsi épargne une heure de recherche du côté du jeton. |
| `dbxJson(reponse)` | — |
| `dbxErreur(reponse, corps, ou)` | Ce que Dropbox renvoie prend deux formes, et la seconde est la plus utile : un JSON dont `error_summary` est un chemin d'erreur — « path/conflict/file/… » —, ou, sur une requête… |
| `dbxConnexion(cle)` | Premier temps : on part chez Dropbox. Le vérifieur et l'état attendent dans la clé de configuration — la page va être quittée puis rechargée, rien ne survit en mémoire. |
| `dbxRetourConnexion()` | Second temps, au rechargement : l'adresse porte le code. |
| `dbxPoste(url, corps)` | — |
| `dbxEchange(code, verifieur)` | — |
| `dbxNoteJeton(j)` | — |
| `dbxJetonValide()` | Le jeton d'accès vit quatre heures ; celui de rafraîchissement ne meurt pas. |
| `dbxArg(o)` | L'en-tête `Dropbox-API-Arg` ne passe qu'en ASCII : tout ce qui dépasse s'y écrit en échappement JSON. |
| `dbxAppel(url, entetes, corps)` | — |
| `dbxLire(chemin)` | Lire le paquet. Un fichier absent n'est pas une erreur : c'est le premier accord, et l'on part alors de ce que cet appareil connaît. |
| `dbxEcrire(chemin, octets, rev)` | Écrire le paquet. Un `rev` vide veut dire « ce fichier n'existait pas » et l'écriture est alors un ajout qui refuse d'écraser ; sinon c'est une mise à jour conditionnée au `rev` lu, que… |
| `dbxCompte()` | De quoi nommer le compte connecté dans la fenêtre : on ne synchronise pas à l'aveugle vers un compte dont on n'est pas sûr. |
| `dbxVersions(chemin)` | L'historique du fichier, du plus récent au plus ancien. |

| Donnée | Rôle |
|---|---|
| `NUAGE_DBX_CLE` | La clé de l'application Dropbox. Publique par nature dans un flux PKCE — elle paraît dans chaque adresse de redirection —, elle peut donc être inscrite ici une fois pour toutes : les… |
| `DBX_AUTORISE` | — |
| `DBX_JETON` | — |
| `DBX_API` | — |
| `DBX_CONTENU` | — |

## js/cloud/nuage.js

La synchronisation : sa configuration, et son calendrier. *11 fonctions, 245 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `nuageLire()` | — |
| `nuageEcrire()` | — |
| `nuageConnecte()` | — |
| `nuageNomParDefaut()` | Un nom d'appareil qu'on puisse reconnaître dans un message de conflit, sans rien demander à l'ouverture. |
| `nuageBaseLire()` | La base : le fond du dernier accord. Une lecture qui échoue rend `null`, et la fusion retombe d'elle-même sur deux côtés — dégradée, mais jamais bloquée. |
| `nuageBaseEcrire(fond)` | — |
| `nuageTour(rejoue)` | Tirer, fusionner, verser, pousser. Un conflit de `rev` — l'autre appareil a écrit pendant notre aller-retour — se rejoue une fois : on relit, on refusionne sur le nouveau distant, on… |
| `nuagePoids(o)` | — |
| `nuageSynchro(manuel)` | Le tour, habillé : un seul à la fois, l'état rendu à la fenêtre si elle est ouverte, et un mot au lecteur quand c'est lui qui a demandé. |
| `nuageDemarrer()` | — |
| `nuageDeconnecte()` | — |

| Donnée | Rôle |
|---|---|
| `NUAGE_CLE` | — |
| `NUAGE` | — |
| `NUAGE_DURABLE` | — |

## js/cloud/nuageDiagnostic.js

Éprouver la connexion, étape par étape. *3 fonctions, 93 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `nuageEtape(nom, faire)` | Une étape : son nom, et ce qu'elle a donné. |
| `nuageEffaceTemoin()` | Supprimer le témoin. C'est une étape à part : elle demande la même permission d'écriture que le dépôt, et son échec isolé dirait que `files.content.write` a été accordée à moitié. |
| `nuageDiagnostic()` | — |

| Donnée | Rôle |
|---|---|
| `NUAGE_TEMOIN` | — |

## js/cloud/nuageVersions.js

Revenir à une version d'hier. *6 fonctions, 181 lignes, 6.5 Ko.*

| Fonction | Rôle |
|---|---|
| `nuageVersMsg(err)` | La permission qu'un jeton accordé avant qu'on la coche ne porte pas : on le dit en toutes lettres, avec le remède, plutôt qu'un « 401 » sans issue. |
| `nuageVersionsCharge()` | La liste, du plus récent au plus ancien. |
| `nuageResume(paquet)` | Ce qu'un paquet contient, en quelques nombres qu'on puisse comparer à l'état d'ici : sans eux, « restaurer » demande de choisir sur une date seule. |
| `nuageVersionVoir(rev)` | Lire une version pour la montrer. Elle est gardée en mémoire : c'est exactement ce qui sera restauré si l'on confirme, et non une seconde lecture qu'une écriture venue entre-temps aurait… |
| `nuageVersionsRetour()` | — |
| `nuageVersionRestaure(rev)` | Restaurer la version montrée : rattraper, verser, pousser — dans cet ordre, comme tout tour. |

| Donnée | Rôle |
|---|---|
| `NUAGE_VERS` | — |

## js/suggestions/edhrec.js

Les statistiques d'EDHREC pour un commandant. *6 fonctions, 242 lignes, 8.5 Ko.*

| Fonction | Rôle |
|---|---|
| `edhrecSlug(name)` | — |
| `fetchEdhrecCommander(cmdName, force)` | — |
| `edhrecFor(card)` | — |
| `edhrecAllFor(card)` | — |
| `signatureCommandants()` | Les commandants que l'atelier croise avec EDHREC, en une chaîne : le principal et les secondaires retenus. |
| `loadEdhrec(force)` | — |

| Donnée | Rôle |
|---|---|
| `EDHREC_CACHE` | — |

## js/suggestions/edhrecForme.js

Deviner la forme des pages de thèmes d'EDHREC. *7 fonctions, 142 lignes, 5.5 Ko.*

| Fonction | Rôle |
|---|---|
| `pauseEdhrec()` | — |
| `formesDeduites()` | Dernier recours : une page de commandant cite les pages de thème du site. |
| `formeThemeEdhrec()` | Cherche la forme d'adresse qui répond avec des cartes lisibles. |
| `temoinEdhrec()` | Témoin : une page de commandant, dont l'adresse est sûre. |
| `nomsPageEdhrec(j)` | Noms de cartes d'une page EDHREC, quelle que soit la variante de forme. |
| `indexDepuisCartes(cartes)` | — |
| `cartesDepuisIndex(index)` | — |

| Donnée | Rôle |
|---|---|
| `ARCH_CLE_IDB` | — |
| `ARCH_PAUSE` | — |
| `ARCH_FRAICHEUR` | EDHREC ne publie aucun manifeste daté : impossible de demander « ta liste a-t-elle changé ? » sans la relire. |
| `ARCH_HOTE` | json.edhrec.com est un dépôt de fichiers : une clé absente répond « AccessDenied », jamais 404. |
| `ARCH_FORMES` | — |
| `ARCH_SONDES` | — |
| `ARCH_TEMOIN` | — |

## js/suggestions/edhrecThemes.js

L'index des thèmes EDHREC. *10 fonctions, 181 lignes, 7.1 Ko.*

| Fonction | Rôle |
|---|---|
| `reprendreArchetypesEdhrec()` | Reprise du cache local, au démarrage. |
| `urlIndexEdhrec(pre)` | Index des thèmes publiés par EDHREC : une requête, quelques centaines d'entrées. |
| `descriptionPageEdhrec(j)` | Description que la page d'un thème porte parfois en tête. |
| `themesPageEdhrec(j)` | Noms et libellés des thèmes, quelle que soit la variante de forme. |
| `chargerListeArchetypesEdhrec()` | Cherche l'index, en partant du préfixe déjà validé pour les thèmes. |
| `chargerThemeEdhrec(slug)` | Cartes d'un thème, cherchées à la première utilisation puis gardées. |
| `sauverArchetypesEdhrec()` | — |
| `signatureArchetypes(liste)` | Une liste vaut l'autre si elle porte les mêmes thèmes. |
| `archetypesARevoir()` | Y a-t-il lieu d'interroger EDHREC ? Oui si nous n'avons rien, ou si notre liste a passé la semaine. |
| `chargerArchetypesEdhrec()` | Chargement automatique, au démarrage : l'index, puis les thèmes déjà cochés. |

## js/cartes/sets.js

Les sets publiés par Scryfall. *8 fonctions, 156 lignes, 6.4 Ko.*

| Fonction | Rôle |
|---|---|
| `setRetenu(s)` | — |
| `reprendreSets()` | Reprise du cache local, au démarrage : sans elle, un set coché avant le rechargement ne filtrerait plus rien tant que Scryfall n'a pas répondu. |
| `sauverSets()` | — |
| `setsARevoir()` | Y a-t-il lieu d'interroger Scryfall ? Oui si nous n'avons rien, ou si notre liste a passé la semaine. |
| `oublieCartesSets()` | Les cartes déjà relevées d'un set l'ont été sous un réglage donné : changer d'avis sur le numérique les rend caduques, il faut les redemander. |
| `chargerListeSets()` | La liste des sets : une requête, quelques centaines d'entrées. |
| `noteSetIndex(nom, code)` | — |
| `chargerSetScryfall(code)` | Les cartes d'un set, à sa première utilisation. |

| Donnée | Rôle |
|---|---|
| `SETS_CLE_IDB` | — |
| `SETS_FRAICHEUR` | — |
| `SETS_PAGES` | — |
| `SETS_PAUSE` | — |
| `SETS_ECARTES` | Sets proposés : ceux qu'on peut avoir en main. |

## js/cartes/gameChangers.js

La liste des « Game Changers ». *4 fonctions, 77 lignes, 2.9 Ko.*

| Fonction | Rôle |
|---|---|
| `reprendreGameChangers()` | — |
| `sauverGameChangers()` | — |
| `gameChangersARevoir()` | — |
| `chargerGameChangers()` | — |

| Donnée | Rôle |
|---|---|
| `GC_CLE_IDB` | — |
| `GC_FRAICHEUR` | — |
| `GC_PAGES` | — |

## js/cartes/archive.js

Lire l'archive Scryfall. *11 fonctions, 228 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `compacte(sc)` | — |
| `autoCatalogue()` | — |
| `estGzip(nom, octets)` | — |
| `compteurOctets(onOctets)` | Compte les octets qui passent, sans rien retenir : c'est ce qui permet d'annoncer un vrai pourcentage sans garder l'archive en mémoire. |
| `nouveauSuivi(source, totalRecu, totalExtrait)` | L'avancement d'un chargement d'archive, tel que la boîte de progression le lit. |
| `fluxTexte(source, nom, suivi)` | — |
| `fusionneSets(a, b)` | Réunit deux listes de codes d'édition, sans doublon. |
| `retiens(par, rec)` | Les impressions d'une même carte se fondent en une seule ligne — la mieux classée — mais leurs codes d'édition s'y accumulent. |
| `tailleEstimee(cartes)` | — |
| `ArchiveAbandonnee()` | Levée quand l'utilisateur interrompt : ce n'est pas une panne, et l'appelant la distingue d'une erreur. |
| `lireCatalogueFichier(source, nom, suivi)` | — |

| Donnée | Rôle |
|---|---|
| `CDN` | — |
| `FICHIERS_LOCAUX` | — |

## js/cartes/catalogue.js

Tenir le catalogue à jour. *10 fonctions, 230 lignes, 9.8 Ko.*

| Fonction | Rôle |
|---|---|
| `chargerCatalogueLocal()` | — |
| `verifierMajCatalogue()` | — |
| `catalogueObsolete()` | — |
| `majPrix(force)` | — |
| `telechargerCatalogue()` | — |
| `interrompreCatalogue()` | Interrompt le chargement en cours : le drapeau arrête la boucle de lecture, l'`AbortController` coupe le téléchargement lui-même. |
| `chargerCatalogueComplet(force)` | — |
| `demarrerCatalogue()` | Enchaînement du démarrage : on regarde d'abord ce que cet appareil garde déjà des cartes existantes, puis ce que Scryfall publie. |
| `proposerMajCatalogue()` | Fenêtre signalant que les données des cartes ont pu changer. |
| `majCatalogue()` | Bouton « Mettre à jour » de la fenêtre de sauvegarde, et de la fenêtre ci-dessus : on teste la version publiée, et l'archive n'est retéléchargée que si elle manque ou si elle a vieilli. |

## js/suggestions/candidats.js

Des enregistrements de l'archive aux cartes candidates. *14 fonctions, 252 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `completeDepuisRec(c, rec)` | — |
| `noterLegalArchive(c, rec)` | Ce que l'archive sait de la légalité d'une carte. |
| `noterSetsArchive(c, rec)` | Ce que l'archive sait des éditions d'une carte, gardé sur la carte pour que le filtre par set réponde sans réseau. |
| `carteDuCatalogue(rec)` | — |
| `invaliderCandidats()` | — |
| `signatureCandidats()` | Les critères de la fenêtre entrent dans la signature : sans eux, le décompte annoncé resservirait celui d'avant le filtre. |
| `appliqueCatalogueAuxCartes()` | Le catalogue local porte le texte oracle complet et les prix à jour : on en profite pour remplacer, sans requête réseau, les résumés de la base intégrée et les prix des cartes possédées… |
| `selectionCandidats()` | Le tri de la sélection : la boucle qui écarte, puis le classement par rang EDHREC. |
| `candidatsCatalogue()` | Les cartes du catalogue qu'il vaut la peine de proposer. |
| `prechauffeCandidats(onProgress)` | La même construction, mais par tranches : bâtir les objets carte est le gros du travail, et la barre de progression d'« Appliquer » a besoin de rendre la main pour se peindre. |
| `statsCandidats()` | Le détail de ce qui a écarté, pour la phrase de la section Suggestions. |
| `requeteCatalogue()` | — |
| `signatureCatalogue()` | — |
| `chargerCatalogue()` | — |

| Donnée | Rôle |
|---|---|
| `CAND` | — |

## js/decks/inconnues.js

Les cartes importées sans fiche, complétées par l'archive. *3 fonctions, 77 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `habilleDepuisRec(c, rec)` | Ce que l'enregistrement de l'archive dit d'une carte, posé sur une carte déjà bâtie : texte complet, identité, force, mana produit, règles de jeu, visuels. |
| `completeInconnueDepuisRec(c, rec)` | La carte inconnue devient la carte de l'archive, en gardant son nom — les decks la désignent par lui — et ce que l'import a relevé d'elle, l'édition par exemple : seuls les champs que… |
| `completeInconnuesDepuisArchive()` | Complète d'un seul parcours de l'archive toutes les cartes inconnues, de tous les decks. |

## js/graphe/graphe.js

Visualisation circulaire interactive des capacités. *4 fonctions, 168 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `graphCards()` | — |
| `buildGraph(cards)` | — |
| `svgGraph(g)` | — |
| `renderD()` | — |

## js/collection/stats.js

Statistiques, répartitions & courbes de mana. *5 fonctions, 113 lignes, 5.4 Ko.*

| Fonction | Rôle |
|---|---|
| `statsOf(list)` | — |
| `repartitionCmc(entries)` | La courbe de mana d'une liste : combien d'exemplaires à chaque coût, la quantité répartie entre les couleurs de l'identité. |
| `totalBarre(v)` | Le total d'une barre. Arrondir chaque couleur ne suffit pas : `0,3 + 0,3 + 0,3` ne fait pas `0,9` en virgule flottante, et la barre annonçait « 0.8999999999999999 ». C'est la somme qu'il… |
| `histogram(dataByCmc, colorSplit)` | — |
| `renderC()` | — |

## js/suggestions/notation.js

La note d'une carte candidate. *5 fonctions, 239 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `contexteEvaluation()` | — |
| `noteCarte(p, X)` | — |
| `nbInteractions(note)` | Le nombre d'interactions d'une note est un nombre de cartes du deck, jamais un nombre d'arcs : une carte reliée par quatre effets reste une carte. |
| `nbCartesLarges(note)` | Les cartes que seul un déclencheur large atteint : elles se disent à part, entre parenthèses, pour ne pas gonfler le décompte des interactions. |
| `nbLiens(note)` | Le nombre d'arcs, lui, ne sert qu'à l'infobulle : il dit par combien d'effets passent les interactions précises. |

## js/suggestions/vivier.js

Le vivier des candidates, et son empreinte. *9 fonctions, 207 lignes, 9.1 Ko.*

| Fonction | Rôle |
|---|---|
| `vivierSuggestions()` | La sélection se fait en deux temps : bâtir le vivier — toutes les cartes qu'on pourrait proposer — puis le noter. |
| `noterVivier(pool, X, res, debut, fin)` | Notation d'une tranche du vivier, de `debut` inclus à `fin` exclu. |
| `ordonneSuggestions(res)` | Les filtres de l'en-tête valent aussi pour ce qu'on propose d'ajouter. |
| `empreinteCollection()` | Une empreinte bon marché de la collection : nombre d'entrées, exemplaires, et un condensé des noms. |
| `tailleDe(x)` | — |
| `signatureSuggestions()` | — |
| `suggestionsAJour()` | La sélection est-elle encore bonne ? C'est ce que regardent le rendu de la section et la boîte de recalcul, pour ne pas annoncer un travail qui n'a pas lieu d'être. |
| `currentSuggestions()` | — |
| `prepareSuggestions(onProgress)` | La même notation, par tranches, en rendant la main entre chacune : c'est elle que la barre de progression accompagne. |

| Donnée | Rôle |
|---|---|
| `SUG_MEMO` | — |

## js/suggestions/sugOrdre.js

L'ordre gelé des propositions. *6 fonctions, 80 lignes, 3.6 Ko.*

| Fonction | Rôle |
|---|---|
| `geleSuggestions()` | Gèle l'ordre tel qu'il est affiché — c'est-à-dire la dernière sélection rendue, jamais une notation en cours : `SUG_MEMO.liste` porte exactement ce que la section montre, et le lire ne… |
| `ordreGele()` | — |
| `degeleSuggestions()` | — |
| `suggestionsAffichees()` | La sélection dans l'ordre où elle s'affiche : celui des scores, ou celui qui a été gelé — rang connu d'abord, nouvelles venues à la suite. |
| `classementDecale()` | L'ordre affiché diffère-t-il de celui des scores ? C'est ce qui décide du bandeau : sans différence, rien à proposer. |
| `bandeauReclassement()` | — |

| Donnée | Rôle |
|---|---|
| `SUG_ORDRE` | — |

## js/suggestions/sugAttente.js

Un ajout au deck ne renote pas sans qu'on le demande. *6 fonctions, 74 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `ongletAParcourir()` | La liste qu'on parcourt est-elle de celles qu'un ajout ne doit pas bousculer ? Le graphe, lui, reste renoté sur-le-champ : il se dessine d'après le deck. |
| `deckChange(raison)` | Le deck vient de changer : renoter tout de suite, ou demander. |
| `suggestionsEnAttente()` | La question est-elle encore à poser ? Elle tombe d'elle-même si la notation a rattrapé le deck entre-temps, ou si autre chose que le deck a changé. |
| `sansCartesDuDeck(liste)` | — |
| `renoteSuggestions()` | Un recalcul répond à la question, quelle qu'en soit la cause. |
| `bandeauAttente()` | — |

| Donnée | Rôle |
|---|---|
| `SUG_ATTENTE` | Une question reste posée. C'est le fil d'une séance, pas un réglage : rien n'en va dans `snapshot()`. |
| `SANS_DECK` | La liste gardée, moins les cartes que le deck a depuis absorbées : une carte montée n'a plus sa place parmi les propositions, même si ses scores et ceux des autres attendent encore. |

## js/suggestions/sugCommandants.js

Les commandants du deck, en tête de l'onglet EDHREC. *4 fonctions, 138 lignes, 7.7 Ko.*

| Fonction | Rôle |
|---|---|
| `lienDecksEdhrec(nom, actif)` | Le nombre de decks recensés par EDHREC pour un commandant, et le lien vers sa page — le décompte est le lien : c'est là qu'on veut aller quand on le lit. |
| `ligneCommandant(carte, principal)` | Une ligne : la marque à gauche — l'étoile d'un principal, la case d'un secondaire —, le nom au milieu, le décompte à droite. |
| `blocCommandants(principaux, secPossibles)` | — |
| `panneauEdhrec()` | — |

## js/suggestions/sugListes.js

Le fond commun des trois listes de propositions. *11 fonctions, 141 lignes, 6.8 Ko.*

| Fonction | Rôle |
|---|---|
| `selectionSuggestions()` | — |
| `listeSug(section, sel)` | La liste d'une section, dans la sélection partitionnée : c'est la même table que lisent la pagination et les rendus. |
| `defautSug(section, plat)` | — |
| `cleLimiteSug(section, idGroupe)` | La clé de pagination d'une catégorie. Elle porte sa section : sans cela, « Créature » partagerait son compte entre le graphe, EDHREC et le catalogue, et déplier l'une déplierait les… |
| `maxSug(section, g, plat, defaut)` | — |
| `paginationListe(cle, total, max, defaut)` | Les boutons de pagination d'une liste, ou rien si tout tient. |
| `corpsSug(section, g, plat, defaut)` | Le corps d'un groupe : ses cartes dans la vue de la section — vignettes en grille, dont le nombre de colonnes se règle, ou une ligne par carte — et sa pagination. |
| `listesSug(section, groupes, mode, titre, couleur)` | Les listes d'une section : sans groupement, un seul bloc titré ; groupée, une enveloppe repliable par catégorie. |
| `renvoiCatalogue(quoi)` | Le renvoi au catalogue : les deux listes courtes ne montrent qu'un extrait du classement, et le dire évite de les croire exhaustives. |
| `visuelsSuggestions(vus)` | Les visuels des vignettes qu'une section affiche. |
| `visuelsGroupes(section, groupes, mode)` | Ceux d'une section groupe par groupe : une catégorie repliée ne montre rien, et demander les visuels de vignettes que personne ne voit serait autant de requêtes pour rien. |

| Donnée | Rôle |
|---|---|
| `DEFAUT_SUG` | Le nombre de vignettes qu'une liste montre d'abord. |

## js/suggestions/sugGraphe.js

La section du graphe : ce qui se branche sur les nœuds. *1 fonctions, 40 lignes, 1.8 Ko.*

| Fonction | Rôle |
|---|---|
| `blocGraphe(sel)` | — |

## js/suggestions/sugEdhrec.js

La section EDHREC : ce que les decks recensés recommandent. *1 fonctions, 52 lignes, 2.6 Ko.*

| Fonction | Rôle |
|---|---|
| `blocEdhrec(sel)` | — |

## js/suggestions/sugCatalogue.js

La section du catalogue : tout le classement. *1 fonctions, 33 lignes, 1.6 Ko.*

| Fonction | Rôle |
|---|---|
| `listeSuggestions(sel)` | — |

## js/suggestions/suggestions.js

Les trois sections des propositions. *13 fonctions, 245 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `ligneCatalogue()` | — |
| `ligneBudget()` | Le budget et les préférences d'achat se règlent désormais dans la fenêtre « Achats sur Cardmarket », ouverte par la pastille « Budget » de l'en-tête (js/fenetres/fenBudget.js). |
| `ligneAchats()` | — |
| `chargeVisuelsClasses()` | Les visuels partent par paquets de six, pour ne pas ouvrir cent requêtes d'un coup. |
| `majHint(idSection, texte)` | Le décompte d'une section, dans son en-tête : « 104 pistes ». |
| `poseCorps(idCorps, morceaux)` | Poser le contenu d'une section sans en refaire l'enveloppe : les conteneurs nommés survivent d'un rendu à l'autre, et seuls leurs contenus sont réécrits. |
| `filetSuggestions()` | Le filet : un changement a rendu la sélection caduque sans passer par un geste identifié — une archive qui finit de charger, une réponse de Scryfall, un réglage venu d'ailleurs. |
| `renderSuggestions()` | Les trois sections des propositions, peintes ensemble : la sélection n'est partitionnée qu'une fois, et une donnée qui arrive — d'EDHREC, du catalogue, de Scryfall — les met toutes les… |
| `renderG(sel)` | La section du graphe (onglet Graphe) : les pistes branchées sur les nœuds isolés. |
| `renderH(sel)` | La section EDHREC (onglet EDHREC) : le panneau du commandant, puis les cartes que les decks recensés recommandent. |
| `renderF(sel)` | La section du catalogue (onglet Catalogue) : l'état du catalogue, puis tout le classement. |
| `refreshSuggestions()` | Rafraîchir sans rien recalculer : la pagination d'une liste, un groupement, un tri. |
| `lanceEdhrecSiBesoin()` | Les statistiques du commandant sont demandées dès que celui-ci change — d'où que vienne le rendu, complet ou en place. |

| Donnée | Rôle |
|---|---|
| `visuelsEnCours` | — |
| `VISUELS_CHARGES` | — |

## js/decks/decksIllustration.js

L'illustration d'un deck. *6 fonctions, 72 lignes, 3.2 Ko.*

| Fonction | Rôle |
|---|---|
| `carteDuDeck(d, nom)` | Une carte du deck, de sa réserve, de ses pistes, ou son commandant. |
| `cartePhare(d)` | La carte phare d'un deck sans commandant. |
| `illustrationParDefaut(d)` | Ce qui illustre un deck quand on n'a rien choisi. |
| `illustrationDeck(cle)` | La carte qui illustre le deck `cle`, ou `null` d'un deck vide. |
| `cartesIllustrables(d)` | Les cartes qu'on peut choisir : le commandant d'abord, puis la liste, puis les annexes, chacune une fois. |
| `majIllustrations(racine)` | Poser sur chaque élément qui attend une illustration (`data-illu`, le nom de la carte) l'image que l'on connaît. |

## js/decks/decksResume.js

Ce qu'une vignette de deck montre par-dessus son image. *4 fonctions, 65 lignes, 2.7 Ko.*

| Fonction | Rôle |
|---|---|
| `couleursDeck(d)` | Les couleurs du deck, dans l'ordre WUBRG : celles de l'identité du commandant, sinon celles de toutes ses cartes. |
| `valeurDeck(d)` | Ce que le deck vaut au prix de la collection, cartes à compléter ou non. |
| `empreinteResume(d)` | Une empreinte du contenu du deck : le résumé rangé ne se recalcule que si elle a changé. |
| `resumeDeck(cle)` | Le résumé d'un deck. Pour le deck ouvert, on le recalcule quand l'analyse est prête (`NOTES_DECK` rempli) et que le contenu a bougé ; sinon on rend celui du dossier. `null` : le deck n'a… |

## js/decks/decksSection.js

Les sections « Mes decks » et « Decks externes ». *5 fonctions, 156 lignes, 8.6 Ko.*

| Fonction | Rôle |
|---|---|
| `coutDeck(cle)` | Ce que coûte encore un deck, sans passer par `aAcheter()` : on ne veut pas d'une estimation d'offre par carte manquante pour chacun des huit decks à chaque rendu de la page. |
| `puceStatut(d)` | — |
| `vignetteDeck(cle)` | — |
| `renderI()` | — |
| `renderM(externes)` | La section « Decks externes » : les decks qu'on étudie sans les avoir montés. |

## js/decks/decksTrouves.js

Un deck trouvé ailleurs : le montrer, le lire, l'ajouter. *17 fonctions, 177 lignes, 9.2 Ko.*

| Fonction | Rôle |
|---|---|
| `totalPaires(l)` | — |
| `tailleTrouve(d)` | — |
| `bilanTrouve(d)` | « 12 cartes sur 100 dans votre collection », ou rien : zéro répété sur trente vignettes ne dirait rien. |
| `possedeesTrouve(d)` | Combien de cartes de la liste sont dans la collection. |
| `recTrouve(nom)` | Ce que l'archive sait d'une carte qu'on n'a pas dans l'atelier. |
| `couleursTrouve(noms)` | Les couleurs des commandants, ou rien si l'un d'eux est inconnu : une identité à moitié lue serait fausse. |
| `dejaAjoute(id)` | La clé du deck de l'atelier né de ce deck trouvé, s'il existe encore. |
| `boutonAjoutTrouve(id)` | — |
| `vignetteTrouve({id, nom, illu, rang, couleurs, lignes})` | La vignette : l'illustration à gauche, ce qu'est le deck à droite. |
| `categorieTrouve(d, nom)` | La catégorie d'une carte : ce que la source en dit, sinon l'atelier, sinon l'archive. |
| `groupesTrouve(d)` | Les cartes rangées par catégorie. Quand presque rien n'est connu — pas d'archive, pas de réseau —, une seule liste vaut mieux qu'un « Autre » de soixante cartes. |
| `groupeTrouveHTML(titre, l)` | — |
| `ouvreListeTrouve(d)` | La fenêtre qui montre la liste, et ce qu'on en possède déjà. |
| `carteCitee(nom)` | La fiche d'une carte citée par une liste : celle de l'atelier, ou une inconnue que l'archive puis Scryfall compléteront, comme à l'import. |
| `formatTrouve(d)` | Le format d'un deck trouvé. Un commandant fait un deck Commander, ou Standard Brawl à soixante cartes ; quarante cartes font un deck de limité. Sinon, le format le plus étroit qui… |
| `completeTrouves()` | — |
| `ajouteTrouve(d)` | Le deck trouvé entre dans l'atelier, parmi les externes. |

| Donnée | Rôle |
|---|---|
| `TROUVES_AJOUTES` | Les decks ajoutés pendant la séance : leur bouton mène au deck plutôt que d'en faire un second. |
| `FORMATS_TROUVES` | Du plus étroit au plus large : le premier qui admet toutes les cartes est celui que le deck visait. |
| `minuterieTrouves` | Les cartes que l'archive ne connaît pas se demandent à Scryfall un peu après l'ajout, tous decks de la séance ensemble : la demande annonce ses progrès, et couvrirait sinon le message… |

## js/decks/precons.js

Le sous-onglet « Préconstruits ». *11 fonctions, 125 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `adressePrecons()` | L'adresse du relevé porte le marqueur de version de la page : un relevé refait ne doit pas rester caché derrière un cache. |
| `chargePrecons()` | — |
| `indexePrecons()` | Ce que la recherche lit d'un deck — son nom, son extension, ses commandants —, écrit une fois pour toutes. |
| `pairesPrecon(l)` | Une liste à plat du relevé, rendue en paires. |
| `preconTrouve(i)` | Le deck de rang `i`, sous la forme commune (js/decks/decksTrouves.js). |
| `preconsRetenus()` | Les rangs des decks que la recherche et le type laissent passer. |
| `vignettePrecon(i)` | — |
| `listePreconsHTML()` | La liste seule : la frappe la réécrit sans toucher au champ qu'on remplit. |
| `majListePrecons()` | — |
| `renderQ()` | La section, peinte seulement sous les yeux : trente illustrations se demanderaient sinon au réseau à chaque ouverture de l'atelier. |
| `filtrePrecons(el)` | La frappe ou le type choisi : la liste repart du début. |

| Donnée | Rôle |
|---|---|
| `PRECONS_PAGE` | — |
| `PRECONS` | — |

## js/decks/topCedh.js

Le sous-onglet « EDHREC » de l'espace Decks. *5 fonctions, 93 lignes, 4.9 Ko.*

| Fonction | Rôle |
|---|---|
| `lisTopCedh(j)` | Le classement, réduit à ce que la page montre. |
| `chargeTopCedh(force)` | Le classement gardé d'abord, puis le réseau s'il a vieilli ou si on le demande. |
| `deckMoyenCedh(c)` | Le deck moyen d'un commandant, sous la forme commune (js/decks/decksTrouves.js) ; `null` si EDHREC ne répond pas. |
| `vignetteCedh(c)` | — |
| `renderR()` | La section, peinte seulement sous les yeux, comme les préconstruits. |

| Donnée | Rôle |
|---|---|
| `CEDH_CLE_IDB` | — |
| `CEDH_FRAICHEUR` | — |
| `CEDH` | — |

## js/collection/wishlistSection.js

La section « Liste d'achats ». *5 fonctions, 119 lignes, 6.3 Ko.*

| Fonction | Rôle |
|---|---|
| `decksDemandeurs(l)` | Les decks qui réclament une carte, du plus gourmand au moins. |
| `ligneWishlist(l)` | — |
| `tuileWishlist(e)` | La vignette d'une ligne, pour la grille : la carte en image, ses decks demandeurs, ce qu'il en manque et ce que cela coûte. |
| `listeWishlist(lignes)` | Les lignes, rangées comme la fenêtre « Affichage » le demande : en lignes ou en vignettes, par groupes ou à plat, dans l'ordre choisi. |
| `renderJ()` | — |

## js/collection/acquisitionSection.js

La section « Acquisition en cours ». *2 fonctions, 48 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `ligneAcquisition(l)` | — |
| `renderL()` | — |

## js/collection/collection.js

La section Collection. *12 fonctions, 193 lignes, 9.5 Ko.*

| Fonction | Rôle |
|---|---|
| `couleursOK(card, sel, mode)` | Une carte tient dans une sélection de couleurs, selon le mode voulu. |
| `colorOK(card)` | — |
| `ajoutCollection(nom)` | Un exemplaire de plus ou de moins dans la collection. |
| `retraitCollection(nom)` | — |
| `collectionCards()` | — |
| `filtered()` | — |
| `causesCollection()` | Ce qui écarte des cartes de la collection affichée, cause par cause, dans l'ordre où les critères s'appliquent. |
| `ligneCausesCollection()` | La phrase qui les nomme, chacune avec le geste qui la lève. |
| `renderB()` | — |
| `boutonSupprCollection(nom)` | Le bouton, sur la ligne comme sur la vignette. |
| `ligneDatesAjout(nom, enLigne)` | La date d'ajout, en une ligne ; le détail, une date par ligne, est dans l'infobulle. |
| `openSupprCarteModal(nom)` | Confirmer avant de retirer : la carte emporte ses exemplaires et ses dates. |

| Donnée | Rôle |
|---|---|
| `PAGE` | — |

## js/fenetres/fenImport.js

Importer une liste de cartes. *4 fonctions, 234 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `retireExtrait(s, i, n)` | — |
| `extraitEdition(texte)` | — |
| `parseMtgoList(txt)` | — |
| `openImport(cible)` | — |

| Donnée | Rôle |
|---|---|
| `RE_ED_DIESE` | — |
| `RE_ED` | — |
| `RE_NUMERO` | — |

## js/fenetres/fenAjout.js

Ajouter une carte à la main. *5 fonctions, 126 lignes, 5.8 Ko.*

| Fonction | Rôle |
|---|---|
| `ajouterCarte(c, q, cible, completer)` | — |
| `chercheCartes(q)` | — |
| `resultatsAjoutHTML(q, cible)` | — |
| `majResultats(cible, sansRelancer)` | — |
| `openAdd(cible)` | — |

## js/suggestions/rechercheSection.js

Le champ de recherche d'une section. *11 fonctions, 176 lignes, 8.2 Ko.*

| Fonction | Rôle |
|---|---|
| `etatRecherche(cible)` | — |
| `compteListe(cible, nom)` | Combien d'exemplaires une liste porte déjà. |
| `champRecherche(cible)` | Le champ et ses propositions, posés sous la barre de la section. |
| `ligneProposition(c, cible)` | Une proposition : le nom — survolé, il montre son visuel —, ce qu'en dit l'autre liste, et le compteur qu'on fait défiler. |
| `ligneEnLigne(nom, cible)` | Une carte que Scryfall connaît et que le catalogue n'a pas : elle n'existe pas encore dans l'atelier, il n'y a donc rien à compter — seul l'ajout a du sens, et c'est lui qui l'inscrit. |
| `propositionsHTML(cible)` | — |
| `majPropositions(cible)` | Seules les propositions sont réécrites pendant la frappe : réécrire la section volerait le curseur du champ qu'on est en train de remplir. |
| `saisieRecherche(cible, valeur)` | La frappe. Scryfall n'est interrogé qu'après une pause et seulement si le catalogue local n'a rien : c'est le même délai que la fenêtre d'ajout. |
| `pasRecherche(nom, cible, pas)` | Un exemplaire de plus ou de moins, d'où que vienne le geste : le clic sur un nom, les deux boutons du compteur, ou la molette au-dessus de lui. |
| `molletteRecherche(el, deltaY)` | — |
| `restaureRecherche(cible)` | La section a été réécrite : le champ retrouve sa frappe et, si le geste venait de lui, le curseur. |

| Donnée | Rôle |
|---|---|
| `RECHERCHE` | Ce que la recherche d'une liste retient entre deux rendus. |
| `derniereMolette` | La molette au-dessus d'un compteur. Un tour de molette lance une dizaine d'évènements : sans ce garde-fou, un seul geste ajouterait dix exemplaires et demanderait dix recalculs. |

## js/socle/annexes.js

La réserve et l'étude. *11 fonctions, 124 lignes, 5.7 Ko.*

| Fonction | Rôle |
|---|---|
| `annexeListe(cle)` | — |
| `annexeEntries(cle)` | Les mêmes entrées que `deckEntries()`, dans le même ordre : type, coût, nom. |
| `annexeSize(cle)` | — |
| `annexeDe(nom)` | Où vit cette carte hors du deck : la clé de la liste, ou rien. |
| `exemplaireLibre(card)` | Reste-t-il un exemplaire possédé que ni le deck ni la réserve n'ont pris, et que la limite du format laisse poser ? S'il y en a un, on l'ajoute ; sinon le geste déplace un de ceux qui… |
| `placeEnReserve(card, n, dejaPoses, f)` | Combien d'exemplaires d'une liste lue ailleurs tiennent en réserve à côté de ceux du deck. |
| `deplacerCarte(nom, source, cible)` | Passer une carte d'une liste à une autre. Entre le deck et la réserve, qu'elle peut partager, un exemplaire à la fois ; vers l'étude ou depuis elle, tous d'un coup : on hésite sur une… |
| `versAnnexe(nom, cle, qty)` | Poser une carte dans une liste annexe, d'où qu'elle vienne : du deck, de l'autre liste, ou de nulle part — la collection, la recherche, une suggestion. |
| `retirerAnnexe(nom, cle)` | Un exemplaire retiré d'une liste annexe ; le dernier retire la carte. |
| `viderAnnexe(cle)` | — |
| `tagAnnexe(card)` | Le tag que portent, partout ailleurs, les cartes garées dans une annexe : sans lui, on reproposerait sans fin une carte déjà mise de côté. |

## js/decks/deck.js

Ce qu'il y a dans le deck, et les gestes qui l'y mettent. *9 fonctions, 121 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `deckEntries()` | — |
| `deckSignature()` | L'empreinte du deck, dont l'empreinte des suggestions se sert pour savoir si la notation vaut encore. |
| `cartesDuDeck()` | Les cartes du deck, une fois chacune. Deux clés de `S.deck` peuvent viser la même carte — un import l'a nommée autrement et `find()` la rattrape, avant que `mergeInto()` ne fusionne les… |
| `deckSize()` | — |
| `availableFor(card)` | — |
| `addToDeck(name, source)` | Un exemplaire de plus au deck. `source` nomme la liste annexe dont on le remonte ; sans elle, une carte en réserve n'y est prise que s'il n'en reste pas d'autre, et une carte à l'étude… |
| `deckAdd(card, qty, opts)` | — |
| `removeFromDeck(name)` | — |
| `buyCard(name)` | — |

## js/decks/legaliteFormat.js

Ce que le format reproche au deck. *8 fonctions, 81 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `troisNoms(l)` | Trois noms au plus, et des points de suspension : une liste qui déborde ne se lit pas. |
| `reserveJouee(f)` | La réserve du deck, là où le format en a une vraie ; vide ailleurs, où elle n'est qu'une liste d'attente. |
| `messagesTaille(f)` | — |
| `messagesExemplaires(f, jouees)` | Le deck et la réserve se comptent ensemble : la limite vaut pour les deux réunis. |
| `messagesCartes(f, jouees)` | Le deck ne masque jamais une carte illégale — elle doit rester retirable — donc c'est ici qu'elle se signale. |
| `messagesCommandant(f)` | Le commandant : qu'il y en ait un, qu'il en ait le droit, et que le deck tienne dans son identité. |
| `messagesFormat(f)` | Tout ce que le format reproche, le plus grave d'abord : la section n'en montre que six. |
| `noteLegaliteInconnue()` | Les cartes qu'on ne sait pas juger se disent à part : ce n'est pas un reproche, mais « deck conforme » serait une promesse qu'on ne peut pas tenir. |

## js/decks/legalite.js

Ce que le format exige, et l'équilibre des rôles. *13 fonctions, 158 lignes, 7.5 Ko.*

| Fonction | Rôle |
|---|---|
| `gameChangersDuDeck()` | Les Game Changers de la liste principale. Leur nombre décide du palier qu'un deck Commander peut revendiquer : aucun aux paliers 1 et 2, jusqu'à trois au palier 3, sans limite aux… |
| `ligneGameChangers()` | Ce que ce décompte dit du palier, en une phrase. |
| `ciblesParDefaut()` | Ce que le format propose, à la taille du deck. |
| `ciblesReglees()` | Les objectifs réglés à la main pour le format en cours. |
| `targets()` | Les cibles en vigueur : celles du format, et par-dessus celles qu'on a réglées. |
| `reglerCible(role, valeur)` | Poser un objectif, ou le rendre au format quand il retrouve sa valeur : l'état ne garde que ce qui s'écarte, et « Rétablir » n'a rien à défaire de ce qui n'a pas bougé. |
| `reinitCibles()` | — |
| `deckCounts()` | — |
| `boutonCibles()` | Le bouton du titre : il ouvre la fenêtre des objectifs (`js/fenetres/fenCibles.js`). |
| `remplissageJauge(val, tgt)` | Le remplissage d'une jauge : la part atteinte, et la couleur qui la juge. |
| `ecartJauge(val, tgt)` | — |
| `gauge(label, val, tgt, role)` | — |
| `legality()` | — |

| Donnée | Rôle |
|---|---|
| `PINCEAU_ICONE` | Un pinceau : six poils, une virole, un manche. |

## js/decks/deckSection.js

La section Deck. *6 fonctions, 223 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `blocAchats()` | — |
| `zoneCommandant()` | — |
| `evalueDeck(entries)` | — |
| `partieDeck(cle, titre, resume, corps, classe)` | — |
| `blocAnnexe(cle)` | Une des deux listes annexes, rendue comme le deck : mêmes tuiles, mêmes filtres d'en-tête — ce qu'ils masquent est annoncé plutôt que tu. |
| `renderE()` | — |

| Donnée | Rôle |
|---|---|
| `NOTES_DECK` | — |

## js/analyse/anaTirages.js

Ce que le hasard réserve au deck : mains, pioches, mana. *16 fonctions, 244 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `lnFact(n)` | — |
| `lnComb(n, k)` | — |
| `hyperP(N, K, n, k)` | La probabilité de tirer exactement k cartes d'une sorte qui en compte K, en n cartes prises dans N. |
| `hyperAuMoins(N, K, n, k)` | — |
| `piocheSautee()` | La pioche du premier tour est sautée hors du Commander : on joue alors en premier, ce qui rend chaque chiffre un peu plus sévère. |
| `cartesVuesAuTour(t)` | — |
| `bibliothequeAnalyse()` | La bibliothèque telle qu'on la mélange : une entrée par exemplaire, le commandant mis à part. |
| `pipsPleins(card)` | Les symboles pleins d'une couleur : un hybride se paie d'une autre façon et un symbole phyrexian de points de vie, ni l'un ni l'autre n'oblige à avoir la couleur. |
| `graineDe(texte)` | Une graine tirée d'un texte, puis le générateur mulberry32 : court, rapide, et assez uniforme pour mélanger un deck. |
| `hasardGraine(graine)` | — |
| `melanger(liste, hasard)` | — |
| `apportRampe(card)` | Ce qu'un accélérateur ajoute aux tours suivants, une fois lancé. |
| `simuleMiseEnPlace(lib, cmd, cartesJugees)` | Le profil de mise en place, joué ANA_PARTIES fois sans adversaire : chaque tour on pioche, on pose un terrain si la main en a, puis on lance les accélérateurs que le mana du tour paie,… |
| `miseEnPlaceDuDeck(lib, cmd)` | — |
| `sourcesRecommandees(N, L, pips, tour)` | Le nombre de sources qu'il faudrait pour lancer à temps, neuf fois sur dix, la carte la plus exigeante d'une couleur — la méthode que Frank Karsten a popularisée, recalculée pour ce deck. |
| `partAtteinteAuTour(premiers, tour, parties)` | La part des parties qui ont atteint un seuil au plus tard au tour dit. |

| Donnée | Rôle |
|---|---|
| `ANA_PARTIES` | — |
| `ANA_TOURS` | — |
| `LN_FACT` | Les factorielles en logarithme : C(99, 7) déborde déjà la précision d'un entier, son logarithme jamais. |
| `ANA_CACHE_SIM` | La simulation ne se refait que si le deck a changé : un filtre, un pli, un changement d'onglet repeignent l'analyse sans rien rejouer. |

## js/analyse/anaCombos.js

Les combos infinis à deux cartes les plus connus. *1 fonctions, 92 lignes, 4.6 Ko.*

| Fonction | Rôle |
|---|---|
| `combosDuDeck(noms)` | Les combos de la liste que le deck porte entièrement, sans doublon : une paire écrite deux fois dans la liste ne se compte qu'une fois. |

| Donnée | Rôle |
|---|---|
| `COMBOS_DEUX_CARTES` | — |

## js/analyse/anaPalier.js

Le palier du Commander qu'un deck peut revendiquer. *7 fonctions, 129 lignes, 7.5 Ko.*

| Fonction | Rôle |
|---|---|
| `estDestructionTerrains(card)` | — |
| `estTourSupplementaire(card)` | — |
| `estTuteurPalier(card)` | Un tuteur, au sens des paliers, va chercher autre chose qu'un terrain : un Cultivate fait du ramp, il n'assure aucun plan. |
| `estManaRapide(card)` | L'accélération des decks compétitifs : de quoi produire du mana pour zéro ou un mana, hors terrains. |
| `estSortGratuit(card)` | Un sort qu'on lance sans payer son coût de mana : la protection des decks compétitifs, qui répond au premier tour sans rien engager. |
| `criteresPalier()` | Chaque critère, ce qu'il compte, les cartes qui le font compter et le palier plancher qu'il impose. |
| `estimePalier()` | Le verdict : le plus haut des planchers, la raison qui l'impose, et le signal d'un profil compétitif quand le deck en a tous les traits. |

| Donnée | Rôle |
|---|---|
| `PALIERS` | Le nom anglais est celui que Wizards publie : on le garde à côté du nom français, puisque c'est sous lui que les tables en parlent. |
| `DESTRUCTION_TERRAINS_NOMS` | Les cartes qui détruisent, renvoient ou gèlent les terrains de toute la table, ou changent le mana qu'ils produisent. |

## js/analyse/anaFamilles.js

Ce que le deck fait : familles, mots-clés, interaction, terrains. *7 fonctions, 130 lignes, 6.1 Ko.*

| Fonction | Rôle |
|---|---|
| `noeudsDeCarte(card)` | Le profil de famille d'une carte : les nœuds qu'elle produit par un effet, ceux sur lesquels une de ses capacités se déclenche. |
| `familles()` | — |
| `motsClesDe(card)` | — |
| `motsClesDuDeck()` | — |
| `profilInteraction()` | — |
| `profilTerrains()` | La base de terrains, comme la détaillent les sites de deckbuilding : les bases et les autres, ceux qui arrivent engagés — toujours, ou sauf condition —, ceux qui donnent plusieurs… |
| `sousTypesDuDeck(max)` | Les types de créatures les plus représentés : de quoi voir le tribal qu'un deck porte, ou qu'il pourrait porter. |

| Donnée | Rôle |
|---|---|
| `MOTS_CLES_ANALYSE` | Les mots-clés qui se lisent sur une ligne à eux : « Flying, haste », « Ward {2} », « Protection from red ». |
| `MOYENS_INTERACTION` | Le profil d'interaction : par quel moyen le deck répond, à quelle vitesse, et s'il vise une carte ou toute la table. |

## js/analyse/anaSynergie.js

À quel point les cartes du deck se parlent. *5 fonctions, 111 lignes, 5.4 Ko.*

| Fonction | Rôle |
|---|---|
| `notesDuDeck()` | — |
| `plusGrandBloc(noms, voisins)` | Le plus grand bloc d'un seul tenant, par union-find sur les liens précis. |
| `analyseSynergie()` | — |
| `verdictSynergie(score)` | — |
| `synergieEdhrec()` | Ce qu'EDHREC dit des cartes du deck, pour le commandant chargé : l'inclusion moyenne — sont-ce les cartes que les autres jouent ? — et la synergie moyenne — leur sont-elles propres, ou… |

## js/analyse/anaGraphiques.js

Les pièces dont l'onglet Analyse est fait. *9 fonctions, 99 lignes, 4.7 Ko.*

| Fonction | Rôle |
|---|---|
| `pctAna(x, decimales)` | — |
| `nombreAna(x, decimales)` | — |
| `anaTuile(valeur, cle, opts)` | Une tuile : la valeur en grand, sa clé dessous, et une ligne de contexte. |
| `anaBarre(label, v, max, opts)` | Une barre horizontale : le libellé, la piste, la valeur. |
| `anaColonnes(items, opts)` | Une rangée de colonnes : chaque élément porte sa valeur, son étiquette, le texte écrit au-dessus et l'infobulle qui le détaille. |
| `anaNom(card)` | Un nom de carte qui ouvre sa fiche ; l'aperçu volant le suit au survol. |
| `anaNoms(cartes, max)` | Une liste de noms, coupée à `max` avec le compte de ce qui reste. |
| `anaBloc(id, titre, aide, corps)` | Un bloc de l'onglet : son ancre pour le sommaire, son titre, son aide. |
| `medianePonderee(paires)` | La médiane d'une liste pondérée par les exemplaires. |

## js/analyse/anaVueDeck.js

La synthèse, la courbe et les types, le prix. *3 fonctions, 106 lignes, 6.7 Ko.*

| Fonction | Rôle |
|---|---|
| `anaSynthese(A)` | La synthèse : les chiffres qu'on vient chercher, chacun renvoyant au bloc qui le détaille plus bas. |
| `anaCourbe(A)` | La courbe, coupée entre créatures et autres sorts — la part qui tient la table et celle qui répond —, puis les types et leur coût moyen. |
| `anaPrix(A)` | — |

| Donnée | Rôle |
|---|---|
| `TRANCHES_PRIX` | Le prix : la valeur, sa répartition par tranche, les cartes qui la font, et la part qui reste à acheter. |

## js/analyse/anaVuePalier.js

Le bloc du palier : l'échelle, les critères, les combos. *4 fonctions, 64 lignes, 3.7 Ko.*

| Fonction | Rôle |
|---|---|
| `anaEchellePaliers(P)` | — |
| `anaNomAnglais(i, autour)` | Le nom que Wizards publie, sous le nom français ; en anglais, il le répète. |
| `anaLignePlancher(c)` | — |
| `anaPalierVue(P)` | — |

## js/analyse/anaVueMana.js

Couleurs, mains de départ, mise en place. *5 fonctions, 139 lignes, 9.1 Ko.*

| Fonction | Rôle |
|---|---|
| `analyseMains(lib)` | Les mains, en loi exacte : la distribution des terrains, la part gardable, ce que les mulligans y ajoutent, la chance de poser un terrain par tour et celle de voir chaque rôle tôt. |
| `lignesCouleurs(A)` | Une ligne par couleur : ce qu'elle demande, ce qu'elle a, la carte la plus exigeante et la chance de la lancer au tour de son coût. |
| `anaCouleurs(A)` | — |
| `anaMains(A)` | — |
| `anaMiseEnPlace(A)` | — |

| Donnée | Rôle |
|---|---|
| `ROLES_EN_MAIN` | — |

## js/analyse/anaVueFamilles.js

Les blocs des familles de capacités et des rôles. *4 fonctions, 59 lignes, 3.5 Ko.*

| Fonction | Rôle |
|---|---|
| `anaFamillesVue()` | — |
| `anaRolesVue()` | — |
| `anaMotsClesVue()` | — |
| `anaInteractionVue()` | — |

## js/analyse/anaVueSynergie.js

Le bloc de la synergie. *3 fonctions, 63 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `anaJauge(label, v, aide)` | — |
| `anaSynergieVue(Y)` | — |
| `anaEdhrecVue(E)` | — |

## js/analyse/anaMain.js

La main d'essai. *5 fonctions, 59 lignes, 3 Ko.*

| Fonction | Rôle |
|---|---|
| `nouvelleMainEssai()` | — |
| `piocheMainEssai()` | — |
| `majMainEssai()` | Le bloc se réécrit seul, en place : la page autour ne bouge pas, et le lecteur garde sous les yeux la main qu'il vient de tirer. |
| `anaVignetteMain(c)` | — |
| `anaMainVue()` | — |

| Donnée | Rôle |
|---|---|
| `MAIN_ESSAI` | — |

## js/analyse/anaSection.js

L'onglet Analyse. *6 fonctions, 101 lignes, 4.9 Ko.*

| Fonction | Rôle |
|---|---|
| `contexteAnalyse()` | Le contexte de l'analyse, bâti une fois par rendu : chaque bloc y lit ce qu'il lui faut, et rien n'est compté deux fois. |
| `anaSommaire()` | — |
| `anaPage(A)` | — |
| `renderN()` | — |
| `rattraperAnalyse()` | La page a vieilli pendant qu'on regardait ailleurs : on la repeint avant de la montrer, pour que le défilement retrouvé tombe sur la page finale. |
| `allerVersBlocAnalyse(id)` | Le sommaire mène à un bloc ; l'entête collante ne doit pas le couvrir. |

| Donnée | Rôle |
|---|---|
| `ANA_PERIME` | — |
| `ANA_BLOCS` | — |

## js/collection/statsProfil.js

Le profil de la collection. *7 fonctions, 97 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `estTerrainDeBase(card)` | Un terrain de base n'indique aucun archétype : il serait en tête de tous. |
| `cleProfil()` | Ce qui rend le dernier profil caduc : la collection, les thèmes chargés et la date de leur dernière mise à jour. |
| `compteur(map, cle, nom, qty)` | — |
| `ordreProfil(map)` | Du plus représenté au moins représenté ; à égalité, l'ordre alphabétique rend le classement stable d'un calcul à l'autre. |
| `profilCollection()` | — |
| `etatThemesStats()` | L'état des thèmes EDHREC, tel que la page doit le dire : rien de chargé, un chargement en lot en cours, ou un profil exploitable. |
| `archetypesViables(minCartes)` | Les archétypes qu'un générateur peut viser : ceux que la collection représente assez pour monter un deck, du mieux couvert au moins couvert. |

| Donnée | Rôle |
|---|---|
| `PROFIL_MEMO` | — |

## js/collection/statsThemes.js

Charger un lot de thèmes EDHREC, pour les statistiques. *2 fonctions, 65 lignes, 2.9 Ko.*

| Fonction | Rôle |
|---|---|
| `themesAChargerStats(max)` | Les thèmes à aller chercher : ceux qu'EDHREC publie et dont nous n'avons pas les cartes. |
| `chargerThemesStats()` | — |

| Donnée | Rôle |
|---|---|
| `STATS_LOT` | — |
| `STATS_LOT_TAILLE` | — |
| `STATS_LOT_ECHECS` | — |

## js/collection/statsSection.js

La page « Statistiques » de la collection. *9 fonctions, 126 lignes, 6 Ko.*

| Fonction | Rôle |
|---|---|
| `renderA()` | — |
| `rattraperStats()` | La page a vieilli pendant qu'on regardait ailleurs : on la repeint avant de la montrer, pour que le défilement retrouvé tombe sur la page finale. |
| `libelleMotCle(k)` | — |
| `statsTuiles(P)` | — |
| `statsBlocArchetypes(P)` | Les trois états d'EDHREC : rien de chargé, un lot en cours, un profil lisible. |
| `statsBarres(cle, liste, fmtLigne)` | Des barres à l'échelle de la plus longue, coupées à dix avec « voir tout ». |
| `statsBlocRoles(P)` | — |
| `statsBlocListe(cle, titre, aide, liste, nom)` | — |
| `statsBlocGenerer(P)` | — |

| Donnée | Rôle |
|---|---|
| `STATS_PERIME` | — |
| `STATS_TOUT` | « Voir tout » d'un bloc : un fil de lecture, pas un réglage — rien n'en est conservé d'une séance à l'autre. |
| `STATS_COURT` | — |

## js/collection/genVivier.js

Le vivier du générateur de deck. *8 fonctions, 102 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `genLegale(card, f)` | — |
| `genMasque(couleurs)` | Les couleurs d'une carte en masque de bits : « dans l'identité du deck » devient un test sur des entiers, sans reparcourir des tableaux de lettres. |
| `genCartes(f, archetype)` | Les cartes jouables de la collection, avec ce qu'il faut pour les juger vite : exemplaires, masque d'identité, appartenance à l'archétype visé. |
| `genDansIdentite(cartes, masque)` | Les cartes de `cartes` qui tiennent dans l'identité `masque`. |
| `genScoreCommandant(cmd, cartes, archetype)` | Ce qu'un commandant ouvre : le nombre de cartes de la collection qu'il peut jouer, celles de l'archétype visé comptant triple, et un bonus s'il en est lui-même. |
| `genCommandants(f, archetype, max)` | Les commandants que la collection offre, du plus prometteur au moins. |
| `genCouleurs(cartes)` | Hors Commander, il n'y a pas de commandant pour dicter les couleurs : on prend la paire — ou la couleur seule — qui rend le plus de cartes jouables, celles de l'archétype visé comptant… |
| `genLettres(masque)` | — |

| Donnée | Rôle |
|---|---|
| `GEN_COULEURS` | — |
| `GEN_FORMATS` | Les formats que le générateur sait monter : ceux dont la taille et les exemplaires sont fixés. |

## js/collection/genTerrains.js

Le générateur de deck : les terrains. *3 fonctions, 75 lignes, 3.2 Ko.*

| Fonction | Rôle |
|---|---|
| `genPoidsCouleurs(lettres)` | La part de chaque couleur dans ce que le deck demande : les symboles de mana des sorts déjà posés. |
| `genValeurTerrain(card, poids)` | Ce qu'un terrain non basique vaut ici : la part des couleurs voulues qu'il produit. |
| `genTerrains(terrains, masque, f, cible)` | — |

| Donnée | Rôle |
|---|---|
| `GEN_BASIQUES` | — |

## js/collection/genDeck.js

Le générateur de deck : les cartes à jouer. *6 fonctions, 123 lignes, 5.7 Ko.*

| Fonction | Rôle |
|---|---|
| `genAttente()` | Laisser respirer l'écran : la notation d'une grande collection dure des secondes, et la barre de progression doit pouvoir se peindre. |
| `genNote(en, X)` | — |
| `genPremierTri(entrees, progres)` | La première notation, sur toute la collection jouable : seules les mieux classées sont gardées pour les lots suivants, ce qui borne le coût d'un deck sur une collection de plusieurs… |
| `genSorts(entrees, visees, f, progres)` | Le deck, carte par carte. Rend le nombre d'exemplaires posés. |
| `genBilan(cle, f)` | Ce que le générateur a fait, en chiffres : de quoi le dire dans un message. |
| `genererDeck(choix, progres)` | `choix` : {format, archetype, commandant} — `archetype` et `commandant` vides disent « au mieux ». |

| Donnée | Rôle |
|---|---|
| `GEN_LOT` | — |
| `GEN_GARDE` | — |
| `GEN_COPIES` | — |
| `GEN_BONUS_ARCH` | — |

## js/decks/deckInconnues.js

Les cartes du deck que l'atelier ne connaît que de nom. *5 fonctions, 87 lignes, 4.1 Ko.*

| Fonction | Rôle |
|---|---|
| `inconnuesDuDeck()` | Les cartes du deck ouvert — liste principale, annexes et commandant — dont l'atelier ne sait encore que le nom. |
| `completeInconnueDepuisFiche(c, f)` | La carte inconnue devient celle que la fiche gardée décrit : type, coût, texte, force, endurance et champs de jeu. |
| `completeInconnuesDepuisFiches()` | Complète, avec les fiches gardées pour la simulation, les cartes inconnues du deck. |
| `completeInconnuesDuDeck()` | Trois sources, de la moins chère à la plus chère : l'archive en mémoire, les fiches gardées dans IndexedDB, puis Scryfall pour le seul reste. |
| `blocInconnues()` | L'avertissement de la section : ce que la liste ne peut pas encore ranger, avec le geste qui retente. |

| Donnée | Rôle |
|---|---|
| `INCONNUES_EN_COURS` | — |

## js/interface/ficheVisuel.js

Le visuel de la fiche, et la porte de ses éditions. *7 fonctions, 83 lignes, 4.1 Ko.*

| Fonction | Rôle |
|---|---|
| `ficheTexteHTML(card)` | Carte rendue en texte, à la place du visuel : coût, type, force et endurance, coût converti et texte oracle. |
| `rafraichirFiche()` | La fiche ouverte se reconstruit quand Scryfall a répondu — ou renoncé — sans quoi l'attente affichée resterait à tourner pour rien. |
| `visuelAttenteHTML()` | Carte vide et son icône de chargement, le temps que le visuel arrive. |
| `ficheImageKO(img)` | — |
| `blocVersions(card)` | Sous le visuel : combien d'exemplaires on possède, et la porte de la fenêtre des éditions (js/fenetres/fenEditions.js). |
| `largeurCarteGrille()` | — |
| `largeurFiche()` | La carte de la fiche : un peu plus grande qu'une carte de la grille pour qu'elle domine, sans excès — jamais moins de 260 px, jamais plus de 360, et jamais moins que la grille elle-même. |

| Donnée | Rôle |
|---|---|
| `LARGEUR_GRILLE` | La largeur d'une carte dans les grilles de l'atelier, mesurée sur celle qu'on a sous les yeux : la fiche et la fenêtre des éditions s'y règlent, pour que la carte ne paraisse jamais plus… |

## js/fenetres/fenEditions.js

La fenêtre des éditions d'une carte. *11 fonctions, 159 lignes, 8.3 Ko.*

| Fonction | Rôle |
|---|---|
| `editionsOuvertes(nom)` | — |
| `editionsDeCarte(card)` | Les éditions à montrer : toutes celles que Scryfall publie, puis celles de la collection qu'il n'a pas rapportées — une impression importée peut manquer à sa liste, et la masquer ferait… |
| `possedeVersion(card, cle)` | Exemplaires possédés d'une édition. |
| `visuelEdition(card, v)` | Le visuel d'une édition : porté par elle, ou rapporté pour une impression possédée. |
| `prixEdition(card, v)` | Le prix de tendance d'une édition, ajusté aux préférences d'achat de la fenêtre Budget — état, langue, type et pays du vendeur. |
| `tuileEdition(card, v, retenue, grand)` | Sous la carte, ce qu'on en possède : « 2x ECL n°241 ». |
| `corpsEditions(card)` | — |
| `ecritEditions(card)` | Écrire la fenêtre, ou la réécrire sur place : le défilement est repris, la grille ne revient pas au début quand une réponse arrive. |
| `ouvrirEditions(nom)` | — |
| `majHaloEditions(card)` | Le halo suit le choix sans réécrire la grille. |
| `basculeGriser()` | — |

| Donnée | Rôle |
|---|---|
| `EDITIONS_VUE` | L'éditions dont la fenêtre est ouverte : une réponse tardive de Scryfall ne doit repeindre que la fenêtre qui l'attend, jamais une autre. |

## js/interface/fiche.js

La fiche détaillée d'une carte. *2 fonctions, 181 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `ligneLecture(card)` | D'où viennent les capacités extraites, et ce que l'autre lecture aurait dit autrement : c'est sur ses propres cartes qu'on juge celle de Forge. |
| `ficheHTML(card)` | — |

## js/interface/ficheParcours.js

Ouvrir une fiche, et feuilleter la liste d'où elle vient. *4 fonctions, 117 lignes, 6.7 Ko.*

| Fonction | Rôle |
|---|---|
| `poseParcoursFiche(el, nom)` | — |
| `ficheVoisine(pas)` | Passer à la voisine. Les extrémités ne bouclent pas : la première carte n'a pas de précédente, et son bouton est désactivé — mieux vaut le voir que d'atterrir à la fin de la liste sans… |
| `enteteFiche(nom)` | L'entête de la fiche : le nom au centre, une flèche de chaque côté. |
| `openCardModal(name)` | — |

| Donnée | Rôle |
|---|---|
| `PARCOURS_FICHE` | — |

## js/simulation/simCartes.js

D'un nom de carte à sa fiche de jeu. *10 fonctions, 132 lignes, 5.8 Ko.*

| Fonction | Rôle |
|---|---|
| `ficheDeCarte(c)` | La fiche d'une carte de l'atelier. Le texte d'une carte livrée n'est qu'un résumé : il se joue quand même, et la couverture le dira. |
| `ficheDeRec(rec)` | La fiche d'un enregistrement de l'archive. |
| `ficheDeScryfall(sc)` | La fiche d'une réponse de Scryfall, sans rien enregistrer dans l'atelier. |
| `indexArchive()` | L'index de l'archive par nom et par nom de face avant, rebâti quand l'archive change. |
| `ficheParNom(nom)` | La fiche d'un nom, ou `null` si personne ne la connaît encore. |
| `avecForge(f)` | La fiche, avec son script Forge et ceux des jetons qu'il crée, si l'appareil les a (js/forge/forgeDepot.js). |
| `ficheSansForge(nom)` | — |
| `chargeSimCartes()` | Relire les fiches gardées pour les adversaires. |
| `rangeSimCartes()` | — |
| `chercheFichesScryfall(noms)` | Demander à Scryfall les fiches qui manquent, par paquets de soixante- quinze. |

| Donnée | Rôle |
|---|---|
| `IDB_SIM_CARTES` | — |
| `SIM_CARTES` | — |
| `simCartesChargees` | — |
| `INDEX_ARCHIVE` | — |

## js/simulation/simSources.js

Ce qui peut s'asseoir à un siège de la simulation. *9 fonctions, 50 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `cleDeSource(k)` | — |
| `sourceExiste(k)` | — |
| `nomDeSiege(k)` | — |
| `signatureDeck(cle)` | L'empreinte d'un deck de l'atelier, ouvert ou non : un résultat calculé contre une liste qui a changé depuis est périmé. |
| `signatureSource(k)` | — |
| `siegeSource(k)` | — |
| `nomsDeSource(k)` | Les noms de cartes d'une source, commandant compris. |
| `sourceVide(k)` | Un deck vide ne se joue pas. |
| `optionsSiege()` | Les choix d'un siège : tous les decks de l'atelier. |

## js/simulation/simPreparation.js

D'un deck à un siège de table. *14 fonctions, 150 lignes, 7.9 Ko.*

| Fonction | Rôle |
|---|---|
| `vieDuFormat(format)` | — |
| `seuilCommandant(format)` | Les blessures d'un même commandant qui font perdre, dans le format du deck ; zéro quand la règle n'y est pas. |
| `comportementDe(nom)` | Le comportement écrit à la main pour une carte, s'il y en a un. |
| `bilanCouverture(entrees, manquantes)` | Résumer la couverture d'un siège. Les terrains ne comptent pas dans le taux : ils sont presque toujours compris, et dilueraient ce qui ne l'est pas. |
| `siegeDepuisListe(nom, format, liste, commandants, resout = ficheParNom, comportement = comportementDe, reserve = [])` | Un siège à partir d'une liste `[[nom, quantité]]` et de commandants. |
| `siegeDepuisFiches(nom, format, cartes, commandants, comportements, reserve = [])` | Un siège bâti sur les fiches qu'un invité a envoyées : l'hôte ne lit ni son `S` ni son archive, il joue les cartes telles que l'invité les connaît, avec les comportements que l'invité a… |
| `fichesDeDeck(cle)` | Les fiches d'un deck de l'atelier, telles qu'un invité les envoie à l'hôte : la liste, le commandant, et les comportements écrits à la main pour ces cartes-là seulement. |
| `fichesDeListe(nom, format, liste, commandants, res = [])` | Les fiches d'une liste `[[nom, quantité]]` et de ses commandants. |
| `fichesDeSource(s)` | Les fiches d'une source du salon : un deck, un cubelet, ou ce qu'un invité a envoyé. |
| `reserveDuDeck(d)` | — |
| `siegeDeck(cle)` | Le siège d'un deck de l'atelier. Son commandant ne joue comme tel que si le format en a un. |
| `nomsManquants(cfg)` | Les noms qu'aucune source ne connaît encore, pour toute une table. |
| `fiabilite(couvertures)` | La fiabilité d'un résultat, d'après la couverture des decks de la table : le deck testé compte double, puisque c'est lui qu'on juge. |
| `signatureComportements()` | L'empreinte des comportements manuels qui touchent une table. |

| Donnée | Rôle |
|---|---|
| `APPELLE_RESERVE` | La réserve qu'un deck apporte à la table : seulement si l'une de ses cartes va chercher « hors de la partie » ou fait apprendre. |

## js/simulation/simStats.js

Ce qu'on retient d'une partie, et d'un lot. *8 fonctions, 130 lignes, 6.9 Ko.*

| Fonction | Rôle |
|---|---|
| `wilson(k, n, z = 1.96)` | L'intervalle de Wilson d'une proportion k/n, à 95 %. |
| `mesuresPartie(P, places, g)` | Les mesures d'une partie. `places[k]` : l'indice dans la table du deck assis au siège k ; le deck testé est l'indice 0. |
| `moyenne(t)` | — |
| `agrege(recs, N, terrains)` | Les agrégats d'un lot. `terrains` : les noms des terrains du deck testé, qu'une carte « morte en main » ne doit pas compter. |
| `statsCartes(jouees, terrains)` | Les mesures de chaque carte du deck testé. |
| `nouvelleSerie(N)` | Ce que chaque deck de la table a relevé, tour après tour (js/jeu/jeuSeries.js) : pour chaque mesure et chaque tour de ce joueur, le nombre de parties qui l'ont atteint, la somme et la… |
| `cumuleSerie(acc, P, places)` | Verser une partie dans le cumul. `places[k]` : le deck assis au siège k. Une partie en erreur ne dit rien de fiable. |
| `resumeSerie(acc)` | Le cumul rendu en [parties, moyenne, écart-type] : l'écart-type de l'échantillon (n − 1), nul quand une seule partie a atteint ce tour. |

## js/simulation/simIncertitude.js

Ce qu'un chiffre d'un lot vaut vraiment. *6 fonctions, 55 lignes, 3.2 Ko.*

| Fonction | Rôle |
|---|---|
| `ecartProportions(k1, n1, k2, n2)` | L'intervalle à 95 % de l'écart entre deux proportions, k1/n1 − k2/n2, par la méthode de Newcombe : les intervalles de Wilson des deux, combinés. |
| `verdictEcart(e)` | Ce qu'un écart permet de conclure. |
| `margeSVG(val, bas, haut, min, max, repere, classe = '')` | Le point, sa marge et le repère, sur une échelle commune à toutes les lignes. |
| `pointsSignes(x)` | Un écart en points de pourcentage, avec son signe. |
| `ecartsCartes(cartes)` | L'écart de chaque carte, et l'échelle qui les contient tous : celle des cartes assez vues, arrondie à dix points, cinquante au plus. |
| `gainHTML(ecart, max)` | Les deux cases d'une carte : son gain et sa marge, puis le dessin et ce qu'on peut en conclure. |

## js/simulation/simDetails.js

La durée des parties, et ce qui les décide tôt. *5 fonctions, 74 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `parTranche(jouees, cle, bornes)` | Combien de parties et de victoires dans chaque tranche d'une mesure. |
| `dureeHTML(lot)` | — |
| `trancheHTML(label, [n, v], moyenneLot)` | Une ligne par tranche : le taux, sa marge, et la moyenne du lot pour repère. |
| `selonHTML(titre, tranches, labels, r)` | — |
| `detailsLotHTML(lot)` | Le bloc : la durée, puis les victoires selon le départ. |

| Donnée | Rôle |
|---|---|
| `TRANCHES_MULL` | Les tranches : la borne basse de chacune, dans l'ordre. |
| `DUREE_COLONNES` | Au-delà, les colonnes deviennent illisibles sur un téléphone : on groupe les tours. |

## js/simulation/simStockage.js

Les résultats des lots, gardés et comparés. *9 fonctions, 67 lignes, 2.8 Ko.*

| Fonction | Rôle |
|---|---|
| `chargeResultats()` | — |
| `rangeResultats()` | — |
| `ajouteLot(lot)` | — |
| `supprimeLot(id)` | — |
| `lotParId(id)` | — |
| `lotPerime(lot)` | Un lot est périmé quand un deck de la table, un comportement manuel ou le moteur ont changé depuis : ses chiffres restent lisibles, mais ses parties ne se rejouent plus à l'identique. |
| `cleTable(lot)` | La table d'un lot, sans le deck testé : deux lots sur la même table, joués au même niveau, se comparent ; deux niveaux d'IA ne se mêlent jamais. |
| `cleTableDe(nb, niveau, adversaires)` | — |
| `classement(table)` | Le classement des decks sur une table : le dernier lot de chaque deck, du plus fort au plus faible. |

| Donnée | Rôle |
|---|---|
| `IDB_SIM_RESULTATS` | — |
| `LOTS_GARDES` | — |
| `SIM_RES` | — |

## js/simulation/simulation.js

Un lot de parties, par tranches. *11 fonctions, 156 lignes, 7.2 Ko.*

| Fonction | Rôle |
|---|---|
| `rendMain()` | — |
| `configSimulation()` | La configuration du lot, bornée et complétée. |
| `obstacleSimulation(cfg)` | Ce qui empêche de lancer, en une phrase, ou rien. |
| `placesPartie(N, g)` | La table d'une partie : le deck assis à chaque siège. |
| `graineDePartie(graine, g)` | — |
| `majProgressionSim()` | — |
| `lanceSimulation()` | Lancer un lot. Une erreur de préparation ne doit pas laisser la section figée sur « préparation » : elle est dite, et la table rendue. |
| `joueLot()` | — |
| `terminerLot(cfg, sieges, recs, serie)` | Ranger le lot qui vient de finir, ou d'être arrêté. |
| `arreteSimulation()` | — |
| `rejouePartie(lot, k)` | Rejouer une partie d'un lot, journal ouvert. |

| Donnée | Rôle |
|---|---|
| `MOTEUR_V` | — |
| `SIM` | — |
| `SIM_PARTIES_MAX` | Les bornes des réglages d'un lot. Un lot de cent mille parties se joue par tranches comme les autres et s'arrête d'un bouton ; les tours, eux, ne sont qu'un plafond — une partie s'arrête… |
| `SIM_TOURS_MAX` | — |
| `SIM_ADVERSAIRES_MAX` | — |

## js/simulation/simSection.js

La section « Simulation », sous « Construire ». *9 fonctions, 146 lignes, 8.4 Ko.*

| Fonction | Rôle |
|---|---|
| `couvertureTable(cfg)` | La couverture des decks de la table, recalculée seulement quand un deck, un autre deck de la table, un comportement ou les sources de cartes ont changé. |
| `optionsHTML(paires, choisi)` | — |
| `adversaireHTML(k, i, advs)` | Une ligne d'adversaire : son deck, qu'on change sur place, et de quoi le retirer. |
| `tableHTML(cfg)` | La table : le deck en cours, les adversaires qu'on lui ajoute un à un, et les réglages d'un lot. |
| `ajouteAdversaire()` | Ajouter un adversaire : le premier deck de l'atelier qui n'est ni le deck en cours ni déjà assis, sinon le premier venu. |
| `retireAdversaire(i)` | — |
| `badgeCouverture(taux, titre)` | Le badge d'un taux de couverture. |
| `couvertureHTML(cfg)` | Ce que le moteur comprend des decks de la table. |
| `renderK()` | — |

| Donnée | Rôle |
|---|---|
| `COUV_TABLE` | — |
| `LIBELLES_NIVEAUX` | Le nom d'un niveau de jeu, avec ce qu'il coûte en temps. |

## js/simulation/simCollection.js

Ce que le moteur comprend de la collection. *9 fonctions, 146 lignes, 7.7 Ko.*

| Fonction | Rôle |
|---|---|
| `cleCouvertureCollection()` | — |
| `classeCarteCollection(nom, n)` | Le classement d'une carte de la collection : son état, ou `null` pour ce qui ne compte pas (terrain, jeton). |
| `bilanVierge()` | — |
| `trancheCouvertureCollection(cle, entrees, i, acc)` | Une tranche, d'une quinzaine de millisecondes. |
| `majCouvertureCollection()` | Repeindre le bloc sur place, dans la fenêtre des paramètres : la réécrire entière emporterait le défilement et ce qu'on y règle. |
| `couvertureCollection()` | Le bilan, ou `null` tant que le calcul court (`COUV_COLL.fait` dit où il en est). |
| `ligneCouvertureCollection(c)` | — |
| `listeCouvertureCollection(v, etat, libelle)` | — |
| `couvertureCollectionHTML()` | Le bloc de la section « Cartes Forge » des paramètres : la part de la collection que le moteur comprend, et les listes de ce qu'il ne comprend qu'à moitié ou refuse de lancer. |

| Donnée | Rôle |
|---|---|
| `COUV_COLL` | — |
| `COUV_COLL_OUVERTE` | Les listes dépliées : un réglage de lecture, non de l'état — rien n'en va dans `snapshot()`. |
| `COUV_COLL_MAX` | Au-delà, une liste est tronquée : mille lignes d'un coup noient la page. |

## js/forge/forgeDepot.js

Les scripts de cartes de Forge, téléchargés et gardés. *15 fonctions, 215 lignes, 9.6 Ko.*

| Fonction | Rôle |
|---|---|
| `paquetForge(chemin)` | Le paquet IndexedDB d'un chemin : un par dossier de premier niveau, pour ne réécrire que ce qui a changé. |
| `baseForge(nom)` | Le nom de base qu'un fichier de Forge tire du nom de sa carte. |
| `indexeForge(chemin, texte)` | Ranger un texte en mémoire et l'indexer par le nom de chacune de ses faces. |
| `chargeForge()` | Relire ce que l'appareil garde, une seule fois : deux appels pressés attendent la même lecture. |
| `forgeIncomplet()` | Reste-t-il des fichiers à télécharger ? |
| `jsonGH(url)` | — |
| `listeForge()` | La liste des fichiers, empreintes comprises, au dernier commit. |
| `nomsPrioritaires()` | Les noms des cartes de vos decks. |
| `cheminsDeNoms(noms, liste)` | Les chemins de la liste qui portent ces noms : le nom de base exact, ou le début du nom d'un fichier à deux faces. |
| `rangeForge()` | Ranger les paquets modifiés et l'index. |
| `telechargeUn(ch, sha, chemin, essai = 0)` | — |
| `telechargeForge(force)` | Télécharger ce qui manque ou a changé : vos cartes d'abord. |
| `demarreForge()` | Au démarrage, en tâche de fond : reprendre un téléchargement inachevé, ou vérifier une fois par semaine qu'il n'y a rien de neuf. |
| `oublieForge()` | Effacer les scripts de l'appareil. Le bouton n'est offert qu'à l'arrêt. |
| `scriptForgeDe(nom)` | Le script Forge d'une carte, s'il est là. |

| Donnée | Rôle |
|---|---|
| `FORGE_GH` | — |
| `IDB_FORGE` | — |
| `FORGE_DELAI` | — |
| `FORGE` | — |

## js/forge/forgeVue.js

Les cartes Forge sous les yeux. *11 fonctions, 171 lignes, 8.1 Ko.*

| Fonction | Rôle |
|---|---|
| `forgeChange()` | Les scripts ont changé : ce qu'on en avait tiré est périmé, le graphe compris, qui les lit peut-être (js/graphe/lectureGraphe.js). |
| `etatForgeTexte()` | — |
| `corpsForge()` | La section de la fenêtre des paramètres. |
| `majForgeUI(change)` | Repeindre sur place ce qui montre Forge. `change` : les scripts ont changé, le tableau des manques aussi. |
| `poidsPrioritaires()` | Les noms de vos decks, chacun avec le nombre de listes où il figure : un élément qui manque à trois decks pèse trois fois. |
| `manquesDecks()` | Ce qui manque pour vos cartes, recalculé quand un deck, les scripts ou le savoir du moteur ont changé. |
| `mesureBaseForge()` | Toute la base, par tranches : trente-quatre mille scripts prennent deux ou trois secondes, qu'on rend au navigateur toutes les mille cartes. |
| `libelleElement(e)` | — |
| `listeManques(manques, unite)` | — |
| `manquesHTML()` | Le bloc « Ce qu'il manque au moteur » de l'onglet Simulation. |
| `gestesForge(act)` | — |

| Donnée | Rôle |
|---|---|
| `MANQUES` | — |
| `GENRES_FORGE` | — |

## js/graphe/lectureGraphe.js

Quelle lecture pour le graphe : le script ou le texte. *8 fonctions, 115 lignes, 5.1 Ko.*

| Fonction | Rôle |
|---|---|
| `scriptsGraphePrets()` | Presque tous les scripts de cartes sont là : 95 % de ce que Forge publie. |
| `lectureForgeVoulue()` | — |
| `lectureForgeActive()` | — |
| `lectureForgeDe(card)` | La lecture de Forge d'une carte, ou `null` : `analyze()` (js/graphe/analyse.js) prend alors celle du texte. |
| `ecartLectures(card)` | Ce que la lecture retenue doit à son choix, pour la fiche : la source, et les nœuds sur lesquels l'autre lecture aurait dit autre chose. |
| `cartesAnalysees()` | Toutes les cartes que l'atelier a bâties : la base, et celles que le catalogue a analysées pour ses listes sans les ranger dans la base. |
| `relisGraphe()` | Relire toutes les cartes si le choix de la lecture a changé. |
| `etatLectureGraphe()` | La ligne de la section « Cartes Forge » qui dit ce que lit le graphe. |

| Donnée | Rôle |
|---|---|
| `LECTURE` | — |

## js/simulation/simResultats.js

Les résultats d'un lot, l'historique, le classement. *8 fonctions, 115 lignes, 7.9 Ko.*

| Fonction | Rôle |
|---|---|
| `pct(x)` | — |
| `un(x)` | — |
| `barresHTML(lignes)` | Des barres horizontales, une par ligne. |
| `cartesHTML(r)` | Le tableau des cartes du deck testé. |
| `partiesHTML(lot)` | Les parties d'un lot, pour en revoir une. |
| `lotHTML(lot)` | Le résumé d'un lot. |
| `historiqueHTML(cfg)` | L'historique des lots et le classement des decks sur la table choisie. |
| `resultatsHTML(cfg)` | — |

| Donnée | Rôle |
|---|---|
| `CAUSES` | — |
| `FIABILITE` | — |

## js/simulation/simSeries.js

Les courbes d'un lot : chaque mesure, tour après tour. *5 fonctions, 112 lignes, 7.2 Ko.*

| Fonction | Rôle |
|---|---|
| `pointsSerie(tours)` | Les points d'une courbe : du premier tour jusqu'à celui où l'échantillon devient trop mince. |
| `echelleSerie(min, max)` | Une échelle aux graduations rondes, qui contient [min, max]. |
| `graphiqueSerie(mesure, courbes, noms)` | Le graphique d'une mesure. `courbes[i]` : les points du deck i. |
| `legendeSerie(noms)` | La légende commune : un tracé et un nom par deck. |
| `seriesHTML(lot)` | Le bloc des courbes d'un lot. Un lot joué avant que le moteur ne relève les tours n'en a pas. |

| Donnée | Rôle |
|---|---|
| `SERIE_MIN_PARTIES` | — |
| `SERIE_MIN_PART` | — |
| `SERIE_GROUPES` | Les mesures, rangées en groupes qui se lisent ensemble. |
| `SERIE_TRACES` | Un deck se reconnaît à sa couleur ET à son tracé : le deck testé est plein et épais, les autres pointillés. |
| `SERIE_L` | — |

## js/socle/outils.js

Menue monnaie de l'atelier. *4 fonctions, 38 lignes, 1.5 Ko.*

| Fonction | Rôle |
|---|---|
| `esc(s)` | — |
| `eur(n)` | — |
| `refCarte(nom)` | — |
| `toast(msg)` | — |

## js/socle/theme.js

Le thème clair et le thème sombre. *4 fonctions, 59 lignes, 2.8 Ko.*

| Fonction | Rôle |
|---|---|
| `themeDuSysteme()` | Ce que le système préfère, quand rien n'a jamais été choisi : un atelier ouvert sur une machine réglée en sombre s'ouvre en sombre. |
| `appliqueTheme()` | Pose le thème sur la racine, et note la préférence dans sa clé. |
| `reprendTheme()` | Au démarrage : la sauvegarde a pu porter le choix (`restore`), sinon on reprend la clé — c'est le cas quand la sauvegarde est désactivée —, sinon la préférence du système. |
| `basculeTheme(sombre)` | La case de la fenêtre des paramètres. Le thème agit au clic : c'est un réglage qu'on juge à l'œil, et le faire attendre « Appliquer » obligerait à fermer la fenêtre pour voir ce qu'on… |

| Donnée | Rôle |
|---|---|
| `STORE_THEME` | — |

## js/fenetres/dialogue.js

La fenêtre modale, une à la fois. *2 fonctions, 42 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `openDialog(title, bodyHTML, actionsHTML, grande, entete)` | `entete` : un entête tout fait, quand la fenêtre en veut un autre que le titre suivi de sa croix — c'est celui de la fiche d'une carte, où deux boutons de parcours encadrent le nom… |
| `closeDialog()` | — |

## js/fenetres/brouillon.js

Le brouillon des fenêtres à « Appliquer ». *13 fonctions, 153 lignes, 6.8 Ko.*

| Fonction | Rôle |
|---|---|
| `ouvreBrouillon(cles, redessine)` | — |
| `copieEtat(v)` | Copie profonde d'un champ de `S` : le `Set` des couleurs, le `S.custom` imbriqué et les `Map` de cartes d'un dossier de deck doivent être détachés, sans quoi le brouillon modifierait… |
| `echangeBrouillon()` | Met le brouillon à la place de l'état appliqué, et rend de quoi revenir. |
| `reprendEtat(memo, garder)` | Repose l'état appliqué. `garder` reverse au brouillon ce qui vient d'être modifié — y compris quand un champ a été réassigné plutôt que muté. |
| `avecBrouillon(fn)` | Lit comme si le brouillon était appliqué : c'est ainsi que la fenêtre se peint et que son décompte annonce ce que « Appliquer » donnerait. |
| `modifieBrouillon(fn)` | Le jumeau écrivain : ce que `fn` modifie reste dans le brouillon. |
| `brouillonModifie()` | Le brouillon diffère-t-il de ce qui est appliqué ? |
| `texteEtat(v)` | Une valeur rendue comparable, `Map` et `Set` compris — `JSON.stringify` les rend toutes deux `{}`, si bien que deux decks aux listes différentes se seraient dits identiques. |
| `memeEtat(x, y)` | — |
| `apresReglage(raison)` | La pagination de la collection n'est pas remise à sa première page : elle suit ce qu'on a demandé à voir. |
| `renderAllSiApplique()` | Un rendu global n'a de sens que si l'état appliqué a changé. |
| `verseBrouillon()` | Verse le brouillon dans l'état : le seul moment où une fenêtre à brouillon touche à ce que l'atelier montre. |
| `fermetureBrouillon()` | Toute autre façon de fermer — Annuler, la croix, Échap, l'arrière-plan — jette le brouillon. |

| Donnée | Rôle |
|---|---|
| `brouillon` | Le brouillon en cours : les champs de `S` que la fenêtre ouverte règle, mis de côté et rendus à `S` le temps d'une lecture ou d'une écriture. |
| `etatApplique` | L'état appliqué, mis de côté le temps d'un échange : `brouillonModifie()` en a besoin pour comparer, alors même que `S` porte le brouillon. |

## js/cartes/couleurs.js

Le vocabulaire des couleurs. *1 fonctions, 65 lignes, 2.2 Ko.*

| Fonction | Rôle |
|---|---|
| `nomCombinaisonCouleurs(sel)` | — |

| Donnée | Rôle |
|---|---|
| `MTG_COMBINAISONS` | — |
| `COLS` | Couleurs proposées par l'en-tête et par la fenêtre des filtres. |
| `MODES_COULEUR` | — |

## js/interface/apercu.js

L'aperçu volant sous le curseur. *7 fonctions, 101 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `initApercu()` | — |
| `apercuTexte(c)` | Aperçu volant : le texte y est borné pour ne pas couvrir l'écran, la fiche complète (clic sur la carte) reste la vue de référence. |
| `placerApercuDansCouche()` | Une fenêtre modale est peinte dans la « top layer », au-dessus de tout z-index : l'aperçu doit y entrer pour rester visible. |
| `montrerApercu(nom, x, y)` | — |
| `placerApercu(x, y)` | — |
| `cacherApercu()` | — |
| `majApercu()` | — |

## js/cloud/versions.js

Les éditions d'une même carte. *5 fonctions, 79 lignes, 3.1 Ko.*

| Fonction | Rôle |
|---|---|
| `aDeuxFaces(card)` | — |
| `autreFace(card)` | — |
| `faceVisible(card, grand)` | — |
| `visuelEnRecherche(card, v)` | Le visuel se cherche encore : rien à montrer pour l'instant, mais un aller-retour est en vol. |
| `choisirVersion(nom, cle, depuisGrille)` | Retenir une édition : son illustration devient celle de la carte partout — vignettes de la collection, aperçu au survol, deck. |

## js/interface/tuiles.js

Les rendus d'une carte dans une liste. *13 fonctions, 260 lignes, 17 Ko.*

| Fonction | Rôle |
|---|---|
| `tagIllegal(card)` | Le tag « illégal », partout où une carte s'affiche. |
| `tagGameChanger(card)` | Le tag des Game Changers : la liste de Wizards pour les paliers du Commander. |
| `tagDeck(card, ctx)` | Ce que le deck a déjà pris. L'étiquette ne paraît que dans la collection : au deck elle serait vraie de toutes les cartes et n'apprendrait rien, et les listes annexes ont la leur. Le… |
| `actesAnnexe(c, cle, avecBascule)` | Les gestes d'une carte garée dans une liste annexe : la remonter au deck, la passer à l'autre liste, ou l'en retirer. |
| `cardTile(e, ctx)` | Les deux rendus d'une carte — vignette et ligne — n'offrent pas de bouton vers la fiche : un clic sur la vignette, ou n'importe où sur la ligne, l'ouvre déjà (js/socle/app.js, la branche… |
| `cardRow(e, ctx)` | — |
| `customPanel()` | — |
| `tagEdhrec(s)` | Ce qu'EDHREC dit d'une proposition : son taux d'inclusion dans les decks du commandant et sa synergie, ou le commandant secondaire qui la recommande. |
| `tagInteractions(n, larges, liens, famillesLarges)` | Le tag des interactions d'une carte avec le deck : celles qui la lient précisément, et celles que seul un déclencheur large relie. |
| `tagsSuggestion(s, edhrecTag)` | — |
| `acteSuggestion(s)` | Le bouton du pied d'une proposition : l'ajouter au deck, ou l'acheter quand elle n'est pas dans la collection et qu'une offre la porte. |
| `sugRow(s)` | La vignette d'une proposition : la carte, sa note et ce qui la justifie — ses interactions, ce qu'EDHREC en dit, son prix. |
| `sugLigne(s)` | La ligne d'une proposition : la même carte, lue en ligne. |

## js/interface/ancre.js

L'ancre de défilement. *3 fonctions, 57 lignes, 2.5 Ko.*

| Fonction | Rôle |
|---|---|
| `candidatsAncre()` | Les repères possibles : les sections, et toute carte affichée. |
| `releveAncre()` | — |
| `restaureAncre(a)` | — |

## js/socle/differe.js

Les propositions ne se notent que sous les yeux. *4 fonctions, 76 lignes, 3.6 Ko.*

| Fonction | Rôle |
|---|---|
| `suggestionsVisibles()` | L'onglet ouvert porte-t-il une des trois listes ? `ONGLETS` et `SECTIONS_SUGGESTIONS` (js/socle/etat.js) en décident seules, comme partout où la répartition des sections est en jeu. |
| `marqueOngletsPerimes(actif)` | Le point d'un onglet dont la page a vieilli : posé, là où celui d'un travail de fond bat (`signalerTravail()`, js/socle/rendu.js). |
| `differerSuggestions()` | Remettre la notation à plus tard, et le dire. |
| `rattraperSuggestions()` | La page qu'on vient d'ouvrir porte une liste périmée : c'est l'instant de la reprendre. |

| Donnée | Rôle |
|---|---|
| `SUG_PERIME` | Une page de propositions attend d'être reprise. |

## js/socle/recalcul.js

Les recalculs annoncés. *8 fonctions, 200 lignes, 8.5 Ko.*

| Fonction | Rôle |
|---|---|
| `pause()` | — |
| `recalculLong()` | Le recalcul qui vient sera-t-il long ? Deux cas : les candidates sont à rebâtir depuis l'archive, ou le vivier à noter est déjà gros. |
| `corpsBoiteRecalcul(raison)` | — |
| `annonceRecalcul(raison)` | Annonce le recalcul là où il ne gêne pas : dans sa boîte si rien n'est ouvert, dans le pied de la fenêtre ouverte sinon — la refermer emporterait la fiche ou le formulaire que l'on est… |
| `finRecalcul()` | Ne referme que notre boîte : l'utilisateur a pu la masquer et ouvrir autre chose pendant que le calcul se poursuivait. |
| `progresSection(txt, fait, total)` | La progression d'un recalcul de fond : rien de modal, rien qui pousse la mise en page. |
| `finProgresSection()` | — |
| `recalculerAvecProgression(raison, opts)` | `opts.fond` : le recalcul n'a été demandé par personne — des statistiques qui arrivent, des prix, une carte que Scryfall vient de compléter. |

| Donnée | Rôle |
|---|---|
| `SEUIL_RECALCUL` | Au-delà de tant de cartes à noter, le calcul passe par tranches plutôt que d'un bloc ; en deçà, l'atelier se refait sur-le-champ comme avant. |
| `DELAI_BOITE` | Et la boîte n'est montrée que si ces tranches durent : au-dessous, le recalcul est fini avant qu'on ait pu la lire. |
| `boiteRecalcul` | — |
| `barreEmpruntee` | — |
| `recalculEnCours` | Un recalcul à la fois. Un geste arrivé pendant qu'un autre travaille est retenu et repris ensuite : l'état qu'il lira sera le dernier, et le résultat le bon. |
| `recalculSuivant` | — |

## js/interface/icones.js

Les icônes de l'atelier, dessinées sur place. *2 fonctions, 89 lignes, 6 Ko.*

| Fonction | Rôle |
|---|---|
| `icone(nom, classe)` | Le SVG d'une icône, à la taille de la police qui l'entoure sauf si la feuille en décide autrement (`.ico`). |
| `poseIcones(racine)` | Les icônes de la page fixe : la barre des espaces, l'engrenage. |

| Donnée | Rôle |
|---|---|
| `ICONES` | — |

## js/interface/entete.js

L'en-tête et les onglets. *7 fonctions, 267 lignes, 14 Ko.*

| Fonction | Rôle |
|---|---|
| `listeDeLOngletCourant()` | — |
| `majBoutonAffichage()` | — |
| `majHauteurEntete()` | La hauteur de l'entête, publiée pour le CSS : les sections s'en servent comme marge de défilement et s'arrêtent sous elle plutôt que derrière. |
| `renderTop()` | — |
| `renderOnglets()` | La barre ne se réécrit pas, elle change d'attributs : la réécrire emporterait le focus du bouton qu'on vient de presser, et les flèches n'auraient plus rien sous elles. |
| `activerOnglet(cle, opts)` | Passer d'un onglet à l'autre : rien n'est redessiné, les cinq sections étant toujours rendues. |
| `allerVersSection(id)` | Aller à une section, d'où qu'on parte : l'onglet qui la porte s'ouvre, et le défilement s'arrête sous l'entête collante plutôt que derrière elle. |

| Donnée | Rôle |
|---|---|
| `FILTRE_ICONE` | Les dessins de l'entête, tracés sur place (js/interface/icones.js). |
| `AFFICHAGE_ICONE` | — |
| `PARAM_ICONE` | — |
| `POS_ONGLETS` | Où l'on en était dans chaque onglet. Le défilement est celui du document, partagé par les trois pages : sans ce relevé, revenir au deck après une longue collection retomberait n'importe… |

## js/socle/espaces.js

Les cinq espaces de l'atelier. *5 fonctions, 108 lignes, 5.3 Ko.*

| Fonction | Rôle |
|---|---|
| `espaceDe(cle)` | L'espace qui porte une vue. |
| `activerEspace(e)` | Ouvrir un espace, c'est ouvrir sa dernière vue, ou la première. |
| `renderEspaces()` | La barre des espaces et la rangée des sous-onglets suivent la vue ouverte. |
| `majPointsEspaces()` | Le point d'un espace : une de ses vues travaille ou a vieilli pendant qu'on regarde ailleurs. |
| `basculeResumeEntete()` | Sur un téléphone, les décomptes de l'entête — le deck, les couleurs, le format, le budget, les filtres — se replient derrière un bouton : déplié, l'entête mangeait un quart de l'écran… |

| Donnée | Rôle |
|---|---|
| `ESPACES` | — |
| `CLES_ESPACES` | — |
| `DERNIERE_VUE` | La dernière vue ouverte dans chaque espace : revenir à « Suggestions » rouvre EDHREC si c'est là qu'on l'avait quitté. |

## js/socle/rendu.js

Le rendu d'ensemble. *2 fonctions, 46 lignes, 1.4 Ko.*

| Fonction | Rôle |
|---|---|
| `signalerTravail(idSection, actif, texte)` | Un travail de fond se signale là où on peut le voir : le liseré sur la section quand elle est sous les yeux, un point sur l'onglet qui la porte quand on regarde ailleurs. |
| `renderAll()` | — |

## js/fenetres/fenFormat.js

Fenêtre « Format ». *5 fonctions, 69 lignes, 3 Ko.*

| Fonction | Rôle |
|---|---|
| `majResumeFormat()` | — |
| `corpsFormat()` | — |
| `majFenetreFormat()` | Réécrit la fenêtre si elle est ouverte : changement de format, apparition ou disparition du panneau « Personnalisé ». |
| `noteArchiveFormats()` | Une archive tirée avant ces formats laisse leurs cartes non jugées : la fenêtre le dit et mène à la mise à jour, plutôt que de laisser croire que tout y est permis. |
| `openFormatModal()` | — |

## js/fenetres/fenNuage.js

La section « Synchronisation » de la fenêtre des paramètres. *9 fonctions, 143 lignes, 7.3 Ko.*

| Fonction | Rôle |
|---|---|
| `nuageQuand(quand)` | « il y a trois minutes » se lit mieux qu'un horodatage quand on vient de cliquer, et une date quand cela remonte à hier. |
| `nuageOu(c)` | Un désaccord porte le deck où il a eu lieu : « Sol Ring » ne dit rien si l'on en joue dans trois decks. |
| `nuageConflits()` | Les désaccords que la fusion n'a pas pu trancher seule. |
| `nuageEtatLigne()` | L'état en une ligne, avec sa pastille. |
| `nuageDetail()` | Ce que Dropbox a répondu mot pour mot, quand il a refusé. |
| `nuageAvertissementOrigine()` | Sans origine http, la connexion est impossible : Dropbox n'accepte de revenir que sur une adresse qu'il a pu enregistrer, et `file://` n'en est pas une. |
| `nuageCorpsDeconnecte()` | Non connecté : la clé de l'application, et de quoi la créer. |
| `nuageCorpsConnecte()` | Connecté : qui, quand, combien, et les gestes. |
| `corpsNuage()` | — |

| Donnée | Rôle |
|---|---|
| `NUAGE_LISTES` | — |
| `NUAGE_CHAMPS` | — |

## js/fenetres/fenVersions.js

La fenêtre des versions synchronisées. *10 fonctions, 122 lignes, 6.1 Ko.*

| Fonction | Rôle |
|---|---|
| `nuageVersionDate(quand)` | Une date qu'on lit d'un coup d'œil : « samedi 28 novembre 2026 à 14:03 ». |
| `nuageVersionsEtat()` | — |
| `nuageVersionLigne(v, i)` | Une ligne : la date, le poids, et ce qui la distingue — la plus récente est celle que l'autre appareil lira, celle de notre dernier accord est celle qu'on a soi-même vue passer. |
| `nuageVersionsListe()` | — |
| `nuageVersionComparaison(ap)` | Les nombres d'une version face à ceux d'ici. |
| `nuageVersionsApercu()` | — |
| `corpsVersions()` | — |
| `piedVersions()` | — |
| `majFenetreVersions()` | Réécrit la fenêtre sur place si c'est bien elle qui est ouverte : une lecture qui aboutit après qu'on a fermé la fenêtre, ou ouvert une autre, n'a rien à repeindre. |
| `openVersionsModal()` | — |

## js/fenetres/fenParametres.js

Fenêtre « Paramètres ». *10 fonctions, 139 lignes, 6.2 Ko.*

| Fonction | Rôle |
|---|---|
| `sectionParametres(titre, chapeau, corps)` | Une section de la fenêtre : un titre, une phrase qui dit ce qu'elle règle, et son contenu. |
| `corpsApparence()` | L'apparence : le thème sombre, le dessin d'origine de l'atelier, ou le papier clair. |
| `corpsLangue()` | La langue : deux boutons radio qui agissent au clic, comme le thème — une langue se juge à l'œil (js/socle/langue.js). |
| `corpsCatalogue()` | — |
| `corpsParametres()` | Le corps entier, les trois sections à la suite. |
| `majFenetreParametres()` | La fenêtre reste ouverte pendant qu'une archive se charge ou qu'un réglage change : son corps est réécrit sur place, le défilement gardé, et les champs de fichier rebranchés — l'ancien… |
| `brancherParametres()` | — |
| `appliquerParametres()` | — |
| `openParametresModal()` | — |
| `appliquerFormat()` | « Appliquer » verse le brouillon puis recalcule, comme pour les filtres : changer de format reprend l'atelier tout autant qu'un critère. |

## js/fenetres/fenBudget.js

Fenêtre « Budget ». *6 fonctions, 105 lignes, 5.1 Ko.*

| Fonction | Rôle |
|---|---|
| `champBudget(id, label, cle, liste)` | — |
| `corpsBudget()` | — |
| `saisieBudget(t)` | La saisie de la fenêtre. Le plafond et le prix maximum par carte appartiennent au deck ouvert ; l'état, la langue, le vendeur et le pays disent comment on achète et valent pour tous les… |
| `majResumeBudget()` | Un chiffre saisi ne réécrit pas la fenêtre — le curseur y serait perdu : seuls le budget restant et la liste des achats suivent, sous le brouillon. |
| `appliquerBudget()` | « Appliquer » verse le brouillon puis recalcule : le prix maximum par carte entre dans la signature des candidates, tout est à reprendre. |
| `openBudgetModal()` | — |

## js/fenetres/fenDeck.js

Fenêtre « Configuration du deck ». *10 fonctions, 238 lignes, 12 Ko.*

| Fonction | Rôle |
|---|---|
| `dossierEnConfig()` | — |
| `champDeck(cle, label, aide, attrs)` | — |
| `champIllustration(d)` | L'illustration du deck : une carte à choisir parmi les siennes, ou le défaut — qui est dit, avec la carte qu'il désigne —, et l'aperçu de ce que le choix donne. |
| `ligneRestriction(kMin, kMax, label, aide, pas)` | — |
| `corpsDeck()` | — |
| `resumeDeckConfig()` | Ce que « Appliquer » donnerait, en une phrase. |
| `majResumeDeck()` | — |
| `majFenetreDeck()` | Réécrit la fenêtre entière : cocher une couleur, un rôle ou « suivre le commandant » change ce que les autres champs doivent montrer. |
| `appliquerDeck()` | — |
| `openDeckModal(cle)` | — |

| Donnée | Rôle |
|---|---|
| `deckEnConfig` | Le deck que la fenêtre règle. Ouverte depuis une vignette, elle porte sa clé ; ouverte depuis une puce de restriction, c'est le deck ouvert. |

## js/cube/cubePlan.js

Ce qu'un cube doit contenir. *6 fonctions, 92 lignes, 5.5 Ko.*

| Fonction | Rôle |
|---|---|
| `planCube(o)` | Le nombre de cartes de chaque section, pour un réglage {taille, genre, couleurs, equilibre}. |
| `cubeTexte(card)` | Les rappels entre parenthèses expliquent un mot-clé : les lire ferait passer toute carte à lien de vie pour une carte de plus, et le vol pour ses bloqueurs. |
| `pairePour(a, b)` | La paire de deux couleurs, sous le nom qu'elle porte dans `CUBE_PAIRES`. |
| `sectionCube(card)` | La section où une carte se range : son identité plutôt que son coût, car un artefact qui ne sert qu'au rouge n'est pas une carte pour tous. |
| `couleursTerrainCube(card)` | Les couleurs qu'un terrain donne. Un terrain qui va en chercher un autre ne produit rien lui-même : ce sont les types nommés par son texte qui comptent. |
| `trancheCube(cmc)` | Le rang d'un coût dans la courbe. |

| Donnée | Rôle |
|---|---|
| `CUBE_TAILLES` | — |
| `CUBE_COULEURS` | — |
| `CUBE_SECTIONS` | — |
| `CUBE_PAIRES` | — |
| `CUBE_COURBE` | La part de chaque coût, terrains mis à part : 0-1, 2, 3, 4, 5, 6 et plus. |
| `CUBE_CREATURES` | La part de créatures et de réponses que chaque section vise. |
| `CUBE_REPONSES` | — |
| `CUBE_SOUTIEN` | La part d'une couleur que chacune de ses quatre paires réclame. |
| `CUBE_ARCHETYPES` | L'archétype de chaque paire : ce qu'on y vise en draftant, et les cartes qui le servent. |

## js/cube/cubeCouleurs.js

Les couleurs qu'un cube emploie. *8 fonctions, 61 lignes, 3.3 Ko.*

| Fonction | Rôle |
|---|---|
| `couleursCube(o)` | Les couleurs d'un réglage, remises en ordre ; les cinq s'il n'en dit rien. |
| `pairesCube(couleurs)` | Les paires que ces couleurs forment. |
| `compositionLibre(o)` | Un cubelet dont on prend les meilleures cartes, sans compter les couleurs. |
| `dansCouleurs(liste, couleurs, terrain)` | Des couleurs, tiennent-elles dans celles du cube ? Un terrain qui les donne toutes sert partout ; un autre doit s'y tenir, et marier au moins deux couleurs. |
| `carteDansCouleurs(card, couleurs)` | Une carte, tient-elle dans les couleurs du cube ? |
| `choixCouleursHTML(o)` | Les cinq cases de la fenêtre. La dernière cochée ne se décoche pas. |
| `basculeCouleurCube(o, c, mise)` | Cocher ou décocher une couleur. |
| `pilluleCouleursCube(c)` | Les couleurs d'un cube, dites sur sa page quand il ne les a pas toutes. |

| Donnée | Rôle |
|---|---|
| `CUBE_CINQ` | — |

## js/cube/cubeVivier.js

Les cartes où un cube puise, et ce qu'elles valent. *8 fonctions, 128 lignes, 6.9 Ko.*

| Fonction | Rôle |
|---|---|
| `carteCube(nom)` | La carte que porte un nom du cube : celle de l'atelier, sinon celle de l'archive, inscrite au passage pour que sa fiche s'ouvre. |
| `cubeAdmet(type, texte)` | Une carte admise dans un cube. |
| `qualiteCube(card, rang, texte)` | Ce qu'une carte vaut dans un draft, de 0 à une dizaine. |
| `ficheCube(card)` | — |
| `rareteCube(card)` | L'initiale de rareté d'une carte, ou rien si personne ne la connaît. |
| `rareteCubeOK(r, raretes)` | `raretes` : les initiales admises, collées (« cu ») ; vide, toutes. |
| `vivierCollection(o)` | Les cartes de la collection qui peuvent entrer dans le cube. |
| `vivierArchive(plan, o)` | Les cartes de l'archive : analyser les trente mille prendrait une minute, et la plupart n'ont aucune chance. |

| Donnée | Rôle |
|---|---|
| `CUBE_HORS_TEXTE` | Ce qui n'a rien à faire dans un booster : les cartes qui parlent du commandant, celles qu'on ne met pas dans un deck, et les formats à part. |
| `CUBE_HORS_TYPE` | — |
| `CUBE_FICHES` | Le portrait d'une carte tel que le cube et le draft la lisent : sa section, sa paire, sa courbe, les archétypes qu'elle sert, sa valeur. |

## js/cube/cubelet.js

Le cubelet : un cube qui se joue sans draft. *15 fonctions, 94 lignes, 5.1 Ko.*

| Fonction | Rôle |
|---|---|
| `estCubelet(c)` | — |
| `cubeletAdmet(type, texte, sobre)` | Une carte admise dans un cubelet. `sobre` : sans rien d'autre à poser sur la table, au verso non plus — une carte qui se retourne en planeswalker réclame ses marqueurs. |
| `admissionCube(o)` | Ce qu'un cube admet, selon son genre. |
| `jouerCubeletHTML(cle, n, classe = 'btn sm')` | Le bouton qui remplace le draft et son test. |
| `reglesCubeletHTML()` | Les règles, dites sur la page : elles ne sont écrites dans aucun livret. |
| `cubeletDuSalon()` | Le cubelet installé dans le salon, ou `null` : la table joue alors des decks. |
| `siegesEnPlusMax()` | Combien de sièges la table offre en plus du sien. |
| `vieCubelet()` | — |
| `joueCubelet(cle)` | Installer un cubelet à la table. Les sièges de la dernière partie restent, à concurrence de quatre joueurs. |
| `quitteCubelet()` | Rendre la table aux decks. |
| `listeCubelet(c)` | — |
| `siegeCubelet(c)` | Le siège qui apporte le paquet commun, et ce que le moteur en comprend. |
| `fichesCubelet(c)` | Les fiches du paquet, qu'une partie rangée garde pour se rejouer sans le cube. |
| `fichesSansCarte()` | Un siège automatique n'apporte rien. |
| `salonCubeletHTML(c)` | La place du deck, au salon : le cubelet, les points de vie, et la sortie. |

| Donnée | Rôle |
|---|---|
| `CUBELET_TAILLE` | — |
| `CUBELET_VIES` | — |
| `CUBELET_JOUEURS` | — |
| `CUBELET_HORS_TEXTE` | Ce qui ne sert à rien quand le paquet n'a pas un terrain et qu'il est à tous : chercher un terrain, punir les terrains non-base — ils le sont tous —, et refaire la partie. |
| `CUBELET_MATERIEL` | Les rappels entre parenthèses comptent ici : c'est là qu'un mot-clé avoue son jeton ou son marqueur. |

## js/cube/cubeSynergie.js

Les liens entre les cartes d'un cube. *11 fonctions, 132 lignes, 7.3 Ko.*

| Fonction | Rôle |
|---|---|
| `compatiblesCube(a, b, cubelet)` | Deux cartes, se jouent-elles dans le même deck ? |
| `produitsDe(card)` | Les capacités qui se relient : comme partout, celles de la carte pour elle-même, et ce qu'elle guette chez l'adversaire (js/graphe/synergies.js). |
| `attentesDe(card)` | — |
| `precisionAttente(sorts)` | De quoi juger une attente : 1 si peu de cartes la nourrissent, 0 si n'importe laquelle le fait. |
| `attentesPrecises(L, f)` | Ce qu'une carte attend, chaque attente avec ce qu'elle vaut, sans celles que tout nourrit. |
| `indexLiensCube(fiches, cubelet)` | L'index des liens d'un ensemble de cartes : pour chaque concept, qui le produit et qui l'attend. |
| `compteLiensCube(L, f)` | Une carte entre dans le cube : ses liens avec toutes les autres, posées ou candidates, s'ajoutent aux leurs. |
| `voisinesCube(L, f)` | Combien de cartes du cube peuvent se jouer avec celle-ci. |
| `noteLiensCube(L, f, voisines)` | Ce que les liens d'une carte ajoutent à sa valeur. |
| `bilanLiensCube(c)` | Les thèmes d'un cube : pour chaque concept, combien de cartes le fournissent et combien en profitent, les plus suivis d'abord ; et combien de cartes ont assez de partenaires. |
| `liensCubeHTML(c)` | — |

| Donnée | Rôle |
|---|---|
| `CUBE_SYN_POIDS` | Ce que les liens pèsent au plus face à la valeur d'une carte. |
| `CUBE_SYN_ASSEZ` | La part du cube qui suffit à nourrir une capacité. |
| `CUBE_SYN_LARGE` | Au-delà du quart des cartes, une capacité cesse de choisir ses partenaires ; à la moitié, elle ne dit plus rien : « quand vous lancez un sort » n'est pas une synergie. |
| `CUBE_SYN_ELAN` | Tant que le cube est presque vide, deux liens ne prouvent rien. |
| `CUBE_PARTENAIRES` | Sous trois partenaires, une carte ne tient à rien dans le cube. |

## js/cube/cubeGenere.js

Composer un cube. *11 fonctions, 169 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `manqueCube(cible, compte)` | Ce qui manque à une cible, de -1 (deux fois trop) à 1 (tout). |
| `coutCube(f)` | Ce qu'une carte coûterait à acheter : rien si on l'a, zéro aussi si personne n'en sait le prix. |
| `comptesCube()` | L'état d'un cube qu'on remplit : ce que chaque section contient déjà. |
| `compteCarteCube(c, f)` | — |
| `placesPaire(plan, section)` | Combien de cartes une paire peut prendre dans sa section. |
| `paireComble(f, c, plan)` | Une carte de plus dans sa paire en ferait-elle trop ? Ou, sans quotas, une incolore de plus ? |
| `besoinCube(f, c, plan, cubelet)` | Le besoin que le cube a d'une carte. |
| `candidatesCube(plan, o, progres)` | Les candidates, section par section, sans celles qu'on garde ou qu'on écarte. |
| `meilleureCube(liste, c, plan, {budget, reste, places, plancher, st, strict, cubelet, liens})` | La meilleure candidate d'une section, ou `null`. |
| `plancherCube(par, plan)` | Ce que coûte une place au plus juste : la moyenne des moins chères de chaque section, un peu relevée — toutes ne conviendront pas. |
| `composeCube(o, progres = ()` | Composer. `o` : {genre ('cubelet' ou rien), sobre, couleurs (« WUB »), equilibre, taille, source ('collection' ou 'tout'), budget (0 : sans limite), raretes, gardees, exclues, graine,… |

| Donnée | Rôle |
|---|---|
| `CUBELET_INCOLORES` | La part d'incolores d'une composition libre : ce sont les mieux classées de toutes, et un cubelet rouge en serait fait aux deux tiers. |

## js/cube/cubes.js

Les cubes de l'atelier. *16 fonctions, 167 lignes, 7 Ko.*

| Fonction | Rôle |
|---|---|
| `cubeNeuf(m)` | Un cube, remis d'aplomb : une sauvegarde abîmée ou d'hier n'en porte pas tous les champs. |
| `restaureCubes(o)` | — |
| `clesCubes()` | — |
| `cubeOuvert()` | — |
| `nomCubeLibre(base)` | — |
| `creerCube(m)` | — |
| `toucheCube(c)` | Un changement du cube : daté, sauvegardé. |
| `basculeVerrouCube(c, nom)` | Verrouiller une carte, ou la rendre : refaire le cube ne touche pas aux verrouillées. |
| `retireDuCube(c, nom)` | Retirer une carte, et ne plus la proposer : la voir revenir au prochain remplacement serait défaire le geste. |
| `ajouteAuCube(c, noms)` | Ajouter des cartes à la main : elles sont choisies, donc verrouillées. |
| `cartesDeCubesARanger()` | Les cartes des cubes que l'archive ne connaît pas : elles seules entrent dans la sauvegarde (`snapshot()`), les autres se relisent dans l'archive. |
| `composeAvec(c, gardees, progres, plus)` | Composer un cube avec ses propres réglages, en gardant `gardees`. |
| `refaitCube(c, progres)` | Tout refaire, sauf les cartes verrouillées. |
| `completeCube(c, progres)` | Remplir les places vides, sans rien ôter. |
| `remplaceDansCube(c, nom)` | Remplacer une carte par une autre de la même section, ou n'importe laquelle si le cube n'en a pas le compte. |
| `bilanCube(c)` | Ce qu'un cube contient : ses cartes par section, ce qu'on en possède, ce que le reste coûterait, et combien de cartes servent chaque archétype. |

## js/cube/draft.js

Le draft : les boosters, et leur passage de main en main. *8 fonctions, 79 lignes, 3.8 Ko.*

| Fonction | Rôle |
|---|---|
| `draftJoueursMax(n)` | Combien de joueurs un cube peut asseoir. |
| `draftPropre(d)` | Un draft remis d'aplomb à la lecture d'une sauvegarde, ou `null` s'il ne se reprend pas. |
| `boostersDraft(noms, joueurs, graine)` | Les boosters d'un draft : ceux de chaque manche, un par joueur, tirés du cube sans remise. |
| `ouvreDraft(cle, joueurs, graine)` | Ouvrir un draft sur le cube `cle`, pour `joueurs` sièges. |
| `boosterDraft()` | Le booster qu'on a en main. |
| `priseDraft()` | Le rang de la prise en cours dans le booster, à partir de un. |
| `tourDraft(d, nom)` | Un tour : on prend `nom`, chaque bot prend la sienne, les boosters passent. |
| `prendDraft(nom)` | Prendre une carte du booster. La dernière d'un booster ne se choisit pas : elle vient avec l'avant-dernière. |

| Donnée | Rôle |
|---|---|
| `DRAFT_BOOSTERS` | — |
| `DRAFT_CARTES` | — |
| `DRAFT_JOUEURS_MAX` | — |

## js/cube/draftBots.js

Ce qu'un bot prend dans un booster. *4 fonctions, 50 lignes, 2.8 Ko.*

| Fonction | Rôle |
|---|---|
| `couleursBot(fiches)` | Le poids de chaque couleur dans les cartes déjà prises, et les deux premières. |
| `noteBot(f, C, n, creatures)` | Ce qu'une carte vaut pour un bot, selon ce qu'il a déjà. |
| `ficheDraft(nom)` | La fiche d'une carte par son nom. Une carte que l'appareil ne connaît pas — un cube venu d'un autre — se lit comme une incolore quelconque. |
| `choixBot(booster, choix, graine)` | La carte qu'un bot prend dans `booster`. Un rien de hasard semé départage les cartes voisines, pour que deux bots aux mêmes couleurs ne jouent pas pareil. |

## js/cube/draftDeck.js

Des cartes draftées à un deck de quarante. *8 fonctions, 96 lignes, 5 Ko.*

| Fonction | Rôle |
|---|---|
| `sortsDraft(fiches)` | Les meilleurs sorts d'une liste, posés un à un selon ce qui manque encore. |
| `basesDraft(sorts, couleurs, n)` | Les terrains de base, au prorata des symboles des sorts ; chaque couleur jouée en a au moins un. |
| `deckDraft(noms)` | Le deck que donnent des cartes draftées : {couleurs, cartes, reserve}, en paires [nom, quantité]. |
| `idDeckDraft(i)` | L'identifiant du deck d'un siège parmi les decks trouvés (js/decks/decksTrouves.js) : la graine distingue deux drafts de la même séance. |
| `cleDeckDraft(id)` | La clé déjà rangée du deck que cet identifiant désigne : le draft s'en souvient d'une séance à l'autre. |
| `nomSiegeDraft(i)` | — |
| `deckTrouveDraft(i)` | Le deck du siège `i`, sous la forme commune des decks trouvés : il se montre, s'ajoute et se joue comme un préconstruit. |
| `rangeDeckDraft(i)` | La clé du deck d'un siège, ajouté à l'atelier s'il n'y est pas encore. |

| Donnée | Rôle |
|---|---|
| `DRAFT_SORTS` | — |
| `DRAFT_COURBE` | Combien de sorts de chaque coût, au mieux : 0-1, 2, 3, 4, 5, 6 et plus. |

## js/cube/cubeCartes.js

Les cartes d'un cube, en lignes ou en vignettes. *8 fonctions, 85 lignes, 5.2 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesCarteCube(c, f)` | Les trois gestes d'une carte du cube, communs à la ligne et à la vignette. |
| `prixCarteCube(f)` | Ce que la carte coûterait à acheter, ou rien si on la possède. |
| `carteCubeHTML(c, f)` | — |
| `visuelCubeHTML(f)` | Le visuel d'une vignette, ou le cadre de texte qui le remplace quand personne n'en a l'image : le nom, le coût et le type disent encore la carte. |
| `tuileCubeHTML(c, f)` | La vignette : le liseré rouge des cartes à acheter est celui de toutes les grilles, et le prix sous l'image le dit en mots. |
| `cartesCubeHTML(c, b)` | Les cartes, rangées comme la fenêtre « Affichage » le demande. |
| `demandeVisuelsCube()` | Demander les images qui manquent à la grille. |
| `poseVisuelsCube()` | Poser les images arrivées, vignette par vignette : repeindre la page à chaque lot de Scryfall ferait perdre au lecteur son bouton et sa place. |

## js/cube/cubeStats.js

Les statistiques d'un cube, sur sa page. *7 fonctions, 108 lignes, 7.5 Ko.*

| Fonction | Rôle |
|---|---|
| `premiersCube(compte, max)` | Les entrées les plus nombreuses d'un compte, à égalité dans l'ordre des noms. |
| `statsCube(b)` | Les chiffres d'un cube, tirés de son bilan (`bilanCube()`, js/cube/cubes.js). |
| `tuilesStatsCube(x)` | — |
| `courbeStatsCube(x)` | La courbe, coupée entre les créatures et le reste. |
| `barresStatsCube(titre, lignes, note)` | Un groupe de barres sous son titre, à l'échelle de la plus longue ; rien si tout y est vide. |
| `pucesStatsCube(titre, l)` | — |
| `statsCubeHTML(b)` | — |

## js/cube/cubeSection.js

La page « Cubes » : la liste, puis un cube ouvert. *12 fonctions, 132 lignes, 8.6 Ko.*

| Fonction | Rôle |
|---|---|
| `nomSectionCube(s)` | — |
| `vueCube(page, cle)` | Changer de vue, et revenir en haut : une autre vue est une autre lecture. |
| `rappelDraftHTML()` | Le draft laissé en route, rappelé en tête de la liste et du cube. |
| `illuCube(c)` | La carte qui illustre un cube : la première qu'on ait mise de côté, sinon la première tout court. |
| `vignetteCube(cle)` | — |
| `listeCubesHTML()` | — |
| `equilibreCubeHTML(b)` | L'équilibre : ce que chaque section contient, ce qu'elle vise, sa courbe. |
| `archetypesCubeHTML(c, b)` | — |
| `jouerCubeHTML(c, cle)` | Ce qu'on fait d'un cube : le drafter et le faire tester par des bots, ou, d'un cubelet, y jouer. |
| `cubeOuvertHTML(c)` | — |
| `renderS()` | Repeindre la page, si on la regarde. |
| `repeintCube(act, nom)` | Repeindre après un geste sur une ligne, et rendre le focus au bouton pressé : au clavier, on enchaîne les cartes sans repartir du haut. |

## js/cube/draftSection.js

Le draft à l'écran. *9 fonctions, 100 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `carteDraftHTML(nom)` | Une carte du booster. Le cadre de texte est dessous : sans réseau, ou le temps que l'image vienne, on lit la carte quand même. |
| `choixDraftHTML(noms)` | Ce qu'on a pris, par section, et la courbe. |
| `barreDraftHTML()` | La barre qui reste sous le pouce : la carte choisie, sa fiche, et la prendre. |
| `draftEnCoursHTML(d)` | — |
| `siegeDraftHTML(i)` | Un siège, une fois le draft fini : ses couleurs, son deck, et s'asseoir contre lui. |
| `draftFiniHTML(d)` | — |
| `draftHTML()` | — |
| `choisitCarteDraft(nom)` | Choisir une carte ne réécrit pas les quinze images : le cadre change de carte, la barre suit. |
| `joueContreDraft(i)` | S'asseoir contre un siège, ou contre tous : les decks entrent parmi les externes, et la table se dresse avec eux. |

| Donnée | Rôle |
|---|---|
| `DRAFT_CHOISIE` | La carte choisie dans le booster, pas encore prise : le fil d'une lecture, rien n'en est gardé. |

## js/cube/epreuve.js

Mettre un cube à l'épreuve : des drafts de bots, puis des duels. *10 fonctions, 122 lignes, 5.7 Ko.*

| Fonction | Rôle |
|---|---|
| `epreuveEnCours()` | — |
| `partiesEpreuve(r)` | Le nombre de parties d'une épreuve : chaque paire de decks de chaque table, `parties` fois. |
| `draftDeBots(cartes, joueurs, graine)` | Un draft où tous les sièges sont des bots. |
| `siegeEpreuve(x)` | Un deck prêt à jouer, et le nom que le cube donne à chacune de ses cartes : le moteur, lui, les nomme d'après leur fiche. |
| `joueDuel(sieges, graine, niveau)` | Une partie entre deux sièges, le premier de la liste commençant. |
| `dueleDraft(E, decks, graine)` | Les duels d'un draft : un tour complet de la table, puis un autre. |
| `prepareCartesEpreuve(c)` | Les cartes dont ni l'atelier ni l'archive n'ont le texte se demandent d'abord : sans lui, le moteur ne les jouerait pas. |
| `deroulEpreuve(cle, reglages, graine)` | — |
| `lanceEpreuve(cle, reglages, graine)` | Lancer l'épreuve du cube `cle`. Une seule à la fois, et jamais en même temps qu'un lot de simulation : elles se partageraient le même temps. |
| `arreteEpreuve()` | — |

| Donnée | Rôle |
|---|---|
| `EPREUVE` | — |
| `EPREUVE_TOURS` | — |

## js/cube/epreuveBilan.js

Ce qu'une épreuve retient, et ce qu'on en déduit. *14 fonctions, 133 lignes, 6.9 Ko.*

| Fonction | Rôle |
|---|---|
| `epreuveNeuve(c, reglages, graine)` | — |
| `compteCarteEpreuve(E, nom)` | Le décompte d'une carte : decks qui la jouent, prises, somme des rangs de prise, parties où elle a été en main, dont gagnées. |
| `noteDraftEpreuve(E, d, decks)` | Un draft fini : ses decks, ses duels à jouer, et le rang auquel chaque carte est partie. |
| `noteCouvertureEpreuve(E, {siege, noms})` | Ce que le moteur sait jouer d'un deck. Une carte qu'il joue à moitié fausse son propre chiffre : elle est nommée. |
| `notePartieEpreuve(E, P, duel, ordre, noms)` | Une partie finie. `ordre` : les decks du duel dans l'ordre des sièges ; `noms` : pour chacun, le nom que le cube donne à ses cartes. |
| `scoreDeckEpreuve(d, i)` | Ce qu'un deck a gagné et perdu dans son draft : {v, d, nul}. |
| `student95(ddl)` | — |
| `tauxGroupe(decks)` | Le taux de victoire d'un groupe de decks, et sa marge. |
| `groupeEpreuve(E, dedans)` | Les decks qui remplissent une condition, jugés contre ceux qui ne la remplissent pas. |
| `couleursEnJeuEpreuve(E)` | Les couleurs en jeu : celles du cube, et celles d'une carte ajoutée à la main qu'un deck aurait suivie. |
| `couleursEpreuve(E)` | — |
| `pairesEpreuve(E)` | Les paires du cube — une paire que personne n'a draftée est une nouvelle —, puis les decks d'une ou de trois couleurs, s'il y en a. |
| `cartesEpreuve(E)` | Les cartes assez vues, de la meilleure à la pire. |
| `delaisseesEpreuve(E)` | Les cartes qu'aucun deck n'a jouées, les dernières prises d'abord. |

| Donnée | Rôle |
|---|---|
| `STUDENT_95` | Le coefficient de Student à 95 %, par degrés de liberté : avec quatre decks, la marge est large et doit se voir. |
| `EPREUVE_DECKS_MIN` | En deçà, rien ne se dit d'un groupe de decks. |
| `EPREUVE_MAINS_MIN` | Le nombre de parties en main sous lequel le chiffre d'une carte n'est que du bruit. |

## js/cube/epreuveStockage.js

Les épreuves gardées, une par cube. *7 fonctions, 45 lignes, 2.3 Ko.*

| Fonction | Rôle |
|---|---|
| `chargeEpreuves()` | Relire les épreuves, une fois, puis repeindre. |
| `ecritEpreuves()` | — |
| `rangeEpreuve(cle, E)` | — |
| `oublieEpreuve(cle)` | — |
| `cartesChangeesEpreuve(E, c)` | Combien de cartes le cube a changées depuis son épreuve. |
| `idDeckEpreuve(cle, E, d, i)` | Le deck d'un bot, sous la forme commune des decks trouvés (js/decks/decksTrouves.js). |
| `deckTrouveEpreuve(id)` | — |

| Donnée | Rôle |
|---|---|
| `IDB_EPREUVES` | — |
| `EPREUVES` | — |

## js/cube/epreuveSection.js

L'épreuve d'un cube à l'écran. *16 fonctions, 111 lignes, 9.3 Ko.*

| Fonction | Rôle |
|---|---|
| `texteProgresEpreuve()` | — |
| `majProgresEpreuve()` | L'avancement s'écrit sur place : repeindre la page à chaque partie ferait clignoter tout le reste. |
| `progresEpreuveHTML()` | — |
| `rappelEpreuveHTML()` | L'épreuve qui se joue, rappelée en tête de la liste et des cubes. |
| `tauxEpreuveHTML(x)` | — |
| `tableGroupesEpreuve(titre, lignes, nom)` | Le tableau d'un découpage des decks : par couleur, ou par paire. |
| `nomCouleursEpreuve(l)` | — |
| `nomPaireEpreuve(x)` | — |
| `boutonCarteEpreuve(E, nom)` | — |
| `tableCartesEpreuve(E, titre, l)` | — |
| `cartesEpreuveHTML(E)` | — |
| `draftEpreuveHTML(cle, E, d, k)` | Un draft : ses decks, du plus victorieux au moins, chacun ouvert d'un bouton. |
| `tuileEpreuve(titre, valeur, aide)` | — |
| `groupesEpreuveHTML(E)` | Les couleurs et leurs paires. À deux couleurs ou moins, tous les decks jouent les mêmes : il n'y a rien à comparer. |
| `bilanEpreuveHTML(cle, c, E)` | — |
| `epreuveHTML(cle, c)` | La page de l'épreuve du cube ouvert : en cours, faite, ou encore à lancer. |

| Donnée | Rôle |
|---|---|
| `EPREUVE_CARTES` | Combien de cartes on montre à chaque bout du classement, et parmi les délaissées. |

## js/fenetres/fenGenere.js

Fenêtre « Générer un deck ». *6 fonctions, 109 lignes, 5 Ko.*

| Fonction | Rôle |
|---|---|
| `genCommandantsPossibles()` | Les commandants que la collection offre, gardés tant que ni le format, ni l'archétype, ni la collection ne changent : les classer parcourt toute la collection pour chacun. |
| `genOptions(valeur, options)` | — |
| `corpsGenere()` | — |
| `ouvrirGenere()` | — |
| `reglerGenere(cle, valeur)` | Un choix change : la fenêtre se réécrit, car chacun change ce que les autres offrent — l'archétype classe les commandants, le format les retient ou non. |
| `lancerGenere()` | — |

| Donnée | Rôle |
|---|---|
| `GEN_CHOIX` | — |
| `GEN_EN_COURS` | — |
| `GEN_CMD_MEMO` | — |

## js/fenetres/fenCube.js

Les fenêtres du cube. *13 fonctions, 176 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `corpsCube()` | — |
| `ouvreFenCube(cle)` | La fenêtre d'un cube neuf, ou celle qui refait le cube `cle`. |
| `saisieCube(el)` | Un champ de la fenêtre. Seuls les sélecteurs et les cases la réécrivent : la frappe y perdrait son curseur. |
| `travailCube(f)` | Un travail long lancé d'une fenêtre : un seul à la fois, son bouton figé, un échec dit. |
| `lanceCube()` | Créer ou refaire. Un cube où pas une carte n'entre n'est pas créé. |
| `ouvreAjoutCube()` | Ajouter des cartes par leur nom, une liste collée comprise. |
| `verseAjoutCube(c)` | Verser la liste collée. Les noms qu'on n'a pas su lire restent dans le champ, pour être corrigés. |
| `texteExportCube(c, manquantes)` | La liste du cube, ou ce qu'il en reste à acheter : une carte par ligne, que les sites de cubes et Cardmarket relisent. |
| `ouvreExportCube(c, manquantes)` | — |
| `telechargeCube(c)` | — |
| `ouvreSuppressionCube(c)` | — |
| `ouvrePrepareDraft(cle)` | Combien s'assoient au draft. Un draft en cours serait remplacé : la fenêtre le dit. |
| `ouvreAbandonDraft()` | — |

| Donnée | Rôle |
|---|---|
| `CUBE_CHOIX` | — |
| `CUBE_RARETES` | Les raretés offertes : un cube de communes est un genre à part entière. |
| `CUBE_EN_COURS` | — |

## js/fenetres/fenEpreuve.js

Préparer l'épreuve d'un cube. *3 fonctions, 40 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `totalEpreuve()` | — |
| `ouvreFenEpreuve(cle)` | — |
| `saisieEpreuve(el)` | Un réglage de la fenêtre : le total suit. |

| Donnée | Rôle |
|---|---|
| `EPREUVE_CHOIX` | — |
| `EPREUVE_DRAFTS` | — |

## js/fenetres/fenFiltres.js

Fenêtre « Filtres ». *10 fonctions, 215 lignes, 11 Ko.*

| Fonction | Rôle |
|---|---|
| `ligneFiltre(kMin, kMax, label, aide, pas, min)` | Une ligne « critère min → max ». |
| `corpsFiltres()` | — |
| `resumeFiltres()` | — |
| `majResumeFiltres()` | — |
| `zoneProgression()` | La barre de progression du filtrage, dans le pied de la fenêtre : c'est la seule partie toujours visible, quel que soit le défilement du corps. |
| `majProgression(txt, fait, total)` | — |
| `filtrerAvecProgression()` | Le filtrage lui-même, par tranches, pour que la barre se peigne entre deux lots. |
| `majFenetreFiltres()` | — |
| `appliquerFiltres()` | « Appliquer » verse le brouillon, puis recalcule. |
| `openFiltresModal()` | — |

## js/fenetres/fenAffichage.js

Fenêtre « Affichage » d'une liste de cartes. *9 fonctions, 187 lignes, 9.2 Ko.*

| Fonction | Rôle |
|---|---|
| `indexColonnes(n)` | — |
| `resumeAffichage(section)` | La phrase qui dit, dans l'infobulle du bouton comme dans la fenêtre, ce qui est en vigueur pour une liste : le réglage n'est plus visible dans la barre, il doit se lire quelque part. |
| `corpsAffichage()` | — |
| `majFenetreAffichage()` | — |
| `reglageAffichage(quoi, el)` | Les quatre réglages de la fenêtre, au brouillon : rien ne bouge dans la liste avant « Appliquer ». |
| `glisseColonnes(el)` | Le curseur des colonnes décoche « Auto » du seul fait qu'on s'en serve : imposer un nombre, c'est cesser de s'en remettre à la largeur. |
| `verseAffichagePartout(conf)` | Le réglage choisi, recopié dans les sept listes, le tri et le groupement là où la liste les offre — le taux d'inclusion d'EDHREC n'a pas de sens pour la collection, la quantité n'en a… |
| `appliquerAffichage(partout)` | « Appliquer » verse le réglage d'un coup. Le groupement et le tri changent l'ordre des cartes : la pagination de la collection repart de sa première page, sinon la fin d'une liste rangée… |
| `openAffichageModal(section)` | — |

| Donnée | Rôle |
|---|---|
| `sectionAffichage` | La liste que la fenêtre ouverte règle. Il n'y en a qu'une à la fois, la fenêtre étant modale — comme le brouillon qu'elle tient. |
| `COLONNES_IMPOSEES` | Les nombres de colonnes qu'on impose, « auto » mis à part : c'est la case à cocher qui porte ce choix-là, et le curseur ne parcourt que les autres. |
| `positionColonnes` | La position du curseur quand « Auto » est cochée : l'état ne retient alors aucun nombre, et le curseur doit tout de même se poser quelque part — là où on l'avait laissé, sans quoi… |

## js/fenetres/fenCibles.js

Fenêtre « Objectifs par rôle ». *5 fonctions, 78 lignes, 3.7 Ko.*

| Fonction | Rôle |
|---|---|
| `ligneCible(role, val, tgt, defaut)` | Une ligne : le rôle, ce que le deck en porte, ce que le format propose, et le champ. |
| `corpsCibles()` | — |
| `majFenetreCibles()` | Réécrite après « Réinitialiser » : les champs reprennent les valeurs du format. |
| `appliquerCibles()` | « Appliquer » verse le brouillon, puis renote : les suggestions pèsent ce qui manque au deck, et ce qui manque vient de changer. |
| `openCiblesModal()` | — |

## js/fenetres/fenListes.js

Les deux listes déroulantes des filtres. *6 fonctions, 121 lignes, 6 Ko.*

| Fonction | Rôle |
|---|---|
| `listeArchetypesHTML()` | Lignes de la liste déroulante : le nom, puis ce que fait l'archétype. |
| `majListeArchetypes()` | Rafraîchit la liste proposée sans réécrire la fenêtre : la frappe dans le champ de recherche garde son curseur. |
| `etatArchetypes()` | État de la base d'archétypes extérieure, sous les boutons. |
| `listeSetsHTML()` | Lignes de la liste des sets : le nom, puis son code, son année et sa taille. |
| `majListeSets()` | Rafraîchit la liste proposée sans réécrire la fenêtre : la frappe dans le champ de recherche garde son curseur. |
| `etatSets()` | État de la liste des sets, sous le champ. |

| Donnée | Rôle |
|---|---|
| `archRecherche` | — |
| `archOuvert` | — |
| `setRecherche` | — |
| `setOuvert` | — |

## js/cartes/boiteCatalogue.js

Boîte de chargement de l'archive Scryfall. *6 fonctions, 72 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `octets(n)` | — |
| `barreCatalogue(id, titre, fait, total)` | — |
| `corpsBoiteCatalogue()` | — |
| `ouvrirBoiteCatalogue()` | — |
| `majBoiteCatalogue()` | Rafraîchit les barres sans réécrire la fenêtre, pour ne pas la faire clignoter dix fois par seconde. |
| `fermerBoiteCatalogue()` | Ne referme que si c'est bien cette boîte qui est ouverte : l'utilisateur a pu la masquer et ouvrir autre chose entre-temps. |

## js/fenetres/fenExport.js

Fenêtres d'export et d'effacement. *3 fonctions, 174 lignes, 9 Ko.*

| Fonction | Rôle |
|---|---|
| `exportModal(cible)` | — |
| `openWantsModal(tout)` | La fenêtre des wants sert deux comptes : celui du deck ouvert, depuis sa section, et celui de tous les decks, depuis la page « Decks ». |
| `openWipeModal()` | Vider la collection, et elle seule. Ce bouton emportait aussi le deck, la réserve et l'étude : « Vider » d'une section ne doit vider que ce que cette section montre, comme celui du deck… |

## js/fenetres/fenComportement.js

Décrire à la main ce que fait une carte. *6 fonctions, 84 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `aideFormules()` | Les formules admises, tirées des exemples mêmes des tables de motifs : la liste ne peut pas mentir sur ce que le compilateur sait lire. |
| `lectureHTML(fiche, texte)` | La lecture d'un texte, ligne par ligne. |
| `ouvreComportement(nom)` | — |
| `majApercuComportement()` | — |
| `appliqueComportement(nom)` | — |
| `effaceComportement(nom)` | — |

| Donnée | Rôle |
|---|---|
| `ETATS_LIGNE` | — |
| `FICHE_COMPORTEMENT` | — |

## js/fenetres/fenJournal.js

Revoir une partie d'un lot. *2 fonctions, 41 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `ouvreJournal(idLot, k)` | — |
| `estLigneTour(l)` | Une ligne du journal qui ouvre un tour : un message codé `journal.tour`, ou, dans une partie d'avant les langues, un texte « — Tour n : … — ». |

| Donnée | Rôle |
|---|---|
| `NOMS_ETAPES` | — |

## js/decks/gestesDecks.js

Les gestes des decks. *3 fonctions, 188 lignes, 7.4 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesDecks(act, b)` | — |
| `saisieDeck(t)` | La frappe et les cases de la fenêtre de configuration. |
| `gestesDeckConfig(act, b)` | Les deux bascules de la fenêtre : une couleur, un rôle. |

## js/decks/gestesTrouves.js

Les gestes des préconstruits et du top cEDH. *2 fonctions, 48 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `trouveDepuisId(id, b)` | Le deck qu'un identifiant désigne. Celui d'EDHREC se télécharge : le bouton pressé se fige pendant ce temps, pour qu'un second appui n'en demande pas deux. |
| `gestesTrouves(act, b)` | — |

## js/cube/gestesCube.js

Les gestes du cube et du draft. *4 fonctions, 99 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesCube(act, b)` | — |
| `gestesEpreuve(act, cle)` | — |
| `gestesDraft(act, b)` | — |
| `prendEtMontre(nom)` | Prendre la carte, et montrer le booster suivant depuis le haut. |

## js/collection/gestesStats.js

Les gestes de la page Statistiques et du générateur. *2 fonctions, 29 lignes, 1.1 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesStats(act, b)` | — |
| `gestesStatsChange(el)` | Les sélecteurs de la fenêtre du générateur : ils lèvent `change`, et ne font que mémoriser le choix — rien n'agit avant le bouton. |

## js/collection/gestesAcquisition.js

Les gestes de l'acquisition en cours. *2 fonctions, 59 lignes, 2 Ko.*

| Fonction | Rôle |
|---|---|
| `mettreEnCommande(l)` | Mettre une ligne de la liste d'achats en commande : tous les exemplaires qui lui manquent, une commande se passant rarement carte à moitié. |
| `gestesAcquisition(act, b)` | — |

## js/decks/gestesVue.js

Les gestes qui règlent la vue. *1 fonctions, 118 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesVue(act, b)` | — |

## js/cloud/gestesReglages.js

Les fenêtres de réglage et leurs boutons. *1 fonctions, 140 lignes, 4.4 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesReglages(act, b)` | — |

## js/decks/gestesDeck.js

Les gestes du deck, de ses annexes et de la fiche. *1 fonctions, 213 lignes, 8 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesDeck(act, b)` | — |

## js/cloud/gestesDonnees.js

Les gestes qui touchent aux données. *1 fonctions, 149 lignes, 4.3 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesDonnees(act, b)` | — |

## js/cloud/gestesNuage.js

Les gestes de la synchronisation. *2 fonctions, 97 lignes, 3.3 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesNuage(act, b)` | — |
| `gestesNuageChange(t)` | Les trois champs de la section. Rendu `true`, l'écouteur `change` d'`app.js` s'arrête là. |

## js/suggestions/gestesGraphe.js

Les gestes du graphe et des listes. *1 fonctions, 108 lignes, 3.4 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesGraphe(act, b)` | — |

## js/simulation/gestesSimulation.js

Les gestes de la section « Simulation ». *3 fonctions, 60 lignes, 2.6 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesSimulation(act, b)` | — |
| `reglageSimulation(t)` | Un réglage de la table : il agit sur-le-champ — rien n'est calculé avant « Lancer », il n'y a donc rien à différer. |
| `majBoutonLancer()` | Le libellé du bouton « Lancer », réécrit sur place. |

## js/analyse/gestesAnalyse.js

Les gestes de l'onglet Analyse. *1 fonctions, 26 lignes, 0.7 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesAnalyse(act, b)` | — |

## js/table/qrCorps.js

Le corps fini du QR code, et Reed–Solomon. *8 fonctions, 118 lignes, 5.1 Ko.*

| Fonction | Rôle |
|---|---|
| `gfMul(a, b)` | — |
| `gfDiv(a, b)` | — |
| `gfPow(e)` | — |
| `rsGenerateur(n)` | Le polynôme générateur de n mots de correction : ∏ (x − αⁱ), i < n, coefficients du plus haut degré au plus bas. |
| `rsCorrection(donnees, n)` | Les n mots de correction d'un bloc de données. |
| `polyVal(p, x)` | Évaluer un polynôme (degré haut d'abord) en x. |
| `rsDecode(recu, n)` | Corriger un bloc reçu (données puis correction) qui porte n mots de correction : syndromes, Berlekamp–Massey, Chien, Forney. |
| `qrCapacite(v, niveau)` | Le nombre de mots de données d'une version à un niveau. |

| Donnée | Rôle |
|---|---|
| `GF_EXP` | — |
| `QR_BLOCS` | Les blocs de chaque version et niveau de correction : [mots de correction par bloc, blocs du groupe 1, données par bloc du groupe 1, blocs du groupe 2, données par bloc du groupe 2]. |

## js/table/qrMatrice.js

La grille d'un QR code. *8 fonctions, 111 lignes, 4.6 Ko.*

| Fonction | Rôle |
|---|---|
| `qrTaille(v)` | — |
| `qrBitsFormat(niveau, masque)` | Les 15 bits de format d'un niveau et d'un masque (BCH 15,5, masqué). |
| `qrBitsVersion(v)` | Les 18 bits de version (BCH 18,6), à partir de la version 7. |
| `qrGrille(v)` | Une grille vide et le relevé de ses modules fixes : `fixe[y][x]` est vrai là où ni donnée ni correction n'ira. |
| `qrPositionsFormat(n)` | Les positions des 15 bits de format, en deux copies, bit i d'abord. |
| `qrPoseFormat(g, niveau, masque)` | — |
| `qrOrdre(g)` | L'ordre des modules de données : des colonnes de deux, de droite à gauche, en serpentant de bas en haut puis de haut en bas, la colonne de synchronisation sautée. |
| `qrMasque(g, k)` | Appliquer (ou retirer : c'est la même opération) un masque aux modules de données. |

| Donnée | Rôle |
|---|---|
| `QR_ALIGNEMENTS` | — |
| `QR_NIVEAUX` | — |
| `QR_MASQUES` | — |

## js/table/qrEcrit.js

Écrire un QR code. *6 fonctions, 110 lignes, 4.8 Ko.*

| Fonction | Rôle |
|---|---|
| `qrEstAlnum(t)` | — |
| `qrBitsDonnees(texte, v)` | Les bits d'un texte dans une version donnée (la largeur du compte de caractères change à la version 10). |
| `qrMots(bits, v, niveau)` | Les mots de données, complétés, découpés en blocs, suivis de leur correction, entrelacés. |
| `qrPenalite(m)` | La pénalité d'une grille (norme, §7.8.3) : les longues suites, les carrés de quatre, ce qui imite un motif de repérage, le déséquilibre. |
| `qrEcrit(texte, niveau = 'M')` | Écrire un texte en QR. Rend `{n, m, v}` ; lève une erreur au-delà de la version 10. |
| `qrSVG(qr, titre)` | Le SVG d'un QR, avec sa marge de quatre modules. |

| Donnée | Rôle |
|---|---|
| `QR_ALNUM` | — |

## js/table/qrBinarise.js

D'une image de caméra à du noir et du blanc. *3 fonctions, 57 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `qrGris(img)` | La luminance d'une image RGBA (ImageData ou équivalent). |
| `qrBinarise(g, w, h)` | Une image binaire `{w, h, d}`, `d[i]` à 1 pour un pixel sombre. |
| `qrNoir(b, x, y)` | — |

## js/table/qrReperes.js

Trouver un QR code dans une image. *7 fonctions, 119 lignes, 5.3 Ko.*

| Fonction | Rôle |
|---|---|
| `qrProportions(l, rapports)` | Des longueurs sont-elles dans les proportions voulues ? |
| `qrTroisSuites(b, x, y, dx, dy, max)` | Compter, depuis un pixel sombre, la suite sombre, puis claire, puis sombre dans une direction. |
| `qrTraverse(b, x, y, dx, dy, rapports, max)` | Traverser un candidat dans une direction : rend le centre affiné et la taille de module, ou `null`. |
| `qrChercheReperes(b)` | Les centres des carrés de repérage `{x, y, m, n}` (n : détections). |
| `dist(a, b)` | — |
| `qrTriplets(cands)` | Les triplets qui peuvent former le QR, du plus vraisemblable au moins, chacun ordonné haut-gauche, haut-droite, bas-gauche. |
| `qrChercheAlignement(b, px, py, m)` | Chercher le motif d'alignement autour de l'endroit prévu. |

| Donnée | Rôle |
|---|---|
| `QR_REPERE` | — |

## js/table/qrLit.js

Lire un QR code repéré. *10 fonctions, 168 lignes, 7.4 Ko.*

| Fonction | Rôle |
|---|---|
| `qrCarreVersQuad(q)` | L'homographie du carré unité vers un quadrilatère (coins dans l'ordre (0,0), (1,0), (1,1), (0,1)). |
| `qrAdjointe([a11, a21, a31, a12, a22, a32, a13, a23, a33])` | — |
| `qrCompose(a, o)` | — |
| `qrApplique(t, x, y)` | — |
| `qrEchantillonne(b, t, n, m)` | Échantillonner une grille de n modules : chaque module au vote de neuf points autour de son centre. |
| `qrLitFormat(m, n)` | Le format lu sur la grille : le niveau et le masque dont les 15 bits sont les plus proches de l'une des deux copies (trois erreurs au plus). |
| `qrSegments(mots, v)` | Les segments d'un flux de données : numérique, alphanumérique, octets. |
| `qrLitGrille(m, v)` | Lire une grille échantillonnée de version v. |
| `lisQR(img)` | Lire le premier QR d'une image RGBA. Rend le texte, ou `null`. |
| `qrLitTriplet(b, t)` | Lire le QR que désigne un triplet. La taille d'un module, mesurée sur les carrés de repérage, sort trop grande d'une image floue ou tournée — d'une bonne dizaine de pour cent : on essaie… |

## js/table/camera.js

Lire un QR code avec la caméra. *5 fonctions, 82 lignes, 3.2 Ko.*

| Fonction | Rôle |
|---|---|
| `ouvreCamera(video)` | Ouvrir la caméra dans un élément vidéo de la page. |
| `fermeCamera()` | — |
| `detecteurNatif()` | Le détecteur du navigateur, s'il sait lire les QR. |
| `lisImage(video)` | Lire une image de la vidéo : le texte du QR, ou `null`. |
| `scanne(video, accepte)` | Lire en boucle jusqu'à un QR qu'accepte `accepte(texte)`, ou l'arrêt. |

| Donnée | Rôle |
|---|---|
| `CAMERA` | — |

## js/table/liaisonCode.js

Ce que les deux QR codes transportent, au plus court. *10 fonctions, 127 lignes, 5.4 Ko.*

| Fonction | Rôle |
|---|---|
| `ecrivain()` | — |
| `lecteur(o)` | — |
| `empaquette(d)` | Empaqueter les champs d'une description : drapeaux, jeton du siège, ufrag, pwd, empreinte, candidats (4 : IPv4, 6 : IPv6, 1 : nom mDNS). |
| `depaquette(o)` | — |
| `base64url(o)` | — |
| `deBase64url(s)` | — |
| `base45(o)` | Base45 (RFC 9285) : deux octets en trois signes alphanumériques. |
| `deBase45(s)` | — |
| `codeATaper(o)` | — |
| `deCodeATaper(txt, longueur)` | — |

| Donnée | Rôle |
|---|---|
| `B64` | — |
| `B32` | Le code à taper : base32 sans voyelles ambiguës, par groupes de quatre, chaque groupe suivi d'un signe de contrôle pour dire où l'on s'est trompé plutôt que « code faux ». |

## js/table/liaisonSdp.js

Lire une description WebRTC, en rebâtir une. *5 fonctions, 75 lignes, 3.7 Ko.*

| Fonction | Rôle |
|---|---|
| `lisSdpLocal(sdp)` | Les champs d'une description locale : ufrag, pwd, empreinte, rôle DTLS, et les candidats utilisables sur un réseau local. |
| `choisitCandidats(tous)` | Les candidats qu'on garde : IPv4 de réseau local d'abord, puis noms mDNS, puis IPv6 globale ; jamais 169.254 ni fe80. |
| `ipv6Octets(a)` | — |
| `adresseCandidat(c)` | — |
| `sdpDistant(d)` | Rebâtir une description distante. `d.setup` : actpass pour une offre, le rôle que l'autre a vraiment pris pour une réponse. |

## js/table/liaison.js

Deux navigateurs reliés sans serveur. *7 fonctions, 114 lignes, 5 Ko.*

| Fonction | Rôle |
|---|---|
| `nouvelleConnexion()` | — |
| `collecteFinie(pc, ms = 2000)` | Attendre la fin de la collecte des candidats, deux secondes au plus : sans serveur il n'y a que des candidats locaux, qui viennent en un instant. |
| `creeOffre(jeton)` | L'hôte : une offre, et ce qu'il faut en mettre dans le QR. |
| `repondOffre(offre)` | L'invité : répondre à une offre lue dans un QR. |
| `appliqueReponse(pc, rep)` | L'hôte : appliquer la réponse d'un invité. |
| `canal(c, surMessage, surEtat)` | Un canal de messages au-dessus du canal de données : envoyer, recevoir, savoir si l'autre est encore là. |
| `jetonNeuf()` | Un jeton de siège, tiré au sort : il dit à l'hôte quelle réponse va avec quel siège, et permet à un invité de reprendre sa place. |

| Donnée | Rôle |
|---|---|
| `MORCEAU` | — |

## js/table/tableHote.js

La partie que ce navigateur héberge. *20 fonctions, 270 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `pauseApres(q, r, s, etapeChangee)` | Combien attendre après une réponse, pour qu'un humain suive : longtemps après le geste d'un automate (un sort lancé, une attaque), un peu à chaque étape montrée dans la barre des phases,… |
| `montrePile(q)` | Un objet va se résoudre : on le montre, avec ses flèches, le temps qu'on le lise — plus longtemps celui d'un adversaire que le sien. |
| `montreCombat(q)` | Les blessures de combat vont tomber : on montre d'abord qui frappe qui, un instant, puis on laisse aux coups le temps de porter avant que la partie reprenne (js/table/tableCoups.js). |
| `attendreOuSuite(ms)` | Attendre, sauf si le joueur dit « Continuer » (`tSuite`). |
| `vueTable(j)` | La vue d'un joueur, et qui la partie attend : celui qui a la priorité. |
| `attendre(ms)` | — |
| `signePublic(P)` | Ce qu'un humain verrait changer : la pile, le champ, les points de vie. |
| `siegeDeSource(s)` | Le siège moteur d'une source choisie au salon : un deck de l'atelier, ou les fiches reçues d'un invité. |
| `reglageMana(mode)` | Le paiement du mana d'un siège au départ : les sièges humains peuvent en changer en cours de partie ; le mien commence selon le réglage du menu, un invité à l'automatique. |
| `commenceTable()` | Commencer la partie que le salon décrit. Les cartes que personne ne connaît encore sont demandées à Scryfall avant. |
| `reponseAutomate(P, q, s)` | La réponse d'un automate. Un siège confié à l'automate qui payait son mana à la main revient d'abord au paiement automatique, par la réponse que le moteur offre pour cela : l'automate… |
| `boucleTable()` | La boucle d'aiguillage. Elle s'arrête quand un humain doit répondre, et reprend à sa réponse (`recoitReponse()`). |
| `poseQuestion(q)` | Porter une question à son siège : l'interface de cet appareil, ou l'appareil de l'invité. |
| `recoitReponse(j, n, r)` | Une réponse arrive, de cet appareil ou d'un invité. |
| `declareCombat(q)` | Des attaquants ou des bloqueurs déclarés : peints sur-le-champ, sans attendre le repeint groupé. |
| `diffuseVues(tout)` | Repeindre la table de cet appareil et envoyer leur vue aux invités, au plus une fois tous les cent millisecondes. |
| `journalTable()` | Le journal de la partie hébergée, ligne par ligne. |
| `majArretsTable()` | Les arrêts du siège local ont changé : la partie en cours les suit. |
| `passeJusquaMonTour(j)` | « Passer jusqu'à mon tour » : retenu sur le siège, il tombe au début de son prochain tour. |
| `quitteTable()` | — |

| Donnée | Rôle |
|---|---|
| `TABLE` | — |
| `VITESSES` | Les vitesses de la table, réglées au menu (`S.table.vitesse`). |

## js/interface/visuels.js

Le visuel de chaque face, par son nom. *12 fonctions, 143 lignes, 7.3 Ko.*

| Fonction | Rôle |
|---|---|
| `cleVisuel(nom)` | — |
| `artDe(u)` | L'illustration seule, sur le même chemin du CDN de Scryfall. |
| `noteVisuel(nom, u, fam)` | — |
| `familleVisuel(nom, faces)` | Les clés d'une carte entière : son nom, et chacune de ses faces. |
| `noteFaces(nom, recto, verso)` | Les faces d'un nom complet et leurs images : le recto prête la sienne au nom entier et aux faces qui n'en ont pas (cartes scindées, aventures). |
| `facesLocales(nom)` | Ce que l'atelier ou l'archive sait d'un nom, sans réseau. |
| `noteScryfall(sc)` | Une réponse de Scryfall, versée face par face. |
| `resousVisuels(noms)` | Les noms dont on n'a encore aucun visuel : l'atelier et l'archive d'abord, Scryfall pour le reste. |
| `requeteJeton(j)` | La requête d'un jeton : son nom exact, sa couleur, sa force et son endurance quand elles sont fixes. |
| `resousJetons(jetons)` | Les jetons et les emblèmes, un par un : le plus récent qui répond à la requête, puis, à défaut, n'importe quel jeton de ce nom. |
| `jetonsDeFiche(f)` | — |
| `lisJetonsDeFiche(f)` | — |

| Donnée | Rôle |
|---|---|
| `VISUELS` | `index` : nom normalisé d'une face → {n: adresse « normal », fam: les clés de toutes les faces de sa carte, vu: date}. |
| `JETONS_FICHES` | Les jetons et les emblèmes qu'une fiche peut faire naître : les scripts de jetons joints à son script Forge, et les emblèmes que celui-ci nomme (« Name$ Emblem - Karn, Living Legacy »). |

## js/interface/visuelsLocaux.js

Les visuels gardés sur l'appareil, et chargés d'avance. *12 fonctions, 167 lignes, 7.5 Ko.*

| Fonction | Rôle |
|---|---|
| `chargeVisuels()` | Relire l'index, une seule fois : deux appels pressés attendent la même lecture. |
| `sauveVisuels()` | — |
| `visuelLocal(nom, v)` | L'image gardée d'une face, si elle est déjà relue : 'n' le grand format, 'a' l'illustration. |
| `relisVisuels(cles)` | Relire les images gardées de ces faces, et en faire des adresses que la page peut montrer. |
| `telechargeVisuels(cles)` | Télécharger ce qui manque, quatre à la fois : le CDN de Scryfall n'a pas la limite de son API. |
| `clesDeNom(nom)` | Les faces qu'un nom recouvre, une fois l'index rempli : le deck dit « Delver of Secrets », la table montrera aussi « Insectile Aberration ». |
| `prechargeVisuels(noms, jetons = [], partie = false)` | Résoudre, relire, télécharger : tout ce que ces noms et ces jetons montreront. |
| `nomsDesDecks()` | Les noms de tous ses decks, les externes compris, commandants et réserves avec — le deck ouvert aussi, que l'atelier tient à part. |
| `planifieVisuelsDecks(ms = 12000)` | — |
| `oublieVisuels(gardes)` | Oublier les faces sorties de tous les decks et qu'aucune partie n'a montrées depuis un mois. |
| `visuelsDePartie(sources)` | Ce qu'une partie montrera : les cartes et commandants de chaque siège, et les jetons et emblèmes qu'ils savent créer. |
| `prechargeVisuelsTable(sources)` | Au début d'une partie, sans la retenir : ce qui est déjà gardé se relit tout de suite, le reste arrive pendant les premiers tours. |

| Donnée | Rôle |
|---|---|
| `IDB_VISUELS` | — |
| `VISUELS_OUBLI` | — |
| `visuelsEcriture` | — |
| `visuelsDecksMinuterie` | Les visuels de ses decks, au calme : quelques secondes après le démarrage ou après qu'un deck a changé, une seule tournée à la fois. |

## js/cartes/cartesFr.js

Les cartes en français : nom, type et texte imprimés. *15 fonctions, 193 lignes, 8.8 Ko.*

| Fonction | Rôle |
|---|---|
| `chargeTraductions()` | — |
| `sauveTraductions()` | — |
| `noteTraduction(sc, nom)` | Une impression française, versée face par face. |
| `resousTraductions(noms)` | Les noms qu'on ne sait pas encore traduire, un par un. |
| `traduitCartes(noms)` | La tournée : en français seulement, une à la fois, et l'écran repeint quand elle a appris quelque chose. |
| `repeintTraductions()` | — |
| `traductionFr(nom, face)` | La traduction d'une carte, ou d'une de ses faces (`face` : 0 ou 1). |
| `nomAffiche(nom)` | Le nom à montrer : le français si on le connaît, l'anglais sinon. |
| `titreNomAnglais(nom)` | L'infobulle d'un nom traduit : le nom anglais, qu'on cherche ailleurs. |
| `typeAffiche(nom, type)` | — |
| `texteAffiche(nom, texte, face)` | — |
| `surcoucheActive(ctx)` | La surcouche est-elle posée ? À la table, le réglage de la partie prime (`S.table.surcouche`), tant qu'il n'a pas été fait elle suit celui de l'atelier. |
| `basculeSurcouche(ctx, valeur)` | Poser ou retirer la surcouche, là où l'on se trouve : la partie en cours à la table, l'atelier ailleurs. |
| `surcoucheFr(nom, face, ctx)` | La surcouche posée sur la zone de texte du visuel. |
| `boutonSurcouche(nom, face, ctx)` | Le petit bouton à côté de la carte : traduite ou originale. |

| Donnée | Rôle |
|---|---|
| `IDB_TRADUCTIONS` | — |
| `TRADUCTIONS_FR` | — |
| `traductionsEcriture` | Écrire au plus une fois toutes les deux secondes : une tournée en range des dizaines d'affilée. |
| `NOMS_SPECIAUX` | Les noms que le moteur donne lui-même à ce qui n'est pas une carte. |

## js/table/tableImages.js

Le visuel d'une carte, à la table. *3 fonctions, 51 lignes, 2.4 Ko.*

| Fonction | Rôle |
|---|---|
| `imageCarte(nom, version = 'normal')` | L'adresse du visuel d'une carte : `normal` pour la carte entière, `art_crop` pour l'illustration seule. |
| `demandeImage(nom)` | — |
| `chercheImagesTable()` | Les noms en attente, d'un seul coup : l'index les range face par face, et ce qui est trouvé se télécharge pour la prochaine fois. |

| Donnée | Rôle |
|---|---|
| `IMAGES_ATTENTE` | — |
| `IMAGES_DEMANDEES` | — |
| `imagesMinuterie` | — |

## js/table/tableMotsCles.js

Les mots-clés d'un permanent, d'un coup d'œil. *7 fonctions, 81 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `nomMot(m)` | Le nom d'un mot-clé : ceux que l'analyse connaît déjà, ou les siens. |
| `motsDeTable(o)` | Les mots-clés qu'un permanent a en ce moment, dans l'ordre du ruban. |
| `motGagne(o, m)` | — |
| `iconeMot(m)` | — |
| `motsHTML(o, max = MOTS_MAX)` | Le ruban d'icônes d'une carte. Il tient en `max` cases : s'il en faut davantage, la dernière dit combien il en reste. |
| `motsEnClair(o)` | Les mêmes en toutes lettres, pour qui écoute l'écran au lieu de le voir. |
| `motsLoupeHTML(o)` | Dans la loupe : chaque icône à côté de son nom. |

| Donnée | Rôle |
|---|---|
| `BOUCLIER` | — |
| `MOTS_TABLE` | Dans l'ordre où ils comptent : ce qui passe, ce qui tue, ce qui survit, puis le reste. |
| `MOTS_MAX` | — |

## js/table/tableCartes.js

Une carte posée sur la table. *12 fonctions, 135 lignes, 8.1 Ko.*

| Fonction | Rôle |
|---|---|
| `teinteCarte(f)` | La couleur du cadre d'une carte : celle des symboles de son coût. |
| `estNombre(x)` | — |
| `forceHTML(o, f)` | Force et endurance du moment, comparées à celles imprimées : plus fortes en vert, plus faibles en rouge ; l'endurance qui reste, une fois les blessures ôtées. |
| `marqueursHTML(o)` | Les marqueurs d'un permanent, la loyauté à part. |
| `etatsHTML(o)` | — |
| `tuile(o, v, opts = {})` | Une carte de la table. `o` est un objet de la vue — permanent, carte d'une zone, élément de la pile — ou une option de question ({id, nom}). `opts` : mode ('carte' ou 'vignette'), act et… |
| `regroupe(objs, designes)` | Un permanent est seul quand il a quelque chose à dire : un marqueur, une blessure, un blocage, une question ou un objet de la pile qui le désigne (`designes`, de marquesPile()). |
| `suiteTuiles(objs, v, opts = {})` | Une suite de permanents : chacun suivi de ce qui lui est attaché (aura, équipement), qui dépasse derrière lui. |
| `estTerrain(o)` | — |
| `estFront(o)` | — |
| `rangsDe(J, v)` | Le champ d'un joueur, rangé comme sur une vraie table : créatures et planeswalkers devant ; terrains, artefacts et enchantements derrière. |
| `rangee(cle, html, classe = '')` | Une rangée qui défile seule ; sa position survit aux repeints. |

| Donnée | Rôle |
|---|---|
| `NOMS_MARQUEURS` | — |
| `MARQUEURS_COURTS` | Sur la carte, la place manque : le nom entier reste à la loupe. |

## js/table/tableJoueurs.js

Ce qu'on sait d'un joueur, d'un coup d'œil. *6 fonctions, 78 lignes, 5.3 Ko.*

| Fonction | Rôle |
|---|---|
| `reserveHTML(J)` | Le mana qu'un joueur a en réserve, en symboles. |
| `degatsParCommandant(J, v)` | Les dégâts de commandant reçus, le plus menaçant d'abord, chacun avec le joueur dont il vient — ou le commandant, si ce joueur en a deux. |
| `lignesCmdHTML(J, v)` | Sous le cartouche, et seulement s'il y en a : de qui viennent les dégâts de commandant. |
| `compteursHTML(J)` | Les compteurs d'un joueur : un toucher les écrit en toutes lettres (js/table/tablePanneau.js). |
| `cartouche(J, v, classe = '')` | Le cartouche d'un joueur. Toucher son nom le désigne quand une question attend un joueur pour cible, et ouvre sinon son panneau. |
| `zoneHTML(v)` | Le cimetière ou l'exil d'un joueur, déplié en cartes entières. |

| Donnée | Rôle |
|---|---|
| `NOMS_ZONES` | — |

## js/table/tableDispositions.js

Trois façons de disposer la table. *14 fonctions, 142 lignes, 7.4 Ko.*

| Fonction | Rôle |
|---|---|
| `dispositionTable()` | — |
| `adversairesDe(v)` | Les adversaires, dans l'ordre où ils jouent après soi. |
| `champDeuxRangs(J, v, cle)` | Le champ d'un joueur sur deux rangées de cartes entières. |
| `couloir(J, v)` | Un couloir : le cartouche, puis une seule rangée de vignettes — créatures, autres permanents, terrains. |
| `areneAdversaires(v)` | — |
| `cartoucheTour(J, v)` | Un adversaire replié : ses menaces en miniatures, et ce qu'une question désigne chez lui ; le reste en nombres. |
| `adversairesTableHTML(v)` | La région des adversaires, selon la disposition. |
| `moiHTML(v)` | Son propre champ. |
| `mainHTML(v)` | La main, en éventail : chaque carte tourne de quelques degrés autour du centre — son corps tourne, pas elle, pour que sa mesure reste juste quand elle voyage (js/table/tableMouvements.js). |
| `montrePage(k)` | Un onglet de l'Arène touché : la page de cet adversaire. |
| `marqueOnglet(k)` | — |
| `suisActif(v)` | L'Arène suit le joueur actif : à chaque tour d'un adversaire, sa page. |
| `appliquePage()` | Une page à montrer : celle du joueur actif, ou celle qu'on regardait quand les pages viennent d'être recréées (retour d'une autre disposition). |
| `defileTable(ev)` | Un défilement dans la table. Celui des pages de l'Arène tient l'onglet à jour sans repeindre. |

| Donnée | Rôle |
|---|---|
| `DISPOSITIONS` | — |

## js/table/tableLoupe.js

Voir une carte en grand. *14 fonctions, 173 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `appuiDebut(ev)` | Un doigt se pose : s'il reste sur la carte, elle s'ouvre en grand. |
| `isoleLiens(id)` | Ne plus montrer que les traits d'une carte, ou de nouveau tous. |
| `appuiBouge(ev)` | Le doigt glisse : c'est un défilement, pas un appui. |
| `appuiAnnule()` | — |
| `appuiFin()` | Le doigt se lève après un appui long : le clic qui suit est avalé. |
| `clicAvale()` | — |
| `loupeContextuelle(ev)` | Le menu contextuel sur une carte : la loupe à sa place. |
| `ouvreLoupe(id)` | — |
| `objetVisible(id)` | Un objet visible, où qu'il soit : champ, main, pile, zones publiques, options de la question. |
| `etatEnMots(o, v)` | Ce que la partie a fait à un permanent, en mots. |
| `texteOracleHTML(txt)` | Les symboles d'un texte d'oracle, en pastilles. |
| `actionsLoupe(id)` | Ce qu'on peut faire de la carte maintenant, en boutons. |
| `blocagesLoupe(q, id)` | Une créature qui peut bloquer : un bouton par attaquant qu'elle peut bloquer, et de quoi défaire le blocage posé. |
| `loupeHTML(v)` | — |

| Donnée | Rôle |
|---|---|
| `ID_CONTEXTE` | L'identifiant de la carte du contexte d'une question : jamais celui d'un objet de la partie. |
| `APPUI` | — |
| `APPUI_MS` | — |

## js/table/tablePhases.js

Où en est le tour, et qui a la main. *2 fonctions, 46 lignes, 3.1 Ko.*

| Fonction | Rôle |
|---|---|
| `phasesPointsHTML(v)` | Les phases en points, pour la ligne de front (js/table/tableFront.js) : celle en cours s'allonge, et l'étape exacte s'écrit en entier à côté. |
| `etapeHTML(v)` | La ligne du haut : le tour, le joueur actif, et qui a la priorité. |

| Donnée | Rôle |
|---|---|
| `PHASES_TOUR` | Les points de la ligne : un nom court, et le nom complet de chaque étape qu'elle couvre. |
| `PHASE_DE` | L'étape du moteur → la case de la barre. Le dégagement et le nettoyage, où personne ne reçoit la priorité, ne retiennent pas la table. |

## js/table/tablePanneau.js

Ce que disent les petits nombres, en mots. *7 fonctions, 70 lignes, 4 Ko.*

| Fonction | Rôle |
|---|---|
| `ouvrePanneau(quoi)` | — |
| `lignePanneau(nom, valeur, note = '')` | Une ligne du panneau : ce que c'est, combien, et une précision. |
| `ligneSeuil(nom, n, seuil, note)` | Un total qui fait perdre la partie à partir d'un seuil : la jauge montre ce qu'il en reste, le nombre le dit. |
| `ligneZone(J, z, n)` | Une zone publique, qu'un toucher déplie en cartes. |
| `panneauJoueur(J, v)` | Tout ce qu'on sait d'un joueur. |
| `panneauEtapes(v)` | Les étapes d'un tour, dans l'ordre, celle en cours marquée. |
| `panneauHTML(v)` | — |

## js/table/tableLiens.js

Qui vise qui, qui attaque qui, qui bloque qui. *11 fonctions, 129 lignes, 6.8 Ko.*

| Fonction | Rôle |
|---|---|
| `campLien(it, ref, v)` | De quel camp est ce lien : `mien`, un de mes objets ; `contre`, celui d'un autre qui me vise ou vise une de mes cartes ; `autrui`, le reste. |
| `marquesPile(v)` | Les ids que la pile désigne, pour allumer les cartes : celles qui s'activent, celles qui sont visées — l'objet qu'on résout compris —, et parmi elles les miennes qu'un autre vise. |
| `liensPile(v)` | Les liens de la pile, d'après la vue seule, et le tunnel pour savoir lequel on regarde. |
| `defenseurRef(d)` | — |
| `combatTable(v)` | Le combat tel qu'on doit le voir : chaque attaque et ce qu'elle vise, chaque blocage, et les attaquants arrêtés. |
| `cibleSurTable(v)` | La question de cibles qui se joue sur la table : au moins une réponse est un joueur, ou un permanent du champ. |
| `ciblesChez(j, v)` | Combien de cibles possibles chez ce joueur, lui compris : ce que son onglet annonce quand il est sur une autre page de l'Arène. |
| `liensCiblage()` | Les cibles déjà choisies, reliées à la carte qui les vise : quand il en faut plusieurs, on voit ce qu'on désigne avant de valider. |
| `estReliee(id, v)` | Cette carte est-elle au bout d'un trait ? |
| `liensEnMots(o, v)` | Qui cette carte attaque, bloque ou vise, et qui s'en prend à elle : les traits qu'elle porte, une ligne chacun. |
| `liensLoupeHTML(o, v)` | — |

## js/table/tableFleches.js

Ce qui vise quoi : les liens d'or, et les traits gardés. *11 fonctions, 170 lignes, 9.2 Ko.*

| Fonction | Rôle |
|---|---|
| `rectVisible(el)` | Le rectangle d'un élément, s'il se voit : ni hors de l'écran, ni caché par le bord d'une rangée qui défile. |
| `ancreDe(ref, v)` | L'élément visible qui représente une référence : la carte, sinon le cartouche ou l'onglet de son joueur. |
| `f1(x)` | — |
| `tourDe(E, rr, px, py)` | Le tour d'un rectangle arrondi, dans le sens des aiguilles, en partant du point de son bord où le lien arrive et en y revenant. |
| `cheminLien(a, b, marge, rang, pilule)` | Un lien d'or : de l'objet de la pile `a` jusqu'au bord de `b`, élargi de `marge` — un deuxième lien vers la même carte l'entoure d'un peu plus loin —, puis le tour de `b`. |
| `cleRefTrait(r)` | — |
| `traitGarde(cle, calque, corps, vus)` | Le trait de cette clé, gardé du tracé d'avant ou créé sur son calque ; `neuf` vaut tant qu'il vit : il paraît d'un geste, une seule fois. |
| `traceLiens(calque, v, vus)` | — |
| `traceFleches()` | — |
| `planifieFleches()` | — |
| `suisFleches(ms)` | — |

| Donnée | Rôle |
|---|---|
| `MARQUES_FLECHES` | — |
| `TRAITS` | Les traits tracés, par ce qu'ils relient : ils survivent aux repeints. |
| `CORPS_LIEN` | Un lien d'or. Les chemins lisses reçoivent le tracé ; les éclairs se tordent à part (js/table/tableEclairs.js). |
| `flechesPrevues` | Un défilement ou un changement de taille : un seul tracé par image. |
| `flechesJusqua` | Pendant qu'une carte glisse — le tunnel qui change de cran, une carte qui voyage —, les liens la suivent image par image. |

## js/table/tableFaisceaux.js

Les flèches du combat, réunies. *7 fonctions, 116 lignes, 6.6 Ko.*

| Fonction | Rôle |
|---|---|
| `centreBoite(r)` | — |
| `bordVers(r, p, air = 2)` | Le point du bord d'une boîte qui regarde vers `p`, avec un peu d'air. |
| `faisceauxTable(v)` | Les attaques, réunies par cible, et les blocages. |
| `noeudFaisceau(g, T, front)` | Où les branches se rejoignent : près de la cible, sur la ligne qui y mène depuis le milieu des attaquants — mais jamais sur la ligne de front. |
| `geometrieFaisceau(boites, b, front)` | Les tracés d'un faisceau : ses branches, son tronc, et la place du nombre. |
| `poseFaisceau(g, geo, n)` | — |
| `traceCombat(calque, v, vus)` | Tracer le combat : chaque trait garde son nœud d'un tracé à l'autre. |

| Donnée | Rôle |
|---|---|
| `RECUL_NOEUD` | Le nœud d'un faisceau se tient à cette distance de la cible, au plus. |
| `ECU_BLOCAGE` | — |
| `CORPS_FAISCEAU` | Une flèche du combat, prête à recevoir ses tracés. |

## js/table/tableAttaque.js

Attaquer en tirant une créature vers sa cible. *6 fonctions, 93 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `attaqueDebut(ev)` | — |
| `ciblesAttaque(q)` | Les éléments où l'on peut lâcher la créature, défenseur par défenseur. |
| `defenseurSous(ev, q)` | Le défenseur sous le doigt : le planeswalker avant le camp qui l'entoure. |
| `attaqueBouge(ev)` | — |
| `attaqueFin(ev)` | — |
| `attaqueNettoie()` | — |

| Donnée | Rôle |
|---|---|
| `ATTAQUE` | — |

## js/table/tableEclairs.js

Les liens d'or, en arcs électriques. *8 fonctions, 136 lignes, 6.5 Ko.*

| Fonction | Rôle |
|---|---|
| `styleLiens()` | — |
| `lienVif(t)` | Ce lien crépite-t-il en ce moment ? |
| `classeVif(t)` | — |
| `eclairBase(t, d)` | Le trajet lisse relevé en points serrés, seulement s'il a changé : la lueur, qui ne porte pas de pathLength, se mesure en vraie longueur. |
| `zebre(pts, amp, iTour)` | Un éclair le long des points : chaque coude s'écarte au hasard de la normale, d'autant moins qu'il est près du départ — l'arc jaillit de la carte de la pile, il ne la frôle pas — et… |
| `ramifications(coudes, iTour)` | Deux ou trois ramifications : de courts zigzags qui partent d'un coude de l'éclair et meurent dans le vide, d'un côté ou de l'autre. |
| `zebreLien(t)` | Retord un lien : ses deux éclairs, ses ramifications. |
| `crepiteEclairs()` | — |

| Donnée | Rôle |
|---|---|
| `LIENS_TABLE` | — |
| `CLAQUE_MS` | Le temps que dure le claquement d'un lien qui vient de naître. |
| `PAS_ECLAIR` | L'écart entre deux coudes de l'éclair, en pixels du trajet. |
| `LUEURS_ECLAIR` | Les flous du calque d'or : le rayonnement de l'éclair, et le voile du trajet lisse — tous deux du même or que le halo des cartes. |
| `crepitement` | Le crépitement : tant que la table est ouverte et qu'un lien y est vif, chaque éclair vif se retord — les autres se calment —, à un rythme un peu irrégulier pour ne pas battre comme une… |

## js/table/tableBilanCourbe.js

La courbe de vie du bilan. *7 fonctions, 97 lignes, 6.4 Ko.*

| Fonction | Rôle |
|---|---|
| `vieBilan(b, j)` | La vie d'un joueur, du départ au tour où il quitte la partie. |
| `tourBilan(v)` | Le tour que la légende détaille : celui qu'on a touché, ou le dernier. |
| `etagesTournants(moments, x)` | Les numéros des tournants, au-dessus de la courbe. |
| `courbeVieHTML(v, joueurs, moments, format)` | La courbe de vie, dans un de ses deux formats ; une croix où un joueur sort. |
| `traitJoueur(i)` | Le trait d'un joueur, tel que la courbe le dessine. |
| `legendeVieHTML(v, joueurs)` | La légende, qui dit aussi la vie de chacun au tour choisi, et de quoi passer d'un tour à l'autre sans viser la courbe. |
| `regleTourBilan(k)` | Choisir un tour : le repeint garde le défilement (`data-defile`), et l'on rend au clavier la flèche qu'il vient de presser. |

| Donnée | Rôle |
|---|---|
| `FORMATS_COURBE` | — |

## js/table/tableBilan.js

Le bilan d'une partie finie. *8 fonctions, 95 lignes, 6.3 Ko.*

| Fonction | Rôle |
|---|---|
| `ouvreBilan(oui)` | — |
| `ordreBilan(v)` | Les joueurs dans l'ordre de lecture : soi d'abord, puis l'ordre du tour. |
| `tournantsBilan(v)` | Les moments qui ont fait tourner la partie : chaque joueur éliminé, les plus grosses pertes de vie d'un seul tour, les tours où la table a perdu le plus de créatures. |
| `tournantHTML(m, v, i)` | Un tournant, sous le numéro qu'il porte sur la courbe. |
| `tableVieHTML(v, joueurs)` | Les valeurs de la courbe en tableau, un tour par ligne ; replié, car il compte autant de lignes que la partie a de tours. |
| `mesureBilan(nom, valeur, part)` | Une mesure d'un joueur : son nom, sa valeur, et une barre qui la compare aux autres — ou, pour le mana, à ce qu'il aurait pu dépenser. |
| `joueursBilanHTML(v, joueurs)` | La fiche de chaque joueur : ce qu'il a infligé, reçu, lancé et payé, et la carte qui a le plus frappé pour lui. |
| `bilanHTML(v)` | — |

| Donnée | Rôle |
|---|---|
| `BILAN_CHUTES` | — |

## js/table/tableRendu.js

La table, peinte depuis une vue. *11 fonctions, 181 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `charpentePartie()` | La charpente de la partie : des régions vides, et les boutons qui ne changent jamais. |
| `releveDefile(el)` | La position de chaque rangée qui défile, avant un repeint. |
| `restaureDefile(el, m)` | — |
| `peinsRegions(el, regions, charpente)` | Peindre les régions qui ont changé, et elles seules. |
| `journalTableLignes()` | Les dernières lignes du journal, qui disent ce que les autres ont fait. |
| `filHTML()` | La dernière, lue au centre de la ligne de front (js/table/tableFront.js) : un toucher ouvre le journal entier. |
| `menuHTML()` | Le menu de la table : la disposition, les arrêts, quitter. |
| `resultatFin(v)` | Comment la partie s'est finie, en une phrase. |
| `finHTML(v)` | — |
| `regionsPartie(v)` | — |
| `renduTable()` | Peindre la table, si elle est ouverte. |

| Donnée | Rôle |
|---|---|
| `REPEINT` | Ce qui a été peint : la charpente, et le HTML de chaque région. |

## js/table/tableQuestions.js

Répondre à une question du moteur, à la main. *14 fonctions, 170 lignes, 9.7 Ko.*

| Fonction | Rôle |
|---|---|
| `selDe(q)` | La sélection en cours, propre à la question affichée. |
| `etatChoix(id)` | L'état d'une carte vis-à-vis de la question : choisissable, choisie, ou rien. |
| `etatJoueur(j)` | — |
| `repondsTable(r)` | Envoyer une réponse : au moteur sur l'hôte, à l'hôte depuis un invité. |
| `basculeChoix(q, s, i)` | — |
| `clicCarte(id)` | Un toucher sur une carte de la table : la lever s'il n'y a qu'une façon de la jouer (js/table/tableLever.js), la choisir si la question l'attend ; sinon la voir en grand, avec ce qu'on… |
| `clicJoueur(j)` | — |
| `valideTable()` | « Valider » : la sélection en cours, sous la forme que le moteur attend. |
| `bornes(q)` | — |
| `chipsChoix(q, s, v)` | Les choix d'une question à cases : une carte se montre par son visuel, un joueur ou un mot par un bouton. |
| `contexteQuestionHTML(q, v)` | À quoi se rapporte une question de choix : la carte, en image, et ce qu'elle fait. |
| `titreOui(q)` | Une question « oui / non » trop vague (« Le faire ? ») se précise par la carte dont il s'agit. |
| `questionHTML(q, v)` | Le bandeau de la question. |
| `questionCorpsHTML(q, v)` | L'attente, la résolution, la priorité et le combat n'ont plus de bandeau : le bouton de tour les porte. |

| Donnée | Rôle |
|---|---|
| `TITRES_Q` | — |

## js/table/tableCombat.js

Attaquer et bloquer, au doigt. *4 fonctions, 49 lignes, 2.1 Ko.*

| Fonction | Rôle |
|---|---|
| `etatCombatTable(q, s, id)` | — |
| `clicCombat(q, s, id)` | Un toucher pendant un combat. Rend vrai s'il a servi : celui d'une attaque seulement, un blocage se fait au glissé. |
| `menacesSeules(q, s)` | Les menaces bloquées par une seule créature : le moteur effacerait ce blocage en silence, on le dit avant qu'on valide. |
| `attaqueTous()` | — |

## js/table/tableBloque.js

Bloquer en glissant une créature sur son attaquant. *9 fonctions, 129 lignes, 5.5 Ko.*

| Fonction | Rôle |
|---|---|
| `bloqueDebut(ev)` | Un doigt ou un bouton se pose sur l'une de ses créatures qui peut bloquer. |
| `bloqueFantome(el)` | La carte qui suit le pointeur : la copie de celle qu'on tient. |
| `bloqueCommence(q)` | Le glissé commence vraiment : les attaquants que cette créature peut bloquer s'allument. |
| `bloqueBouge(ev)` | Le pointeur bouge : la copie le suit, la cible sous lui s'intensifie. |
| `bloqueCibleSous(ev)` | L'attaquant que cette créature peut bloquer, sous le pointeur, ou rien. |
| `bloqueFin(ev)` | Le pointeur se lève : déposé sur un attaquant, c'est un blocage ; ailleurs, le blocage ne se fait pas — et l'on dit pourquoi si la cible existait mais ne pouvait pas être bloquée. |
| `bloqueNettoie()` | — |
| `bloqueAvale()` | Le clic qui suit un glissé est avalé. |
| `posePaire(q, bi, ai)` | Un blocage posé : cette créature bloque cet attaquant, et plus rien d'autre. |

| Donnée | Rôle |
|---|---|
| `BLOQUE` | — |
| `BLOQUE_SEUIL` | — |

## js/table/tableFront.js

La ligne de front et le bouton de tour. *8 fonctions, 135 lignes, 8.1 Ko.*

| Fonction | Rôle |
|---|---|
| `verbeAction(a)` | Le verbe d'une action de priorité, assez court pour un bouton rond. |
| `cibleTexte(it)` | — |
| `actionTour(v)` | Ce que ferait le bouton de tour maintenant : son libellé, la phrase qui le précise, et s'il agit. |
| `faitTour()` | Le bouton de tour touché. |
| `actionsHorsTable(q, v)` | Ce qu'aucune carte visible ne porte — un flashback depuis le cimetière, une carte en exil — se touche en puce, au-dessus du bouton. |
| `pucesHTML(v)` | — |
| `boutonTourHTML(a)` | Le bouton rond. Pendant la pause d'une résolution, un anneau se remplit le temps qu'elle dure : le toucher la coupe. |
| `frontHTML(v)` | La ligne de front. Au centre, la place du tunnel de la pile : il n'est pas écrit ici, mais remis après chaque peinture (js/table/tablePile.js), pour que ses cartes glissent d'un cran à… |

| Donnée | Rôle |
|---|---|
| `PASSER_VERS` | Le libellé de « passer », pile vide, pendant son propre tour : l'étape vers laquelle on part. |
| `PHRASE_PASSER` | — |

## js/table/tablePile.js

La pile en profondeur. *15 fonctions, 219 lignes, 10 Ko.*

| Fonction | Rôle |
|---|---|
| `tunnelPile()` | L'état du tunnel, propre à cet appareil et oublié en quittant la table : le nœud, l'objet regardé (`focus`, fractionnaire pendant un glissé), le premier objet de la dernière peinture et… |
| `elementsPile(v)` | Ce que la pile montre, de devant au fond : l'objet qu'on résout — il n'est plus sur la pile, mais c'est de lui que parlent les questions —, puis la pile du sommet au fond. |
| `rangPile()` | L'objet qu'on regarde, en cran entier. |
| `placeTunnel(d, enCours, w)` | La place d'un objet à `d` crans de celui qu'on regarde : derrière, il recule et monte ; devant — on l'a fait défiler —, il descend vers soi et s'efface. |
| `placeCartesPile(seules)` | — |
| `creeTunnel()` | — |
| `posePile(v)` | Remettre le tunnel à sa place après une peinture, et l'accorder à la vue : une carte par objet, gardée d'une vue à l'autre par son identifiant. |
| `majDescPile(v)` | Les crans à gauche, le texte à droite : ce que fait l'objet regardé, et quand il se résoudra. |
| `descPileHTML(v, e, k, n)` | — |
| `marqueResolution(t, it)` | Pendant une résolution, la table s'assombrit, sauf ce que l'objet touche : lui-même, sa source, ses cibles. |
| `regardePile(k)` | L'objet regardé a changé : les cartes glissent, le texte suit, les liens aussi. |
| `touchePile(k, id)` | Une carte du tunnel touchée : celle de derrière vient devant ; celle de devant se touche comme toute carte de la table — la choisir pour cible, ou l'ouvrir en grand. |
| `pileDebut(ev)` | — |
| `pileBouge(ev)` | Le doigt descend : ce qui était derrière s'avance, d'un cran tous les quarante-six pixels, et la carte suit le doigt entre deux crans. |
| `pileFin(ev)` | Le doigt se lève : la pile se cale sur le cran le plus proche, et le clic qui suit est avalé. |

## js/table/tableDecale.js

Descendre la ligne de front sur son propre champ. *6 fonctions, 75 lignes, 2.9 Ko.*

| Fonction | Rôle |
|---|---|
| `decaleMax(el)` | Le plus bas où la ligne peut descendre : la hauteur de son champ. |
| `appliqueDecale(el)` | Le décalage posé sur la table, borné par la hauteur du champ d'à présent. |
| `basculeDecale()` | Un toucher sur la poignée, sans glissé : tout en bas, ou tout en haut. |
| `decaleDebut(ev)` | — |
| `decaleBouge(ev)` | Le doigt descend : la ligne le suit, jusqu'au bas de son champ. |
| `decaleFin(ev)` | Un glissé qui a servi avale le clic qui le termine. |

| Donnée | Rôle |
|---|---|
| `DECALE` | — |

## js/table/tableEclats.js

Ce que l'œil voit d'un coup. *15 fonctions, 224 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `calqueCoups()` | — |
| `centre(r)` | — |
| `visibleCoup(el)` | Ce qu'on voit d'une carte en ce moment : sa doublure, si elle frappe. |
| `doublure(el)` | Une carte posée sur le calque, à la place exacte de `el`. |
| `elan(el, cible, style, auContact, portee = 1)` | `el` frappe `cible` : élan, coup, retour. `auContact(axe)` tombe au choc ; la promesse se tient au retour. `portee` raccourcit la course d'une riposte. `el` déjà posé sur le calque (une… |
| `secoue(el, amp, dur)` | Trembler, de moins en moins, le temps `dur`. |
| `eclaire(el)` | Un éclair blanc sur ce qui est touché. |
| `traitsCoups()` | Les traits des entailles, dans un SVG du calque. |
| `entaille(r, theta)` | Une entaille à travers `r`, d'angle `theta` : un trait clair dans un halo, tracé d'un coup puis effacé. |
| `etincelles(pt, n, a)` | Des étincelles projetées autour de l'angle `a`. |
| `onde(r, grand)` | Une onde de choc, plus large sous une charge. |
| `nombreCoup(r, n)` | Les blessures prises par une carte, dans une étoile qui éclate et s'élève. |
| `ebranle(fort)` | Soi touché : toute la table tremble, et ses bords rougissent. |
| `tranche(el, theta)` | Une créature achevée d'un coup de lame : sa carte se fend en deux le long de l'entaille, d'angle `theta`, et les deux moitiés s'écartent, tournent et tombent. |
| `ecrase(el)` | Une créature achevée sous une charge : sa carte s'aplatit et disparaît. |

| Donnée | Rôle |
|---|---|
| `STYLES_COUPS` | Quatre façons de frapper. `elan` et `contact` disent où tombent, dans la durée, la fin de l'élan et le choc ; chaque image clé reçoit l'axe du coup (ux, uy), la course (tx, ty) et le… |
| `OPACITES_TRAINEE` | La traînée : deux silhouettes floues qui ne se voient que pendant la frappe. |
| `EN_VOL` | Les cartes qui frappent en ce moment, par identifiant : leur doublure. |

## js/table/tableCoups.js

Les coups qui portent. *18 fonctions, 256 lignes, 13 Ko.*

| Fonction | Rôle |
|---|---|
| `estCombattant(o)` | — |
| `styleCoup(o)` | La façon de frapper d'une créature : en vol, elle plonge ; avec l'initiative, elle frappe d'estoc ; de force 5 ou plus, elle charge ; sinon elle taille. |
| `prisEntre(av, ap)` | Ce que chaque créature ou planeswalker a pris d'une vue à l'autre : des blessures, de la loyauté, ou le champ quitté. |
| `planCoups(av, ap)` | Les coups à jouer entre deux vues, ou rien. |
| `carteCoup(id, c)` | La carte d'un permanent sur la table, ou celle qu'on retient sur le calque. |
| `ancreJoueurCoup(j)` | — |
| `figeAvantCoups(c, avant)` | Jusqu'au choc, la vie d'un joueur touché et la force d'une créature blessée gardent leur valeur d'avant. |
| `degeleVie(j)` | — |
| `degeleBadge(id, c)` | — |
| `choc(cible, ref, n, style, axe, c)` | Le choc : sur une carte, l'éclair, le tremblement, l'entaille, les étincelles, le nombre ; sur un joueur, son cartouche qui tremble et ses points de vie qui jaillissent — et toute la… |
| `acheve(id, style, theta, c)` | Une créature que le coup achève, puis rendue à son cimetière. |
| `joueEchange(e, c)` | Un échange : l'attaquant frappe, le bloqueur riposte un instant après, et les morts ne tombent qu'une fois les deux coups portés — les blessures de combat sont simultanées. |
| `joueSort(s, c, avant)` | Un sort : une lueur de la couleur de la carte part de sa place dans le tunnel et suit la courbe de son lien jusqu'à la cible. |
| `lueur(a, b, coul)` | La lueur d'un sort : trois boules, la première vive, le long d'une courbe. |
| `joueCoups(c, avant)` | Jouer les coups d'une nouvelle vue, juste après sa peinture. |
| `recacheCoups(el)` | Après un repeint en plein coup : l'original d'une carte qui frappe reste caché. |
| `pauseCoups(n)` | Le temps que l'hôte laisse aux coups de `n` attaquants avant d'avancer (js/table/tableHote.js) : les blessures de combat ne doivent pas être repeintes en plein élan. |
| `blessuresTombees(av, ap)` | — |

| Donnée | Rôle |
|---|---|
| `ETAPES_AVANT_BLESSURES` | Les blessures de combat sont-elles tombées entre ces deux vues ? Oui après la vue qui les montrait à venir (`combatVu`, la question « voir » du combat), ou quand on passe d'une étape… |

## js/table/tableLever.js

Lever une carte, puis la jouer. *7 fonctions, 113 lignes, 4.2 Ko.*

| Fonction | Rôle |
|---|---|
| `actionsDeCarte(q, id)` | Les façons de jouer une carte, hors le réglage du paiement. |
| `leveValide(q)` | La carte levée, si elle vaut encore pour la question affichée. |
| `toucheCarteJouable(q, id)` | Un toucher sur une carte quand on a la priorité. |
| `reposeCarte()` | — |
| `glisseDebut(ev)` | — |
| `glisseBouge(ev)` | Le doigt monte : la carte le suit. Il glisse de côté : c'est la main qu'on fait défiler, la carte reste. |
| `glisseFin(ev)` | Le doigt se lève : au-delà du seuil, la carte est jouée et part de là où on l'a lâchée ; en deçà, elle revient. |

| Donnée | Rôle |
|---|---|
| `SEUIL_GLISSE` | La distance, vers le haut, au-delà de laquelle une carte poussée est jouée. |
| `GLISSE` | — |

## js/table/tableSons.js

Les sons et les vibrations de la table. *7 fonctions, 128 lignes, 7.2 Ko.*

| Fonction | Rôle |
|---|---|
| `audioTable()` | — |
| `tonTable({f = 440, f2 = 0, type = 'sine', dur = .15, vol = .3, at = 0})` | Une note brève : fréquence de départ, d'arrivée, enveloppe. |
| `souffleTable({dur = .2, vol = .3, at = 0, type = 'bandpass', f = 1200, f2 = 0, q = 1})` | Un souffle : du bruit passé dans un filtre qu'on fait glisser — le froissement d'une carte, l'air d'une attaque. |
| `auHasard()` | — |
| `sonTable(nom, ...args)` | — |
| `vibreTable(nom)` | — |
| `basculeEffet(k)` | Un effet basculé au menu de la table. Allumer le son le fait entendre : c'est aussi le geste qui autorise le navigateur à en jouer. |

| Donnée | Rôle |
|---|---|
| `EFFETS_TABLE` | — |
| `AUDIO_TABLE` | — |
| `SONS_TABLE` | — |
| `VIBRATIONS_TABLE` | Les motifs, en millisecondes : vibrer, se taire, vibrer… |

## js/table/tableRessenti.js

Ce qu'on entend et ce qu'on sent, d'une vue à la. *3 fonctions, 66 lignes, 3.9 Ko.*

| Fonction | Rôle |
|---|---|
| `ressens(avant, apres, coups)` | Comparer deux vues du même joueur, et dire ce qui a changé. |
| `questionRessentie(v)` | Une question qui arrive : la clochette et le double coup, quand quelque chose l'a provoquée — un objet sur la pile, un combat, la main de départ. |
| `jaillitVie(j, d)` | Les points de vie gagnés ou perdus jaillissent du cartouche du joueur. |

## js/table/tableMouvements.js

Les cartes voyagent. *11 fonctions, 138 lignes, 6.9 Ko.*

| Fonction | Rôle |
|---|---|
| `mouvementsActifs()` | — |
| `tuilesTable(el)` | Les cartes de la partie, hors des fenêtres et du bandeau qui en montrent des copies (loupe, zone dépliée, choix d'une question). |
| `mesureTuile(t)` | — |
| `releveTuiles(el)` | — |
| `rejoueTrajets(el, avant, prec, v, coups)` | Rejouer le chemin de chaque carte. `prec` et `v` sont la vue d'avant et celle d'après : elles disent où est allée une carte qui a quitté la table. Une créature qu'un coup va achever… |
| `vole(n, a)` | D'une place à l'autre. Une carte qui s'engage ou se dégage tourne en même temps qu'elle glisse. |
| `arrive(n, el)` | Une carte venue de nulle part : du cartouche de son joueur, s'il est visible ; sinon elle se pose sur place. |
| `zoneArrivee(nom, prec, v)` | Le joueur dont le cimetière (ou l'exil) a gagné une carte de ce nom. |
| `sEnVa(p, el, prec, v)` | Une carte qui quitte la table : son ancien nœud, posé sur le calque, rejoint le compteur de sa zone d'arrivée, ou s'efface. |
| `poseAuCalque(p, el)` | L'ancien nœud d'une carte, posé sur le calque à sa dernière place. |
| `rejointZone(g, p, el, prec, v)` | Le nœud posé sur le calque rejoint le compteur de sa zone, ou s'efface. |

| Donnée | Rôle |
|---|---|
| `MOUV` | — |

## js/table/tableSalon.js

Le salon : qui s'assoit à la table, avec quel deck. *16 fonctions, 167 lignes, 8.9 Ko.*

| Fonction | Rôle |
|---|---|
| `sourcesDeDecks()` | — |
| `nomDeSource(src)` | — |
| `sourceDeMoi()` | Le deck de l'hôte, en source (`d:clé`) : n'importe quel deck de l'atelier, le sien ou un externe. |
| `cleDeckDeMoi()` | La clé de deck que l'invité envoie : toujours un deck de l'atelier. |
| `siegesDuSalon()` | Les sièges du salon, tels que `commenceTable()` les attend. |
| `salonPret()` | Le salon est prêt quand chaque autre siège a son deck : un automate toujours, un invité une fois qu'il a envoyé le sien. |
| `salonMoiHTML(sources)` | Soi-même : son nom et son deck. |
| `salonSiegesHTML(sources)` | Les autres sièges : des automates avec un deck de l'atelier, ou des invités qui rejoignent par QR code. |
| `siegeDistantHTML(e, i)` | Le siège d'un invité au salon : son QR tant qu'il n'a pas répondu, puis son nom et son deck. |
| `alertesInvitesHTML()` | Pendant la partie, chez l'hôte : les invités qui ne répondent plus. |
| `preparerSalon()` | Le salon n'est plus une fenêtre plein écran : c'est la page « Jouer » (js/table/jouerSection.js). |
| `ouvreSalon()` | — |
| `reglageSalon(el)` | Un champ de texte du salon ne repeint rien pendant qu'on tape : la page réécrite recréait le champ, et le curseur partait à chaque lettre. |
| `ajouteSiegeIA()` | — |
| `retireSiege(i)` | — |
| `commenceDepuisSalon()` | La table passe en plein écran dès le bouton, sur son écran de préparation : les cartes à chercher chez Scryfall peuvent prendre un moment. |

| Donnée | Rôle |
|---|---|
| `ETATS_INVITE` | — |

## js/table/jouerSection.js

La page « Jouer » : une nouvelle partie. *4 fonctions, 82 lignes, 4.5 Ko.*

| Fonction | Rôle |
|---|---|
| `couvertureDeMoi()` | Ce que le moteur comprend du deck choisi, gardé sous la signature du deck, des comportements écrits à la main et des sources de cartes. |
| `couvertureJouerHTML()` | Le bloc de couverture : le taux, le bilan, et les cartes que le moteur ne joue qu'en partie ou pas du tout — chacune se décrit à la main. |
| `actionsJouerHTML()` | Les trois issues de la page : commencer, rejoindre, reprendre. |
| `renderP()` | — |

| Donnée | Rôle |
|---|---|
| `COUV_JOUER` | — |

## js/table/tableLiaison.js

Les invités de l'hôte. *23 fonctions, 188 lignes, 6.8 Ko.*

| Fonction | Rôle |
|---|---|
| `adressePublique()` | L'adresse où les téléphones trouvent l'atelier : celle qu'on a réglée, ou celle de cette page si elle est servie en http(s). |
| `texteOffre(s)` | — |
| `videoTable()` | La vidéo de la caméra : un seul élément, posé une fois hors de la table, pour que les repeints de la table ne coupent pas son flux. |
| `montreVideo(oui)` | — |
| `ajouteInvite()` | Ajouter un siège d'invité : la caméra, puis l'offre et son QR. |
| `prepareOffre(s)` | — |
| `scanneReponses()` | Lire à la caméra les réponses des invités qui en attendent une. |
| `sautReponse(t, tape)` | Une réponse lue (base45) ou tapée (base32), si elle va avec un siège qui l'attend. |
| `relie(r)` | — |
| `relieCode(cle)` | « Relier » avec le code tapé. |
| `etatDistant(s, e)` | — |
| `recoitDistant(s, m)` | — |
| `envoieDebut()` | Ce que l'hôte envoie à un invité pendant la partie. |
| `nouvellesLignes(s)` | — |
| `envoieVue(s, i)` | — |
| `envoieQuestion(s, q)` | — |
| `envoieErreur(s, n, err)` | — |
| `renvoieTout(s)` | Un invité revenu : sa place, sa vue, et la question qui l'attendait. |
| `repriseInvite(cle)` | Un nouveau QR pour un invité perdu : même jeton, même siège. |
| `confieInvite(cle)` | — |
| `oublieDistant(cle)` | — |
| `fermeLiaisons()` | — |
| `gardeEveil()` | Garder l'écran allumé pendant la partie : un téléphone en veille perd la liaison au bout d'une trentaine de secondes. |

## js/table/tableInvite.js

Rejoindre la table d'un autre. *14 fonctions, 139 lignes, 6.7 Ko.*

| Fonction | Rôle |
|---|---|
| `lisOffreTexte(t)` | L'offre d'un hôte, lue dans une adresse ou un texte de QR. |
| `rejoindreDepuisAdresse()` | Au démarrage : l'adresse porte-t-elle une offre ? On l'efface aussitôt, pour qu'un rechargement ne rejoigne pas une seconde fois. |
| `ouvreRejoindre(offre)` | — |
| `scanneOffre()` | — |
| `lienOffreColle()` | Le lien de l'hôte, collé à la main. |
| `reglageInvite(c, t)` | — |
| `pret()` | « Prêt » : les fiches du deck choisi, la réponse et son QR. |
| `etatHote(e)` | — |
| `recoitHote(m)` | — |
| `envoieReponse(n, r)` | — |
| `envoieArrets()` | — |
| `envoiePasseTour()` | — |
| `perteHoteHTML()` | Chez l'invité, la liaison perdue : il faut le QR de reprise de l'hôte. |
| `rejoindreHTML()` | — |

## js/table/tableReprise.js

Reprendre une partie après un rechargement. *5 fonctions, 76 lignes, 3.5 Ko.*

| Fonction | Rôle |
|---|---|
| `sauveTable()` | Ranger la partie, au plus une fois par seconde. |
| `oublieTableSauvee()` | — |
| `chercheTableSauvee()` | Y a-t-il une partie interrompue ? Lu une fois au démarrage, pour que la section Simulation propose de la reprendre. |
| `siegesRanges(commun)` | Les sièges de la partie, rebâtis des fiches gardées avec eux. |
| `reprendTable()` | Rejouer la partie rangée jusqu'au coup en attente, puis rendre la main. |

| Donnée | Rôle |
|---|---|
| `IDB_TABLE` | — |
| `SAUVE_TABLE` | — |
| `TABLE_SAUVEE` | — |

## js/table/tableAnnuler.js

Revenir en arrière d'une réponse. *3 fonctions, 47 lignes, 2.5 Ko.*

| Fonction | Rôle |
|---|---|
| `peutAnnulerTable()` | — |
| `annulerHTML()` | — |
| `annuleTable()` | — |

## js/fenetres/fenArrets.js

Les arrêts de la table. *5 fonctions, 55 lignes, 2.6 Ko.*

| Fonction | Rôle |
|---|---|
| `corpsArrets()` | — |
| `ouvreArrets()` | — |
| `caseArret(t)` | Une case cochée : au brouillon. |
| `arretsDefaut()` | — |
| `appliqueArrets()` | — |

| Donnée | Rôle |
|---|---|
| `ETAPES_ARRET` | — |

## js/table/gestesTable.js

Les gestes de la table interactive. *6 fonctions, 118 lignes, 6.3 Ko.*

| Fonction | Rôle |
|---|---|
| `gestesTable(act, b)` | — |
| `choisitDisposition(d)` | Une disposition choisie au menu : retenue pour les parties suivantes. |
| `manuelMoi()` | Mon siège paie-t-il son mana à la main ? La partie en cours le dit ; à défaut, le réglage. |
| `choisitPaiementMana(manuel)` | Le paiement du mana choisi au menu : retenu pour les parties suivantes, et appliqué à celle-ci si la priorité est à nous — le réglage est une réponse du moteur (js/jeu/jeuManaManuel.js),… |
| `passeTour()` | « Passer jusqu'à mon tour », sur l'hôte comme depuis un invité. |
| `ouvreJournalTable()` | Le journal de la partie en cours, en grand. |

## js/socle/app.js

L'aiguillage et le démarrage. *1 fonctions, 368 lignes, 16 Ko.*

| Fonction | Rôle |
|---|---|
| `demarrer()` | — |

| Donnée | Rôle |
|---|---|
| `dlgEl` | Fermeture au clic sur l'arrière-plan (backdrop) |

