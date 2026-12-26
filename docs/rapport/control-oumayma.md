# Contribution CONTROL — Oumayma (Fiabilité)

> **Phase DMAIC :** CONTROL
> **Responsable :** Oumayma Jouini
> **Périmètre :** actions O1, O2, O3, O4, O5, O6, O7 et O8 (fiabilité, supervision, Lead Time, qualité en utilisation, procédure de régression)
> **Date de rédaction :** 26/12/2026
> **Statut :** mesures V1 techniques disponibles ; UTI non mesurées (simulation synthétique à part) ; aucune valeur inventée

## 9.3 Fiabilité

*(Libellé de travail à confirmer, voir `docs/rapport/plan-o8-oumayma.md`.)*

### 9.3.1 Indicateurs, seuils et résultats

Les définitions et seuils viennent de `docs/contrat-qualite.md` §4.2 (seuils proposés † Oumayma, à confirmer en D2).

| ID | Métrique | V0 (`v0-baseline`, `df92883`) | V1 (`9057cff`) | Seuil V1 |
|---|---|---|---|---|
| REL-MAT-01 | Scénarios API valides (inclut persistance) | **7/8** consolidé (6/7 SC + persistance 14/14) ; SC-04 en anomalie | **8/8** consolidé (7/7 SC-01 à SC-07, 136/136 étapes + persistance 14/14) | 100 % |
| REL-MAT-02 | Démarrages réussis sous Linux | 0/10 sans patch ; 10/10 avec patch (copie temporaire) | **10/10** sans patch | 100 % |
| REL-SQ-01 | Bugs SonarQube et note de fiabilité | 0 bug, note A | **0 bug, note A** (`sqale_rating=1.0`, 0 vulnérabilité, 0 code smell) | 0 bug, note A |
| REL-AV-01 | Disponibilité observée (`/health`) | non mesurable (pas de `/health`) | **4/4** runs CD `main` avec staging et smoke test réussis ; 3/3 vérifications O2 conformes (200, 503, reprise 200) | 100 % |
| REL-TF-01 | Gestion des erreurs fonctionnelles | 10/10 cas, 0 réponse 500 évitable | **10/10** cas, 0 réponse 500 évitable | 100 %, 0 réponse 500 évitable |
| REL-RC-01 | Temps de reprise après arrêt du conteneur | N/A (aucun mécanisme de reprise) | **Non mesuré** (`restart: unless-stopped` présent, délai non chronométré) | ≤ 60 s si `restart` Compose présent ; sinon N/A justifiée |
| PERF-1 | Latence p95 sur 5 endpoints (k6, profil `load`) | p95 de 3,31 ms à 13,49 ms | **5/5 dans la cible** : p95 de 2,69 ms à 10,54 ms, ratios 85,3 % à 110,0 % de V0 | ≤ 120 % de V0 (non bloquant) |

### 9.3.2 Méthode de mesure

- Même environnement de mesure qu'en V0 : WSL2 Ubuntu, Linux 6.6.87.2-microsoft-standard-WSL2, Node v22.19.0, npm 10.9.3, k6 v2.4.0, MongoDB `mongo:7` sur le port 27018, base dédiée neuve.
- V0 : référence O1 (`docs/mesures/v0/fiabilite/rapport-o1-v0.md`). Le correctif d'import `models/sprint.js` → `models/Sprint.js` est appliqué uniquement dans une copie temporaire ; `v0-baseline` n'est pas modifié.
- V1 : worktree `v1-final` mis à jour sur `9057cff`, `npm ci`, aucun patch. Les scripts de mesure de `5af30db` sont repris sur la branche `docs/oumayma-remesure-v1-final2`.
- Preuves brutes V1 : `docs/mesures/v1/fiabilite/` (`rapport-o4-v1.md`, `demarrages-v1-*`, `rel-mat-01-v1-*`, `rel-tf-01-v1-*`, `scenarios-v1-*`, `k6-*`).

### 9.3.3 Résultats V1 et régression SC-06

