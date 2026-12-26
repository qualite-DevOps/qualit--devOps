# REL-MAT-01 — Creer puis relire avec persistance — v1

- Date : 2026-12-26T15:37:09.935Z
- Version : v1 (commit `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557`)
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
| Connexion encadrant universitaire | 200 | 200 | PASS | {"status":"success","userId":"6b2fdf2470faae0ad7c39b10","token":"[JETON MASQUE]"} |
| Connexion encadrant entreprise | 200 | 200 | PASS | {"status":"success","userId":"6b2fdf2470faae0ad7c39b11","token":"[JETON MASQUE]"} |
| Connexion etudiant | 200 | 200 | PASS | {"status":"success","userId":"6b2fdf244c268e47bce15bfa","token":"[JETON MASQUE]"} |
| Creation du projet | 201 | 201 | PASS | {"status":"success","data":{"project":{"title":"Projet mesure fiabilite 1798299428065","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2fdf244c268e47bce15bfa","universitySupervisor":"6b2fdf2470faae0ad7c39b10","companySupervisor":"6b2fdf2470faae0ad7c39b11","sprints":[],"userStories":[],"_id":" |
| Identifiant du projet retourne |  |  | PASS | 6b2fdf244c268e47bce15bfb |
| GET /api/project (avant redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2fdf244c268e47bce15bfb","title":"Projet mesure fiabilite 1798299428065","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2fdf244c268e47bce15bfa","universitySupervisor":{"_id":"6b2fdf2470faae0ad7c39b10","email":"mesure-v1-university_supervisor-179 |
| Redemarrage du serveur |  |  | PASS | Serveur arrete puis relance en 871 ms |
| GET /api/project (apres redemarrage) | 200 | 200 | PASS | {"status":"success","data":{"project":{"_id":"6b2fdf244c268e47bce15bfb","title":"Projet mesure fiabilite 1798299428065","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":"6b2fdf244c268e47bce15bfa","universitySupervisor":{"_id":"6b2fdf2470faae0ad7c39b10","email":"mesure-v1-university_supervisor-179 |
| Verification de la persistance (id + titre) |  |  | PASS | Projet identique apres redemarrage |
| GET /api/project/supervisor/all (apres redemarrage) | 200 | 200 | PASS | {"status":"success","results":1,"data":{"projects":[{"_id":"6b2fdf244c268e47bce15bfb","title":"Projet mesure fiabilite 1798299428065","description":"Projet cree par la campagne de mesure REL-MAT-01.","startDate":"2026-01-01T00:00:00.000Z","endDate":"2026-12-31T00:00:00.000Z","student":{"_id":"6b2fdf244c268e47bce15bfa","email":"mesure-v1-student-1798299427167-ea0ac4-e33158@example.com"},"university |
| Projet visible par l'encadrant apres redemarrage |  |  | PASS | 1 projet(s) retourne(s) |


Preuves brutes : `rel-mat-01-v1-resultats.json`.
