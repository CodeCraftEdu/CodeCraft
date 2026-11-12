# Réorganisation du Web en cinq parties

Cadrage du 9 novembre 2026. Les quatre premières parties sont intégrées. La cinquième reste prévue dans la [feuille de route Web](roadmap-web.md).

## Présentation proposée

La page Web propose des entrées numérotées par partie. Chaque entrée ouvre sa première leçon et son sommaire. Les quatre premières parties disposent déjà de contenus. La cinquième rejoint cette page lorsque son premier lot JavaScript est utilisable.

Chaque partie possède un identifiant propre. Les anciens parcours restent disponibles pour les anciennes adresses et les suivis professeur. La nouvelle page Web présente les entrées thématiques.

| Partie                                      | Identifiant proposé | Modules existants | Réalisation principale                           |
| ------------------------------------------- | ------------------- | ----------------- | ------------------------------------------------ |
| Construire avec HTML                        | `web-html`          | 11                | Une mini-page, puis son document complet         |
| Mettre en forme avec CSS                    | `web-css`           | 8                 | Une carte personnelle                            |
| Organiser la page et l’adapter aux écrans   | `web-mise-en-page`  | 4                 | Une collection de cartes adaptée à deux largeurs |
| Créer un mini-site                          | `web-mini-site`     | 2                 | Deux pages reliées avec une feuille CSS commune  |
| Rendre une page interactive avec JavaScript | `web-javascript`    | 0                 | À cadrer au premier lot JavaScript               |

L’identifiant de parcours `web-mini-site` et celui du projet homonyme restent distingués par les routes `#parcours/` et `#module/`.

## Répartition et ordre des modules

Chaque ligne correspond à un fichier de contenu unique. Les exercices de reprise peuvent être passés depuis le sommaire si les notions sont déjà comprises. Leur rôle doit être annoncé dans leur introduction lors de l’intégration.

### Partie 1. Construire avec HTML

| Ordre | Module conservé                                                                   | Rôle                                                                                     |
| ----- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 1     | [Titres et paragraphes](../content/modules/web/html-titres-paragraphes.json)      | Première structure de texte                                                              |
| 2     | [Listes HTML](../content/modules/web/html-listes.json)                            | Regrouper des éléments                                                                   |
| 3     | [Mini-page des fondations](../content/modules/web/html-mini-page-fondations.json) | Courte reprise titres, paragraphes et listes. Intitulé proposé « Ma première mini-page » |
| 4     | [Liens HTML](../content/modules/web/html-liens.json)                              | Relier texte cliquable et destination                                                    |
| 5     | [Révision HTML](../content/modules/web/html-revision.json)                        | Reprise facultative des textes, listes et liens                                          |
| 6     | [Images HTML](../content/modules/web/html-images.json)                            | Source et texte alternatif                                                               |
| 7     | [Mini-page HTML complète](../content/modules/web/html-mini-page.json)             | Projet de contenu dans CodePen                                                           |
| 8     | [Structure d’un document HTML](../content/modules/web/html-document.json)         | Passer au fichier complet et distinguer head/body                                        |
| 9     | [Fichiers et chemins](../content/modules/web/html-fichiers-chemins.json)          | Retrouver les ressources locales                                                         |
| 10    | [Parent et enfants](../content/modules/web/html-parent-enfants.json)              | Comprendre l’imbrication des éléments                                                    |
| 11    | [Organiser une page en zones](../content/modules/web/html-zones.json)             | Structurer selon les rôles des zones                                                     |

Le défi « Mini-page HTML complète » précède le document complet parce qu’il porte actuellement sur le contenu du panneau HTML de CodePen. Son introduction doit expliciter ce résultat. Un élève peut enrichir la même page au passage aux fichiers.

Les trois activités de mini-page/révision ont des périmètres différents. Conserver leurs adresses et leurs exercices, tout en explicitant les reprises proposées selon le besoin de l’élève.

### Partie 2. Mettre en forme avec CSS

| Ordre | Module conservé                                                                          | Rôle                                             |
| ----- | ---------------------------------------------------------------------------------------- | ------------------------------------------------ |
| 1     | [Découvrir le CSS](../content/modules/web/css-decouverte.json)                           | Sélecteur, propriété et valeur                   |
| 2     | [Classes et couleurs CSS](../content/modules/web/css-classes-couleurs.json)              | Cibler et réutiliser une classe                  |
| 3     | [Mon affiche numérique](../content/modules/web/web-affiche-numerique.json)               | Projet court facultatif avec les premiers styles |
| 4     | [Relier une feuille de style](../content/modules/web/css-feuille-style.json)             | Organiser HTML et CSS dans deux fichiers         |
| 5     | [Rendre les textes lisibles](../content/modules/web/css-textes-lisibles.json)            | Taille, police et interligne                     |
| 6     | [Boîtes et espacements](../content/modules/web/css-boites-espacements.json)              | Contenu, padding, bordure et margin              |
| 7     | [Dimensions et images dans une carte](../content/modules/web/css-dimensions-images.json) | Largeur disponible et proportions                |
| 8     | [Ma carte personnelle](../content/modules/web/web-carte-personnelle.json)                | Synthèse du HTML et des premiers styles          |

Une entrée directe dans cette partie renvoie vers les notions HTML nécessaires. La liaison d’une feuille CSS suppose de savoir créer un document complet et retrouver ses fichiers.

### Partie 3. Organiser la page et l’adapter aux écrans

