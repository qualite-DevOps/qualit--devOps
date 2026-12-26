## Maintenabilité et DORA — Bilan V1 (M7)

| Métrique | V0 | V1 (`v1-final`) | Cible | Verdict | Explication | Preuve |
| --- | --- | --- | --- | --- | --- | --- |
| CCN maximale | 19 | 12 | ≤ 15 | **OK** | Les fonctions les plus complexes ont été découpées pour repasser nettement sous le seuil bloquant de 15 (`ccn>15=0`). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Fonctions > 50 NLOC | à relire dans `lizard.csv` V0 | 3 / 153 (98,04 % ≤ 50 NLOC) | ≥ 90 % à ≤ 50 NLOC | **OK** | Seules 3 fonctions sur 153 dépassent 50 lignes de code non commentées, dépassant largement la cible des 90 %. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Longueur maximale | 352 lignes | 68 lignes | à rapporter | **Info** | L'extraction des gabarits et le découpage des contrôleurs ont réduit la fonction la plus longue de 352 à 68 lignes (`len>50=5`). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Duplication JS (jscpd) | 1,64 % | 1,27 % *(à confirmer dans le rapport jscpd)* | ≤ 3 % | **OK** | La mutualisation des validateurs et middlewares maintient la duplication bien sous le seuil de 3 %. | `docs/mesures/v1/maintenabilite/mesures-v1/jscpd-report.json` |
| MOD-4 | 4 | 1 *(provisoire, à confirmer)* | 1 | **OK** | Les modules ont été réorganisés pour atteindre l'objectif structurel. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Cycles | 0 | 0 | 0 | **OK** | Aucune dépendance circulaire n'a été introduite entre V0 et V1 (50 modules analysés). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Fan-out moyen / max | 1,91 / 11 | 2,12 / 13 (`app.js`) | à rapporter | **Info** | Le couplage sortant évolue légèrement suite à l'extraction des helpers partagés et au routage centralisé dans `app.js`. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Fan-in max | 11 | 12 (`utils/appError.js`) | à rapporter | **Info** | Le fan-in max augmente légèrement avec la réutilisation généralisée du gestionnaire d'erreurs `utils/appError.js`. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Classes / DIT | 1 / 1 (sans `Object`) | 1 classe / DIT 1 | à rapporter | **Info** | **Convention retenue : sans `Object`** (DIT = 1, aligné sur l'analyse V0 ; équivaut à 2 en incluant `Object` comme dans le contrat). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Dette technique | 201 min, note A | 0 min (`sqale_index=0`, ratio 0.0 %), note A (`sqale_rating=1.0`) | ≤ 100 min, note A | **OK** | La dette technique SonarQube a été réduite à 0 minute sur `v1-final` avec la note A. | `docs/mesures/v1/maintenabilite/mesures-v1/sonar/sonar-mesures.json` |
| Smells | 67 | 0 (0 bloquant, 0 critique, 0 bug, 0 vulnérabilité) | < 67, 0 bloquant/critique | **OK** | Aucun code smell ni violation bloquante/critique n'est relevé par SonarQube sur `v1-final`. | `docs/mesures/v1/maintenabilite/mesures-v1/sonar/sonar-mesures.json` |
| Complexité cognitive | absente | 0 fonction > 15 (`total=0`, `effortTotal=0`) | aucune fonction > 15 | **OK** | Aucune issue de complexité cognitive supérieure à 15 n'est remontée par SonarQube. | `docs/mesures/v1/maintenabilite/mesures-v1/sonar/sonar-cognitive.json` |
| MTTR | N/A | N/A : aucun incident daté | N/A justifié | **N/A** | Aucun incident bloquant réel n'a été enregistré en staging (le run CD `51920755452` sur `main` est `success`). | `docs/dora/journal.md` |

*Écart méthodologique V0 vs V1 :* le script `scripts/mesures/m5-maintenabilite.sh` exclut `docs`, `tests`, `scripts` et `infra`, qui étaient absents de la base V0.
