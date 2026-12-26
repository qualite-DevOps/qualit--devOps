# Bilan sécurité V0 / V1

> **Phase DMAIC :** CONTROL — tâche E4
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Référence V0 :** tag `v0-baseline`, commit `df92883`
> **Statut V1 :** non validée — aucune valeur V1 n'est mesurée
> **Date de rédaction :** 25/12/2026

## 1. Périmètre et méthode

Ce bilan reprend les 20 métriques de sécurité du contrat (`docs/contrat-qualite.md` §4.1).
Les valeurs V0 proviennent des rapports et fichiers archivés listés dans le tableau.
Les valeurs V1 finales attendent une campagne sur le tag `v1-final`, qui existe (tag annoté `f037ac0` sur le commit `1c0ce8a`, 26/12/2026).

Règle de preuve appliquée :
- une valeur n'est reportée que si elle est présente dans un fichier suivi par Git ;
- un résultat de branche reste un résultat intermédiaire et n'est pas une mesure V1 finale ;
- un fichier non suivi ou non archivé n'est pas utilisé comme preuve V1 ;
- aucune valeur n'est complétée par estimation si elle n'est pas mesurée dans un rapport.

## 2. Bilan des 20 métriques

| ID | Métrique | Seuil V1 | V0 archivé | V1 finale | Statut | Preuve |
|---|---|---|---|---|---|---|
| SEC-C1 | Taux de lectures cloisonnées | 100 % | non disponible | non disponible | non mesuré | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-C2 | Alertes ZAP « Application Error Disclosure » | 0 | non disponible | non disponible | non mesuré | aucun scan API authentifié archivé |
| SEC-C3 | Réponses 500 avec message interne | 0 % | non disponible | non disponible | non mesuré | aucun relevé V0 ou V1 archivé |
| SEC-C4 | Secrets Gitleaks sur l'historique | 0 ou faux positif justifié | 0 sur `df92883` ; 82 détections historiques (79 `generic-api-key`, 3 `curl-auth-user`) | non disponible | V0 partiel ; V1 non mesurée | `docs/mesures/v0/securite/rapport-securite-v0.md` §2, `gitleaks-v0.json`, `gitleaks-baseline-v0.json` |
| SEC-C5 | Fichiers téléversés suivis par Git | 0 | 10 PDF dans `storage/uploads` | non disponible | V0 mesuré ; V1 non mesurée | `docs/contrat-qualite.md` §4.1 |
| SEC-I1 | Taux d'écritures cloisonnées | 100 % | non disponible | non disponible | non mesuré | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-I2 | Champs protégés modifiables par affectation de masse | 0 | non disponible | non disponible | non mesuré | aucun test ou relevé archivé |
| SEC-I3 | Champs injectables dans les rapports HTML | 0 | non disponible | non disponible | non mesuré | aucun test ou relevé archivé |
| SEC-A1 | Rejet 401 des requêtes sans JWT / JWT invalide / JWT expiré | 100 %, 0 réponse 2xx, 0 réponse 500 | non disponible ; observation : JWT malformé → 500 | non disponible | non mesuré | `docs/mesures/v0/bilan-measure-v0.md` §4, `docs/mesures/v0/bilan-auth-fiabilite-v0.txt` |
| SEC-A2 | Rôles d'encadrant obtenus via `POST /api/auth/signup` | 0 | 2 (estimation revue, non mesuré) | non disponible | V0 estimation ; V1 non mesurée | `docs/contrat-qualite.md` §4.1, `docs/securite/modele-qualite.md` |
| SEC-A3 | Échecs de connexion acceptés avant 429 | ≤ 10, puis 429 | illimité (estimation revue, non mesuré) | non disponible | V0 estimation ; V1 non mesurée | `docs/contrat-qualite.md` §4.1 |
| SEC-A4 | Démarrage refusé si `JWT_SECRET` absent ou < 32 octets | oui | non (estimation revue, non mesuré) | non disponible | V0 estimation ; V1 non mesurée | `docs/contrat-qualite.md` §4.1 |
| SEC-A5 | Longueur minimale du mot de passe | ≥ 8 | 6 | non disponible | V0 mesuré ; V1 non mesurée | `docs/contrat-qualite.md` §4.1 |
| SEC-A6 | Security Hotspots SonarQube examinés | 100 % (note A) | 0 % (3 hotspots, note E) | non disponible | V0 mesuré ; V1 non mesurée | `docs/mesures/v0/securite/sonar-summary-v0.json` |
| SEC-R1 | Événements de sécurité journalisés | 100 % | 0 % (estimation revue, non mesuré) | non disponible | V0 estimation ; V1 non mesurée | `docs/contrat-qualite.md` §4.1 |
| SEC-R2 | Champs de traçabilité modifiables via l'API | 0 | non disponible | non disponible | non mesuré | aucun test ou relevé archivé |
| SEC-RS1 | Vulnérabilités `high` + `critical` des dépendances de production | 0 | 9 (2 critiques, 7 hautes) + 1 modérée | non disponible | V0 mesuré ; V1 non mesurée | `docs/mesures/v0/securite/npm-audit-v0.json`, `rapport-securite-v0.md` §1 |
| SEC-RS2 | Alertes Semgrep WARNING ou plus | 0 ou faux positif justifié | 0 avec `p/security-audit` seul ; union contractuelle non mesurée | non disponible | V0 partiel ; V1 non mesurée | `docs/mesures/v0/securite/semgrep-v0.json`, `rapport-securite-v0.md` §3 |
| SEC-RS3 | Avertissements ZAP baseline | 0 ou exception justifiée | 6 WARN, 0 FAIL | non disponible | V0 mesuré ; V1 non mesurée | `docs/mesures/v0/securite/zap-baseline-v0.json`, `rapport-securite-v0.md` §4 |
| SEC-RS4 | Fichiers non conformes acceptés au téléversement | 0 | non disponible | non disponible | non mesuré | aucun test ou relevé archivé |

