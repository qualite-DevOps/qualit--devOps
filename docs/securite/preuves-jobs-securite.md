# Preuves des jobs de sécurité et faux positifs

> **Phase DMAIC :** CONTROL — tâche E1
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Références :** `.github/workflows/ci.yml`, `.github/workflows/cd.yml`, `.gitleaksignore`,
> `docs/mesures/v0/securite/rapport-securite-v0.md`

## 1. Jobs de sécurité présents dans les workflows

| Job | Workflow | Outil (version) | Commande | Preuve d'exécution |
|---|---|---|---|---|
| `secrets` | `.github/workflows/ci.yml` | Gitleaks 8.30.1 (SHA-256 vérifié) | `gitleaks dir . --redact --exit-code 1` et `gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1` | **manquante** — voir §4 |
| scan image | `.github/workflows/cd.yml` | Trivy 0.69.3 | `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1` | **manquante** — voir §4 |
| `npm audit` | — | npm audit | `npm audit --omit=dev --audit-level=high` | non présent dans la CI (vérifié dans les workflows) |
| Semgrep | — | Semgrep 1.188.0 | `semgrep scan --config p/security-audit --config p/nodejs --config p/owasp-top-ten` | non présent dans la CI (vérifié dans les workflows) |

Les vérifications locales Gitleaks de P08 sont décrites dans
`docs/mesures/v0/securite/rapport-securite-v0.md` §2.2.

## 2. Résultats historiques (V0)

Ces chiffres sont des constats archivés. Ils ne remplacent pas les preuves CI.

| Élément | Valeur | Emplacement |
|---|---|---|
| Détections Gitleaks sur l'historique | 82 : 79 `generic-api-key`, 3 `curl-auth-user` | `docs/mesures/v0/securite/gitleaks-v0.json` |
| Scan Gitleaks du commit de référence `df92883` | 0 détection | `docs/mesures/v0/securite/rapport-securite-v0.md` §2 |

## 3. Exceptions et faux positifs

La justification écrite existante se trouve dans
`docs/mesures/v0/securite/rapport-securite-v0.md` §2.2. Elle n'est pas dupliquée ici.

| Élément | Valeur | Emplacement |
|---|---|---|
| Détections acceptées et expurgées dans la baseline | 8 : 5 `jwt`, 3 `curl-auth-user` | `docs/mesures/v0/securite/gitleaks-baseline-v0.json` |
| Empreintes exclues | 6 lignes, 2 empreintes exactes (`sonar-issues.json`, `sonar-hotspots.json` au commit `cc80a20`) | `.gitleaksignore` |

Limite connue : les valeurs d'origine restent dans l'historique Git. Les rapports sont expurgés.

## 4. Preuves CI manquantes

| Élément à produire | Statut |
|---|---|
| Run GitHub Actions du job `secrets` : numéro de run, date, résultat | manquant |
| Sortie brute du job `secrets` archivée | manquante |
| Run GitHub Actions du scan image Trivy dans le CD : numéro de run, date, résultat | manquant |
| Run `npm audit` et run Semgrep dans la CI | non configurables en preuve CI : jobs absents des workflows |
