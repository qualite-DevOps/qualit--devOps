# CONTROL – Sécurité, DF/CFR et UTI-4 (Emna) — parties du chapitre 9

> Texte autonome prêt à intégrer au rapport collectif DMAIC.
> **Sections visées (PDF « Livrables phase Control », 24/12/2026) :** 9.3, 9.5,
> 9.8 et 9.9.
> **Source des tâches :** PDF « Control tâches par membre », page 3, section
> « 5. Emna Jouini : sécurité, DF et CFR », tâches E1 à E8 (24/12/2026).
> **Périmètre :** les 20 métriques de sécurité du contrat (`docs/contrat-qualite.md`
> §4.1), DF/CFR (tâches E3, E5, E6) et l'observation UTI-4 (tâche E6).
> **Références vérifiées :** tag annoté `v1-final` (`f037ac09b322a199f6e2df13c7c0b1ef069c5541`,
> créé le 26/12/2026 09:22:20 +0100) pointant sur le commit
> `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557` (merge PR #65, 26/12/2026 09:18:05 +0100,
> présent sur `origin/main`) ; `origin/develop` = `20bb76d0efa8c99a13a4ebd3589c08a3b495a669`
> (merge PR #68). Le commit `8fc6ebf` (25/12/2026 20:11:50) est déjà dans
> `origin/develop` et dans `v1-final`. `v1-final` n'est pas un ancêtre de `origin/develop`.
> **Date :** 26/12/2026.
> **Statut :** contribution documentaire ; aucune validation V1 (mesures absentes).
> **État du chapitre 9 :** aucun fichier source du chapitre 9 n'est présent dans le
> dépôt (seul `docs/rapport/analyze.tex` existe pour le chapitre Analyze). Le PDF
> collectif du 24/12/2026 disponible hors dépôt contient encore des emplacements
> « à compléter » en 9.3, 9.5, 9.8 et 9.9. Les parties ci-dessous fournissent le
> texte et les preuves d'Emna ; elles ne remplacent pas l'intégration dans le
> rapport collectif. Les contributions d'Oumayma et de Mahran ne sont pas modifiées.
> Aucune valeur V1 n'est inventée ; une valeur absente reste « non disponible ».

## 9.3 Re-mesure avec les mêmes outils

Cette partie reprend la re-mesure des 20 métriques de sécurité du contrat (§4.1).
Le tag `v1-final` existe : tag annoté `f037ac0` sur le commit `1c0ce8a`
(26/12/2026). La campagne V1 finale n'est toutefois pas exécutée ni archivée :
aucune sortie brute datée et rattachée à `v1-final` n'est présente dans
`docs/mesures/v1/securite/`. Les valeurs V0 archivées sont rappelées ci-dessous ;
les valeurs V1 restent « non disponible ». Le run CI `50329706856` du 18/12/2026
(`ad8489b`) est une campagne intermédiaire (267/267 tests) qui ne remplace pas la
re-mesure sur `v1-final`. Le run CD `51920755452` cité dans `docs/dora/journal.md`
(`success`, `2026-12-26T08:18:08Z`, SHA `1c0ce8a`) n'est ni un scan de sécurité
archivé ni un registre de déploiements.

### Configuration, exécution attestée et mesure absente

Trois niveaux sont distingués : la **configuration** est vérifiée dans les
fichiers versionnés sur `v1-final` ; l'**exécution attestée** exige un run daté et
archivé dans le dépôt, rattaché à `v1-final` ; la **mesure** exige une valeur
produite par ce run et archivée. Une configuration présente ne prouve pas une
exécution, et une exécution non archivée ne produit pas de mesure.

| Contrôle | Configuration vérifiée sur `v1-final` | Exécution attestée sur `v1-final` | Mesure V1 |
|---|---|---|---|
| Dépendances de production | Job CI `audit-dependances` : `npm audit --omit=dev --audit-level=high` | Aucun run archivé dans le dépôt | non disponible |
| Secrets | Job CI `secrets` : Gitleaks 8.30.1, répertoire et historique avec baseline | Aucun run archivé dans le dépôt | non disponible |
| Analyse statique | Job CI `analyse-securite-statique` : Semgrep 1.188.0, union `p/security-audit` + `p/nodejs` + `p/owasp-top-ten`, `--severity WARNING --severity ERROR --error --metrics=off` ; `.semgrepignore` exclut `docs/mesures/`, `tests/` et le rapport ZAP V0 | Aucun run archivé dans le dépôt ; l'union des trois jeux n'est pas attestée comme exécutée sur `v1-final` | non disponible |
| Analyse dynamique | Hors CI : ZAP baseline et scan API authentifié | Aucun scan V1 archivé dans le dépôt | non disponible |
| Hotspots et qualité | Job CI `quality-gate` : SonarQube 9.9.8.100196, scanner et Quality Gate | Run non archivé ; export détaillé des hotspots absent du dépôt | non disponible |
| Tests d'autorisation | Jobs CI `tests-unitaires` et `tests-integration` : `npm test` | Run intermédiaire `50329706856` du 18/12/2026 (`ad8489b`, 267/267 tests), hors `v1-final` | non disponible (aucun taux par route) |
| Image conteneur | Job CD `livraison` : Trivy 0.69.3 (`--severity HIGH,CRITICAL --ignore-unfixed --exit-code 1`) | Aucun run CD archivé comme preuve de sécurité | non disponible |

### Outils, versions et commandes

| Contrôle | Outil / version V0 | Commande prévue | Preuve V0 |
|---|---|---|---|
| Dépendances de production | `npm audit` (version npm non consignée dans le rapport de sécurité V0) | `npm audit --omit=dev --audit-level=high` ; sortie JSON : `npm audit --omit=dev --json` | `docs/mesures/v0/securite/npm-audit-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §1 |
| Secrets | Gitleaks 8.30.1 | `gitleaks dir . --redact --exit-code 1` ; `gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1` | `docs/mesures/v0/securite/gitleaks-v0.json` ; `docs/mesures/v0/securite/gitleaks-baseline-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §2 |
| Analyse statique | Semgrep 1.188.0 | `semgrep scan --config p/security-audit --config p/nodejs --config p/owasp-top-ten --metrics=off --severity WARNING --json` | `docs/mesures/v0/securite/semgrep-v0.json` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §3 |
| Analyse dynamique | OWASP ZAP 2.17.1 | ZAP baseline et scan API authentifié (mêmes scans qu'en V0) | `docs/mesures/v0/securite/zap-baseline-v0.json` ; `docs/mesures/v0/securite/zap-baseline-v0.html` ; `docs/mesures/v0/securite/rapport-securite-v0.md` §4 |
| Hotspots et qualité | SonarQube 9.9.8.100196 | Export `api/measures/component` et export détaillé des hotspots | `docs/mesures/v0/securite/sonar-summary-v0.json` ; `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §2 |
| Tests d'autorisation | Tests présents dans le dépôt (Jest 30 + Supertest, `npm test`) | `npm test` ; calcul du taux par route pour SEC-A1, SEC-C1 et SEC-I1 | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §1 ; `tests/unit/accessControl.test.js` ; `tests/unit/meetingController.test.js` ; `tests/unit/reportsAccess.test.js` ; `tests/unit/authMiddleware.test.js` ; `tests/integration/jwt-errors.test.js` ; `tests/integration/auth-flow.test.js` ; `tests/integration/securityLogging.test.js` |

### Différences inévitables à documenter

1. **Semgrep** : la mesure V0 a utilisé `p/security-audit` seul (23 règles, 0
   résultat, 3 fichiers de plus de 1 Mo ignorés). La configuration demandée pour
   la V1 est l'union `p/security-audit` + `p/nodejs` + `p/owasp-top-ten`. La V1
   doit utiliser cette union et consigner l'écart de périmètre avec la V0.
2. **Gitleaks** : la V0 distingue le scan du commit `df92883` (0 détection) et le
   scan de l'historique (82 détections : 79 `generic-api-key`, 3 `curl-auth-user`).
   La baseline V0 contient 8 détections historiques acceptées et expurgées
   (5 `jwt`, 3 `curl-auth-user`) ; `.gitleaksignore` exclut 2 empreintes exactes
   de fichiers SonarQube supprimés. La V1 doit utiliser les mêmes commandes et
   conserver la même baseline ou justifier tout changement.
3. **ZAP** : le scan baseline V0 a produit 62 PASS, 6 WARN, 0 FAIL sur
   `http://localhost:5000`. Le scan API authentifié n'a pas de résultat archivé
   dans le dépôt. La V1 doit produire les deux scans si la même couverture est
   demandée.
4. **SonarQube** : la V0 porte sur le projet `PFE-Backend-V0` (commit `df92883`,
   3 hotspots, 0 % examinés). La CI utilise la clé `pfe-tracker-backend`. L'export
   détaillé des hotspots a été supprimé du dépôt ; un nouvel export est nécessaire.
5. **Tests d'autorisation** : aucune sortie V0 ou intermédiaire ne donne le taux
   SEC-A1, SEC-C1 ou SEC-I1 par route. La réussite globale des 267 tests du
   18/12/2026 (`ad8489b`) n'est pas un taux par route et n'est pas une mesure V1.

### Tableau de re-mesure V0 / V1

| Métrique | Valeur V0 | Valeur V1 | Écart | Cible | Verdict |
|---|---|---|---|---|---|
| SEC-C1 | non disponible (estimation revue < 50 %) | non disponible | non mesuré | 100 % | non validée |
| SEC-C2 | non disponible | non disponible | non mesuré | 0 | non validée |
| SEC-C3 | non disponible | non disponible | non mesuré | 0 % | non validée |
| SEC-C4 | 0 sur `df92883` ; 82 détections historiques | non disponible | non mesuré en V1 | 0 ou faux positif justifié | non validée |
| SEC-C5 | 10 PDF suivis | non disponible | non mesuré en V1 | 0 (proposé † Emna) | non validée |
| SEC-I1 | non disponible (estimation revue : cloisonnement incomplet) | non disponible | non mesuré | 100 % | non validée |
| SEC-I2 | non disponible (estimation revue ≥ 7) | non disponible | non mesuré | 0 | non validée |
| SEC-I3 | non disponible (estimation revue ≥ 6 champs) | non disponible | non mesuré | 0 | non validée |
| SEC-A1 | non disponible ; observation : JWT malformé → 500 | non disponible | non mesuré | 100 %, 0 réponse 2xx, 0 réponse 500 | non validée |
| SEC-A2 | 2 (estimation revue) | non disponible | non mesuré | 0 | non validée |
| SEC-A3 | illimité (estimation revue) | non disponible | non mesuré | ≤ 10, puis 429 | non validée |
| SEC-A4 | non (estimation revue) | non disponible | non mesuré | oui | non validée |
| SEC-A5 | 6 | non disponible | non mesuré en V1 | ≥ 8 | non validée |
| SEC-A6 | 0 % examinés (3 hotspots, note E) | non disponible | non mesuré | 100 % (note A) (proposé † Emna) | non validée |
| SEC-R1 | 0 % (estimation revue) | non disponible | non mesuré | 100 % | non validée |
| SEC-R2 | non disponible (estimation revue ≥ 3) | non disponible | non mesuré | 0 | non validée |
| SEC-RS1 | 9 `high` + `critical` (2 critiques, 7 hautes) + 1 modérée | non disponible | non mesuré en V1 | 0 | non validée |
| SEC-RS2 | 0 avec `p/security-audit` seul ; union non mesurée | non disponible | non mesuré | 0 ou faux positif justifié | non validée |
| SEC-RS3 | 6 WARN, 0 FAIL | non disponible | non mesuré en V1 | 0 ou exception justifiée | non validée |
| SEC-RS4 | non disponible (estimation revue ≥ 2) | non disponible | non mesuré | 0 | non validée |

Sources des valeurs V0 : `docs/mesures/v0/securite/` et
`docs/mesures/v1/securite/rapport-securite-v1.md` §2 et §4.

## 9.5 Tableau de bord comparatif V0/V1

Le tableau de bord collectif est dans `docs/tableau-de-bord.md`. Sur la branche
documentaire issue de `origin/develop`, il contient une section séparée
`## Sécurité — Bilan V1 (Emna, 20 métriques SEC)` avec les 20 lignes SEC ; les
lignes de Mahran (maintenabilité et DORA) sont intactes. Les lignes DORA-DF,
DORA-CFR et UTI-4 restent ci-dessous et dans `docs/rapport/control-emna.md`. La
colonne V1 reste « non disponible » ou « non calculable » : aucune valeur V1 n'est
mesurée sur `v1-final` et aucun déploiement n'est archivé dans un registre.

| Indicateur | Valeur V0 | Valeur V1 | Écart / atteinte | Cible | Preuve |
|---|---|---|---|---|---|
| SEC-C1 | non disponible | non disponible | attente V1 ; code et tests présents | 100 % | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-C2 | non disponible | non disponible | tag `v1-final` présent ; campagne V1 non exécutée | 0 | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-C3 | non disponible | non disponible | tag `v1-final` présent ; campagne V1 non exécutée | 0 % | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-C4 | 0 sur `df92883` ; 82 détections historiques | non disponible | job CI `secrets` configuré sur `v1-final` ; run non archivé | 0 ou faux positif justifié | `docs/mesures/v0/securite/gitleaks-v0.json` ; `.github/workflows/ci.yml` |
| SEC-C5 | 10 PDF suivis | non disponible | 1 fichier suivi (`.gitkeep`) | 0 (proposé † Emna) | `docs/contrat-qualite.md` §4.1 |
| SEC-I1 | non disponible | non disponible | attente V1 ; code et tests présents | 100 % | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-I2 | non disponible | non disponible | tag `v1-final` présent ; campagne V1 non exécutée | 0 | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-I3 | non disponible | non disponible | tag `v1-final` présent ; campagne V1 non exécutée | 0 | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-A1 | non disponible | non disponible | erreurs JWT converties en 401 ; taux par route non mesuré | 100 %, 0 réponse 2xx, 0 réponse 500 | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-A2 | 2 (estimation revue) | non disponible | inscription limitée à `student` ; V1 à mesurer | 0 | `docs/contrat-qualite.md` §4.1 |
| SEC-A3 | illimité (estimation revue) | non disponible | aucune limitation 429 trouvée | ≤ 10, puis 429 | `docs/contrat-qualite.md` §4.1 |
| SEC-A4 | non (estimation revue) | non disponible | aucun contrôle de `JWT_SECRET` trouvé | oui | `docs/contrat-qualite.md` §4.1 |
| SEC-A5 | 6 | non disponible | minimum toujours 6 | ≥ 8 | `docs/contrat-qualite.md` §4.1 |
| SEC-A6 | 0 % (3 hotspots, note E) | non disponible | export détaillé absent | 100 % (note A) (proposé † Emna) | `docs/mesures/v0/securite/sonar-summary-v0.json` |
| SEC-R1 | 0 % (estimation revue) | non disponible | journalisation présente ; taux non mesuré | 100 % | `docs/contrat-qualite.md` §4.1 |
| SEC-R2 | non disponible | non disponible | tag `v1-final` présent ; campagne V1 non exécutée | 0 | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-RS1 | 9 (2 critiques, 7 hautes) + 1 modérée | non disponible | commit P07 `bddaeee` présent ; job CI `audit-dependances` configuré sur `v1-final` ; run non archivé | 0 | `docs/mesures/v0/securite/npm-audit-v0.json` ; `.github/workflows/ci.yml` |
| SEC-RS2 | 0 avec `p/security-audit` seul ; union non mesurée | non disponible | job CI `analyse-securite-statique` configuré sur `v1-final` ; run non archivé ; union non mesurée | 0 ou faux positif justifié | `docs/mesures/v0/securite/semgrep-v0.json` ; `.github/workflows/ci.yml` |
| SEC-RS3 | 6 WARN, 0 FAIL | non disponible | `helmet` et `Permissions-Policy` présents ; ZAP à refaire | 0 ou exception justifiée | `docs/mesures/v0/securite/zap-baseline-v0.json` |
| SEC-RS4 | non disponible | non disponible | tests Multer présents ; taux non archivé | 0 | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| DORA-DF | non mesurable (0 déploiement documenté) | non calculable | registre absent ; outil CD présent | 1 déploiement par fusion vers `main` | `docs/mesures/v1/dora/rapport-dora-v1.md` |
| DORA-CFR | non mesurable (0 déploiement documenté) | non calculable | registre absent ; correctifs non reliés | ≤ 20 % | `docs/mesures/v1/dora/rapport-dora-v1.md` |
| UTI-4 | non disponible (perte de données perçue 5/6, sans incident observé) | non disponible | fiche sans observation réelle | 0 accès non autorisé, 0 perte de données | `docs/mesures/v1/securite/fiche-uti-4.md` |

**Lecture des écarts.** Les écarts de code connus restent : SEC-A5 (minimum 6 au
lieu de 8), SEC-A3 (aucune limitation 429), SEC-A4 (aucun contrôle de
`JWT_SECRET`), SEC-C5 (`.gitkeep` suivi). Les valeurs V0 marquées « estimation
revue » ne sont pas des mesures outillées. Une valeur non mesurée n'est jamais
présentée comme un zéro ou une réussite.

## 9.8 Répartition individuelle Control

Cette partie ne décrit que la contribution d'Emna ; les lignes d'Oumayma et de
Mahran restent à compléter par leurs auteurs.

| Membre | Re-mesures / Responsabilité | Preuves (commits, PR, documents) | État |
|---|---|---|---|
| Emna | Sécurité (20 métriques), DF/CFR et suivi des seuils de sécurité ; registre des déploiements ; observation UTI-4 ; section Sécurité du README ; parties 9.3, 9.5, 9.8 et 9.9. | Documents : `docs/rapport/control-emna.md` ; `docs/securite/preuves-jobs-securite.md` ; `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` ; `docs/mesures/v1/securite/rapport-securite-v1.md` ; `docs/mesures/v1/securite/fiche-uti-4.md` ; `docs/mesures/v1/dora/rapport-dora-v1.md` ; `docs/mesures/v0/securite/` ; `docs/tableau-de-bord.md` (section Sécurité sur la branche documentaire issue de `origin/develop`) ; `README.md` section « Sécurité (P07, P08, P17, P18) ». Commits : `c4f1965` (P01), `7f50c39` (P02), `bddaeee` (P07), `4191dd4`, `579934c`, `334fefd` (P08), `80d49da` (P17/P18), `49a41c9`, `916be6b`, `46282c0`, `fc4401c`, `0a89599`, `758ffb0` (autres mesures de sécurité), `8fc6ebf` (finalisation CONTROL, 25/12/2026, déjà dans `origin/develop`). PR : #54 (`5d32a89`) ; #65 (merge vers `main` du 26/12/2026, commit `1c0ce8a`, tag `v1-final`) ; #68 (`20bb76d`, `origin/develop`) ; #31 (`fd9e9f0`, Gitleaks/P08). Runs : [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) (intermédiaire, non V1) ; run CD `51920755452` cité dans `docs/dora/journal.md` (non archivé comme scan ni registre). | Partiel : documentation et preuves V0 disponibles ; jobs CI `secrets`, `audit-dependances` et `analyse-securite-statique` configurés sur `v1-final` mais aucun run archivé ; V1, registre DF/CFR, taux par route, hotspots et UTI-4 manquants. |

## 9.9 Bilan de pérennisation

### Ce qui est automatisé

- **Gitleaks** : job CI `secrets` dans `.github/workflows/ci.yml` (Gitleaks 8.30.1,
  scan du répertoire et de l'historique avec baseline et `--redact`). Le run réel
  du job n'est pas archivé.
- **Tests** : les jobs CI `tests-unitaires` et `tests-integration` exécutent
  `npm test`, qui inclut les tests d'autorisation, d'en-têtes et de journalisation.
  Les taux SEC-A1, SEC-C1 et SEC-I1 par route ne sont pas calculés.
- **SonarQube** : job `quality-gate` présent dans la CI (scanner et Quality Gate).
  L'export détaillé des 3 hotspots reste à produire.
- **npm audit** : job CI `audit-dependances` présent sur `v1-final`
  (`npm audit --omit=dev --audit-level=high`) ; run non archivé.
- **Semgrep** : job CI `analyse-securite-statique` présent sur `v1-final`
  (Semgrep 1.188.0, union `p/security-audit` + `p/nodejs` + `p/owasp-top-ten`,
  `--severity WARNING --severity ERROR --error --metrics=off` ; `.semgrepignore`
  exclut `docs/mesures/`, `tests/` et le rapport ZAP V0) ; run non archivé et union
  des trois jeux non mesurée.
- **Trivy** : scan d'image dans le job CD `livraison` (Trivy 0.69.3) ; run CD non
  archivé.
- **Code et tests** : `utils/accessControl.js`, `utils/securityLogger.js`, `helmet`
  avec CSP et `Permissions-Policy`, et les tests associés sont présents ; ils ne
  remplacent pas les mesures V1.

### Ce qui reste manuel ou absent

- Les runs CI `secrets`, `audit-dependances` et `analyse-securite-statique` et le
  run CD Trivy ne sont pas archivés dans le dépôt ; l'union des trois jeux Semgrep
  n'est pas attestée comme exécutée sur `v1-final`.
- Les scans ZAP baseline et API authentifié ne sont pas dans la CI ; le scan API
  authentifié n'a pas de résultat archivé en V0.
- Les taux SEC-A1, SEC-C1 et SEC-I1 par route et la revue des hotspots sont
  manuels.
- Le registre des déploiements n'existe pas ; DF et CFR ne sont pas calculables.
- Aucune observation UTI-4 réelle n'est disponible.
- Le tag `v1-final` existe (commit `1c0ce8a`, 26/12/2026), mais aucune sortie brute
  datée et rattachée à ce tag n'est archivée ; les mesures V1 restent absentes.

### Risques résiduels

- Écarts de code non corrigés : SEC-A5 (minimum 6), SEC-A3 (aucune limitation 429),
  SEC-A4 (aucun contrôle de `JWT_SECRET`), SEC-C5 (`.gitkeep` suivi).
- Valeurs historiques de secrets toujours présentes dans l'historique Git (les
  rapports sont expurgés).
- 3 hotspots SonarQube non examinés (0 %) et export détaillé absent.
- Écart de propriétaire à confirmer : le PDF page 3 confie DF/CFR et l'observation
  UTI-4 à Emna, alors que le contrat §7 attribue DORA à Mahran et le contrat §5
  attribue UTI-4 à Oumayma.
- Contrat qualité non signé par les trois membres ; seuils † non validés.

### Prochaines actions

1. Confirmer la répartition PDF page 3 avec l'équipe ; le tag `v1-final` existe
   (commit `1c0ce8a`, 26/12/2026).
2. Créer le registre des déploiements avec des lignes réelles issues des runs CD,
   puis calculer DF et CFR.
3. Exécuter et archiver les sorties brutes V1 sur `v1-final` (`npm audit`, Gitleaks,
   Semgrep, ZAP, Sonar, tests d'autorisation par route) dans
   `docs/mesures/v1/securite/`.
4. Exporter et statuer les 3 hotspots ; corriger les écarts de code restants.
5. Réaliser les scénarios UTI-4 sur staging et remplir la fiche.
6. Intégrer les parties 9.3, 9.5, 9.8 et 9.9 dans le chapitre 9 du rapport
   collectif et retirer les emplacements « à compléter ».

## Captures et figures utilisables dans le rapport LaTeX

Le dépôt ne contient que cinq images versionnées, toutes des figures de la
phase Analyze, identiques sur `origin/develop` et sur `v1-final` (même blob Git).
Elles sont déjà référencées dans `docs/rapport/analyze.tex`. Aucune capture
d'écran de sécurité (CI, Gitleaks, Semgrep, ZAP, Sonar, tableau de bord) n'est
versionnée dans le dépôt.

| Figure | Chemin | Date | Version / commit | Référence LaTeX existante |
|---|---|---|---|---|
| Pareto des défauts | `docs/analyse/pareto.png` | 06/12/2026 | `a58b04f` (présente dans `v1-final` et `origin/develop`) | `\includegraphics{\analysefigdir pareto.png}`, label `fig:pareto` (`docs/rapport/analyze.tex`) |
| Pareto, lignes mesurées par outil seules | `docs/analyse/pareto-mesure-seule.png` | 06/12/2026 | `a58b04f` (présente dans `v1-final` et `origin/develop`) | `\includegraphics{\analysefigdir pareto-mesure-seule.png}`, label `fig:pareto-mesure` (`docs/rapport/analyze.tex`) |
| Ishikawa contrôle d'accès et authentification | `docs/analyse/ishikawa-1-controle-acces.png` | 06/12/2026 | `a58b04f` (présente dans `v1-final` et `origin/develop`) | `\includegraphics{\analysefigdir ishikawa-1-controle-acces.png}`, label `fig:ishikawa-1` (`docs/rapport/analyze.tex`) |
| Ishikawa fiabilité | `docs/analyse/ishikawa-2-fiabilite.png` | 06/12/2026 | `a58b04f` (présente dans `v1-final` et `origin/develop`) | `\includegraphics{\analysefigdir ishikawa-2-fiabilite.png}`, label `fig:ishikawa-2` (`docs/rapport/analyze.tex`) |
| Ishikawa maintenabilité | `docs/analyse/ishikawa-3-maintenabilite.png` | 06/12/2026 | `a58b04f` (présente dans `v1-final` et `origin/develop`) | `\includegraphics{\analysefigdir ishikawa-3-maintenabilite.png}`, label `fig:ishikawa-3` (`docs/rapport/analyze.tex`) |

Pour le chapitre 9, aucune capture de preuve n'est disponible : les captures
possibles (runs CI `secrets`, `audit-dependances` et `analyse-securite-statique`,
run CD Trivy, scan ZAP, export SonarQube des hotspots, résultat des scénarios
UTI-4) restent à produire et à archiver avant intégration dans le PDF collectif.
