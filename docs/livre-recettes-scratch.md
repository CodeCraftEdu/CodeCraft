# Livre de recettes Scratch

La bibliothèque Scratch ouvre six carnets thématiques. Chaque carnet utilise le même moteur StPageFlip.

## Rendu

Le routeur réserve `scratch-recettes` à la bibliothèque `src/student/recipe-library.mjs` et aux carnets `src/student/recipe-book.mjs`. Chaque carnet remplace la barre latérale et propose un retour à la bibliothèque.

Le catalogue range les recettes dans `books` dans `content/pathways/scratch-recettes.json`. Les `moduleIds` d’un livre désignent ses recettes principales et les `relatedModuleIds` ses recettes partagées. Chaque recette a un livre principal unique, une seule source JSON et un champ `recipeDifficulty` utilisé pour le sommaire. Pour ajouter une recette, inscrire son module dans le manifeste, dans le parcours et dans un livre principal. Les couvertures utilisent les illustrations `images/scratch-book-<id>.svg`.

Une couverture rigide, un sommaire paginé par douze liens et des doubles pages précèdent le dos rigide. Chaque recette occupe une page d’informations et une page de scripts. Les blocs graphiques viennent de `createBlock`.

Le moteur officiel gère les plis, les couvertures, les ombres et le portrait. Les marges des pages restent manipulables à la souris ; l’intérieur permet la sélection et le défilement. Les piles longues restent à 14 px minimum et défilent dans la page, avec une lecture linéaire disponible pour les voir entièrement. La mise à l’échelle du livre ne réduit pas la taille des caractères des blocs.

## Liens et accessibilité

- `#parcours/scratch-recettes` ouvre la bibliothèque. Avec `?livre=plateforme`, la même route ouvre la couverture du livre choisi.
- `#module/scratch-recette-marche?parcours=scratch-recettes` ouvre la double page de la recette dans son livre principal. Ajouter `&livre=plateforme` ouvre la même fiche dans le carnet Plateforme.
- Le paramètre historique `livre=couverture` continue d’ouvrir une couverture, celle du livre principal de la recette.
- Les liens du sommaire gardent une URL réelle ; leur activation dans le livre utilise son moteur et actualise l’URL et le titre. Les boutons utilisent `flipNext()`, `flipPrev()` et `flip()`.
- Les flèches du clavier fonctionnent depuis les commandes. Le corps des pages accepte le défilement au clavier. Les pages inactives sont inertes et masquées aux technologies d’assistance.
- La lecture sans animation est disponible à tout moment. Elle est choisie automatiquement avec `prefers-reduced-motion` et si le chargement du moteur échoue. Elle contient les mêmes données et blocs, avec une hauteur libre. L’impression utilise cette vue.
- Au départ d’une page, le routeur appelle le nettoyage du composant et `destroy()` du moteur ; les écouteurs propres au composant sont retirés.

## Distribution officielle

[StPageFlip](https://github.com/Nodlik/StPageFlip), paquet npm `page-flip@2.0.7`, licence MIT. Référence : [démonstration officielle](https://nodlik.github.io/StPageFlip/demo.html).

Le fichier `dist/js/page-flip.module.js` du paquet officiel est conservé sans modification dans `src/student/page-flip-vendor.mjs`. Son SHA-256 est `b718faafca6856bff51629baedeff601e2cc59482e951105bdbd6e46978cca38`. La licence originale est dans `resources/stpageflip-license.txt`. Le fichier fournisseur est exclu du formatage et du lint afin de conserver ses octets. Aucune dépendance transitive, aucun CDN et aucun bundler ne sont nécessaires sur GitHub Pages.

Pour mettre à jour, télécharger une version explicite du paquet officiel, remplacer la distribution et la licence, consigner la version et l’empreinte, puis refaire les vérifications.

## Vérifications

Les tests Node couvrent la lecture HTML avant initialisation, la conservation des données, le nettoyage et un catalogue de contrôle de trente et une recettes. Le scénario `tests/recipe-book-scenario.cjs`, exécuté dans `student-browser`, vérifie l’ouverture animée et ses ombres, le sommaire, les liens directs, le glissement d’un coin, les boutons, le portrait à 390 et 320 px, le défilement des blocs et la réduction des animations. Les captures sont conservées dans les rapports navigateur locaux.