| Ordre | Module conservé                                                                                       | Rôle                                                     |
| ----- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 1     | [Préparer un projet de cartes](../content/modules/web/web-projet-cartes.json)                         | Réutiliser une carte ou préparer une base                |
| 2     | [Flexbox](../content/modules/web/css-flexbox.json)                                                    | Direction, axes, écarts, alignement et retour à la ligne |
| 3     | [Ma collection de cartes](../content/modules/web/web-collection-cartes.json)                          | Projet de disposition et de contenu                      |
| 4     | [Adapter ma collection de cartes à un petit écran](../content/modules/web/css-adaptation-ecrans.json) | Viewport, condition de largeur et transfert              |

« Parent et enfants » garde sa place principale en HTML. Un lien de reprise au début de cette partie permet de le consulter. Les classes, les dimensions et la liaison CSS restent accessibles depuis les prérequis concernés.

La transition vers la leçon responsive rappelle le passage aux fichiers locaux. Les essais précédents utilisent aussi CodePen.

### Partie 4. Créer un mini-site

| Ordre | Module conservé                                                      | Rôle                                               |
| ----- | -------------------------------------------------------------------- | -------------------------------------------------- |
| 1     | [Relier plusieurs pages](../content/modules/web/html-multipage.json) | Navigation, chemins et ouverture directe           |
| 2     | [Mon mini-site](../content/modules/web/web-mini-site.json)           | Deux pages, style commun et vérification des liens |

Le projet peut être abordé dès que ses prérequis HTML/CSS sont compris. La progression complète propose de réutiliser aussi les acquis de mise en page. L’ajout d’un test explicite sur écran étroit appartient au lot de complément du socle.

### Partie 5. Rendre une page interactive avec JavaScript

Cette partie reste dans la roadmap jusqu’à l’intégration du premier lot. Les repères J1 à J12 de la roadmap historique servent au cadrage de ses leçons. Les formulaires, les fonctions, les événements et la manipulation de la page devront être placés dans un ordre explicite avant rédaction.

## Raccords à traiter pendant la réorganisation

- Faire suivre « Organiser une page en zones » par l’entrée CSS.
- À la fin de « Ma carte personnelle », proposer la préparation de la collection.
- Faire suivre la leçon responsive par « Relier plusieurs pages ».
- Transformer le renvoi actuel du mini-site vers Flexbox en reprise ciblée pour les élèves qui entrent directement dans le projet.
- Relire les mentions « Fondations », « Débutants », « Avancés » et « depuis l’accueil » dans les introductions, reprises et guides des 25 modules.
- Utiliser le sommaire pour l’ordre principal et les liens pédagogiques pour les reprises. Une reprise conserve sa cible, même si celle-ci appartient à une autre partie.
- Conserver les critères et les identifiants des activités. Les acquis observés restent distincts de la position dans le sommaire.

## Compatibilité des adresses et des suivis

Les trois anciens parcours sont conservés dans le catalogue, avec leurs listes de modules, mais retirés des entrées publiques du domaine Web. Les nouvelles parties utilisent de nouvelles entrées de parcours qui référencent les mêmes modules.

| Adresse ou usage actuel                                               | Comportement attendu                                    |
| --------------------------------------------------------------------- | ------------------------------------------------------- |
| `#domaine/web`                                                        | Afficher les parties disponibles dans leur ordre        |
| `#module/<id>`                                                        | Ouvrir la même leçon dans sa nouvelle partie principale |
| `#module/<id>?parcours=web-debutants` ou autre ancien contexte valide | Garder le cours et le sommaire historique demandés      |
| `#parcours/web-fondations`, `web-debutants`, `web-avances`            | Ouvrir le premier module de l’ancien parcours           |
| `#fondations`, `#debutants`, `#avances`                               | Préserver leurs destinations historiques                |
| `#rattrapage`, `#module/diagnostic-web`                               | Continuer vers le domaine Web                           |
| Paramètres `activite` et `tache`                                      | Garder la cible et son positionnement dans la leçon     |
| Liens des guides professeur                                           | Retrouver le même module, bloc et exercice              |
| Ancienne affectation professeur à un parcours                         | Rester lisible avec son ancien identifiant et son suivi |

Le routeur cherche actuellement tous les parcours contenant un module. Ajouter les nouvelles parties rendrait cette recherche ambiguë. Pour une entrée sans contexte explicite valide, utiliser d’abord les parcours publiés dans `domains.web.pathwayIds`. Chaque module Web aura une seule partie principale parmi eux. Les anciens parcours restent utilisables lorsqu’ils sont explicitement demandés.

Le sélecteur professeur énumère actuellement tous les parcours. Prévoir les nouvelles parties pour les nouvelles affectations, et un groupe de parcours historiques permettant de lire et conserver les anciennes affectations. Garder les identifiants de compétences et les données des élèves lors de cette évolution.

Les anciens alias retirent actuellement les paramètres de recherche lorsqu’ils remplacent la route. Lors de l’intégration, préserver les paramètres utiles pour les adresses historiques qui ciblent aussi une activité.

## Lots d’intégration et validation

1. Ajouter les quatre parties disponibles, les entrées du domaine et la résolution du contexte principal. Préserver les trois parcours historiques et leur accès professeur.
2. Ajuster les raccords et les quelques textes qui citent l’ancienne organisation, puis vérifier le passage entre les quatre parties.
3. Vérifier les 25 modules, les anciennes adresses, les cibles d’activité, les guides et les anciennes affectations professeur. Examiner le choix des parties et le sommaire sur grand et petit écran.

Le lot suivant complétera les leçons sur les formulaires, l’inspecteur et le focus, puis le mini-site sur écran étroit. Il sera suivi du cadrage JavaScript.

Pour cette intégration, modèle recommandé dans le suivi du chantier, GPT‑6.1 Sol en raisonnement moyen.
