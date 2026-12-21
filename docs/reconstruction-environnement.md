# Reconstruction reproductible de l'environnement — PFE Tracker Backend (P12)

## 1. Objectif

Ce document décrit la procédure pour cloner le dépôt, reconstruire l'environnement de travail, démarrer l'application et exécuter les tests sur un nouveau poste.

Il distingue :

- **Vérifié** : l'étape a été exécutée et le résultat a été observé.
- **À valider** : l'étape est documentée mais n'a pas encore été exécutée dans les conditions décrites.

## 2. Prérequis

| Outil | Version recommandée | Version minimale | Remarque |
|---|---|---|---|
| Node.js | 22 LTS (testé avec `v22.19.0`) | 22.12.0 | La dépendance de développement `@commitlint/cli` 21.3.0 exige Node ≥ 22.12.0. Les dépendances d'exécution (Express 5, Mongoose 8, `swagger-jsdoc`) exigent Node ≥ 20.0.0 |
| npm | Fourni avec Node.js (testé avec `11.12.1`) | — | Installe les dépendances depuis `package-lock.json` |
| Git | Version récente | — | Nécessaire pour cloner et pour le test `imports-casse` |
| MongoDB | 7.x | — | Nécessaire pour le démarrage de l'application et `/health`. **Pas nécessaire pour `npm test`** |
| Docker / Docker Compose | Version récente | — | Optionnel. Utile pour lancer MongoDB ou la pile complète |

Le dépôt ne fixe pas la version de Node (`engines` absent de `package.json`, pas de `.nvmrc`). La CI et le Dockerfile utilisent Node 22. Il faut donc installer Node 22 LTS manuellement.

## 3. État de vérification (relevé du 18 décembre 2026)

### 3.1 Reconstruction personnelle — Oumayma (18/12/2026)

Cette reconstruction a été réalisée par l'auteure du document. Elle ne constitue
pas une reconstruction indépendante par un tiers.

| # | Étape | Statut | Résultat observé |
|---|---|---|---|
| 1 | Cloner `develop` dans un nouvel emplacement | Vérifié | Clone propre |
| 2 | Installer les dépendances avec `npm ci` | Vérifié | Réussi (Node v22.19.0, npm 11.12.1) |
| 3 | Configurer `.env` depuis `.env.example` | Vérifié | `.env` ignoré par Git |
| 4 | Démarrer MongoDB | Vérifié | MongoDB 7 sous Docker |
| 5 | Démarrer le backend | Vérifié | Serveur démarré |
| 6 | Vérifier `/health` | Vérifié | HTTP 200 |
| 7 | Exécuter `npm test` | Vérifié | 27 suites, 267 tests réussis |
| 8 | Générer la couverture | Vérifié | Campagne P03 sur `develop` (`ad8489b`) : 72,01 % lignes, 85,25 % branches, 76,92 % fonctions |

Les chiffres de couverture de la campagne P03 du 18/12 sont issus de la campagne
sur `develop`, commit `ad8489b`, et non du clone `p12-validation/`.

Pour `p12-validation/coverage/lcov.info` (clone au commit `2290e13`), la mesure
est distincte :

- Lines : 72,07 %
- Branches : 85,61 %
- Functions : 76,92 %

Preuves associées : `coverage/lcov.info` de la campagne P03, clone
`p12-validation/` (commit `2290e13`) avec son propre `coverage/lcov.info`, et
`docs/test-reconstruction.md`.

Limites : aucun temps ni incident n'a été consigné pendant cette reconstruction.
Le test poste vierge avec `docker compose up --build` et persistance n'a pas été
documenté sous P12.

### 3.2 Reconstruction indépendante — à faire

| Élément | Statut |
|---|---|
| Reconstruction par Mahran ou Emna, sans aide de l'auteure | À faire |
| Journal des étapes, incidents et temps | À faire |
| Captures | À faire |
| Checklist | `docs/test-reconstruction.md` |

Poste de l'audit initial : Windows, Git Bash, Node `v22.19.0`, npm `11.12.1`, Docker 29.0.1 et Compose v2.40.3 installés (démon non démarré lors de l'audit).

## 4. Procédure de reconstruction

### Étape 1 — Cloner le dépôt

Commande :

```bash
git clone https://github.com/qualite-DevOps/qualit--devOps.git
cd qualit--devOps
```

Résultat attendu : le dossier `qualit--devOps` est créé avec le code de la branche par défaut (`main`). Pour travailler sur l'intégration :

```bash
git checkout develop
```

Contrôle : `git status` ne montre que la branche, sans fichier modifié.

### Étape 2 — Installer les dépendances

Commande :

```bash
node -v
npm -v
npm ci
```

Résultat attendu : `node -v` affiche `v22.x` (minimum `v22.12.0`). `npm ci` se termine avec le code 0 et crée `node_modules/` à partir de `package-lock.json`.

Remarque : ne pas utiliser `npm install` pour une reconstruction fidèle.

### Étape 3 — Configurer les variables d'environnement

Commande :

```bash
cp .env.example .env
```

Puis renseigner dans `.env` :

```env
NODE_ENV=production
PORT=5000
APP_PORT=5000
MONGO_USER=
MONGO_PASSWORD=
MONGO_DB=pfe_tracker
DATABASE_URL="mongodb://127.0.0.1:27017/pfe_tracker"
JWT_SECRET="<valeur aléatoire>"
```

La valeur de `DATABASE_URL` ci-dessus est un exemple pour un MongoDB local sans authentification. Génération d'un secret : `openssl rand -hex 32` (comme indiqué dans `.env.example`).