## 3. Résultats intermédiaires disponibles

| Élément | Date | Résultat | Limite |
|---|---|---|---|
| Campagne de tests sur `develop` (`ad8489b`) | 18/12/2026 | 27 suites, 267 tests réussis, 0 échec ; lignes 72,01 %, branches 85,25 % | ne donne pas les taux SEC-A1, SEC-C1 et SEC-I1 par route ; n'est pas une mesure `v1-final` |
| Run CI [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) | 18/12/2026 | artefact `couverture` disponible au moment de la rédaction du bilan de couverture | run intermédiaire du 18/12/2026 sur `ad8489b`, pas une preuve V1 ; ce run ne contient pas de preuve du job `secrets` ni de scan Trivy |
| Vérifications locales Gitleaks P08 | date non documentée | 0 détection sur le répertoire et avec la baseline | vérification locale, pas une exécution CI |
| Scripts `utils/securityLogger.js`, `app.js` et middlewares | `develop` | code présent sur `develop` | la présence du code n'est pas une mesure du taux SEC-R1 ou SEC-C3 |

Sources : `docs/mesures/branche-travail/tests/bilan-couverture.md`,
`docs/securite/preuves-jobs-securite.md`, `docs/securite/resultats-sec-a1-c1-i1-hotspots.md`.

## 4. Comparaison avant / après vérifiée dans le dépôt (non mesurée)

Ces constats sont vérifiés par lecture du code, des workflows et de l'historique Git
sur le tag `v1-final` (`1c0ce8a`, 26/12/2026). Ils ne sont pas des mesures V1 : aucune
sortie brute datée et rattachée à ce tag n'est archivée.

| Élément | Avant (V0 ou estimation) | État vérifié dans le dépôt | Cible V1 | Statut |
|---|---|---|---|---|
| SEC-A2 — rôle à l'inscription (P01) | 2 rôles d'encadrant acceptés (estimation revue) | `validations/userValidation.js` n'accepte que `student` ; `controllers/auth.js` force `role: "student"` ; `tests/unit/signupRole.test.js` présent | 0 | constat de code et test présents ; V1 à mesurer |
| SEC-A1 — erreurs JWT (P02) | JWT malformé → HTTP 500 | `middlewares/errorHandler.js` convertit `JsonWebTokenError`, `TokenExpiredError` et `NotBeforeError` en 401 ; `tests/integration/jwt-errors.test.js` présent | 100 % par route | constat de code ; taux par route non mesuré |
| SEC-C1 / SEC-I1 — cloisonnement (P01) | non mesuré | `utils/accessControl.js` (`isProjectMember`, `canAccessProject`, `canAccessMeeting`) utilisé par `controllers/meetingController.js` et `controllers/ValidationController.js` ; tests `accessControl.test.js`, `meetingController.test.js`, `reportsAccess.test.js` présents | 100 % | constat de code ; taux par route non mesuré |
| SEC-A5 — longueur minimale du mot de passe | 6 | `validations/userValidation.js` impose toujours `.min(6)` | ≥ 8 | cible non atteinte dans le code |
| SEC-A3 — limitation des tentatives de connexion | illimité (estimation revue) | aucun middleware de limitation ni réponse 429 trouvé dans `app.js`, `middlewares/`, `controllers/` et `validations/` | ≤ 10, puis 429 | cible non atteinte dans le code |
| SEC-A4 — contrôle de `JWT_SECRET` au démarrage | non (estimation revue) | aucun contrôle d'absence ou de longueur (< 32 octets) de `JWT_SECRET` dans `server.js` ou `app.js` | oui | cible non atteinte dans le code |
| SEC-C5 — fichiers `storage` suivis par Git | 10 PDF | `git ls-files storage` renvoie 1 fichier : `storage/uploads/.gitkeep` ; `.gitignore` ignore `storage/uploads` sauf `.gitkeep` | 0 | 9 fichiers retirés ; 1 fichier technique reste suivi |
| SEC-R1 — journalisation de sécurité (P18) | 0 % (estimation revue) | `utils/securityLogger.js` et `requestIdMiddleware` présents ; `logRequestEvent` appelé dans `controllers/auth.js`, `middlewares/auth.js` et `middlewares/errorHandler.js` ; tests `securityLogger.test.js`, `securityLogging.test.js` présents | 100 % | code présent ; taux non mesuré |
| SEC-RS3 — en-têtes HTTP (P17) | 6 WARN ZAP, 0 FAIL | `app.js` utilise `helmet` avec CSP et ajoute `Permissions-Policy` ; `tests/integration/securityHeaders.test.js` présent | 0 ou exception justifiée | code présent ; ZAP V1 non exécuté |
| SEC-C4 — détection de secrets (P08) | 82 détections historiques ; 0 sur `df92883` | job `secrets` dans `.github/workflows/ci.yml` (Gitleaks 8.30.1), `.gitleaksignore` et baseline présents ; commit `579934c` et `4191dd4` dans l'historique | 0 ou faux positif justifié | configuration présente ; run CI à archiver |
| SEC-RS1 — dépendances (P07) | 9 vulnérabilités `high` + `critical`, 1 modérée | commit `bddaeee` (mise à jour `mongoose`, override `glob`) présent dans l'historique | 0 | audit V1 non remesuré ni archivé |
| SEC-RS2 — Semgrep | 0 avec `p/security-audit` seul | job `analyse-securite-statique` dans `.github/workflows/ci.yml` sur `v1-final` (Semgrep 1.188.0, union des 3 configs, `.semgrepignore`) | 0 ou faux positif justifié | configuration présente ; run non archivé ; union non mesurée |
| SEC-A6 — hotspots SonarQube | 3 hotspots, 0 % examinés, note E | état inchangé ; export détaillé absent du dépôt | 100 % (note A) | aucune revue possible sans nouvel export |

