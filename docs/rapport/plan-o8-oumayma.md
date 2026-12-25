# Plan O8 — Parties 9.3, 9.5, 9.8 et 9.9 du rapport de Control

**Responsable :** Oumayma Jouini
**Date :** 25/12/2026
**Statut :** plan de rédaction ; ne contient aucune valeur nouvelle

> **Information manquante.** Les intitulés officiels des parties 9.3, 9.5, 9.8 et 9.9 ne figurent pas dans le dépôt. Les titres ci-dessous sont des libellés de travail, à confirmer avant rédaction. Chaque point indique la preuve à citer avec son chemin dans le dépôt.

## Partie 9.3 — Fiabilité (libellé à confirmer)

| Point à rédiger | Contenu prévu | Preuve à citer |
|---|---|---|
| Définition des indicateurs et des seuils | REL-MAT-01, REL-MAT-02, REL-SQ-01, REL-AV-01, REL-TF-01, REL-RC-01, PERF-1 ; seuils marqués « proposé † Oumayma » | `docs/contrat-qualite.md` §4.2 |
| Plan de tests et limites | Vérifications M1 à M7, environnement de mesure, distinction V0 / branche de travail / V1 | `docs/fiabilite/plan-tests.md` |
| Mesures V0 de référence | 0/10 démarrages sans patch, 10/10 avec patch ; REL-MAT-01 7/8 scénarios valides ; REL-TF-01 10/10 ; PERF-1 k6 profil `load` ; anomalies et limites | `docs/mesures/v0/fiabilite/rapport-o1-v0.md` ; preuves brutes `docs/mesures/v0/fiabilite/demarrages-v0-sans-patch-resultats.json`, `demarrages-v0-avec-patch-resultats.json`, `rel-mat-01-v0-resultats.json`, `rel-tf-01-v0-resultats.json`, `k6-v0-20261225-162001-load.json` |
| Fiabilité statique | 0 bug, note A SonarQube ; 3 hotspots non examinés (périmètre Sécurité) | `docs/mesures/v0/fiabilite/rel-sq-01-sonar-v0.md` ; `docs/mesures/v0/securite/sonar-summary-v0.json` |
| Scénarios SC-01 à SC-07 en V0 | 6/7 réussis, 135/136 étapes, anomalie SC-04 (`totalTasks = 0`), 0 perte de données | `docs/mesures/v0/fiabilite/scenarios-v0-resume.md` ; `docs/mesures/v0/fiabilite/scenarios-v0-resultats.json` |
| Correction SC-04 | Commits `715653a`, `f99a280` ; PR #57 (`c54de6c`) ; test et correctif | `docs/rapport/control-oumayma.md` §9.7 ; `tests/integration/sc-04-tableau-de-bord.test.js` |
| Tests d'intégration de fiabilité | REL-MAT-01 avec redémarrage réel ; REL-TF-01 (10 cas) ; SC-04 | `tests/integration/rel-mat-01.test.js` ; `tests/integration/rel-tf-01.test.js` ; `tests/integration/sc-04-tableau-de-bord.test.js` |
| Scripts réutilisables | Démarrages, scénarios API, k6, re-mesure V1 | `scripts/mesures/demarrages.sh` ; `scripts/mesures/api-scenarios.mjs` ; `scripts/mesures/k6-campagne.sh` ; `scripts/mesures/o4-remesure-v1.sh` ; `infra/measure/k6/perf.js` |
| Re-mesure V1 provisoire | Résultats de test marqués `PROVISOIRE`, hors `docs/mesures/v1/` ; à ne pas présenter comme résultat V1 | `docs/mesures/control/o4/provisoire/LISEZMOI.md` ; `docs/mesures/control/o4/provisoire/scenarios-v1-provisoire-resume.md` ; `docs/mesures/control/o4/provisoire/demarrages-v1-provisoire-resume.md` |
| Valeur V1 finale | **À mesurer** : le tag `v1-final` n'existe pas | `docs/contrat-qualite.md` §5 ; `docs/tableau-de-bord.md` (section « Lignes d'Oumayma ») |

## Partie 9.5 — Qualité en utilisation (libellé à confirmer)

