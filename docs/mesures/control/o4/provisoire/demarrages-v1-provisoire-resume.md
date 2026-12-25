> **PROVISOIRE** — sortie de test O4/O5, hors docs/mesures/v1/, ne pas utiliser comme résultat V1 officiel.

# REL-MAT-02 — Taux de demarrage sous Linux — v1-provisoire

- Date : 2026-12-25T20:09:15+01:00
- Application : `/mnt/c/Users/oumay/OneDrive/Desktop/DevopsQualite/qualit--devOps` (commit `b98cc093f3ab0ac19a67e535d99fc6384959aac0`)
- Systeme : Linux 6.6.87.2-microsoft-standard-WSL2 x86_64 GNU/Linux
- Node : v22.19.0 — npm : 10.9.3
- Correctif : aucun (applique : non)
- Base MongoDB : base dediee sur `mongodb://127.0.0.1:27018/pfe_tracker_v1_mesure` (mot de passe masque)
- Succes = processus demarre, `GET /` = 200 et connexion MongoDB verifiee (`GET /health` = 200 ou journal).

## Resultat

| Tentatives reussies | Total | Taux |
|---:|---:|---:|
| 10 | 10 | 100.0 % |

Preuves par tentative : `demarrages-v1-provisoire-<n>.txt`.
Resultats bruts : `demarrages-v1-provisoire-resultats.json`.
