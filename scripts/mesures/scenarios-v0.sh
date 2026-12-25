#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# SC-01 to SC-07 — Replay the valid API scenarios on the V0 baseline.
#
# The source worktree is never modified: the application is copied to a
# temporary directory, the import patch is applied in that copy, and the
# SuperTest-based scenario suite (scripts/mesures/scenarios/) is run.
#
# Usage:
#   DATABASE_URL="mongodb://127.0.0.1:27018/pfe_tracker_v0_measure" \
#     ./scripts/mesures/scenarios-v0.sh <v0_worktree_dir> [out_dir]
#
# Environment:
#   PORT          backend port (default 5001)
#   MEASURE_COMMIT commit SHA written in evidence
#   WORKDIR       temporary copy directory (default mktemp)
# ---------------------------------------------------------------------------
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
SOURCE_DIR="${1:-}"
OUT_DIR="${2:-$REPO_ROOT/docs/mesures/v0/fiabilite}"
PATCH_FILE="$REPO_ROOT/docs/mesures/v0/patch-demarrage-casse-sprint.patch"
PORT="${PORT:-5001}"
DATABASE_URL="${DATABASE_URL:-}"
MEASURE_COMMIT="${MEASURE_COMMIT:-df92883b4dcda14fa0e98e04ef31ef2eedebcd87}"

if [ -z "$SOURCE_DIR" ] || [ ! -f "$SOURCE_DIR/server.js" ]; then
  echo "ERREUR : worktree V0 introuvable. Passez son chemin en argument." >&2
  exit 2
fi
if [ -z "$DATABASE_URL" ]; then
  echo "ERREUR : DATABASE_URL est obligatoire (base de mesure dediee)." >&2
  exit 2
fi
if [ ! -f "$PATCH_FILE" ]; then
  echo "ERREUR : correctif introuvable : $PATCH_FILE" >&2
  exit 2
fi

if curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$PORT/" 2>/dev/null; then
  echo "ERREUR : le port $PORT repond deja. Arretez le serveur avant la mesure." >&2
  exit 2
fi

WORKDIR="${WORKDIR:-$(mktemp -d "${TMPDIR:-/tmp}/pfe-v0-scenarios-XXXXXX")}"
mkdir -p "$WORKDIR"
tar -C "$SOURCE_DIR" \
  --exclude=.git --exclude=node_modules --exclude=coverage \
  --exclude=docs --exclude=storage \
  -cf - . | tar -C "$WORKDIR" -xf -

(
  cd "$WORKDIR" && patch -p1 --forward <"$PATCH_FILE"
) >"$OUT_DIR/scenarios-v0-patch.txt" 2>&1 || {
  echo "ERREUR : application du correctif impossible." >&2
  exit 2
}
grep -q 'models/Sprint.js' "$WORKDIR/utils/report.js" || {
  echo "ERREUR : le correctif n'a pas ete applique." >&2
  exit 2
}

(
  cd "$WORKDIR" && npm ci --no-audit --no-fund --loglevel=error
) >"$OUT_DIR/scenarios-v0-npm-ci.txt" 2>&1 || {
  echo "ERREUR : npm ci impossible." >&2
  exit 2
}
# V0 does not declare supertest (measure dependency, not saved in package.json).
(
  cd "$WORKDIR" && npm install --no-save --no-audit --no-fund --loglevel=error supertest@7
) >>"$OUT_DIR/scenarios-v0-npm-ci.txt" 2>&1 || {
  echo "ERREUR : installation de supertest impossible." >&2
  exit 2
}

mkdir -p "$WORKDIR/measure-scenarios/helpers"
cp "$SCRIPT_DIR/scenarios/scenarios-v0.test.js" "$WORKDIR/measure-scenarios/"
cp "$SCRIPT_DIR/scenarios/helpers/measure.js" "$WORKDIR/measure-scenarios/helpers/"

export JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}"
export PORT
export MEASURE_OUT_DIR="$OUT_DIR"
export MEASURE_COMMIT
export APP_DIR="$WORKDIR"
export MEASURE_NPM_VERSION="$(npm --version)"

(
  cd "$WORKDIR" && node --test measure-scenarios/scenarios-v0.test.js
) >"$OUT_DIR/scenarios-v0-execution.txt" 2>&1
STATUS=$?

echo "Resultats : $OUT_DIR/scenarios-v0-resultats.json ; $OUT_DIR/scenarios-v0-resume.md"
echo "Journal    : $OUT_DIR/scenarios-v0-execution.txt"
echo "Code de sortie node --test : $STATUS"
exit "$STATUS"
