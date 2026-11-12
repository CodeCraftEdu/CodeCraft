# JavaScript J7 et J8 : vérifier une réponse

À la fin du lot, l’élève peut créer un mini-quiz à une question, essayer une réponse correcte et une réponse incorrecte, puis adapter le quiz à une autre question. Les deux leçons utilisent la question « Combien de côtés a un hexagone ? ». La réponse est d’abord écrite dans le script, puis lue dans un formulaire.

## J7. Prendre une décision

**Identifiant proposé :** `js-conditions`. Reprendre les valeurs de J2, `textContent` de J3 et le bouton de J4.

Fournir une page locale avec la question, un bouton « Vérifier » et un paragraphe de résultat. Dans la fonction appelée au clic, comparer une réponse fixée dans le script à la réponse attendue. Par exemple, `const reponse = 5` permet de prévoir le premier résultat. La condition `reponse === 6` produit `true` ou `false`. Expliquer le rôle de `if` et `else`, puis distinguer `=`, qui affecte une valeur, et `===`, qui compare la valeur et le type.

Faire prévoir le retour avec 5, 6 et 7, puis essayer ces valeurs une par une. Montrer aussi que `'6' === 6` vaut `false`. Cette comparaison prépare directement la lecture du champ en J8. Pour le défi, remplacer la question par une question de calcul et adapter la réponse attendue, puis vérifier les deux branches.

**Acquis observable.** L’élève prévoit quelle branche s’exécutera et peut expliquer le résultat pour un texte et un nombre qui s’écrivent de la même façon. [MDN, égalité stricte](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality)

## J8. Lire une saisie et vérifier la réponse

**Identifiant proposé :** `js-lire-saisie`. Reprendre le test de J7 et les [formulaires HTML](../content/modules/web/html-formulaires.json). Fournir les fichiers complets `index.html` et `script.js`, puis faire repérer les lignes nouvelles.

Ajouter un formulaire avec un libellé associé au champ, un champ `type="number"` avec `required` et `step="1"`, et un bouton `type="submit"`. Le navigateur vérifie que la saisie est présente et qu’elle correspond à un entier avant de déclencher `submit`. Pour le résultat, prévoir un paragraphe `role="status"`, rempli après vérification.

Relier la fonction de vérification à l’événement `submit` du formulaire. Introduire `event` comme l’information transmise à la fonction par le navigateur. Appeler `event.preventDefault()` pour garder la page ouverte et afficher le retour sur place. Faire essayer le bouton et la touche Entrée depuis le champ. [MDN, événement `submit`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event)

Lire `champ.value` au moment de la vérification. Même avec `type="number"`, cette propriété fournit un texte. Utiliser `Number(champ.value)` avant de reprendre la comparaison de J7. Le guide professeur peut signaler que `Number('')` donne 0 et que, dans cet exemple, `required` empêche la vérification d’une réponse vide. Garder une seule stratégie de conversion dans la leçon. Le mini-quiz reprend la lecture et la conversion du jeu de devinette de MDN à partir d’une seule question et d’une réponse fixe. [MDN, premier programme JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/A_first_splash)

**Essai guidé.** Soumettre le formulaire vide, puis essayer un décimal, une réponse entière incorrecte et la bonne réponse. Repérer dans quels cas le navigateur demande de corriger le champ et dans quels cas le script donne un retour. Vérifier que l’on peut corriger une réponse et soumettre de nouveau.

**Défi.** Inventer une question dont la réponse est un entier, adapter le libellé, la comparaison et le retour. Vérifier au clavier avec une réponse correcte, une réponse incorrecte et une saisie vide. Prévoir, essayer, expliquer puis adapter une interaction suit la progression PRIMM. [Raspberry Pi Foundation](https://www.raspberrypi.org/teach/pedagogy)

## Intégration et validation

- Ajouter les deux modules dans `web-javascript` après le compteur, avec les reprises et guides professeur. Utiliser les panneaux de code actuels et des fichiers locaux.
- Exécuter dans Chrome les exemples du catalogue. Vérifier les deux branches de J7. Pour J8, vérifier la validation native, la différence entre `'6'` et `6`, le retour correct après une erreur et le maintien sur la même page lors de la soumission.
- Vérifier l’association du libellé et du champ, Tab et Entrée, la lisibilité des fichiers à 390 px et les liens directs. Exécuter les contrôles Web et les vérifications de livraison du dépôt.

Le lot suivant approfondira les fonctions avec les paramètres et le retour, à partir de la vérification du quiz.
