# Étape O1 — Mesures V0 de fiabilité (v0-baseline)

- **Date de campagne :** 2026-12-25
- **Référence mesurée :** tag `v0-baseline` → commit `df92883b4dcda14fa0e98e04ef31ef2eedebcd87`
- **Branche de travail :** `feature/oumayma-control-o1-o3` (partie de `develop`, commit `81d47c5`)
- **Worktree V0 :** `/home/oumay/mesures-o1/pfe-v0` (clone WSL hors OneDrive, `git worktree add ../pfe-v0 v0-baseline`)
- **Aucune modification de `v0-baseline`** : le correctif d'import est appliqué uniquement dans une copie temporaire ou dans `/home/oumay/mesures-o1/pfe-v0-patche`.

## 1. Environnement et versions relevées

| Élément | Valeur relevée | Source |
|---|---|---|
| Système des mesures | `Linux 6.6.87.2-microsoft-standard-WSL2 x86_64 GNU/Linux` (Ubuntu 24.04.3 LTS) | `uname -srmo` dans WSL |
| Node.js | `v22.19.0` (nvm, WSL) | `node --version` |
| npm (WSL) | `10.9.3` | `npm --version` |
| Git (WSL) | `git version 2.43.0` | `git --version` |
| Python (WSL) | `Python 3.12.3` | `python3 --version` |
| Docker | `Docker version 29.0.1, build eedd969` | `docker --version` |
| MongoDB | image `mongo:7` (`sha256:41e8195b2791692695e1dc9bd21cd51d0a3af05fff8ace9304a5c1acf94f1ae1`), `mongod v7.0.48` | `docker image inspect`, `mongod --version` |
| Volume MongoDB | `pfe-mesures-mongo-data` | `docker volume inspect` |
| Base dédiée | `pfe_tracker_v0_measure` (port `27018` → `27017`) | `DATABASE_URL` locale |
| k6 | `k6 v2.4.0 (commit/dd9395906d, go1.26.11, linux/amd64)` | `k6 version` |

Conteneur MongoDB : `docker run -d --name pfe-mesures-mongo -p 27018:27017 -v pfe-mesures-mongo-data:/data/db mongo:7`.

## 2. Scripts créés (réutilisables V1)

| Script | Rôle |
|---|---|
| `scripts/mesures/demarrages.sh` | REL-MAT-02 : N démarrages (10 par défaut), connexion MongoDB vérifiée (`GET /health` = 200 ou journal `Successfully connected to Database!`), copie temporaire, patch optionnel, preuves par tentative |
| `scripts/mesures/api-scenarios.mjs` | REL-MAT-01 (`persistance`, avec redémarrage) et REL-TF-01 (`erreurs`, 10 cas fonctionnels) ; jetons masqués dans les preuves |
| `scripts/mesures/k6-campagne.sh` | PERF-1 : k6 sur les 5 endpoints du contrat, export JSON + log + fiche environnement, jetons retirés après le run |
| `scripts/mesures/scenarios-v0.sh`, `scripts/mesures/scenarios/` | SC-01 à SC-07 : rejeu des scénarios valides sur `v0-baseline` avec patch dans une copie temporaire |
| `infra/measure/k6/perf.js` | Script k6 versionné (repris de `feature/oumayma-measure-v0`, nommé `perf.js`) |
| `scripts/mesures/lead-time.py` | DORA-LT : délai premier commit d'une branche fusionnée → fusion dans `main` |
| `docs/mesures/v0/patch-demarrage-casse-sprint.patch` | Correctif d'import `../models/sprint.js` → `../models/Sprint.js` (repris de `feature/oumayma-measure-v0`) |

## 3. REL-MAT-02 — Démarrages (10 tentatives, sans puis avec patch)

Commande exécutée dans WSL :

```bash
DATABASE_URL=mongodb://127.0.0.1:27018/pfe_tracker_v0_measure PORT=5001 ATTEMPTS=10 STRICT=0 \
  bash scripts/mesures/demarrages.sh /home/oumay/mesures-o1/pfe-v0 <out_dir> v0-sans-patch
```

Puis avec le patch :

```bash
DATABASE_URL=mongodb://127.0.0.1:27018/pfe_tracker_v0_measure PORT=5001 ATTEMPTS=10 STRICT=0 \
  bash scripts/mesures/demarrages.sh /home/oumay/mesures-o1/pfe-v0 <out_dir> v0-avec-patch \
  docs/mesures/v0/patch-demarrage-casse-sprint.patch
```

| Variante | Tentatives réussies | Total | Taux | Connexion MongoDB vérifiée |
|---|---:|---:|---:|---|
| Sans patch | 0 | 10 | 0,0 % | non (processus arrêté avant connexion) |
| Avec patch | 10 | 10 | 100,0 % | oui, 10/10 (journal `Successfully connected to Database!`) |

