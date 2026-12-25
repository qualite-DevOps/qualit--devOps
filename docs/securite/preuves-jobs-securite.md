# Preuves des jobs de sécurité et faux positifs

> **Phase DMAIC :** CONTROL — tâche E1
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Références :** `.github/workflows/ci.yml`, `.github/workflows/cd.yml`, `.gitleaksignore`,
> `docs/mesures/v0/securite/rapport-securite-v0.md`

## 1. Jobs de sécurité présents dans les workflows

| Job | Workflow | Outil (version) | Commande | Preuve d'exécution |
|---|---|---|---|---|
| `secrets` | `.github/workflows/ci.yml` | Gitleaks 8.30.1 (SHA-256 vérifié) | `gitleaks dir . --redact --exit-code 1` et `gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1` | **preuve CI manquante** — voir §4 |
| scan image | `.github/workflows/cd.yml` | Trivy 0.69.3 | `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1` | **preuve CI manquante** — voir §4 |
| `npm audit` | — | npm audit | `npm audit --omit=dev --audit-level=high` | non présent dans la CI (vérifié dans les workflows) |
| Semgrep | — | Semgrep 1.188.0 | `semgrep scan --config p/security-audit --config p/nodejs --config p/owasp-top-ten` | non présent dans la CI (vérifié dans les workflows) |

Les vérifications locales Gitleaks de P08 sont décrites dans
`docs/mesures/v0/securite/rapport-securite-v0.md` §2.2.

## 2. Résultats historiques (V0)

Ces chiffres sont des constats archivés. Ils ne remplacent pas les preuves CI.

| Élément | Valeur | Emplacement |
|---|---|---|
| Détections Gitleaks sur l'historique | 82 : 79 `generic-api-key`, 3 `curl-auth-user` | `docs/mesures/v0/securite/gitleaks-v0.json` |
| Scan Gitleaks du commit de référence `df92883` | 0 détection | `docs/mesures/v0/securite/rapport-securite-v0.md` §2.1 |
| SonarQube V0 (analyse du 05/12/2026) | 0 bug, 0 vulnérabilité, 3 hotspots, 0 % examinés, note de revue E | `docs/mesures/v0/securite/sonar-summary-v0.json` |
| Semgrep V0 (configuration `p/security-audit` seule) | 0 finding | `docs/mesures/v0/securite/semgrep-v0.json` |
| npm audit V0 | 10 vulnérabilités : 1 modérée, 7 élevées, 2 critiques | `docs/mesures/v0/securite/npm-audit-v0.json` |
| ZAP baseline V0 | 62 PASS, 6 WARN, 0 FAIL | `docs/mesures/v0/securite/zap-baseline-v0.json` |

## 3. Exceptions et faux positifs

La justification écrite existante se trouve dans
`docs/mesures/v0/securite/rapport-securite-v0.md` §2.2. Elle n'est pas dupliquée ici.

| Élément | Valeur | Emplacement |
|---|---|---|
| Détections acceptées et expurgées dans la baseline | 8 : 5 `jwt`, 3 `curl-auth-user` | `docs/mesures/v0/securite/gitleaks-baseline-v0.json` |
| Empreintes exclues | 6 lignes, 2 empreintes exactes (`sonar-issues.json`, `sonar-hotspots.json` au commit `cc80a20`) | `.gitleaksignore` |

Limite connue : les valeurs d'origine restent dans l'historique Git. Les rapports sont expurgés.

## 4. Exécutions déjà documentées

Ces exécutions sont locales ou issues d'outils V0. Elles servent de preuve technique,
mais elles ne constituent pas une exécution du job CI `secrets` ni du scan Trivy.

| Exécution documentée | Date | Résultat | Source |
|---|---|---|---|
| Gitleaks local, répertoire : `gitleaks dir . --redact --exit-code 1` | date non documentée | 0 détection | `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2 |
| Gitleaks local, historique avec baseline : `gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1` | date non documentée | 0 nouvelle détection, code de sortie 0 | même source |
| Gitleaks local, commit de référence : `gitleaks git . --log-opts="df92883" --redact` | date non documentée | 0 détection | même source |
| Gitleaks local, historique avec `.gitleaksignore` seul, sans baseline | date non documentée | 8 détections couvertes, code de sortie 1 | même source |
| Campagne de tests et couverture (pas un job de sécurité) | 18/12/2026 | 27 suites, 267/267 tests, artefact `couverture` du run `50329706856` sur `develop` (`ad8489b`) | `docs/mesures/branche-travail/tests/bilan-couverture.md` §8 |

## 5. Preuves CI manquantes

| Élément à produire | Statut |
|---|---|
| Run GitHub Actions du job `secrets` : numéro de run, date, résultat | **manquant** |
| URL du run `secrets` et sortie brute archivée | **manquantes** |
| Run GitHub Actions du scan image Trivy dans le CD : numéro de run, date, résultat | **manquant** |
| URL du run Trivy et journal de l'étape de scan archivés | **manquantes** |
| Exécution du job `secrets` sur la branche ou le commit de référence | **non documentée** |
| Run `npm audit` en CI | **job absent** des workflows |
| Run Semgrep en CI | **job absent** des workflows |

Aucune URL de run n'est inventée. Aucune preuve CI de sécurité n'est déclarée acquise.
