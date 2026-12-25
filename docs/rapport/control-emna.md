# Contribution CONTROL — Emna (Sécurité / DevSecOps)

> **Phase DMAIC :** CONTROL
> **Responsable :** Emna Jouini
> **Périmètre :** volet Sécurité (tâches CONTROL E1 à E8 ; documents produits pour E1 à E6)
> **Référence candidate à vérifier :** `d913acd` (commit sur lequel reposait `origin/develop` avant la fusion de la PR #54 `docs/emna-control` ; `origin/develop` est maintenant `5d32a89`, qui n'apporte que les documents de cette PR). Ce commit n'est pas une V1 validée.
> **Date de rédaction :** 25/12/2026
> **Statut :** contribution documentaire ; aucune validation V1

## 1. Réalisations

- Consolidation des preuves des jobs de sécurité dans `docs/securite/preuves-jobs-securite.md`.
- Suivi unique de SEC-A1, SEC-C1, SEC-I1 et des hotspots Sonar dans
  `docs/securite/resultats-sec-a1-c1-i1-hotspots.md`.
- Bilan sécurité V0/V1 des 20 métriques dans `docs/mesures/v1/securite/rapport-securite-v1.md`.
- Fiche UTI-4 créée sans résultat inventé dans `docs/mesures/v1/securite/fiche-uti-4.md`.
- Analyse des données DF/CFR dans `docs/mesures/v1/dora/rapport-dora-v1.md` :
  indicateurs non calculables faute de registre de déploiements.
- Lignes sécurité, DF/CFR et UTI-4 ajoutées à `docs/tableau-de-bord.md`, sans modifier les lignes Docker.
- Section Sécurité ajoutée à la fin de `README.md`, avec liens vers les documents de preuve.
- Contribution IMPROVE : `docs/rapport/improve-emna.md`, avec l'état vérifiable des actions de sécurité et les preuves V1 manquantes.

### 1.1 Statut des tâches CONTROL E1 à E8

| Tâche | Objet | Statut | Preuve disponible | Où récupérer la preuve manquante |
|---|---|---|---|---|
| E1 | Preuves des jobs de sécurité (Gitleaks CI, Trivy CD, `npm audit`, Semgrep) | **incomplète** | Workflows vérifiés dans `.github/workflows/ci.yml` (job `secrets`) et `.github/workflows/cd.yml` (Trivy) ; vérifications locales Gitleaks V0 dans `docs/securite/preuves-jobs-securite.md` | GitHub Actions : onglet Actions → workflow `CI` → job `secrets` ; workflow `CD` → job `livraison` → étape « Scanner l'image (bloque la publication) ». Archiver URL, numéro, date et journal dans `docs/mesures/v1/securite/`. |
| E2 | Taux SEC-A1, SEC-C1, SEC-I1 par route et revue des hotspots Sonar | **incomplète** | Constats V0, campagne intermédiaire du 18/12/2026 (267/267 tests) et liste des tests dans `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` ; `utils/accessControl.js` et tests d'autorisation présents | Résultats par route à produire sur le tag V1 (tests d'autorisation) ; export des 3 hotspots depuis SonarQube (projet CI `pfe-tracker-backend`, `.github/workflows/ci.yml`) ; archiver dans `docs/mesures/v1/securite/`. |
| E3 / E5 | DORA-DF et DORA-CFR (registre des déploiements) | **incomplète** ; **validation humaine nécessaire** pour distinguer E3 et E5 | Outillage CD vérifié (`.github/workflows/cd.yml`, `scripts/deploy.sh`, `docs/staging.md`) dans `docs/mesures/v1/dora/rapport-dora-v1.md` | GitHub Actions → workflow `CD` → runs sur `main`/`develop` ; artefact `logs-staging-1.0.<run_number>` (conservé 90 jours). Faire confirmer le contenu propre à E3 et E5. |
| E4 | Bilan sécurité V0/V1 des 20 métriques | **incomplète** | V0 archivé dans `docs/mesures/v0/securite/` ; tableau V0/V1 et constats de code dans `docs/mesures/v1/securite/rapport-securite-v1.md` | Mesures V1 sur le tag `v1-final` (absent) : sorties brutes `npm audit`, Gitleaks, Semgrep, ZAP, SonarQube, tests d'autorisation à archiver dans `docs/mesures/v1/securite/`. |
| E6 | Fiche UTI-4 (accès non autorisés, pertes de données) | **incomplète** ; **validation humaine nécessaire** pour les scénarios | Fiche prête sans valeur inventée dans `docs/mesures/v1/securite/fiche-uti-4.md` | Scénarios réels sur l'environnement `staging` (`docs/staging.md`) : date, environnement, résultat, preuve. |
| E7 | Intitulé et livrable non définis dans le dépôt | **validation humaine nécessaire** | — | Faire préciser l'intitulé et le livrable par l'équipe. |
| E8 | Intitulé et livrable non définis dans le dépôt | **validation humaine nécessaire** | — | Faire préciser l'intitulé et le livrable par l'équipe. |

