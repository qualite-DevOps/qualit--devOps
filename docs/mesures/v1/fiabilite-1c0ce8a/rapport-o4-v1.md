# O4 — Re-mesure officielle V1

- **Date de mesure :** 2026-12-26 (démarrage 16:36:31 +01:00)
- **Version mesurée :** tag `v1-final`, commit `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557`
- **Worktree séparé :** `C:/Users/oumay/OneDrive/Desktop/DevopsQualite/v1-final` (détaché sur `1c0ce8a`, 0 fichier modifié, `npm ci` exécuté dans le worktree)
- **Correctif :** aucun (code V1 sans patch)
- **Environnement :** WSL2 Ubuntu, Linux 6.6.87.2-microsoft-standard-WSL2 x86_64, Node v22.19.0, npm 10.9.3, k6 v2.4.0 (linux/amd64), MongoDB `mongo:7` sur `127.0.0.1:27018` (base dédiée `pfe_tracker_v1_final_mesure2`, mot de passe masqué)
- **Commandes :**
  - `DATABASE_URL="mongodb://127.0.0.1:27018/pfe_tracker_v1_final_mesure2" APP_DIR="/mnt/c/Users/oumay/OneDrive/Desktop/DevopsQualite/v1-final" bash ./scripts/mesures/o4-remesure-v1.sh`
  - Étapes internes : `demarrages.sh` (10 essais), `api-scenarios.mjs all`, `node --test scenarios-v0.test.js` avec `MEASURE_RESTART=1`, puis `k6-campagne.sh load`.
- **Code de sortie O4 :** `1`, à cause de l'échec du scénario SC-06 (voir §4). Les autres étapes ont abouti.
- **Preuves brutes :** `docs/mesures/v1/fiabilite/` (`environnement-v1.txt`, `LISEZMOI.md`, fichiers `demarrages-v1-*`, `rel-mat-01-v1-*`, `rel-tf-01-v1-*`, `scenarios-v1-*`, `k6-v1-20261226-163724-load*`).

## 1. Synthèse V1

| Indicateur | Résultat V1 | Preuve |
|---|---|---|
| REL-MAT-02 — démarrages Linux | **10/10** (100,0 %), sans patch | `demarrages-v1-resume.md` |
| REL-MAT-01 — créer, redémarrer, relire | **14/14** étapes, persistance vérifiée | `rel-mat-01-v1-resume.md` |
| REL-TF-01 — erreurs fonctionnelles | **10/10** cas, 0 réponse 500 évitable | `rel-tf-01-v1-resume.md` |
| SC-01 à SC-07 | **6/7** réussis, 125/126 étapes | `scenarios-v1-resume.md` |
| SC-RELANCE (présenté à part) | **RÉUSSI**, 25/25 étapes | `scenarios-v1-resume.md` |
| PERF-1 — k6 p95 (5 endpoints) | **5/5 au-dessus de la cible** ≤ 120 % de V0 | `k6-v1-20261226-163724-load.json` |

Rappel V0 (référence O1) : REL-MAT-02 **0/10** sans patch ; REL-MAT-01 **14/14** ; REL-TF-01 **10/10** ; SC-01 à SC-07 **6/7** (anomalie SC-04) ; k6 `load` 5 endpoints avec 0 erreur.

## 2. REL-MAT-02, REL-MAT-01 et REL-TF-01

- **REL-MAT-02 :** 10 tentatives sur 10 réussies. Chaque tentative obtient `GET /` = HTTP 200 et la connexion MongoDB est vérifiée. L'échec V0 lié à l'import `models/sprint.js` n'est plus présent.
- **REL-MAT-01 :** 14/14 étapes conformes, persistance vérifiée après redémarrage (id + titre identiques). Redémarrage mesuré à 871 ms.
- **REL-TF-01 :** 10/10 cas conformes, 0 réponse HTTP 500 évitable, serveur opérationnel après chaque cas.

Adaptation de mesure, sans patch applicatif : en V1, `POST /api/auth/signup` crée toujours un étudiant (SEC-A2). Les comptes encadrants de mesure sont donc créés directement dans la base dédiée, comme prévu par les scripts (`MEASURE_PROVISION_SUPERVISORS=db`).

## 3. SC-01 à SC-07 et SC-RELANCE

### 3.1 SC-01 à SC-07