- **REL-MAT-02** : 10/10 démarrages, `GET /` = 200 et connexion MongoDB vérifiée.
- **REL-MAT-01** : 14/14 étapes de persistance (redémarrage et relecture, id et titre identiques) ; 7/7 scénarios SC-01 à SC-07, 136/136 étapes ; SC-RELANCE (ajout V1, présenté à part) 25/25.
- **REL-TF-01** : 10/10 cas, 0 réponse 500 évitable.
- **SC-06** : réussit 23/23 étapes sur `9057cff` (téléchargement 200, contenu HTML 200 et non vide, refus 403 et 401). Sur `1c0ce8a`, SC-06 échouait à l'étape 13 (`GET /reports/download/:id` = 404) et s'arrêtait à 12/13. La cause était le double préfixe `storage/storage/uploads/...` dans `controllers/reports.controller.js`.
- **PERF-1** : le couple V0 puis V1 à la suite (`k6-v0-20261226-181859`, `k6-v1-20261226-181859`) donne 5/5 p95 ≤ 120 % de V0, 0 erreur, 59 759 requêtes V0 et 63 153 requêtes V1. Le premier passage V1 seul (`180741`) est plus lent (p95 9,43 à 36,12 ms, ratios 293,7 % à 401,6 % de V0) ; la cause de l'écart entre les deux passages V1 est **non établie**. Tous les passages sont présentés dans `docs/mesures/v1/fiabilite/rapport-o4-v1.md`.
- **Archive** : les résultats de `1c0ce8a` sont conservés dans `docs/mesures/v1/fiabilite-1c0ce8a/` avec leur SHA.

### 9.3.4 Base de REL-MAT-01 (V0 7/8 et V1 14/14)

Les valeurs n'ont pas le même périmètre :

- **V0 7/8** est l'indicateur **consolidé** du rapport O1 : 1 scénario de persistance (14 étapes) + 7 scénarios SC-01 à SC-07 = 8 unités ; SC-04 échoue, donc 7/8.
- **V1 14/14** est le **scénario de persistance seul** : 14 étapes sur 14.
- Avec la même base consolidée, V1 donne **8/8** (persistance + 7/7 SC-01 à SC-07). Avec la même base que V1, V0 donne aussi **14/14** pour la persistance seule.

### 9.3.5 Tests d'intégration et scripts

- Tests présents dans le dépôt : `tests/integration/rel-mat-01.test.js` (avec redémarrage réel), `tests/integration/rel-tf-01.test.js` (10 cas), `tests/integration/sc-04-tableau-de-bord.test.js`.
- Scripts réutilisables : `scripts/mesures/demarrages.sh`, `api-scenarios.mjs`, `scenarios/scenarios-v0.test.js`, `k6-campagne.sh`, `o4-remesure-v1.sh`, `infra/measure/k6/perf.js`.
- Les sorties de test O4/O5 marquées `PROVISOIRE` restent dans `docs/mesures/control/o4/provisoire/` et `docs/mesures/control/o5/provisoire/` ; elles ne remplacent pas les mesures officielles.

### 9.3.6 Limites

- Mesures locales WSL2, un serveur, une seule exécution par indicateur (variance non mesurée).
- V0 reste mesuré avec le patch d'import dans une copie temporaire.
- REL-RC-01 n'est pas mesuré en V1.
- Les nombres de requêtes et durées des scénarios automatisés ne sont pas des mesures d'utilisateurs (voir 9.5).

## 9.5 Qualité en utilisation

*(Libellé de travail à confirmer, voir `docs/rapport/plan-o8-oumayma.md`.)*

### 9.5.1 Indicateurs et seuils

Définitions et seuils : `docs/contrat-qualite.md` §5 (seuils proposés † Oumayma, à confirmer en D2).

| ID | Caractéristique | Métrique | Seuil V1 | Valeur V1 |
|---|---|---|---|---|
| UTI-1 | Efficacité | Taux de réussite des tâches sans assistance directe | ≥ 90 % | **Non mesuré (simulation à part)** |
| UTI-2 | Efficience | Durée moyenne des tâches réussies et nombre de requêtes par scénario | ≤ valeur V0 | **Non mesuré (simulation à part)** |
| UTI-3 | Satisfaction | Score SUS et clarté des messages d'erreur | SUS ≥ 68 ; clarté ≥ 4/5 | **Non mesuré (simulation à part)** |
| UTI-4 | Absence de risque | Accès non autorisés et pertes de données pendant les scénarios | 0 | **Non mesuré** avec participants réels ; 0 perte et 0 accès non autorisé dans les scénarios automatisés V1 |
| UTI-5 | Couverture du contexte | Participants par profil, scénarios exécutés | ≥ 5 participants, 3 profils | **Non mesuré (simulation à part)** |

### 9.5.2 Protocole O6

- Protocole de référence : `docs/mesures/control/o6/protocole-o6.md`, aligné sur `docs/contrat-qualite.md` §5 et le protocole source `docs/qualite-utilisation/protocole.md`.
- Participants : au moins 5, profils étudiant, encadrant universitaire et encadrant en entreprise.
- Scénarios : SC-01 à SC-07 ; aucune action destructive.
- UTI-1 : une tâche avec aide directe n'est pas comptée comme réussie ; une tâche N/A justifiée est exclue du numérateur et du dénominateur.
- UTI-2 : moyenne sur les tâches réussies uniquement ; règle de comptage des requêtes (connexion comptée, requêtes en erreur comptées, même règle pour tous).
- Outils : pas d'interface utilisateur ; Swagger UI (`/api-docs`, jeton JWT dans Authorize) et Postman (collection existante limitée à 5 requêtes de fiabilité).
- Questionnaire SUS de 10 affirmations et fiche de collecte : `docs/qualite-utilisation/protocole.md` §6.3 et §8.1. La simulation SUS présente dans `docs/mesures/protocoles/qualite-utilisation/sus/sus-simulation-resultats.csv` n'est pas une réponse réelle et n'est pas utilisée comme valeur.

