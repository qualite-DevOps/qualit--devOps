# Scenarios fonctionnels SC-01 a SC-07 — v1

- Date : 2026-12-26T15:37:10.761Z
- Version : v1 (commit `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557`)
- Environnement : Node v22.19.0, linux x64, port 5001, base `base dediee aux mesures`
- Backend : code V1 sans patch

## Tableau des scenarios SC-01 a SC-07

| Scenario | Titre | Statut | Statut fonctionnel | Duree (ms) | Requetes | Incidents |
|---|---|---|---|---:|---:|---:|
| SC-01 | Connexion et projet | REUSSI | REUSSI | 957 | 8 | 0 |
| SC-02 | Sprints et user stories | REUSSI | REUSSI | 658 | 13 | 0 |
| SC-03 | Taches et historique | REUSSI | REUSSI | 724 | 16 | 0 |
| SC-04 | Tableau de bord | REUSSI | REUSSI | 658 | 13 | 0 |
| SC-05 | Projets de l'encadrant | REUSSI | REUSSI | 821 | 11 | 0 |
| SC-06 | Rapports | ECHOUE | ECHOUE | 645 | 9 | 1 |
| SC-07 | Validations | REUSSI | REUSSI | 704 | 15 | 0 |

## SC-RELANCE — presenté à part (ajout V1, hors SC-01 a SC-07)

| Scenario | Titre | Statut | Statut fonctionnel | Duree (ms) | Requetes | Etapes | Incidents |
|---|---|---|---|---:|---:|---:|---:|
| SC-RELANCE | Redemarrage et relecture des donnees | REUSSI | REUSSI | 1612 | 15 | 25/25 | 0 |

## Synthese des indicateurs

- **REL-MAT-01** (sur ces scenarios) : **6/7** scenarios reussis ; **125/126** etapes conformes ; 85 requetes HTTP.
- **UTI-1** : **85.7 %** (6/7). Taux fonctionnel (hors anomalie de securite) : 85.7 % (6/7).
- **UTI-2** : duree moyenne **754 ms** et **12.67 requetes** par scenario reussi (6 scenario(s)).
- **UTI-4** : **0** perte(s) de donnees observee(s) et **0** acces non autorise(s) observe(s) pendant les scenarios.

## Anomalies et incidents

### SC-06 — Rapports : ECHOUE

- GET /reports/download/:id (etudiant) : HTTP 404 (attendu 200) — Fichier introuvable sur le serveur

### SC-RELANCE — presenté à part : REUSSI

- Aucun incident.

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

