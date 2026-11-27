# J13 — Décrire une carte avec un objet

**Identifiant proposé** `js-objets`. Premier prolongement du socle JavaScript. À l’intégration, placer J13 après [Créer une collection de cartes](../content/modules/web/js-generer-cartes.json), dans le chapitre « Générer une collection de cartes ».

**Objectif observable.** L’élève ajoute un lieu au tableau. Au rechargement, une carte affiche son titre et sa catégorie. L’élève sait montrer dans le script d’où viennent les deux textes.

## Partir d’une carte connue

Reprendre `index.html`, `style.css` et la fonction `creerCarte(titre)` de J12. À l’entrée, demander d’où vient « Phare » dans le premier titre affiché. L’élève doit pouvoir suivre cette valeur du tableau jusqu’au `<h2>`, en passant par la boucle et le paramètre de la fonction.

Faire d’abord travailler sur un seul lieu dans la console.

```js
const lieu = { titre: 'Phare', categorie: 'Littoral' };
console.log(lieu.titre);
console.log(lieu.categorie);
```

Faire prévoir les deux textes avant l’exécution. Dans cet objet, `categorie` est le nom d’une propriété et `'Littoral'` sa valeur. Le point permet de lire la propriété par son nom. Demander quelle expression donnera « Phare » même si l’on écrit la catégorie en premier dans l’objet. Ce petit essai introduit la notation avant de retrouver le code de la page. [MDN en français, utiliser les objets](https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Working_with_objects) · [MDN Learn, JavaScript object basics](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Object_basics)

## Retrouver les deux informations sur la page

1. Adapter la fonction de J12 en `creerCarte(lieu)`. Elle reçoit l’objet entier. Affecter `lieu.titre` au `textContent` du titre. Créer un paragraphe, lui affecter `lieu.categorie` avec `textContent` et l’ajouter dans le même article, sous le titre. La fonction renvoie toujours l’article. Essayer d’abord avec un seul objet dans le script.
2. Remplacer l’appel d’essai par la collection ci-dessous. Faire suivre le deuxième passage de la boucle en pointant l’objet reçu, puis le titre « Pont » et la catégorie « Rivière » sur la même carte.

```js
const lieux = [
  { titre: 'Phare', categorie: 'Littoral' },
  { titre: 'Pont', categorie: 'Rivière' },
  { titre: 'Refuge', categorie: 'Montagne' },
];

for (const lieu of lieux) {
  const carte = creerCarte(lieu);
  conteneur.appendChild(carte);
}
```

3. **Essai guidé.** Changer seulement la catégorie de « Pont ». Avant de recharger, désigner le texte qui doit changer et celui qui doit rester « Pont ». Si la catégorie est vide, saisir `lieux[1]` dans la console pour examiner le deuxième objet, puis `lieux[1].categorie` pour vérifier le nom utilisé dans le script. Une propriété absente sur cet objet donne `undefined`.
4. **Défi autonome.** Ajouter un quatrième lieu en réutilisant une catégorie, puis déplacer son objet en tête du tableau. Au rechargement, vérifier que la nouvelle carte apparaît en premier et que son titre et sa catégorie se sont déplacés ensemble. Cette alternance entre prédiction, lecture du code et modification guidée prépare le transfert à un exemple choisi par l’élève. [Raspberry Pi Foundation, principes de pédagogie de la programmation](https://www.raspberrypi.org/teach/pedagogy/)

## Critères pour la rédaction et la vérification

Le guide professeur fera expliquer trois rôles à partir du deuxième lieu : le tableau fixe l’ordre des cartes, l’objet rassemble les informations d’un lieu et la fonction construit l’article à afficher. Le filtrage par catégorie constitue une suite possible après cette acquisition.

Pour l’intégration, fournir une version exécutable à chaque étape et préciser quelles lignes de J12 remplacer. Vérifier les trois couples titre/catégorie dans l’ordre, puis l’ajout et le déplacement d’un objet en modifiant uniquement les données. Vérifier la navigation J12 → J13 et la lisibilité des cartes à 390 px.
