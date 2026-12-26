# O4 — Re-mesure officielle V1

- Date : 2026-12-26T18:06:24+01:00
- Commit mesuré : `9057cffa8730d1d0682d80187c77799e2b22423a` (dernier commit de `origin/main`, correctif SC-06 inclus)
- Tag `v1-final` : pointe sur `9057cff` après la campagne. Au début de la mesure, il pointait encore sur `1c0ce8a` sur origin ; il n'a été ni déplacé ni recréé par cette campagne.
- Étiquette : `v1`
- Environnement : Linux 6.6.87.2-microsoft-standard-WSL2 x86_64 GNU/Linux ; Node v22.19.0 ; npm 10.9.3 ; k6 v2.4.0 (commit/dd9395906d, go1.26.11, linux/amd64)
- Base : base MongoDB dédiée `pfe_tracker_v1_final_mesure3` (mot de passe masqué)
- Port : 5001
- Application : `/mnt/c/Users/oumay/OneDrive/Desktop/DevopsQualite/v1-final` (worktree séparé sur `9057cff`, 0 fichier modifié, `npm ci` exécuté sans patch)
- Correctif : aucun (code V1 sans patch)

## Contenu

- REL-MAT-02 : `demarrages.sh`, 10 tentatives, sans patch.
- REL-MAT-01 et REL-TF-01 : `api-scenarios.mjs all`, sans patch.
- SC-01 à SC-07 : mêmes scénarios qu'en V0, code V1 sans patch, SC-06 réussi.
- SC-RELANCE : redémarrage du serveur puis relecture des données (présenté à part).
- PERF-1 : k6 `load` lancé V0 puis V1 à la suite sur le même PC, avec une base neuve par version (`k6-v0-20261226-181859-*`, `k6-v1-20261226-181859-*`).
- Un passage V1 k6 supplémentaire, lancé par le script O4 seul, est conservé dans `k6-v1-20261226-180741-*` ; il n'est pas retenu comme référence PERF-1.
- O5 : `o5-lead-time-v1.json` et `o5-lead-time-v1.md`, Lead Time commit → fusion et commit → staging sur `main` du 2026-12-24 au 2026-12-26.

## Archive

Les résultats de la mesure précédente sur `v1-final` = `1c0ce8a` sont archivés sans modification dans `../fiabilite-1c0ce8a/` (voir `ARCHIVE-1c0ce8a.md`).

Détail de l'environnement : `environnement-v1.txt`.
Rapport complet : `rapport-o4-v1.md`.
