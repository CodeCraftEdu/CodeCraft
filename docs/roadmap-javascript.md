# JavaScript dans le navigateur, du premier script à la contribution en équipe

**Roadmap révisée de CodeCraft · 26 novembre 2026**

## Public, entrée et sortie

Le parcours s'adresse aux débutants en JavaScript ayant déjà construit une page HTML/CSS. À l'entrée, proposer un petit formulaire existant. L'élève doit identifier son champ et son bouton, relier un fichier et vérifier la page sur petit écran. Pour reprendre le champ, son libellé et la soumission, ouvrir la [leçon sur les formulaires](../index.html#module/html-formulaires?parcours=web-html).

Le tronc commun comprend J1 à J50 et six étapes pédagogiques. J1 à J13 ont été repris du catalogue. J14 à J50 et P1 à P5 sont intégrés dans le même parcours. Le [suivi par lot](javascript/plan-execution.md) distingue les essais techniques de la validation pédagogique sur le terrain. Les numéros désignent une progression, un projet pouvant occuper plusieurs séances.

Au terme de J50, l'élève présente une application front-end publiée, montre son fonctionnement au clavier, explique un diagnostic et traite une demande après livraison. Une passerelle de cinq ateliers, P1 à P5, l'entraîne ensuite à contribuer à un projet React et TypeScript qu'il découvre. Les preuves de sortie sont la démo de son application et une contribution documentée à une autre base de code.

Chaque projet se termine seul avec les ressources fournies. Avec un prof ou un pair, la même mission donne lieu à une démonstration et à une revue humaine. Distinguer dans l'évaluation ce qui a été fait seul, après un indice ou avec une autre personne.

## 1. Rendre une page interactive · J1 à J12 · débutant

Dans le document d'origine, les douze premières leçons occupent quatre chapitres de navigation et le quatrième se poursuit avec J13. Conserver les identifiants, URL et liens existants lors de l’intégration des six étapes.

| Leçons intégrées | Résultat |
| --- | --- |
| J1 relier le script, J2 mémoriser une valeur, J3 modifier un texte, J4 réagir au clic | Deux boutons changent un texte puis rétablissent son état. |
| J5 changer une classe, J6 compter et remettre à zéro | La valeur mémorisée et le compteur affiché évoluent ensemble. |
| J7 prendre une décision, J8 lire une saisie | Un quiz distingue une saisie invalide d’une réponse incorrecte. |
| J9 organiser les fonctions, J10 stocker une liste, J11 la parcourir, J12 générer les cartes | L’élève adapte la collection et explique le trajet d’un titre depuis le tableau jusqu’au DOM. |

**Vérifications dans les supports existants.** À J1–J4, suivre un bouton inerte en contrôlant le chargement du script, la console et le sélecteur. À J6–J9, faire distinguer texte et nombre, paramètre et argument, affichage et valeur renvoyée. À J12, rendre le titre d'une carte comme texte. Compléter les seules explications dont l'absence est confirmée.

**Passage à J13.** Sur une collection modifiée, l'élève prédit l'affichage, désigne la donnée qui l'alimente et explique comment il chercherait la cause d'une carte manquante.

