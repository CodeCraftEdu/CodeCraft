# Premier lot JavaScript : faire réagir une page

Cadrage du 10 novembre 2026. Les quatre leçons sont intégrées dans [la cinquième partie du catalogue](../content/pathways/web-javascript.json). Ce document précise J1 à J4 de la [roadmap historique](roadmap-pedagogique.md#9-entrée-dans-javascript).

## Résultat visé

L’élève réalise un bouton qui remplace le texte d’un paragraphe, explique ce qui déclenche la modification et reproduit cette interaction sur une autre page. Quatre leçons courtes conduisent au même résultat, avec une pratique dès la première.

Le support est une petite page locale, réutilisable dans le mini-site. Le mini-site complet, Flexbox et les formulaires ne sont pas des prérequis bloquants pour ce lot. L’élève doit savoir enregistrer un document HTML, retrouver son `<head>` et son `<body>`, relier un fichier et reconnaître un élément et une classe. Prévoir des liens de reprise vers `html-document`, `html-fichiers-chemins`, `html-parent-enfants` et `css-classes-couleurs`.

Cette précision assouplit le seuil général de la roadmap historique pour J1 à J4. La mise en page reste utile aux projets ultérieurs.

## Progression retenue

| Repère | Titre et identifiant proposé                         | Notions introduites                                                                                      | Essai puis transfert attendu                                                                                                                          |
| ------ | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| J1     | Relier mon premier script, `js-premier-script`       | Rôles HTML/CSS/JavaScript, fichier `script.js`, `<script src="script.js" defer>`, instruction et console | Afficher un message avec `console.log`, modifier ce message, enregistrer et recharger. Retrouver le fichier et la ligne d’une erreur simple préparée. |
| J2     | Garder une valeur en mémoire, `js-valeurs-variables` | Texte entre guillemets, nombre, `const`, `let`, affectation et addition                                  | Prévoir puis comparer `2 + 3` et `"2" + "3"`. Changer une valeur avec `let` et observer les deux affichages successifs dans la console.               |
| J3     | Modifier un texte dans la page, `js-modifier-texte`  | `id` unique, sélecteur `#...`, `document.querySelector`, référence à un élément, propriété `textContent` | Remplacer le texte d’un paragraphe au chargement. Cibler ensuite un autre paragraphe en adaptant son identifiant et le sélecteur.                     |
| J4     | Faire réagir un bouton, `js-reagir-clic`             | Bouton natif, fonction nommée, déclaration/appel, `addEventListener`, événement `click`                  | Déplacer l’action de J3 dans une fonction déclenchée par le bouton. Réaliser un second bouton qui remet le texte initial.                             |

Les numéros J servent à la conception ; les titres élèves restent courts et sans ces numéros. J2 ne devient pas un cours exhaustif sur les types. J4 ne traite pas encore les paramètres et les valeurs de retour des fonctions.

## Déroulé des leçons

Chaque leçon propose un exemple court à lire, une prévision orale ou mentale, un essai, une modification guidée puis un petit transfert. Cette organisation reprend les principes de lecture du code et de progression PRIMM présentés par la [Raspberry Pi Foundation](https://www.raspberrypi.org/teach/pedagogy). Aucun carnet ni compte rendu supplémentaire n’est requis.

MDN propose aussi une première expérience concrète avant l’approfondissement des notions dans [A first splash into JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/A_first_splash). Son jeu de devinette mobilise plusieurs notions à la fois. Le bouton et le découpage en quatre leçons sont des choix CodeCraft pour limiter la quantité de nouveautés, pas une reproduction de ce tutoriel.

### J1 : relier et exécuter

Fournir un document complet minimal et l’arborescence des deux fichiers dans le même dossier. Placer le script externe dans le `<head>` avec `defer` : il s’exécute après l’analyse du HTML. Expliquer le rôle de `src` et de `defer` à cet endroit. Voir la [référence du script HTML](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script).

Premier code dans `script.js` :

```js
console.log('Le script fonctionne.');
```

Indiquer comment ouvrir la console des outils de développement du navigateur, puis recharger la page. Distinguer la console, qui affiche ici un message de contrôle, du contenu visible de la page. Une faute volontaire dans `console.log` permet de lire une erreur et de la corriger. Faire enregistrer puis recharger après chaque modification.

### J2 : nommer et changer une valeur

Commencer par un texte nommé avec `const`, puis un nombre modifié avec `let` :

```js
const message = 'Bienvenue !';
console.log(message);

let points = 2;
console.log(points);
points = points + 1;
console.log(points);
```

Faire expliquer le passage de 2 à 3 et le sens de l’affectation : calculer la partie droite, puis attribuer le résultat au nom de gauche. Les deux sorties sont des affichages successifs, pas un affichage qui se met à jour automatiquement. Les valeurs de cet exemple repartent de leur initialisation au rechargement.

Présenter `const` comme un nom auquel on ne réaffecte pas une autre valeur. Il ne rend pas immuable l’objet désigné, distinction reprise en J3. Voir la [référence de `const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const). Garder `typeof`, les conversions et les autres types pour le besoin d’un lot ultérieur.

### J3 : cibler puis modifier

Présenter le DOM comme la représentation de la page que le navigateur permet de consulter et modifier. Relier cette notion aux éléments et à leur imbrication déjà rencontrés, sans détailler toutes les catégories de nœuds.

```html
<p id="message">Prêt à commencer ?</p>
```

```js
const message = document.querySelector('#message');
message.textContent = 'Bienvenue dans mon site !';
```

`querySelector` utilise un sélecteur CSS et renvoie le premier élément correspondant, ou `null` s’il n’en trouve aucun. Ici, l’identifiant unique désigne le paragraphe. Une faute dans le sélecteur fournit un diagnostic ciblé : comparer l’identifiant et le sélecteur, puis consulter la console. Voir la [référence de `querySelector`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector).

`textContent` remplace le contenu de l’élément par du texte ; utiliser un paragraphe sans enfants dans cet exemple. Le fichier HTML enregistré reste inchangé. `const message` continue de désigner le même élément, dont une propriété a changé. Voir la [référence de `textContent`](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent).

### J4 : attendre une action

Réutiliser la page de J3 et remplacer son script. Le paragraphe garde son texte initial jusqu’à l’activation du bouton.

```html
<p id="message" role="status">Prêt à commencer ?</p>
<button id="demarrer" type="button">Commencer</button>
```

```js
const message = document.querySelector('#message');
const bouton = document.querySelector('#demarrer');

function afficherBienvenue() {
  message.textContent = 'Bienvenue dans mon site !';
}

bouton.addEventListener('click', afficherBienvenue);
```

Expliquer la fonction nommée avant de la brancher : ses accolades regroupent l’action ; la déclaration ne réalise pas cette action. Un appel `afficherBienvenue()` l’exécute immédiatement. Passer `afficherBienvenue`, sans parenthèses, à `addEventListener` permet au navigateur de l’appeler lors de l’événement. S’appuyer sur les introductions MDN aux événements [en français](https://developer.mozilla.org/fr/docs/Learn_web_development/Core/Scripting/Events) et [en anglais](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events), en conservant la syntaxe moderne du lot.

Expliquer brièvement `type="button"` comme un bouton d’action, et `role="status"` comme un moyen d’annoncer le changement de message aux lecteurs d’écran. Tester le bouton à la souris puis avec Tab et Entrée ou Espace. Conserver le focus visible. Ces attributs sont fournis et expliqués ; ils ne constituent pas un nouveau cours d’accessibilité. Références : [bouton HTML](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button) et [rôle status](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role).

Défi de fin : créer un bouton « Recommencer » et sa fonction pour remettre le texte initial, à partir d’indications sans seconde solution complète affichée d’emblée. Refaire ensuite l’interaction sur une page personnelle en changeant la cible et le message. Le professeur peut demander de montrer la cible, l’événement et l’action pour distinguer compréhension et copie.

## Périmètre de l’intégration

- Ajouter uniquement les quatre modules de ce lot et leurs compétences, guides et prérequis. Réutiliser les blocs de cours, de code et de tâches existants.
- Publier `web-javascript` comme cinquième entrée lorsque les quatre leçons sont utilisables. Conserver les parcours historiques et toutes les adresses actuelles.
- Relier la fin du mini-site à cette entrée. Permettre aussi l’accès direct avec les reprises HTML/CSS utiles.
- Prévoir des panneaux identifiés `index.html` et `script.js`, une copie fidèle et une coloration JavaScript lisible. Vérifier la prise en charge réelle du rendu avant d’ajouter un composant.
- Faire exécuter les scripts dans les fichiers locaux de l’élève. Le comparateur HTML/CSS actuel interdit les scripts par son sandbox et sa politique de contenu ; conserver cette isolation. Aucun éditeur JavaScript embarqué ni moteur de simulation à construire pour ce lot.
- Fournir les deux fichiers complets de départ dans le cours, sans dépendance réseau, compte ou serveur requis pour l’exemple. Le CSS personnel reste facultatif.

Le compteur, `classList`, les conditions, la lecture de champs, les tableaux, les boucles, `fetch`, le stockage et les frameworks sont hors de ce premier lot. J5 à J12 gardent leur place dans la roadmap.

## Critères de livraison

La réalisation sera prête quand l’élève peut retrouver le script lié, expliquer une réaffectation, sélectionner un autre paragraphe et créer une nouvelle interaction bouton/texte avec les aides proposées.

À l’intégration, vérifier les exemples réellement exécutés dans le navigateur : message de console, valeurs successives, modification au chargement en J3, absence de modification avant activation en J4, clic, clavier et remise à l’état initial. Relancer la page doit restituer l’état initial. Vérifier aussi la navigation, les liens directs, les reprises, la copie et la lisibilité des deux fichiers sur petit écran.

Suivre les contrôles du dépôt : catalogue, Prettier, lint si JavaScript modifié, `npm run check:target -- web` pendant l’intégration puis `npm run check` sur le résultat final. Pour ce cadrage documentaire, seuls les liens, le formatage et la relecture sont nécessaires.

## Étape suivante

Cadrer J5 et J6 pour modifier une classe CSS, puis créer un compteur avec remise à zéro.
