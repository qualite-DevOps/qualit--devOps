# O4 — Re-mesure officielle V1

- **Date de mesure :** 2026-12-26 (démarrage 18:06:24 +01:00)
- **Version mesurée :** commit `9057cff` (`9057cffa8730d1d0682d80187c77799e2b22423a`, merge PR #74 correctif SC-06)
- **Tag `v1-final` :** pointe sur le commit `9057cff` (vérifié après la campagne : `git rev-parse v1-final^{commit}` = `9057cffa8730d1d0682d80187c77799e2b22423a`). Au début de la campagne, le tag pointait encore sur `1c0ce8a` (`1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557`) sur origin ; je ne l'ai ni déplacé ni recréé. Le worktree `v1-final` a été mis à jour sur `9057cff`, qui contient le correctif SC-06.
- **Branche de travail :** `docs/oumayma-remesure-v1-final2`, créée depuis `origin/main`. Les 4 fichiers de mesure du commit `5af30db` (`docs/oumayma-remesure-v1`) sont repris dans la copie de travail, sans commit.
- **Worktree séparé :** `C:/Users/oumay/OneDrive/Desktop/DevopsQualite/v1-final` (détaché sur `9057cff`, 0 fichier modifié, `npm ci` exécuté dans le worktree, sans patch)
- **Archive de la mesure précédente :** `docs/mesures/v1/fiabilite-1c0ce8a/` (copie inchangée des résultats de `1c0ce8a`, SHA complet dans `ARCHIVE-1c0ce8a.md`)
- **Environnement :** WSL2 Ubuntu, Linux 6.6.87.2-microsoft-standard-WSL2 x86_64, Node v22.19.0, npm 10.9.3, k6 v2.4.0 (linux/amd64), MongoDB `mongo:7` sur `127.0.0.1:27018` (bases dédiées, mot de passe masqué)
- **Commande O4 :** `DATABASE_URL="mongodb://127.0.0.1:27018/pfe_tracker_v1_final_mesure3" APP_DIR="/mnt/c/Users/oumay/OneDrive/Desktop/DevopsQualite/v1-final" bash ./scripts/mesures/o4-remesure-v1.sh`
- **Code de sortie O4 :** `0` (toutes les étapes ont abouti)
- **Preuves brutes :** `docs/mesures/v1/fiabilite/` (`environnement-v1.txt`, `LISEZMOI.md`, `npm-ci-v1.txt`, fichiers `demarrages-v1-*`, `rel-mat-01-v1-*`, `rel-tf-01-v1-*`, `scenarios-v1-*`, `k6-*`)

## 1. Synthèse V1

| Indicateur | Résultat V1 | Preuve |
|---|---|---|
| REL-MAT-02 — démarrages Linux | **10/10** (100,0 %), sans patch | `demarrages-v1-resume.md` |
| REL-MAT-01 — créer, redémarrer, relire (14 étapes) | **14/14** étapes, persistance vérifiée | `rel-mat-01-v1-resume.md` |
| REL-TF-01 — erreurs fonctionnelles | **10/10** cas, 0 réponse 500 évitable | `rel-tf-01-v1-resume.md` |
| SC-01 à SC-07 | **7/7** réussis, 136/136 étapes | `scenarios-v1-resume.md` |
| SC-RELANCE (présenté à part) | **RÉUSSI**, 25/25 étapes | `scenarios-v1-resume.md` |
| PERF-1 — k6 p95 (5 endpoints), V0 puis V1 à la suite | **5/5 dans la cible** ≤ 120 % de V0 | `k6-v1-20261226-181859-load.json` |

Rappel V0 (référence O1, `df92883`, avec patch d'import dans une copie temporaire) : REL-MAT-02 **0/10** sans patch et 10/10 avec patch ; REL-MAT-01 persistance **14/14** ; REL-MAT-01 consolidé **7/8** (anomalie SC-04) ; REL-TF-01 **10/10** ; SC-01 à SC-07 **6/7** (135/136 étapes) ; k6 `load` 0 erreur.

## 2. REL-MAT-02, REL-MAT-01 et REL-TF-01

- **REL-MAT-02 :** 10 tentatives sur 10 réussies. Chaque tentative obtient `GET /` = HTTP 200 et la connexion MongoDB est vérifiée.
- **REL-MAT-01 :** 14/14 étapes conformes, persistance vérifiée après redémarrage (id + titre identiques). Redémarrage mesuré à 460 ms.
- **REL-TF-01 :** 10/10 cas conformes, 0 réponse HTTP 500 évitable, serveur opérationnel après chaque cas.

Adaptation de mesure, sans patch applicatif : les encadrants de mesure sont créés directement dans la base dédiée (`MEASURE_PROVISION_SUPERVISORS=db`), car `POST /api/auth/signup` crée toujours un étudiant (SEC-A2).

### 2.1 Base de REL-MAT-01 : pourquoi V0 7/8 et V1 14/14

Les deux valeurs ne parlent pas du même périmètre :

- **V0 7/8** est l'indicateur **consolidé** du rapport O1 : 1 scénario de persistance (14 étapes) + 7 scénarios SC-01 à SC-07 = **8 unités**, dont SC-04 échoue (anomalie `totalTasks = 0`). Résultat : 7 unités sur 8.
- **V1 14/14** est le **scénario de persistance seul** : 14 étapes sur 14, sans mélanger les 7 scénarios fonctionnels.

Avec la même base que V0, V1 donne **8/8** en consolidé (persistance réussie + 7/7 scénarios SC-01 à SC-07), et **14/14** pour la persistance seule. Avec la même base que V1, V0 donne aussi **14/14** pour la persistance seule. L'ancien tableau comparait donc V0 consolidé (7/8) à V1 persistance (14/14) ; ce rapport donne les deux lectures.

## 3. SC-01 à SC-07 et SC-RELANCE

### 3.1 SC-01 à SC-07

| Scénario | Statut | Étapes conformes | Incident |
|---|---|---:|---|
| SC-01 — Connexion et projet | REUSSI | 11/11 | aucun |
| SC-02 — Sprints et user stories | REUSSI | 19/19 | aucun |
| SC-03 — Taches et historique | REUSSI | 25/25 | aucun |
| SC-04 — Tableau de bord | REUSSI | 21/21 | aucun |
| SC-05 — Projets de l'encadrant | REUSSI | 17/17 | aucun |
| SC-06 — Rapports | **REUSSI** | 23/23 | aucun |
| SC-07 — Validations | REUSSI | 20/20 | aucun |

- **SC-06 réussit** : l'upload PDF, les relectures de métadonnées, le téléchargement (`GET /reports/download/:id` = HTTP 200, fichier identifiable), la génération HTML, la lecture du contenu HTML (200, contenu non vide) et les refus d'accès (403 et 401) passent tous, 23/23 étapes.
- Cause du changement : `9057cff` contient le correctif `controllers/reports.controller.js` de la branche `fix/chemin-telechargement-rapports` (PR #74). `resolveSafeReportPath` ne produit plus `storage/storage/uploads/...` et le téléchargement retrouve le fichier.
- Comparaison avec l'archive `1c0ce8a` : SC-06 échouait à l'étape 13 (`GET /reports/download/:id` = HTTP 404) et le scénario s'arrêtait à 12/13 étapes. Sur `1c0ce8a`, SC-06 ne testait pas les 10 étapes suivantes (HTML et refus d'accès).

### 3.2 SC-RELANCE — présenté à part

SC-RELANCE est un ajout V1, hors du périmètre SC-01 à SC-07 et absent de V0.

| Scénario | Statut | Étapes | Requêtes | Durée | Pertes de données | Accès non autorisés |
|---|---|---:|---:|---:|---:|---:|
| SC-RELANCE — Redémarrage et relecture des données | **REUSSI** | 25/25 | 15 | 1 787 ms | 0 | 0 |

## 4. PERF-1 — comparaison p95 V0 / V1

Mêmes paramètres qu'en V0 : profil `load` (5 VUs, 1 minute), mêmes 5 endpoints, même script `infra/measure/k6/perf.js`, k6 v2.4.0 linux/amd64.

Comparaison demandée : **V0 puis V1 à la suite**, sur le même PC WSL2, avec une **base neuve par version** :

- V0 : `v0-baseline` = `df92883`, copie temporaire avec le patch d'import d'une ligne (sans patch, V0 ne démarre pas), base neuve `pfe_tracker_o4_k6_v0_20261226-181859`, preuve `k6-v0-20261226-181859-load.json`.
- V1 : `9057cff`, copie temporaire sans patch, base neuve `pfe_tracker_o4_k6_v1_20261226-181859`, preuve `k6-v1-20261226-181859-load.json`.
- Les deux serveurs sont lancés l'un après l'autre sur le port 5001, depuis une copie temporaire sur le disque Linux (même méthode que le script O4).

### 4.1 Passage retenu : V0 puis V1 à la suite (`181859`)

| Endpoint (scénario k6) | p95 V0 `181859` (ms) | p95 V1 `181859` (ms) | Ratio V1/V0 | Cible ≤ 120 % |
|---|---:|---:|---:|---|
| `GET /` | 3,07 | 2,69 | 87,6 % | **conforme** |
| `GET /meetings` | 7,53 | 8,29 | 110,0 % | **conforme** |
| `GET /tasks` | 8,57 | 7,30 | 85,3 % | **conforme** |
| `GET /api/dashboard` | 12,30 | 10,54 | 85,7 % | **conforme** |
| `GET /api/project/supervisor/all` | 8,30 | 7,38 | 89,0 % | **conforme** |

- V0 (`k6-v0-20261226-181859-load.json`) : 11 950 itérations (59 759 requêtes HTTP, 193,77 itérations/s), 0 échec de `check`.
- V1 (`k6-v1-20261226-181859-load.json`) : 12 629 itérations (63 153 requêtes HTTP, 209,85 itérations/s), 0 échec de `check`.

### 4.2 Premier passage V1, plus lent (`180741`)

Ce passage a été lancé par le script O4 seul, avant la campagne V0 puis V1 à la suite. Ses valeurs sont conservées dans `k6-v1-20261226-180741-load.json`.

| Endpoint (scénario k6) | p95 V1 `180741` (ms) | Ratio V1 `180741` / V0 `181859` | Cible ≤ 120 % |
|---|---:|---:|---|
| `GET /` | 9,43 | 307,1 % | **dépassé** |
| `GET /meetings` | 28,55 | 379,2 % | **dépassé** |
| `GET /tasks` | 34,42 | 401,6 % | **dépassé** |
| `GET /api/dashboard` | 36,12 | 293,7 % | **dépassé** |
| `GET /api/project/supervisor/all` | 24,91 | 300,1 % | **dépassé** |

- V1 `180741` : 3 674 itérations (18 378 requêtes HTTP, 64,68 itérations/s), 0 échec de `check`.
- Pour ce premier passage, les 5 p95 dépassent la cible par rapport à V0 `181859` (ratios de 293,7 % à 401,6 %).
- Le passage retenu pour PERF-1 reste le couple V0 puis V1 à la suite (`181859`), qui répond à la demande de comparaison. La cause de l'écart entre les deux passages V1 est **non établie**.

## 5. Limites

- Mesure locale WSL2, un seul serveur, aucun autre trafic concurrent.
- Les bases sont neuves et dédiées à chaque campagne ; les comptes et jetons sont temporaires, les jetons sont masqués.
- V0 nécessite toujours le patch d'import `models/sprint.js` → `models/Sprint.js` dans une copie temporaire ; `v0-baseline` n'est pas modifié.
- Une seule exécution par version pour k6 ; la variance n'est pas mesurée.
- Les mesures fonctionnelles V0 proviennent de la référence O1 (`docs/mesures/v0/fiabilite/`), sauf k6 V0 rejoué ici pour la comparaison à la suite.