| Point à rédiger | Contenu prévu | Preuve à citer |
|---|---|---|
| Définition des UTI et des seuils | UTI-1 ≥ 90 % ; UTI-2 ≤ valeur V0 ; UTI-3 SUS ≥ 68 et clarté ≥ 4/5 ; UTI-4 = 0 ; UTI-5 ≥ 5 participants et 3 profils | `docs/contrat-qualite.md` §5 |
| Protocole O6 | Définitions corrigées UTI-1 et UTI-2, règle de comptage des requêtes (connexion comptée, requêtes en erreur comptées, même règle pour tous) | `docs/mesures/control/o6/protocole-o6.md` |
| Protocole source | Scénarios SC-01 à SC-07, profils, déroulement, fiche de collecte, SUS | `docs/qualite-utilisation/protocole.md` |
| Suivi des scénarios sans interface | Pas d'interface utilisateur ; Swagger UI `/api-docs` avec jeton JWT ; Postman (collection existante limitée à 5 requêtes de fiabilité) | `docs/mesures/control/o6/protocole-o6.md` §3 ; `swagger.js` ; `app.js` ; `tests/api/fiabilite.postman_collection.json` |
| Questionnaire SUS et grille | Questionnaire SUS de 10 affirmations ; fiche de collecte vide ; simulation SUS à ne pas présenter comme résultat réel | `docs/qualite-utilisation/protocole.md` §6.3 et §8.1 ; `docs/mesures/protocoles/qualite-utilisation/sus/collecte-taches.csv` ; `docs/mesures/protocoles/qualite-utilisation/sus/sus-simulation-resultats.csv` |
| Limites d'interprétation | Tests automatisés ≠ expérience utilisateur ; SUS mesure surtout la documentation et les messages d'erreur | `docs/fiabilite/plan-tests.md` §4.1 ; `docs/contrat-qualite.md` §5 |
| Valeurs V0 et V1 | **À mesurer** : aucune session réelle réalisée ; UTI-2 V0 à décider par l'équipe | `docs/contrat-qualite.md` §5 ; `docs/mesures/control/o6/protocole-o6.md` |

## Partie 9.8 — Tableau de bord et Lead Time (libellé à confirmer)

| Point à rédiger | Contenu prévu | Preuve à citer |
|---|---|---|
| Tableau de bord | Lignes fiabilité, Lead Time et utilisabilité ; colonne V1 « à mesurer » ; lignes sécurité/DORA-DF/CFR d'Emna conservées | `docs/tableau-de-bord.md` |
| Règle de mesure | Référence figée, mêmes outils, preuve brute, aucune valeur inventée | `docs/contrat-qualite.md` §8.2 |
| DORA-LT V0 (dépôt d'origine) | 23 fusions ; médiane 0,04 h ; moyenne 60,23 h ; maximum 928,08 h ; part ≤ 24 h 87,0 % ; faible volume | `docs/mesures/v0/fiabilite/lead-time-origine-resultats.json` ; `docs/mesures/v0/fiabilite/rapport-o1-v0.md` §7 |
| DORA-LT commit → staging en V0 | **Non mesurable** : aucun staging en V0, ni CI ni CD, aucun déploiement tracé | `docs/contrat-qualite.md` §1 et §7 ; `docs/mesures/v0/dora/rapport-dora-v0.md` |
| DORA-LT commit → staging en V1 | **À mesurer** ; script de calcul prêt ; sorties O5 provisoires hors `docs/mesures/v1/` | `scripts/mesures/o5-lead-time.py` ; `docs/mesures/control/o5/provisoire/o5-lead-time-provisoire.md` ; `docs/contrat-qualite.md` §7 |
| Rapport DORA V1 | Registre des déploiements absent ; DF et CFR non calculables ; outillage CD présent | `docs/mesures/v1/dora/rapport-dora-v1.md` |

## Partie 9.9 — Bilan et validation de la phase Control (libellé à confirmer)

| Point à rédiger | Contenu prévu | Preuve à citer |
|---|---|---|
| Ce qui existe | Supervision (§9.6), procédure de régression (§9.7), scripts O4/O5, tableau de bord, protocole O6 | `docs/rapport/control-oumayma.md` ; `docs/tableau-de-bord.md` ; `docs/mesures/control/o6/protocole-o6.md` |
| Ce qui reste à faire | Tag `v1-final`, mesures V1 officielles, sessions réelles UTI, registre des déploiements, supervision continue, journalisation centralisée, tableau de bord automatique, sauvegarde MongoDB, staging persistant | `docs/rapport/control-oumayma.md` §9.6.6 ; `docs/contrat-qualite.md` §10 ; `README.md` (section supervision) |
| Validation du contrat | Seuils marqués † à confirmer (D2) ; cases de validation §11 non cochées | `docs/contrat-qualite.md` §10 et §11 |
| Limites connues | Sorties provisoires non assimilées à V1 ; valeur V0 UTI-2 à décider ; absence d'interface utilisateur | `docs/mesures/control/o4/provisoire/LISEZMOI.md` ; `docs/mesures/control/o6/protocole-o6.md` ; `docs/mesures/control/o5/provisoire/o5-lead-time-provisoire.md` |
| Traçabilité IA | Actions O1 à O8 consignées | `docs/IA.md` |
| Validation par un pair | Relecture par Mahran selon la rotation ; à consigner dans la PR | `CONTRIBUTING.md` ; `docs/organisation-suivi.md` |