Bilan : aucune tâche E1–E8 n'est « terminée avec preuve ». E1, E2, E3/E5, E4 et E6 sont incomplètes. E7, E8 et la répartition E3/E5 demandent une validation humaine.

Travaux antérieurs du périmètre, archivés dans Git :
- P07 : correction des dépendances (`bddaeee`), rapport `npm audit` V0 dans `docs/mesures/v0/securite/`.
- P08 : Gitleaks en CI (`579934c`), assainissement et ignores (`.gitleaksignore`, `4191dd4`),
  baseline et vérifications locales documentées (`334fefd`, `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2).
- P17/P18 : en-têtes HTTP et journalisation de sécurité (`0a89599`, `80d49da`) ;
  preuves de code dans `app.js`, `utils/securityLogger.js` et les middlewares.

## 2. Preuves disponibles

| Domaine | Preuve | Portée |
|---|---|---|
| Sécurité V0 | `docs/mesures/v0/securite/rapport-securite-v0.md` et fichiers `*-v0.json` | valeurs V0 de `npm audit`, Gitleaks, Semgrep, ZAP, SonarQube |
| Preuves CI | `docs/securite/preuves-jobs-securite.md` | jobs présents et preuves manquantes |
| Autorisations | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` | V0, intermédiaire 18/12/2026, V1 non disponible |
| Bilan sécurité | `docs/mesures/v1/securite/rapport-securite-v1.md` | 20 métriques, écarts et conditions de validation |
| DF/CFR | `docs/mesures/v1/dora/rapport-dora-v1.md` | données manquantes et outillage CD |
| UTI-4 | `docs/mesures/v1/securite/fiche-uti-4.md` | aucun résultat réel |
| Couverture intermédiaire | `docs/mesures/branche-travail/tests/bilan-couverture.md` | 267/267 tests réussis sur `develop` (`ad8489b`), 18/12/2026 ; run CI [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) (intermédiaire, pas une preuve V1) |

## 3. Écarts constatés

1. Le tag `v1-final` n'existe pas ; seul `v0-baseline` existe. Aucune valeur V1 finale n'est mesurée.
2. Le job CI `secrets` et le scan image Trivy n'ont pas de run archivé (numéro, date, URL, résultat).
3. `npm audit` et Semgrep ne sont pas configurés comme jobs CI.
4. SEC-C1, SEC-C2, SEC-C3, SEC-I1, SEC-I2, SEC-I3, SEC-R2 et SEC-RS4 n'ont aucune valeur mesurée en V0.
5. SEC-A1, SEC-C1 et SEC-I1 n'ont pas de taux mesuré ; les 267 tests intermédiaires ne donnent pas ces taux par route.
6. Les hotspots SonarQube restent à 0 % examinés ; l'export détaillé a été supprimé du dépôt.
7. SEC-RS2 n'a été exécuté qu'avec `p/security-audit`, pas avec l'union des trois jeux de règles.
8. Aucun registre de déploiements n'existe ; DF et CFR restent non calculables.
9. Le rapport DORA V0 cite le commit `fc5653b` (objet tag) au lieu de `df92883` ; écart documentaire.
10. Aucune mesure UTI-4 réelle n'est disponible.
11. Les valeurs d'origine de secrets restent dans l'historique Git ; les rapports sont expurgés.
12. Le run intermédiaire `50329706856` du 18/12/2026 (`ad8489b`) ne contient aucun job `secrets` ni scan Trivy ; son lien est reconstruit et vérifié, mais ce n'est pas une preuve V1.
13. Les tâches CONTROL E7 et E8 n'ont ni intitulé ni livrable définis dans le dépôt ; seuls E1 à E6 sont documentés.

## 4. Actions restantes

| Action | Responsable | Condition de sortie |
|---|---|---|
| Confirmer le commit V1 (candidat `d913acd` à vérifier, ou commit issu de la PR #54) et créer le tag `v1-final` sur ce commit | Équipe / Mahran | décision écrite, tag et commit identifiés |
| Archiver les sorties brutes V1 : `npm audit`, Gitleaks, Semgrep, ZAP, Sonar, tests d'autorisation | Emna | fichiers dans `docs/mesures/v1/securite/` |
| Obtenir un export SonarQube des hotspots, examiner et statuer les 3 hotspots | Emna | 100 % examinés, preuve archivée |
| Calculer SEC-A1, SEC-C1 et SEC-I1 sur toutes les routes concernées | Emna / Oumayma | taux, nombre de routes, sortie de tests |
| Archiver les runs CI du job `secrets` et du scan Trivy | Mahran / Emna | numéro de run, date, URL, résultat |
| Décider de l'ajout de `npm audit` et Semgrep en CI | Équipe | décision écrite et workflows mis à jour |
| Mettre en place un registre de déploiements staging ou archiver les runs CD | Mahran | lignes réelles avec date, SHA, version, résultat, correctif |
| Corriger la référence de commit du rapport DORA V0 ou la déclarer dans un erratum | Équipe | référence alignée sur `df92883` |
| Réaliser les scénarios UTI-4 | Emna / Équipe | 0 accès non autorisé, 0 perte de données observés |

### 4.1 Informations encore nécessaires et sources attendues

| # | Information manquante | Responsable / source attendue |
|---|---|---|
| 1 | Confirmation écrite du commit retenu pour la V1 (candidat `d913acd` à vérifier, ou commit issu de la PR #54) | Équipe / Mahran |
| 2 | Création du tag `v1-final` sur le commit retenu | Équipe / Mahran |
| 3 | Run CI du commit V1 : URL, numéro de run, date, statut ; sortie brute du job `secrets` (Gitleaks) et journal | Mahran / GitHub Actions (onglet Actions du dépôt) |
| 4 | Run CD du commit V1 : URL, numéro, date, commit, image, résultat du smoke test, URL et contenu de l'artefact `logs-staging-<tag>` ; résultat du scan Trivy | Mahran / GitHub Actions (workflow CD) et artefact `logs-staging-<tag>` |
| 5 | Relevés de déploiements staging réels : date, SHA, version, environnement, résultat, correctif, URL du run | Mahran / registre de déploiements ou runs CD GitHub Actions |
| 6 | Période d'observation retenue pour DF et CFR ; statut de DORA-LT et DORA-MTTR | Mahran / Équipe (contrat §7) |
| 7 | Sorties brutes V1 : `npm audit --omit=dev`, Gitleaks, Semgrep (union `p/security-audit` + `p/nodejs` + `p/owasp-top-ten`), ZAP authentifié, SonarQube | Emna / exécution sur le tag V1 |
| 8 | Export SonarQube des 3 hotspots (fichier, règle, ligne) et décisions de revue | Emna / SonarQube |
| 9 | Résultats des tests d'autorisation par route pour SEC-A1, SEC-C1 et SEC-I1 | Emna / Oumayma (tests) |
| 10 | Décision d'ajout de `npm audit` et Semgrep comme jobs CI, avec mise à jour des workflows | Équipe / Mahran |
| 11 | Scénarios UTI-4 réels : date, environnement, résultat, preuve | Emna / Équipe |
| 12 | Erratum ou correction du rapport DORA V0 (`fc5653b` objet tag → `df92883` commit) | Équipe |
| 13 | Intitulé et livrable des tâches CONTROL E7 et E8 | Emna / Équipe |
| 14 | Contenu propre à E3 et E5 (deux libellés pour le même document DORA) | Emna / Équipe |
| 15 | Validation du plan d'action `docs/analyse/plan-action.csv` et des seuils marqués † (contrat §10, D2) | Les trois membres |

## 5. Conditions de validation

La sécurité V1 ne peut être déclarée validée que si :
1. le tag `v1-final` existe et la campagne porte sur ce tag ;
2. chaque métrique V1 a une valeur mesurée, un seuil, une preuve archivée et un statut ;
3. les 20 métriques du contrat sont renseignées sans valeur inventée ;
4. SEC-A1, SEC-C1 et SEC-I1 atteignent 100 % sur le périmètre défini ;
5. les hotspots Sonar sont examinés à 100 % ;
6. les preuves CI de Gitleaks et Trivy sont archivées ;
7. `npm audit` et Semgrep sont exécutés selon la configuration contractuelle ;
8. le registre de déploiements permet de calculer DF et CFR, ou l'absence de données est actée par l'équipe ;
9. la fiche UTI-4 contient des observations réelles.

Sans ces éléments, la V1 reste **non validée**.
