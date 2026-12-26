#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# PERF-1 — k6 campaign on the 5 contract endpoints (reusable V0 / V1).
#
# Usage:
#   BASE_URL=http://127.0.0.1:5001 ./scripts/mesures/k6-campagne.sh [load|sequential]
#
# Environment:
#   BASE_URL  backend URL (default http://127.0.0.1:5001)
#   PROFILE   load (5 VUs, 1 min) or sequential (1 VU, 30 iterations)
#   OUT_DIR   evidence directory (default docs/mesures/v1/performance)
#   LABEL     label used in file names (default v1)
#   STAMP     timestamp suffix (default date +%Y%m%d-%H%M%S)
#   APP_DIR   application directory (needed with MEASURE_PROVISION_SUPERVISORS=db)
#   DATABASE_URL dedicated measurement database (needed with db provisioning)
#   MEASURE_PROVISION_SUPERVISORS=db creates the supervisor account directly
#     in the database (V1 SEC-A2 blocks role self-assignment through signup).
#
# The script creates its own temporary measurement accounts in setup().
# Tokens and passwords are never written to evidence files.
# ---------------------------------------------------------------------------
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
PROFILE="${1:-${PROFILE:-load}}"
BASE_URL="${BASE_URL:-http://127.0.0.1:5001}"
OUT_DIR="${OUT_DIR:-$REPO_ROOT/docs/mesures/v1/performance}"
LABEL="${LABEL:-v1}"
STAMP="${STAMP:-$(date +%Y%m%d-%H%M%S)}"
OUT_JSON="$OUT_DIR/k6-$LABEL-$STAMP-$PROFILE.json"
OUT_LOG="$OUT_DIR/k6-$LABEL-$STAMP-$PROFILE.txt"
OUT_META="$OUT_DIR/k6-$LABEL-$STAMP-$PROFILE-environnement.txt"

case "$PROFILE" in
  load | sequential) ;;
  *)
    echo "ERREUR : profil inconnu '$PROFILE' (attendu : load ou sequential)." >&2
    exit 2
    ;;
esac

mkdir -p "$OUT_DIR"

HTTP_CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$BASE_URL/" 2>/dev/null || true)"
if [ "$HTTP_CODE" != "200" ]; then
  echo "ABANDON : le backend ne repond pas HTTP 200 sur $BASE_URL/ (obtenu : ${HTTP_CODE:-aucune reponse})." >&2
  exit 2
fi

PROVISION_DESC="comptes crees par POST /api/auth/signup (comportement V0)"
K6_ACCOUNT_ARGS=()
if [ "${MEASURE_PROVISION_SUPERVISORS:-}" = "db" ]; then
  if [ -z "${APP_DIR:-}" ] || [ -z "${DATABASE_URL:-}" ]; then
    echo "ERREUR : APP_DIR et DATABASE_URL sont obligatoires avec MEASURE_PROVISION_SUPERVISORS=db." >&2
    exit 2
  fi
  SUP_EMAIL="k6-company_supervisor-$(date +%s)-$$@example.com"
  SUP_PASSWORD="K6-$(node -e 'console.log(require("node:crypto").randomBytes(16).toString("hex"))')"
  (
    cd "$APP_DIR" &&
      DATABASE_URL="$DATABASE_URL" SUP_EMAIL="$SUP_EMAIL" SUP_PASSWORD="$SUP_PASSWORD" node --input-type=module -e '
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/User.js";
await mongoose.connect(process.env.DATABASE_URL);
const password = await bcrypt.hash(process.env.SUP_PASSWORD, 10);
await User.create({ email: process.env.SUP_EMAIL, password, role: "company_supervisor" });
await mongoose.disconnect();
'
  ) >"$OUT_DIR/k6-$LABEL-$STAMP-provisionnement.txt" 2>&1 || {
    echo "ERREUR : provisionnement de l'encadrant en base impossible (voir k6-$LABEL-$STAMP-provisionnement.txt)." >&2
    exit 2
  }
  K6_ACCOUNT_ARGS=(-e "K6_SUPERVISOR_EMAIL=$SUP_EMAIL" -e "K6_SUPERVISOR_PASSWORD=$SUP_PASSWORD")
  PROVISION_DESC="encadrant cree directement en base (V1, SEC-A2) ; etudiant cree par POST /api/auth/signup"
fi

{
  echo "date: $(date -Is)"
  echo "commande: k6 run -e BASE_URL=$BASE_URL -e PROFILE=$PROFILE --summary-export $(basename "$OUT_JSON") infra/measure/k6/perf.js"
  echo "provisionnement_comptes: $PROVISION_DESC"
  echo "k6: $(k6 version 2>&1 | head -1)"
  echo "systeme: $(uname -srmo 2>&1)"
  echo "node: $(node --version 2>&1)"
  echo "commit_mesure: ${MEASURE_COMMIT:-$(git -C "$REPO_ROOT" rev-parse HEAD 2>/dev/null || echo inconnu)}"
  echo "commit_scripts: $(git -C "$REPO_ROOT" rev-parse HEAD 2>/dev/null || echo inconnu)"
} >"$OUT_META"

k6 run \
  -e "BASE_URL=$BASE_URL" \
  -e "PROFILE=$PROFILE" \
  "${K6_ACCOUNT_ARGS[@]}" \
  --summary-export "$OUT_JSON" \
  "$REPO_ROOT/infra/measure/k6/perf.js" >"$OUT_LOG" 2>&1
STATUS=$?

# Remove tokens from the summary (setup_data) and from the log.
node - "$OUT_JSON" "$OUT_LOG" <<'NODE'
const fs = require("node:fs");
const [, , jsonPath, logPath] = process.argv;
const redact = (value) =>
  String(value).replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[JETON MASQUE]");
try {
  const summary = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  if (summary.setup_data) {
    for (const key of Object.keys(summary.setup_data)) {
      summary.setup_data[key] = "[JETON MASQUE]";
    }
  }
  fs.writeFileSync(jsonPath, redact(JSON.stringify(summary, null, 2)));
} catch {
  // Fichier absent ou invalide : rien a masquer.
}
try {
  const log = fs.readFileSync(logPath, "utf8");
  fs.writeFileSync(logPath, redact(log));
} catch {
  // Journal absent : rien a masquer.
}
NODE

echo "Preuve : $OUT_JSON"
echo "Log    : $OUT_LOG"
echo "Meta   : $OUT_META"
exit "$STATUS"
