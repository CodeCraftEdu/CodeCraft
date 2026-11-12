# JavaScript J12 : créer une collection de cartes

**Identifiant proposé** `js-generer-cartes`. L’élève reprend les titres et la boucle de [J11](../content/modules/web/js-boucles.json) pour créer une carte visible par titre. Le projet fait le lien avec [la collection HTML et CSS](../content/modules/web/web-collection-cartes.json), où chaque carte était écrite à la main. Il clôt le socle JavaScript.

## Construire une carte avant de répéter

Fournir trois fichiers complets. Dans `index.html`, placer le titre de la page et un conteneur vide `<div id="cartes" class="cartes"></div>`. Relier la feuille CSS et charger le script avec `defer`. Dans `style.css`, reprendre les classes `.cartes` et `.carte`, le retour à la ligne Flexbox et le passage en colonne sur petit écran. L’élève retrouve ainsi la structure et le style qu’il connaît.

Dans `script.js`, faire suivre la création d’une seule carte. La fonction reçoit un titre, crée un `<article>` et un `<h2>`, renseigne le titre avec `textContent` puis assemble les éléments. Elle renvoie la carte. La page l’affiche quand le script ajoute la carte au conteneur.

```js
const conteneur = document.querySelector('#cartes');

function creerCarte(titre) {
  const carte = document.createElement('article');
  carte.classList.add('carte');

  const nom = document.createElement('h2');
  nom.textContent = titre;
  carte.appendChild(nom);

  return carte;
}

const carte = creerCarte('Phare');
conteneur.appendChild(carte);
```

Faire prévoir où apparaîtra le titre. Expliquer que `createElement()` prépare un élément et que `appendChild()` l’ajoute comme enfant à la fin d’un parent. Ouvrir l’inspecteur et retrouver le conteneur, l’article et le titre. Relier la fonction à J9 en faisant repérer l’argument et l’élément renvoyé. [MDN, créer et insérer des éléments](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/DOM_scripting#creating_and_placing_new_nodes)

## Passer d’une carte à la collection

Remplacer les deux dernières lignes par le tableau et la boucle de J11. Dans la boucle, appeler `creerCarte(titre)`, récupérer la nouvelle carte, puis l’ajouter au conteneur.

```js
const titres = ['Phare', 'Pont', 'Refuge'];

for (const titre of titres) {
  const carte = creerCarte(titre);
  conteneur.appendChild(carte);
}
```

Avant de recharger, faire prévoir le nombre et l’ordre des cartes. Faire ajouter un titre au tableau et expliquer pourquoi une carte apparaît. Pour le défi, l’élève choisit sa propre collection, modifie l’ordre de deux titres et vérifie le résultat sur grand écran et sur écran étroit. Il personnalise ensuite une règle CSS en repérant la classe concernée. Cette progression fait lire, essayer et modifier le code avant le transfert. [Raspberry Pi Foundation, pédagogie de la programmation](https://www.raspberrypi.org/teach/pedagogy)

Le guide professeur fera distinguer une carte créée d’une carte ajoutée à la page. Si une seule carte apparaît, faire retrouver les lignes qui créent et insèrent une carte à chaque passage. Le socle se termine avec un tableau de textes et une génération au chargement. Les descriptions, les objets et les filtres pourront servir de prolongements.

## Intégration et vérification

Ajouter J12 après J11 dans `web-javascript`, avec sa compétence, son guide professeur et les liens de reprise. Réutiliser les panneaux de code actuels et travailler dans les fichiers locaux.

Exécuter les deux versions dans Chrome. Vérifier le titre et la structure de la première carte, puis la correspondance exacte entre les titres et les cartes dans la collection. Tester un ajout, un changement d’ordre et un tableau vide. Vérifier le retour à la ligne, l’absence de débordement à 390 px, le rendu des panneaux de code et la navigation depuis J11.

L’acquis est visible quand l’élève change les données et retrouve une carte par titre dans l’ordre attendu. Il peut montrer la ligne qui crée l’élément, celle qui l’ajoute à la page et la boucle qui répète cette action.
