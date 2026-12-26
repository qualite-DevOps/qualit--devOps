# Suivi CONTROL — SEC-A1, SEC-C1, SEC-I1 et hotspots Sonar

> **Phase DMAIC :** CONTROL — tâche E2
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Référence :** `docs/contrat-qualite.md` §4.1, `docs/mesures/v0/securite/rapport-securite-v0.md`

## 1. Résultats des tests d'autorisation

Les valeurs V0 ne sont pas mesurées sur `v0-baseline`. Les valeurs de la campagne
intermédiaire du 18/12/2026 ne sont pas des mesures V1 finales. Aucune valeur de branche
n'est reportée comme mesure V1.

| Métrique | Seuil | Méthode | Tests existants | V0 | Résultat intermédiaire | V1 finale |
|---|---|---|---|---|---|---|
| SEC-A1 | 100 %, 0 réponse 2xx, 0 réponse 500 | Rejet 401 sans JWT, JWT invalide ou expiré | `tests/unit/authMiddleware.test.js`, `tests/integration/jwt-errors.test.js`, `tests/integration/auth-flow.test.js`, `tests/integration/securityLogging.test.js` | non disponible ; observation V0 : JWT malformé → 500 (`bilan-measure-v0.md` §4 ; `bilan-auth-fiabilite-v0.txt`) | non calculé ; suites exécutées le 18/12/2026 sur `develop` (`ad8489b`), 267/267 tests réussis, sans résultat par métrique | non disponible — campagne sur `v1-final` non exécutée |
| SEC-C1 | 100 % | GET refusés pour un non-associé au projet / GET renvoyant des données | `tests/unit/reportsAccess.test.js`, `tests/unit/meetingController.test.js`, `tests/unit/accessControl.test.js` (partiels) | non disponible | non calculé ; aucune valeur par route archivée | non disponible — campagne sur `v1-final` non exécutée |
| SEC-I1 | 100 % | POST/PATCH/PUT/DELETE refusés à un non-propriétaire | `tests/unit/meetingController.test.js`, `tests/unit/accessControl.test.js`, `tests/integration/project-flow.test.js` (partiels) | non disponible | non calculé ; aucune valeur par route archivée | non disponible — campagne sur `v1-final` non exécutée |

### 1.1 Détail V0

- `docs/mesures/v0/bilan-measure-v0.md` §4 signale qu'un JWT malformé provoque HTTP 500.
- `docs/mesures/v0/bilan-auth-fiabilite-v0.txt` (05/12/2026 15:05:43, commit `df92883`)
  relève 14 PASS, 0 FAIL, 2 INFO ; le cas « JWT malformé » est INFO avec HTTP 500.
- `docs/mesures/v0/bilan-v0-initial.txt` (05/12/2026 15:02:00, commit `df92883`)
  relève 16 PASS, 0 FAIL, 5 INFO, dont 4 routes protégées sans token en 401.
- `docs/mesures/v0/securite/rapport-securite-v0.md` §6 identifie 7 constats statiques
  (SEC-01 à SEC-07) sur le contrôle d'accès. Ce sont des constats de revue, pas des taux mesurés.

### 1.2 Détail intermédiaire — campagne du 18/12/2026

Source : `docs/mesures/branche-travail/tests/bilan-couverture.md`.
Commit : `ad8489b` sur `develop`. Ce n'est pas le commit de `v1-final` (`1c0ce8a`).

- 27 suites, 267 tests réussis, 0 échec.
- Couverture (Jest v8) : lignes 72,01 %, branches 85,25 %, fonctions 76,92 %.
- L'artefact `couverture` appartient au run [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) (workflow `CI`, run n° 24, commit `ad8489b`, 18/12/2026). Ce run est intermédiaire et ne contient aucun job `secrets` ni scan Trivy ; ce n'est pas une preuve V1.
- Les fichiers de tests de sécurité existent : `authMiddleware.test.js`, `jwt-errors.test.js`,
  `auth-flow.test.js`, `securityHeaders.test.js`, `securityLogging.test.js`,
  `securityLogger.test.js`, `accessControl.test.js`, `meetingController.test.js`,
  `reportsAccess.test.js`, `signupRole.test.js`, `multer.test.js`, `multerLimits.test.js`,
  `errorHandler.test.js`.
- Limite : aucune sortie ne donne le taux SEC-A1, SEC-C1 ou SEC-I1 par route.
  La réussite globale des 267 tests ne vaut pas validation complète de ces trois métriques.

### 1.3 Constats de code vérifiés sur `develop` (non mesurés)

Ces éléments sont vérifiés par lecture du code et par la présence des tests. Ils ne
remplacent pas les taux par route attendus en V1.

- SEC-A1 : `middlewares/errorHandler.js` convertit `JsonWebTokenError`, `TokenExpiredError`
  et `NotBeforeError` en réponse HTTP 401. Tests présents :
  `tests/unit/authMiddleware.test.js`, `tests/integration/jwt-errors.test.js`.
- SEC-C1 / SEC-I1 : `utils/accessControl.js` fournit `isProjectMember`, `canAccessProject`
  et `canAccessMeeting` ; `controllers/meetingController.js` et `controllers/ValidationController.js`
  les utilisent. Tests présents : `tests/unit/accessControl.test.js`,
  `tests/unit/meetingController.test.js`, `tests/unit/reportsAccess.test.js`.
- SEC-A2 (lié) : `validations/userValidation.js` n'accepte que le rôle `student` à l'inscription ;
  `controllers/auth.js` force `role: "student"`. Test présent : `tests/unit/signupRole.test.js`.

Où récupérer les preuves manquantes :
- taux par route : exécuter les tests d'autorisation sur le tag `v1-final` et archiver un
  résultat par route dans `docs/mesures/v1/securite/` ;
- hotspots : nouvel export SonarQube du projet utilisé par la CI (`pfe-tracker-backend`,
  `.github/workflows/ci.yml`), puis remplir le tableau du §2.

## 2. Revue des Security Hotspots SonarQube

Constat V0 (05/12/2026) : 3 hotspots, 0 % examinés, note de revue E
(`docs/mesures/v0/securite/sonar-summary-v0.json`).

L'export détaillé des hotspots (`docs/mesures/v0/sonar-hotspots.json`) a été supprimé du dépôt.
Aucun résultat intermédiaire ni V1 n'est archivé. La revue nécessite un nouvel export SonarQube.

| # | Règle | Fichier | Ligne | Décision | Justification | Date | Auteur |
|---|---|---|---|---|---|---|---|
| 1 | à compléter | à compléter | à compléter | à compléter | à compléter | | Emna |
| 2 | à compléter | à compléter | à compléter | à compléter | à compléter | | Emna |
| 3 | à compléter | à compléter | à compléter | à compléter | à compléter | | Emna |

Où récupérer l'export : SonarQube, projet `pfe-tracker-backend` (clé utilisée par le job
`quality-gate` dans `.github/workflows/ci.yml`) ; archiver l'export dans
`docs/mesures/v1/securite/`.

Valeur V1 de SEC-A6 : non disponible — nouvel export SonarQube requis.
