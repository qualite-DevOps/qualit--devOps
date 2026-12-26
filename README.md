# PFE Tracker Backend (2025-2026)

This is the Node.js backend for our PFE management app. The goal is to build a REST API to handle projects, sprints, tasks, and reports for students and supervisors.

### Core Tech

- **Runtime:** Node.js 22 LTS (minimum 22.12.0) & Express.js 5
- **Database:** MongoDB & Mongoose 8
- **Auth:** JSON Web Tokens (JWT)
- **Testing:** Jest 30 + Supertest (unit and integration tests)

---

## Prerequisites

- **Node.js 22 LTS** (tested with `v22.19.0`). The minimum is **22.12.0** because the dev dependency `@commitlint/cli` 21.3.0 requires Node `>=22.12.0`. The runtime dependencies (Express 5, Mongoose 8, `swagger-jsdoc`) require Node `>=20.0.0`.
- **npm** (provided with Node.js; tested with `11.12.1`).
- **Git**.
- **MongoDB** (local `mongod`, a Docker container, or a MongoDB Atlas cluster) to start the application and check `/health`.
  MongoDB is **not required** to run the automated tests: the current tests do not connect to a database.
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
- The tests do not need MongoDB and do not need a `.env` file: they use mocks and set their own test secrets.
- `tests/integration/imports-casse.test.js` reads `git ls-files`. A new file that is imported but not yet tracked by Git makes this test fail. Run `git add` on new files before `npm test`.
- The list of tests is in `docs/tests/liste-tests.txt`.

For the full step-by-step reconstruction procedure, see `docs/reconstruction-environnement.md`.

---

## Team Responsibilities

- **Team A:** Projects & Sprints
- **Team B:** User Stories & Reports
- **Team C:** Tasks & Workflow
- **Team D:** Validations & Meetings

---

## Weekly Progress Log

### **Week 1 (Oct 13 - 19)**

**Team:** A

**Update:**
Got the initial project foundation set up this week.

- Created the Node.js project structure, server, and connected it to our MongoDB Atlas database.
- Built the core user authentication (`/signup` and `/signin` endpoints are working with JWTs).
- Set up this GitHub repository and our team workflow.
- The base project is now ready for everyone to clone and start working on their features.

---

## **Week 2 (Oct 20 - 26)**

**Team:** A

**Update:**
Implemented a **central validation system** that all teams will use

Details:
https://www.notion.so/Validation-System-298064ab645280498316f02386fbe796?source=copy_link

#### How It Works

Request → Validate (Zod) → Controller → Global Error Handler → Response

#### What was added

- Added **Zod validation** for clean validation of request data
- Added **centralized error handling** to return consistent error format
- Created **reusable validation pattern** so all teams can easily integrate validation in their routes

---

### How to Add Validation (For All Teams)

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

---

## Project Deadlines

- **By Oct 26th:**
  - Team A: CRUD for Projects & Sprints.
  - Team B: CRUD for User Stories.
- **By Nov 9th:**
  - Team C: CRUD for Tasks & status workflow.
  - Team B: Report uploading feature.
  - Team D: CRUD for Meetings.
- **By Nov 23rd:**
  - Team D: Implement validation logic.
  - Team A: Start dashboard endpoints.
  - All Teams: Start writing Postman tests.
- **By Dec 7th (Final Push):**
  - Finalize all features, complete Postman collections, and fix any remaining bugs.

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

- **Semgrep** : `semgrep scan --config p/security-audit --config p/nodejs --config p/owasp-top-ten --metrics=off --severity WARNING --json`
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

## Fiabilité — supervision et procédure de régression (O1, O2, O3, O7)

Cette section décrit la supervision de l'application et la procédure de régression.
Elle s'appuie sur le contrat qualité (`docs/contrat-qualite.md` §4.2, §7, §8).

### Supervision

- **Santé** : `GET /health` (`app.js`, `controllers/healthController.js`) renvoie `200` avec `{"status":"ok"}` quand MongoDB est connecté, et `503` avec `{"status":"unavailable"}` sinon. `server.js` n'écoute qu'après la connexion MongoDB : si la base est absente au démarrage, `/health` n'est pas joignable.
- **Déploiement staging** : `.github/workflows/cd.yml` se déclenche sur `push` vers `main` ou `develop`, et manuellement. Il exécute la CI, construit et scanne l'image avec Trivy (HIGH/CRITICAL, `--ignore-unfixed`), publie l'image dans GHCR, puis lance `scripts/deploy.sh` et `scripts/smoke-test.sh`.
- **Script de déploiement** : `scripts/deploy.sh` démarre la pile Compose avec le tag publié, attend `/health`, puis écrit le tag dans `.deployed-tag`. Si `/health` échoue, il affiche les journaux `app` et revient au tag précédent quand `.deployed-tag` existe. Ce retour arrière ne fonctionne que sur un hôte persistant (`docs/staging.md`).
- **Smoke test** : `scripts/smoke-test.sh` vérifie `/health` (HTTP `200` et `"status":"ok"`) puis `POST /api/auth/signin` avec un compte inexistant (`401` attendu). Codes de sortie : `0` succès, `1` échec, `2` erreur d'usage. Variables : `BASE_URL`, `HEALTH_PATH`, `ATTEMPTS`, `DELAY_SECONDS`, `CURL_TIMEOUT`.
- **Journaux et version** : le job `staging` collecte toujours les journaux Compose et la version dans `staging.log`, puis publie l'artefact `logs-staging-<tag>` pendant 90 jours.
- **Suivi manuel** : `docs/tableau-de-bord.md` regroupe les indicateurs et leurs preuves.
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
Après correction, le test passe en local avec MongoDB.
Restent à faire : le lien vers une issue, la sortie brute du test après correction, la nouvelle mesure c8, le relecteur consigné et le déploiement staging enregistré.

### Documentation

- Contribution CONTROL : `docs/rapport/control-oumayma.md` (§9.6 Supervision, §9.7 Procédure de régression)
- Contrat qualité : `docs/contrat-qualite.md`
- Rapports O2 et O3 : `docs/mesures/control/o2/rapport-o2.md`, `docs/mesures/control/o3/rapport-o3.md`
- Configuration staging : `docs/staging.md`
- Rapport DORA : `docs/mesures/v1/dora/rapport-dora-v1.md`
