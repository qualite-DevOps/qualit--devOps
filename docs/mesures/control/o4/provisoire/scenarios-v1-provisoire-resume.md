> **PROVISOIRE** — sortie de test O4/O5, hors docs/mesures/v1/, ne pas utiliser comme résultat V1 officiel.

# Scenarios fonctionnels SC-01 a SC-07 — v1

- Date : 2026-12-25T19:09:35.586Z
- Version : v1 (commit `b98cc093f3ab0ac19a67e535d99fc6384959aac0`)
- Environnement : Node v22.19.0, linux x64, port 5001, base `base dediee aux mesures`
- Backend : code V1 sans patch

## Tableau des scenarios

| Scenario | Titre | Statut | Statut fonctionnel | Duree (ms) | Requetes | Incidents |
|---|---|---|---|---:|---:|---:|
| SC-01 | Connexion et projet | REUSSI | REUSSI | 497 | 8 | 0 |
| SC-02 | Sprints et user stories | REUSSI | REUSSI | 359 | 13 | 0 |
| SC-03 | Taches et historique | REUSSI | REUSSI | 377 | 16 | 0 |
| SC-04 | Tableau de bord | REUSSI | REUSSI | 348 | 13 | 0 |
| SC-05 | Projets de l'encadrant | REUSSI | REUSSI | 427 | 11 | 0 |
| SC-06 | Rapports | REUSSI | REUSSI | 547 | 15 | 0 |
| SC-07 | Validations | REUSSI | REUSSI | 414 | 15 | 0 |
| SC-RELANCE | Redemarrage et relecture des donnees | REUSSI | REUSSI | 841 | 15 | 0 |

## Synthese des indicateurs

- **REL-MAT-01** (sur ces scenarios) : **8/8** scenarios reussis ; **161/161** etapes conformes ; 106 requetes HTTP.
- **UTI-1** : **100 %** (8/8). Taux fonctionnel (hors anomalie de securite) : 100 % (8/8).
- **UTI-2** : duree moyenne **476 ms** et **13.25 requetes** par scenario reussi (8 scenario(s)).
- **UTI-4** : **0** perte(s) de donnees observee(s) et **0** acces non autorise(s) observe(s) pendant les scenarios.

## Anomalies et incidents

Aucune anomalie sur les scenarios executes.
## UTI-4 — pertes et acces non autorises

- Pertes de donnees : aucune (toutes les relectures sont identiques).
- Acces non autorises : aucun observe.

## Indicateurs non mesurables — v1

- **UTI-3 (SUS)** : Aucun staging et aucun participant dans cette campagne : le questionnaire SUS n'a pas ete administre.
- **UTI-5 (>= 5 participants)** : Aucun participant recrute dans cette campagne ; la mesure exige un environnement de staging et des utilisateurs reels.

## Limites

- Mesure locale, base MongoDB dediee, un seul serveur, aucun trafic concurrent.
- Donnees fictives et comptes temporaires propres a cette execution.
- Les scenarios SC-01 a SC-07 ne redemarrent pas le serveur ; le scenario SC-RELANCE teste le redemarrage et la relecture des donnees.
- Les codes 5xx et les acces non autorises sont des constats, sans seuil ; SEC-C1 reste mesure par Emna.
- Un scenario dont un test constate un defaut est marque ANOMALIE et ne compte pas comme succes.
- Une seule execution : la variance des durees n'est pas mesuree.

