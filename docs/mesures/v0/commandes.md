# Commandes de mesure — V0

Toutes les mesures doivent être exécutées sur le tag `v0-baseline`, sans modification du code.

## npm audit
npm audit --omit=dev --json > docs/mesures/v0/securite/npm-audit-v0.json

## Gitleaks — commit de référence (V0)
gitleaks git . --log-opts="df92883" --redact --exit-code 1

## Gitleaks — historique étendu (V0)
gitleaks git . --report-format json --report-path docs/mesures/v0/securite/gitleaks-v0.json --redact

## Gitleaks — vérifications P08 (branche ci/p08-gitleaks)
gitleaks version
gitleaks dir . --redact --exit-code 1
gitleaks git . --redact --baseline-path docs/mesures/v0/securite/gitleaks-baseline-v0.json --exit-code 1

La baseline `docs/mesures/v0/securite/gitleaks-baseline-v0.json` contient les 8 détections historiques acceptées et expurgées ; ne pas l'écraser avec le scan du commit de référence. `.gitleaksignore` est chargé automatiquement depuis la racine du dépôt.

## Semgrep
semgrep scan --config p/security-audit --metrics=off --json --output docs/mesures/v0/securite/semgrep-v0.json .

## OWASP ZAP
docker run --rm -t --mount "type=bind,source=<DOSSIER_SECURITE>,target=/zap/wrk" ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:5000 -J zap-baseline-v0.json -r zap-baseline-v0.html

## SonarQube
Analyse non finalisée dans cette baseline. Ne pas déclarer de résultat sans rapport effectivement généré.
