# O4 — Re-mesure officielle V1 sur `v1-final`

- Date : 2026-12-26T16:36:31+01:00
- Commit mesuré : `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557` (tag `v1-final`)
- Étiquette : `v1`
- Environnement : Linux 6.6.87.2-microsoft-standard-WSL2 x86_64 GNU/Linux ; Node v22.19.0 ; npm 10.9.3 ; k6 k6 v2.4.0 (commit/dd9395906d, go1.26.11, linux/amd64)
- Base : base MongoDB dédiée (mot de passe masqué)
- Port : 5001
- Application : `/mnt/c/Users/oumay/OneDrive/Desktop/DevopsQualite/v1-final` (worktree séparé, 0 fichier(s) modifié(s))
- Correctif : aucun (code V1 sans patch)

## Contenu

- REL-MAT-02 : `demarrages.sh`, 10 tentatives, sans patch.
- REL-MAT-01 et REL-TF-01 : `api-scenarios.mjs all`, sans patch.
- SC-01 à SC-07 : mêmes scénarios qu'en V0, code V1 sans patch.
- SC-RELANCE : redémarrage du serveur puis relecture des données (présenté à part).
- PERF-1 : `k6-campagne.sh` profil `load`, p95 sur les 5 endpoints du contrat.

Détail de l'environnement : `environnement-v1.txt`.
