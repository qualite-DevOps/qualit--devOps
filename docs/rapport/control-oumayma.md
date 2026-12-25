# Contribution CONTROL — Oumayma (Fiabilité)

> **Phase DMAIC :** CONTROL
> **Responsable :** Oumayma Jouini
> **Périmètre :** actions O1, O2, O3 et O7 (fiabilité, supervision, procédure de régression)
> **Date de rédaction :** 25/12/2026
> **Statut :** contribution documentaire ; aucun chiffre nouveau, aucune validation V1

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

### 9.6.3 Smoke test

`scripts/smoke-test.sh` est appelé par le job `staging` sans argument.
Il n'utilise que `bash` et `curl`, et n'écrit aucun jeton ni secret.

- URL de santé : `${BASE_URL:-http://localhost:5000}${HEALTH_PATH:-/health}`, ou URL complète passée en argument.
- Succès `/health` : HTTP `200` **et** corps contenant `"status":"ok"` (5 tentatives par défaut, 2 s entre deux essais).
- Contrôle supplémentaire : `POST /api/auth/signin` avec un compte inexistant doit répondre `401`.
- Codes de sortie : `0` succès, `1` échec, `2` erreur d'usage.
- Entrée `workflow_dispatch` `casser_smoke_test` : passe `HEALTH_PATH` à `/health-inexistant` pour démontrer un échec du pipeline.

Preuves : `docs/mesures/control/o2/smoke-test-ok.txt`, `smoke-test-ko-503.txt`, `smoke-test-ko-unreachable.txt`, `smoke-test-erreur-usage.txt`, et `rapport-o2.md`.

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
Pour chaque étape : ce qui existe dans le dépôt, puis ce qui reste à faire. L'exemple réel est SC-04.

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

À faire : aucune alerte automatique ne crée de ticket. La détection est manuelle à partir d'un run CI rouge ou d'une campagne.

### 9.7.2 Ticket

Ce qui existe :

- `CONTRIBUTING.md` : une PR cite l'identifiant `Pxx`, la métrique témoin et `Closes #n`.
- `.github/pull_request_template.md` : champs `Action : P__`, `Métrique témoin`, `Closes #__`.
- Document de suivi : `docs/organisation-suivi.md`.

Exemple SC-04 : la correction est fusionnée dans la PR #57 (`c54de6c`). Aucun numéro d'issue n'apparaît dans le commit `f99a280` ni dans les fichiers du dépôt.

À faire : ouvrir ou lier une issue GitHub pour chaque anomalie, et consigner le numéro dans la PR. Pour SC-04, le lien vers une issue reste à créer.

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

À faire : archiver la sortie brute du test SC-04 après correction et la mesure c8 après correction (les fichiers `docs/mesures/control/o3/couverture-*.txt` datent de l'étape O3, avant la correction).

### 9.7.5 Revue

Ce qui existe :

- `CONTRIBUTING.md` : PR toujours vers `develop`, une approbation minimum avec un commentaire écrit précis, jamais « LGTM » seul.
- Rotation des relecteurs : Oumayma est relue par Mahran ; Emna par Oumayma ; Mahran par Emna.
- Contrôles avant fusion : `docs/organisation-suivi.md` (« Contrôles avant fusion d'une PR »).
- Modèle de PR : `.github/pull_request_template.md`.

Exemple SC-04 : la PR #57 est fusionnée (`c54de6c`). L'approbation nominative et les commentaires de revue ne sont pas archivés dans le dépôt.

À faire : consigner le relecteur et le résultat de la revue dans le suivi des anomalies.

### 9.7.6 Déploiement

Ce qui existe :

- `cd.yml` : sur `push` vers `main` ou `develop`, CI puis image, scan Trivy, publication GHCR, déploiement staging avec `scripts/deploy.sh`, smoke test avec `scripts/smoke-test.sh`, collecte des journaux et de la version dans l'artefact `logs-staging-<tag>`.
- Retour arrière automatique de `deploy.sh` vers le tag précédent si `/health` échoue (valable seulement sur un hôte persistant, voir `docs/staging.md`).
- Le CD ne démarre que si le job `ci` réussit, et le smoke test échoue si `/health` n'est pas `200` avec `"status":"ok"` ou si le signin ne renvoie pas `401`.

Exemple SC-04 : aucun run de CD, aucune URL de run et aucun déploiement staging ne sont archivés dans le dépôt. `docs/mesures/v1/dora/rapport-dora-v1.md` indique que le registre des déploiements n'existe pas et que DF et CFR ne sont pas calculables.

À faire : créer le registre des déploiements et y consigner le déploiement qui contient la correction SC-04.

### 9.7.7 Re-mesure

Ce qui existe :

- `docs/contrat-qualite.md` §8.2 : mêmes outils et mêmes paramètres qu'en V0, preuve brute archivée avec la commande, la date et la version de l'outil, aucune valeur inventée.
- Commandes c8 bloquantes dans `.github/workflows/ci.yml` (job `couverture-c8`).
- Scripts de campagne dans `scripts/mesures/` et preuves dans `docs/mesures/control/o2/` et `docs/mesures/control/o3/`.
- Mise à jour prévue des indicateurs dans `docs/tableau-de-bord.md`.

Exemple SC-04 : la re-mesure après correction reste à faire. Il faut rejouer SC-04, REL-MAT-01 et la couverture c8 avec les mêmes commandes qu'en O1/O3, puis archiver les sorties brutes et mettre à jour le tableau de bord.

### 9.7.8 Limites de la procédure

- Aucun registre d'incidents ou d'anomalies n'existe dans le dépôt. À faire.
- La détection ne couvre que les tests, la couverture, le Quality Gate, le smoke test et les campagnes. Il n'y a pas de supervision continue en production. À faire.
- Le retour arrière de `deploy.sh` suppose un hôte persistant, ce qui n'est pas le cas du runner GitHub Actions actuel. À faire.
- La revue et l'approbation des PR restent dans GitHub et ne sont pas archivées dans le dépôt. À faire.
- Aucune preuve de re-mesure après correction SC-04 n'est encore archivée. À faire.

## Preuves et documents associés

- `docs/contrat-qualite.md` (§4.2, §7, §8, §9)
- `.github/workflows/ci.yml`, `.github/workflows/cd.yml`
- `scripts/deploy.sh`, `scripts/smoke-test.sh`
- `docs/staging.md`, `docs/tableau-de-bord.md`
- `docs/mesures/control/o2/rapport-o2.md`
- `docs/mesures/control/o3/rapport-o3.md`
- `docs/mesures/v0/fiabilite/rapport-o1-v0.md`
- `docs/mesures/v0/fiabilite/scenarios-v0-resume.md`
- `docs/mesures/v1/dora/rapport-dora-v1.md`
- `CONTRIBUTING.md`, `.github/pull_request_template.md`, `docs/organisation-suivi.md`
