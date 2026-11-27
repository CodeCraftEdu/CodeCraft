# Plan d'exécution dans le dépôt CodeCraft

## Point de départ

Repérer les instructions du dépôt, l'état Git, le catalogue Web/JavaScript, les pages J1 à J13, la dernière leçon effectivement utilisable et le mécanisme qui relie chaque page au sommaire. Ouvrir le rendu de J13 et relever ses données réelles. Localiser les commandes existantes de développement, de génération et de contrôle. Relever les différences avec la roadmap jointe. À contenu équivalent, réutiliser le travail déjà présent. Fusionner la roadmap révisée à son emplacement documentaire existant en préservant les ajouts plus récents et les liens relatifs à cet emplacement.

Les identifiants de lots ci-dessous organisent la production. La roadmap porte les objectifs pédagogiques. Le brief du premier lot précise les règles du catalogue et ses résultats attendus. La revue archivée explique les choix. En cas de divergence sur un fait du dépôt, l'état vérifié des fichiers détermine l'intervention. En cas de ressource réellement manquante, consigner précisément laquelle et avancer sur les tâches indépendantes.

## Séquence de livraison

| Lot | Dépendance et ordre de travail | Livrables et contrôle de sortie |
| --- | --- | --- |
| 0 · État des lieux | Examiner le dépôt, comparer J1–J13 aux prérequis et repérer les leçons déjà produites après J13. | Plan adapté avec chemins, commandes réelles, priorités et corrections ciblées de l'existant. |
| 1 · J14–J19 | Partir de J13. Préparer le brief et les cas de J19, construire J14, puis J15–J18 et le projet autonome. | Six entrées fonctionnelles ou leur équivalent si elles existent déjà. Rejouer T01–T09, clavier, remise à zéro et premier commit local d'exercice. |
| 2 · J20–J26 | Partir du brief du quiz. Préparer la trace de deux parties, le point d'arrêt de J24 et les règles du second essai. | Départ, correction et jeux de vérification. Tester première et dernière réponse, deux parties aux erreurs différentes, sans-faute et redémarrage. |
| 3 · J27–J33 | Préparer les réponses locales et le serveur d'exercice avant d'intégrer une API. Rédiger l'observation HTTP avant le premier fetch. | Explorer attente, résultats, zéro résultat, statut en erreur, panne réseau, JSON illisible, propriété manquante et nouvel essai. Indiquer comment provoquer chaque cas. |
| 4 · J34–J42 | Préparer la bibliothèque modulaire, un stockage de test et une seconde petite base avec un autre format de données. | Deux collections indépendantes, favoris persistants et tests reproductibles. Depuis une copie propre, reprendre la seconde base en solo. Prévoir l'échange de dépôts avec un prof. |
| 5 · J43–J50 | Construire le tableau de demandes d'assistance par tranches. Préparer des recherches concurrentes contrôlables, un échec de sauvegarde et un ticket post-livraison. | Vérifier le motif obligatoire, l'échec puis la reprise, le clavier, l'ordre inversé des requêtes, la mesure comparative et le test navigateur. Fournir les instructions de publication du projet élève et le ticket solo. |
| 6 · P1–P5 | Préparer une application d'exercice React/TypeScript, une petite maquette et une base distincte pour l'évaluation finale. | Démarrage depuis une copie propre, validation de données, composant, formulaire, test et contribution ciblée à un dépôt inconnu. Évaluation sur le projet personnel J50 et le ticket P5. |

## Format de chaque leçon

1. Énoncer une action que l'élève saura réaliser et montrer le résultat attendu.
2. Donner le prérequis utile, les fichiers à ouvrir, le point de départ exact et une procédure de lancement essayée. Reprendre le format de ressources que le site utilise déjà.
3. Partir d'une prévision ou d'une observation. Expliquer chaque notion nouvelle au moment de son premier usage et la faire manipuler dans un exemple court.
4. Proposer une mission où une donnée ou une règle change. Rendre les indices progressifs et la correction expliquée accessibles à la demande.
5. Donner un cas normal, un cas limite pertinent, leurs résultats attendus et une piste de dépannage liée à une erreur observable.
6. Prévoir un court appui prof utilisable sur la même page ou dans le support prévu par le site. Terminer par une preuve à produire et un lien vérifié vers la suite disponible.

## Intégration et vérifications

