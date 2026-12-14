# Python · Cadrage du pilote en trois étapes

Format intégré aux 20 modules de [Premiers pas avec Python](../content/pathways/python-debutants.json). Le périmètre couvre les quatre parties actuelles, de la prise en main de Thonny au quiz. Les niveaux futurs restent dans la [roadmap Python](roadmap-python.md).

## Le problème à résoudre

Un élève doit pouvoir répondre à trois questions en regardant la page. Que dois-je comprendre ? Où dois-je écrire mon programme ? Comment saurai-je que j’ai réussi ?

Le catalogue contient 16 leçons et 4 projets. Chaque page présente trois cartes. Les 161 consignes conservent chacune un indice simple. Les exemples restent lisibles dans CodeCraft et les essais se font dans Thonny. Les bonus et les dépannages ponctuels se déplient à la demande.

## Une leçon dans deux fenêtres

Garder le titre et l’objectif existants. Afficher trois cartes principales. L’élève peut suivre le chemin obligatoire sans ouvrir un indice, un dépannage ou un bonus.

| Carte                                    | Ce que fait l’élève                                                                             | Limite à respecter                                                                                            |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Comprendre · À lire dans CodeCraft**   | Observer un exemple court et repérer la nouveauté.                                              | Aucun fichier à créer ici. Un exemple suffit pour expliquer la notion.                                        |
| **Essayer avec le modèle · Dans Thonny** | Ouvrir ou créer le fichier nommé, prévoir un résultat, exécuter, changer une chose et comparer. | Donner le modèle au moment de l’essai. Préciser ce qui va dans l’éditeur et ce qui se saisit dans la console. |
| **Faire seul · Dans Thonny**             | Réaliser une variante personnelle et la relancer avec un autre cas.                             | Annoncer le fichier à garder et le résultat observable. Terminer par un court « À retenir » dans la carte.    |

Pour les quatre projets, les cartes deviennent « Ta mission », « Préparer dans Thonny » et « Construire ton projet ». La deuxième carte permet de reprendre une version courte qui fonctionne avant d’assembler le projet complet.

Introduire une technique au moment où elle devient utile. Si une leçon comporte plusieurs notions indispensables, alterner de courts essais dans la deuxième carte. Une erreur volontaire fait partie du travail dans la leçon de diagnostic. Ailleurs, placer son dépannage près de la consigne concernée.

**Fichiers.** Le chemin principal utilise un à trois fichiers par module, y compris ceux repris du cours précédent. Garder le fichier courant pour une modification réversible. Nommer explicitement le fichier source et la copie lorsqu’il faut protéger un modèle, conserver une version personnelle ou comparer deux programmes. Remettre le programme dans l’état attendu pour la suite avant de quitter la carte. Aucun téléchargement de squelette à chaque exercice.

**Résultats.** Conserver les cadres éditeur et console. Montrer une sortie fixe seulement pour un extrait complet et vérifié. Pour une saisie, donner une réponse à essayer et l’effet attendu. Pour un tirage, annoncer ce qui peut varier et ce qui doit rester stable. Pour une erreur, demander d’abord quelle ligne examiner. CodeCraft reste un support de lecture, Thonny exécute le programme.

**Aides.** Un clic sur « Voir un indice » révèle une seule explication directe, avec la ligne utile si nécessaire. Les consignes de sauvegarde, d’arrêt, de reprise et les critères de réussite restent visibles. Regrouper les prolongements facultatifs sous la tâche concernée. Conserver les critères détaillés et les pistes d’accompagnement dans le guide professeur.

## Exemple pilote · Variables et valeurs

La leçon [Variables et valeurs](../content/modules/python/python-variables.json) permet de vérifier la méthode sur une difficulté fréquente avant de l’étendre.

1. **Comprendre.** Comparer `print(personnage)` et `print("personnage")` après `personnage = "Luna"`. Faire distinguer la valeur et le mot écrit entre guillemets.
2. **Essayer avec le modèle.** Dans `variables.py`, remplacer seulement « Luna » par un prénom fictif. Prédire quelle ligne changera, puis exécuter. Conserver l’essai. Dans `remplacement.py`, utiliser le second modèle pour observer deux valeurs successives du même nom.
3. **Faire seul.** Dans `personnage.py`, créer deux informations fictives et afficher leurs valeurs. Modifier une seule valeur puis l’afficher à nouveau. Après redémarrage de l’interpréteur, le fichier doit reproduire les trois lignes dans l’ordre. L’élève peut désigner l’affectation qui explique la dernière ligne.

