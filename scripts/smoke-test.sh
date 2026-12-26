#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Smoke test apres deploiement (REL-AV-01).
#
# 1. GET /health : plusieurs essais. Succes si HTTP 200 avec {"status":"ok"}.
# 2. POST /api/auth/signin avec un compte inexistant : 401 attendu.
#
# Codes de sortie : 0 succes, 1 echec, 2 erreur d'usage.
#
# Usage :
#   ./scripts/smoke-test.sh [url_health] [tentatives] [delai_secondes]
#
# Sans url_health, le script utilise :
#   ${BASE_URL:-http://localhost:5000}${HEALTH_PATH:-/health}
#
# Exemples :
#   ./scripts/smoke-test.sh
#   ./scripts/smoke-test.sh http://localhost:5000/health 10 2
#
# Variables :
#   BASE_URL        URL de base sans chemin (defaut http://localhost:5000)
#   HEALTH_PATH     chemin de sante (defaut /health)
#   ATTEMPTS        nombre de tentatives (defaut 5)
#   DELAY_SECONDS   attente entre deux tentatives en secondes (defaut 2)
#   CURL_TIMEOUT    timeout par requete en secondes (defaut 5)
#
# Le script n'a besoin que de bash et curl. Il n'ecrit aucun jeton ni secret.
# ---------------------------------------------------------------------------
set -uo pipefail

BASE_URL="${BASE_URL:-http://localhost:5000}"
HEALTH_PATH="${HEALTH_PATH:-/health}"
URL_ARG="${1:-}"
ATTEMPTS="${2:-${ATTEMPTS:-5}}"
DELAY_SECONDS="${3:-${DELAY_SECONDS:-2}}"
CURL_TIMEOUT="${CURL_TIMEOUT:-5}"

usage() {
  echo "Usage : $0 [url_health] [tentatives] [delai_secondes]" >&2
  echo "Exemple : $0 http://localhost:5000/health 5 2" >&2
}

if [ -n "$URL_ARG" ]; then
  URL="$URL_ARG"
else
  URL="${BASE_URL}${HEALTH_PATH}"
fi

case "$URL" in
  http://* | https://*) ;;
  *)
    echo "ERREUR : l'URL doit commencer par http:// ou https:// (recu : $URL)." >&2
    usage
    exit 2
    ;;
esac
case "$ATTEMPTS" in
  '' | *[!0-9]* | 0)
    echo "ERREUR : le nombre de tentatives doit etre un entier positif (recu : $ATTEMPTS)." >&2
    exit 2
    ;;
esac
if ! command -v curl >/dev/null 2>&1; then
  echo "ERREUR : curl est requis." >&2
  exit 2
fi

# Origine utilisee pour /api/auth/signin.
if [ -n "$URL_ARG" ]; then
  if [[ "$URL" =~ ^(https?://[^/]+) ]]; then
    SIGNIN_BASE="${BASH_REMATCH[1]}"
  else
    SIGNIN_BASE="${BASE_URL%/}"
  fi
else
  SIGNIN_BASE="${BASE_URL%/}"
fi

BODY_FILE="$(mktemp "${TMPDIR:-/tmp}/smoke-health-XXXXXX")"
trap 'rm -f "$BODY_FILE"' EXIT

echo "Smoke test /health : $URL"
echo "Tentatives : $ATTEMPTS, delai : ${DELAY_SECONDS}s, timeout : ${CURL_TIMEOUT}s"
echo "Date : $(date -Is)"

HEALTH_OK=0
for attempt in $(seq 1 "$ATTEMPTS"); do
  HTTP_CODE="$(curl -sS -o "$BODY_FILE" -w '%{http_code}' --max-time "$CURL_TIMEOUT" "$URL" 2>/dev/null || true)"
  BODY="$(head -c 300 "$BODY_FILE" 2>/dev/null || true)"
  echo "Tentative $attempt/$ATTEMPTS : HTTP ${HTTP_CODE:-000} — corps : ${BODY:-<vide>}"

  if [ "$HTTP_CODE" = "200" ] && printf '%s' "$BODY" | grep -q '"status"[[:space:]]*:[[:space:]]*"ok"'; then
    echo "RESULTAT /health : SUCCES — /health repond 200 avec status ok."
    HEALTH_OK=1
    break
  fi

  if [ "$attempt" -lt "$ATTEMPTS" ]; then
    sleep "$DELAY_SECONDS"
  fi
done

if [ "$HEALTH_OK" -ne 1 ]; then
  echo "RESULTAT : ECHEC — /health n'a pas repondu 200 avec status ok apres $ATTEMPTS tentative(s)." >&2
  exit 1
fi

SIGNIN_URL="${SIGNIN_BASE}/api/auth/signin"
SIGNIN_CODE="$(curl -sS -o /dev/null -w '%{http_code}' --max-time "$CURL_TIMEOUT" \
  -X POST "$SIGNIN_URL" \
  -H 'Content-Type: application/json' \
  -d '{"email":"smoke@example.com","password":"compte-inexistant"}' 2>/dev/null || true)"
echo "Smoke test signin : POST $SIGNIN_URL — HTTP ${SIGNIN_CODE:-000}"
if [ "$SIGNIN_CODE" != "401" ]; then
  echo "RESULTAT : ECHEC — signin : 401 attendu, recu ${SIGNIN_CODE:-000}." >&2
  exit 1
fi

echo "RESULTAT : SUCCES — signin refuse le compte inexistant avec 401."
echo "Smoke test OK"
exit 0
