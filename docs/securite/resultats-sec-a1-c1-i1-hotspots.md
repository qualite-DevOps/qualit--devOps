# Suivi CONTROL — SEC-A1, SEC-C1, SEC-I1 et hotspots Sonar

> **Phase DMAIC :** CONTROL — tâche E2
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Référence :** `docs/contrat-qualite.md` §4.1, `docs/mesures/v0/securite/sonar-summary-v0.json`

## 1. Résultats des tests d'autorisation

Les valeurs V0 ne sont pas mesurées sur `v0-baseline`. Les valeurs V1 ne sont pas mesurées.
Aucune valeur de branche n'est reportée comme mesure V1.

| Métrique | Seuil | Méthode | Tests existants | V0 | V1 | Preuve |
|---|---|---|---|---|---|---|
| SEC-A1 | 100 %, 0 réponse 2xx, 0 réponse 500 | Rejet 401 sans JWT, JWT invalide ou expiré | `tests/unit/authMiddleware.test.js`, `tests/integration/jwt-errors.test.js`, `tests/integration/auth-flow.test.js`, `tests/integration/securityLogging.test.js` | non disponible (JWT malformé → 500 observé dans `docs/mesures/v0/bilan-measure-v0.md`) | non disponible | à produire (campagne complète) |
| SEC-C1 | 100 % | GET refusés pour un non-associé au projet / GET renvoyant des données | `tests/unit/reportsAccess.test.js`, `tests/unit/meetingController.test.js`, `tests/unit/accessControl.test.js` (partiels) | non disponible | non disponible | à produire (campagne complète) |
| SEC-I1 | 100 % | POST/PATCH/PUT/DELETE refusés à un non-propriétaire | `tests/unit/meetingController.test.js`, `tests/unit/accessControl.test.js`, `tests/integration/project-flow.test.js` (partiels) | non disponible | non disponible | à produire (campagne complète) |

Les tests existants ne couvrent pas tous les cas du contrat. Le taux ne sera calculé
qu'après une campagne complète avec la sortie brute des tests.

## 2. Revue des Security Hotspots SonarQube

Constat V0 : 3 hotspots, 0 % examinés, note de revue E
(`docs/mesures/v0/securite/sonar-summary-v0.json`).

L'export détaillé des hotspots (`docs/mesures/v0/sonar-hotspots.json`) a été supprimé du dépôt.
La revue nécessite un nouvel export SonarQube.

| # | Règle | Fichier | Ligne | Décision | Justification | Date | Auteur |
|---|---|---|---|---|---|---|---|
| 1 | à compléter | à compléter | à compléter | à compléter | à compléter | | Emna |
| 2 | à compléter | à compléter | à compléter | à compléter | à compléter | | Emna |
| 3 | à compléter | à compléter | à compléter | à compléter | à compléter | | Emna |

Valeur V1 de SEC-A6 : non disponible — nouvel export SonarQube requis.