**Sources de rédaction.** Pour la formulation française et les exercices guidés, utiliser les parties 2 à 4 du cours OpenClassrooms sur les fonctions, les événements et les formulaires. Pour vérifier la couverture technique, utiliser les rubriques 6.1 à 6.10 du référentiel MDN. [OpenClassrooms, Apprenez à programmer avec JavaScript](https://openclassrooms.com/fr/courses/7696886-apprenez-a-programmer-avec-javascript) · [MDN, JavaScript fundamentals](https://developer.mozilla.org/en-US/curriculum/core/javascript-fundamentals/)

## 2. Manipuler une collection · J13 à J19 · débutant consolidé

| Leçon | Manipulation et résultat attendu |
| --- | --- |
| J13 · Décrire une carte avec un objet · intégrée | Ajouter et déplacer un lieu avec son titre et sa catégorie. |
| J14 · Choisir une catégorie | Reprendre les trois lieux réels de J13. Avant de coder, prédire quels lieux resteront pour une catégorie fixe. Construire le tableau avec `for...of` et `push()`. Tester une catégorie présente, une catégorie absente et la conservation de la source. Le contrôle à l'écran arrive à J18. |
| J15 · Passer une fonction à un filtre | Écrire un prédicat qui renvoie un booléen. L'appeler sur une fiche retenue et une fiche écartée, puis passer la fonction à `filter()`. Comparer les résultats avec J14 et expliquer ce qui est répété pour chaque fiche. |
| J16 · Retrouver un lieu par identifiant | Ajouter un identifiant stable à chaque lieu. Créer deux lieux du même nom, retrouver l’un d’eux avec `find` et observer `undefined` pour un identifiant inconnu. |
| J17 · Modifier une fiche | Retirer une entrée du tableau filtré et vérifier la longueur de la source. Dans un deuxième essai, modifier un objet partagé et observer son titre dans la source. Copier une fiche simple avant de la modifier indépendamment. |
| J18 · Relier les filtres à la page | Relier le sélecteur à la fonction de filtrage. Remplacer les cartes à chaque changement, annoncer le nombre de résultats et conserver le focus sur le contrôle. Rejouer deux sélections successives et vérifier l'absence de doublons. |
| J19 · Projet de catalogue | Construire un catalogue personnel avec recherche partielle sur le titre et catégorie, combinées par ET. Guider d'abord la manipulation de `trim()`, `toLowerCase()` et `includes()`. Vérifier l'ordre, les titres identiques, l'état vide, le clavier et la remise à zéro sur des données inédites. Dans le dépôt d'exercice, lire le diff d'une modification utile, créer un premier commit local et le retrouver. |

**Passage au niveau suivant.** Changer les données de départ et vérifier que recherche et réinitialisation fonctionnent encore. Expliquer ce que contiennent le tableau initial, le tableau filtré et la page.

**Sources de rédaction.** Utiliser les exemples de prédicats et les exercices de recherche de JavaScript.info pour J14 à J16. Son exemple de deux variables désignant le même objet prépare J17. Pour J13, le chapitre français de MDN fixe le vocabulaire objet, propriété, valeur. [JavaScript.info, méthodes de tableau](https://fr.javascript.info/array-methods) · [JavaScript.info, références et copies](https://fr.javascript.info/object-copy) · [MDN, utiliser les objets](https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Working_with_objects)

## 3. Construire une application autonome · J20 à J26 · intermédiaire

| Leçon | Manipulation et résultat attendu |
| --- | --- |
| J20 · Décomposer un cahier des charges | Dessiner les états du quiz, choisir les données et écrire trois exemples de résultat avant de programmer. |
| J21 · Représenter une partie | Regrouper questions, indice et score. Distinguer une variable locale de l’état conservé entre deux réponses. |
| J22 · Séparer calcul et affichage | Écrire et appeler une fonction qui calcule le prochain score. Vérifier ses résultats sur des exemples indépendants du DOM. |
| J23 · Enchaîner les questions | Traiter une soumission, mettre l’état à jour une fois, afficher la question suivante, puis le bilan. |
| J24 · Déboguer un score incorrect | Reproduire le double comptage et suivre la soumission au point d'arrêt. Localiser les deux mises à jour, corriger la cause et relire le diff. Réutiliser le geste Git introduit à J19. |
| J25 · Vérifier les limites | Écrire des assertions pour la première réponse, la dernière question et le redémarrage. Identifier une assertion en échec, rejouer après correction et consigner celle-ci dans un commit expliqué. |
| J26 · Projet de quiz | Livrer un quiz sur un sujet inédit à partir d’un brief. Prévoir une seconde tentative portant uniquement sur les questions manquées. L’élève choisit les données à conserver et vérifie le cas où toutes les réponses sont justes. |

**Passage au niveau suivant.** Faire jouer deux parties avec des erreurs différentes. L’élève montre que chaque seconde tentative reprend exactement les erreurs de la partie en cours et explique le choix des données qui rendent cette règle possible.

**Sources de rédaction.** Reprendre chez OpenClassrooms le passage d’une règle de jeu à un programme. Pour J24, s’appuyer sur le parcours guidé de Chrome qui fait inspecter les valeurs au point d’arrêt. Pour le premier historique Git, retenir les acquis de base du référentiel MDN. [OpenClassrooms, logique de programmation](https://openclassrooms.com/fr/courses/7696886-apprenez-a-programmer-avec-javascript/8205116-apprehendez-la-logique-de-programmation) · [Chrome DevTools, déboguer JavaScript](https://developer.chrome.com/docs/devtools/javascript) · [MDN, version control](https://developer.mozilla.org/en-US/curriculum/core/version-control/)

## 4. Charger des données distantes · J27 à J33 · intermédiaire confirmé

| Leçon | Manipulation et résultat attendu |
| --- | --- |
| J27 · Sortir les données du script | Décrire la collection dans un fichier JSON et transformer un court texte JSON en données JavaScript. |
| J28 · Observer une requête HTTP | Depuis le dossier fourni, lancer le serveur local avec la commande testée et ouvrir l'URL indiquée. Retrouver le fichier, le statut et le contenu dans l'onglet Réseau. Donner un diagnostic pour une mauvaise URL ou un mauvais dossier. |
| J29 · Attendre un résultat | Utiliser une promesse avec une réponse différée fournie. Prédire quelles instructions s’exécutent avant que le résultat arrive. |
| J30 · Charger le fichier dans la page | Charger le fichier dans une fonction `async`. Attendre la réponse avec `await fetch(...)`, puis attendre ses données avec `await response.json()` avant de créer les cartes. |
| J31 · Gérer un échec | Traiter un statut HTTP en erreur avec `response.ok`, puis une panne réseau et un JSON illisible avec `try...catch`. Afficher un message de statut accessible et proposer un nouvel essai. |
| J32 · Interroger une API | Construire la requête depuis une saisie, examiner une réponse enregistrée et utiliser `map()` pour préparer les fiches. Vérifier le contrat des données sur une fiche dont un champ manque. Fournir des réponses locales reproductibles et rendre les titres comme texte. |
| J33 · Projet d’explorateur | Livrer un explorateur avec attente, résultats, état vide et échec. Tester deux résultats, zéro résultat, une erreur puis un nouvel essai réussi. Expliquer ce que montre le panneau Réseau. Vérifier l'annonce du statut et le maintien du focus avec le protocole fourni. |

**Passage au niveau suivant.** L’élève explique, preuves dans l’onglet Réseau, pourquoi une réponse vide et une erreur demandent deux affichages différents.

**Sources de rédaction.** Utiliser MDN pour l’ordre d’exécution, la lecture de la réponse et les erreurs HTTP. Le projet météo d’Odin donne un exemple de brief associant une saisie à une API. Garder les données d’essai de CodeCraft disponibles pour les exercices. [MDN, promesses](https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Using_promises) · [MDN, utiliser Fetch](https://developer.mozilla.org/fr/docs/Web/API/Fetch_API/Using_Fetch) · [The Odin Project, Weather App](https://www.theodinproject.com/lessons/node-path-javascript-weather-app) Pour la première annonce de résultat ou d’échec, s’appuyer sur les exemples de recherche du W3C. [W3C WAI, messages de statut](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

## 5. Organiser et tester une application · J34 à J42 · vers le niveau avancé

| Leçon | Manipulation et résultat attendu |
| --- | --- |
| J34 · Répartir le code en modules | Extraire les données, les règles et l’affichage avec `export` et `import`. Exécuter la même application depuis son point d’entrée. |
| J35 · Garder un état privé | Construire deux bibliothèques avec une fonction de création. Une fermeture lexicale permet à chacune de retrouver sa propre collection. |
| J36 · Comparer deux modèles d’objet | Lire et utiliser une classe simple qui réalise une opération déjà connue, puis expliquer ce que désigne `this` dans cet appel. En approfondissement, retrouver la méthode sur le prototype et comparer avec la fonction de création de J35. |
| J37 · Composer les comportements | Relier gestion des livres, favoris et affichage par des fonctions aux responsabilités explicites. Changer la source de données à un seul endroit. |
| J38 · Retrouver ses favoris | Enregistrer des identifiants dans `localStorage`, les relire au démarrage et traiter le premier lancement et une sauvegarde illisible. |
| J39 · Automatiser les tests des règles | Ouvrir le dossier indiqué et vérifier la version de Node utilisée pour l'exercice. Lancer `node --test`, observer un test en échec, corriger la règle et relancer. Ajouter les cas d'ajout, de doublon, de retrait et de liste vide. Lire les scripts du projet lorsqu'ils sont introduits. |
| J40 · Tester deux modules ensemble | Fournir un stockage en mémoire pour vérifier le chargement et la sauvegarde d’une bibliothèque dans des tests reproductibles. |
| J41 · Modifier une règle existante | Écrire un test qui reproduit un défaut, corriger la règle et remanier une fonction sous la protection des tests. |
| J42 · Projet de bibliothèque | Livrer sa bibliothèque à favoris persistants, son README et ses tests. En autonomie, reprendre une seconde bibliothèque fournie et y adapter une source aux champs différents. Avec un pair, échanger les dépôts, effectuer la reprise et intégrer un retour sur le README. |

**Passage au niveau suivant.** L’élève lance le second dépôt, adapte la source et montre le test qui échouerait si le défaut réapparaissait. En mode accompagné, il indique le retour reçu et le changement effectué.

**Sources de rédaction.** MDN documente le chargement des modules et le stockage. JavaScript.info fournit les exemples de portée et de prototypes. Chez Odin, retenir les contraintes du projet bibliothèque et les exercices qui font spécifier un comportement par un test. [MDN, modules](https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Modules) · [MDN, Web Storage](https://developer.mozilla.org/fr/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API) · [JavaScript.info, fermetures](https://fr.javascript.info/closure) · [JavaScript.info, prototypes](https://fr.javascript.info/prototypes) · [Odin, Library](https://www.theodinproject.com/lessons/javascript-library) · [Odin, Testing Practice](https://www.theodinproject.com/lessons/node-path-javascript-testing-practice) Pour lancer et lire la suite de J39, utiliser le guide du moteur de test intégré. [Node.js, découvrir le lanceur de tests](https://nodejs.org/learn/test-runner/introduction)

## 6. Concevoir, diagnostiquer et livrer · J43 à J50 · avancé

| Leçon | Manipulation et résultat attendu |
| --- | --- |
| J43 · Préparer la livraison | À partir d'un brief de tableau de demandes d'assistance, définir les règles et les scénarios. Réaliser un premier parcours pour rechercher une demande, ouvrir sa fiche, changer son statut et retrouver la liste filtrée. Une clôture exige un motif. Prévoir une sauvegarde locale ou simulée et un échec reproductible. |
| J44 · Comprendre l’ordre d’exécution | Tracer un clic, une microtâche de promesse et un temporisateur. Expliquer comment une longue tâche retarde la réaction de l’interface. |
| J45 · Traiter deux recherches concurrentes | Maîtriser localement l'ordre de résolution de deux recherches. Faire arriver la plus ancienne en dernier, puis la faire échouer après la réussite de la plus récente. Annuler ou ignorer la recherche périmée. Le statut affiché et les résultats correspondent toujours à la dernière saisie. |
| J46 · Mesurer un ralentissement | Mesurer séparément calcul et rendu sur un jeu volumineux reproductible. Selon le coût observé, essayer un index `Map` en incluant sa construction ou réduire le travail DOM. Rejouer dans les mêmes conditions. Un gain insuffisant peut justifier la conservation de la version initiale. |
| J47 · Rendre la recherche accessible | Suivre au clavier recherche, ouverture d'une fiche, changement de statut et clôture. Identifier les contrôles, lire les statuts, vérifier l'erreur si le motif manque et conserver la saisie après un échec de sauvegarde. Vérifier aussi le rendu des données externes comme texte. |
| J48 · Tester le parcours de bout en bout | Depuis une installation neuve, lancer le test navigateur fourni puis l'étendre. Contrôler les réponses de recherche et de sauvegarde. Un scénario de clôture échoue, conserve le motif, puis réussit à la seconde tentative. |
| J49 · Publier et présenter | Préparer la publication de l'application élève, vérifier les chemins depuis son URL publique dans une deuxième session et livrer notice, démo et commandes de test. Distinguer la procédure enseignée du déploiement du site CodeCraft. |
| J50 · Faire évoluer une version livrée | Traiter un ticket post-livraison. En solo, utiliser le ticket fourni et répondre au commentaire de revue préparé. Avec un pair, préciser la demande puis intégrer un retour réel. Reproduire un défaut ou illustrer une évolution, tester le changement et vérifier la nouvelle version. |

**Critère de sortie.** Présenter une version publique, le dépôt documenté, les tests, une mesure comparative et un ticket traité après livraison. Démontrer sur des données inédites, expliquer un choix et une limite. Qualifier la revue de simulée ou humaine selon l’expérience vécue.

**Sources de rédaction.** Utiliser les exemples de boucle d’événements et d’annulation pour J44 et J45, puis le protocole de capture de Chrome pour J46. Vérifier la navigation manuellement avec WAI avant d’automatiser un scénario Playwright. Les guides GitHub servent à la publication et à la revue entre pairs. [JavaScript.info, boucle d’événements](https://fr.javascript.info/event-loop) · [MDN, annuler une requête Fetch](https://developer.mozilla.org/fr/docs/Web/API/Fetch_API/Using_Fetch) · [Chrome DevTools, performance](https://developer.chrome.com/docs/devtools/performance) · [W3C WAI, premières vérifications](https://www.w3.org/WAI/test-evaluate/easy-checks/) · [Playwright, écrire un test](https://playwright.dev/docs/writing-tests) · [GitHub Pages, publier](https://docs.github.com/fr/pages/getting-started-with-github-pages/creating-a-github-pages-site) · [GitHub, faire relire une modification](https://docs.github.com/fr/get-started/using-github/github-flow)

## Passerelle vers un stage ou une alternance front-end · P1 à P5

Le site héberge les supports. Les outils React et TypeScript appartiennent au projet d'exercice. Donner au candidat une maquette, un petit dépôt préparé, un ticket et un environnement reproductible. Employer des données fictives.

| Atelier | Mission | Preuve à remettre |
| --- | --- | --- |
| P1 · Prendre en main un dépôt | Lire le README et les scripts, installer depuis le fichier de verrouillage avec le gestionnaire du projet, lancer l'application et les tests, retrouver la liste affichée. | Commandes vérifiées et trajet depuis le point d'entrée jusqu'à la liste. |
| P2 · Typer les données | Modéliser une demande, ses statuts et un champ facultatif. Distinguer le contrôle du compilateur et la validation d'une réponse reçue. | Erreur de typage expliquée et donnée incomplète traitée à l'exécution. |
| P3 · Intégrer une maquette en composants | Construire une vue React, répartir les données et l'état entre liste, filtre et fiche. Tester la vue sur petit écran et au clavier. | Rendu comparable à la maquette et explication du propriétaire de l'état. |
| P4 · Traiter un formulaire métier | Exiger un motif pour clôturer. Simuler un premier échec, préserver les valeurs, réussir au nouvel essai. | Démo et test du cas nominal, du motif manquant et de la reprise. |
| P5 · Contribuer sur un ticket inédit | Sur une autre petite base fournie, clarifier le besoin, créer une branche, produire un diff ciblé et un test, lire les contrôles et répondre au retour. Un ticket et un commentaire préparés permettent le parcours solo. | Ticket, modification, test, description de pull request et réponse au retour. Utiliser une vraie revue quand un relecteur est disponible. |

**Évaluation de sortie.** Présenter le projet personnel de J43–J50 et la contribution de P5. Évaluer la lecture d'un dépôt, le passage du besoin à un cas d'acceptation, le diagnostic, l'interface au clavier, le test et l'explication du changement. Pour chaque compétence, consigner la preuve et le degré d'aide observé. Le projet professionnel visé est une candidature front-end. Les conditions d'accès relèvent de l'offre et du cursus du candidat.

**Références de conception**, consultées le 26 novembre 2026. [Mozilla, MDN Curriculum](https://developer.mozilla.org/en-US/curriculum/) · [Équipe TypeScript, TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) · [Équipe React, Thinking in React](https://react.dev/learn/thinking-in-react) · [W3C WAI, User Notifications](https://www.w3.org/WAI/tutorials/forms/notifications/) · [GitHub, GitHub flow](https://docs.github.com/fr/get-started/using-github/github-flow)

## Ordre de rédaction

Confirmer dans le dépôt les pages et données réellement disponibles. Partir des critères de J19, rédiger J14 sur les trois lieux réels de J13, puis construire J15 à J18 et le projet J19. Pour les lots suivants, préparer de la même façon le livrable de sortie, ses jeux d'essai et les moyens de vérifier avant de rédiger les aides. Toute durée affichée comme observée demande un essai réel.