- Sans patch : échec identique aux 10 tentatives avec `ERR_MODULE_NOT_FOUND` sur `models/sprint.js` importé par `utils/report.js`.
- Avec patch : `GET /` = 200 à chaque tentative ; preuves : `demarrages-v0-avec-patch-1.txt` … `-10.txt`, résultats JSON `demarrages-v0-avec-patch-resultats.json`.

## 4. REL-MAT-01 — Créer puis relire avec persistance après redémarrage

Copie patchée : `/home/oumay/mesures-o1/pfe-v0-patche` (copie de `pfe-v0` + `patch -p1`, `npm ci`).

Commande :

```bash
APP_DIR=/home/oumay/mesures-o1/pfe-v0-patche PORT=5001 DATABASE_URL=mongodb://127.0.0.1:27018/pfe_tracker_v0_measure \
  OUT_DIR=<docs/mesures/v0/fiabilite> MEASURE_LABEL=v0 MEASURE_COMMIT=df92883... \
  MEASURE_PATCH="docs/mesures/v0/patch-demarrage-casse-sprint.patch (applique uniquement dans la copie temporaire)" \
  node scripts/mesures/api-scenarios.mjs all
```

| Résultat | Valeur |
|---|---|
| Étapes conformes | **14 / 14** |
| Taux | **100 %** |
| Scénario | RÉUSSI |
| Persistance après redémarrage (id + titre identiques) | **OUI** |
| Redémarrage du serveur | 666 ms (arrêt puis relance) |
| Projet visible par l'encadrant après redémarrage | OUI |

Preuves : `rel-mat-01-v0-resultats.json`, `rel-mat-01-v0-resume.md`. Les jetons sont masqués (`[JETON MASQUE]`).

Note : un premier passage a mesuré 4 945 ms, à cause d'un défaut du script (`stopServer` attendait `exitCode` alors qu'un processus tué par signal garde `exitCode` nul). Le défaut est corrigé dans `scripts/mesures/api-scenarios.mjs` et la mesure a été rejouée : la valeur de référence est 666 ms.

### 4.1 Scénarios SC-01 à SC-07 (rejoués le 2026-12-25 sur `v0-baseline` + patch)

Commande exécutée dans WSL (copie temporaire `/tmp/pfe-v0-scenarios-o1`, `v0-baseline` non modifié) :

```bash
DATABASE_URL=mongodb://127.0.0.1:27018/pfe_tracker_v0_measure PORT=5001 \
  MEASURE_COMMIT=df92883b4dcda14fa0e98e04ef31ef2eedebcd87 \
  bash scripts/mesures/scenarios-v0.sh /home/oumay/mesures-o1/pfe-v0 <docs/mesures/v0/fiabilite>
```

| Scénario | Statut | Étapes | Requêtes |
|---|---|---|---:|
| SC-01 Connexion et projet | REUSSI | 11 | 10 |
| SC-02 Sprints et user stories | REUSSI | 19 | 15 |
| SC-03 Tâches et historique | REUSSI | 25 | 18 |
| SC-04 Tableau de bord | **ANOMALIE** | 21 (1 anomalie) | 15 |
| SC-05 Projets de l'encadrant | REUSSI | 17 | 14 |
| SC-06 Rapports | REUSSI | 23 | 18 |
| SC-07 Validations | REUSSI | 20 | 17 |
| **Total** | **6/7 réussis** | **135/136 conformes** | **107** |

- Résultat : 6/7 scénarios réussis, 135/136 étapes conformes, 0 perte de données, 0 accès non autorisé observé (UTI-4).
- **Anomalie SC-04** : tableau de bord étudiant, `totalTasks = 0` alors qu'une tâche `Done` a été créée et relue. Aucune correction du code n'a été faite.
- Preuves : `scenarios-v0-resultats.json`, `scenarios-v0-resume.md`, `scenarios-v0-execution.txt` ; code de sortie `node --test` : 1 (échec SC-04).

### 4.2 REL-MAT-01 consolidé (scénario de persistance + SC-01 à SC-07)

Le contrat (§4.2) définit REL-MAT-01 comme le « taux de réussite des scénarios API valides (inclut persistance : créer puis relire) ». SC-04 est un scénario API valide qui échoue : il entre donc dans le périmètre de REL-MAT-01.

| Scénarios valides exécutés | Réussis | Taux | Étapes conformes | Taux étapes |
|---|---:|---:|---:|---:|
| Scénario de persistance (14 étapes) + SC-01 à SC-07 (7 scénarios, 136 étapes) | **7/8** | **87,5 %** | **149/150** | **99,3 %** |

Seuil contractuel REL-MAT-01 = 100 % : **non atteint à cause de SC-04**. L'écart est documenté, sans correction du code.

## 5. REL-TF-01 — Erreurs fonctionnelles

| Résultat | Valeur |
|---|---|
| Cas conformes | **10 / 10** |
| Taux | **100 %** |
| Réponses HTTP 500 évitables | **0** |
| Serveur opérationnel (`GET /` = 200) après chaque cas | OUI |