### 9.5.3 Valeurs V0 et V1

- **Aucune séance réelle avec participants n'a été réalisée.** UTI-1, UTI-2, UTI-3 et UTI-5 sont donc **« non mesuré (simulation à part) »** en V1 et « non mesuré » en V0. Aucune réponse de participant, aucun score SUS et aucune durée de tâche ne sont inventés.
- Pour UTI-2, la valeur V0 reste à décider par l'équipe : aucune session n'a permis de la mesurer.
- UTI-4 : les scénarios automatisés V1 observent 0 perte de données et 0 accès non autorisé ; ce constat technique ne remplace pas une mesure UTI-4 avec participants.
- Limite d'interprétation : les tests automatisés ne sont pas une expérience utilisateur ; sans interface finale, le SUS mesurerait surtout la documentation et les messages d'erreur.

#### Simulation (données synthétiques, aucun participant réel)

Source : `docs/mesures/control/o6/o6-simulation-synthetique.md`. Données fictives générées par un assistant IA ; aucun participant réel. Cinq profils simulés (SIM1 à SIM5) : 4 parcours réussis sur 5 (80,0 %), durée moyenne des parcours réussis 440,0 s, moyenne de 12,2 requêtes, SUS moyen 69,0, clarté moyenne 4,0/5. UTI-5 : 0 participant réel, non atteint. **Les cibles UTI ne sont pas validées par cette simulation.** UTI-1, UTI-2, UTI-3 et UTI-5 restent « non mesuré (simulation à part) ».

## 9.6 Supervision

La supervision décrit ce qui permet de vérifier l'état de l'application et du dépôt.
Seuls les éléments présents dans le dépôt sont décrits. Le reste est marqué « à faire ».

### 9.6.1 Santé de l'application

- `GET /health` est déclaré dans `app.js` et implémenté dans `controllers/healthController.js`.
- Réponse `200` avec `{"status":"ok"}` quand Mongoose est connecté (`readyState === 1`).
- Réponse `503` avec `{"status":"unavailable"}` quand MongoDB n'est pas connecté.
- Limite connue : `server.js` n'ouvre le port qu'après la réussite de `mongoose.connect`. Si MongoDB est absent au démarrage, `/health` n'est pas joignable (README, section « How to Run This Project »).
- Preuves de vérification sur une vraie base : `docs/mesures/control/o2/rapport-o2.md` et `docs/mesures/control/o2/health-200.txt`, `health-503.txt`, `health-reprise-200.txt`.

### 9.6.2 Vérification après déploiement (staging)

Le workflow `.github/workflows/cd.yml` se déclenche sur `push` vers `main` ou `develop`, et manuellement (`workflow_dispatch`).
Il enchaîne trois jobs :

1. `ci` : appelle `.github/workflows/ci.yml` (tests, couverture, Quality Gate, secrets).
2. `livraison` : construit l'image, la scanne avec Trivy 0.69.3 (`HIGH,CRITICAL`, `--ignore-unfixed`, `--exit-code 1`), puis la publie dans GHCR avec les tags `1.0.<run_number>` et `sha-<7 caractères du commit>`.
3. `staging` : génère un `.env` éphémère (mots de passe masqués par `::add-mask::`), déploie avec `bash scripts/deploy.sh "$TAG"`, puis lance `bash scripts/smoke-test.sh`.

`scripts/deploy.sh` :

- télécharge l'image et démarre la pile avec `compose.yaml` et `infra/compose.staging.yaml` ;
- interroge `/health` jusqu'à 30 fois, avec 2 s d'attente entre deux essais ;
- en cas de succès, écrit le tag dans `.deployed-tag` ;
- en cas d'échec, affiche les 100 dernières lignes des journaux `app`, redémarre le tag précédent si `.deployed-tag` existe, puis sort en erreur.

Limite écrite dans `docs/staging.md` : le retour arrière ne fonctionne que sur un hôte persistant. Le runner GitHub Actions est éphémère, donc `.deployed-tag` n'est pas conservé.

Preuves réelles CD (vérifiées via `gh`, `docs/mesures/control/o2/cd-runs.txt`) :

