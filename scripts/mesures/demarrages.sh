#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# REL-MAT-02 — Campaign of N starts of the backend on Linux.
#
# The source application is NEVER modified: it is copied to a temporary
# directory. An optional patch is applied only in that copy.
# Each attempt starts `node server.js` and waits for GET / = HTTP 200.
# The MongoDB connection is verified with GET /health = 200 when the route
# exists, otherwise with the "Successfully connected to Database!" log line.
#
# Usage:
#   DATABASE_URL="mongodb://127.0.0.1:27018/pfe_tracker_measure" \
#     ./scripts/mesures/demarrages.sh <app_dir> <out_dir> <label> [patch_file]
#
# Environment:
#   ATTEMPTS      number of attempts (default 10)
#   PORT          backend port (default 5001)
#   STARTUP_WAIT  max seconds per attempt (default 10)
#   STRICT        1 = exit non-zero if any attempt fails (default 0)
# ---------------------------------------------------------------------------
set -uo pipefail

APP_DIR="${1:-}"
OUT_DIR="${2:-}"
LABEL="${3:-mesure}"
PATCH_FILE="${4:-}"
ATTEMPTS="${ATTEMPTS:-10}"
PORT="${PORT:-5001}"
STARTUP_WAIT="${STARTUP_WAIT:-10}"
STRICT="${STRICT:-0}"
DATABASE_URL="${DATABASE_URL:-}"
BASE_URL="http://127.0.0.1:$PORT"

if [ -z "$APP_DIR" ] || [ -z "$OUT_DIR" ]; then
  echo "ERREUR : usage : $0 <app_dir> <out_dir> <label> [patch_file]" >&2
  exit 2
fi
if [ ! -f "$APP_DIR/server.js" ]; then
  echo "ERREUR : $APP_DIR ne contient pas server.js." >&2
  exit 2
fi
if [ -z "$DATABASE_URL" ]; then
  echo "ERREUR : DATABASE_URL est obligatoire (base MongoDB dediee)." >&2
  exit 2
fi
if [ -n "$PATCH_FILE" ] && [ ! -f "$PATCH_FILE" ]; then
  echo "ERREUR : correctif introuvable : $PATCH_FILE" >&2
  exit 2
fi

mkdir -p "$OUT_DIR"
NODE_VERSION="$(node --version 2>&1)"
NPM_VERSION="$(npm --version 2>&1)"
OS_DESCRIPTION="$(uname -srmo 2>&1)"
GIT_SHA="$(git -C "$APP_DIR" rev-parse HEAD 2>/dev/null || echo "inconnu")"
RUN_DATE="$(date -Is)"
JWT_SECRET="$(node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))')"

# MongoDB must answer before starting the campaign.
DATABASE_URL="$DATABASE_URL" node -e '
const net = require("node:net");
const url = new URL(process.env.DATABASE_URL);
const socket = net.connect(Number(url.port || 27017), url.hostname, () => {
  socket.end();
  process.exit(0);
});
socket.setTimeout(4000, () => process.exit(1));
socket.on("error", () => process.exit(1));
' || {
  echo "ERREUR : MongoDB injoignable via DATABASE_URL." >&2
  exit 2
}

if curl -s -o /dev/null --max-time 2 "$BASE_URL/" 2>/dev/null; then
  echo "ERREUR : le port $PORT repond deja. Arretez le serveur avant la mesure." >&2
  exit 2
fi

WORK_ROOT="$(mktemp -d "${TMPDIR:-/tmp}/demarrages-XXXXXX")"
trap 'rm -rf "$WORK_ROOT"' EXIT
COPY_DIR="$WORK_ROOT/app"
mkdir -p "$COPY_DIR"
(
  cd "$APP_DIR" &&
    tar --exclude=.git --exclude=node_modules --exclude=coverage \
      --exclude=docs --exclude=storage -cf - . |
    tar -C "$COPY_DIR" -xf -
) || {
  echo "ERREUR : copie de l'application impossible." >&2
  exit 2
}

(
  cd "$COPY_DIR" && npm ci --omit=dev --no-audit --no-fund --loglevel=error
) >"$OUT_DIR/demarrages-$LABEL-npm-ci.txt" 2>&1 || {
  echo "ERREUR : npm ci impossible (voir demarrages-$LABEL-npm-ci.txt)." >&2
  exit 2
}

PATCH_APPLIQUE="non"
if [ -n "$PATCH_FILE" ]; then
  (
    cd "$COPY_DIR" && patch -p1 --forward <"$PATCH_FILE"
  ) >"$OUT_DIR/demarrages-$LABEL-patch.txt" 2>&1 || {
    echo "ERREUR : application du correctif impossible (voir demarrages-$LABEL-patch.txt)." >&2
    exit 2
  }
  PATCH_APPLIQUE="oui"
fi

SUCCESS=0
RESULTS_JSON="$OUT_DIR/demarrages-$LABEL-resultats.json"
SUMMARY_MD="$OUT_DIR/demarrages-$LABEL-resume.md"

echo "[" >"$RESULTS_JSON"

port_free() {
  ! curl -s -o /dev/null --max-time 1 "$BASE_URL/" 2>/dev/null
}

stop_server() {
  local pid="$1"
  kill -TERM "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
  for _ in $(seq 1 20); do
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.1
  done
  kill -KILL "-$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
}