Résultat attendu : `git status` ne montre pas `.env` (ignoré par `.gitignore`). Ne jamais commiter `.env`.

Note : `.env.example` laisse `DATABASE_URL` et `JWT_SECRET` vides. Il faut les renseigner dans `.env`. Ce fichier appartient à Mahran : ne pas le modifier.

### Étape 4 — Démarrer MongoDB

Deux options. Les commandes n'ont pas été exécutées lors de l'audit.

Option A — conteneur Docker :

```bash
docker run -d --name pfe-mongo -p 27017:27017 mongo:7
```

Résultat attendu : `docker ps` montre le conteneur `pfe-mongo` en cours d'exécution, et le port 27017 écoute. Adapter `DATABASE_URL` dans `.env` si un utilisateur ou un mot de passe est défini.

Option B — MongoDB installé localement :

```bash
mongod --dbpath <dossier_de_donnees>
```

Résultat attendu : le port 27017 écoute.

Contrôle : exécuter la commande de l'étape 5. Si MongoDB n'est pas joignable, `server.js` journalise `Unable to connect to Database!` et **ne démarre pas le serveur HTTP** (il n'écoute pas).

### Étape 5 — Démarrer le backend

Commande :

```bash
npm start
```

Pour le développement : `npm run dev`.

Résultat attendu dans la console :

```text
Successfully connected to Database!
Server listening on port 5000
```

L'application écoute sur `http://localhost:5000` (ou la valeur de `PORT`).

### Étape 6 — Vérifier `/health`

Commande :

```bash
curl -i http://localhost:5000/health
```

Résultat attendu :

- MongoDB connecté : code HTTP `200` et corps `{"status":"ok"}`.
- MongoDB non connecté après le démarrage : code HTTP `503` et corps `{"status":"unavailable"}`.

La route n'a pas d'authentification. La réponse ne contient aucune information interne (hôte, base, pile d'erreur).

Contrôle : `curl -i http://localhost:5000/` renvoie `200` avec `{"message":"YES!"}`.

### Étape 7 — Exécuter les tests

Commande :

```bash
npm test
```

Résultat attendu : toutes les suites et tous les tests réussissent. Résultat observé le 18 décembre 2026 : `Test Suites: 27 passed, 27 total`, `Tests: 267 passed, 267 total`.

Les tests n'ont pas besoin de MongoDB ni de `.env` (mocks et secrets de test internes). Ne pas lancer `npx jest` directement : le script `npm test` ajoute `--experimental-vm-modules`.

### Étape 8 — Générer le rapport de couverture

Commande :

```bash
npm test -- --coverage --coverageReporters=text-summary
```

Résultat attendu : le résumé s'affiche dans la console et le dossier `coverage/` est créé (ignoré par Git). Résultat observé le 18 décembre 2026 :

| Métrique | Couverture |
|---|---|
| Statements | 72 % (2122/2947) |
| Branches | 85.25 % (237/278) |
| Functions | 76.92 % (40/52) |
| Lines | 72 % (2122/2947) |

## 5. Problèmes connus et points de vigilance

- **Tests sans MongoDB** : `tests/helpers/db.js` lit `MONGO_URI_TEST`, mais aucun fichier de test ne l'importe. Ce fichier contient aussi des `require()` dans un module ESM ; il n'est jamais exécuté.
- **`imports-casse.test.js` et Git** : ce test lit `git ls-files`. Un nouveau fichier importé mais non suivi par Git provoque son échec. Faire `git add` sur les nouveaux fichiers avant `npm test`.
- **Démarrage conditionné à MongoDB** : `server.js` n'appelle `server.listen` qu'après la connexion réussie à MongoDB. Sans base joignable, le serveur ne répond pas et `/health` n'est pas accessible.
- **MongoDB sur un port non standard** : vérifier `DATABASE_URL` dans `.env` (le port 27017 est la valeur par défaut).
- **`docs/tests/liste-tests.txt`** : liste régénérée en UTF-8 à partir des fichiers de tests actuels.
- **Séparation développement / staging** : non documentée dans ce dépôt. La configuration staging et le déploiement relèvent de Mahran (P11).
- **Gel des versions** : `package.json` n'a pas de champ `engines` et il n'y a pas de `.nvmrc`. Ajout à demander à Mahran.
- **Reconstruction indépendante** : voir la checklist `docs/test-reconstruction.md`.
- **Hors périmètre P12 (à transmettre à Mahran)** : `Dockerfile` (HEALTHCHECK encore sur `/`), `.github/workflows/ci.yml` (job `tests-integration` avec un service Mongo que les tests n'utilisent pas ; étapes de diagnostic « Diagnose npm lockfile »), absence de `.nvmrc` et de `engines` dans `package.json`.

## 6. Preuves à conserver pour le rapport DMAIC

- Sortie de `node -v` et `npm -v`.
- Sortie de `npm ci` sur un clone neuf (code de sortie 0).
- Sortie de `npm test` (27 suites, 267 tests).
- Sortie de `npm test -- --coverage --coverageReporters=text-summary`.
- Sortie de `curl -i http://localhost:5000/health` sur un serveur réellement démarré.
- Sortie de `git status` avant et après `npm ci`.
- Sortie de `git diff --check` sur la branche de travail P12/P03/P06 (`docs/oumayma-p03-p06-p12-finalisation`).
- Journal de reconstruction personnelle et checklist : `docs/test-reconstruction.md`.