| Scénario | Statut | Étapes conformes | Incident |
|---|---|---:|---|
| SC-01 — Connexion et projet | REUSSI | 11/11 | aucun |
| SC-02 — Sprints et user stories | REUSSI | 19/19 | aucun |
| SC-03 — Taches et historique | REUSSI | 25/25 | aucun |
| SC-04 — Tableau de bord | REUSSI | 21/21 | aucun |
| SC-05 — Projets de l'encadrant | REUSSI | 17/17 | aucun |
| SC-06 — Rapports | **ECHOUE** | 12/13 | `GET /reports/download/:id` = HTTP 404 « Fichier introuvable sur le serveur » |
| SC-07 — Validations | REUSSI | 20/20 | aucun |

- **SC-04** (anomalie V0 sur `totalTasks = 0`) n'est plus en échec en V1.
- **SC-06 échoue** : l'upload PDF et les relectures de métadonnées réussissent, mais le téléchargement renvoie 404. Explication par lecture du code V1 : `middlewares/multer.js` écrit dans `storage/uploads` et `req.file.path` enregistre `storage/uploads/<fichier>` dans `ReportVersion.fichier`. À la lecture, `controllers/reports.controller.js` fixe `storageRoot = path.resolve("storage")`, puis `resolveSafeReportPath(storageRoot, report.fichier)` résout `<cwd>/storage/storage/uploads/<fichier>`, chemin inexistant. En V0, `downloadReport` faisait `path.resolve(report.fichier)`. Ce défaut n'a pas été corrigé pendant la mesure.
- Le code de sortie de l'étape `node --test` vaut 1 à cause de SC-06 ; les autres scénarios ont été exécutés.

### 3.2 SC-RELANCE — présenté à part

SC-RELANCE est un ajout V1, hors du périmètre SC-01 à SC-07 et absent de V0.

| Scénario | Statut | Étapes | Requêtes | Durée | Pertes de données | Accès non autorisés |
|---|---|---:|---:|---:|---:|---:|
| SC-RELANCE — Redémarrage et relecture des données | **REUSSI** | 25/25 | 15 | 1 612 ms | 0 | 0 |

## 4. PERF-1 — comparaison p95 V0 / V1

Mêmes paramètres qu'en V0 : profil `load` (5 VUs, 1 minute), mêmes 5 endpoints, k6 v2.4.0 linux/amd64, même environnement WSL2/Node. Une seule exécution par version.

Adaptation de mesure, sans patch applicatif : l'encadrant k6 est créé directement dans la base dédiée (V1 SEC-A2 interdit l'auto-attribution du rôle par signup), puis connecté par `POST /api/auth/signin`. L'étudiant reste créé par `POST /api/auth/signup`. Les endpoints, les paramètres k6 et le script `perf.js` sont identiques.

| Endpoint (scénario k6) | p95 V0 (ms) | p95 V1 (ms) | Ratio V1/V0 | Cible ≤ 120 % | Écart au seuil |
|---|---:|---:|---:|---|---|
| `GET /` | 3,31 | 7,62 | 230,3 % | **dépassé** | +110,3 pts |
| `GET /meetings` | 8,44 | 23,62 | 279,8 % | **dépassé** | +159,8 pts |
| `GET /tasks` | 9,37 | 28,41 | 303,1 % | **dépassé** | +183,1 pts |
| `GET /api/dashboard` | 13,49 | 29,28 | 217,0 % | **dépassé** | +97,0 pts |
| `GET /api/project/supervisor/all` | 9,18 | 20,64 | 224,8 % | **dépassé** | +104,8 pts |

- Requêtes mesurées : 21 883 requêtes V1 (4 375 par endpoint), 0 échec de `check` HTTP 200.
- Débit d'itérations : V0 199,79 itérations/s (10 937 itérations) contre V1 72,41 itérations/s (4 375 itérations).
- Les 5 p95 V1 dépassent la cible. L'écart n'est pas corrigé et aucune optimisation de l'application n'a été faite. Cause non isolée par profilage ; la V1 ajoute notamment `helmet`, un identifiant de requête et de la journalisation de sécurité sur le chemin des requêtes, mais la mesure ne permet pas de l'attribuer formellement à ces ajouts.
- Limites : une seule exécution par version, environnement local WSL2, aucune mesure de variance. Le fichier JSON k6 V0 indique `http_req_failed` à `fails` = nombre de requêtes avec `value` = 0 ; les contrôles `check` et les compteurs `err_*` V1 sont à 0 échec.

## 5. Conclusion

- **Fiabilité :** démarrages 10/10, REL-MAT-01 14/14, REL-TF-01 10/10 ; SC-01 à SC-07 6/7 avec **SC-06 en échec** (téléchargement de rapport 404) ; **SC-RELANCE réussi** (25/25 étapes).
- **Performance :** **cible PERF-1 non atteinte** sur les 5 endpoints (p95 compris entre 217 % et 303 % de V0).
- Les échecs sont conservés tels quels. L'application n'a pas été modifiée.