for attempt in $(seq 1 "$ATTEMPTS"); do
  LOG="$WORK_ROOT/attempt-$attempt.log"
  EVIDENCE="$OUT_DIR/demarrages-$LABEL-$attempt.txt"
  STARTED_AT="$(date -Is)"
  (
    cd "$COPY_DIR" &&
      exec setsid env PORT="$PORT" DATABASE_URL="$DATABASE_URL" \
        JWT_SECRET="$JWT_SECRET" NODE_ENV=measure node server.js
  ) >"$LOG" 2>&1 &
  PID=$!

  HTTP="000"
  RESULT="ECHEC"
  DB_VERIFIED="non"
  DB_METHOD="aucune"
  DEADLINE=$(( $(date +%s) + STARTUP_WAIT ))

  while [ "$(date +%s)" -le "$DEADLINE" ]; do
    if ! kill -0 "$PID" 2>/dev/null; then
      break
    fi
    CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 2 "$BASE_URL/" 2>/dev/null || true)"
    if [ "$CODE" = "200" ]; then
      HTTP="200"
      RESULT="SUCCES"
      HEALTH="$(curl -s -o /dev/null -w '%{http_code}' --max-time 2 "$BASE_URL/health" 2>/dev/null || true)"
      if [ "$HEALTH" = "200" ]; then
        DB_VERIFIED="oui"
        DB_METHOD="GET /health = 200"
      elif grep -q "Successfully connected to Database" "$LOG"; then
        DB_VERIFIED="oui"
        DB_METHOD="journal : Successfully connected to Database!"
      fi
      break
    fi
    sleep 0.3
  done

  stop_server "$PID"
  wait "$PID" 2>/dev/null || true
  ENDED_AT="$(date -Is)"

  if [ "$RESULT" = "SUCCES" ] && [ "$DB_VERIFIED" = "oui" ]; then
    SUCCESS=$((SUCCESS + 1))
  else
    RESULT="ECHEC"
  fi

  ERROR_LINE="$(grep -m1 -E "ERR_MODULE_NOT_FOUND|Error:|MongoServerError|Unable to connect" "$LOG" 2>/dev/null | head -c 400 || true)"
  cat >"$EVIDENCE" <<EOF
# REL-MAT-02 — tentative $attempt/$ATTEMPTS — variante : $LABEL
date_debut: $STARTED_AT
date_fin: $ENDED_AT
commande: DATABASE_URL=<base de mesure> PORT=$PORT node server.js
application: $APP_DIR
commit: $GIT_SHA
correctif: $PATCH_FILE
patch_applique: $PATCH_APPLIQUE
systeme: $OS_DESCRIPTION
node: $NODE_VERSION
npm: $NPM_VERSION
resultat: $RESULT
http_get_racine: $HTTP
connexion_mongodb_verifiee: $DB_VERIFIED
methode_verification_base: $DB_METHOD
erreur_detectee: ${ERROR_LINE:-aucune}

--- journal du processus (extrait) ---
$(tail -n 40 "$LOG")
EOF

  if [ "$attempt" -gt 1 ]; then
    echo "," >>"$RESULTS_JSON"
  fi
  cat >>"$RESULTS_JSON" <<EOF
  {"tentative": $attempt, "resultat": "$RESULT", "http": "$HTTP", "base_verifiee": "$DB_VERIFIED", "methode_base": "$DB_METHOD", "debut": "$STARTED_AT", "fin": "$ENDED_AT", "preuve": "$(basename "$EVIDENCE")", "erreur": "$(printf '%s' "${ERROR_LINE:-}" | sed 's/"/\\"/g')"}
EOF

  echo "Tentative $attempt/$ATTEMPTS : $RESULT (HTTP $HTTP, base $DB_VERIFIED)"
  port_free || sleep 1
done

echo "]" >>"$RESULTS_JSON"

TAUX="$(node -e "console.log((($SUCCESS / $ATTEMPTS) * 100).toFixed(1))")"
cat >"$SUMMARY_MD" <<EOF
# REL-MAT-02 — Taux de demarrage sous Linux — $LABEL

- Date : $RUN_DATE
- Application : \`$APP_DIR\` (commit \`$GIT_SHA\`)
- Systeme : $OS_DESCRIPTION
- Node : $NODE_VERSION — npm : $NPM_VERSION
- Correctif : ${PATCH_FILE:-aucun} (applique : $PATCH_APPLIQUE)
- Base MongoDB : base dediee sur \`$DATABASE_URL\` (mot de passe masque)
- Succes = processus demarre, \`GET /\` = 200 et connexion MongoDB verifiee (\`GET /health\` = 200 ou journal).

## Resultat

| Tentatives reussies | Total | Taux |
|---:|---:|---:|
| $SUCCESS | $ATTEMPTS | $TAUX % |

Preuves par tentative : \`demarrages-$LABEL-<n>.txt\`.
Resultats bruts : \`$(basename "$RESULTS_JSON")\`.
EOF

echo "Resultat : $SUCCESS/$ATTEMPTS ($TAUX %). Preuves dans $OUT_DIR"
if [ "$STRICT" = "1" ] && [ "$SUCCESS" -ne "$ATTEMPTS" ]; then
  exit 3
fi
exit 0
