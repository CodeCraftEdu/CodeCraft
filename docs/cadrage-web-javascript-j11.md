# JavaScript J11 : parcourir une liste

**Identifiant proposé** `js-boucles`. L’élève reprend les titres de [J10](../content/modules/web/js-tableaux.json) et affiche chaque titre dans l’ordre avec une seule boucle. Réutiliser le dossier de J10 et fournir les deux fichiers complets pour les élèves qui arrivent directement dans cette leçon.

## Prévoir et suivre la boucle

```js
const titres = ['Phare', 'Pont', 'Refuge'];

for (const titre of titres) {
  console.log(titre);
}
```

Faire prévoir le nombre de lignes affichées et leur ordre avant de lancer le script. Expliquer que `titres` désigne le tableau et que `titre` prend la valeur d’un élément à chaque passage. Les accolades délimitent l’action répétée. Suivre les trois passages à voix haute ou dans la console. La boucle s’arrête quand tous les éléments ont été parcourus.

Choisir `for...of` parce que l’exercice a besoin de chaque titre dans l’ordre. L’indice travaillé en J10 sert à retrouver une position précise, comme le deuxième titre. Il n’est pas nécessaire pour afficher les valeurs l’une après l’autre. Expliquer que `const titre` désigne la valeur du passage en cours. [MDN, parcourir une collection](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Loops#looping_through_a_collection)

## Modifier puis réutiliser

- Ajouter « Grotte » à la fin du tableau. Prévoir le nombre de passages et retrouver la nouvelle sortie sans modifier la boucle.
- Afficher un message de fin après les accolades. Comparer ce qui se répète et ce qui s’affiche une seule fois. Essayer un tableau vide pour observer que le bloc de la boucle ne s’exécute pas et que le message de fin s’affiche toujours.
- Reprendre sa propre liste de J10 et afficher « Carte : » devant chaque titre. Pour réinvestir J9, fournir comme indice une fonction `afficherCarte(titre)` qui affiche un titre dans la console, puis demander où l’appeler pour traiter toute la liste. Le défi garde la console comme terrain d’essai. [Raspberry Pi Foundation, pédagogie PRIMM](https://www.raspberrypi.org/teach/pedagogy)

L’élève a compris quand il peut prédire combien de fois le bloc s’exécute, expliquer où placer une action qui doit s’exécuter une seule fois et traiter une liste de taille différente avec la même boucle. Le guide professeur fait vérifier la confusion entre `titre` et `titres` si le tableau entier s’affiche à chaque passage. Limiter cette leçon à une boucle `for...of` sur un tableau de textes.

## Intégration et vérification

Ajouter J11 après J10 dans `web-javascript`, avec une compétence, un guide professeur et un lien de reprise vers les tableaux. Vérifier dans Chrome les sorties de la liste initiale, de la liste agrandie et du tableau vide, puis l’ordre et la répétition des messages du défi. Vérifier l’accès direct et le code à 390 px.

J12 reprendra cette liste et cette boucle. À chaque passage, l’action créera une carte dans la page à partir du titre courant.