- Intégrer via le mécanisme existant. Respecter la sidebar contextuelle unique de CodeCraft, le logo vers l'accueil, le lien "← Toutes les leçons", le sommaire repliable et le pied de page existant. Préserver les URL et identifiants utilisés. Limiter l'affichage public aux ressources utilisables.
- Rédiger en français, définir le vocabulaire à sa première apparition et distinguer le texte destiné à l'élève des indications de production. Utiliser les documentations référencées pour vérifier une notion ou une commande. Tester les exemples réellement fournis.
- Rejouer la procédure depuis le catalogue comme le ferait un élève, y compris les fichiers téléchargés, le clavier, le petit écran et les liens sous le chemin de base utilisé par le site. Utiliser les outils de vérification du dépôt. Ajouter un contrôle ciblé quand une régression identifiée échappe aux contrôles disponibles.
- Pour les activités en solo, fournir le ticket et les retours préparés, et qualifier ces derniers de simulés. En mode accompagné, proposer une vraie revue. Relever un temps ou une difficulté observée avec un élève uniquement lorsqu'un tel essai a eu lieu.
- Pour chaque lot, mettre à jour le suivi de travail existant ou, à défaut, une courte section dans le plan du projet. Indiquer les pages effectivement intégrées, les commandes et résultats des essais, les limites vérifiées et le prochain point de reprise. Distinguer les états "prévu", "intégré" et "vérifié".

## Condition d'achèvement de la mission complète

Le parcours J1–J50 et la passerelle P1–P5 sont accessibles via les entrées normales du site, avec ressources utilisables et évaluations. L'élève peut présenter un projet publié et un ticket sur un dépôt qu'il découvre. Les contrôles effectués, les éventuels essais humains encore à réaliser et les limites de l'environnement sont documentés. L'implémentation se fait dans la copie de travail. La mise en production du site relève d'une demande explicite du propriétaire.

## Intégration dans CodeCraft

Lot 0 vérifié dans le dépôt. Le manifeste est dans `content/manifest.json`, le sommaire dans `content/pathways/web-javascript.json`, les compétences dans `content/catalog/skills.json` et les leçons dans `content/modules/web/`. J1 à J13 existent. Les trois couples de J13 sont Phare/Littoral, Pont/Rivière et Refuge/Montagne. Les nouvelles pages utilisent les blocs lesson, tasks, details et le guide professeur du même module. Les supports se téléchargent dans `resources/web/javascript/`. Génération avec `node scripts/build-catalog.cjs`, contrôle Web avec `npm run check:target -- web`, vérification finale avec `npm run check`.

[Brief et neuf essais du premier projet](brief-j19.md) · [Données de transfert](j19-lieux.json) · [Roadmap](../roadmap-javascript.md)
Lot 1 vérifié. Ouvrir #module/js-choisir-categorie?parcours=web-javascript. Chrome, 390 px et préfixe /CodeCraft/ : navigation J13–J19, six archives, T01–T09, focus, statut DOM et historique Git dans une copie temporaire. Commande : node tests/javascript-pathway-browser.cjs 14 19. Reprise : quiz J20.
Lot 2 vérifié. Entrée #module/js-brief-quiz?parcours=web-javascript ; node tests/javascript-pathway-browser.cjs 20 26. Sept téléchargements, trois parties, scores, reprise des seules erreurs, sans-faute et redémarrage contrôlés dans Chrome. Reprise : serveur et réponses J27.
Lot 3 vérifié. Entrée #module/js-lire-json?parcours=web-javascript ; node tests/javascript-pathway-browser.cjs 27 33. Sept archives. L’API locale répond à la saisie ; Chrome a reproduit deux résultats, zéro, 404, JSON illisible, champ manquant, panne réseau et reprise. Reprise : modules et bibliothèque.
Lot 4 vérifié. Entrée #module/js-modules?parcours=web-javascript ; node tests/javascript-pathway-browser.cjs 34 42. Neuf archives, échec initial J39 puis succès, deux bibliothèques indépendantes, favoris conservés au rechargement et tests de reprise de la seconde base. Reprise : tableau de demandes.

