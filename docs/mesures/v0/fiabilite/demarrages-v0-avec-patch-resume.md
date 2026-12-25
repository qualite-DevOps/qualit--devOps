# REL-MAT-02 — Taux de demarrage sous Linux — v0-avec-patch

- Date : 2026-12-25T16:14:32+01:00
- Application : `/home/oumay/mesures-o1/pfe-v0` (commit `df92883b4dcda14fa0e98e04ef31ef2eedebcd87`)
- Systeme : Linux 6.6.87.2-microsoft-standard-WSL2 x86_64 GNU/Linux
- Node : v22.19.0 — npm : 10.9.3
- Correctif : /mnt/c/Users/oumay/OneDrive/Desktop/DevopsQualite/qualit--devOps/docs/mesures/v0/patch-demarrage-casse-sprint.patch (applique : oui)
- Base MongoDB : base dediee sur `mongodb://127.0.0.1:27018/pfe_tracker_v0_measure` (mot de passe masque)
- Succes = processus demarre, `GET /` = 200 et connexion MongoDB verifiee (`GET /health` = 200 ou journal).

## Resultat

| Tentatives reussies | Total | Taux |
|---:|---:|---:|
| 10 | 10 | 100.0 % |

Preuves par tentative : `demarrages-v0-avec-patch-<n>.txt`.
Resultats bruts : `demarrages-v0-avec-patch-resultats.json`.