- Run réussi [`51976752433`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51976752433) : `main`, commit `9057cff`, job staging et smoke test `success` (health 200, signin 401).
- Run `casser_smoke_test` [`51590180339`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51590180339) : `workflow_dispatch`, `develop`, `HEALTH_PATH=/health-inexistant`, smoke test en échec volontaire (HTTP 404, code de sortie 22).

### 9.6.3 Smoke test

`scripts/smoke-test.sh` est appelé par le job `staging` sans argument.
Il n'utilise que `bash` et `curl`, et n'écrit aucun jeton ni secret.

- URL de santé : `${BASE_URL:-http://localhost:5000}${HEALTH_PATH:-/health}`, ou URL complète passée en argument.
- Succès `/health` : HTTP `200` **et** corps contenant `"status":"ok"` (5 tentatives par défaut, 2 s entre deux essais).
- Contrôle supplémentaire : `POST /api/auth/signin` avec un compte inexistant doit répondre `401`.
- Codes de sortie : `0` succès, `1` échec, `2` erreur d'usage.
- Entrée `workflow_dispatch` `casser_smoke_test` : passe `HEALTH_PATH` à `/health-inexistant` pour démontrer un échec du pipeline. Run réel : [`51590180339`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51590180339).

Preuves : `docs/mesures/control/o2/smoke-test-ok.txt`, `smoke-test-ko-503.txt`, `smoke-test-ko-unreachable.txt`, `smoke-test-erreur-usage.txt`, `cd-runs.txt` et `rapport-o2.md`.

### 9.6.4 Contrôles avant fusion (CI)

`.github/workflows/ci.yml` exécute :

| Job | Contrôle |
|---|---|
| `build` | `npm ci` et chargement de `app.js` |
| `verif-commits` | `commitlint` sur les PR |
| `secrets` | Gitleaks 8.30.1 sur le répertoire et l'historique Git |
| `tests-unitaires` | tests unitaires et publication de `couverture` |
| `tests-integration` | tests d'intégration avec un service `mongo:7` |
| `couverture-c8` | couverture c8 sur le code applicatif, seuils bloquants lignes 60 % et branches 50 % |
| `quality-gate` | SonarQube avec `sonar.qualitygate.wait=true` et `scripts/configure-quality-gate.sh` |
| `analyse-statique` | Lizard, Madge et jscpd (`continue-on-error: true`) |
| `artefact` | archive de build |

### 9.6.5 Journaux et suivi manuel

- Le CD collecte toujours (`if: always()`) la version déployée et les journaux Compose dans `staging.log`, puis publie l'artefact `logs-staging-<tag>` (90 jours). La version et le commit sont aussi ajoutés au résumé du run.
- `utils/securityLogger.js` journalise les événements de sécurité avec un identifiant de requête interne (README, section Sécurité).
- `docs/tableau-de-bord.md` est un tableau d'indicateurs tenu à la main (V0, V1, gain/écart, preuve). Ce n'est pas un tableau de bord automatique.
- `docs/staging.md` décrit l'environnement de staging, les secrets éphémères et les versions.

### 9.6.6 Ce qui reste à faire

- Supervision continue après le smoke test : sonde externe de `/health`, alertes et astreinte. À faire.
- Journalisation structurée centralisée et conservation des journaux au-delà de l'artefact CD de 90 jours. À faire.
- Tableau de bord automatique à partir des métriques et des runs CI/CD. À faire.
- Registre des déploiements (date, SHA, version, environnement, résultat, correctif, URL du run). À faire. Voir `docs/mesures/v1/dora/rapport-dora-v1.md` §4.
- Sauvegarde et restauration de MongoDB (`mongodump`/`mongorestore`) : aucun script ni procédure dans le dépôt. À faire.
- Staging sur un hôte persistant pour rendre le retour arrière de `deploy.sh` réellement utilisable. À faire.

## 9.7 Procédure de régression

La procédure suit sept étapes : détection, ticket, correction, test, revue, déploiement, re-mesure.
Pour chaque étape : ce qui existe dans le dépôt, puis ce qui reste à faire. Les exemples réels sont SC-04 et SC-06 (exemple complet de bout en bout).

### 9.7.1 Détection

Ce qui existe :

- CI (`.github/workflows/ci.yml`) : tests unitaires, tests d'intégration avec MongoDB, couverture c8 bloquante, Quality Gate SonarQube, Gitleaks.
- Smoke test après déploiement (`scripts/smoke-test.sh` dans `cd.yml`) : `/health` et refus `401` d'un compte inexistant.
- Campagnes de scénarios : `scripts/mesures/` (`scenarios-v0.sh`, `api-scenarios.mjs`, `demarrages.sh`, `k6-campagne.sh`, `lead-time.py`) et `infra/measure/k6/perf.js`.
- Preuves : `docs/mesures/v0/fiabilite/rapport-o1-v0.md`, `docs/mesures/control/o3/rapport-o3.md`.