**Lot 5 · J43 à J50.** Depuis le [tableau de demandes](../../index.html#module/js-tableau-assistance?parcours=web-javascript), le contrôle navigateur a suivi les huit leçons et téléchargé leurs archives. En J46, les deux méthodes de recherche ont produit les mêmes 400 résultats. Dans les corrections extraites de J48 et J50, `npm ci` puis `npm test` ont permis de rejouer la concurrence entre recherches, la clôture refusée sans motif, la panne de sauvegarde et la reprise avec la saisie conservée. Le [ticket de J50](../../index.html#module/js-ticket-assistance?parcours=web-javascript) comprend le retour simulé pour travailler seul. Reprise après J50 : ouvrir P1.

**Lot 6 · P1 à P5.** Depuis la [prise en main du dépôt](../../index.html#module/js-atelier-depot?parcours=web-javascript), les cinq archives ont été téléchargées. Pour chaque correction extraite, l’installation avec le verrouillage fourni, les tests et la compilation ont réussi (`npm ci`, `npm test`, `npm run build`). Chrome à 390 px a servi à vérifier les demandes affichées en P1, le diagnostic de donnée incomplète en P2, le filtre et la fiche au clavier en P3, la reprise du formulaire en P4 et le refus du doublon suivi d’une réservation valide en P5. Le [ticket de contribution](../../index.html#module/js-atelier-contribution?parcours=web-javascript) termine la passerelle.

**Reprise pédagogique.** Ouvrir le [catalogue Web](../../index.html#domaine/web) pour le parcours élève ou le [guide de J19](../../prof.html#guide/js-catalogue-lieux) pour préparer une séance sur la même activité. Les contrôles portent sur le site local et les exercices téléchargés. La durée en autonomie, la compréhension des consignes par un élève et les annonces effectivement entendues avec un lecteur d’écran restent à observer. La publication de CodeCraft relève d’une demande séparée.

**Bilan technique du 27 novembre 2026.** Lors de `npm run check`, les 260 tests Node et huit des neuf suites Chrome ont réussi, dont la navigation de J14 à P5 et les neuf essais de J19. La suite professeur a détecté un écart de défilement au retour du conducteur. Le scénario de test attend désormais l’enregistrement de la séance, place le bouton à l’écran et relève la position au moment du clic. La suite complète `node scripts/test-browser.cjs teacher-browser` a ensuite réussi isolément. Le lint, le format du test modifié, la concordance du catalogue généré et les liens de reprise ont également été vérifiés.

## Bilan des audits de J14 à P5

La revue a confronté les consignes aux fichiers de départ et aux corrigés des 42 entrées ajoutées. Les contrôles par lot sont reproductibles avec la [suite navigateur du parcours](../../tests/javascript-pathway-browser.cjs). Les deux arguments bornent les leçons à vérifier, de `14 19` pour le premier lot à `51 55` pour la passerelle.

| Lot | Corrections intégrées | Vérifications ciblées |
| --- | --- | --- |
| J14–J19 · Catalogue | Ajout de l’exemple « Montagne » au corrigé de J15. J19 repart du catalogue fonctionnel de J18, guide la recherche fixe, puis demande la recherche à la frappe et la remise à zéro. | Reprise des trois lieux de J13, comparaison des fichiers de départ et des corrigés, recherche fixe testée avec « Toutes », « Ville » et « Rivière », puis neuf essais finaux de J19. |
| J20–J26 · Quiz | Séries de réponses fournies dès J20. Procédures Git explicites en J24 et J25. En J26, le défaut initial de la deuxième tentative et les trois essais sur un sujet inédit sont décrits. | Scores, seconde tentative, sans-faute et redémarrage. Diff et commit d’exercice contrôlés dans des dépôts temporaires. |
| J27–J33 · Données distantes | Réparation du fichier de départ de J29. En J33, un protocole indique le fichier à personnaliser et les états à provoquer. | Ordre d’affichage de la promesse, résultat vide, HTTP 404, JSON illisible, champ manquant, panne réseau et reprise. |
| J34–J42 · Bibliothèque | En J39, distinction entre le test fourni et celui à écrire. En J42, compteur initialisé, favoris séparés entre les deux bibliothèques et deuxième ouvrage fourni dans la correction. | Tests Node, compteurs au chargement, conservation des favoris au rechargement et absence de mélange entre les deux bibliothèques. |
| J43–J50 · Assistance | Réparation de la trace de départ de J44. En J49, essai local détaillé sous `/assistance/`. | Traces de J44 conformes. Même page servie en J49 avec un 404 sur le script au départ et un 200 après correction. Recherches concurrentes, reprise de sauvegarde et traitement du motif vérifiés pendant l’audit. |
| P1–P5 · Passerelle | En P2, correction du statut suivie d’un test d’exécution en échec comme prévu. En P4, contrôle explicite du texte visible après la panne. En P5, consigne sur le test du doublon manquant. | Compilation et exécution des corrigés, contrôle des étapes de P2, formulaire au clavier en P4 et reproduction du doublon puis vérification de sa correction en P5 dans Chrome. |

**Contrôle de clôture.** `npm run check` a réussi en une exécution. Le formatage, le lint, les 260 tests Node et les neuf suites Chrome sont passés. La suite JavaScript a suivi les 42 entrées de J14 à P5, extrait leurs téléchargements et rejoué les neuf essais de J19.

La suite navigateur couvre aussi le départ et l’essai guidé de J19, le compteur et les favoris indépendants de J42, ainsi que la reprise du formulaire de P4 au clavier. Pour P4, elle installe les dépendances verrouillées du corrigé extrait et le compile. Un cache npm déjà rempli permet de réutiliser ces dépendances.

Les vérifications ont été effectuées sur la copie locale. L’autonomie d’un élève en séance, la durée des activités et les annonces entendues au lecteur d’écran restent à observer.
