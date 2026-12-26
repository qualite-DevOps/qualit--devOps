# Contribution CONTROL — Emna (Sécurité, DF/CFR et observation UTI-4)

> **Phase DMAIC :** CONTROL
> **Responsable :** Emna Jouini
> **Source des tâches :** PDF « Control tâches par membre », page 3, section
> « 5. Emna Jouini : sécurité, DF et CFR », tâches E1 à E8 (document du 24/12/2026,
> non versionné dans le dépôt).
> **Périmètre :** les 20 métriques de sécurité du contrat (`docs/contrat-qualite.md`
> §4.1), DF/CFR (tâches E3, E5, E6) et l'observation UTI-4 (tâche E6), selon le PDF.
> Le contrat §7 attribue DORA à Mahran et le contrat §5 attribue UTI-4 à Oumayma :
> cette différence de propriétaire est signalée et reste à confirmer par l'équipe.
> **Références vérifiées :** tag annoté `v1-final`
> (`f037ac09b322a199f6e2df13c7c0b1ef069c5541`, créé le 26/12/2026 09:22:20 +0100)
> sur le commit `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557` (merge PR #65,
> 26/12/2026 09:18:05 +0100, sur `origin/main`) ; `origin/develop` =
> `20bb76d0efa8c99a13a4ebd3589c08a3b495a669` (merge PR #68). Le commit `8fc6ebf`
> (25/12/2026 20:11:50) est déjà dans `origin/develop` et dans `v1-final`.
> Le run CI `50329706856` du 18/12/2026 (`ad8489b`) est un run intermédiaire,
> pas une preuve V1.
> **Date de rédaction :** 26/12/2026
> **Statut :** contribution documentaire ; aucune validation V1

## 1. Tâches CONTROL E1 à E8 : intitulés exacts du PDF et suivi

Les intitulés ci-dessous sont copiés du PDF « Control tâches par membre », page 3.
Le PDF ne donne pas de jalons de dates ; les numéros d'étape indiqués dans le PDF
sont notés entre parenthèses. Statuts utilisés :

- **terminé avec preuve** : le livrable existe dans le dépôt et son contenu est vérifiable ;
- **partiel** : une partie du livrable existe, mais un élément demandé manque ;
- **bloqué** : le livrable dépend d'une décision ou d'une action de l'équipe, ou d'une
  preuve V1 absente.

| Tâche | Intitulé exact (PDF page 3) | Résultat attendu (PDF) | Preuves existantes (chemins) | Statut | Prochaine action |
|---|---|---|---|---|---|
| E1 (étape 2) | Jobs : `npm audit --omit=dev --audit-level=high` ; `gitleaks git . --redact` ; `semgrep scan --config p/security-audit --config p/nodejs --config p/owasp-top-ten --error`. Justifier par écrit chaque faux positif. | 0 vulnérabilité haute ou critique ; 0 secret et 0 alerte non justifiés. | `.github/workflows/ci.yml` sur `v1-final` : jobs `secrets` (Gitleaks 8.30.1), `audit-dependances` (`npm audit --omit=dev --audit-level=high`) et `analyse-securite-statique` (Semgrep 1.188.0, union des 3 configs) ; `.semgrepignore` ; `.github/workflows/cd.yml` (Trivy 0.69.3) ; `.gitleaksignore` ; `docs/mesures/v0/securite/gitleaks-baseline-v0.json` ; `docs/securite/preuves-jobs-securite.md` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2 et §3 ; `docs/mesures/v0/securite/semgrep-v0.json`. | **partiel** | Configuration CI présente sur `v1-final` ; archiver un run daté des jobs `secrets`, `audit-dependances`, `analyse-securite-statique` et du scan Trivy ; exécuter et archiver l'union des trois jeux Semgrep ; justifier par écrit chaque faux positif. |
| E2 (étape 2) | Tests SEC-A1, SEC-C1, SEC-I1 dans la CI. Examiner les hotspots SonarQube. | Tests à 100 % ; hotspots 100 % examinés. | Suites exécutées par les jobs CI `tests-unitaires` et `tests-integration` (`npm test`) ; tests présents : `tests/unit/accessControl.test.js`, `tests/unit/meetingController.test.js`, `tests/unit/reportsAccess.test.js`, `tests/unit/authMiddleware.test.js`, `tests/integration/jwt-errors.test.js`, `tests/integration/auth-flow.test.js`, `tests/integration/securityLogging.test.js` ; `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` ; `docs/mesures/v0/securite/sonar-summary-v0.json` (3 hotspots, 0 % examinés) ; `docs/mesures/branche-travail/tests/bilan-couverture.md` (267/267 tests intermédiaires). | **partiel** | Produire le taux par route SEC-A1, SEC-C1 et SEC-I1 ; exporter les 3 hotspots SonarQube, statuer par écrit et archiver l'export dans `docs/mesures/v1/securite/`. |
| E3 (étape 2) | Démarrer un registre des déploiements : date, SHA, résultat, correctif. | Registre versionné. | Aucun registre versionné. Colonnes attendues et données manquantes dans `docs/mesures/v1/dora/rapport-dora-v1.md` §4 ; outillage CD dans `.github/workflows/cd.yml` et `scripts/deploy.sh` ; environnement dans `docs/staging.md`. | **bloqué** | Créer le registre (par exemple `docs/mesures/v1/dora/registre-deploiements.md`) et y saisir les lignes réelles à partir des runs `CD` (date, SHA, version, staging, smoke test, correctif, URL du run). |
| E4 (étape 5) | Sur `v1-final` : `npm audit`, Gitleaks, Semgrep, ZAP (mêmes scans qu'en V0), autres indicateurs SEC. | `docs/mesures/v1/securite/`. | `docs/mesures/v1/securite/rapport-securite-v1.md` (20 métriques, V0 archivé et V1 non disponible) ; `docs/mesures/v1/securite/fiche-uti-4.md` ; preuves V0 dans `docs/mesures/v0/securite/` ; tag `v1-final` présent (`1c0ce8a`, 26/12/2026) ; aucun fichier brut V1 daté et rattaché au tag. | **partiel** | Rejouer sur `v1-final` : `npm audit`, Gitleaks, Semgrep, ZAP, export Sonar et tests d'autorisation ; archiver les sorties brutes dans `docs/mesures/v1/securite/`. |
| E5 (étape 6) | Calculer DF (déploiements / durée) et CFR (déploiements corrigés / total). | 1 déploiement par fusion vers `main` ; CFR ≤ 20 %. | `docs/mesures/v1/dora/rapport-dora-v1.md` §5 (DF et CFR non calculables, 0 déploiement documenté) ; `docs/mesures/v0/dora/deployment-frequency-v0.json` ; `docs/mesures/v0/dora/change-failure-rate-v0.json` ; `docs/mesures/v0/dora/rapport-dora-v0.md`. | **bloqué** | Alimenter le registre E3 avec les déploiements réels, puis calculer DF et CFR et consigner les valeurs avec leur preuve. |
| E6 (étape 6) | Remplir ses lignes sécurité, DF et CFR ; observer UTI-4 (accès non autorisés, pertes de données). | Écarts expliqués ; fiche UTI-4. | `docs/tableau-de-bord.md` (20 lignes sécurité, DORA-DF, DORA-CFR et UTI-4, toutes en « non disponible » pour V1 avec l'écart indiqué) ; `docs/mesures/v1/securite/fiche-uti-4.md` (fiche sans observation réelle) ; `docs/mesures/v1/securite/rapport-securite-v1.md` §2. | **partiel** | Réaliser les scénarios UTI-4 sur staging et remplir la fiche ; renseigner V1 dans le tableau de bord après la campagne V1. |
| E7 (étape 7) | README : contrôles de sécurité, gestion des secrets et des exceptions. | Section Sécurité. | `README.md` section « Sécurité (P07, P08, P17, P18) » : contrôles, commandes, jobs `secrets`, `audit-dependances` et `analyse-securite-statique` sur `v1-final`, état du tag, exceptions `.gitleaksignore`, baseline et justification écrite ; `.gitleaksignore` ; `docs/mesures/v0/securite/gitleaks-baseline-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2. | **terminé avec preuve** | Maintenir la section à jour après chaque décision de CI ou de seuil. |
| E8 (étape 7) | Rédiger ses parties de 9.3, 9.5, 9.8 et 9.9. | Sections avec preuves. | `docs/rapport/control-securite-emna.md` : rédaction prête pour 9.3, 9.5, 9.8 et 9.9. Aucun fichier source du chapitre 9 n'est présent dans le dépôt ; le PDF collectif du 24/12/2026 disponible hors dépôt contient encore des emplacements à compléter en 9.3, 9.5, 9.8 et 9.9. | **partiel** | Intégrer les quatre parties de `docs/rapport/control-securite-emna.md` dans le chapitre 9 du rapport collectif et retirer les emplacements « à compléter » ; conserver les contributions d'Oumayma et de Mahran. |

**Définitions officielles.** Les intitulés E1 à E8 existent dans le PDF page 3 cité
ci-dessus. Le PDF n'est pas dans le dépôt. Les documents `docs/securite/modele-qualite.md`
et `docs/securite/plan-mesures.md` utilisent les numéros E2 à E5 pour des tâches de la
phase DEFINE (sous-caractéristiques, métriques, outils/commandes, seuils) : cette
numérotation DEFINE est distincte des tâches CONTROL E2 à E5 du PDF et ne doit pas
être confondue avec elles.

## 2. Réalisations et références vérifiées

- Consolidation des preuves des jobs de sécurité dans `docs/securite/preuves-jobs-securite.md`.
- Suivi unique de SEC-A1, SEC-C1, SEC-I1 et des hotspots Sonar dans
  `docs/securite/resultats-sec-a1-c1-i1-hotspots.md`.
- Bilan sécurité V0/V1 des 20 métriques dans `docs/mesures/v1/securite/rapport-securite-v1.md`.
- Fiche UTI-4 créée sans résultat inventé dans `docs/mesures/v1/securite/fiche-uti-4.md`.
- Analyse des données DF/CFR dans `docs/mesures/v1/dora/rapport-dora-v1.md` :
  indicateurs non calculables faute de registre de déploiements.
- Lignes sécurité, DF/CFR et UTI-4 présentes dans `docs/tableau-de-bord.md`, sans
  modifier les lignes Docker.
- Section Sécurité complétée dans `README.md`, avec les contrôles, la gestion des
  secrets et des exceptions.
- Contribution IMPROVE : `docs/rapport/improve-emna.md`.
- Parties du chapitre 9 prêtes dans `docs/rapport/control-securite-emna.md` pour
  les sections 9.3, 9.5, 9.8 et 9.9.

Références vérifiées dans l'historique Git :

| Référence | Élément vérifié | Portée |
|---|---|---|
| Tag `v1-final` | Tag annoté `f037ac09b322a199f6e2df13c7c0b1ef069c5541`, créé le 26/12/2026 09:22:20 +0100, message « V1 ». | Pointe sur le commit `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557`. |
| `1c0ce8a` (PR #65) | Merge de `develop` dans `main` le 26/12/2026 09:18:05 +0100 ; porte le tag `v1-final` ; contient `8fc6ebf`. | Commit V1 de référence ; présent sur `origin/main`, pas un ancêtre de `origin/develop`. |
| `20bb76d` (PR #68) | Merge de `docs/mahran-control` dans `develop` ; réécrit `docs/tableau-de-bord.md` (bilan maintenabilité/DORA de Mahran) et ajoute `docs/dora/journal.md`. | État actuel de `origin/develop` ; les lignes SEC d'Emna y sont absentes et sont réintroduites dans une section séparée sur la branche documentaire. |
| `8fc6ebf` | Finalisation CONTROL d'Emna (25/12/2026 20:11:50) ; déjà présent dans `origin/develop` et dans `v1-final`. | Documents CONTROL ; contient des références au 25/12/2026 à actualiser. |
| `5d32a89` (PR #54) | Merge de `docs/emna-control` dans `develop` le 25/12/2026 17:35 ; inclut `0b5b941`. | Référence historique antérieure à `v1-final`. |
| `8faacc9`, `0b5b941`, `02cec1c` | Commits de documentation CONTROL d'Emna. `02cec1c` est le dernier commit local, présent sur la branche distante `docs/emna-control`. | Documents CONTROL/IMPROVE et tableau de bord. |
| PR #31 (`fd9e9f0`) ; `4191dd4`, `579934c`, `334fefd` | Nettoyage des rapports historiques, configuration Gitleaks, job CI `secrets`, justification de la baseline. | P08 / SEC-C4. |
| `c4f1965` | Renforcement du contrôle d'accès et des validations. | P01 / SEC-A2, SEC-C1, SEC-I1. |
| `7f50c39` | Renvoi 401 pour les erreurs JWT. | P02 / SEC-A1 (action liée). |
| `bddaeee` | Correction des dépendances de production. | P07 / SEC-RS1. |
| `80d49da` | En-têtes HTTP et journalisation des événements de sécurité. | P17 et P18 / SEC-RS3, SEC-R1. |
| `0a89599`, `758ffb0` | Durcissement des téléversements Multer. | SEC-RS4 (code). |
| `49a41c9`, `916be6b`, `46282c0`, `fc4401c` | ReDoS e-mail, assainissement du rapport Newman, suppression de paquets inutilisés, nettoyage des fichiers téléversés. | Actions de sécurité antérieures. |
| Run CI [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) | Workflow `CI`, run n° 24, commit `ad8489b`, 18/12/2026, conclusion `success` ; 27 suites, 267/267 tests, artefact `couverture` ; jobs `build`, `verif-commits`, `analyse-statique`, `tests-unitaires`, `tests-integration`, `artefact`. Aucun job `secrets` ni scan Trivy. | Run **intermédiaire**, pas une preuve V1 ; source : `docs/mesures/branche-travail/tests/bilan-couverture.md` §8 et `docs/securite/preuves-jobs-securite.md` §4. |

## 3. Tableau de suivi des 20 indicateurs de sécurité

Légende :
- **Cible** : seuil V1 du contrat (`docs/contrat-qualite.md` §4.1). « Validé » signifie défini par la responsable dans le contrat ; le contrat entier reste à valider par les trois membres (§11). « Proposé † Emna » signale un seuil non validé. « Configuration † Emna » signale une configuration d'outil non validée.
- **Nature** : distingue un résultat mesuré (V0), un constat documentaire (code, workflow, test présent) et un contrôle proposé.
- **Fréquence / seuil d'alerte** : le contrat ne définit ni fréquence de contrôle ni seuil d'alerte distinct. Les règles marquées « (prop.) » sont des propositions à valider. Un seuil d'alerte égal au seuil cible est appliqué : tout écart au seuil cible déclenche l'action corrective. Une mesure absente reste « non disponible » ; elle n'est jamais écrite comme un zéro ou une réussite.

| Indicateur | Cible (seuil contrat) | Résultat disponible | Nature | Source de preuve | Responsable | Fréquence de contrôle | Seuil d'alerte | Action corrective |
|---|---|---|---|---|---|---|---|---|
| SEC-C1 | 100 % (Validé) | V0 : non disponible (estimation revue < 50 %) ; V1 : non disponible ; code : `utils/accessControl.js` et tests d'autorisation présents | Constat documentaire (code/tests), non mesuré | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §1 et §1.3 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §2 et §4 | Emna (mesure) ; Oumayma (tests) | À chaque PR (tests) et à chaque campagne/tag (prop.) | Écart au seuil cible ; mesure absente (prop.) | Tester chaque route GET avec un non-associé ; corriger (P01) ; archiver le taux par route |
| SEC-C2 | 0 (Validé) | V0 : non disponible ; V1 : non disponible ; aucun scan API authentifié archivé | Non mesuré ; contrôle proposé | `docs/mesures/v1/securite/rapport-securite-v1.md` §2 ; `docs/contrat-qualite.md` §4.1 | Emna | À chaque campagne/tag (prop.) | > 0 ; mesure absente (prop.) | Corriger la divulgation ; relancer ZAP API authentifié ; archiver le rapport |
| SEC-C3 | 0 % (Validé) | V0 : non disponible ; V1 : non disponible ; aucun relevé archivé | Non mesuré ; contrôle proposé | `docs/mesures/v1/securite/rapport-securite-v1.md` §2 ; `docs/contrat-qualite.md` §4.1 | Emna | À chaque PR (tests) et campagne/tag (prop.) | > 0 % ; mesure absente (prop.) | Tester les réponses 500 ; corriger le gestionnaire d'erreurs ; archiver |
| SEC-C4 | 0 ou faux positif justifié (Validé) | V0 mesuré : 0 sur `df92883` ; 82 détections historiques (79 `generic-api-key`, 3 `curl-auth-user`) ; V1 : non disponible ; code : job CI `secrets` configuré sur `v1-final` (Gitleaks 8.30.1), baseline et `.gitleaksignore` présents, run non archivé | Mesuré V0 ; constat documentaire V1 | `docs/mesures/v0/securite/gitleaks-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §2 ; `docs/securite/preuves-jobs-securite.md` §1, §2, §5 | Emna (mesure) ; Mahran (run CI) | Chaque push/PR (job CI) ; campagne/tag (prop.) | Secret non justifié > 0 ; run absent (prop.) | Archiver le run ; justifier par écrit ou retirer ; ne plus committer de secret |
| SEC-C5 | 0 (Proposé † Emna) | V0 mesuré : 10 PDF suivis ; V1 : non disponible ; code : `git ls-files storage` renvoie 1 fichier (`storage/uploads/.gitkeep`) | Mesuré V0 ; constat documentaire V1 ; seuil proposé | `docs/contrat-qualite.md` §4.1 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §4 | Emna | Chaque PR (prop.) ; campagne/tag (prop.) | > 0 ; mesure absente (prop.) | Retirer ou justifier `.gitkeep` ; confirmer le seuil † |
| SEC-I1 | 100 % (Validé) | V0 : non disponible (estimation revue : sprints, réunions, user stories non cloisonnés) ; V1 : non disponible ; code : `utils/accessControl.js` et tests d'autorisation présents | Constat documentaire (code/tests), non mesuré | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §1 et §1.3 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §2 et §4 | Emna (mesure) ; Oumayma (tests) | À chaque PR (tests) et campagne/tag (prop.) | Écart au seuil cible ; mesure absente (prop.) | Tester chaque route d'écriture avec un non-propriétaire ; corriger (P01) ; archiver le taux par route |
| SEC-I2 | 0 (Validé) | V0 : non disponible (estimation revue ≥ 7) ; V1 : non disponible ; aucun test ou relevé archivé | Non mesuré ; contrôle proposé | `docs/mesures/v1/securite/rapport-securite-v1.md` §2 ; `docs/contrat-qualite.md` §4.1 | Emna | À chaque PR (tests) et campagne/tag (prop.) | > 0 ; mesure absente (prop.) | Tester l'affectation de masse sur les 9 champs protégés ; corriger ; archiver |
| SEC-I3 | 0 (Validé) | V0 : non disponible (estimation revue ≥ 6 champs) ; V1 : non disponible ; aucun test ou relevé archivé | Non mesuré ; contrôle proposé | `docs/mesures/v1/securite/rapport-securite-v1.md` §2 ; `docs/contrat-qualite.md` §4.1 | Emna | À chaque PR (tests) et campagne/tag (prop.) | > 0 ; mesure absente (prop.) | Tester l'injection HTML dans les titres et descriptions ; échapper les valeurs ; archiver |
| SEC-A1 | 100 %, 0 réponse 2xx, 0 réponse 500 (Validé) | V0 : non disponible ; observation V0 : JWT malformé → 500 ; V1 : non disponible ; code : `middlewares/errorHandler.js` convertit les erreurs JWT en 401, tests présents | Constat documentaire V0 partiel et code V1 ; non mesuré | `docs/mesures/v0/bilan-measure-v0.md` §4 ; `docs/mesures/v0/bilan-auth-fiabilite-v0.txt` ; `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §1 et §1.3 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §4 | Emna (mesure) ; Oumayma (P02 et tests) | À chaque PR (tests) et campagne/tag (prop.) | Écart au seuil, 2xx ou 500 > 0 ; mesure absente (prop.) | Tester 3 cas par route protégée ; corriger ; archiver le taux par route |
| SEC-A2 | 0 (Validé) | V0 : 2 rôles d'encadrant acceptés (estimation revue, non mesuré) ; V1 : non disponible ; code : inscription limitée à `student` et test `signupRole` présent | Estimation V0 ; constat documentaire V1 ; non mesuré | `docs/contrat-qualite.md` §4.1 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §4 ; `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §1.3 | Emna | À chaque PR (tests) et campagne/tag (prop.) | > 0 ; mesure absente (prop.) | Tester `POST /api/auth/signup` avec les rôles encadrant ; archiver ; conserver le test |
| SEC-A3 | ≤ 10, puis 429 (Validé) | V0 : illimité (estimation revue) ; V1 : non disponible ; code : aucune limitation ni réponse 429 trouvée | Estimation V0 ; constat documentaire V1 ; non mesuré | `docs/contrat-qualite.md` §4.1 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §4 | Emna | À chaque PR après ajout (prop.) et campagne/tag (prop.) | > 10 échecs avant 429 ; mesure absente (prop.) | Ajouter la limitation des tentatives ; tester le 429 ; archiver |
| SEC-A4 | oui (Validé) | V0 : non (estimation revue) ; V1 : non disponible ; code : aucun contrôle de `JWT_SECRET` au démarrage | Estimation V0 ; constat documentaire V1 ; non mesuré | `docs/contrat-qualite.md` §4.1 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §4 | Emna | À chaque PR (test de démarrage) et campagne/tag (prop.) | « non » ; mesure absente (prop.) | Ajouter le refus de démarrage si `JWT_SECRET` absent ou < 32 octets ; tester ; archiver |
| SEC-A5 | ≥ 8 (Validé) | V0 mesuré : 6 (`validations/userValidation.js`) ; V1 : non disponible ; code : `.min(6)` toujours présent | Mesuré V0 ; constat documentaire V1 | `docs/contrat-qualite.md` §4.1 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §4 | Emna | À chaque PR (tests) et campagne/tag (prop.) | < 8 ; mesure absente (prop.) | Passer le minimum à 8 ; tester ; archiver |
| SEC-A6 | 100 % (note A) (Proposé † Emna) | V0 mesuré : 0 % examinés, 3 hotspots, note E ; V1 : non disponible ; export détaillé absent du dépôt | Mesuré V0 ; V1 non mesuré ; seuil proposé | `docs/mesures/v0/securite/sonar-summary-v0.json` ; `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §2 ; `docs/contrat-qualite.md` §4.1 | Emna | À chaque revue de release et campagne/tag (prop.) | < 100 % ; export absent (prop.) | Exporter les 3 hotspots ; statuer par écrit ; archiver ; confirmer le seuil † |
| SEC-R1 | 100 % (Validé) | V0 : 0 % (estimation revue) ; V1 : non disponible ; code : `utils/securityLogger.js`, `requestIdMiddleware`, `logRequestEvent` et tests présents | Estimation V0 ; constat documentaire V1 ; non mesuré | `docs/contrat-qualite.md` §4.1 ; `docs/mesures/v1/securite/rapport-securite-v1.md` §4 ; `docs/rapport/improve-emna.md` (P18) | Emna | À chaque PR (tests) et campagne/tag (prop.) | < 100 % ; mesure absente (prop.) | Dérouler les événements listés au contrat ; vérifier les journaux ; archiver |
| SEC-R2 | 0 (Validé) | V0 : non disponible (estimation revue ≥ 3) ; V1 : non disponible ; aucun test ou relevé archivé | Non mesuré ; contrôle proposé | `docs/mesures/v1/securite/rapport-securite-v1.md` §2 ; `docs/contrat-qualite.md` §4.1 | Emna | À chaque PR (tests) et campagne/tag (prop.) | > 0 ; mesure absente (prop.) | Tester les champs de traçabilité via l'API ; corriger ; archiver |
| SEC-RS1 | 0 (Validé) | V0 mesuré : 9 vulnérabilités `high` + `critical` (2 critiques, 7 hautes) + 1 modérée ; V1 : non disponible ; code : commit P07 `bddaeee` présent ; job CI `audit-dependances` configuré sur `v1-final`, run non archivé | Mesuré V0 ; constat documentaire V1 | `docs/mesures/v0/securite/npm-audit-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §1 ; `.github/workflows/ci.yml` ; `docs/rapport/improve-emna.md` (P07) | Emna (mesure) ; Mahran (CI) | Chaque PR (job CI) ; campagne/tag (prop.) | > 0 ; run absent (prop.) | Exécuter `npm audit --omit=dev --json` sur `v1-final` et archiver ; corriger |
| SEC-RS2 | 0 ou faux positif justifié (Validé ; configuration † Emna) | V0 partiel : 0 avec `p/security-audit` seul ; union des 3 jeux non mesurée ; V1 : non disponible ; job CI `analyse-securite-statique` configuré sur `v1-final`, run non archivé | Mesuré V0 partiel ; constat workflows ; non mesuré | `docs/mesures/v0/securite/semgrep-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §3 ; `.github/workflows/ci.yml` ; `.semgrepignore` ; `docs/securite/preuves-jobs-securite.md` §1 | Emna (mesure) ; Mahran (CI) | Chaque PR (job CI) ; campagne/tag (prop.) | > 0 non justifié ; union non mesurée (prop.) | Exécuter et archiver l'union des 3 jeux sur `v1-final` ; justifier ou corriger ; confirmer la configuration † |
| SEC-RS3 | 0 ou exception justifiée (Validé) | V0 mesuré : 6 WARN, 0 FAIL ; V1 : non disponible ; code : `helmet` + CSP + `Permissions-Policy` et test d'en-têtes présents | Mesuré V0 ; constat documentaire V1 | `docs/mesures/v0/securite/zap-baseline-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §4 ; `docs/rapport/improve-emna.md` (P17) | Emna | Campagne/tag (prop.) | > 0 hors exception écrite ; scan absent (prop.) | Relancer ZAP baseline sur le tag V1 ; corriger ou justifier ; archiver |
| SEC-RS4 | 0 (Validé) | V0 : non disponible (estimation revue ≥ 2) ; V1 : non disponible ; tests Multer présents mais aucun taux archivé | Non mesuré ; constat tests | `docs/mesures/v1/securite/rapport-securite-v1.md` §2 ; `docs/contrat-qualite.md` §4.1 ; `tests/unit/multer.test.js`, `tests/unit/multerLimits.test.js` | Emna | À chaque PR (tests) et campagne/tag (prop.) | > 0 ; mesure absente (prop.) | Tester faux PDF, `.exe` renommé, fichier > 10 Mo et utilisateur non associé ; corriger ; archiver |

## 3.1 Tableau de suivi DF, CFR et UTI-4 (tâches E3, E5, E6)

| Indicateur | Cible | Résultat disponible | Nature | Source de preuve | Responsable | Fréquence de contrôle | Seuil d'alerte | Action corrective |
|---|---|---|---|---|---|---|---|---|
| DORA-DF | 1 déploiement par fusion vers `main` (100 % des fusions déployées) (contrat §7) | V0 : non mesurable (0 déploiement documenté) ; V1 : non calculable (registre absent) | Non mesuré | `docs/mesures/v1/dora/rapport-dora-v1.md` §2 à §5 ; `docs/mesures/v0/dora/deployment-frequency-v0.json` ; `.github/workflows/cd.yml` | Emna selon le PDF (E3, E5) ; Mahran selon le contrat §7 (propriétaire à confirmer) | À chaque fusion vers `main` et à chaque release (prop.) | < 100 % des fusions déployées ; registre absent (prop.) | Créer le registre, relever les runs CD réels, calculer DF et archiver la preuve |
| DORA-CFR | ≤ 20 % (faible volume : 1 sur 5 toléré) (contrat §7) | V0 : non mesurable (0 déploiement documenté) ; V1 : non calculable (registre absent, correctifs non reliés) | Non mesuré | `docs/mesures/v1/dora/rapport-dora-v1.md` §2 à §5 ; `docs/mesures/v0/dora/change-failure-rate-v0.json` | Emna selon le PDF (E3, E5) ; Mahran selon le contrat §7 (propriétaire à confirmer) | À chaque release et revue des correctifs sous 48 h (prop.) | > 20 % ; registre absent (prop.) | Relier chaque déploiement échoué à un correctif dans 48 h, calculer CFR et archiver la preuve |
| UTI-4 | 0 accès non autorisé et 0 perte de données (contrat §5) | V0 : non disponible (5 réponses sur 6 citent une perte de données perçue, sans incident observé) ; V1 : non disponible | Non mesuré ; fiche sans observation | `docs/mesures/v1/securite/fiche-uti-4.md` §2 et §3 ; `docs/mesures/v0/bilan-measure-v0.md` §2 ; `docs/staging.md` | Emna (observation, PDF E6) ; Oumayma (protocole et qualité à l'utilisation, contrat §5) | À chaque release sur staging (prop.) | > 0 accès non autorisé ou perte de données ; absence de collecte (prop.) | Exécuter les scénarios sur staging avec des données fictives et remplir la fiche UTI-4 |

## 4. Suivi après la V1, indicateur par indicateur

Aucun dispositif de surveillance après V1 n'est défini dans le contrat. Les
modalités ci-dessous sont donc des **propositions** ; elles réutilisent les
conditions bloquantes du contrat §8.1 quand elles existent. Toute preuve produite
est archivée sous `docs/mesures/` et reportée au tableau de bord ; un indicateur
sans preuve reste « non disponible ».

| Indicateur | Suivi proposé après V1 | Preuve conservée |
|---|---|---|
| SEC-C1 | Suite `node --test` en CI à chaque PR ; calcul par route à chaque tag | Sortie des tests et tableau par route |
| SEC-C2 | Scan ZAP API authentifié à chaque release/tag (non bloquant, §8.1) | Rapport ZAP JSON/HTML |
| SEC-C3 | Tests d'intégration des réponses 500 à chaque PR et à chaque tag | Sortie des tests |
| SEC-C4 | Job CI `secrets` (Gitleaks) à chaque push/PR ; archive du run à chaque release ; baseline et `.gitleaksignore` maintenus | Journal du job et rapport expurgé |
| SEC-C5 | Contrôle `git ls-files storage \| wc -l` en CI ou en revue de PR ; cible 0 si le seuil † est confirmé | Sortie de commande |
| SEC-I1 | Tests d'autorisation d'écriture en CI à chaque PR ; calcul par route à chaque tag | Sortie des tests et tableau par route |
| SEC-I2 | Tests d'affectation de masse sur les 9 champs protégés à chaque PR | Sortie des tests |
| SEC-I3 | Test d'injection HTML dans les rapports à chaque PR | Sortie du test et HTML inspecté |
| SEC-A1 | Tests des 3 cas JWT sur chaque route protégée à chaque PR ; calcul par route à chaque tag | Sortie des tests et tableau par route |
| SEC-A2 | Test `POST /api/auth/signup` avec les rôles encadrant à chaque PR | Sortie du test |
| SEC-A3 | Test de 10 échecs puis 429 à chaque PR après ajout de la limitation | Sortie du test |
| SEC-A4 | Test de démarrage avec `JWT_SECRET` absent ou < 32 octets à chaque PR | Sortie du test |
| SEC-A5 | Test de longueur minimale du mot de passe à chaque PR | Sortie du test |
| SEC-A6 | Quality Gate Sonar (hotspots 100 % examinés) à chaque PR/release ; revue des hotspots avant chaque release | Export Sonar et décisions de revue |
| SEC-R1 | Test des événements de sécurité à chaque PR ; vérification des journaux à chaque tag | Sortie du test et extrait de journal |
| SEC-R2 | Test des champs de traçabilité via l'API à chaque PR | Sortie du test |
| SEC-RS1 | `npm audit --omit=dev --audit-level=high` à chaque PR si le gate §8.1 est activé ; sortie JSON à chaque tag | Rapport JSON |
| SEC-RS2 | Semgrep (union des 3 jeux de règles) en CI si l'équipe l'ajoute ; sortie JSON à chaque tag | Rapport JSON |
| SEC-RS3 | ZAP baseline à chaque release/tag (non bloquant, §8.1) | Rapport ZAP |
| SEC-RS4 | Tests de fichiers non conformes au téléversement à chaque PR | Sortie des tests |
| DORA-DF | Mise à jour du registre à chaque déploiement ; calcul à chaque fusion vers `main` et à chaque release | Registre versionné, run CD et artefact `logs-staging-<tag>` |
| DORA-CFR | Revue des correctifs sous 48 h après chaque déploiement ; calcul à chaque release | Registre et résultats des runs CD |
| UTI-4 | Scénarios d'accès non autorisé et de perte de données sur staging à chaque release | Fiche UTI-4 remplie et preuves d'exécution |

## 5. Responsabilités

| Acteur | Responsabilités |
|---|---|
| Emna | Selon le PDF page 3 : E1 (preuves des jobs et faux positifs), E2 (suivi des tests SEC-A1/C1/I1 et hotspots), E3 (registre des déploiements), E4 (re-mesure V1), E5 (calcul DF/CFR), E6 (lignes sécurité/DF/CFR et observation UTI-4), E7 (section Sécurité du README), E8 (parties 9.3, 9.5, 9.8 et 9.9 du chapitre 9). |
| Mahran | Jobs CI/CD (`secrets`, `audit-dependances`, `analyse-securite-statique`, `quality-gate`, CD/Trivy), exécution et archivage des runs ; propriétaire DORA selon le contrat §7 (à confirmer avec le PDF). |
| Oumayma | Cadre de tests, action P02 (erreurs JWT), protocole UTI-4 et qualité à l'utilisation (contrat §5). |
| Les trois membres | Validation des seuils marqués † et du contrat (§11), activation du Quality Gate, validation de la configuration CI Semgrep (`configuration † Emna`), confirmation de la répartition PDF (DF/CFR et observation UTI-4 pour Emna) et intégration du chapitre 9. |

## 6. Gestion des écarts

Règles proposées, à valider par l'équipe :

1. **Détection** : un écart existe si une valeur mesurée ne respecte pas le seuil cible, si un job de sécurité échoue ou si une preuve obligatoire est absente à la clôture d'une campagne.
2. **Enregistrement** : inscrire l'écart dans le tableau de bord et dans le document de suivi concerné, avec la date, la valeur, la source et le responsable.
3. **Traitement** : ouvrir une action corrective avec un responsable et une échéance ; corriger puis re-mesurer avec le même outil, la même version et les mêmes paramètres.
4. **Preuve** : archiver la nouvelle sortie brute et mettre à jour le statut ; ne jamais convertir une mesure absente en zéro ni en réussite.
5. **Escalade** : si l'écart se répète sur deux contrôles consécutifs ou touche une condition bloquante du Quality Gate (§8.1), l'équipe revoit l'écart. Un assouplissement de seuil exige l'accord écrit des trois membres (§8.3).
6. **Exceptions** : un faux positif ou une exception est justifié par écrit (fichier, ligne, règle, raison) et dénombré.

Niveaux d'alerte proposés : niveau 1 = valeur hors cible ; niveau 2 = preuve manquante à la clôture d'une campagne (V1 non validable) ; niveau 3 = régression répétée ou condition bloquante en échec.

## 7. Preuves disponibles

| Domaine | Preuve | Portée |
|---|---|---|
| Sécurité V0 | `docs/mesures/v0/securite/rapport-securite-v0.md` et fichiers `*-v0.json` | valeurs V0 de `npm audit`, Gitleaks, Semgrep, ZAP, SonarQube |
| Jobs de sécurité (E1) | `docs/securite/preuves-jobs-securite.md`, `.github/workflows/ci.yml`, `.github/workflows/cd.yml`, `.gitleaksignore`, `.semgrepignore` | jobs `secrets`, `audit-dependances` et `analyse-securite-statique` configurés sur `v1-final` ; baseline ; runs CI et CD non archivés |
| Tests et hotspots (E2) | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md`, tests listés ci-dessus | V0, intermédiaire 18/12/2026, V1 non disponible |
| Registre des déploiements (E3) | `docs/mesures/v1/dora/rapport-dora-v1.md` §4 ; `docs/staging.md` | registre absent ; colonnes et sources à relever |
| Re-mesure V1 (E4) | `docs/mesures/v1/securite/rapport-securite-v1.md`, `docs/mesures/v1/securite/fiche-uti-4.md` | 20 métriques, écarts et conditions de validation ; aucune sortie brute V1 |
| DF/CFR (E5) | `docs/mesures/v1/dora/rapport-dora-v1.md` §5 ; `docs/mesures/v0/dora/` | non calculable ; 0 déploiement documenté |
| Tableau de bord et UTI-4 (E6) | `docs/tableau-de-bord.md`, `docs/mesures/v1/securite/fiche-uti-4.md` | section Sécurité séparée avec les 20 lignes SEC sur la branche issue de `origin/develop` ; lignes DORA et UTI-4 dans les documents CONTROL ; aucune valeur V1 mesurée |
| README (E7) | `README.md` section « Sécurité (P07, P08, P17, P18) » | contrôles, secrets, exceptions et liens de preuve |
| Chapitre 9 (E8) | `docs/rapport/control-securite-emna.md` | parties 9.3, 9.5, 9.8 et 9.9 prêtes ; source du chapitre absent du dépôt |
| Commits, PR et tag | Voir §2 | tag `v1-final` (`f037ac0` → `1c0ce8a`, PR #65), `20bb76d` (PR #68), `8fc6ebf`, `5d32a89` (PR #54), `fd9e9f0` (PR #31), commits sécurité listés |
| Run intermédiaire | `docs/mesures/branche-travail/tests/bilan-couverture.md` §8 ; run [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) | 267/267 tests sur `ad8489b`, 18/12/2026 ; pas une preuve V1 |
| Contribution IMPROVE | `docs/rapport/improve-emna.md` | état des actions P01, P07, P08, P09, P17, P18 |

## 8. Écarts et limites

1. Le tag `v1-final` existe (`f037ac0` → commit `1c0ce8a`, 26/12/2026) mais aucune sortie brute datée et rattachée à ce tag n'est archivée ; aucune valeur V1 finale n'est mesurée.
2. Les jobs CI `secrets`, `audit-dependances` et `analyse-securite-statique` et le scan image Trivy sont configurés sur `v1-final`, mais aucun run n'est archivé (numéro, date, URL, résultat).
3. L'union des trois jeux Semgrep n'est pas attestée comme exécutée sur `v1-final` et n'est donc pas mesurée.
4. SEC-C1, SEC-C2, SEC-C3, SEC-I1, SEC-I2, SEC-I3, SEC-R2 et SEC-RS4 n'ont aucune valeur mesurée en V0.
5. SEC-A1, SEC-C1 et SEC-I1 n'ont pas de taux mesuré ; les 267 tests intermédiaires ne donnent pas ces taux par route.
6. Les hotspots SonarQube restent à 0 % examinés ; l'export détaillé a été supprimé du dépôt.
7. SEC-RS2 n'a été exécuté qu'avec `p/security-audit`, pas avec l'union des trois jeux de règles.
8. Aucun registre de déploiements n'existe ; DF et CFR restent non calculables. Le PDF page 3 confie les tâches E3 et E5 à Emna, alors que le contrat §7 attribue DORA à Mahran : le propriétaire doit être confirmé par l'équipe.
9. Le rapport DORA V0 cite le commit `fc5653b` (objet tag) au lieu de `df92883` ; écart documentaire.
10. Aucune mesure UTI-4 réelle n'est disponible ; le PDF page 3 confie l'observation UTI-4 à Emna (E6), alors que le contrat §5 l'attribue à Oumayma.
11. Les valeurs d'origine de secrets restent dans l'historique Git ; les rapports sont expurgés.
12. Le run intermédiaire `50329706856` du 18/12/2026 (`ad8489b`) ne contient aucun job `secrets` ni scan Trivy ; ce n'est pas une preuve V1.
13. Les intitulés E1 à E8 sont définis dans le PDF page 3, qui n'est pas versionné dans le dépôt. La numérotation E2 à E5 des documents DEFINE (`docs/securite/modele-qualite.md`, `docs/securite/plan-mesures.md`) reste une numérotation DEFINE distincte.
14. Le dépôt ne contient aucune source du chapitre 9 du rapport collectif (seul `docs/rapport/analyze.tex` existe). Le PDF collectif du 24/12/2026 disponible hors dépôt contient encore des emplacements à compléter en 9.3, 9.5, 9.8 et 9.9 : les contributions d'Emna n'y sont pas encore intégrées.
15. Le contrat qualité n'est pas signé par les trois membres (§11) ; les seuils † (SEC-C5, SEC-A6, configuration SEC-RS2) ne sont pas validés.

## 9. Actions restantes et points bloquants

| Action | Responsable | Condition de sortie |
|---|---|---|
| Confirmer la répartition PDF page 3 (DF/CFR et observation UTI-4 pour Emna) par rapport au contrat §5 et §7 | Équipe | décision écrite |
| Créer le registre des déploiements versionné et y saisir les runs CD réels (E3) | Emna / Mahran | fichier avec lignes réelles : date, SHA, version, résultat, correctif, URL du run |
| Lancer la campagne V1 sur le tag `v1-final` (`1c0ce8a`) | Emna | sorties brutes datées et rattachées au tag |
| Archiver les sorties brutes V1 sur `v1-final` : `npm audit`, Gitleaks, Semgrep, ZAP, Sonar, tests d'autorisation (E4) | Emna | fichiers dans `docs/mesures/v1/securite/` |
| Calculer DF et CFR à partir du registre réel (E5) | Emna | valeurs avec période, dénominateur et preuve |
| Remplir les lignes V1 du tableau de bord et la fiche UTI-4 (E6) | Emna / Oumayma | écarts expliqués ; fiche UTI-4 avec observations réelles |
| Archiver les runs CI des jobs `secrets`, `audit-dependances`, `analyse-securite-statique` et le scan Trivy sur `v1-final` | Mahran / Emna | numéro de run, date, URL, résultat |
| Exécuter et archiver l'union Semgrep et les sorties `npm audit` sur `v1-final`, puis justifier les faux positifs (E1) | Emna | sorties archivées, faux positifs justifiés par écrit |
| Obtenir un export SonarQube des hotspots, examiner et statuer les 3 hotspots (E2) | Emna | 100 % examinés, export archivé |
| Calculer SEC-A1, SEC-C1 et SEC-I1 sur toutes les routes concernées (E2) | Emna / Oumayma | taux, nombre de routes, sortie de tests |
| Corriger les écarts de code : SEC-A5 (minimum 8), SEC-A3 (limitation des tentatives), SEC-A4 (contrôle de `JWT_SECRET`), SEC-C5 (`.gitkeep`) | Emna | code corrigé, tests et mesures V1 |
| Intégrer les parties 9.3, 9.5, 9.8 et 9.9 de `docs/rapport/control-securite-emna.md` dans le chapitre 9 et retirer les emplacements « à compléter » (E8) | Équipe / Emna | chapitre 9 complété, contributions des trois membres préservées |
| Corriger la référence de commit du rapport DORA V0 ou la déclarer dans un erratum | Équipe | référence alignée sur `df92883` |
| Valider le contrat qualité, les seuils † et les fréquences/alertes proposées | Les trois membres | contrat signé (§11) |

## 10. Conditions de validation

La sécurité V1 ne peut être déclarée validée que si :
1. la campagne porte sur le tag `v1-final` (`1c0ce8a`, 26/12/2026) ;
2. chaque métrique V1 a une valeur mesurée, un seuil, une preuve archivée et un statut ;
3. les 20 métriques du contrat sont renseignées sans valeur inventée ;
4. SEC-A1, SEC-C1 et SEC-I1 atteignent 100 % sur le périmètre défini ;
5. les hotspots Sonar sont examinés à 100 % ;
6. les preuves CI de Gitleaks et Trivy sont archivées ;
7. `npm audit` et Semgrep sont exécutés selon la configuration contractuelle ;
8. le registre de déploiements permet de calculer DF et CFR, ou l'absence de données est actée par l'équipe ;
9. la fiche UTI-4 contient des observations réelles ;
10. les parties 9.3, 9.5, 9.8 et 9.9 d'Emna sont intégrées au chapitre 9 et les preuves E1 à E8 sont vérifiables.

Sans ces éléments, la V1 reste **non validée**.

## 11. Bilan final E1 à E8

| Tâche | Statut | Preuve(s) exacte(s) | Prochaine action nécessaire |
|---|---|---|---|
| E1 | **partiel** | `.github/workflows/ci.yml` sur `v1-final` (jobs `secrets` Gitleaks 8.30.1, `audit-dependances` npm audit, `analyse-securite-statique` Semgrep 1.188.0) ; `.semgrepignore` ; `.github/workflows/cd.yml` (Trivy 0.69.3) ; `.gitleaksignore` ; `docs/mesures/v0/securite/gitleaks-baseline-v0.json` ; `docs/securite/preuves-jobs-securite.md` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2 et §3 | Archiver un run daté des jobs `secrets`, `audit-dependances`, `analyse-securite-statique` et du scan Trivy sur `v1-final` ; exécuter et archiver l'union Semgrep ; justifier chaque faux positif par écrit. |
| E2 | **partiel** | Tests présents et exécutés par `npm test` dans les jobs CI `tests-unitaires` et `tests-integration` ; `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` ; `docs/mesures/v0/securite/sonar-summary-v0.json` (3 hotspots, 0 %) | Calculer les taux SEC-A1, SEC-C1 et SEC-I1 par route ; exporter les 3 hotspots, statuer par écrit et archiver l'export. |
| E3 | **bloqué** | `docs/mesures/v1/dora/rapport-dora-v1.md` §4 (registre absent, colonnes attendues) ; `.github/workflows/cd.yml` ; `scripts/deploy.sh` ; `docs/staging.md` | Créer le registre versionné et y saisir les lignes réelles des runs `CD` (date, SHA, résultat, correctif). |
| E4 | **partiel** | `docs/mesures/v1/securite/rapport-securite-v1.md` (20 métriques, V1 non disponible) ; `docs/mesures/v1/securite/fiche-uti-4.md` ; `docs/mesures/v0/securite/` ; tag `v1-final` présent (`1c0ce8a`) ; aucune sortie brute datée et rattachée au tag | Rejouer sur `v1-final` : `npm audit`, Gitleaks, Semgrep, ZAP, Sonar et les tests d'autorisation, puis archiver les sorties brutes dans `docs/mesures/v1/securite/`. |
| E5 | **bloqué** | `docs/mesures/v1/dora/rapport-dora-v1.md` §5 (DF et CFR non calculables, 0 déploiement documenté) ; `docs/mesures/v0/dora/deployment-frequency-v0.json` ; `docs/mesures/v0/dora/change-failure-rate-v0.json` | Alimenter le registre E3 avec les déploiements réels, puis calculer DF et CFR avec preuve. |
| E6 | **partiel** | `docs/tableau-de-bord.md` (section Sécurité séparée avec les 20 lignes SEC sur la branche issue de `origin/develop` ; lignes DORA et UTI-4 dans les documents CONTROL) ; `docs/mesures/v1/securite/fiche-uti-4.md` (fiche sans observation réelle) | Réaliser les scénarios UTI-4 sur staging et remplir la fiche ; renseigner les valeurs V1 du tableau de bord après la campagne sur `v1-final`. |
| E7 | **terminé avec preuve** | `README.md` section « Sécurité (P07, P08, P17, P18) » : contrôles, commandes, jobs `secrets`, `audit-dependances` et `analyse-securite-statique` sur `v1-final`, état du tag, gestion des exceptions, liens ; `.gitleaksignore` ; `docs/mesures/v0/securite/gitleaks-baseline-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2 | Maintenir la section après chaque décision de CI ou de seuil. |
| E8 | **partiel** | `docs/rapport/control-securite-emna.md` (parties 9.3, 9.5, 9.8, 9.9 prêtes) ; aucun fichier source du chapitre 9 dans le dépôt ; PDF collectif du 24/12/2026 hors dépôt avec emplacements à compléter | Intégrer les quatre parties dans le chapitre 9 du rapport collectif et retirer les emplacements « à compléter », sans modifier les contributions d'Oumayma et de Mahran. |

**Décompte :** 1 tâche terminée avec preuve (E7), 5 tâches partielles (E1, E2, E4, E6, E8)
et 2 tâches bloquées (E3, E5). Aucune tâche n'est déclarée terminée sans preuve
vérifiable dans le dépôt.
