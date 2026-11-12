# Feuille de route du parcours Web

Cadrage de reprise du 9 novembre 2026. La page Web propose les cinq parties. Les parcours historiques [Fondations](../content/pathways/web-fondations.json), [Débutants](../content/pathways/web-debutants.json) et [Avancés](../content/pathways/web-avances.json) restent accessibles par leurs anciennes adresses et dans les suivis professeur. La [roadmap pédagogique historique](roadmap-pedagogique.md) détaille les notions, les prérequis et les travaux réalisés.

## Les cinq parties

| Partie                                             | Disponible dans le catalogue                                                                                                                                                                                                 | À prévoir                                                                                                                                                                                 |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Construire avec HTML**                        | Titres, paragraphes, listes, liens, images et textes alternatifs, structure du document, fichiers et chemins, parent/enfants et zones sémantiques. Premières pages à construire.                                             | Une courte leçon sur les formulaires avec un champ, son libellé et un bouton. Réutiliser cette base lorsque JavaScript lit une saisie.                                                    |
| **2. Mettre en forme avec CSS**                    | Règles, classes, couleurs, feuille de style externe, lisibilité du texte, modèle des boîtes, dimensions, images et carte personnelle.                                                                                        | Un exercice avec l’inspecteur pour trouver la règle appliquée et comprendre pourquoi une autre règle est écartée. Introduire le survol et le focus clavier avec les liens et les boutons. |
| **3. Organiser la page et l’adapter aux écrans**   | Structure parent/enfants, Flexbox et retour à la ligne. La [leçon sur les petits écrans](../content/modules/web/css-adaptation-ecrans.json) introduit le viewport et une règle `@media` à partir de la collection de cartes. | Garder Grid comme prolongement pour un projet où lignes et colonnes sont utiles.                                                                                                          |
| **4. Créer un mini-site**                          | Deux pages reliées, menu de navigation et feuille CSS commune. Une troisième page est facultative.                                                                                                                           | Réutiliser le projet comme synthèse HTML/CSS et lui ajouter une vérification sur écran étroit après le lot responsive. La publication reste un prolongement facultatif.                   |
| **5. Rendre une page interactive avec JavaScript** | Douze leçons pour faire réagir une page, vérifier un quiz, puis générer une collection de cartes depuis un tableau.                                                                                                          | Les objets et les filtres sont des prolongements possibles.                                                                                                                               |

Le mini-site est le projet de synthèse du socle. Il peut fournir un support à JavaScript. Un élève qui sait déjà structurer une petite page, utiliser des classes, repérer les éléments et corriger une erreur simple peut aussi démarrer JavaScript sur une seule page.

## Ordre de reprise

La [cartographie des cinq parties](cadrage-web-cinq-parties.md) précise l’ordre des 25 modules, les reprises et la compatibilité des anciennes adresses.

1. **Lot responsive intégré.** Après [la collection de cartes](../content/modules/web/web-collection-cartes.json), l’élève compare le retour à la ligne et le passage en colonne, puis déplace le seuil et teste sa collection à deux largeurs.
2. **Navigation en quatre parties intégrée.** Les 25 modules gardent leurs identifiants et leurs guides. Les anciens parcours conservent leur ordre.
3. **Socle complété.** Un [module HTML](../content/modules/web/html-formulaires.json) introduit les formulaires. [Classes et couleurs CSS](../content/modules/web/css-classes-couleurs.json) propose deux essais sur l’inspecteur et le focus clavier. Le [mini-site](../content/modules/web/web-mini-site.json) demande de vérifier les deux pages à 390 pixels.
4. **Premier lot JavaScript intégré.** La [cinquième partie](../content/pathways/web-javascript.json) reprend les quatre leçons du [cadrage J1 à J4](cadrage-web-javascript-lot-1.md). L’élève fait réagir un bouton puis ajoute un bouton de remise à l’état initial.
5. **Deuxième lot JavaScript intégré.** Les [leçons J5 et J6](cadrage-web-javascript-lot-2.md) font changer l’apparence d’une carte et réaliser un compteur avec remise à zéro.
6. **Troisième lot JavaScript intégré.** Les [leçons J7 et J8](cadrage-web-javascript-lot-3.md) introduisent les conditions et la lecture d’une saisie dans un mini-quiz à une question.
7. **J9 intégrée.** La [leçon sur les fonctions](cadrage-web-javascript-j9.md) reprend le quiz pour introduire les paramètres, les arguments et la valeur de retour.
8. **J10 intégrée.** La [leçon sur les tableaux](cadrage-web-javascript-j10.md) prépare la liste de titres qui sera parcourue en J11 et transformée en cartes en J12.
9. **J11 intégrée.** La [leçon sur les boucles](cadrage-web-javascript-j11.md) utilise `for...of` pour traiter chaque titre avant de générer les cartes en J12.
10. **J12 intégrée.** Le [projet final](cadrage-web-javascript-j12.md) réunit les tableaux, les fonctions et la boucle pour créer une collection de cartes dans la page. Les douze leçons du socle JavaScript sont disponibles dans le catalogue.

Les futurs lots restent dans la feuille de route jusqu’à leur intégration. Chaque reprise commence par la comparaison avec le catalogue réel pour éviter de recréer une leçon ou de compter une notion comme acquise à partir d’un simple exemple.

## Sources du cadrage

- OpenClassrooms distingue les styles, l’agencement et les media queries. [Cours HTML et CSS](https://openclassrooms.com/fr/courses/1603881-creez-votre-site-web-avec-html5-et-css3)
- Grafikart enseigne les formulaires dans le bloc HTML et propose un TP de création de pages. [Formation HTML](https://grafikart.fr/formations/html)
- MDN regroupe Flexbox, Grid et le responsive dans son module de mise en page et propose un premier site dès l’introduction. [Prise en main](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started) · [Modules principaux](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core)
- The Odin Project place Flexbox et un projet de page d’accueil avant JavaScript, puis approfondit l’adaptation aux écrans plus tard. [Foundations](https://www.theodinproject.com/paths/foundations/courses/foundations) · [Advanced HTML and CSS](https://www.theodinproject.com/paths/full-stack-javascript/courses/advanced-html-and-css)
- freeCodeCamp répartit HTML, CSS et responsive en modules et projets, avec JavaScript dans une certification séparée. [Responsive Web Design](https://www.freecodecamp.org/news/freecodecamps-new-responsive-web-design-certification-is-now-live)
