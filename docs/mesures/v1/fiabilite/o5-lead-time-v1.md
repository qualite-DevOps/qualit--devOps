> **MESURE V1 OFFICIELLE** — sortie O5 dans `docs/mesures/v1/fiabilite/`.

# O5 — Lead Time commit -> fusion et commit -> staging

- Date du calcul : 2026-12-26T17:51:21.907828Z
- Branche : `main`
- Période : 2026-12-24 à 2026-12-26 (UTC, bornes incluses)
- Dépôt : `qualite-DevOps/qualit--devOps`
- Workflow CD : `cd.yml`

## Commit -> fusion (méthode V0)

Source : historique Git local. Délai = date de fusion moins date du plus ancien
commit de la branche fusionnée (`M^1..M^2`).

- Fusions avec délai : 4
- Médiane : 4.53
- Moyenne : 132.25
- Min / max : 0.09 / 519.84
- Part ≤ 24 h : 75.0

| Fusion | Date fusion | Premier commit | Délai (h) | Sujet |
|---|---|---|---:|---|
| e117b6b | 2026-12-26T16:52:08Z | 5af30db | 1.0 | Merge pull request #75 from qualite-DevOps/docs/oumayma-remesure-v1 |
| 9057cff | 2026-12-26T16:39:40Z | 91dbbfb | 0.09 | Merge pull request #74 from qualite-DevOps/fix/chemin-telechargement-rapports |
| aa99c48 | 2026-12-26T16:23:29Z | 5bf45c1 | 8.05 | Merge pull request #72 from qualite-DevOps/develop |
| 1c0ce8a | 2026-12-26T08:18:05Z | 8fdc78b | 519.84 | Merge pull request #65 from qualite-DevOps/develop |

## Commit -> staging (runs cd.yml réussis)

Source : GitHub Actions. Seuls les runs `completed` avec `conclusion = success`
sont retenus. Délai = date de fin du job staging moins date du commit déployé.

- Statut : calcule
- Runs réussis avec délai : 4
- Médiane : 0.07
- Moyenne : 0.07
- Min / max : 0.07 / 0.07
- Part ≤ 24 h : 100.0

| Run | SHA | Date commit | Fin staging | Source staging | Délai (h) | Titre |
|---|---|---|---|---|---:|---|
| 51978259689 | e117b6b | 2026-12-26T16:52:08Z | 2026-12-26T16:56:06Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #75 from qualite-DevOps/docs/oumayma-remesure-v1 |
| 51976752433 | 9057cff | 2026-12-26T16:39:40Z | 2026-12-26T16:44:01Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #74 from qualite-DevOps/fix/chemin-telechargement-… |
| 51974813790 | aa99c48 | 2026-12-26T16:23:29Z | 2026-12-26T16:27:58Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #72 from qualite-DevOps/develop |
| 51920755452 | 1c0ce8a | 2026-12-26T08:18:05Z | 2026-12-26T08:22:19Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #65 from qualite-DevOps/develop |

## Limite

Période courte : les valeurs ci-dessus décrivent uniquement la période demandée et ne sont pas généralisables à toute la phase V1.
