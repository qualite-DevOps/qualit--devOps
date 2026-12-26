### Action P10 — Conteneurisation (`feature/mahran-docker`)
- **Outils utilisés** : assistant IA (rédaction guidée des fichiers Docker/Compose et documentation) + Docker Desktop / PowerShell.
- **Ce qui a été conservé** : architecture multi-stage sur `node:22-alpine` (`deps` avec `npm ci --omit=dev` puis `runtime`), exécution sous l'utilisateur non-root `node`, service `mongo:7` avec volume nommé `mongo-data` et healthcheck `mongosh`, variables obligatoires `${VAR:?...}` sans mot de passe par défaut, et conservation de `infra/docker/Dockerfile.naive` pour la mesure comparative.
- **Ce qui a été adapté au code réel** : port `5000` au lieu de `3000` (`server.js`), variable `DATABASE_URL` au lieu de `MONGO_URI`, `WORKDIR /app/app` avec création/permissions de `/app/storage/reports` et `/app/app/storage/uploads` pour `utils/report.js` et `multer`, et `HEALTHCHECK` temporaire sur `/` en attendant `/health` (`P13`).
- **Ce qui a été rejeté** : `.env` reste exclu du dépôt.
- **Vérification** : chaque instruction du `Dockerfile`, de `.dockerignore`, de `compose.yaml` et de `.env.example` a été relue et validée par build d'image, démarrage de la stack et test de persistance.

