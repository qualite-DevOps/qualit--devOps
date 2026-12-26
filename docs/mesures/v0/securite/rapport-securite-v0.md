# Rapport de sécurité — Baseline V0

## Contexte
- Référence : tag `v0-baseline`
- Commit : `df92883`
- Périmètre : mesures de sécurité du backend, sans correction du code.

## 1. npm audit
- Commande : `npm audit --omit=dev --json`
- Résultat : 10 vulnérabilités.
- Détail : 1 modérée, 7 élevées, 2 critiques.
- Interprétation : présence de dépendances présentant des vulnérabilités à analyser.
- Preuve : `securite/npm-audit-v0.json`.

## 2. Gitleaks

### 2.1 Mesure V0
- Version : 8.30.1.
- Scan du commit de référence (`df92883`) : 0 détection.
- Scan étendu de l'historique (rapport `securite/gitleaks-v0.json`) : 82 détections, réparties en 79 `generic-api-key` et 3 `curl-auth-user`.
- Classification P08 : les 79 `generic-api-key` sont des faux positifs — ils portent sur le champ `key` (identifiants techniques de 76 issues et 3 hotspots SonarQube) dans `docs/mesures/v0/sonar-issues.json` et `docs/mesures/v0/sonar-hotspots.json`, supprimés du dépôt depuis. Les 3 `curl-auth-user` correspondent à des identifiants par défaut d'une instance SonarQube locale dans d'anciennes commandes de documentation, retirées des fichiers courants.
- Attention : ces détections historiques ne concernent pas le code applicatif ni le commit de référence `df92883` ; elles ne doivent pas être confondues avec le scan du commit de référence.
- Preuve initiale : `securite/gitleaks-v0.json` (rapport expurgé).

