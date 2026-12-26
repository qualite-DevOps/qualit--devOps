> **PROVISOIRE** — sortie de test O5, hors docs/mesures/v1/, ne pas utiliser comme résultat V1 officiel.

# O5 — Lead Time commit -> fusion et commit -> staging

- Date du calcul : 2026-12-25T19:02:58.441147Z
- Branche : `develop`
- Période : 2026-12-24 à 2026-12-25 (UTC, bornes incluses)
- Dépôt : `qualite-DevOps/qualit--devOps`
- Workflow CD : `cd.yml`

## Commit -> fusion (méthode V0)

Source : historique Git local. Délai = date de fusion moins date du plus ancien
commit de la branche fusionnée (`M^1..M^2`).

- Fusions avec délai : 11
- Médiane : 0.52
- Moyenne : 1.0
- Min / max : 0.06 / 4.7
- Part ≤ 24 h : 100.0

| Fusion | Date fusion | Premier commit | Délai (h) | Sujet |
|---|---|---|---:|---|
| e8c384f | 2026-12-25T18:19:20Z | 02cec1c | 0.64 | Merge pull request #58 from qualite-DevOps/docs/emna-control |
| c54de6c | 2026-12-25T18:03:01Z | dc67a71 | 2.56 | Merge pull request #57 from qualite-DevOps/feature/oumayma-control |
| 5d32a89 | 2026-12-25T16:34:53Z | 8faacc9 | 0.45 | Merge pull request #54 from qualite-DevOps/docs/emna-control |
| d913acd | 2026-12-24T22:38:24Z | 25a81f4 | 0.52 | Merge pull request #51 from qualite-DevOps/ci/mahran-quality-gate |
| 426f362 | 2026-12-24T21:07:10Z | 54a38c1 | 4.7 | Merge pull request #46 from qualite-DevOps/ci/mahran-quality-gate |
| 520a05a | 2026-12-24T15:09:06Z | f2ece5a | 0.67 | Merge pull request #43 from qualite-DevOps/refactor/mahran-complexity |
| 22331d8 | 2026-12-24T14:21:00Z | d985a85 | 0.97 | Merge pull request #42 from qualite-DevOps/refactor/mahran-validators |
| 9d5d05f | 2026-12-24T12:59:43Z | 48b0c96 | 0.1 | Merge pull request #41 from qualite-DevOps/feature/mahran-cd |
| 5075f19 | 2026-12-24T12:44:34Z | 16f1547 | 0.2 | Merge pull request #40 from qualite-DevOps/feature/mahran-cd |
| 5dad6bf | 2026-12-24T12:16:59Z | a7595fb | 0.1 | Merge pull request #38 from qualite-DevOps/feature/mahran-cd |
| 0f61e8e | 2026-12-24T11:49:32Z | 4b486a3 | 0.06 | Merge pull request #37 from qualite-DevOps/feature/mahran-cd |

## Commit -> staging (runs cd.yml réussis)

Source : GitHub Actions. Seuls les runs `completed` avec `conclusion = success`
sont retenus. Délai = date de fin du job staging moins date du commit déployé.

- Statut : calcule
- Runs réussis avec délai : 8
- Médiane : 0.07
- Moyenne : 0.07
- Min / max : 0.06 / 0.08
- Part ≤ 24 h : 100.0

| Run | SHA | Date commit | Fin staging | Source staging | Délai (h) | Titre |
|---|---|---|---|---|---:|---|
| 51831156245 | a2dad83 | 2026-12-25T18:43:47Z | 2026-12-25T18:48:18Z | fin du job staging (deploiement staging et smoke test) | 0.08 | Merge pull request #59 from qualite-DevOps/docs/oumayma-control-prepa… |
| 51828159196 | e8c384f | 2026-12-25T18:19:20Z | 2026-12-25T18:23:29Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #58 from qualite-DevOps/docs/emna-control |
| 51826153796 | c54de6c | 2026-12-25T18:03:01Z | 2026-12-25T18:07:19Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #57 from qualite-DevOps/feature/oumayma-control |
| 51815410058 | 5d32a89 | 2026-12-25T16:34:53Z | 2026-12-25T16:39:03Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #54 from qualite-DevOps/docs/emna-control |
| 51679755122 | d913acd | 2026-12-24T22:38:24Z | 2026-12-24T22:42:35Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #51 from qualite-DevOps/ci/mahran-quality-gate |
| 51667132572 | 426f362 | 2026-12-24T21:07:10Z | 2026-12-24T21:11:28Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #46 from qualite-DevOps/ci/mahran-quality-gate |
| 51611592225 | 520a05a | 2026-12-24T15:09:06Z | 2026-12-24T15:13:07Z | fin du job staging (deploiement staging et smoke test) | 0.07 | Merge pull request #43 from qualite-DevOps/refactor/mahran-complexity |
| 51603529513 | 22331d8 | 2026-12-24T14:21:00Z | 2026-12-24T14:24:22Z | fin du job staging (deploiement staging et smoke test) | 0.06 | Merge pull request #42 from qualite-DevOps/refactor/mahran-validators |

## Limite

Sortie provisoire de test, hors `docs/mesures/v1/`. Elle ne remplace pas
la mesure V1 officielle.
