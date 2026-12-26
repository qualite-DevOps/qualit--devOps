# Étape O3 — Tests et couverture

- Date : 2026-12-25
- Branche : `feature/oumayma-control-o1-o3`
- Code applicatif mesuré : `app.js`, `server.js`, `swagger.js`, `controllers/**`, `middlewares/**`, `models/**`, `routes/**`, `utils/**`, `validations/**`
- Outils : Node v22.19.0 (Windows/Git Bash), c8 12.0.0, Jest 30, MongoDB local `mongo:7` (port 27018) pour les tests d'intégration
- Base de test : `MONGO_URI_TEST=mongodb://127.0.0.1:27018/pfe_test`

## 1. Couverture actuelle avant ajout de tests (c8 --all)

Commande exécutée :

```bash
MONGO_URI_TEST=mongodb://127.0.0.1:27018/pfe_test \
JWT_SECRET=test-secret-length-at-least-32-characters \
npx c8 --all \
  --include "app.js" --include "server.js" --include "swagger.js" \
  --include "controllers/**" --include "middlewares/**" --include "models/**" \
  --include "routes/**" --include "utils/**" --include "validations/**" \
  --exclude "tests/**" --exclude "docs/**" --exclude "scripts/**" \
  --exclude "infra/**" --exclude "coverage/**" --exclude "storage/**" \
  --reporter=text --reporter=lcov --report-dir=coverage \
  --check-coverage --lines 60 --branches 50 \
  npm test -- --runInBand
```

`--runInBand` est utilisé pour que c8 capture la couverture de toutes les suites sans perte liée aux processus Jest parallèles.

| Mesure | Valeur |
|---|---:|
| Lignes | **83,78 %** |
| Branches | **86,04 %** |
| Fonctions | 75,92 % |
| Suites | 27 réussies / 27 |
| Tests | 267 réussis / 267 |

Les fichiers jamais chargés sont comptés (`server.js` à 0 %, `dashboard.js` à 16,66 %, etc.) grâce à `--all`. Preuve : `couverture-avant.txt`.

## 2. Tests ajoutés

| Fichier | Indicateur | Contenu | Résultat |
|---|---|---|---|
| `tests/integration/rel-mat-01.test.js` | REL-MAT-01 | Inscription étudiant, connexion des 3 rôles, création du projet, lecture, arrêt et redémarrage réel de `node server.js`, relecture et vérification id + titre, lecture encadrant | **PASS** |
| `tests/integration/rel-tf-01.test.js` | REL-TF-01 | Les 10 cas d'erreur fonctionnelle du contrat (statuts 400/404, 0 réponse 500, serveur `GET /` = 200 après chaque cas) | **10/10 PASS** |
| `tests/integration/sc-04-tableau-de-bord.test.js` | SC-04 (défaut visible) | Création projet, sprint, user story, tâche passée `Done`, puis `GET /api/dashboard` étudiant : `stats.totalTasks` doit être ≥ 1 | **FAIL attendu** (`totalTasks = 0`) |

Les trois suites ne s'exécutent que si `MONGO_URI_TEST` est défini (job d'intégration et job c8). Les encadrants sont créés directement en base comme le fait le provisionnement admin, car l'API refuse l'auto-attribution des rôles (correctif SEC-A2).

L'échec SC-04 est conservé visible : aucun test sauté, aucune correction du code sur cette branche.

## 3. Couverture après ajout de tests

Même commande c8 que ci-dessus, avec les 3 nouvelles suites.

| Mesure | Avant | Après | Seuil contrat | État |
|---|---:|---:|---:|---|
| Lignes | 83,78 % | **87,78 %** | ≥ 60 % | Atteint |
| Branches | 86,04 % | **82,54 %** | ≥ 50 % | Atteint |
| Fonctions | 75,92 % | 79,62 % | — | — |
| Suites | 27/27 | 29 réussies, 1 échouée / 30 | — | Échec SC-04 visible |
| Tests | 267/267 | 278 réussis, 1 échoué / 279 | — | Échec SC-04 visible |

Le seuil de couverture est respecté. Le code de sortie de la commande est 1 à cause du test SC-04, pas à cause de `--check-coverage`. Aucun seuil baissé, aucun fichier exclu pour atteindre la cible : le périmètre est exactement le code applicatif défini dans `docs/environnement-mesure.md` §5.

Preuves : `couverture-apres.txt`, `lcov-apres.info`.

## 4. Bug révélé par le test SC-04 — correction proposée à part

- **Symptôme** : `GET /api/dashboard` côté étudiant renvoie `stats.totalTasks = 0` alors qu'une tâche `Done` existe pour une user story du projet.
- **Cause** : `controllers/dashboard.js` calcule `Task.find({ userStory: { $in: project.userStories } })`. Or `controllers/userStory.js` (`createUserStory`) crée la user story avec `sprint: id_sprint` sans ajouter son `_id` dans `Project.userStories` (ni dans `Sprint.userStories`). Le tableau `project.userStories` reste donc vide et la requête ne trouve aucune tâche.
- **Correction proposée (branche séparée, non appliquée ici)** : dans `createUserStory`, retrouver le sprint (`Sprint.findById(id_sprint)`), puis `Sprint.updateOne` / `Project.updateOne` pour pousser `newUserStory._id` dans `Sprint.userStories` et `Project.userStories`. Alternative : dans `getStudentDashboard`, résoudre les user stories via `UserStory.find({ sprint: { $in: project.sprints } })` puis chercher les tâches. La première option garde la cohérence des références.

## 5. Job CI c8 bloquant

Le job `couverture-c8` est ajouté dans `.github/workflows/ci.yml` dans un commit séparé (commit suivant, pour relecture par Mahran) :

- service `mongo:7` identique au job d'intégration ;
- `JWT_SECRET` éphémère et `MONGO_URI_TEST` définis par le workflow ;
- commande c8 identique à celle du §3, avec `--check-coverage --lines 60 --branches 50` ;
- publication de `coverage/lcov.info` et `coverage/lcov-report` en artefact, avec `if: always()` pour que le rapport soit publié même si SC-04 échoue ;
- aucune tolérance d'échec (`continue-on-error` absent) : le job est bloquant.

## 6. Preuves

| Fichier | Contenu |
|---|---|
| `couverture-avant.txt` | Rapport c8 texte avant ajout des tests |
| `couverture-apres.txt` | Rapport c8 texte après ajout des tests |
| `lcov-apres.info` | Rapport lcov généré après ajout |
| `rapport-o3.md` | Le présent rapport |
