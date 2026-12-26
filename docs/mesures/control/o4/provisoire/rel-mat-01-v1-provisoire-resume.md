> **PROVISOIRE** — sortie de test O4/O5, hors docs/mesures/v1/, ne pas utiliser comme résultat V1 officiel.

# REL-MAT-01 — Creer puis relire avec persistance — v1-provisoire

- Date : 2026-12-25T19:09:35.096Z
- Version : v1-provisoire (commit `b98cc093f3ab0ac19a67e535d99fc6384959aac0`)
- Correctif : aucun (V1 sans patch)
- Systeme : linux x64, Node v22.19.0
- Base : dediee aux mesures, port 5001

## Resultat

**14/14 etapes conformes** — scenario REUSSI.
Persistance apres redemarrage : OUI.

| Etape | Attendu | HTTP | Statut | Message |
|---|---:|---:|---|---|
| Provisionnement encadrant universitaire (base) |  |  | PASS | Compte cree directement en base (V1, SEC-A2) |
| Provisionnement encadrant entreprise (base) |  |  | PASS | Compte cree directement en base (V1, SEC-A2) |
| Inscription etudiant | 201 | 201 | PASS | User created successfully. Please sign in. |
| Connexion encadrant universitaire | 200 | 200 | PASS | {"status":"success","userId":"6b2ebf6ea903da56b128a483","token":"[JETON MASQUE]"} |
| Connexion encadrant entreprise | 200 | 200 | PASS | {"status":"success","userId":"6b2ebf6ea903da56b128a484","token":"[JETON MASQUE]"} |
| Connexion etudiant | 200 | 200 | PASS | {"status":"success","userId":"6b2ebf6edf11568b81f0a1ac","token":"[JETON MASQUE]"} |
| Creation du projet | 201 | 201 | PASS | {"status":"success","data":{"project":{"title":"Projet mesure fiabilite 1798225773898","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2ebf6edf11568b81f0a1ac","universitySupervisor":"6b2ebf6ea903da56b128a483","companySupervisor":"6b2ebf6ea903da56b128a484","sprints":[],"userStories":[],"_id":" |
| Identifiant du projet retourne |  |  | PASS | 6b2ebf6edf11568b81f0a1ad |
| GET /api/project (avant redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2ebf6edf11568b81f0a1ad","title":"Projet mesure fiabilite 1798225773898","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2ebf6edf11568b81f0a1ac","universitySupervisor":{"_id":"6b2ebf6ea903da56b128a483","email":"mesure-v1-provisoire-university_sup |
| Redemarrage du serveur |  |  | PASS | Serveur arrete puis relance en 668 ms |
| GET /api/project (apres redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2ebf6edf11568b81f0a1ad","title":"Projet mesure fiabilite 1798225773898","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2ebf6edf11568b81f0a1ac","universitySupervisor":{"_id":"6b2ebf6ea903da56b128a483","email":"mesure-v1-provisoire-university_sup |
| Verification de la persistance (id + titre) |  |  | PASS | Projet identique apres redemarrage |
| GET /api/project/supervisor/all (apres redemarrage) | 200 | 200 | PASS | {"status":"success","results":1,"data":{"projects":[{"_id":"6b2ebf6edf11568b81f0a1ad","title":"Projet mesure fiabilite 1798225773898","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":{"_id":"6b2ebf6edf11568b81f0a1ac","email":"mesure-v1-provisoire-student-1798225773449-f7e865-64243a@example.com"}, |
| Projet visible par l'encadrant apres redemarrage |  |  | PASS | 1 projet(s) retourne(s) |


Preuves brutes : `rel-mat-01-v1-provisoire-resultats.json`.