Cas testés : corps invalide Zod (signup, projet, cohérence des dates), identifiant inexistant (projet, tâche), identifiant mal formé (projet, tâche), statut invalide, JSON incorrect, corps vide sur `POST /meetings`. Les erreurs JWT sont exclues de REL-TF-01 (mesurées par SEC-A1).

Preuves : `rel-tf-01-v0-resultats.json`, `rel-tf-01-v0-resume.md`.

## 6. PERF-1 — k6 selon le contrat (profil `load`)

Conditions : 5 VUs pendant 1 minute, 5 endpoints du contrat, base dédiée, backend V0 patché sur le port 5001, serveur lancé sous WSL.

Commande :

```bash
BASE_URL=http://127.0.0.1:5001 OUT_DIR=<docs/mesures/v0/fiabilite> LABEL=v0 \
  MEASURE_COMMIT=df92883b4dcda14fa0e98e04ef31ef2eedebcd87 \
  bash scripts/mesures/k6-campagne.sh load
```

| Endpoint | Requêtes | Erreurs | p95 (ms) | Moyenne (ms) |
|---|---:|---:|---:|---:|
| `GET /` | 10 937 | 0 | 3,31 | 5,94 |
| `GET /meetings` | 10 937 | 0 | 8,44 | 13,24 |
| `GET /tasks` | 10 937 | 0 | 9,37 | 17,19 |
| `GET /api/dashboard` | 10 937 | 0 | 13,49 | 27,42 |
| `GET /api/project/supervisor/all` | 10 937 | 0 | 9,18 | 13,87 |

Preuves : `k6-v0-20261225-162001-load.json`, `.txt`, `-environnement.txt`. Jetons retirés (`setup_data` remplacé par `[JETON MASQUE]`).

Profil `sequential` : **non exécuté**. Le contrat (§4.2) exige seulement la latence p95 sur 5 endpoints (k6 ou autocannon), et `docs/fiabilite/plan-tests.md` (M7) demande le même script k6 sur les cinq endpoints, sans imposer de profil.

## 7. DORA-LT — Lead Time du dépôt d'origine

Dépôt cloné : `https://github.com/inesCherif/pfe-backend-2026` → `/home/oumay/mesures-o1/pfe-origine`, `main` = `66865985a10b53a3d93501607ac27fc134a3f4de`.

Commande :

```bash
python3 scripts/mesures/lead-time.py /home/oumay/mesures-o1/pfe-origine main \
  docs/mesures/v0/fiabilite/lead-time-origine-resultats.json
```

Méthode : pour chaque commit de fusion `--merges --first-parent main`, le délai est la date de fusion moins la date du plus ancien commit de la branche fusionnée (`M^1..M^2`, date d'auteur).

| Indicateur | Valeur |
|---|---:|
| Fusions sur `main` (first-parent) | **23** |
| dont fusions de PR | 19 (PR #1, #2, #4 à #20 ; PR #3 absente) |
| dont fusions de branche simples | 4 (`2dc2ed4`, `eb0e936`, `c721a13`, `13ea2e6`) |
| Fusions avec délai calculable | 23 / 23 |
| **Médiane commit → fusion** | **0,04 h** (≈ 2,4 min) |
| Moyenne | 60,23 h |
| Minimum | 0,01 h |
| Maximum | 928,08 h (PR #1) |
| Part ≤ 24 h | 87,0 % (20 / 23) |

Le détail par fusion est dans `lead-time-origine-resultats.json`. Le volume de fusions est faible (23) : la médiane est donnée pour information, sans généralisation. Il n'y a pas de PR #3 dans l'historique cloné (19 fusions de PR et non 20 comme dans l'ancien fichier texte).

## 8. Référence unique et comparaison

La comparaison avec la campagne de `feature/oumayma-measure-v0` est dans `comparaison-measure-v0.md`. Décision : ce rapport et les fichiers O1 de `docs/mesures/v0/fiabilite/` sont **la seule référence V0** pour REL-MAT-01, REL-MAT-02, REL-TF-01 et PERF-1. SC-01 à SC-07 sont rejoués dans cette campagne O1 ; le profil k6 `sequential` n'est pas exigé par le contrat et n'est donc pas rejoué.

## 9. Limites

- Mesures locales WSL2, un seul serveur, aucun trafic concurrent, base MongoDB dédiée locale.
- Les mesures dynamiques V0 nécessitent le patch d'import (une ligne) appliqué hors `v0-baseline`.
- Une seule campagne k6, une seule exécution des scénarios ; seuls les démarrages comptent 10 tentatives.
- Les valeurs de latence k6 sont des mesures d'appui (PERF-1 non bloquant en V0).
- Les identifiants, jetons et mots de passe ne sont pas archivés ; les messages contenant un jeton sont masqués.
