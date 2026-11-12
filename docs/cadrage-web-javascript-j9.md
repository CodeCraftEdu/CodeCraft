# JavaScript J9 : organiser ses fonctions

**Identifiant proposé :** `js-fonctions`. La leçon suit le [mini-quiz de J8](../content/modules/web/js-lire-saisie.json) et reprend la comparaison stricte de J7. L’élève apprend à transmettre des valeurs à une fonction, à récupérer le résultat avec `return` et à le réutiliser dans une condition.

## Lire et essayer une fonction

Commencer par un court essai dans un fichier de travail relié à une page locale. Demander de prévoir les trois résultats avant de lancer le script.

```js
function estCorrecte(reponse, attendue) {
  return reponse === attendue;
}

console.log(estCorrecte(5, 6));
console.log(estCorrecte(6, 6));
console.log(estCorrecte(4, 4));
```

`reponse` et `attendue` sont les **paramètres**, les noms utilisés dans la définition. Dans l’appel `estCorrecte(5, 6)`, 5 et 6 sont les **arguments**. Chaque appel associe les arguments aux paramètres dans l’ordre. `return` termine l’appel et transmet le résultat de la comparaison. Ici, `console.log()` affiche ce résultat, `false`, `true`, puis `true`. Faire le lien avec `Number(champ.value)` en J8, dont la valeur de retour était déjà utilisée. [MDN, fonctions](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Functions) · [MDN, valeurs de retour](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Return_values)

## Réutiliser la fonction dans le quiz

Reprendre une copie des fichiers de J8. Donner le script complet pour rendre la leçon accessible en entrée directe. Faire ajouter la fonction, puis remplacer le test `reponse === 6` de `verifier(event)` par `estCorrecte(reponse, 6)`. Dans un premier essai, nommer le résultat avec `const correcte = estCorrecte(reponse, 6)` et l’utiliser dans `if (correcte)`. L’élève peut ainsi suivre le trajet de la saisie jusqu’au résultat affiché.

La fonction de vérification du formulaire continue de convertir la saisie et d’afficher le message. `estCorrecte` reçoit deux valeurs et renvoie un booléen. Faire retrouver quelle partie du code change la page, puis vérifier que le quiz donne les mêmes réponses avant et après la modification.

## Défi et vérification

Demander d’adapter le quiz à une autre question, par exemple le nombre de côtés d’un carré. L’élève change la question, l’argument de la réponse attendue et le message de réussite. Il garde la fonction de comparaison telle quelle et teste les deux résultats dans le navigateur. La progression va de la lecture d’un exemple à son adaptation. [Raspberry Pi Foundation, pédagogie PRIMM](https://www.raspberrypi.org/teach/pedagogy)

L’acquis se voit quand l’élève peut désigner les deux paramètres, expliquer ce que l’appel renvoie, puis adapter la question sans modifier la comparaison. Le guide professeur prévoit deux diagnostics : une fonction qui affiche le booléen dans la console au lieu de le renvoyer, et un appel remplacé par le seul nom de la fonction dans la condition. Les autres formes de fonctions et les paramètres facultatifs viendront au besoin.

À l’intégration, ajouter J9 après J8 avec ses compétences, son guide professeur et son lien de reprise. Tester les valeurs renvoyées, le quiz avant et après adaptation, les réponses au clavier et l’adresse directe. Vérifier le code à 390 px et lancer les contrôles du dépôt.

J10 introduira ensuite les tableaux pour regrouper plusieurs valeurs avant de les parcourir en J11.
