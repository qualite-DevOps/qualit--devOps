# REL-MAT-01 — Creer puis relire avec persistance — v0

- Date : 2026-12-25T15:39:28.882Z
- Version : v0 (commit `df92883b4dcda14fa0e98e04ef31ef2eedebcd87`)
- Correctif : docs/mesures/v0/patch-demarrage-casse-sprint.patch (applique uniquement dans la copie temporaire)
- Systeme : linux x64, Node v22.19.0
- Base : dediee aux mesures, port 5001

## Resultat

**14/14 etapes conformes** — scenario REUSSI.
Persistance apres redemarrage : OUI.

| Etape | Attendu | HTTP | Statut | Message |
|---|---:|---:|---|---|
| Inscription encadrant universitaire | 201 | 201 | PASS | User created successfully. Please sign in. |
| Inscription encadrant entreprise | 201 | 201 | PASS | User created successfully. Please sign in. |
| Inscription etudiant | 201 | 201 | PASS | User created successfully. Please sign in. |
| Connexion encadrant universitaire | 200 | 200 | PASS | {"status":"success","userId":"6b2e8e309c367d6f291ab2c4","token":"[JETON MASQUE]"} |
| Connexion encadrant entreprise | 200 | 200 | PASS | {"status":"success","userId":"6b2e8e309c367d6f291ab2c6","token":"[JETON MASQUE]"} |
| Connexion etudiant | 200 | 200 | PASS | {"status":"success","userId":"6b2e8e309c367d6f291ab2c8","token":"[JETON MASQUE]"} |
| Creation du projet | 201 | 201 | PASS | {"status":"success","data":{"project":{"title":"Projet mesure fiabilite 1798213167978","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2e8e309c367d6f291ab2c8","universitySupervisor":"6b2e8e309c367d6f291ab2c4","companySupervisor":"6b2e8e309c367d6f291ab2c6","sprints":[],"userStories":[],"_id":" |
| Identifiant du projet retourne |  |  | PASS | 6b2e8e309c367d6f291ab2cf |
| GET /api/project (avant redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2e8e309c367d6f291ab2cf","title":"Projet mesure fiabilite 1798213167978","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2e8e309c367d6f291ab2c8","universitySupervisor":{"_id":"6b2e8e309c367d6f291ab2c4","email":"mesure-v0-university_supervisor-179 |
| Redemarrage du serveur |  |  | PASS | Serveur arrete puis relance en 666 ms |
| GET /api/project (apres redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2e8e309c367d6f291ab2cf","title":"Projet mesure fiabilite 1798213167978","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2e8e309c367d6f291ab2c8","universitySupervisor":{"_id":"6b2e8e309c367d6f291ab2c4","email":"mesure-v0-university_supervisor-179 |
| Verification de la persistance (id + titre) |  |  | PASS | Projet identique apres redemarrage |
| GET /api/project/supervisor/all (apres redemarrage) | 200 | 200 | PASS | {"status":"success","results":1,"data":{"projects":[{"_id":"6b2e8e309c367d6f291ab2cf","title":"Projet mesure fiabilite 1798213167978","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":{"_id":"6b2e8e309c367d6f291ab2c8","email":"mesure-v0-student-1798213167082-451d90-ce020d@example.com"},"university |
| Projet visible par l'encadrant apres redemarrage |  |  | PASS | 1 projet(s) retourne(s) |


Preuves brutes : `rel-mat-01-v0-resultats.json`.
