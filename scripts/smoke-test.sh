#!/usr/bin/env bash
# /health + un appel fonctionnel qui traverse l'application jusqu'a la base.
set -euo pipefail
BASE_URL="${BASE_URL:-http://localhost:5000}"

curl -fsS "$BASE_URL${HEALTH_PATH:-/health}"
echo

code="$(curl -s -o /dev/null -w '%{http_code}' -X POST "$BASE_URL/api/auth/signin" \
  -H 'Content-Type: application/json' \
  -d '{"email":"smoke@example.com","password":"compte-inexistant"}')"
[ "$code" = "401" ] || { echo "signin : 401 attendu, recu $code" >&2; exit 1; }
echo "Smoke test OK"
