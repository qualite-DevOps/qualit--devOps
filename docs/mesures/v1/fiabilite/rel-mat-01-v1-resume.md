# REL-MAT-01 — Creer puis relire avec persistance — v1

- Date : 2026-12-26T17:07:26.653Z
- Version : v1 (commit `9057cffa8730d1d0682d80187c77799e2b22423a`)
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
| Connexion encadrant universitaire | 200 | 200 | PASS | {"status":"success","userId":"6b2ff44d83f0fbf5b941718d","token":"[JETON MASQUE]"} |
| Connexion encadrant entreprise | 200 | 200 | PASS | {"status":"success","userId":"6b2ff44d83f0fbf5b941718e","token":"[JETON MASQUE]"} |
| Connexion etudiant | 200 | 200 | PASS | {"status":"success","userId":"6b2ff44d253dbe7dd403cb07","token":"[JETON MASQUE]"} |
| Creation du projet | 201 | 201 | PASS | {"status":"success","data":{"project":{"title":"Projet mesure fiabilite 1798304845627","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2ff44d253dbe7dd403cb07","universitySupervisor":"6b2ff44d83f0fbf5b941718d","companySupervisor":"6b2ff44d83f0fbf5b941718e","sprints":[],"userStories":[],"_id":" |
| Identifiant du projet retourne |  |  | PASS | 6b2ff44e253dbe7dd403cb08 |
| GET /api/project (avant redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2ff44e253dbe7dd403cb08","title":"Projet mesure fiabilite 1798304845627","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2ff44d253dbe7dd403cb07","universitySupervisor":{"_id":"6b2ff44d83f0fbf5b941718d","email":"mesure-v1-university_supervisor-179 |
| Redemarrage du serveur |  |  | PASS | Serveur arrete puis relance en 460 ms |
| GET /api/project (apres redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2ff44e253dbe7dd403cb08","title":"Projet mesure fiabilite 1798304845627","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2ff44d253dbe7dd403cb07","universitySupervisor":{"_id":"6b2ff44d83f0fbf5b941718d","email":"mesure-v1-university_supervisor-179 |
| Verification de la persistance (id + titre) |  |  | PASS | Projet identique apres redemarrage |
| GET /api/project/supervisor/all (apres redemarrage) | 200 | 200 | PASS | {"status":"success","results":1,"data":{"projects":[{"_id":"6b2ff44e253dbe7dd403cb08","title":"Projet mesure fiabilite 1798304845627","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":{"_id":"6b2ff44d253dbe7dd403cb07","email":"mesure-v1-student-1798304844760-b5d0d6-30297d@example.com"},"university |
| Projet visible par l'encadrant apres redemarrage |  |  | PASS | 1 projet(s) retourne(s) |


Preuves brutes : `rel-mat-01-v1-resultats.json`.
