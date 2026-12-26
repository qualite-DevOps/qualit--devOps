# REL-MAT-02 — Taux de demarrage sous Linux — v1

- Date : 2026-12-26T18:06:48+01:00
- Application : `/mnt/c/Users/oumay/OneDrive/Desktop/DevopsQualite/v1-final` (commit `inconnu`)
- Systeme : Linux 6.6.87.2-microsoft-standard-WSL2 x86_64 GNU/Linux
- Node : v22.19.0 — npm : 10.9.3
- Correctif : aucun (applique : non)
- Base MongoDB : base dediee sur `mongodb://127.0.0.1:27018/pfe_tracker_v1_final_mesure3` (mot de passe masque)
- Succes = processus demarre, `GET /` = 200 et connexion MongoDB verifiee (`GET /health` = 200 ou journal).

## Resultat

| Tentatives reussies | Total | Taux |
|---:|---:|---:|
| 10 | 10 | 100.0 % |

Preuves par tentative : `demarrages-v1-<n>.txt`.
Resultats bruts : `demarrages-v1-resultats.json`.