### Action P04 — Workflow Git et collaboration (`feature/mahran-git-workflow`)
- **Outils utilisés** : assistant IA (rédaction des modèles/conventions et aide à l'organisation) + Git / GitHub / PowerShell.
- **Ce qui a été conservé** : structure des branches (`main`, `develop`, branches par action), convention de commits avec portée et identifiant `(Pxx)`, rotation des relecteurs (Emna relit Mahran, Mahran relit Oumayma, Oumayma relit Emna) et déplacement des fichiers documentaires vers `docs/`.
- **Ce qui a été adapté au contexte réel** : prise en compte de la disponibilité d'Emna pour l'activation des Rulesets sur `main` et `develop` (en évitant d'ajouter les checks requis avant le premier run vert), et réalisation immédiate des fichiers/actions ne nécessitant pas les droits admin.
- **Ce qui a été rejeté / reporté** : les règles de protection GitHub nécessitant les droits d'administration sont reportées jusqu'à la configuration avec Emna, et les éléments non encore réalisés sont suivis séparément.
- **Vérification** : chaque fichier créé ou déplacé (`pull_request_template.md`, `CONTRIBUTING.md`, `commitlint.config.js`, `docs/`) a été relu, vérifié et testé avant commit.

### Action P05 — Pipeline d'intégration continue en stages (`feature/mahran-ci-pipeline`)
- **Outils utilisés** : assistant IA (structuration du workflow et diagnostic des étapes CI) + GitHub Actions / Git / PowerShell.
- **Ce qui a été conservé** : organisation du pipeline en stages avec dépendances explicites (`needs`), déclencheurs sur `push` (`develop`, `main`) et `pull_request` (ainsi que `workflow_call`), publication d'artefacts et preuve de défaillance sur test cassé (`test/ci-rouge-demo` fermée sans fusion).
- **Ce qui a été adapté au contexte réel** : ajustement des commandes/tests et de la séquence de validation selon l'état réel des branches et des tests présents sur le dépôt, conservation d'URLs distinctes pour le run rouge et le run vert, et relevé de la durée du pipeline dans le journal DORA (`docs/dora/journal.md`).
- **Ce qui a été rejeté / corrigé** : la tentative initiale d'ouverture de PR sans modification effective (`nothing to compare`) a été corrigée en ciblant un fichier de test existant et une base pertinente pour obtenir un véritable run rouge de démonstration.
- **Vérification** : le graphe des jobs, les logs des runs rouge et vert, les artefacts téléchargeables et la durée d'exécution ont été vérifiés et archivés.

### Action O1 — Mesures V0 de fiabilité et scripts réutilisables (`feature/oumayma-control-o1-o3`)
- **Outils utilisés** : assistant IA (rédaction des scripts de mesure, comparaison avec la campagne antérieure et documentation) + WSL2 Ubuntu 24.04, Node 22.19.0, Docker Desktop, `mongo:7` (volume `pfe-mesures-mongo-data`), k6 v2.4.0, Python 3.12.
- **Ce qui a été conservé** : scripts `scripts/mesures/` (démarrages, scénarios API, k6, lead time), `infra/measure/k6/perf.js`, patch d'import repris de `feature/oumayma-measure-v0`, worktree `v0-baseline` hors OneDrive, correctif appliqué uniquement dans une copie temporaire, masquage des jetons JWT dans les preuves, référence V0 unique documentée dans `docs/mesures/v0/fiabilite/rapport-o1-v0.md`.
- **Ce qui a été adapté au contexte réel** : critère de démarrage avec connexion MongoDB vérifiée, correction du délai de redémarrage (attente de `signalCode` en plus de `exitCode`), profil k6 `load` seulement, comparaison des écarts avec la campagne non fusionnée du 2026-12-06.
- **Ce qui a été rejeté** : modifier `v0-baseline`, archiver des jetons ou mots de passe, mélanger les valeurs O1 avec celles de `feature/oumayma-measure-v0`, pousser ou fusionner sans accord.
- **Vérification** : campagnes exécutées sous WSL2 (0/10 puis 10/10 démarrages, 14/14 REL-MAT-01, 10/10 REL-TF-01, k6 `load`), recherche de motifs de secrets dans le commit `7e8f9ce` (aucun résultat), documentation de la comparaison et des 10 cas REL-TF-01. Complément : rejeu de SC-01 à SC-07 sur `v0-baseline` + patch (6/7, 135/136 étapes, anomalie SC-04 comptée dans REL-MAT-01) ; profil k6 `sequential` non rejoué car non exigé par le contrat.

### Action O2 — Santé et smoke test (`feature/oumayma-control-o1-o3`)
- **Outils utilisés** : assistant IA (rédaction du script de smoke test et du rapport O2) + WSL2 Ubuntu 24.04, Node 22.19.0, Docker Desktop, conteneur `mongo:7`.
- **Ce qui a été conservé** : script `scripts/smoke-test.sh` (URL de `/health` en paramètre, plusieurs tentatives, codes de sortie 0/1/2, `curl` uniquement) et preuves brutes `docs/mesures/control/o2/health-*.txt` et `smoke-test-*.txt`.
- **Ce qui a été adapté au contexte réel** : vérification de `/health` sur une vraie base avec arrêt puis redémarrage du conteneur MongoDB, test du script en succès, en 503, en URL injoignable et sans URL, ligne d'appel fournie pour `deploy.sh` sans modifier le CD.
- **Ce qui a été rejeté** : créer `deploy.sh`, modifier le workflow CD, archiver un jeton ou un secret, pousser sans accord.
- **Vérification** : sorties brutes archivées (200 `{"status":"ok"}`, 503 `{"status":"unavailable"}`, code de sortie 0 puis 1 puis 1 puis 2), rapport `docs/mesures/control/o2/rapport-o2.md`.

### Action O3 — Tests et couverture (`feature/oumayma-control-o1-o3`)
- **Outils utilisés** : assistant IA (rédaction des tests d'intégration REL-MAT-01, REL-TF-01, SC-04, rapport de couverture et job CI c8) + Jest 30, Supertest, c8 12.0.0, Node v22.19.0, MongoDB local `mongo:7`.
- **Ce qui a été conservé** : mesure c8 `--all` sur tout le code applicatif avant et après ajout, tests REL-MAT-01 (dont redémarrage réel du serveur) et REL-TF-01 (10 cas), test SC-04 qui expose le défaut `totalTasks = 0` sans être sauté, seuils `--lines 60 --branches 50` sans exclusion ajoutée, job CI `couverture-c8` bloquant avec publication `lcov.info` dans un commit séparé.
- **Ce qui a été adapté au contexte réel** : encadrants provisionnés en base dans les tests (l'API refuse l'auto-attribution, SEC-A2), base MongoDB dédiée par suite, `--runInBand` pour une capture c8 stable.
- **Ce qui a été rejeté** : baisser les seuils, exclure des fichiers pour atteindre la cible, sauter le test SC-04, corriger le code du tableau de bord sur cette branche, pousser sans accord.
- **Vérification** : couverture avant 83,78 % lignes / 86,04 % branches, après 87,78 % lignes / 82,54 % branches ; REL-MAT-01 et REL-TF-01 réussis ; SC-04 échoue sur `totalTasks = 0` ; rapport `docs/mesures/control/o3/rapport-o3.md`.

### Action O7 — Supervision et procédure de régression (`docs/oumayma-control-preparation`)
- **Outils utilisés** : assistant IA (rédaction des sections 9.6 et 9.7 et de la section README) + lecture de `.github/workflows/cd.yml`, `.github/workflows/ci.yml`, `scripts/deploy.sh`, `scripts/smoke-test.sh`, `docs/contrat-qualite.md` et des preuves O1/O2/O3.
- **Ce qui a été conservé** : description des éléments réellement présents (route `/health`, smoke test, déploiement staging, retour arrière de `deploy.sh`, collecte des journaux, CI bloquante) et exemple réel SC-04 avec ses commits `715653a`, `f99a280` et la PR #57 (`c54de6c`).
- **Ce qui a été rejeté** : inventer des chiffres, décrire un outil ou une procédure absents du dépôt, modifier les preuves V0, le test SC-04 ou les workflows, faire un `git add`, un commit ou un push.
- **Vérification** : relecture des fichiers sources cités ; les éléments absents sont marqués « à faire » dans `docs/rapport/control-oumayma.md` et dans `README.md`.

### Action O4 — Re-mesure V1 avec redémarrage et relecture (`docs/oumayma-control-preparation`)
- **Outils utilisés** : assistant IA (rédaction du script `o4-remesure-v1.sh`, adaptation des scénarios V1 et marquage provisoire) + WSL2 Ubuntu 24.04, Node v22.19.0, MongoDB local `mongo:7` (port 27018), scripts V0 `demarrages.sh`, `api-scenarios.mjs`, `scenarios-v0.test.js`.
- **Ce qui a été conservé** : mêmes scripts et mêmes scénarios qu'en V0 (REL-MAT-02 sur 10 démarrages, REL-MAT-01, REL-TF-01, SC-01 à SC-07) appliqués au code V1 sans patch, plus `SC-RELANCE` (redémarrage puis relecture des données), sorties marquées `PROVISOIRE` dans `docs/mesures/control/o4/provisoire/`.
- **Ce qui a été adapté au contexte réel** : provisionnement direct des encadrants en base pour V1 (l'API refuse l'auto-attribution des rôles, SEC-A2), scripts paramétrés par `MEASURE_LABEL`, `MEASURE_RESTART` et `MEASURE_PROVISION_SUPERVISORS=db` sans changer le comportement V0 par défaut.
- **Ce qui a été rejeté** : écrire des sorties dans `docs/mesures/v1/`, présenter les sorties de test comme une mesure V1 officielle, inventer des chiffres, faire un `git add`, un commit ou un push.
- **Vérification** : exécution complète de `o4-remesure-v1.sh` sous WSL (code de sortie 0) ; sorties provisoires dans `docs/mesures/control/o4/provisoire/`.

### Action O5 — Lead Time commit vers fusion et commit vers staging (`docs/oumayma-control-preparation`)
- **Outils utilisés** : assistant IA (rédaction du script `o5-lead-time.py`) + Git local, GitHub CLI `gh`, GitHub Actions (`cd.yml`).
- **Ce qui a été conservé** : méthode V0 pour commit → fusion (premier commit de la branche fusionnée vers la fusion, `--merges --first-parent`) et calcul commit → staging sur les runs `cd.yml` réussis uniquement, avec période et branche en paramètres obligatoires et sorties marquées `PROVISOIRE` dans `docs/mesures/control/o5/provisoire/`.
- **Ce qui a été adapté au contexte réel** : lecture des runs réussis via `gh run list`, date de fin du job staging via `gh api`, repli sur `updatedAt` du run si le job n'est pas lisible, date du commit via Git local puis API GitHub ; refus d'une sortie sous `docs/mesures/v1/`.
- **Ce qui a été rejeté** : inventer des valeurs (absence → `null` / « non calculable »), inclure les runs en échec, écrire dans `docs/mesures/v1/`, faire un `git add`, un commit ou un push.
- **Vérification** : exécution sur la branche `develop` du 24 au 25/12/2026 (code de sortie 0) ; sorties provisoires dans `docs/mesures/control/o5/provisoire/`.

### Action O6 — Protocole de qualité en utilisation (UTI-1 et UTI-2) (`docs/oumayma-control-preparation`)
- **Outils utilisés** : assistant IA (relecture du contrat qualité et du protocole existant, rédaction du protocole O6) + lecture de `docs/contrat-qualite.md`, `docs/qualite-utilisation/protocole.md`, `docs/fiabilite/plan-tests.md`, `swagger.js`, `app.js`, `routes/*.js` et `tests/api/fiabilite.postman_collection.json`.
- **Ce qui a été conservé** : formule du taux de réussite sans assistance directe (UTI-1), durée des tâches (UTI-2), seuil SUS et scénarios existants ; aucun chiffre mesuré.
- **Ce qui a été adapté au contexte réel** : fichier `docs/mesures/control/o6/protocole-o6.md` absent, créé à partir de `docs/qualite-utilisation/protocole.md` ; UTI-1 complété par le seuil ≥ 90 % ; UTI-2 aligné sur le contrat (moyenne sur les tâches réussies, ajout du nombre de requêtes par scénario, seuil ≤ V0, V0 « à mesurer ») ; constat d'absence d'interface utilisateur et procédure via Swagger UI (`/api-docs`, jeton JWT) ou Postman.
- **Ce qui a été rejeté** : inventer une méthode de comptage des requêtes, inventer une valeur V0 ou V1, présenter une sortie provisoire comme résultat V1, modifier le code de l'application ou les parties de Mahran et d'Emna, faire un `git add`, un commit ou un push.
- **Vérification** : relecture des sources citées ; `docs/mesures/control/o6/protocole-o6.md` créé ; le protocole source, l'interface et les valeurs V0 sont signalés comme manquants ou à mesurer. Complément : règle de comptage des requêtes ajoutée (toutes les requêtes, y compris en erreur, connexion comptée, même règle pour tous) ; seuils SUS ≥ 68, clarté ≥ 4/5 et ≥ 5 participants vérifiés dans le protocole O6 ; note de renvoi ajoutée en tête de `docs/qualite-utilisation/protocole.md` ; UTI-2 V0 laissé « à mesurer » (décision d'équipe).

### Action Control — Tableau de bord, lignes d'Oumayma (`docs/oumayma-control-preparation`)
- **Outils utilisés** : assistant IA (ajout des lignes fiabilité, Lead Time et utilisabilité dans `docs/tableau-de-bord.md`) + lecture de `docs/contrat-qualite.md`, `docs/fiabilite/plan-tests.md` et des preuves V0 `docs/mesures/v0/fiabilite/`.
- **Ce qui a été conservé** : lignes existantes sur la sécurité, DORA-DF, DORA-CFR et UTI-4 non modifiées ; valeurs V0 reprises des fichiers de preuve cités.
- **Ce qui a été adapté au contexte réel** : section « Lignes d'Oumayma » ajoutée avec REL-MAT-01, REL-MAT-02, REL-SQ-01, REL-AV-01, REL-TF-01, REL-RC-01, PERF-1, DORA-LT (commit → fusion et commit → staging), UTI-1 à UTI-5 ; colonne V1 marquée « à mesurer » ; UTI-2 V0 « à mesurer ».
- **Ce qui a été rejeté** : inventer une valeur V0 ou V1, présenter les sorties O5 provisoires comme un résultat V1, modifier les lignes de Mahran ou d'Emna, écrire dans `docs/mesures/v1/`, faire un `git add`, un commit ou un push.
- **Vérification** : `git status --short` montre seulement `docs/IA.md`, `docs/tableau-de-bord.md` et `docs/qualite-utilisation/protocole.md` modifiés, plus `docs/mesures/control/o6/` non suivi. Complément : ligne UTI-4 retirée de la section d'Oumayma (périmètre d'Emna conservé) ; DORA-LT commit → fusion complété avec la moyenne et le maximum ; DORA-LT commit → staging V0 marqué « non mesurable » (aucun staging en V0) ; mesures PERF-1 vérifiées sur `v0-baseline` (commit `df92883` dans le fichier d'environnement k6).

### Action O8 — Plan des parties 9.3, 9.5, 9.8 et 9.9 (`docs/oumayma-control-preparation`)
- **Outils utilisés** : assistant IA (rédaction du plan de rédaction) + lecture de `docs/contrat-qualite.md`, `docs/rapport/control-oumayma.md`, `docs/tableau-de-bord.md`, `docs/mesures/v0/fiabilite/`, `docs/mesures/control/o4/provisoire/` et `docs/mesures/control/o5/provisoire/`.
- **Ce qui a été conservé** : chemins de preuve réels du dépôt ; distinction V0, sorties provisoires et V1 « à mesurer ».
- **Ce qui a été adapté au contexte réel** : les intitulés des parties 9.3, 9.5, 9.8 et 9.9 sont absents du dépôt ; le plan utilise des libellés de travail signalés « à confirmer » et cite les preuves existantes.
- **Ce qui a été rejeté** : inventer des intitulés officiels ou des valeurs, présenter les sorties O4/O5 provisoires comme des résultats V1, écrire dans `docs/mesures/v1/`, faire un `git add`, un commit, un merge, un tag ou un push.
- **Vérification** : `docs/rapport/plan-o8-oumayma.md` créé ; `git status --short` montre les fichiers modifiés et nouveaux listés dans le résumé.

### Action O4 — Re-mesure officielle V1 sur `v1-final` (`docs/oumayma-remesure-v1`)
- **Outils utilisés** : assistant IA (adaptation du script O4 et de l'outillage k6, rédaction du rapport de comparaison) + Git worktree, WSL2 Ubuntu, Node v22.19.0, npm 10.9.3, Docker Desktop (`mongo:7`), k6 v2.4.0, Python 3.
- **Ce qui a été conservé** : mesure du code `v1-final` (commit `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557`) dans un worktree séparé sans patch, avec `npm ci` ; mêmes outils et paramètres qu'en V0 (10 démarrages, REL-MAT-01, REL-TF-01, SC-01 à SC-07, k6 profil `load` p95 sur 5 endpoints) ; échecs conservés tels quels.
- **Ce qui a été adapté au contexte réel** : sorties officielles dans `docs/mesures/v1/fiabilite/` avec SHA, date et environnement, sans `PROVISOIRE` ; ajout de l'étape k6 dans `o4-remesure-v1.sh` ; SC-RELANCE présenté à part dans le résumé des scénarios ; création directe de l'encadrant en base pour REL-MAT-01 et k6 (V1 SEC-A2 bloque l'auto-attribution du rôle par signup), sans modifier l'application ; résolution du SHA du worktree Windows depuis WSL.
- **Ce qui a été rejeté** : corriger l'application (échec SC-06 et dépassement PERF-1 conservés), masquer un échec, utiliser un patch applicatif, faire un `git add`, un commit, un merge, un tag ou un push.
- **Vérification** : exécution complète sous WSL (code de sortie O4 1 à cause de SC-06) ; rapport `docs/mesures/v1/fiabilite/rapport-o4-v1.md` ; résultats V1 : REL-MAT-02 10/10, REL-MAT-01 14/14, REL-TF-01 10/10, SC-01 à SC-07 6/7 (SC-06 404), SC-RELANCE 25/25, p95 k6 de 217 % à 303 % de V0 sur les 5 endpoints ; `git status --short` montre les 4 scripts de mesure modifiés, `docs/IA.md` modifié et `docs/mesures/v1/fiabilite/` non suivi.
