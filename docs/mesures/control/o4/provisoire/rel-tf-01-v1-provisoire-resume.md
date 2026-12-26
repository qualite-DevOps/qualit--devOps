> **PROVISOIRE** — sortie de test O4/O5, hors docs/mesures/v1/, ne pas utiliser comme résultat V1 officiel.

# REL-TF-01 — Erreurs fonctionnelles — v1-provisoire

- Date : 2026-12-25T19:09:35.389Z
- Version : v1-provisoire (commit `b98cc093f3ab0ac19a67e535d99fc6384959aac0`)
- Correctif : aucun (V1 sans patch)
- Systeme : linux x64, Node v22.19.0
- Base : dediee aux mesures, port 5001

## Resultat

**10/10 cas conformes** — REUSSI.
Reponses HTTP 500 evitables : **0**.
Serveur operationnel (GET / = 200) apres chaque cas : oui.

| Categorie | Route | Attendu | HTTP | Statut | Serveur OK apres | Message |
|---|---|---:|---:|---|---|---|
| Corps invalide (Zod) | `POST /api/auth/signup` | 400 | 400 | PASS | oui | Validation failed: email: Please enter a valid email. password: Password must be at least 6 characters |
| Corps invalide (Zod) | `POST /api/project` | 400 | 400 | PASS | oui | Validation failed: title: Title must be at least 3 characters. description: Description must be at least 10 characters. startDate: Invalid input: expected date, received Date. endDate: Invalid input: expected date, received Date. universitySupervisor: Invalid input: expected string, received undefined. companySupervisor: Invalid input: expected string, received undefined |
| Corps invalide (Zod — coherence des dates) | `POST /api/project` | 400 | 400 | PASS | oui | Validation failed: endDate: End date must be after start date |
| Identifiant inexistant | `GET /api/project/64b000000000000000000000` | 404 | 404 | PASS | oui | No project found with that ID. |
| Identifiant mal forme | `GET /api/project/pas-un-id` | 400 | 400 | PASS | oui | Validation failed: id: Invalid ID format |
| JSON incorrect | `POST /api/auth/signin` | 400 | 400 | PASS | oui | Unexpected end of JSON input |
| Identifiant mal forme | `GET /tasks/pas-un-id` | 400 | 400 | PASS | oui | Validation failed: id_task: Invalid ID format |
| Identifiant inexistant | `GET /tasks/64b000000000000000000000` | 404 | 404 | PASS | oui | Task not found |
| Corps invalide (Zod — statut) | `PATCH /tasks/64b000000000000000000000/status` | 400 | 400 | PASS | oui | Validation failed: status: Invalid option: expected one of "ToDo"\|"InProgress"\|"Standby"\|"Done" |
| Corps invalide (Mongoose, route sans Zod) | `POST /meetings` | 400 | 400 | PASS | oui | Validation failed: Path `title` is required.. Path `agenda` is required.. Path `datePlanned` is required. |

Les erreurs JWT sont exclues de REL-TF-01 (mesurees par SEC-A1).
Preuves brutes : `rel-tf-01-v1-provisoire-resultats.json`.
