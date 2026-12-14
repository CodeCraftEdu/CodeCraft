# GDevelop · Cadrage du pilote en trois étapes

**État du pilote.** Le lot 1 est intégré dans [Mes premiers jeux avec GDevelop](../content/pathways/gdevelop-debutants.json). Les lots 2 et 3 restent à adapter. Le projet « Ma scène explorable » termine la quatrième leçon. Les murs, la collecte et le score restent dans la [roadmap](roadmap-gdevelop.md).

## Diagnostic avant adaptation

Les quatre pages séparent préparation, exemples, exercice guidé, autonomie et bonus. Pourtant, l’élève agit déjà pendant l’exemple. Dans GD02, il remplace le dessin des jetons puis retrouve une consigne qui suppose le remplacement commencé par le professeur. Dans GD03, il faut une copie préparée et un exercice à trous fourni en classe. En autonomie, il manque un point de départ pour ces essais.

Le fil conducteur est **une scène que l’élève enrichit et retrouve à la séance suivante**. La question à poser à chaque changement de carte est simple. L’élève sait-il s’il doit observer le schéma, agir dans l’éditeur ou lancer l’aperçu pour vérifier son choix ?

## Trois cartes

| Carte | Rôle | Critère de réussite |
| --- | --- | --- |
| **Comprendre · À lire dans CodeCraft** | Montrer le résultat recherché et le repère visuel utile. Distinguer scène, objet ou événement selon la leçon. | L’élève peut décrire ce qu’il va observer avant d’ouvrir l’éditeur. |
| **Essayer avec le modèle · Dans GDevelop** | Indiquer le projet à reprendre et l’élément à sélectionner. Placer chaque manipulation juste avant son essai en aperçu. | Un premier résultat fonctionne. L’élève sait quelle action l’a produit. |
| **Faire seul · Dans GDevelop** | Confier un choix personnel, préciser ce qui doit rester identique et intégrer le test à la tâche. Terminer par la sauvegarde utile et un court « À retenir ». | L’élève fait une modification différente de l’exemple et peut en montrer l’effet. |

Conserver les schémas près de la manipulation concernée si l’élève doit s’y référer pendant la construction. Un indice donne une aide directe en un clic. Les bonus et dépannages restent repliés. Garder visibles les précautions de sauvegarde et les gestes nécessaires pour revenir à un projet fonctionnel.

Deux vérifications intermédiaires suffisent pour cette étape. Dans GD02, faire prévoir combien de jetons changeront avant de remplacer l’image. Dans GD03, faire prévoir l’état du message après relâchement si la règle Masquer manque. Révéler l’explication après la réponse ou l’essai. Dans GD01 et GD04, la réouverture et le trajet fournissent déjà une preuve observable.

## Lots dans l’ordre du catalogue

### Lot 1 · Créer et piloter (intégré)

**Reprise pour GD02.** L’élève conserve son dossier d’origine avec `jeu.json` et `images/`. Dans Jeu, Personnage est pilotable avec les flèches, sans rotation ni diagonales, à la vitesse choisie. Le bonus avec diagonales se fait sur une copie. Les essais du site couvrent les deux téléchargements, le passage de GD01 à GD04, un indice au clavier et les liens vers les deux bonus. Restent à confirmer dans GDevelop les réglages, les manipulations et la réouverture, puis l’autonomie en classe.

- [GD01 · Mon premier projet GDevelop](../content/modules/jeux-video/gdevelop-projet.json). Montrer le lien entre scène et aperçu. Extraire le [kit](../resources/gdevelop/kit/NOTICE.txt) une fois dans un nouveau dossier. L’élève crée lui-même `mon-premier-jeu/jeu.json` à côté de `images/`, crée la scène Jeu et place Personnage. Il choisit ensuite un autre départ, enregistre, ferme et rouvre. Vérifier à la fois l’image et sa position. La copie intégrale reste facultative à ce stade.
- [GD04 · Déplacer mon personnage](../content/modules/jeux-video/gdevelop-deplacement.json). Reprendre Personnage, ajouter le déplacement vu du dessus et garder quatre directions sans rotation. Faire comparer deux vitesses sur le même trajet puis laisser choisir un aller-retour. Vérifier les commandes et le réglage après réouverture.

