# Navigation contextuelle des cours

## Interface commune

`student-library.mjs` construit une seule sidebar violette. Son contenu dépend de la page :

- Accueil et bibliothèques : logo CodeCraft et navigation générale vers les univers disponibles.
- Leçons : même logo, lien « ← Toutes les leçons » vers le domaine, puis sommaire. Aucun menu général supplémentaire dans le sommaire.
- Livres Scratch : navigation générale et navigation interne StPageFlip conservées.

Le logo renvoie toujours à `#`. Les liens et contenus pédagogiques sont conservés, sans suivi de progression ajouté.

## Web et Python

L’accueil Web `#domaine/web` conserve les cinq cartes, leurs descriptions, leurs illustrations et leurs destinations.

L’accueil Python `#domaine/python` présente les quatre parties à partir des `chapters` de `python-debutants`. Chaque partie utilise la présentation horizontale des cartes Jeu vidéo (vignette, titre, description et nombre réel de leçons), sans panneau dépliant ni flèche. Le clic ouvre la première leçon de la partie ; le sommaire latéral permet ensuite de choisir les autres leçons. Les accueils Python et Jeu vidéo n’affichent pas le titre « Cours ». Aucun contenu n’est dupliqué. Les anciens liens `#parcours/python-debutants` continuent d’ouvrir la première leçon ; les URL de modules restent identiques.

Sur les leçons Web des cinq parties actuelles, le sommaire réunit les parties dans leur ordre réel. Chaque lien conserve l’identifiant du parcours auquel la leçon appartient. Les anciens parcours Web explicites gardent leur propre sommaire. Python conserve ses quatre accordéons. Seul le groupe contenant la leçon active est ouvert initialement.

Les autres domaines conservent leurs destinations d’entrée actuelles. Les boutons précédent/suivant, fils d’Ariane, aides et ressources restent inchangés.

## Dimensions et accessibilité

`student-sidebar.mjs` gère le panneau partagé et le nettoyage des événements lors des changements de route.

- Ordinateur, à partir de 961 px : le sommaire des leçons mesure entre 320 et 400 px selon la largeur de la fenêtre. Le menu principal mesure 352 px. Le panneau reste collant et défile avec une barre fine. Le sommaire ne possède aucun conteneur de défilement imbriqué. Une icône discrète dans l’en-tête replie la sidebar des leçons ; une icône de menu permet de la rouvrir. Le contenu récupère la colonne libérée, avec une largeur de lecture plafonnée.
- Tablette et téléphone : panneau temporaire, fermé par défaut, ouvert par une icône nommée « Ouvrir le sommaire » ou « Ouvrir la navigation » pour les technologies d’assistance. Aucun menu horizontal. Le fond et le pied de page deviennent inertes pendant l’ouverture ; le focus reste dans le panneau. Échap, l’icône de fermeture ou un clic sur le fond ferment le panneau.
- Les contrôles exposent `aria-controls` et `aria-expanded`. Le panneau temporaire expose un rôle de dialogue et `aria-modal`. La fermeture rend le focus au bouton d’ouverture.
- Le changement de largeur et la navigation nettoient l’état modal. Le panneau de leçon est absent de l’impression.
- `aria-current="page"` indique uniquement la leçon affichée. Aucun indicateur de validation ni stockage de progression n’est ajouté.

## Vérifications

Les tests Node vérifient les destinations, l’ordre des leçons, les contextes historiques et le nettoyage des écouteurs. Les tests Chrome vérifient les accueils, les retours, les accordéons, le repli avec récupération de largeur, le clavier, le panneau mobile et les débordements de 320 à 1920 px. Les captures sont disponibles dans `browser-artifacts/` après exécution.
