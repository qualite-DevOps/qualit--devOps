# Étape O2 — Vérification de /health et smoke test autonome

- Date : 2026-12-25
- Branche : `feature/oumayma-control-o1-o3`, commit `8236633`
- Code testé : copie de la branche dans `/home/oumay/mesures-o2/app` (hors OneDrive), `npm ci`
- Runtime : WSL2 Ubuntu 24.04, Node v22.19.0
- Base : `mongo:7` (`mongod v7.0.48`), conteneur `pfe-mesures-mongo`, base `pfe_tracker_o2_health`, port `27018`
- Serveur : port `5002` (variable `PORT`), `DATABASE_URL` locale, `JWT_SECRET` éphémère non archivé
- Aucun `deploy.sh` créé, aucun fichier CD modifié

## 1. Vérification de GET /health sur une vraie base

### Base connectée → 200

```bash
curl -i http://127.0.0.1:5002/health
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"status":"ok"}
```

Preuve : `health-200.txt`.

### Base coupée → 503

Le conteneur `pfe-mesures-mongo` est arrêté (`docker stop pfe-mesures-mongo`) pendant que le serveur reste en marche. État Docker relevé : `pfe-mesures-mongo Exited (0)`. Mongoose passe `readyState` à 0, le serveur continue d'écouter.

```bash
curl -i http://127.0.0.1:5002/health
```

```http
HTTP/1.1 503 Service Unavailable
Content-Type: application/json; charset=utf-8

{"status":"unavailable"}
```

Preuve : `health-503.txt` (date 16:59:41, après arrêt du conteneur).

### Retour après redémarrage de la base → 200

Après `docker start pfe-mesures-mongo`, `GET /health` répond de nouveau 200 (`health-reprise-200.txt`). Le serveur n'a pas eu besoin d'être redémarré.

## 2. Smoke test autonome

Script : `scripts/smoke-test.sh`.

```bash
./scripts/smoke-test.sh <url_health> [tentatives] [delai_secondes]
```

- URL complète de `/health` en paramètre obligatoire (exemple : `http://localhost:5000/health`).
- Nombre de tentatives : 5 par défaut (paramètre 2 ou `ATTEMPTS`).
- Délai entre tentatives : 2 s par défaut (paramètre 3 ou `DELAY_SECONDS`).
- Timeout par requête : 5 s (`CURL_TIMEOUT`).
- Succès : HTTP 200 **et** corps contenant `"status":"ok"` → code de sortie **0**, arrêt immédiat.
- Échec après toutes les tentatives : code de sortie **1**.
- Erreur d'usage (URL absente ou invalide, nombre de tentatives invalide, `curl` absent) : code de sortie **2**.
- Dépendances : `bash` et `curl` uniquement. Aucun jeton ni secret écrit.

### Résultats des essais

| Cas | Commande | Code de sortie | Preuve |
|---|---|---:|---|
| Base connectée (200) | `bash scripts/smoke-test.sh http://127.0.0.1:5002/health 3 1` | **0** (succès à la tentative 1/3) | `smoke-test-ok.txt` |
| Base coupée (503) | `bash scripts/smoke-test.sh http://127.0.0.1:5002/health 3 1` | **1** (3 tentatives en 503) | `smoke-test-ko-503.txt` |
| URL injoignable | `bash scripts/smoke-test.sh http://127.0.0.1:5999/health 2 1` | **1** (2 tentatives en HTTP 000) | `smoke-test-ko-unreachable.txt` |
| URL absente | `bash scripts/smoke-test.sh` | **2** (erreur d'usage) | `smoke-test-erreur-usage.txt` |

## 3. Ligne à ajouter par Mahran dans `deploy.sh`

Après le démarrage de l'application déployée :

```bash
bash scripts/smoke-test.sh "http://localhost:${APP_PORT:-5000}/health" 10 2 || exit 1
```

- Si `deploy.sh` est déjà en `set -e`, la forme simple suffit : `bash scripts/smoke-test.sh "http://localhost:${APP_PORT:-5000}/health" 10 2`.
- Si le déploiement est lancé depuis un autre emplacement ou un conteneur, remplacer l'URL par l'adresse réelle de `/health`.
- Un code de sortie non nul rend le script et le pipeline rouges.

Pour la CI (fichier CD, propriété de Mahran) : ajouter une étape qui appelle la même commande ; le job échoue quand le script sort en 1 ou 2.

## 4. Limite connue

`server.js` ne démarre l'écoute HTTP qu'après le succès de `mongoose.connect`. Si MongoDB est indisponible au démarrage, `/health` n'est pas joignable (connexion refusée) ; le smoke test détecte quand même l'échec (HTTP 000, code de sortie 1 après toutes les tentatives).

## 5. Runs CD vérifiés via `gh` (ajout du 2026-12-26)

Les runs CD n'étaient pas archivés dans ce rapport. Recherche faite avec `gh run list --workflow cd.yml` et vérification des jobs et journaux avec `gh api` / `gh run view`.

| Cas | Run | Branche et commit | Résultat | Lien réel | Extrait vérifié |
|---|---|---|---|---|---|
| CD réussi | `51976752433` | `main`, `9057cff` | `success` ; job staging et smoke test `success` | https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51976752433 | `Smoke test /health` : 200 et `status ok` ; signin compte inexistant : 401 |
| CD `casser_smoke_test` | `51590180339` | `develop`, `9d5d05f` | `failure` ; job staging `failure`, étape smoke test `failure` | https://github.com/qualite-DevOps/qualit--devOps/actions/runs/51590180339 | `HEALTH_PATH: /health-inexistant` ; `curl: (22) The requested URL returned error: 404` ; code de sortie 22 |

- Le run `51976752433` est le run CD de la fusion PR #74 (`9057cff`), qui contient le correctif SC-06.
- Le run `51590180339` est un `workflow_dispatch` du 2026-12-24. L'entrée `casser_smoke_test` force `HEALTH_PATH=/health-inexistant` : le smoke test échoue volontairement, après un déploiement staging réussi.
- Preuve locale : `cd-runs.txt`.

## 6. Preuves

| Fichier | Contenu |
|---|---|
| `cd-runs.txt` | Détail et liens des runs CD `51976752433` et `51590180339` |
| `health-200.txt` | `curl -i` sur `/health`, base connectée |
| `health-503.txt` | `curl -i` sur `/health`, conteneur MongoDB arrêté |
| `health-reprise-200.txt` | `curl -i` sur `/health` après redémarrage de MongoDB |
| `smoke-test-ok.txt` | Smoke test en succès (code 0) |
| `smoke-test-ko-503.txt` | Smoke test en échec sur 503 (code 1) |
| `smoke-test-ko-unreachable.txt` | Smoke test en échec sur URL injoignable (code 1) |
| `smoke-test-erreur-usage.txt` | Smoke test sans URL (code 2) |