Le cas du nom inconnu devient une aide ponctuelle. La réutilisation d’une valeur à trois endroits reste facultative. Le professeur peut demander quelle ligne restera identique avant d’autoriser l’exécution.

## Variante pour les quatre projets

Garder trois cartes et le même environnement. **Ta mission** décrit le programme attendu avec un exemple de comportement. **Préparer dans Thonny** fait réussir une première interaction minimale. **Construire ton projet** laisse l’élève choisir ses textes, organiser la suite et éprouver le programme. Un projet peut prendre plusieurs séances. Donner un point de reprise précis après le premier programme qui fonctionne.

L’élève seul dispose des entrées à essayer et des résultats à comparer. Le professeur utilise le même programme et propose une entrée différente pour vérifier que l’élève sait anticiper puis expliquer. Garder les solutions complètes des projets hors du chemin de réalisation.

## Progression et preuves de réussite

Chaque partie garde son ordre, ses cinq modules et son projet. Les essais ci-dessous sont les points de contrôle prioritaires lors de l’adaptation. Les autres objectifs et variantes utiles restent attachés à leurs activités.

| Partie | Leçon ou projet                      | Preuve observable                                                                                                                                             |
| ------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | Premiers pas avec Thonny             | Créer, fermer, retrouver et relancer `accueil.py` en conservant `bonjour.py`. Garder les repères Écrire, Enregistrer, Exécuter.                               |
| 1      | Afficher des messages                | Prévoir l’ordre de trois lignes puis le changer en déplaçant une instruction.                                                                                 |
| 1      | Variables et valeurs                 | Distinguer nom et texte, puis remplacer une valeur sans changer l’autre.                                                                                      |
| 1      | Poser une question                   | Saisir deux réponses différentes au fil de deux exécutions sans modifier le code.                                                                             |
| 1      | **Une conversation interactive**     | Conserver trois réponses distinctes et les réutiliser à la fin. Changer uniquement la deuxième réponse au second essai.                                       |
| 2      | Nombres et calculs                   | Pour un bonus de 4, obtenir 7 puis 14 avec les saisies 3 et 10. Expliquer la conversion.                                                                      |
| 2      | Comprendre et corriger une erreur    | Retrouver une ligne fautive, corriger sa cause et repérer aussi un résultat faux sans message d’erreur.                                                       |
| 2      | Faire un choix                       | Essayer 4, 5 et 6 clés pour un seuil de 5, puis choisir les essais nécessaires pour un autre seuil.                                                           |
| 2      | Plusieurs possibilités               | Obtenir une seule issue pour 2, 3, 7 et 8 clés. Justifier l’ordre des branches.                                                                               |
| 2      | **Une aventure à choix**             | Tester les trois destinations et une saisie inconnue. Retrouver la fin commune dans les quatre cas.                                                           |
| 3      | Répéter un nombre de fois            | Prévoir la dernière valeur de `range` et reconnaître un parcours vide.                                                                                        |
| 3      | Répéter tant que                     | Tester zéro puis deux passages. Repérer la nouvelle saisie qui permet de sortir et savoir arrêter une boucle bloquée.                                         |
| 3      | Compter et calculer un score         | Sur quatre tours, distinguer deux bonnes réponses des six points obtenus.                                                                                     |
| 3      | Tirer un nombre au hasard            | Comparer un tirage réutilisé à plusieurs appels. Deux valeurs égales restent possibles.                                                                       |
| 3      | **Trouver le nombre mystère**        | Dans une copie avec secret fixé à 7, une réussite immédiate compte un essai. Les propositions 5, 9 et 7 en comptent trois. Revenir au jeu avec tirage unique. |
| 4      | Regrouper des valeurs dans une liste | Ajouter un quatrième élément, prédire la longueur et vérifier l’ordre du parcours.                                                                            |
| 4      | Explorer et préparer du texte        | Tester majuscules, espaces extérieurs et réponse vide. Expliquer ce que la préparation du texte conserve.                                                     |
| 4      | Définir et appeler une fonction      | Modifier le corps une fois et prévoir les changements sur deux appels avec des arguments différents.                                                          |
| 4      | Renvoyer un résultat                 | Réutiliser un résultat numérique. Dans `mon_point.py`, obtenir 1, 0 et 0 pour une réponse juste, fausse et vide face à un mot attendu non vide.               |
| 4      | **Mon quiz personnalisable**         | Passer d’une question à trois appels comptés une seule fois chacun. Vérifier les scores 3, 0 et un score mixte avec réponse vide.                             |