**Premier essai pédagogique sur GD04.** Dans CodeCraft, distinguer le départ préparé dans la scène et la position atteinte en aperçu. Dans GDevelop, partir du centre, donner le focus à l’aperçu, maintenir puis relâcher une flèche. Relancer du même départ et modifier uniquement la vitesse maximale pour comparer. Les valeurs 120 et 240 restent des exemples à éprouver dans la version utilisée. En autonomie, rejoindre une zone choisie avec un changement de direction, revenir et expliquer son réglage. Le professeur peut déplacer la zone à viser et observer si l’élève ajuste sa vitesse sans changer son départ.

### Lot 2 · Distinguer un objet et ses exemplaires

[GD02 · Placer mes personnages et mes objets](../content/modules/jeux-video/gdevelop-objets.json). Créer un seul objet Jeton et en placer trois exemplaires espacés. Déplacer un exemplaire puis remplacer une seule fois l’image commune avec `jeton-alternatif.png`. Comparer ce qui a changé et ce qui a gardé sa position. Introduire ensuite X et Y, avec Y croissant vers le bas dans la vue par défaut. En autonomie, disposer quatre exemplaires, en déplacer un seul et sauvegarder la scène.

Conserver l’entrée directe avec un personnage immobile. Si le déplacement manque au moment du projet final, renvoyer à la manipulation de GD04 avant le test de pilotage. Préserver les réglages de l’élève qui a déjà fait GD04.

### Lot 3 · Construire une interaction et terminer la scène

[GD03 · Quand ceci arrive, fais cela](../content/modules/jeux-video/gdevelop-evenements.json). Créer Message et vérifier sa lisibilité. Construire les deux événements sur Espace, puis observer le message masqué au repos, visible pendant le maintien et masqué au relâchement. Refaire l’essai une deuxième fois.

Enregistrer et fermer le projet fonctionnel avant de copier tout le dossier. Dans la copie, retirer la règle Masquer, observer la panne et restaurer la paire. Afficher directement dans CodeCraft le cas à compléter avec F et son action manquante. Revenir explicitement au projet d’origine avant de personnaliser la scène.

La troisième carte porte le projet **Ma scène explorable**. Conserver un personnage pilotable, au moins trois exemplaires d’un même objet et un indice personnel. Choisir une touche libre distincte des flèches, changer les deux conditions et vérifier que l’ancienne commande ne fait plus rien. Refaire le test avec une autre touche libre, enregistrer et rouvrir. Intégrer les cinq repères du bilan à la présentation du projet, sans ajouter une quatrième carte.

## Contrôles à intégrer à chaque lot

- Conserver l’ordre GD01 → GD04 → GD02 → GD03, les URL, les quatre guides, les cinq schémas, le kit et les 22 identifiants de tâches existants, bonus compris. Garder `autonomie` comme cible de `projectBlockId` pour GD03.
- Adapter [les assertions GDevelop](../tests/gdevelop.test.cjs) qui cherchent des tâches uniquement au premier niveau. Vérifier dans les cartes imbriquées les identifiants, leur ordre, les aides et les liens directs. Contrôler le projet de fin d’étape avec ses deux tâches et son bilan.
- Dans [les tests navigateur](../tests/student-browser.cjs), compléter les captures ciblées de GD01 par les manipulations de GD04, GD02 et GD03. Vérifier les schémas à petite largeur, les indices au clavier, le passage d’une leçon à l’autre et l’accès au guide.
- Après modification des contenus, reconstruire le catalogue, lancer `npm run check:target -- gdevelop` puis `npm run check` sur le résultat final. Voir les [contrôles du dépôt](verification-developpement.md).
- Dans GDevelop bureau en français, noter la version, rejouer la création, les vitesses, le changement d’image, les événements et la réouverture finale. Les tests du site ne valident pas ces manipulations.
- En classe, observer le premier geste réalisé sans reformulation, le passage de l’éditeur à l’aperçu et le fichier rouvert. Dans chaque guide, distinguer l’aide pour trouver une commande de l’aide pour choisir la règle.
