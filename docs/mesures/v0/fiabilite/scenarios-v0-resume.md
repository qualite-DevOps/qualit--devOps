# Scenarios fonctionnels SC-01 a SC-07 — V0

- Date : 2026-12-25T15:50:57.725Z
- Version : v0-baseline (commit `df92883b4dcda14fa0e98e04ef31ef2eedebcd87`)
- Environnement : Node v22.19.0, linux x64, port 5001, base `pfe_tracker_v0_measure`
- Backend : code V0 avec correctif d'import (`utils/report.js` : `models/Sprint.js`)

## Tableau des scenarios

| Scenario | Titre | Statut | Statut fonctionnel | Duree (ms) | Requetes | Incidents |
|---|---|---|---|---:|---:|---:|
| SC-01 | Connexion et projet | REUSSI | REUSSI | 367 | 10 | 0 |
| SC-02 | Sprints et user stories | REUSSI | REUSSI | 365 | 15 | 0 |
| SC-03 | Taches et historique | REUSSI | REUSSI | 375 | 18 | 0 |
| SC-04 | Tableau de bord | ANOMALIE | ANOMALIE | 376 | 15 | 1 |
| SC-05 | Projets de l'encadrant | REUSSI | REUSSI | 475 | 14 | 0 |
| SC-06 | Rapports | REUSSI | REUSSI | 528 | 18 | 0 |
| SC-07 | Validations | REUSSI | REUSSI | 373 | 17 | 0 |

## Synthese des indicateurs

- **REL-MAT-01** (sur ces scenarios) : **6/7** scenarios reussis ; **135/136** etapes conformes ; 107 requetes HTTP.
- **UTI-1** : **85.7 %** (6/7). Taux fonctionnel (hors anomalie de securite) : 85.7 % (6/7).
- **UTI-2** : duree moyenne **414 ms** et **15.33 requetes** par scenario reussi (6 scenario(s)).
- **UTI-4** : **0** perte(s) de donnees observee(s) et **0** acces non autorise(s) observe(s) pendant les scenarios.

## Anomalies et incidents

### SC-04 — Tableau de bord : ANOMALIE

- Tableau de bord etudiant : la tache creee est comptee : totalTasks = 0 alors qu'une tache Done a ete creee.

## UTI-4 — pertes et acces non autorises

- Pertes de donnees : aucune (toutes les relectures sont identiques).
- Acces non autorises : aucun observe.

## Indicateurs non mesurables en V0

- **UTI-3 (SUS)** : Aucun staging et aucun participant en V0 : le questionnaire SUS n'a pas ete administre.
- **UTI-5 (>= 5 participants)** : Aucun participant n'a ete recrute en V0 ; la mesure exige un environnement de staging et des utilisateurs reels.

## Limites

- Mesure locale, base MongoDB dediee, un seul serveur, aucun trafic concurrent.
- Donnees fictives et comptes temporaires propres a cette execution.
- Les scenarios ne redemarrent pas le serveur : la persistance apres redemarrage reste mesuree par REL-MAT-01.
- Les codes 5xx et les acces non autorises sont des constats, sans seuil ; SEC-C1 reste mesure par Emna.
- Un scenario dont un test constate un defaut est marque ANOMALIE et ne compte pas comme succes.
- Une seule execution : la variance des durees n'est pas mesuree.

