#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Smoke test — GET /health after deployment (REL-AV-01).
#
# The script tries /health several times. It exits 0 at the first valid
# response (HTTP 200 and body {"status":"ok"}). If every attempt fails, it
# exits 1. Usage errors exit 2.
#
# Usage:
#   ./scripts/smoke-test.sh <health_url> [attempts] [delay_seconds]
#
# Example:
#   ./scripts/smoke-test.sh http://localhost:5000/health
#   ./scripts/smoke-test.sh http://localhost:5000/health 10 2
#
# Environment:
#   ATTEMPTS        number of attempts (default 5)
#   DELAY_SECONDS   wait between attempts in seconds (default 2)
#   CURL_TIMEOUT    timeout per request in seconds (default 5)
#
# The script only needs bash and curl. It writes no token or secret.
# ---------------------------------------------------------------------------
set -uo pipefail

URL="${1:-}"
ATTEMPTS="${2:-${ATTEMPTS:-5}}"
DELAY_SECONDS="${3:-${DELAY_SECONDS:-2}}"
CURL_TIMEOUT="${CURL_TIMEOUT:-5}"

usage() {
  echo "Usage : $0 <url_health> [tentatives] [delai_secondes]" >&2
  echo "Exemple : $0 http://localhost:5000/health 5 2" >&2
}

if [ -z "$URL" ]; then
  echo "ERREUR : l'URL de /health est obligatoire." >&2
  usage
  exit 2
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

BODY_FILE="$(mktemp "${TMPDIR:-/tmp}/smoke-health-XXXXXX")"
trap 'rm -f "$BODY_FILE"' EXIT

echo "Smoke test /health : $URL"
echo "Tentatives : $ATTEMPTS, delai : ${DELAY_SECONDS}s, timeout : ${CURL_TIMEOUT}s"
echo "Date : $(date -Is)"

for attempt in $(seq 1 "$ATTEMPTS"); do
  HTTP_CODE="$(curl -sS -o "$BODY_FILE" -w '%{http_code}' --max-time "$CURL_TIMEOUT" "$URL" 2>/dev/null || true)"
  BODY="$(head -c 300 "$BODY_FILE" 2>/dev/null || true)"
  echo "Tentative $attempt/$ATTEMPTS : HTTP ${HTTP_CODE:-000} — corps : ${BODY:-<vide>}"

  if [ "$HTTP_CODE" = "200" ] && printf '%s' "$BODY" | grep -q '"status"[[:space:]]*:[[:space:]]*"ok"'; then
    echo "RESULTAT : SUCCES — /health repond 200 avec status ok."
    exit 0
  fi

  if [ "$attempt" -lt "$ATTEMPTS" ]; then
    sleep "$DELAY_SECONDS"
  fi
done

echo "RESULTAT : ECHEC — /health n'a pas repondu 200 avec status ok apres $ATTEMPTS tentative(s)." >&2
exit 1