Exemple SC-04 :

- Le rejeu des scénarios V0 note SC-04 « ANOMALIE » (`docs/mesures/v0/fiabilite/scenarios-v0-resume.md`).
- Le test `tests/integration/sc-04-tableau-de-bord.test.js` est ajouté par le commit `715653a` (O3).
- Le rapport O3 (`docs/mesures/control/o3/rapport-o3.md` §2 et §4) décrit l'échec : `stats.totalTasks = 0` alors qu'une tâche `Done` existe.

Exemple SC-06 :

- La mesure O4 sur `v1-final` = `1c0ce8a` détecte l'échec pendant SC-06 : `GET /reports/download/:id` renvoie HTTP 404, 12/13 étapes (`docs/mesures/v1/fiabilite-1c0ce8a/scenarios-v1-resume.md`).
- La cause est le chemin `storage/storage/uploads/...` produit par `resolveSafeReportPath` dans `controllers/reports.controller.js`.
- Le test `tests/unit/reportsPaths.test.js` est ajouté par le commit `91dbbfb`.

À faire : aucune alerte automatique ne crée de ticket. La détection est manuelle à partir d'un run CI rouge ou d'une campagne.

### 9.7.2 Ticket

Ce qui existe :

- `CONTRIBUTING.md` : une PR cite l'identifiant `Pxx`, la métrique témoin et `Closes #n`.
- `.github/pull_request_template.md` : champs `Action : P__`, `Métrique témoin`, `Closes #__`.
- Document de suivi : `docs/organisation-suivi.md`.

Exemple SC-04 : la correction est fusionnée dans la PR #57 (`c54de6c`). Aucun numéro d'issue n'apparaît dans le commit `f99a280` ni dans les fichiers du dépôt.

Exemple SC-06 : la PR #74 (`https://github.com/qualite-DevOps/qualit--devOps/pull/74`) a un corps vide et ne cite aucun numéro d'issue (`Closes #n` absent).

À faire : ouvrir ou lier une issue GitHub pour chaque anomalie, et consigner le numéro dans la PR. Pour SC-04 et SC-06, le lien vers une issue reste à créer.

### 9.7.3 Correction

Ce qui existe :

- `CONTRIBUTING.md` : une branche par action (`fix/…`), un commit `test:` rouge puis un commit `fix:` vert.
- `.github/pull_request_template.md` : « Aucune fonctionnalité métier nouvelle ».
- Propriété des fichiers : `ci.yml`, `cd.yml`, `Dockerfile`, `compose.yaml`, `.env.example` appartiennent à Mahran.

Exemple SC-04 :

- Commit `f99a280` : `fix(dashboard): compter les taches des stories liees aux sprints (SC-04)`.
- `controllers/userStory.js` : vérifie que le sprint existe (`404` sinon), puis ajoute l'identifiant de la story dans `Sprint.userStories` et `Project.userStories` avec `$addToSet`.
- `controllers/dashboard.js` : compte les tâches des stories de `project.userStories` et des stories trouvées par `Sprint.find({ project: project._id })` puis `UserStory.find({ sprint: { $in: sprints } })`.
- Aucune reprise de données n'est faite. Une story déjà en base reste absente de `Project.userStories` et `Sprint.userStories`, mais le tableau de bord la compte par son sprint. Une story sans sprint ou projet valide reste ignorée.

Exemple SC-06 :

