# Premier lot | De J13 au catalogue autonome de J19

## Préparer J19 avant d'écrire J14

**Brief à adapter pour l'élève.** "Tu construis un petit catalogue de lieux pour une association. Une personne doit pouvoir consulter toute la collection, retrouver un lieu par une partie de son titre, restreindre les résultats à une catégorie et revenir à la liste complète. Deux lieux peuvent porter le même nom. L'association doit pouvoir changer le contenu de la collection sans réécrire la recherche."

Distinguer trois jeux de données. J14 reprend les trois entrées retrouvées dans les fichiers de J13. J19 se construit sur une collection personnelle ou une collection d'entraînement fournie. Le fichier joint `j19-lieux.json` est un jeu fictif inédit destiné au contrôle de transfert. À ce stade, intégrer les objets dans un fichier JavaScript chargé par la page élève. La lecture d'un JSON à distance relève de J27–J33. Adapter au besoin les noms de champs à la convention de CodeCraft en gardant leurs valeurs et les oracles ci-dessous.

Le starter livre les fichiers HTML/CSS reliés, des contrôles nommés, une zone de résultats et les données. L'élève complète le calcul, le rendu et les événements à partir d'instructions en français. Préparer une correction lançable, accessible après tentative, avec l'explication des choix. Pour le premier contact avec Git, fournir une procédure locale testée pour ouvrir le dépôt d'exercice, consulter le diff de son changement puis créer et retrouver son commit.

## Construire J14 comme page modèle

| Partie de la page | Contenu à produire |
| --- | --- |
| Objectif | Constituer un nouveau tableau des lieux qui appartiennent à une catégorie fixée dans le code. Le résultat s'observe dans la console. |
| Point de départ | Réutiliser le code final utile de J13 et ses trois fiches. Nommer le fichier à ouvrir ou à télécharger et montrer comment le lancer. Déduire les titres et les nombres attendus de ces fiches réelles. |
| Prévision | Faire désigner les fiches qui doivent rester, dans leur ordre initial. Faire tracer le premier tour avec la catégorie du lieu et l'état du nouveau tableau. |
| Essai guidé | Introduire un tableau vide avant la boucle, parcourir avec `for...of`, comparer la catégorie et ajouter avec `push()`. Expliquer où et pourquoi a lieu chaque action. |
| Mission autonome | Changer pour une autre catégorie présente si le jeu le permet, essayer une catégorie absente, puis ajouter une fiche correspondant au critère. Faire prédire les résultats avant l'exécution. |
| Indices à révéler | 1. Quand crée-t-on le tableau de résultats ? 2. Quelle propriété du lieu courant comparer ? 3. Quelle instruction doit dépendre du test ? |
| Aide à partir d'une observation | Si les lieux non retenus apparaissent, regarder où se trouve l'ajout. Si une seule fiche subsiste malgré plusieurs correspondances, suivre le moment où le tableau est recréé. |
| Réussite | Le résultat garde l'ordre, un critère absent rend une liste vide, la source conserve ses entrées. L'élève explique la décision répétée pour chaque lieu. |
| Avec un prof | Faire verbaliser deux tours, modifier une donnée et faire prédire le nouveau résultat. L'élève solo dispose déjà de tout le matériel nécessaire. |

## Répartir les aides sur le lot

J15 isole le prédicat puis le passe à `filter()`. J16 retrouve une fiche par identifiant malgré un titre identique. J17 sépare modification du tableau et modification d'une fiche partagée. J18 relie le sélecteur au rendu sans accumulation de cartes et donne un premier statut accessible. J19 enseigne les trois opérations sur le texte avant le brief autonome. Les élèves peuvent consulter les leçons précédentes. Le corrigé du projet explique aussi une erreur plausible et sa correction.

## Recette reproductible de J19

Correspondance partielle sur le titre, après suppression des espaces aux extrémités de la saisie et comparaison en minuscules. Les accents gardent leur valeur. La catégorie sélectionnée correspond exactement à la catégorie de la fiche. Le choix "Toutes" désactive ce seul critère. Une recherche vide désactive le critère texte. Conserver l'ordre de la collection et rendre chaque identifiant une seule fois. Les titres identiques restent visibles séparément.

| Essai | Action | Identifiants visibles, dans l'ordre |
| --- | --- | --- |
| T01 | Ouvrir le catalogue avec sa collection de contrôle | l01, l02, l03, l04, l05 |
| T02 | Saisir `  pOrT  ` avec "Toutes" | l01, l03, l04 |
| T03 | Garder la saisie de T02 et choisir "nature" | l04 |
| T04 | Effacer le texte en gardant "nature" | l02, l04 |
| T05 | Saisir `galerie` en gardant "nature" | Aucun. Un message explique le résultat vide. |
| T06 | Après T05, activer "Réinitialiser" au clavier | l01, l02, l03, l04, l05. Champ vide et catégorie "Toutes". |
| T07 | Saisir `Atelier du Port` avec "Toutes" | l01, l03. Les deux cartes existent indépendamment. |
| T08 | Réinitialiser, puis sélectionner "culture", "loisirs" et de nouveau "culture" | l01, l05 à la fin. Deux cartes. |
| T09 | Depuis l'état initial, ajouter dans les données une fiche l06 intitulée "Phare du Port", de catégorie "nature". Chercher `port` dans "nature". | l04, l06. Le code de recherche reste identique. |

Faire également T02 à T06 au clavier, vérifier que le focus reste utilisable au changement de résultats et contrôler le texte du statut. Pour une annonce par lecteur d'écran, consigner le navigateur, l'outil et le résultat effectivement observé. Un contrôle de balisage seul se décrit comme tel.

**Livraison du lot.** Six leçons ou projets utilisables depuis le catalogue, départs et corrections nécessaires, accès J13 → J14 et navigation jusqu'à J19, données de vérification, résultats des essais et consigne de reprise Git. Donner le chemin de la première page à ouvrir pour la relecture. Un essai mené par Codex permet de contrôler le fonctionnement. Un retour d'élève pourra ensuite renseigner la difficulté et le temps actif.
