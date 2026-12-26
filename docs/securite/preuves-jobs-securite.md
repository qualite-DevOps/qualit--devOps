# Preuves des jobs de sécurité et faux positifs

> **Phase DMAIC :** CONTROL — tâche E1
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Références :** `.github/workflows/ci.yml`, `.github/workflows/cd.yml`, `.gitleaksignore`,
> `.semgrepignore`, `docs/mesures/v0/securite/rapport-securite-v0.md`
> **Configuration vérifiée sur :** tag `v1-final` (`f037ac0` → commit `1c0ce8a`, 26/12/2026)

## 1. Jobs de sécurité présents dans les workflows

| Job | Workflow | Outil (version) | Commande | Preuve d'exécution |
|---|---|---|---|---|
| `secrets` | `.github/workflows/ci.yml` | Gitleaks 8.30.1 (SHA-256 vérifié) | `gitleaks dir . --redact --exit-code 1` et `gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1` | **preuve CI manquante** — voir §4 |
| scan image | `.github/workflows/cd.yml` | Trivy 0.69.3 | `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1` | **preuve CI manquante** — voir §4 |
| `audit-dependances` (`npm audit`) | `.github/workflows/ci.yml` | npm audit | `npm audit --omit=dev --audit-level=high` | Configuration présente sur `v1-final` ; **preuve CI manquante** — voir §4 |
| `analyse-securite-statique` (Semgrep) | `.github/workflows/ci.yml` | Semgrep 1.188.0 | `semgrep scan --config p/security-audit --config p/nodejs --config p/owasp-top-ten --severity WARNING --severity ERROR --error --metrics=off` | Configuration présente sur `v1-final` ; **preuve CI manquante** — voir §4 |

Les vérifications locales Gitleaks de P08 sont décrites dans
`docs/mesures/v0/securite/rapport-securite-v0.md` §2.2.

Le job `analyse-statique` de `.github/workflows/ci.yml` exécute Lizard, Madge et jscpd.
Semgrep et `npm audit` sont dans des jobs séparés (`analyse-securite-statique` et
`audit-dependances`) sur `v1-final`. `.semgrepignore` exclut `docs/mesures/`,
`tests/` et `docs/mesures/v0/securite/zap-baseline-v0.html` de Semgrep.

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
| Campagne de tests et couverture (pas un job de sécurité) | 18/12/2026 | 27 suites, 267/267 tests, artefact `couverture` du run [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) sur `develop` (`ad8489b`) | `docs/mesures/branche-travail/tests/bilan-couverture.md` §8 |

Le lien du run `50329706856` est reconstruit à partir de l'URL distante du dépôt
(`git remote -v` : `https://github.com/qualite-DevOps/qualit--devOps.git`) et de
l'identifiant du run. Vérification du 25/12/2026 : workflow `CI`, run n° 24,
commit `ad8489b`, date 18/12/2026, conclusion `success`. Les jobs de ce run sont
`build`, `verif-commits` (ignoré), `analyse-statique`, `tests-unitaires`,
`tests-integration` et `artefact`. Ce run ne contient aucun job `secrets` ni
scan Trivy. C'est un run **intermédiaire** du 18/12/2026 : ce n'est ni une
preuve V1 ni une preuve de sécurité.

## 5. Preuves CI manquantes

| Élément à produire | Statut |
|---|---|
| Run GitHub Actions du job `secrets` : numéro de run, date, résultat | **manquant** |
| URL du run `secrets` et sortie brute archivée | **manquantes** |
| Run GitHub Actions du scan image Trivy dans le CD : numéro de run, date, résultat | **manquant** |
| URL du run Trivy et journal de l'étape de scan archivés | **manquantes** |
| Exécution du job `secrets` sur le commit `v1-final` | **non documentée** |
| Run CI `audit-dependances` (`npm audit`) sur `v1-final` | **configuré, run non archivé** |
| Run CI `analyse-securite-statique` (Semgrep) sur `v1-final` | **configuré, run non archivé** |

Aucune URL de run n'est inventée. Aucune preuve CI de sécurité n'est déclarée acquise.

## 6. Où récupérer les preuves manquantes

| Preuve | Emplacement exact dans le dépôt |
|---|---|
| Run CI du job `secrets` | GitHub Actions → workflow `CI` → run du commit V1 → job `secrets` (étapes « Scanner le repertoire courant » et « Scanner l'historique Git ») ; copier l'URL, le numéro, la date et le journal dans `docs/mesures/v1/securite/`. |
| Run CD et scan Trivy | GitHub Actions → workflow `CD` → run du commit V1 → job `livraison` → étape « Scanner l'image (bloque la publication) » ; copier l'URL, le numéro, la date et le journal. |
| Smoke test et journal staging | Même run `CD` → job `staging` → artefact `logs-staging-<tag>` (conservé 90 jours) et résumé du run. |
| `npm audit` et Semgrep | Exécuter les commandes du contrat (§6) sur un checkout propre du tag V1 ; archiver les sorties brutes dans `docs/mesures/v1/securite/`. |
| Secrets et faux positifs | `.gitleaksignore` et `docs/mesures/v0/securite/gitleaks-baseline-v0.json`. |