Où récupérer les preuves V1 manquantes :
- tag `v1-final` : existe (`f037ac0` → commit `1c0ce8a`) ; lancer la campagne sur ce tag ;
- sorties brutes (`npm audit --omit=dev --json`, Gitleaks, Semgrep, ZAP, SonarQube) : à exécuter sur un checkout propre du tag V1 et à archiver dans `docs/mesures/v1/securite/` ;
- run CI du job `secrets` et run CD (Trivy, smoke test, artefact `logs-staging-<tag>`) : GitHub Actions, puis archivage de l'URL, du numéro, de la date et du journal ;
- taux par route SEC-A1, SEC-C1, SEC-I1 : exécuter les tests d'autorisation sur le tag V1 et archiver un résultat par route ;
- hotspots : export SonarQube du projet `pfe-tracker-backend` (clé CI) ;
- UTI-4 : scénarios réels sur l'environnement `staging` (`docs/staging.md`) ;
- DORA : runs `CD` et artefacts `logs-staging-1.0.<run_number>` (90 jours).

## 5. Écarts et limites

1. Le tag `v1-final` existe dans le dépôt (`f037ac0` → commit `1c0ce8a`) ; aucune campagne datée et rattachée à ce tag n'est archivée.
2. Aucune sortie brute V1 de sécurité n'est archivée dans `docs/mesures/v1/securite/` :
   ni `npm audit`, ni Gitleaks, ni Semgrep, ni ZAP, ni SonarQube, ni résultats de tests d'autorisation.
3. SEC-C1, SEC-C2, SEC-C3, SEC-I1, SEC-I2, SEC-I3, SEC-R2 et SEC-RS4 n'ont aucune valeur mesurée en V0.
4. SEC-RS2 n'a été exécuté qu'avec `p/security-audit` ; la configuration contractuelle en union de trois jeux de règles n'est pas mesurée.
5. Les hotspots SonarQube restent à 0 % examinés ; l'export détaillé a été supprimé du dépôt.
6. Les valeurs historiques de secrets restent dans l'historique Git ; les rapports sont expurgés.
7. Les jobs CI `secrets`, `audit-dependances` et `analyse-securite-statique` et le scan image Trivy sont configurés sur `v1-final`, mais n'ont pas de preuve d'exécution archivée.
8. L'union des trois jeux Semgrep n'est pas attestée comme exécutée sur `v1-final`.
9. Les valeurs V0 marquées « estimation revue » ne sont pas des mesures outillées.
10. DF et CFR restent non calculables faute de registre de déploiements (`docs/mesures/v1/dora/rapport-dora-v1.md`).

## 6. Conditions de validation V1

La V1 sécurité ne peut être déclarée validée que si toutes les conditions suivantes sont remplies :
1. tag `v1-final` créé sur un commit identifié ;
2. campagne V1 exécutée sur ce tag, avec sorties brutes archivées ;
3. 20 métriques renseignées avec valeur, seuil, statut et preuve ;
4. SEC-A1, SEC-C1 et SEC-I1 calculés sur toutes les routes concernées, avec 100 % et 0 réponse 500 ;
5. hotspots SonarQube examinés et statués à 100 % ;
6. preuves CI du job `secrets` et du scan Trivy archivées ;
7. `npm audit` et Semgrep exécutés selon la configuration contractuelle ;
8. écarts V0/V1 explicités, sans déclarer une valeur non mesurée.

Tant que ces conditions ne sont pas remplies, le statut V1 reste **non validée**.
