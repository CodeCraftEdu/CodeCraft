# JavaScript J5 et J6 : une carte interactive et un compteur

Ce lot prolonge [les quatre premières leçons](cadrage-web-javascript-lot-1.md). L’élève sait déjà relier un script, sélectionner un élément et associer une fonction à un clic. Les deux exercices se réalisent dans des dossiers locaux séparés avec les panneaux de code existants.

## J5. Changer l’apparence d’une carte

**Identifiant proposé :** `js-changer-classe`. Reprises : la feuille CSS externe, les sélecteurs de classe et le bouton de J4.

Fournir une carte avec `id="carte"` et `class="carte"`, ainsi qu’une règle `.mise-en-avant` qui change son fond et ajoute un contour sans déplacer les éléments. Le premier bouton « Mettre en avant » déclenche une fonction qui appelle `carte.classList.add('mise-en-avant')`. Faire prévoir le résultat puis inspecter l’attribut `class` avant et après le clic. La classe de base reste présente. Dans le sélecteur CSS, le point indique une classe. Dans `classList`, on passe son nom seul.

Le défi consiste à ajouter le bouton « Retirer la mise en avant » et à relier sa fonction à `carte.classList.remove('mise-en-avant')`. Donner l’appel `remove` en indice. Les deux boutons nomment une action explicite. Le guide pourra signaler `toggle` comme prolongement si l’élève souhaite réunir les deux actions dans un bouton à état. Dans ce cas, synchroniser son état annoncé avec la présence de la classe.

Critère observable : l’élève change l’apparence dans les deux sens, retrouve les deux classes dans l’inspecteur et adapte la règle CSS sans retoucher le script. Références : [MDN sur `classList`](https://developer.mozilla.org/en-US/docs/Web/API/Element/classList) et [MDN sur `aria-pressed`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed).

## J6. Compter les clics et remettre à zéro

**Identifiant proposé :** `js-compteur`. Reprises : `let` et l’affectation de J2, `textContent` de J3 et les événements de J4. Le changement de classe de J5 ne sert pas au compteur.

Fournir un bouton « Ajouter un point » et un affichage « Points : 0 ». Déclarer `let points = 0` en dehors de la fonction de clic pour que les clics successifs retrouvent la même valeur. Dans la fonction, exécuter `points = points + 1` puis mettre à jour l’affichage. Reprendre le code de J2 avant l’écriture abrégée. Un paragraphe `role="status"` contient le libellé et un `<span>` pour la valeur, seule cible de `textContent`.

Faire prévoir les valeurs après trois clics. Pour le défi, fournir le bouton « Remettre à zéro » et faire écrire sa fonction : affecter 0 à `points`, puis mettre à jour le nombre affiché. Les deux actions peuvent appeler la même fonction nommée `afficherPoints` après modification de la valeur. Présenter cette extraction une fois le compteur simple compris.

Critère observable : l’élève obtient 0 → 1 → 2 → 0 → 1 et explique pourquoi le dernier clic donne 1. Remettre seulement le texte à zéro laisserait l’ancienne valeur dans la variable. Le rechargement relance le script et initialise de nouveau le compteur. Références : [MDN sur `let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) et [MDN sur `textContent`](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent).

## Intégration et vérification

- Ajouter J5 puis J6 à `web-javascript`, avec compétences, liens de reprise et guides professeur. Donner les fichiers de départ complets et prévoir pour chaque leçon un exemple à lire, un résultat à prévoir et une action à reproduire. [Raspberry Pi Foundation](https://www.raspberrypi.org/teach/pedagogy)
- Exécuter les extraits du catalogue dans Chrome. Pour la carte, vérifier les deux états, la conservation de la classe de base et la différence visuelle. Pour le compteur, vérifier la séquence complète, la remise à zéro répétée et le rechargement.
- Tester les boutons à la souris et au clavier, le focus visible, les adresses directes et les panneaux de code à 390 px. Appliquer les contrôles Web et les vérifications de livraison du dépôt.

J7 et J8 introduiront les conditions et la saisie. Ce lot se termine par un compteur autonome à deux boutons.