## Vérifier la compréhension sans ajouter de page

Placer la prédiction juste avant la manipulation concernée. Pour le score, elle intervient au début de la création personnelle afin que les élèves puissent immédiatement tester leur hypothèse. Dans les leçons sur les variables, les seuils et le retour d’une fonction, elle accompagne le modèle guidé. Faire justifier la réponse puis lancer le programme. L’observation des écarts sert de correction. Aucun score de progression ni suivi automatique. Le quiz final reste un programme conçu par l’élève.

## Reprendre un projet après une pause

| Projet         | Fichier et essai de reprise                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Conversation   | Relancer `conversation.py` avec deux pseudos. Quand le message reprend chacun des pseudos, ajouter les deux autres questions.                                                                    |
| Aventure       | Vérifier que `aventure.py` accepte `tour` et refuse `lune`. Continuer dans `mon_aventure.py`.                                                                                                    |
| Nombre mystère | Garder `comparaison_mystere.py` avec un secret de 6. Créer le jeu aléatoire dans `mon_nombre_mystere.py`. Vérifier les indices et le compteur dans `test_nombre_mystere.py` avec un secret de 7. |
| Quiz           | Repartir de la fonction de `mon_point.py` ou du modèle lié depuis la préparation. Dans `quiz.py`, vérifier une question et un seul appel compté avant de passer à trois.                         |

## Découpage des lots

1. **Partie 1 en pilote.** Commencer par Variables et valeurs, vérifier le cas particulier de Thonny, puis terminer les cinq modules jusqu’à la conversation. Relire le parcours une fois avec toutes les aides fermées. Valider une leçon et un projet avant généralisation.
2. **Partie 2.** Préserver les erreurs intentionnelles et les essais aux frontières. Vérifier la réutilisation de la saisie dans les trois destinations.
3. **Partie 3.** Traiter explicitement l’arrêt des boucles, le compteur et les essais reproductibles du jeu.
4. **Partie 4.** Préserver le passage de la comparaison de texte à une fonction qui renvoie des points, puis à un quiz complet. Revoir les transitions entre les quatre parties.

### Contrôles pour chaque lot

- Conserver les identifiants des modules, activités et tâches ciblées, les liens directs, la navigation et les 20 guides. Ne modifier ni la barre latérale ni le pied de page.
- Réutiliser les blocs imbriqués du pilote Web. Vérifier le traitement particulier de `preparer` et du lien Thonny dans [le routeur](../src/student/router.mjs). Un bloc `bilan` dans la dernière carte évite le second « À retenir » automatique.
- Dans [les tests Python](../tests/python.test.cjs) et [ceux du dernier lot](../tests/python-lot7.test.cjs), adapter les recherches limitées au premier niveau pour retrouver les blocs imbriqués. Conserver les assertions de fond, notamment les exemples, les sorties, les erreurs et les transitions.
- Régénérer le catalogue, lancer `npm run check:target -- python` pendant les adaptations puis `npm run check` sur le lot terminé. Vérifier au clavier les indices et les liens directs, puis les largeurs 1280, 390 et 320 pixels. Voir les [contrôles du dépôt](verification-developpement.md).
- Distinguer les résultats automatiques des observations dans Thonny. Pour l’essai en classe, laisser l’élève démarrer sans reformuler la consigne. Noter où il écrit, quel fichier il relance et comment il reconnaît la réussite. Une erreur d’orientation conduit à revoir la consigne avant d’ajouter une explication.
