# Parcours de l'atelier

Le [README](README.md) dit **ce que fait** chaque fonction, module par module. Ce document dit
**dans quel ordre elles s'appellent** : qui déclenche quoi, quand on clique, et ce que le geste
coûte.

Les deux se complètent sans se recopier. Le rôle d'une fonction ne se lit qu'au README ; le chemin
d'un geste ne se lit qu'ici. Les diagrammes ne nomment donc que les fonctions qui font avancer le
parcours — le reste est dans les tableaux du README, où chaque module a sa section.

Pourquoi un tel document : l'application n'a ni framework, ni modules, ni build. Quinze scripts
partagent une portée globale, un unique écouteur de clic délégué aiguille tous les gestes, et
l'état tient dans un seul objet. Rien, dans cette forme, ne rend un chemin d'exécution visible ; il
faut le reconstituer à la lecture. C'est ce travail-là, fait une fois.

---

## 1. Les modules

Dans l'ordre où `index.html` les charge — l'ordre compte, `effets.js` définissant l'analyseur dont
`cartes.js` se sert pour bâtir la base livrée.

Le plan des modules — leur famille et leur rôle — est dans le
[README](README.md#organisation) ; l'inventaire de leurs fonctions dans
[doc/fonctions.md](doc/fonctions.md), que `node outils/genDoc.js` réécrit à partir des sources.
Les diagrammes qui suivent nomment `interface` l'ensemble des modules communs — `dialogue.js`,
`brouillon.js`, `recalcul.js`, `rendu.js`, `entete.js`, `outils.js` et les `fen*.js` : un seul
participant, parce qu'un parcours en traverse plusieurs sans que la couture importe.

`js/socle/app.js` ne déclare qu'une fonction — `demarrer()`. Tout le reste y est écouteurs : le module
est un aiguillage, non une bibliothèque. C'est le point d'entrée de presque tous les parcours qui
suivent.

---

## 2. Le vocabulaire commun

Cinq pièces reviennent dans presque tous les diagrammes. Les connaître dispense de les réexpliquer
treize fois.

**La délégation.** Un seul `click` posé sur `document`, en tête de `js/socle/app.js`. Il remonte au premier
ancêtre porteur d'un `data-act`, lit cet attribut, et aiguille. Aucun bouton n'a de gestionnaire
propre : le HTML est réécrit sans cesse, des gestionnaires attachés ne survivraient pas.

**L'état.** Un objet global `S`, déclaré en tête de `js/socle/etat.js`, muté sur place. La collection, le deck, les
listes annexes sont des `Map` ; les couleurs et les plis, des `Set`. Rien n'est immuable, rien
n'est copié — sauf le brouillon d'une fenêtre de réglage, qui met de côté ce qu'il modifie.

**Le deck ouvert.** `S.deck`, `S.commander`, `S.format`, `S.budget`, `S.ciblesRoles`,
`S.secondairesOff` et les deux annexes ne sont plus des champs de `S` mais des **propriétés d'accès**
posées par `js/decks/decks.js` : elles lisent et écrivent dans `S.decks[S.deckActif]`. Les diagrammes qui
suivent nomment donc `S.deck` comme avant — le chemin est le même —, mais toute écriture atterrit
dans le dossier ouvert, et changer de deck change ce que lisent les cent cinquante appelants d'un
coup, sans qu'aucun recopiage n'ait lieu.

**Le recalcul.** `recalculerAvecProgression(raison)` (`js/socle/recalcul.js`) est le passage obligé de
tout geste qui change le deck ou les filtres. Il relève l'ancre de défilement, demande à
`recalculLong()` (`js/socle/recalcul.js`) si le travail vaut une barre de progression, puis :

- **court** — `renderAll()` sur-le-champ ;
- **long** — `prechauffeCandidats()` puis `prepareSuggestions()` par tranches, la main rendue au
  navigateur entre chacune, une boîte ouverte seulement si le travail dure plus que `DELAI_BOITE`.

**Le rendu.** `renderAll()` (`js/socle/rendu.js`) pose d'abord l'onglet ouvert — `renderOnglets` —, puis
repeint l'en-tête et les neuf sections — `renderTop`, `renderB` (collection), `renderC`
(statistiques), `renderD` (graphe), `renderE` (deck), puis `renderSuggestions`, qui peint d'un
coup les trois sections nées d'une même notation : `renderG` (les pistes du graphe), `renderH`
(EDHREC), `renderF` (le catalogue) — et programme la sauvegarde. `renderI` (les decks) et `renderJ`
(la liste d'achats, page « Wishlist ») viennent juste après l'en-tête, la page « Decks » étant la première. Chaque section réécrit
l'`innerHTML` de ses conteneurs nommés, jamais celui de son corps entier : c'est ce qui garde sa
place au lecteur. Les sections des onglets qu'on ne regarde pas sont rendues elles aussi : leur
page est masquée, donc jamais mise en page, et changer d'onglet ne demande alors aucun rendu.

**La sauvegarde.** `scheduleSave()` (`js/socle/stockage.js`) attend 700 ms, puis `save()` sérialise
tout l'état par `snapshot()` dans `localStorage`. Différée, elle absorbe une rafale de gestes en
une seule écriture.

---

## 3. Les parcours

### 3.1 Démarrage

```mermaid
sequenceDiagram
    autonumber
    participant NAV as Navigateur
    participant APP as app.js
    participant CARTES as cartes.js
    participant STOCK as stockage.js
    participant UI as interface
    participant EXT as catalogue.js

    NAV->>APP: DOMContentLoaded
    APP->>APP: demarrer()
    APP->>CARTES: initBuiltin()
    Note over CARTES: RAW → buildCard() → analyze() → categories()<br/>la base livrée est bâtie et analysée
    APP->>STOCK: chargerSauvegarde()
    STOCK-->>APP: instantané, ou rien
    APP->>STOCK: restore(s)
    Note over STOCK: cartes, collection, deck, réglages<br/>un nom que la base ne connaît plus est écarté
    APP->>UI: renderAll()
    APP->>EXT: reprendreArchetypesEdhrec()
    APP->>EXT: reprendreSets()
    APP->>EXT: reprendreGameChangers()
    Note over EXT: trois caches IndexedDB, lus en parallèle
    EXT-->>UI: renderAll() si un cache a livré
    APP->>EXT: demarrerCatalogue()
    Note over EXT: le catalogue complet arrive ensuite,<br/>l'atelier fonctionne déjà sans lui
```

L'application est utilisable avant que le réseau ait répondu : la base intégrée suffit, et chaque
source extérieure ne provoque un nouveau rendu que si elle apporte quelque chose.

### 3.2 Ajouter une carte des suggestions au deck

Le parcours le plus coûteux de l'atelier : le deck change, donc tout le classement des suggestions
qui en dépend doit être refait.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant SUG as suggestions.js
    participant DECK as deck.js
    participant UI as interface
    participant EXT as catalogue.js
    participant STOCK as stockage.js
    participant S as S (état)

    U->>APP: clic « Ajouter » sur une vignette
    APP->>SUG: geleSuggestions()
    Note over SUG: SUG_ORDRE retient l'ordre affiché ;<br/>les sections ne réécrivent que leurs listes, jamais leur corps
    APP->>DECK: addToDeck(nom)
    DECK->>DECK: find(nom), fmt(), annexeDe(nom)

    alt à l'étude, ou en réserve sans autre exemplaire libre
        DECK->>DECK: deplacerCarte(nom, liste, 'deck')
    else carte ordinaire
        DECK->>DECK: availableFor(carte)
        DECK->>S: S.deck.set(nom, n + 1)
        opt hors collection
            DECK->>UI: toast(« comptée à l'achat »)
        end
    end
    opt commandant vacant et créature légendaire
        DECK->>S: S.commander = nom
    end

    DECK->>UI: recalculerAvecProgression(raison)
    UI->>UI: releveAncre()
    UI->>UI: recalculLong() ?

    alt hors d'une page de propositions
        UI->>UI: renderAll()
        Note over SUG: renderSuggestions() renonce et pose le drapeau :<br/>rien n'est noté, l'onglet porte un point (js/socle/differe.js)
    else travail court
        UI->>UI: renderAll()
    else travail long
        UI->>EXT: prechauffeCandidats(onProgress)
        UI->>SUG: prepareSuggestions(onProgress)
        loop tranches de 800 cartes
            SUG->>SUG: noterVivier() → noteCarte()
            SUG-->>UI: onProgress(fait, total)
        end
        SUG->>SUG: SUG_MEMO = {sig, ordonneSuggestions(res)}
        UI->>UI: renderAll()
    end

    UI->>SUG: renderSuggestions()
    Note over SUG: une seule partition de la sélection, trois sections peintes ;<br/>seules leurs listes sont réécrites — la page ne remonte pas au début
    UI->>UI: restaureAncre()
    UI->>STOCK: scheduleSave()
```

Trois précautions que le diagramme rend visibles :

- **Le gel** est posé *avant* l'ajout, non après : c'est le classement affiché qu'il faut retenir,
  pas celui qui sortira de la notation.
- **L'ancre** est relevée avant tout rendu, et restaurée après : sans elle, la vignette qu'on
  regardait descendrait de quelques centaines de pixels.
- **La notation** ne repart que si l'empreinte a changé (§4) *et* qu'une page de propositions est
  sous les yeux. Ajouter une carte change toujours l'empreinte — le deck en fait partie —, mais le
  geste part souvent de l'onglet Deck : la notation attend alors la bascule (§3.18). Le diagramme
  ci-dessus est celui du geste fait depuis l'onglet EDHREC, du Graphe ou du Catalogue.

### 3.3 Ajouter une carte par le champ de recherche

Le champ vit dans la section — la collection ou le deck —, et la frappe ne réécrit que ses
propositions : réécrire la section volerait le curseur du champ qu'on remplit.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant RECH as rechercheSection.js
    participant AJOUT as fenAjout.js
    participant EXT as recherches.js
    participant SEC as collection.js / deckSection.js

    U->>APP: frappe dans le champ
    APP->>RECH: saisieRecherche(cible, valeur)
    RECH->>AJOUT: chercheCartes(q)
    Note over AJOUT: le catalogue local d'abord, la base livrée à défaut ;<br/>filtré par les couleurs retenues et les nœuds isolés
    RECH->>RECH: majPropositions(cible)
    Note over RECH: seules les propositions sont réécrites
    opt trois lettres, et une pause de 350 ms
        RECH->>EXT: chercheScryfall(q, cible)
        EXT->>RECH: majRecherches(cible) — les cartes absentes du catalogue
    end

    U->>APP: clic sur un nom, sur « + » ou « − », ou molette sur le compteur
    APP->>RECH: pasRecherche(nom, cible, pas)
    alt cible = deck
        RECH->>RECH: addToDeck(nom) / removeFromDeck(nom)
    else cible = collection
        RECH->>RECH: ajoutCollection(nom) / retraitCollection(nom)
    end
    Note over RECH: mêmes fonctions que les vignettes :<br/>même limite de format, même recalcul annoncé
    RECH->>SEC: recalculerAvecProgression(...) → renderAll()
    SEC->>RECH: restaureRecherche(cible)
    Note over RECH: la frappe revient, et le curseur si<br/>plus rien ne l'a pris entre-temps
```

### 3.4 Retirer une carte du deck

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant DECK as deck.js
    participant S as S (état)
    participant UI as interface

    U->>APP: clic « − » sur une tuile du deck
    APP->>DECK: removeFromDeck(nom)
    DECK->>S: S.deck.get(nom)
    alt dernier exemplaire
        DECK->>S: S.deck.delete(nom)
        opt c'était le commandant
            DECK->>S: S.commander = null
        end
    else plusieurs exemplaires
        DECK->>S: S.deck.set(nom, n − 1)
    end
    DECK->>UI: recalculerAvecProgression(raison)
    Note over UI: même suite qu'en 3.2 — ancre, recalculLong(),<br/>notation par tranches s'il le faut, renderAll()
    opt la fiche est ouverte
        APP->>UI: openCardModal(nom)
        Note over UI: la fenêtre se réécrit pour montrer le nouveau compte
    end
```

Le retrait n'est pas le symétrique exact de l'ajout : il ne gèle pas l'ordre des suggestions. Le
geste part d'une tuile du deck, non d'une vignette de la section F ; il n'y a pas de place à
perdre dans une liste qu'on ne parcourait pas.

### 3.5 Filtrer

Le seul parcours à deux temps : la fenêtre travaille sur un brouillon, et rien ne s'applique avant
« Appliquer ».

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant UI as interface
    participant S as S (état)
    participant EXT as catalogue.js
    participant SUG as suggestions.js

    U->>APP: clic sur la pastille « Filtres »
    APP->>UI: openFiltresModal()
    UI->>EXT: chargerListeSets()
    UI->>UI: openDialog(titre, corpsFiltres(), boutons)
    UI->>UI: ouvreBrouillon(['filtres','colors','colorMode'])
    Note over UI: copieEtat() détache Set et objets :<br/>le brouillon ne touche pas l'état appliqué

    loop chaque frappe, chaque case cochée
        U->>APP: saisie dans un champ
        APP->>UI: modifieBrouillon(fn)
        UI->>UI: echangeBrouillon() → fn() → reprendEtat(garder)
        APP->>UI: majResumeFiltres()
        Note over UI: le décompte annonce ce que « Appliquer » donnerait,<br/>lu par avecBrouillon() — l'atelier n'a pas bougé
    end

    alt « Appliquer »
        U->>APP: clic « Appliquer »
        APP->>UI: appliquerFiltres()
        UI->>UI: verseBrouillon()
        UI->>EXT: invaliderCandidats()
        UI->>UI: filtrerAvecProgression()
        UI->>EXT: prechauffeCandidats(onProgress)
        UI->>SUG: prepareSuggestions(onProgress)
        UI->>UI: renderAll()
        UI->>UI: closeDialog()
    else Annuler, Échap, la croix, l'arrière-plan
        U->>APP: fermeture
        APP->>UI: fermetureBrouillon()
        Note over UI: brouillon = null — rien n'ayant été appliqué,<br/>il n'y a rien à défaire
    end
```

Un filtre appliqué hors fenêtre — une couleur cliquée dans l'en-tête, un rôle basculé — passe par
`apresReglage(raison)` (`js/fenetres/brouillon.js`), qui dégèle les suggestions, invalide les candidates et
appelle le même recalcul. C'est le point commun de tous les réglages : **un filtre change le
vivier, donc tout le classement** — mais le classement n'est repris que sous les yeux. Depuis
l'onglet Deck ou la Collection, le filtre s'applique sur-le-champ à ce qu'on y voit, et les trois
pages de propositions sont marquées pour leur prochaine ouverture (§3.18).

### 3.6 Noter les suggestions

Le moteur appelé par les parcours précédents, vu de près.

```mermaid
sequenceDiagram
    autonumber
    participant UI as interface
    participant SUG as suggestions.js
    participant ETAT as etat.js
    participant EXT as catalogue.js
    participant MARCHE as marche.js

    UI->>SUG: prepareSuggestions(onProgress)
    SUG->>SUG: suggestionsAJour() ?
    Note over UI,SUG: on n'en est là que si une page de propositions est ouverte :<br/>recalculLong() rend false hors de vue (js/socle/differe.js)
    alt l'empreinte n'a pas bougé
        SUG-->>UI: SUG_MEMO.liste, telle quelle
    else il faut renoter
        SUG->>SUG: vivierSuggestions()
        SUG->>SUG: contexteEvaluation()
        Note over SUG: le deck, ses arcs, sa courbe, ses rôles manquants,<br/>l'identité du commandant : calculés une fois
        SUG->>ETAT: filtered() — la collection retenue
        opt budget disponible
            SUG->>EXT: candidatsCatalogue()
            SUG->>MARCHE: bestOffer(carte)
        end
        loop tranches de 800
            SUG->>SUG: noterVivier(pool, X, res, i, fin)
            SUG->>SUG: noteCarte({card, source}, X)
            Note over SUG: branchements avec le deck, rôles manquants,<br/>courbe, densité de capacités, pénalité hors collection
            SUG-->>UI: onProgress(fait, total)
        end
        SUG->>SUG: ordonneSuggestions(res)
        SUG->>SUG: SUG_MEMO = {sig: signatureSuggestions(), liste}
    end
```

### 3.7 Régler l'affichage d'une liste

Les sept listes de cartes — la collection, le deck, les pistes du graphe, les recommandations
d'EDHREC, le catalogue, les achats, un cube ouvert — se règlent chacune dans sa fenêtre
« Affichage », et rien ne bouge avant « Appliquer ». « Appliquer partout » pose le même réglage sur les sept.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant AFF as fenAffichage.js
    participant BR as brouillon.js
    participant SEC as la section réglée
    participant GRP as groupes.js

    U->>APP: clic « Affichage » (coin haut-droit de l'entête)
    Note over APP: le bouton vise la liste de l'onglet ouvert,<br/>et en change avec la page (majBoutonAffichage)
    APP->>AFF: openAffichageModal(liste)
    AFF->>BR: ouvreBrouillon(['vues','colonnes','groupes','tris'], majFenetreAffichage)
    Note over AFF: les quatre mêmes réglages pour les sept listes<br/>(LISTES_AFFICHAGE, js/socle/etat.js)
    loop chaque réglage
        U->>APP: radio, case « Auto », curseur ou menu
        APP->>AFF: reglageAffichage(...) ou glisseColonnes(...)
        AFF->>BR: modifieBrouillon(...)
        Note over AFF: le curseur décoche « Auto » et ne réécrit<br/>que la phrase sous lui — réécrire la fenêtre<br/>emporterait le curseur qu'on tient
        AFF->>AFF: majFenetreAffichage()
    end
    alt « Appliquer »
        U->>APP: clic « Appliquer »
        APP->>AFF: appliquerAffichage(false)
        AFF->>BR: verseBrouillon()
        opt le groupement ou le tri de la collection a changé
            AFF->>AFF: S.limitB = PAGE
        end
        AFF->>SEC: renderB(), renderE(), renderJ(), renderS() ou refreshSuggestions()
        SEC->>GRP: groupeCartes(), rendGroupes() ou listesSug()
        AFF->>AFF: scheduleSave()
    else « Appliquer partout »
        U->>APP: clic « Appliquer partout »
        APP->>AFF: appliquerAffichage(true)
        AFF->>BR: modifieBrouillon(verseAffichagePartout(conf))
        Note over AFF: le tri va là où la liste l'offre (TRIS_SECTION) :<br/>une liste qui ne le connaît pas garde le sien
        AFF->>BR: verseBrouillon()
        AFF->>SEC: renderAll()
    else Annuler, la croix, Échap, l'arrière-plan
        APP->>BR: fermetureBrouillon()
        Note over BR: rien n'ayant été appliqué,<br/>il n'y a rien à défaire
    end
```

Le tri par score ne retrie pas les propositions : la liste arrive dans l'ordre des scores, ou dans
l'ordre gelé qu'un ajout a retenu. Le tri par score de la collection, lui, demande une notation —
`renderB()` l'obtient par `filtered()`, et la mémorise sous l'empreinte des suggestions.

### 3.8 Replier une catégorie

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant S as S (état)
    participant COL as collection.js
    participant DOM as Le document

    U->>APP: clic sur l'en-tête d'une catégorie
    APP->>S: S.groupesPlies ajoute ou retire « section|mode|groupe »
    APP->>APP: scheduleSave()
    alt collection
        APP->>COL: renderB()
        COL->>COL: la boucle de page saute les catégories repliées
        Note over COL: une catégorie repliée ne consomme aucune place :<br/>les suivantes en profitent
    else deck ou suggestions
        APP->>DOM: bloc.classList.toggle('ouverte')
        Note over DOM: bascule sur place — repasser par renderE()<br/>renoterait tout le deck pour un pli
    end
```

### 3.9 Importer une liste MTGO

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant COL as collection.js
    participant CARTES as cartes.js
    participant DECK as deck.js
    participant SCRY as scryfall.js
    participant UI as interface

    U->>APP: clic « Importer MTGO »
    APP->>COL: openImport(cible)
    U->>COL: fichier déposé, ou liste collée
    U->>COL: clic « Importer »
    COL->>COL: parseMtgoList(txt)
    Note over COL: quantité, nom, édition entre parenthèses,<br/>section (deck, sideboard, maybeboard, commandant)
    loop chaque ligne
        COL->>CARTES: find(nom)
        alt carte inconnue
            COL->>CARTES: registerCard(buildCard(...)) — marquée unknown
        end
        opt édition relevée
            COL->>CARTES: noterImpression(carte, set, num, qty)
        end
        alt vers la collection
            COL->>COL: S.collection.set(...)
        else vers le deck
            COL->>DECK: deckAdd(carte, qty, options)
        end
    end
    COL->>UI: recalculerAvecProgression(raison)
    COL->>SCRY: completeUnknown(fresh)
    SCRY-->>UI: applyScryfall() puis nouveau rendu
```

### 3.10 Désigner un commandant

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant S as S (état)
    participant UI as interface
    participant SUG as suggestions.js

    U->>APP: clic « ★ » sur une créature légendaire
    APP->>S: S.commander = nom
    APP->>UI: recalculerAvecProgression(raison)
    Note over UI: le commandant entre dans contexteEvaluation() :<br/>son identité couleur écarte des candidates entières
    UI->>SUG: prepareSuggestions() — tout est renoté
    UI->>SUG: renderSuggestions() → lanceEdhrecSiBesoin()
    SUG->>SUG: loadEdhrec() si la signature du commandant a changé
```

### 3.11 Enrichir par Scryfall

Le seul parcours que l'utilisateur ne déclenche pas : il part du rendu lui-même.

```mermaid
sequenceDiagram
    autonumber
    participant SEC as renderB / renderE / renderSuggestions
    participant SCRY as scryfall.js
    participant API as api.scryfall.com
    participant UI as interface

    SEC->>SCRY: queueScryfall(cartes affichées)
    SCRY->>SCRY: besoinScryfall(c) — visuel, texte ou édition manquants
    loop paquets de 75
        SCRY->>API: POST /cards/collection
        alt réponse
            API-->>SCRY: cartes
            SCRY->>SCRY: applyScryfall(sc, cible, imagesOnly)
            Note over SCRY: ce qui change la note incrémente MAJ_CARTES —<br/>un simple visuel ne fait rien recalculer
            SCRY->>UI: renderB(), renderE(), scheduleSave()
        else échec réseau
            API-->>SCRY: erreur
            SCRY->>SCRY: S.scryHS = true
            SCRY->>UI: toast(« Visuels indisponibles »)
        end
    end
    Note over UI: MAJ_CARTES entre dans signatureSuggestions() :<br/>filetSuggestions() constate la péremption et lance<br/>recalculerAvecProgression(raison, {fond:true})
```

Le recalcul de fond ne montre pas de boîte : il gèle l'ordre affiché, avance par tranches et
signale son travail par le liseré des trois sections des propositions. Une carte complétée pendant
qu'on lit ne doit pas interrompre la lecture.

### 3.12 EDHREC

```mermaid
sequenceDiagram
    autonumber
    participant F as renderH / renderF (propositions)
    participant SUG as suggestions.js
    participant NET as EDHREC

    F->>SUG: lanceEdhrecSiBesoin()
    SUG->>SUG: signature du commandant et des commandants secondaires
    SUG->>NET: json.edhrec.com/pages/commanders/<slug>.json
    NET-->>SUG: taux d'inclusion et synergies
    SUG->>F: renderSuggestions() — le panneau EDHREC, ses recommandations<br/>et les étiquettes edhrec paraissent
```

La source est attendue, jamais bloquante : une signature l'empêche de repartir pour un commandant
inchangé, et son absence ne retire rien au classement, qui repose d'abord sur l'analyse des textes.

### 3.13 Acheter sur Cardmarket

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant DECK as deck.js
    participant MARCHE as marche.js
    participant UI as interface

    U->>APP: clic « Acheter » sur une vignette hors collection
    APP->>DECK: buyCard(nom)
    DECK->>DECK: budget à zéro ? — refus annoncé
    DECK->>MARCHE: bestOffer(carte)
    Note over MARCHE: l'offre la moins chère qui passe état,<br/>langue, vendeur, pays et prix maximum
    DECK->>DECK: spent() + offre > budget ? — refus annoncé
    DECK->>DECK: deckAdd(carte, 1, {force:true})
    DECK->>UI: recalculerAvecProgression(raison)
```

### 3.14 Sauvegarder

```mermaid
sequenceDiagram
    autonumber
    participant UI as renderAll / un geste
    participant STOCK as stockage.js
    participant LS as localStorage

    UI->>STOCK: scheduleSave()
    STOCK->>STOCK: minuterie de 700 ms, relancée à chaque appel
    STOCK->>STOCK: save() → snapshot()
    Note over STOCK: état, cartes importées, enrichissements Scryfall,<br/>réglages, plis, groupements
    STOCK->>LS: setItem(STORE_KEY, JSON)
    alt quota dépassé
        LS-->>STOCK: QuotaExceededError
        STOCK->>LS: nouvel essai sans visuels ni textes importés
        STOCK->>UI: toast(« espace de stockage limité »)
    end
```

### 3.15 Synchroniser avec Dropbox

Le tour se fait toujours dans cet ordre : **tirer, fusionner, verser, pousser**. Pousser d'abord
écraserait ce qu'on n'a pas encore lu.

```mermaid
sequenceDiagram
    autonumber
    participant APP as app.js / un geste
    participant NU as nuage.js
    participant DBX as nuageDropbox.js
    participant DROP as Dropbox
    participant FUS as nuageFusion.js
    participant IDB as IndexedDB
    participant STOCK as stockage.js
    participant UI as interface

    APP->>NU: nuageSynchro()
    Note over NU: à l'ouverture seulement (si cochée),<br/>puis sur demande : « Synchroniser maintenant »
    NU->>DBX: dbxLire(chemin)
    DBX->>DBX: dbxJetonValide() — rafraîchit 1 min avant l'échéance
    DBX->>DROP: files/download
    DROP-->>DBX: octets gzip + rev
    DBX-->>NU: paquet distant, rev
    alt aucun fichier là-bas
        NU->>DBX: dbxEcrire(chemin, octets, rev vide)
        Note over DBX: mode « add » : refuse d'écraser<br/>si un fichier est apparu entre-temps
    else le fichier existe
        NU->>IDB: nuageBaseLire() — le fond du dernier accord
        NU->>FUS: fusionnePaquets(base, local, distant)
        Note over FUS: quantités carte par carte, ensembles, scalaires,<br/>cache en union ; les désaccords sont relevés
        alt le distant avait quelque chose à nous apprendre
            NU->>STOCK: nuageVerse() → restore(), puis save()
            NU->>UI: releveAncre() / renderAll() / restaureAncre()
        end
        alt nous avons quelque chose à lui donner
            NU->>DBX: dbxEcrire(chemin, octets, rev lu)
            DBX->>DROP: files/upload, mode update : rev
            alt l'autre appareil a écrit pendant l'aller-retour
                DROP-->>DBX: 409 path/conflict
                NU->>NU: nuageTour() rejoué une fois sur le nouveau distant
            end
        end
        NU->>IDB: nuageBaseEcrire(le fond tel qu'il a atterri)
    end
    NU->>UI: majFenetreParametres() — état, dernier accord, désaccords
```

Revenir à une ancienne version est un parcours à part, qui ne part que sur un bouton :
`openVersionsModal()` liste les révisions (`dbxVersions()`), « Voir… » lit l'une d'elles sans rien
changer (`nuageVersionVoir()`), et « Restaurer cette version » rattrape d'abord un tour ordinaire, verse
la version choisie par `restore()`, puis la pousse comme la plus récente (`nuageVersionRestaure()`). Ce
que la restauration remplace reste dans la liste.

La connexion, elle, ne passe qu'une fois par appareil : `dbxConnexion()` quitte la page vers
Dropbox avec l'empreinte du code de preuve, et `dbxRetourConnexion()` échange le code contre les
deux jetons au rechargement, puis nettoie l'adresse. Le jeton de rafraîchissement ne meurt pas ;
celui d'accès se renouvelle tout seul.

---

### 3.16 Changer de deck

Le geste le plus large de l'atelier : le deck ouvert commande la liste, le commandant, le format, le
budget, les objectifs et les restrictions — donc tout ce qui est retenu, proposé et noté.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant GD as gestesDecks.js
    participant DK as decks.js
    participant S as S (état)
    participant SUG as sugOrdre.js
    participant CAND as candidats.js
    participant UI as interface

    U->>APP: clic « Travailler dessus » sur une vignette
    APP->>GD: gestesDecks('activerDeck', b)
    GD->>DK: activerDeck(cle)
    DK->>S: S.deckActif = cle
    Note over S: rien n'est recopié — `S.deck`, `S.commander`,<br/>`S.format`, `S.budget` sont des vues sur le dossier,<br/>et désignent désormais le nouveau
    DK->>SUG: degeleSuggestions()
    DK->>CAND: invaliderCandidats()
    DK->>DK: invaliderAchats()
    DK->>UI: recalculerAvecProgression(raison)
    Note over UI: le format, les couleurs du commandant et la<br/>restriction du deck entrent dans `signatureCandidats()` :<br/>le vivier est rebâti, la sélection renotée
    UI->>UI: renderAll()
```

Le même enchaînement que `apresReglage()` (`js/fenetres/brouillon.js`), pour la même raison : changer de deck,
c'est demander une autre liste. Ce que le geste **ne** fait pas : toucher à la collection, aux
filtres de l'en-tête, au rangement des listes ni à l'onglet ouvert — tout cela est commun ou relève
de la vue.

### 3.17 Poser une restriction sur un deck

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant FD as fenDeck.js
    participant BR as brouillon.js
    participant GD as gestesDecks.js
    participant RE as restrictions.js
    participant UI as interface

    U->>APP: clic « Configurer » sur une vignette
    APP->>GD: gestesDecks('configDeck', b)
    GD->>FD: openDeckModal(cle)
    FD->>BR: ouvreBrouillon(['decks'], majFenetreDeck)
    Note over BR: `copieEtat()` descend dans les Map et les Set :<br/>le dossier entier est mis de côté, listes comprises
    U->>APP: saisie dans « Coût de mana max »
    APP->>GD: saisieDeck(t)
    GD->>BR: modifieBrouillon(() => majRestriction(cle, valeur))
    GD->>FD: majResumeDeck()
    Note over FD: seul le résumé bouge — réécrire le corps<br/>volerait le curseur du champ qu'on remplit
    U->>APP: clic « Appliquer »
    APP->>GD: gestesDecks('appliquerDeck', b)
    GD->>FD: appliquerDeck()
    FD->>BR: verseBrouillon()
    FD->>UI: filtrerAvecProgression()
    Note over UI: `restrictionOK()` écarte de la collection, du vivier<br/>et du catalogue ; la liste du deck, elle, n'est pas masquée —<br/>`legality()` nomme les cartes fautives
    UI->>UI: renderAll()
```

Dans l'en-tête, la restriction paraît en puce **verrouillée** : `restrictionsActives()` rend un
libellé sans clés à effacer, là où `filtresActifs()` en rend — le rendu n'a donc pas de croix à
dessiner, et le texte mène à cette fenêtre plutôt qu'à celle des filtres.

### 3.18 Basculer d'un onglet à l'autre

Changer d'onglet ne demande aucun rendu — les sections sont déjà peintes, un attribut les
découvre. Sauf les trois listes de propositions, qu'on n'a pas notées faute de regard, et l'analyse,
qu'on n'a pas calculée : c'est ici qu'elles se rattrapent. L'analyse passe **avant** que la page se
découvre, pour que le défilement retrouvé tombe sur la page finale.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant ENT as entete.js
    participant DIF as differe.js
    participant UI as interface
    participant SUG as suggestions.js
    participant ANA as anaSection.js

    U->>APP: clic sur un sous-onglet (ou flèche du clavier), ou sur un espace
    Note over APP: un espace rouvre sa dernière vue :<br/>activerEspace(e) → activerOnglet(DERNIERE_VUE[e] ou la première)
    APP->>ENT: activerOnglet(cle)
    ENT->>ENT: POS_ONGLETS[ancien] = window.scrollY
    ENT->>ANA: rattraperAnalyse()
    alt l'onglet Analyse s'ouvre et sa page a vieilli (ANA_PERIME)
        ANA->>ANA: renderN() : contexteAnalyse(), puis la page entière
        Note over ANA: les parties d'essai ne se rejouent que si<br/>deckSignature() a changé (miseEnPlaceDuDeck)
    else
        ANA-->>ENT: rien
    end
    ENT->>ENT: renderOnglets()
    Note over ENT: les pages changent d'attribut `hidden` ;<br/>l'onglet ouvert perd ses points « travaille » et « perime »
    ENT->>ENT: renderEspaces() (js/socle/espaces.js)
    Note over ENT: l'espace de la vue devient courant, ses sous-onglets paraissent,<br/>les autres se masquent ; son point reprend ceux de ses vues
    ENT->>ENT: window.scrollTo(POS_ONGLETS[cle])
    ENT->>DIF: rattraperSuggestions()
    alt la page ne porte aucune liste de propositions, ou rien n'est périmé
        DIF-->>ENT: rien
    else l'empreinte tient encore
        DIF->>SUG: renderSuggestions()
        Note over SUG: seul l'affichage avait vieilli — une étiquette<br/>« dans le deck », une ligne de budget : rien n'est noté
    else la notation est à refaire
        DIF->>UI: recalculerAvecProgression(raison)
        Note over UI: la suite du §3.2 : tranches, boîte au-delà de 250 ms,<br/>puis renderAll() et restaureAncre()
    end
```

Une seule greffe suffit parce que tout passe par `activerOnglet()` : la barre, les flèches du
clavier et `allerVersSection()`, qui mène à une section d'où qu'on parte.

### 3.19 Lancer un lot de simulations

Le deck testé et les decks de la table deviennent des sièges ; le moteur déroule chaque
partie question après question, les joueurs automatiques répondent, et le pilote rend la main à
la page toutes les vingt-cinq millisecondes.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant SIM as simulation.js
    participant PREP as simPreparation.js
    participant CAR as simCartes.js
    participant MOT as moteur (jeu*.js)
    participant IA as ia*.js
    participant ST as simStats.js
    participant RES as simStockage.js
    participant UI as simSection.js

    U->>APP: clic « Lancer N parties »
    APP->>SIM: lanceSimulation()
    SIM->>CAR: chargeSimCartes(), nomsManquants()
    opt des cartes que personne ne connaît
        CAR->>CAR: chercheFichesScryfall() — par 75, rangées dans IndexedDB
    end
    SIM->>PREP: siegeDeck() — pour chaque siège
    Note over PREP: ficheParNom() joint le script Forge s'il est là<br/>definitionDe() : Forge ou oracle, la mieux comprise, gardée sous mémo
    loop chaque partie g
        SIM->>MOT: creePartie({graine de g, places tournées})
        loop par tranches de 25 ms
            SIM->>MOT: avance(h, agents, 25)
            MOT->>IA: question (priorité, cibles, attaquants…)
            IA-->>MOT: réponse
            MOT-->>SIM: « pause » ou « finie »
            SIM->>SIM: rendMain() — MessageChannel
        end
        SIM->>ST: mesuresPartie(P, places, g)
    end
    SIM->>ST: agrege(mesures)
    SIM->>RES: ajouteLot(lot)
    SIM->>UI: renderK()
```

Rien n'est journalisé pendant un lot : une partie se revoit en la rejouant.

### 3.20 Rejoindre une table

```mermaid
sequenceDiagram
    autonumber
    actor H as Hôte
    actor I as Invité
    participant HS as tableSalon / tableLiaison (hôte)
    participant L as liaison.js
    participant IN as tableInvite.js (invité)

    H->>HS: « + Invité (QR code) » — ajouteInvite()
    HS->>HS: ouvreCamera() — les vraies adresses locales se dévoilent
    HS->>L: creeOffre(jeton) — collecte des candidats
    L-->>HS: 68 octets → base64url
    HS-->>H: QR « …/#rejoindre=… »
    I->>IN: appareil photo, ou « Rejoindre une table » (lecteur intégré)
    IN->>IN: lisOffreTexte(), choix du nom et d'un deck de SON atelier
    IN->>L: repondOffre(offre) — description distante rebâtie (liaisonSdp)
    L-->>IN: 68 octets → base45
    IN-->>I: QR de réponse plein écran, code à taper en dessous
    HS->>HS: scanne() — qrLit ou BarcodeDetector — ou relieCode()
    HS->>L: appliqueReponse() — le canal de données s'ouvre
    IN->>HS: bonjour {nom, fiches du deck, arrêts}
    H->>HS: « Commencer » — commenceTable()
```

### 3.21 Une question à un joueur distant

```mermaid
sequenceDiagram
    autonumber
    participant B as boucleTable (hôte)
    participant M as moteur (avance / repondre)
    participant A as jeuArrets.js
    participant C as canal
    participant IN as table de l'invité

    B->>M: avance() — s'arrête à chaque question (tous les sièges « humains »)
    alt question « voir » (un objet va se résoudre)
        B->>B: montrePile() — vues diffusées, pause, puis repondre(0)
    else siège automatique ou confié
        B->>M: repondre(réponse de l'IA), pauseApres() — geste visible ou nouvelle étape
    else priorité qu'aucun arrêt n'appelle
        B->>A: doitDemander() → non
        B->>M: repondre(passer)
    else question pour l'invité
        B->>C: question (questionPourUI) + vue (vue(P, j)) + journal
        C->>IN: renduTable() — boutons, cartes surlignées
        IN->>C: reponse {n, r}
        C->>B: recoitReponse(j, n, r) — reponseRecevable() ou erreur renvoyée
        B->>M: repondre(r), diffuseVues(), sauveTable()
    end
```

### 3.22 Revoir une partie

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant J as fenJournal.js
    participant SIM as simulation.js
    participant RES as simStockage.js
    participant MOT as moteur (jeu*.js)

    U->>APP: clic sur le numéro d'une partie
    APP->>J: ouvreJournal(lot, k)
    J->>SIM: rejouePartie(lot, k)
    SIM->>RES: lotPerime(lot)
    alt un deck de la table, un comportement ou le moteur ont changé
        RES-->>J: périmé — « rejeu indisponible »
    else
        SIM->>MOT: joueJusquauBout({même graine, mêmes places, journal: true})
        MOT-->>J: P.journal
        J->>J: openDialog() — le journal, tour par tour
    end
```

### 3.23 Télécharger les cartes Forge

Le premier téléchargement se demande dans les paramètres ; ensuite, le démarrage reprend un
téléchargement inachevé et vérifie les mises à jour une fois par semaine.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant DEP as forgeDepot.js
    participant GH as GitHub
    participant IDB as IndexedDB
    participant VUE as forgeVue.js

    U->>APP: clic « Télécharger les scripts »
    APP->>DEP: telechargeForge(true)
    DEP->>IDB: chargeForge() — l'index et les paquets déjà là
    DEP->>GH: listeForge() — commit, contenu de forge-gui/res, deux arbres
    DEP->>DEP: les chemins dont le sha a changé ; vos cartes d'abord (cheminsDeNoms)
    loop dix ouvriers
        DEP->>GH: raw.githubusercontent.com/…/commit/chemin
        DEP->>DEP: indexeForge() — par nom de face
        opt toutes les quatre secondes
            DEP->>IDB: rangeForge() — les paquets modifiés, l'index
            DEP->>VUE: majForgeUI(true)
        end
    end
    DEP->>VUE: forgeChange() — couverture et manques périmés
    Note over VUE: relisGraphe() — si la lecture du graphe change (§3.28)
```

### 3.24 Résoudre une capacité Forge

Une capacité lue dans Forge est une liste d'opérations `forge`, une par table de sa chaîne ;
la pile la résout comme une autre.

```mermaid
sequenceDiagram
    autonumber
    participant PILE as jeuPile.js
    participant OPS as jeuOpsB.js
    participant FA as forgeExecute.js
    participant DEF as forgeDefini.js
    participant EX as forgeExpr.js
    participant API as FORGE_API[api]

    PILE->>OPS: executeOps(ef.ops, ctx)
    loop chaque opération de la chaîne
        OPS->>FA: executeForge(P, op, ctx)
        FA->>FA: memoireForge() — la mémoire de la carte source
        FA->>FA: conditionForge() — Condition*, CheckSVar, IsPresent
        opt Optional$ ou OptionalDecider$
            FA-->>PILE: question « oui » au joueur
        end
        opt UnlessCost$
            FA-->>PILE: question au payeur
        end
        FA->>API: gen(P, t, env)
        API->>DEF: objetsForge() / joueursForge() — cibles, sinon Defined$
        API->>EX: forgeNombre() — NumDmg$, Count$…, X
        API-->>FA: zones, dégâts, jetons, marqueurs, évènements émis
    end
```

---

### 3.25 Une décision cherchée (niveaux moyen et fort)

Entre joueurs automatiques, au niveau moyen ou fort, une question qui tombe sur un point de
reprise — la priorité du joueur actif en phase principale pile vide, la déclaration des attaquants
ou des bloqueurs — n'est pas tranchée par les règles : chaque coup candidat est essayé sur une
copie de la partie, qui sait tout, et la position atteinte est notée.

```mermaid
sequenceDiagram
    autonumber
    participant MOT as moteur (jeu*.js)
    participant AG as iaRecherche.js
    participant RAP as joueur rapide (ia*.js)
    participant CP as jeuCopie.js
    participant EV as iaEvaluation.js

    MOT->>AG: question (priorité, attaquants, bloqueurs)
    AG->>CP: pointDeReprise(P, q)
    alt pas un point de reprise
        AG->>RAP: repond(P, q)
    else point de reprise
        AG->>RAP: candidats — notesPriorite(), combat calculé, règles, passer
        loop chaque candidat
            AG->>CP: essaieCoup(P, q, réponse, horizon, joueurs rapides)
            CP->>CP: copiePartie(P) — définitions partagées
            CP->>MOT: reprise(copie) — repose la même question ?
            CP->>RAP: les questions suivantes, jusqu'à l'horizon
            CP-->>AG: la copie atteinte
            AG->>EV: evalue(copie, joueur)
        end
        AG-->>MOT: le candidat le mieux noté (la réponse rapide à égalité)
    end
```

L'horizon : au niveau moyen, le retour de la pile vide (un sort) ou la fin du combat ; au niveau
fort, la fin du prochain tour du joueur qui décide. Rien ne revient de la copie vers la partie, et
tout est semé : la partie d'un lot se rejoue à l'identique.

### 3.26 Voir une carte en grand, à la table

Un toucher court lève la carte, ou la choisit ; un appui long la montre. Les écouteurs du pointeur
sont dans `app.js`, comme le clic ; la table ne repeint que la couche qui s'ouvre.

```mermaid
sequenceDiagram
    autonumber
    actor U as Joueur
    participant APP as app.js
    participant L as tableLoupe.js
    participant R as tableRendu.js
    participant Q as tableQuestions.js

    U->>APP: pointerdown sur une carte [data-loupe]
    APP->>L: appuiDebut() — minuterie de 380 ms
    alt le doigt glisse (défilement d'une rangée)
        APP->>L: appuiBouge() → appuiAnnule()
    else le doigt reste
        L->>L: ouvreLoupe(id) — TABLE.loupe
        L->>R: renduTable() → peinsRegions() — seule la région « couche » change
        U->>APP: pointerup puis click
        APP->>L: appuiFin(), clicAvale() → le clic est avalé
        U->>APP: « Lancer… » dans la loupe (data-act tAction)
        APP->>Q: repondsTable(i)
    end
    alt toucher court
        APP->>Q: clicCarte(id) — une seule action : levée (3.27) ; plusieurs : la loupe
    end
```

### 3.27 Jouer une carte au bouton de tour

La priorité et le combat se règlent sur la ligne de front, entre les adversaires et son champ. Une
carte se lève d'un toucher, se joue d'un second ou du bouton de tour, ou d'une poussée vers le haut.
Le repeint qui suit fait voyager la carte et en tire les sons, les vibrations et les coups.

```mermaid
sequenceDiagram
    autonumber
    actor U as Joueur
    participant APP as app.js
    participant LV as tableLever.js
    participant F as tableFront.js
    participant Q as tableQuestions.js
    participant R as tableRendu.js
    participant MV as tableMouvements.js
    participant PI as tablePile.js
    participant CP as tableCoups.js
    participant RS as tableRessenti.js

    alt toucher
        U->>APP: click sur une carte de la main (tCarte)
        APP->>Q: clicCarte(id)
        Q->>LV: toucheCarteJouable(q, id) — une action : TABLE.leve
        LV->>R: renduTable() — la carte monte, le bouton dit « Lancer »
        U->>APP: click sur le bouton (tTour) ou second toucher
        APP->>F: faitTour() → repondsTable(i)
    else poussée
        U->>APP: pointerdown, pointermove vers le haut
        APP->>LV: glisseDebut(), glisseBouge() — la carte suit le doigt
        U->>APP: pointerup au-delà du seuil
        APP->>LV: glisseFin() → repondsTable(i), le clic suivant avalé
    end
    Note over R: la vue suivante arrive (hôte ou invité)
    R->>MV: releveTuiles() — avant peinsRegions()
    R->>R: peinsRegions()
    R->>CP: planCoups(vue d'avant, vue d'après) — qui a frappé qui, qui en meurt
    R->>PI: posePile() — le tunnel reprend sa place, ses cartes glissent d'un cran
    R->>R: traceFleches() — les liens d'or suivent les cartes
    R->>MV: rejoueTrajets() — appariées par nom, de la main à la pile ; une créature qu'un coup achèvera reste sur le calque
    R->>RS: ressens(vue d'avant, vue d'après) — sons, vibrations, points de vie, hors ce que les coups montrent
    R->>CP: joueCoups() — élan, choc, entaille ; la carte tranchée
```

### 3.28 Les blessures de combat, à la table

Quand personne ne peut répondre, le moteur enchaînait les bloqueurs et les blessures dans le même
souffle : aucune vue ne montrait qui bloquait qui. À la table, il pose une question « voir » avant les
blessures ; l'hôte la montre un instant, y répond seul, puis laisse aux coups le temps de porter. Chaque
appareil, l'invité comme l'hôte, tire les coups de la différence entre ses deux dernières vues.

```mermaid
sequenceDiagram
    autonumber
    participant H as tableHote.js
    participant M as jeuCombat.js
    participant R as tableRendu.js
    participant CP as tableCoups.js
    participant E as tableEclats.js

    H->>M: repondre() — les bloqueurs déclarés
    M-->>H: degatsCombat() : question « voir », extra.combat (cfg.montreCombat)
    H->>R: montreCombat() → diffuseVues(true) — vue combatVu : attaquants et bloqueurs
    Note over H: un instant (pauseEtape × 1,5)
    H->>M: repondre(0) — les blessures tombent
    H->>R: diffuseVues(true), puis attendre pauseCoups(n)
    R->>CP: planCoups(vue combatVu, vue d'après) — échanges, morts retenues
    R->>CP: joueCoups()
    CP->>E: elan() — doublure sur le calque, traînée, choc
    CP->>E: tranche() ou ecrase() — une fois l'attaquant et le bloqueur passés
```

---

### 3.28 Le graphe change de lecture

Les scripts de Forge arrivent (ou s'effacent), ou l'on bascule le réglage « Lire le graphe et les
rôles dans les scripts » : toutes les cartes connues sont relues, puis la notation est refaite en
arrière-plan. Une carte analysée ensuite — Scryfall qui la complète, l'archive qui la bâtit — passe
par le même aiguillage.

```mermaid
sequenceDiagram
    autonumber
    participant VUE as forgeVue.js
    participant LECT as lectureGraphe.js
    participant AN as analyse.js
    participant GF as grapheForge.js
    participant CAT as categories.js
    participant UI as interface

    VUE->>LECT: relisGraphe() — forgeChange(), ou le réglage
    LECT->>LECT: lectureForgeActive() — le réglage, et 95 % des scripts là
    Note over LECT: même signature qu'avant : rien à faire
    loop par tranches de 15 ms, toutes les cartes (DB et catalogue)
        LECT->>CAT: reanalyser(carte)
        CAT->>AN: analyze(carte)
        AN->>LECT: lectureForgeDe(carte) — le script, s'il est là
        alt un script
            LECT->>GF: analyseForge() — chaque unité ; une inconnue est relue dans le texte
        else aucun
            AN->>AN: analyseTexte()
        end
        AN->>AN: assembleAnalyse() — arcs, déclencheurs, productions
        CAT->>CAT: categories() — les rôles
    end
    LECT->>UI: MAJ_CARTES++, invaliderCandidats(), recalculerAvecProgression(…, {fond})
```

### 3.29 Les visuels gardés sur l'appareil

Quelques secondes après le démarrage, et après chaque sauvegarde, une tournée range chaque face des
decks — les siens et les externes — dans IndexedDB. Une partie fait la même chose pour tous ses
sièges dès son début, et l'hôte en passe la liste à ses invités.

```mermaid
sequenceDiagram
    autonumber
    participant APP as app.js / stockage.js
    participant TH as tableHote.js
    participant VL as visuelsLocaux.js
    participant VI as visuels.js
    participant SF as Scryfall
    participant IDB as IndexedDB
    participant INV as tableInvite.js

    alt la tournée des decks
        APP->>VL: planifieVisuelsDecks() — démarrage, ou scheduleSave()
        VL->>VL: nomsDesDecks(), jetonsDeFiche() de chaque fiche
    else le début d'une partie
        TH->>VL: prechargeVisuelsTable(sièges) — TABLE.visuels
        TH-->>INV: message debut, avec TABLE.visuels
        INV->>VL: prechargeVisuels(noms, jetons, partie)
    end
    VL->>IDB: chargeVisuels() — visuels-index, une seule fois
    VL->>VI: resousVisuels(noms) — facesLocales(), puis /cards/collection par 75
    VI->>VI: noteScryfall() — chaque face sous son nom, avec ses sœurs (fam)
    VL->>VI: resousJetons(jetons) — /cards/search, un par un
    VL->>IDB: relisVisuels() — les images déjà gardées, en adresses blob:
    VL->>SF: telechargeVisuels() — cards.scryfall.io, quatre à la fois, grand et illustration
    VL->>IDB: visuel:<face>:n|a, puis sauveVisuels()
    VL->>VL: renduTable() — la table se repeint avec les images
    opt la tournée des decks
        VL->>IDB: oublieVisuels() — hors des decks et pas vu depuis trente jours
    end
```

### 3.30 Changer de langue

Le choix est un réglage qui agit au clic, comme le mode sombre : une langue se juge à l'œil.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant LG as langue.js
    participant UI as rendu.js
    participant TB as tableRendu.js
    participant FR as cartesFr.js

    U->>APP: change — data-act="langue"
    APP->>LG: changeLangue(l)
    LG->>LG: S.langue = l, scheduleSave()
    LG->>LG: appliqueLangueStatique() — data-t, <html lang>, titre
    LG->>UI: renderAll()
    LG->>LG: la fenêtre des Paramètres, si elle est ouverte, se rouvre
    LG->>TB: REPEINT.charpente = '', renduTable() — table ouverte
    Note over TB: la vue et la question portent des messages codés,<br/>lus par lisMessages() dans la nouvelle langue
    opt passage au français
        LG->>FR: traduitCartes(nomsDesDecks())
    end
```

### 3.31 Traduire une carte

```mermaid
sequenceDiagram
    autonumber
    participant VL as visuelsLocaux.js
    participant FR as cartesFr.js
    participant IDB as IndexedDB
    participant SF as Scryfall
    participant UI as atelier / table

    VL->>FR: prechargeVisuels(noms) — tournée des decks, ou début de partie
    FR->>FR: traduitCartes(noms) — en français seulement, une tournée à la fois
    FR->>IDB: chargeTraductions() — traductions-fr, une seule fois
    loop chaque nom ni traduit ni noté absent
        FR->>SF: /cards/search?q=!"nom" lang:fr
        alt une impression française
            SF-->>FR: printed_name, printed_type_line, printed_text, face par face
            FR->>FR: noteTraduction()
        else 404
            FR->>FR: noté absent, jamais redemandé
        end
    end
    FR->>IDB: sauveTraductions() — au plus toutes les deux secondes
    FR->>UI: renderAll(), renduTable(), rafraichirFiche()
    Note over UI: nomAffiche(), typeAffiche(), texteAffiche(),<br/>surcoucheFr() sur la loupe, la fiche et l'aperçu
```

### 3.32 Générer un deck depuis la collection

Du sous-onglet « Statistiques » : un deck monté avec les seules cartes possédées. Rien n'agit avant le
bouton « Générer » de la fenêtre ; les choix vivent dans `GEN_CHOIX`, non dans `S`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant APP as app.js
    participant GS as gestesStats.js
    participant FG as fenGenere.js
    participant GD as genDeck.js
    participant GV as genVivier.js
    participant NO as notation.js
    participant GT as genTerrains.js
    participant S as S (état)
    participant UI as interface

    U->>APP: clic « Générer un deck… »
    APP->>GS: gestesStats('genOuvre')
    GS->>FG: ouvrirGenere()
    FG->>GV: genCommandants(format, archétype) — classés, sans rien écrire
    U->>FG: choisit format, archétype, commandant (change)
    FG->>FG: reglerGenere() : GEN_CHOIX, fenêtre réécrite
    U->>APP: clic « Générer »
    APP->>GS: gestesStats('genLance')
    GS->>FG: lancerGenere()
    FG->>GD: genererDeck(GEN_CHOIX, progres)
    GD->>GV: genCartes(), genDansIdentite()
    GD->>S: creerDeck(), S.deckActif = nouveau
    Note over S: sans `activerDeck()` : pas de recalcul<br/>complet sur un deck vide
    loop par lots de 8 cartes
        GD->>NO: contexteEvaluation(), noteCarte() + bonus d'archétype
        GD->>S: deckAdd(carte, n)
        GD->>UI: progres(texte, fait, total)
    end
    GD->>GT: genTerrains() — non basiques, puis basiques
    GD->>S: invaliderCandidats(), invaliderAchats()
    FG->>UI: closeDialog(), recalculerAvecProgression()
    FG->>UI: activerOnglet('deck'), toast(bilan)
```

Un échec rend le deck d'avant (`S.deckActif` repose, le dossier neuf est supprimé). Une collection trop
courte donne un deck incomplet, annoncé tel quel dans le message ; rien n'est acheté.

### 3.33 Déclarer les attaquants

```mermaid
sequenceDiagram
    autonumber
    participant T as jeuTour.js
    participant C as jeuCombat.js
    participant I as forgeInterdits.js
    participant B as jeuBandes.js
    participant E as emet()
    participant J as joueur ou IA

    T->>C: declareAttaquants(P)
    C-->>J: question « attaquants » (créatures, défenseurs)
    J-->>C: paires créature → défenseur
    C->>I: attaquePermise() — « ne peut pas attaquer ce joueur »
    C->>C: incitations, attaques forcées, limiteAttaquants()
    C->>C: paieTaxesAttaque(), exertsAttaque()
    C->>B: formeBandes()
    loop chaque attaquant
        C->>C: engageObjet(), sauf vigilance
        C->>E: « attaque » (créature, défenseur, rang)
    end
    C->>E: « attaquants » — une fois pour toute la déclaration
    C->>E: « attaquantsContre » — une fois par joueur ou planeswalker attaqué
```

Trois évènements, parce que les cartes comptent de trois façons : par créature (« whenever ~ attacks »),
par déclaration (« whenever you attack »), par joueur attaqué (« whenever you attack a player »).

### 3.34 Drafter un cube

Du sous-onglet « Cubes ». Le draft vit dans `S.draft` ; la carte choisie mais pas encore prise (`DRAFT_CHOISIE`), non.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant GC as gestesCube.js
    participant FC as fenCube.js
    participant CG as cubeGenere.js
    participant DR as draft.js
    participant BO as draftBots.js
    participant DD as draftDeck.js
    participant S as S (état)
    participant UI as cubeSection.js, draftSection.js

    U->>GC: « Créer le cube »
    GC->>FC: lanceCube()
    FC->>CG: composeCube(réglages, progres)
    CG-->>FC: noms
    FC->>S: creerCube()
    FC->>UI: vueCube('cube')
    U->>GC: « Drafter », puis « Ouvrir les boosters »
    GC->>DR: ouvreDraft(clé, joueurs) — tout est distribué ici
    GC->>UI: vueCube('draft')
    loop 45 prises
        U->>GC: touche une carte
        GC->>UI: choisitCarteDraft() — le cadre et la barre seuls
        U->>GC: « Prendre »
        GC->>DR: prendDraft(nom)
        DR->>BO: choixBot() pour chaque autre siège
        DR->>S: les boosters passent, scheduleSave()
        GC->>UI: renderS()
    end
    UI->>DD: deckTrouveDraft(siège) — quarante cartes chacun
    U->>GC: « Jouer contre lui »
    GC->>DD: rangeDeckDraft() — les deux decks entrent parmi les externes
    GC->>S: S.table.deck, S.table.sieges
    GC->>UI: activerOnglet('jouer')
```

### 3.35 Éprouver un cube avec des bots

De la page d'un cube. Tout se joue dans la page, par tranches ; `EPREUVE` porte l'avancement, et rien n'entre dans `S` hors de la vue ouverte.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant GC as gestesCube.js
    participant EP as epreuve.js
    participant DR as draft.js
    participant BI as epreuveBilan.js
    participant MO as jeuPilote.js
    participant ST as epreuveStockage.js
    participant UI as epreuveSection.js

    U->>GC: « Tester avec des bots », puis « Lancer le test »
    GC->>EP: lanceEpreuve(clé, réglages)
    EP->>EP: prepareCartesEpreuve() — les textes manquants, demandés à Scryfall
    loop chaque draft
        EP->>DR: boostersDraft(), puis tourDraft() sans joueur
        EP->>EP: deckDraft() pour chaque siège
        EP->>BI: noteDraftEpreuve()
        loop chaque duel, chaque partie
            EP->>MO: creePartie(), avance() par tranches de 25 ms
            EP->>BI: notePartieEpreuve()
            EP->>UI: majProgresEpreuve() — la barre seule
        end
    end
    EP->>ST: rangeEpreuve()
    EP->>UI: renderS() — couleurs, paires, cartes, drafts
```

### 3.36 Jouer un cubelet

De la page d'un cubelet. Il ne se drafte pas : son bouton installe le paquet commun dans le salon de « Jouer », à la place des decks.

```mermaid
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant GC as gestesCube.js
    participant CU as cubelet.js
    participant SA as tableSalon.js
    participant TH as tableHote.js
    participant JC as jeuCommun.js
    participant MO as moteur (js/jeu)

    U->>GC: « Jouer » (cubeletJoue)
    GC->>CU: joueCubelet(clé) — S.table.cubelet, quatre joueurs au plus
    CU->>SA: la page « Jouer », sans choix de deck
    U->>SA: « Commencer la partie »
    SA->>TH: commenceTable()
    TH->>CU: siegeCubelet(), fichesCubelet()
    TH->>JC: siegesCommuns() — le premier siège apporte tout
    TH->>MO: creePartie({commun})
    loop chaque action, résolution, étape
        MO->>JC: tientCommun(joueur) — les cartes communes sont à qui agit
    end
    U->>MO: poser une carte face cachée
    MO->>JC: defTerrainCache()
```

## 4. Ce qui périme quoi

Un même clic coûte parfois rien, parfois la notation de vingt mille cartes. Trois mémos l'expliquent,
chacun gardé sous une empreinte : tant que l'empreinte est la même, le travail n'est pas refait.

| Mémo | Ce qu'il garde | Son empreinte | Ce qui la change |
|---|---|---|---|
| `CAND` (`js/suggestions/candidats.js`) | Le vivier tiré du catalogue | `signatureCandidats()` | **Le deck ouvert**, format, couleurs, filtres, **restrictions du deck**, prix maximum, plafond des candidates, légalité, effets isolés |
| `SUG_MEMO` (`js/suggestions/vivier.js`) | La sélection notée et ordonnée | `signatureSuggestions()` | L'empreinte des candidates, **le deck et son commandant**, la collection, le budget du deck, les préférences d'achat, `MAJ_CARTES`, les données EDHREC |
| `NOTES_COLLECTION` (`js/decks/groupes.js`) | Les notes de la collection, pour le tri par score | `signatureSuggestions()` | Les mêmes |
| `ACHATS` (`js/collection/achats.js`) | La liste d'achats de tous les decks | `signatureAchats()` | Les listes de chaque deck et leur drapeau « exemplaires propres », la collection, les préférences d'achat |
| `DEFS` (`js/oracle/definitions.js`) | La définition de jeu de chaque carte | nom, empreinte du texte, comportement manuel, script Forge et jetons, `COMPILO_V` | Le texte oracle, un comportement écrit à la main, un script Forge téléchargé ou mis à jour, le compilateur |
| `MANQUES` (`js/forge/forgeVue.js`) | Ce qu'il manque au moteur pour vos cartes, et pour toute la base | les scripts, le commit, la taille de `FORGE_SAIT`, les decks et les adversaires | Un téléchargement, un deck ou un adversaire modifié, un élément ajouté au moteur |
| `BASES_EVAL` (`js/bots/iaEvaluation.js`) | Le plateau de chaque joueur, pour la note d'une position | la partie et `P.ver` | Tout changement de l'état ; une copie a le sien |
| `LECTURE` (`js/graphe/lectureGraphe.js`) | La lecture que le graphe retient, et les scripts déjà lus | `lectureForgeActive()`, le commit, le nombre de scripts | Un téléchargement achevé, des scripts effacés, le réglage « Lire le graphe… » — qui relit toutes les cartes et augmente `MAJ_CARTES` |
| `COUV_TABLE` (`js/simulation/simSection.js`) | La couverture des decks de la table | `couvertureTable()` | Le deck testé, un autre deck de la table, un comportement, l'archive, les fiches venues de Scryfall, les scripts Forge |

Deux conséquences pratiques :

- **Ajouter ou retirer une carte du deck renote tout — mais sous les yeux seulement.** Le deck
  fait partie de l'empreinte des suggestions ; il n'y a pas de renotation partielle, d'où le
  recalcul à tranches plutôt qu'un rendu direct. Hors d'une page de propositions, cette renotation
  est remise à l'ouverture de la page qui en a besoin (§3.18) : le geste ne coûte alors que le
  rendu des sections qu'on regarde.
- **Changer de deck renote tout aussi.** `S.deckActif` entre dans l'empreinte des candidates, et le
  format, le commandant et la restriction du deck avec lui.
- **La liste d'achats ne coûte rien à l'en-tête.** `spent()` y est appelé à chaque rendu et fait une
  estimation d'offre par carte manquante ; la liste consolidée referait ce travail pour chaque deck,
  d'où son mémo — et seule la section `secJ` la demande.
- **Replier, grouper, trier ne renotent rien.** Ces gestes ne touchent aucune empreinte : ils
  redessinent, et rien de plus. Seul le premier tri par score de la collection paie une notation,
  une fois.

`invaliderCandidats()` (`js/suggestions/candidats.js`) vide le premier mémo à la main, quand un réglage
change le vivier sans que l'empreinte suffise à le dire. `apresReglage()` l'appelle pour tout
réglage venu d'une fenêtre, et `degeleSuggestions()` lève au passage l'ordre gelé : un nouveau
filtre demande une autre liste, pas l'ancienne dans son ancien ordre.