### 2.2 Remédiation P08 (branche `ci/p08-gitleaks`)
- **Rapport Newman** : 5 JWT historiques détectés dans `docs/mesures/branche-travail/fiabilite/newman/rapport-execution-newman.json` (2 variables d'environnement et 3 en-têtes `Authorization`). Le rapport a été assaini avec `scripts/analyse/newman_assainir.py` ; il reste un JSON valide et conserve statistiques, timings, assertions et corps de réponse, sans JWT résiduel.
- **Faux positifs Sonar** : `.gitleaksignore` à la racine exclut uniquement les deux empreintes exactes des fichiers `sonar-issues.json` et `sonar-hotspots.json` au commit `cc80a20` (règle `generic-api-key`, ligne 1). La règle `generic-api-key` n'est pas désactivée globalement.
- **Baseline** : `securite/gitleaks-baseline-v0.json` contient les 8 détections historiques acceptées et expurgées (`--redact`) : 5 `jwt` (commit `81585f7`, rapport Newman historique) et 3 `curl-auth-user` (commits `cc80a20` et `e37a79f`, documentation historique). Aucune nouvelle détection n'y est ajoutée.
- **Vérifications locales (Gitleaks 8.30.1)** :
  - `gitleaks dir . --redact --exit-code 1` : 0 détection.
  - `gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1` : 0 nouvelle détection, exit 0.
  - `gitleaks git . --log-opts="df92883" --redact` : 0 détection.
  - Sans baseline, l'historique avec `.gitleaksignore` seul remonte les 8 détections couvertes (exit 1), ce qui confirme que le job échoue sur toute détection non couverte.
- **CI** : job indépendant `secrets` dans `.github/workflows/ci.yml`, Gitleaks 8.30.1 épinglé avec contrôle SHA-256 de l'archive, `actions/checkout@v4` avec `fetch-depth: 0`, scan du répertoire puis scan de l'historique avec la baseline, `--redact` et `--exit-code 1`.
- **Limites / restant à confirmer** : l'exécution réelle du job sur GitHub Actions reste à confirmer (non exécutée localement) ; l'historique Git contient toujours les valeurs d'origine (non réécrit), la baseline et le rapport `gitleaks-v0.json` étant expurgés ; les identifiants par défaut historiques restent dans l'historique Git.
- **Preuves** : `.gitleaksignore`, `securite/gitleaks-baseline-v0.json`, `securite/gitleaks-v0.json`, `.github/workflows/ci.yml`, `docs/mesures/branche-travail/fiabilite/newman/rapport-execution-newman.json`.

## 3. Semgrep
- Version : 1.188.0.
- Configuration : `p/security-audit`.
- Résultat : 23 règles exécutées, 0 finding.
- Limite : 3 fichiers de plus de 1 Mo ont été ignorés.
- Preuve : `securite/semgrep-v0.json`.

## 4. OWASP ZAP
- Version : 2.17.1.
- Cible : `http://localhost:5000`.
- Résultat : 62 PASS, 6 WARN, 0 FAIL.
- Alertes : en-têtes CSP, CORP, Permissions-Policy, X-Powered-By, X-Content-Type-Options et contenu cacheable.
- Interprétation : les avertissements concernent principalement les en-têtes HTTP et les politiques de cache. Ils nécessitent une analyse avant toute correction.
- Preuves : `securite/zap-baseline-v0.json` et `securite/zap-baseline-v0.html`.

## 5. SonarQube

- Version serveur : 9.9.8.100196.
- Projet : `PFE-Backend-V0`.
- Référence analysée : `v0-baseline` (`df92883`).
- Fichiers indexés : 51, dont 41 fichiers JavaScript analysés.
- Quality Gate : Passed.
- Bugs : 0.
- Vulnérabilités détectées : 0.
- Security Hotspots : 3, avec 0 % examinés.
- Security Review Rating : E.
- Security Rating : A.
- Reliability Rating : A.
- Maintainability Rating : A.
- Code Smells : 67.
- Dette technique estimée : 3 h 21 min.
- Duplication : 0 %.

**Couverture :** 0 % affiché par SonarQube, car aucun rapport de couverture n'a été importé. 653 lignes sont à couvrir.

**Interprétation :** le Quality Gate est passé et aucun bug ou vulnérabilité n'a été détecté par cette analyse. Toutefois, les trois Security Hotspots restent à examiner. Le résultat de couverture ne permet pas de conclure sur la couverture réelle des tests.

- Preuve : `securite/sonar-summary-v0.json`..
## 6. Contrôles d'autorisation et accès aux propriétés

Une analyse statique manuelle des routes, middlewares, contrôleurs et modèles a été réalisée.

| ID | Constat | Risque indicatif |
|---|---|---|
| SEC-01 | La récupération des réunions utilise `Meeting.find()` sans filtrage par utilisateur ou projet. | Élevé |
| SEC-02 | La consultation, modification et suppression d'une réunion par identifiant ne vérifient pas systématiquement son propriétaire. | Élevé |
| SEC-03 | La validation de l'association entre une réunion et le projet de la tâche est incomplète ou commentée. | Moyen |
| SEC-04 | La récupération des validations d'une tâche ne vérifie pas systématiquement l'appartenance du superviseur au projet concerné. | Élevé |
| SEC-05 | L'inscription publique accepte des rôles de superviseur transmis dans le corps de la requête, sans mécanisme d'approbation observé dans le code examiné. | Élevé |
| SEC-06 | La route de consultation des versions de rapports impose le rôle superviseur alors que sa documentation annonce également les étudiants. | Moyen |
| SEC-07 | Le contrôleur utilise une propriété `project` sur le modèle Meeting, alors que cette propriété n'apparaît pas dans le schéma examiné. Ce point reste à confirmer en exécution. | À confirmer |

**Contrôles positifs observés :**
- Vérification du JWT et récupération de l'utilisateur dans le middleware d'authentification.
- Contrôle des rôles sur plusieurs routes.
- Vérification de l'accès au projet dans certaines opérations liées aux rapports.
- Vérification de l'association du superviseur au projet dans le processus de validation des tâches.

**Limites :**
- Analyse statique du code uniquement.
- Les constats n'ont pas tous été confirmés par des tests dynamiques.
- Les niveaux de risque sont indicatifs.

## Conclusion

Les mesures npm audit, Gitleaks, Semgrep, OWASP ZAP et SonarQube ont produit des résultats exploitables sur la baseline V0.

L'analyse statique manuelle des autorisations a également identifié sept points à examiner, dont plusieurs risques potentiels de contrôle d'accès.

Les résultats mettent notamment en évidence des dépendances vulnérables, des alertes sur les en-têtes HTTP, des Security Hotspots non examinés et des problèmes potentiels de contrôle d'accès.

Les tests dynamiques d'autorisation restent à réaliser. Les résultats de mesure constituent la référence pour la phase ANALYZE, puis pour la phase IMPROVE.

Aucune correction du code source n'a été effectuée pendant cette phase de mesure.
