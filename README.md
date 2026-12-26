# PFE Tracker Backend (2025-2026)

This is the Node.js backend for our PFE management app. The goal is to build a REST API to handle projects, sprints, tasks, and reports for students and supervisors.

### Core Tech

- **Runtime:** Node.js 22 LTS (minimum 22.12.0) & Express.js 5
- **Database:** MongoDB & Mongoose 8
- **Auth:** JSON Web Tokens (JWT)
- **Testing:** Jest 30 + Supertest (unit and integration tests)

---

**Sommaire :** [Installation](#prerequisites) · [Tests](#tests) · [Quality Gate et contribution](#quality-gate-et-contribution) · [Docker](#run-with-docker--docker-compose-p10) · [Sécurité](#sécurité-p07-p08-p17-p18) · [Supervision et régression](#fiabilité--supervision-et-procédure-de-régression-o1-o2-o3-o7) · [Validation](#how-to-add-validation)

---

## Prerequisites

- **Node.js 22 LTS** (tested with `v22.19.0`). The minimum is **22.12.0** because the dev dependency `@commitlint/cli` 21.3.0 requires Node `>=22.12.0`. The runtime dependencies (Express 5, Mongoose 8, `swagger-jsdoc`) require Node `>=20.0.0`.
- **npm** (provided with Node.js; tested with `11.12.1`).
- **Git**.
- **MongoDB** (local `mongod`, a Docker container, or a MongoDB Atlas cluster) to start the application and check `/health`.
  Unit tests run without MongoDB; integration tests need a MongoDB instance (`MONGO_URI_TEST`).
- **Docker and Docker Compose** (optional, see the Docker section below).

## How to Run This Project

1.  **Clone the repo:**

    ```bash
    git clone https://github.com/qualite-DevOps/qualit--devOps.git
    cd qualit--devOps
    ```

2.  **Install packages (reproducible install from `package-lock.json`):**

    ```bash
    npm ci
    ```

3.  **Set up your `.env` file:**

    Copy `.env.example` to `.env` and fill in the values. Do not commit `.env`.

    ```bash
    cp .env.example .env
    ```

    ```env
    NODE_ENV=production
    PORT=5000
    APP_PORT=5000
    MONGO_USER=
    MONGO_PASSWORD=
    MONGO_DB=pfe_tracker
    DATABASE_URL="mongodb://127.0.0.1:27017/pfe_tracker"
    JWT_SECRET="ANY_RANDOM_SECRET_KEY"
    ```

    - `DATABASE_URL` is the MongoDB connection string used by `server.js`. The value above is an example for a local MongoDB without authentication; `.env.example` leaves it empty.
    - `JWT_SECRET` is the secret used to sign and verify JWT tokens (`controllers/auth.js` and `middlewares/auth.js`).
    - `PORT` is the port used by the server (`5000` by default).
    - `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_DB` and `APP_PORT` are used by `compose.yaml`.

4.  **Start MongoDB** (local `mongod`, Docker container, or Atlas) and make sure `DATABASE_URL` points to it.

5.  **Start the server:**

    ```bash
    npm start
    ```

    For development with automatic restart:

    ```bash
    npm run dev
    ```

    The server listens on `http://localhost:5000` (or the value of `PORT`) after the MongoDB connection succeeds.

6.  **Check the health endpoint:**

    ```bash
    curl -i http://localhost:5000/health
    ```

    - `200` with `{"status":"ok"}` when MongoDB is connected.
    - `503` with `{"status":"unavailable"}` when MongoDB is not connected.

    Note: `server.js` only starts listening after `mongoose.connect` succeeds. If MongoDB is unreachable at startup, the server does not listen and `/health` cannot be reached.

---

## Tests

Run all unit and integration tests:

```bash
npm test
```

Run the tests with a coverage report:

```bash
npm test -- --coverage --coverageReporters=text-summary
```

The coverage report is written to `coverage/` (ignored by Git). The default reporters are `text` and `lcov` (`coverage/lcov.info`).

Notes:

- Always use `npm test` (it runs Jest with `--experimental-vm-modules`). Do not run `npx jest` directly.
- Unit tests use mocks and need neither MongoDB nor a `.env` file.
- Integration tests need `MONGO_URI_TEST`, for example `MONGO_URI_TEST=mongodb://127.0.0.1:27017/pfe_test npm test`.
- Unit tests only: `npm test -- --testPathIgnorePatterns /node_modules/ tests/integration`.
- `tests/integration/imports-casse.test.js` reads `git ls-files`. A new file that is imported but not yet tracked by Git makes this test fail. Run `git add` on new files before `npm test`.
- The list of tests is in `docs/tests/liste-tests.txt`.

For the full step-by-step reconstruction procedure, see `docs/reconstruction-environnement.md`.

---

## Quality Gate et contribution

### Règles de branche
- `main` est la version stable, `develop` la branche d'intégration.
- Aucun push direct : toute modification passe par une Pull Request avec une approbation,
  un commentaire précis et tous les checks verts.
- Relecteurs : Emna relue par Oumayma, Oumayma par Mahran, Mahran par Emna.

### Seuils bloquants (contrat §8.1)

| Contrôle | Seuil | Job CI |
| --- | --- | --- |
| Tests | 100 % réussis | `tests-unitaires`, `tests-integration` |
| Couverture (c8, tout le code applicatif) | lignes ≥ 60 %, branches ≥ 50 % | `couverture-c8` |
| Complexité | CCN ≤ 15 (Lizard) | `analyse-statique` |
| Dépendances circulaires | 0 (Madge) | `analyse-statique` |
| Duplication | ≤ 3 % (jscpd, Sonar) | `analyse-statique`, `quality-gate` |
| SonarQube | notes A (fiabilité, sécurité, maintenabilité), hotspots 100 %, 0 bloquant ou critique | `quality-gate` |
| Secrets | 0 détection non justifiée (Gitleaks) | `secrets` |
| Dépendances | 0 `high` ou `critical` (npm audit) | `audit-dependances` |
| Analyse statique de sécurité | 0 alerte `WARNING` ou `ERROR` (Semgrep) | `analyse-securite-statique` |
| Commits (PR) | convention respectée (commitlint) | `verif-commits` |

Les seuils Sonar sont versionnés dans `scripts/configure-quality-gate.sh`. Ne baisser aucun seuil
sans commit `docs(quality)` justifié et validé par l'équipe (contrat §8.3).

### Contribuer
1. `git switch develop && git pull`, puis `git switch -c type/prenom-sujet`.
2. Commits `type(portée): description (Pxx)` ; pour une correction, `test:` (rouge) puis `fix:` (vert).
3. Lancer `npm test` avant de pousser.
4. Ouvrir une PR vers `develop`. La mise en production passe par une PR `develop` → `main`.

Détails : [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Run with Docker & Docker Compose (P10)

### Prerequisites
- Docker Engine / Docker Desktop and Docker Compose (`docker compose`).
- A local `.env` file based on `.env.example` (do not commit `.env`).

### Environment Variables (`.env`)
Copy `.env.example` to `.env` and set:
- `NODE_ENV` (e.g. `production`)
- `PORT` and `APP_PORT` (`5000` by default)
- `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_DB`: credentials and database name for the `mongo:7` service
- `DATABASE_URL`: MongoDB connection string pointing to the Compose `mongo` service (`mongodb://<user>:<password>@mongo:27017/<db>?authSource=admin`)
- `JWT_SECRET`: secret key used to sign JWT tokens

### Commandes
```bash
# Construire et démarrer l'application et MongoDB
docker compose up --build

# Arrêter les conteneurs en conservant le volume de données mongo-data
docker compose down

# Redémarrer et vérifier l'API
docker compose up -d
curl http://localhost:5000/
curl http://localhost:5000/health
```

---

## Sécurité (P07, P08, P17, P18)

Cette section décrit les contrôles de sécurité du backend.
Les contrôles visent à empêcher l'ajout de secrets dans le dépôt.
Des détections historiques existent ; elles sont expurgées dans les rapports.
Voir `docs/securite/preuves-jobs-securite.md` et `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2.

**État au 26/12/2026 :** le tag `v1-final` existe (tag annoté `f037ac0` sur le
commit `1c0ce8a`, 26/12/2026). Les jobs CI `secrets`, `audit-dependances` et
`analyse-securite-statique` sont configurés sur ce tag, mais aucun run daté et
archivé ne porte sur `v1-final` ; aucune valeur V1 finale n'est mesurée. Le run
CI `50329706856` du 18/12/2026 (`ad8489b`, 267/267 tests) est un run
intermédiaire : il ne contient ni job `secrets` ni scan Trivy et ce n'est pas
une preuve V1. Le suivi des tâches CONTROL E1 à E8 est dans
`docs/rapport/control-emna.md` et `docs/rapport/control-securite-emna.md`.

### Contrôles de sécurité

| Contrôle | Commande ou outil | Où il s'exécute | Preuve / état |
|---|---|---|---|
| Vulnérabilités des dépendances de production | `npm audit --omit=dev --audit-level=high` | CI, job `audit-dependances` (`.github/workflows/ci.yml`) | Configuration présente sur `v1-final` ; run CI à archiver ; V0 : `docs/mesures/v0/securite/npm-audit-v0.json` ; V1 à produire |
| Détection de secrets | Gitleaks 8.30.1 (répertoire et historique) | CI, job `secrets` (`.github/workflows/ci.yml`) | Configuration présente ; run CI à archiver |
| Analyse statique | Semgrep 1.188.0, union `p/security-audit` + `p/nodejs` + `p/owasp-top-ten` (`--severity WARNING --severity ERROR --error --metrics=off`) | CI, job `analyse-securite-statique` (`.github/workflows/ci.yml`, exclusions `.semgrepignore`) | Configuration présente sur `v1-final` ; run CI à archiver ; V0 partiel avec `p/security-audit` seul : `docs/mesures/v0/securite/semgrep-v0.json` |
| Analyse dynamique | OWASP ZAP baseline et API authentifié | Hors CI | V0 baseline : `docs/mesures/v0/securite/zap-baseline-v0.json` ; V1 à produire |
| Hotspots et qualité | SonarQube 9.9.8.100196 | CI, job `quality-gate` | V0 : `docs/mesures/v0/securite/sonar-summary-v0.json` (3 hotspots, 0 % examinés) |
| Tests d'autorisation | `npm test` (Jest 30 + Supertest) | CI, jobs `tests-unitaires` et `tests-integration` | Tests présents ; taux par route SEC-A1, SEC-C1 et SEC-I1 à produire |
| Image conteneur | Trivy 0.69.3 (`--severity HIGH,CRITICAL --ignore-unfixed --exit-code 1`) | CD, job `livraison` (`.github/workflows/cd.yml`) | Configuration présente ; run CD à archiver |
| En-têtes HTTP et journalisation | Helmet, CSP, `Permissions-Policy`, `utils/securityLogger.js` | Code et tests | `tests/integration/securityHeaders.test.js`, `tests/unit/securityLogger.test.js`, `tests/integration/securityLogging.test.js` |

### Gestion des exceptions

- `.gitleaksignore` exclut deux empreintes exactes de fichiers SonarQube
  historiques supprimés depuis du dépôt (`docs/mesures/v0/sonar-issues.json` et
  `docs/mesures/v0/sonar-hotspots.json` au commit `cc80a20`, règle
  `generic-api-key`) ; la règle n'est pas désactivée globalement.
- La baseline `docs/mesures/v0/securite/gitleaks-baseline-v0.json` contient 8
  détections historiques acceptées et expurgées (5 `jwt`, 3 `curl-auth-user`).
- La justification écrite des faux positifs est dans
  `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2 et
  `docs/securite/preuves-jobs-securite.md` §3.
- Les 82 détections historiques (79 `generic-api-key`, 3 `curl-auth-user`) et les
  valeurs d'origine restent dans l'historique Git ; les rapports versionnés sont
  expurgés. Ne jamais committer de secret, même par défaut.

- Semgrep : `.semgrepignore` exclut `tests/` (faux secrets JWT et appels `fetch` vers localhost),
  `docs/mesures/` et le rapport ZAP V0 (archives figées). Un commentaire `nosemgrep` cible
  `res.sendFile` dans `controllers/reports.controller.js`.

### En-têtes HTTP et journalisation

- **P17** : Helmet et une politique `Permissions-Policy` sont configurés dans `app.js`.
  La directive `upgrade-insecure-requests` est retirée pour garder Swagger UI en HTTP local.
- **P18** : les événements de sécurité sont journalisés par `utils/securityLogger.js`,
  avec un identifiant de requête interne.

### Dépendances

```bash
npm audit --omit=dev --audit-level=high
```

Le seuil du contrat est 0 vulnérabilité `high` ou `critical` en production (SEC-RS1).
Le CD bloque la publication de l'image si Trivy détecte une vulnérabilité HIGH ou CRITICAL avec un correctif disponible (`--ignore-unfixed`).

### Détection de secrets

Le job CI `secrets` exécute Gitleaks 8.30.1 sur le répertoire et sur l'historique Git :

```bash
gitleaks dir . --redact --exit-code 1
gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1
```

Les exceptions sont dans `.gitleaksignore`. La baseline des détections
historiques acceptées est `docs/mesures/v0/securite/gitleaks-baseline-v0.json`.
La justification écrite des faux positifs est dans
`docs/securite/preuves-jobs-securite.md` §3 et
`docs/mesures/v0/securite/rapport-securite-v0.md` §2.2. Toute nouvelle
exception doit être justifiée par écrit (fichier, ligne, règle, raison).

### Analyse statique et dynamique

- **Semgrep** (bloquant) : `semgrep scan --config p/security-audit --config p/nodejs --config p/owasp-top-ten --severity WARNING --severity ERROR --error --metrics=off`
- **OWASP ZAP** : scan baseline et scan API authentifié ; les rapports V0 sont dans `docs/mesures/v0/securite/`.
- **SonarQube** : suivi des bugs, vulnérabilités et Security Hotspots, avec un Quality Gate bloquant en CI.

### Documentation de sécurité

- Contrat qualité et seuils : `docs/contrat-qualite.md` §4.1
- Modèle et plan de mesures : `docs/securite/modele-qualite.md`, `docs/securite/plan-mesures.md`
- Preuves V0 : `docs/mesures/v0/securite/`
- Suivi CONTROL : `docs/securite/preuves-jobs-securite.md`, `docs/securite/resultats-sec-a1-c1-i1-hotspots.md`
- Bilan sécurité V0/V1 : `docs/mesures/v1/securite/rapport-securite-v1.md`
- Bilan DORA V1 (DF/CFR) : `docs/mesures/v1/dora/rapport-dora-v1.md`
- Fiche UTI-4 : `docs/mesures/v1/securite/fiche-uti-4.md`
- Contribution CONTROL : `docs/rapport/control-emna.md`
- Contribution IMPROVE : `docs/rapport/improve-emna.md`
- Section CONTROL – Sécurité prête pour le rapport collectif : `docs/rapport/control-securite-emna.md`

---

## Fiabilité — supervision et procédure de régression (O1, O2, O3, O4, O5, O7)

Cette section décrit la supervision de l'application et la procédure de régression.
Elle s'appuie sur le contrat qualité (`docs/contrat-qualite.md` §4.2, §7, §8).

### Supervision

- **Santé** : `GET /health` (`app.js`, `controllers/healthController.js`) renvoie `200` avec `{"status":"ok"}` quand MongoDB est connecté, et `503` avec `{"status":"unavailable"}` sinon. `server.js` n'écoute qu'après la connexion MongoDB : si la base est absente au démarrage, `/health` n'est pas joignable.
- **Déploiement staging** : `.github/workflows/cd.yml` se déclenche sur `push` vers `main` ou `develop`, et manuellement. Il exécute la CI, construit et scanne l'image avec Trivy (HIGH/CRITICAL, `--ignore-unfixed`), publie l'image dans GHCR, puis lance `scripts/deploy.sh` et `scripts/smoke-test.sh`.
- **Script de déploiement** : `scripts/deploy.sh` démarre la pile Compose avec le tag publié, attend `/health`, puis écrit le tag dans `.deployed-tag`. Si `/health` échoue, il affiche les journaux `app` et revient au tag précédent quand `.deployed-tag` existe. Ce retour arrière ne fonctionne que sur un hôte persistant (`docs/staging.md`).
- **Smoke test** : `scripts/smoke-test.sh` vérifie `/health` (HTTP `200` et `"status":"ok"`) puis `POST /api/auth/signin` avec un compte inexistant (`401` attendu). Codes de sortie : `0` succès, `1` échec, `2` erreur d'usage. Variables : `BASE_URL`, `HEALTH_PATH`, `ATTEMPTS`, `DELAY_SECONDS`, `CURL_TIMEOUT`.
- **Journaux et version** : le job `staging` collecte toujours les journaux Compose et la version dans `staging.log`, puis publie l'artefact `logs-staging-<tag>` pendant 90 jours.
- **Preuves CD réelles** : run réussi [`51976752433`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51976752433) (`main`, `9057cff`, PR #74, staging et smoke test `success`) ; run `casser_smoke_test` [`51590180339`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51590180339) (`workflow_dispatch`, `develop`, `HEALTH_PATH=/health-inexistant`, smoke test en échec volontaire). Détail : `docs/mesures/control/o2/cd-runs.txt`.
- **Suivi manuel** : `docs/tableau-de-bord.md` regroupe les indicateurs et leurs preuves (lignes V1 fiabilité, Lead Time et UTI remplies ; UTI-1, UTI-2, UTI-3 et UTI-5 « non mesuré (simulation à part) », sans valeur ni verdict).
- **À faire** : supervision continue avec alertes, journalisation centralisée, tableau de bord automatique, registre des déploiements, sauvegarde/restauration MongoDB.

### Procédure de régression

Étapes : détection, ticket, correction, test, revue, déploiement, re-mesure.

1. **Détection** : CI (`ci.yml` : tests, couverture c8, Quality Gate, Gitleaks), smoke test après déploiement, campagnes `scripts/mesures/`.
2. **Ticket** : tracer l'anomalie dans une issue GitHub et la citer avec `Closes #n` dans la PR (`CONTRIBUTING.md`, `.github/pull_request_template.md`).
3. **Correction** : branche `fix/…`, commit `test:` (rouge) puis commit `fix:` (vert).
4. **Test** : `npm test` ; les suites d'intégration demandent `MONGO_URI_TEST` ; la CI exécute aussi `tests-integration` et `couverture-c8`.
5. **Revue** : PR vers `develop`, une approbation avec un commentaire précis ; Oumayma est relue par Mahran.
6. **Déploiement** : après fusion, le CD reconstruit, scanne, publie l'image, déploie en staging et lance le smoke test.
7. **Re-mesure** : rejouer avec les mêmes outils et paramètres, archiver les sorties brutes et mettre à jour `docs/tableau-de-bord.md` (contrat §8.2).

**Exemple réel : SC-04.**
Le scénario SC-04 est détecté comme anomalie lors du rejeu V0 (`docs/mesures/v0/fiabilite/scenarios-v0-resume.md`).
Le test `tests/integration/sc-04-tableau-de-bord.test.js` est ajouté par le commit `715653a` (O3) et expose `stats.totalTasks = 0`.
La correction `f99a280` (`fix(dashboard): compter les taches des stories liees aux sprints (SC-04)`) modifie `controllers/userStory.js` et `controllers/dashboard.js`, puis est fusionnée par la PR #57 (`c54de6c`).
Après correction, le test passe en local avec MongoDB, et le scénario SC-04 est réussi en V1 (21/21 étapes, `docs/mesures/v1/fiabilite/scenarios-v1-resume.md`).
Restent à faire : le lien vers une issue, la sortie brute du test après correction, la nouvelle mesure c8, le relecteur consigné et le déploiement staging enregistré.

**Exemple réel complet : SC-06.**
1. **Détection** : la mesure O4 sur `v1-final` = `1c0ce8a` échoue sur SC-06 (`GET /reports/download/:id` = HTTP 404, 12/13 étapes) ; preuve archivée dans `docs/mesures/v1/fiabilite-1c0ce8a/`.
2. **Ticket** : la PR #74 ne cite aucun numéro d'issue (`Closes #n` absent) ; c'est une limite à corriger.
3. **Correction** : branche `fix/chemin-telechargement-rapports`, commit `91dbbfb`, correction de `controllers/reports.controller.js` et ajout de `tests/unit/reportsPaths.test.js`.
4. **Test** : le test échoue avant la correction (téléchargement 404, affichage HTML 400, refus de chemin incorrect) puis passe après correction (9/9) ; preuve `docs/IA.md`.
5. **Revue** : PR #74 approuvée par `emna-j` puis fusionnée dans `main` au commit `9057cff` (`https://github.com/qualite-DevOps/qualit--devOps/pull/74`).
6. **Déploiement** : run CD [`51976752433`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51976752433) en `success`, avec staging et smoke test réussis ; le registre des déploiements reste absent.
7. **Re-mesure** : O4 relancée sur `9057cff` (tag `v1-final`), code de sortie 0 ; SC-06 réussit 23/23 étapes, SC-01 à SC-07 7/7 (136/136 étapes), preuves dans `docs/mesures/v1/fiabilite/rapport-o4-v1.md` et le tableau de bord est mis à jour.

### Documentation

- Contribution CONTROL : `docs/rapport/control-oumayma.md` (§9.3 Fiabilité, §9.5 Qualité en utilisation, §9.6 Supervision, §9.7 Procédure de régression, §9.8 Tableau de bord et Lead Time, §9.9 Bilan)
- Contrat qualité : `docs/contrat-qualite.md`
- Rapports O2, O3 et O4 : `docs/mesures/control/o2/rapport-o2.md`, `docs/mesures/control/o3/rapport-o3.md`, `docs/mesures/v1/fiabilite/rapport-o4-v1.md`
- Lead Time O5 : `docs/mesures/v1/fiabilite/o5-lead-time-v1.md`
- Protocole O6 : `docs/mesures/control/o6/protocole-o6.md`
- Configuration staging : `docs/staging.md`
- Rapport DORA : `docs/mesures/v1/dora/rapport-dora-v1.md`

---

## How to Add Validation

1. Create validation schema

```javascript
// validations/projectValidation.js
import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
});
```

2. Use it in your routes

```javascript
// routes/projects.js
router.post("/", validate(projectSchema), createProject);
```

3. Done
   Errors will automatically be formatted like this:

```javascript
{
  "status": "error",
  "message": "Validation failed: title: Title must be at least 3 characters"
}

```
