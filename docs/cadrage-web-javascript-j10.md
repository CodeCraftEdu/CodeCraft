# JavaScript J10 : stocker une liste de données

**Identifiant proposé** `js-tableaux`. L’élève regroupe les titres de trois cartes dans un tableau, retrouve un titre par son indice et détermine combien d’éléments contient la liste. L’exemple reprend l’idée de [la collection de cartes HTML et CSS](../content/modules/web/web-collection-cartes.json). Il prépare les données que J11 parcourra et que J12 utilisera pour créer des cartes.

Les prérequis sont les textes et les variables de J2 et l’usage de la console de J1. Fournir un `index.html` minimal qui charge `script.js`, puis faire lire et essayer le code dans le navigateur.

## Lire un titre dans le tableau

```js
const titres = ['Phare', 'Pont', 'Refuge'];

console.log(titres[0]);
console.log(titres[1]);
console.log(titres.length);
```

Avant d’exécuter le script, demander ce que les trois lignes vont afficher. À la lecture du résultat, introduire les mots **élément**, **indice** et **longueur**. Les crochets de la première ligne regroupent les valeurs du tableau. Après le nom `titres`, les crochets servent à lire l’élément à un indice précis. Le premier élément a l’indice 0. La longueur indique le nombre d’éléments, ici 3. [MDN, tableaux JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Arrays)

## Vérifier les indices et modifier la liste

- Faire prévoir `titres[2]` et `titres[3]`, puis essayer. Dans cette liste, le dernier titre est à l’indice 2 et l’indice 3 renvoie `undefined`, car aucun élément ne s’y trouve. Faire retrouver le dernier titre avec `titres[titres.length - 1]` une fois le lien entre longueur et indice compris.
- Faire changer un titre dans la déclaration et prévoir ce que cela change dans la console. Ajouter un quatrième titre dans les crochets, puis vérifier que `length` augmente et que l’expression du dernier titre fonctionne toujours.
- Donner un défi de transfert. L’élève choisit les titres de sa propre collection, affiche le deuxième, puis le dernier et le nombre de titres. Il explique comment il a choisi chaque indice. La leçon suit l’ordre prévoir, exécuter, examiner, modifier puis créer. [Raspberry Pi Foundation](https://www.raspberrypi.org/teach/pedagogy)

Le guide professeur distinguera l’indice 0 de la longueur et fera repérer la différence entre le texte affiché et la valeur du tableau. Garder une liste de textes et modifier sa déclaration suffit pour ce lot. Les méthodes de tableau, les objets, les boucles et la création d’éléments dans la page seront introduits selon les besoins des leçons suivantes.

## Intégration et vérification

Ajouter J10 après J9 dans `web-javascript`, avec un guide professeur, une compétence et les reprises utiles. Les deux fichiers locaux tiennent dans les panneaux de code existants.

Vérifier les extraits dans Chrome. Le premier donne `Phare`, `Pont` et 3. Le second confirme le dernier indice, l’accès hors de la liste et le résultat après ajout d’un titre. Vérifier aussi l’entrée directe, la navigation depuis J9 et le rendu du code à 390 px.

Pour J11, reprendre `titres` et afficher chaque nom avec une boucle. Pour J12, réutiliser la boucle et créer une carte par titre dans la page.