- Branche `fix/chemin-telechargement-rapports`, commit `91dbbfb` : `fix(reports): corriger le chemin de telechargement des rapports`.
- `controllers/reports.controller.js` : `resolveSafeReportPath` rejette les segments `..`, résout les chemins enregistrés sans doubler `storage/storage/...`, vérifie que le chemin reste dans le dossier de stockage (nouvelle fonction `isWithinDirectory`), et le dossier HTML par défaut suit `utils/report.js` (`../storage` depuis le répertoire de l'application).
- `utils/report.js` et `middlewares/multer.js` ne sont pas modifiés.

### 9.7.4 Test

Ce qui existe :

- `npm test` avec Jest 30 et Supertest.
- Suites d'intégration exécutées seulement si `MONGO_URI_TEST` est défini :
  - `tests/integration/sc-04-tableau-de-bord.test.js` (SC-04) ;
  - `tests/integration/rel-mat-01.test.js` (REL-MAT-01, avec redémarrage réel du serveur) ;
  - `tests/integration/rel-tf-01.test.js` (REL-TF-01, 10 cas d'erreur fonctionnelle).
- CI : job `tests-integration` avec `mongo:7`, job `couverture-c8` avec seuils bloquants lignes 60 % et branches 50 %.

Exemple SC-04 :

- Le test attend `stats.totalTasks >= 1` après création d'un projet, d'un sprint, d'une story et d'une tâche passée `Done`.
- Avant la correction, le test échoue avec `totalTasks = 0` (documenté dans `rapport-o3.md`).
- Après le commit `f99a280`, le test passe en local avec MongoDB. La sortie brute de ce passage et la nouvelle mesure c8 ne sont pas archivées dans le dépôt.

Exemple SC-06 :

- `tests/unit/reportsPaths.test.js` est écrit avant la correction : il échoue d'abord sur 3 cas (téléchargement 404, chemin `storage/../secret.txt` en 404 au lieu de 400, affichage HTML en 400), puis passe après correction (9/9). Preuve : `docs/IA.md`, action correctif SC-06.
- La suite Jest locale a 342 tests réussis ; 3 suites d'intégration (`sc-04-tableau-de-bord`, `rel-mat-01`, `rel-tf-01`) ne démarrent pas sans `MONGO_URI_TEST` (limite d'environnement local).

À faire : archiver la sortie brute du test SC-04 après correction et la mesure c8 après correction (les fichiers `docs/mesures/control/o3/couverture-*.txt` datent de l'étape O3, avant la correction).

### 9.7.5 Revue

Ce qui existe :

- `CONTRIBUTING.md` : PR toujours vers `develop`, une approbation minimum avec un commentaire écrit précis, jamais « LGTM » seul.
- Rotation des relecteurs : Oumayma est relue par Mahran ; Emna par Oumayma ; Mahran par Emna.
- Contrôles avant fusion : `docs/organisation-suivi.md` (« Contrôles avant fusion d'une PR »).
- Modèle de PR : `.github/pull_request_template.md`.

Exemple SC-04 : la PR #57 est fusionnée (`c54de6c`). L'approbation nominative et les commentaires de revue ne sont pas archivés dans le dépôt.

Exemple SC-06 : la PR #74 est approuvée par `emna-j` le 2026-12-26T16:39:21Z, puis fusionnée dans `main` au commit `9057cff` (`https://github.com/qualite-DevOps/qualit--devOps/pull/74`).

À faire : consigner le relecteur et le résultat de la revue dans le suivi des anomalies.

### 9.7.6 Déploiement

Ce qui existe :

- `cd.yml` : sur `push` vers `main` ou `develop`, CI puis image, scan Trivy, publication GHCR, déploiement staging avec `scripts/deploy.sh`, smoke test avec `scripts/smoke-test.sh`, collecte des journaux et de la version dans l'artefact `logs-staging-<tag>`.
- Retour arrière automatique de `deploy.sh` vers le tag précédent si `/health` échoue (valable seulement sur un hôte persistant, voir `docs/staging.md`).
- Le CD ne démarre que si le job `ci` réussit, et le smoke test échoue si `/health` n'est pas `200` avec `"status":"ok"` ou si le signin ne renvoie pas `401`.

Exemple SC-04 : aucun run de CD, aucune URL de run et aucun déploiement staging ne sont archivés dans le dépôt. `docs/mesures/v1/dora/rapport-dora-v1.md` indique que le registre des déploiements n'existe pas et que DF et CFR ne sont pas calculables.

Exemple SC-06 : le run CD [`51976752433`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51976752433) sur `main` (`9057cff`) est en `success`, avec job staging et smoke test réussis. Le registre des déploiements n'existe toujours pas ; DF et CFR restent non calculables.

À faire : créer le registre des déploiements et y consigner le déploiement qui contient la correction SC-04.

### 9.7.7 Re-mesure

Ce qui existe :

- `docs/contrat-qualite.md` §8.2 : mêmes outils et mêmes paramètres qu'en V0, preuve brute archivée avec la commande, la date et la version de l'outil, aucune valeur inventée.
- Commandes c8 bloquantes dans `.github/workflows/ci.yml` (job `couverture-c8`).
- Scripts de campagne dans `scripts/mesures/` et preuves dans `docs/mesures/control/o2/` et `docs/mesures/control/o3/`.
- Mise à jour prévue des indicateurs dans `docs/tableau-de-bord.md`.

Exemple SC-04 : le test passe en local après correction ; la re-mesure officielle O4 sur `9057cff` rejoue SC-04 (21/21 étapes, réussi) et le scénario consolidé donne 8/8. Il manque encore la sortie brute du test SC-04 après correction et la nouvelle mesure c8.

Exemple SC-06 : la re-mesure O4 est relancée sur `9057cff` (tag `v1-final`), code de sortie 0 : SC-06 réussit 23/23 étapes (téléchargement 200, HTML 200, refus 403 et 401), SC-01 à SC-07 7/7 (136/136 étapes), REL-MAT-01 14/14, REL-TF-01 10/10. Les résultats de `1c0ce8a` sont archivés dans `docs/mesures/v1/fiabilite-1c0ce8a/` et la nouvelle mesure est dans `docs/mesures/v1/fiabilite/rapport-o4-v1.md` ; le tableau de bord est mis à jour.

### 9.7.8 Limites de la procédure

- Aucun registre d'incidents ou d'anomalies n'existe dans le dépôt. À faire.
- La détection ne couvre que les tests, la couverture, le Quality Gate, le smoke test et les campagnes. Il n'y a pas de supervision continue en production. À faire.
- Le retour arrière de `deploy.sh` suppose un hôte persistant, ce qui n'est pas le cas du runner GitHub Actions actuel. À faire.
- La revue et l'approbation des PR restent dans GitHub et ne sont pas archivées dans le dépôt. À faire.
- La re-mesure officielle O4 existe pour SC-06 et SC-04 (scénarios V1), mais la sortie brute du test unitaire SC-04 après correction et la mesure c8 après correction ne sont pas archivées. À faire.

## 9.8 Tableau de bord et Lead Time

*(Libellé de travail à confirmer, voir `docs/rapport/plan-o8-oumayma.md`.)*

### 9.8.1 Tableau de bord

- `docs/tableau-de-bord.md` contient les lignes d'Oumayma : fiabilité (REL-MAT-01, REL-MAT-02, REL-SQ-01, REL-AV-01, REL-TF-01, REL-RC-01, PERF-1), Lead Time (commit → fusion et commit → staging) et utilisabilité (UTI-1, UTI-2, UTI-3, UTI-5).
- Chaque ligne V1 a une cible, un verdict, une explication et le chemin de la preuve. Les lignes UTI-1, UTI-2, UTI-3 et UTI-5 sont « non mesuré (simulation à part) », sans valeur ni verdict ; la simulation synthétique est séparée et ne valide aucune cible.
- Le bilan de maintenabilité de Mahran (tableau M7) n'est pas modifié. Les lignes de sécurité et DORA d'Emna ne figurent pas dans `docs/tableau-de-bord.md` sur cette branche ; elles ne sont pas ajoutées ni modifiées ici.
- Règle de mesure : référence figée, mêmes outils, preuve brute archivée, aucune valeur inventée (`docs/contrat-qualite.md` §8.2).

### 9.8.2 Lead Time V0 (dépôt d'origine)

- 23 fusions sur `main` (first-parent), 23 délais calculables.
- Médiane 0,04 h ; moyenne 60,23 h ; minimum 0,01 h ; maximum 928,08 h ; 87,0 % ≤ 24 h (20/23).
- Volume faible et historique d'origine : valeur d'information, non généralisable.
- Preuve : `docs/mesures/v0/fiabilite/lead-time-origine-resultats.json` ; `docs/mesures/v0/fiabilite/rapport-o1-v0.md` §7.

### 9.8.3 Lead Time V1 — `main` du 2026-12-24 au 2026-12-26

Commande : `python scripts/mesures/o5-lead-time.py --branche main --ref-git origin/main --debut 2026-12-24 --fin 2026-12-26 --sortie docs/mesures/v1/fiabilite/o5-lead-time-v1.json`. Le script a été adapté pour écrire une sortie V1 officielle (sans marqueur `PROVISOIRE`) et pour lire `origin/main` quand la branche locale `main` est ancienne.

| Indicateur | Période | Fusions / runs | Médiane | Moyenne | Min / max | Part ≤ 24 h |
|---|---|---:|---:|---:|---:|---:|
| Commit → fusion (`main`) | 2026-12-24 à 2026-12-26 (UTC) | 4 fusions | **4,53 h** | **132,25 h** | 0,09 h / 519,84 h | 75,0 % |
| Commit → staging (`cd.yml`, runs réussis) | 2026-12-24 à 2026-12-26 (UTC) | 4 runs | **0,07 h** (≈ 4 min) | **0,07 h** | 0,07 h / 0,07 h | 100,0 % |

Détail commit → fusion :

- `e117b6b` (PR #75) : 1,00 h ; `9057cff` (PR #74, correctif SC-06) : 0,09 h ; `aa99c48` (PR #72) : 8,05 h ; `1c0ce8a` (PR #65) : 519,84 h (premier commit `8fdc78b` du 2026-12-04).
- 3 fusions sur 4 sont sous 24 h ; la moyenne est tirée par `1c0ce8a`.

Détail commit → staging : runs [`51978259689`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51978259689), [`51976752433`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51976752433), [`51974813790`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51974813790) et [`51920755452`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51920755452). Le délai est la fin du job staging moins la date du commit déployé.

Limites :

- **Période courte** : 3 jours et 4 fusions seulement. Les valeurs ne sont pas généralisables à toute la phase V1.
- Le délai commit → fusion dépend du découpage des branches : `1c0ce8a` agrège 160 commits de branches depuis le 2026-12-04.
- Le registre des déploiements reste absent ; DF et CFR ne sont pas calculables (`docs/mesures/v1/dora/rapport-dora-v1.md`).

Preuves : `docs/mesures/v1/fiabilite/o5-lead-time-v1.json` ; `docs/mesures/v1/fiabilite/o5-lead-time-v1.md`.

### 9.8.4 DORA V1 et autres indicateurs

- DORA-LT commit → staging en V0 : non mesurable (aucun staging en V0).
- DORA-DF et DORA-CFR V1 : non calculables faute de registre des déploiements (rapport d'Emna non modifié).
- DORA-MTTR : N/A justifié, aucun incident daté en staging.

## 9.9 Bilan et validation de la phase Control

*(Libellé de travail à confirmer, voir `docs/rapport/plan-o8-oumayma.md`.)*

### 9.9.1 Ce qui existe

- **Fiabilité V0 et V1** : référence V0 (O1), mesure V1 officielle sur `9057cff` (O4), archive de `1c0ce8a`, rapport `docs/mesures/v1/fiabilite/rapport-o4-v1.md`.
- **Supervision** : `/health`, smoke test O2, preuves des runs CD réels, workflow CD avec staging, Trivy, smoke test et artefacts.
- **Régression** : sections 9.7.1 à 9.7.8, exemples SC-04 et SC-06, tests d'intégration et test unitaire `tests/unit/reportsPaths.test.js`.
- **Lead Time** : script `scripts/mesures/o5-lead-time.py` et sorties V1 `o5-lead-time-v1.json` / `.md`.
- **Qualité en utilisation** : protocole O6 prêt, aucune valeur inventée.
- **Tableau de bord** : lignes Oumayma V1 remplies dans `docs/tableau-de-bord.md`.

### 9.9.2 Ce qui reste à faire

- Réaliser les séances UTI avec au moins 5 participants et les 3 profils ; saisir UTI-1, UTI-2, UTI-3 et UTI-5.
- Mesurer REL-RC-01 (délai de reprise avec `restart: unless-stopped`).
- Créer le registre des déploiements pour calculer DORA-DF, DORA-CFR et compléter DORA-MTTR.
- Mettre en place la supervision continue, les alertes, la journalisation centralisée, le tableau de bord automatique, la sauvegarde/restauration MongoDB et un staging persistant.
- Archiver la sortie brute du test SC-04 après correction et la mesure c8 après correction.
- Confirmer les seuils marqués † en D2 (contrat §10 et §11) et consigner la revue par un pair dans la PR.

### 9.9.3 Limites et écarts à signaler

- Les mesures V1 sont locales (WSL2), avec une seule exécution par indicateur.
- Le premier passage k6 V1 (`180741`) est plus lent que le second (`181859`) ; la cause de l'écart est non établie. Les deux passages sont visibles dans le rapport O4.
- La période O5 est courte (3 jours, 4 fusions) et la moyenne commit → fusion est tirée par `1c0ce8a`.
- Aucune séance UTI : UTI-1, UTI-2, UTI-3 et UTI-5 sont « non mesuré (simulation à part) ».
- REL-RC-01 est non mesuré.
- Le tag `v1-final` pointait encore sur `1c0ce8a` au début de la mesure O4 ; il pointe sur `9057cff` après la campagne. La mesure officielle porte sur `9057cff`.
- Les sorties `PROVISOIRE` (O4/O5) restent hors des preuves V1 officielles.

## Preuves et documents associés

- `docs/contrat-qualite.md` (§4.2, §5, §7, §8, §9)
- `.github/workflows/ci.yml`, `.github/workflows/cd.yml`
- `scripts/deploy.sh`, `scripts/smoke-test.sh`
- `docs/staging.md`, `docs/tableau-de-bord.md`
- `docs/mesures/control/o2/rapport-o2.md`, `docs/mesures/control/o2/cd-runs.txt`
- `docs/mesures/control/o3/rapport-o3.md`
- `docs/mesures/control/o6/protocole-o6.md`
- `docs/mesures/control/o6/o6-simulation-synthetique.md`
- `docs/mesures/v0/fiabilite/rapport-o1-v0.md`
- `docs/mesures/v0/fiabilite/scenarios-v0-resume.md`
- `docs/mesures/v1/fiabilite/rapport-o4-v1.md`
- `docs/mesures/v1/fiabilite/o5-lead-time-v1.md`
- `docs/mesures/v1/fiabilite-1c0ce8a/`
- `docs/mesures/v1/dora/rapport-dora-v1.md`
- `CONTRIBUTING.md`, `.github/pull_request_template.md`, `docs/organisation-suivi.md`
