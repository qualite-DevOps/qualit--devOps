#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# O4 — Re-mesure V1 avec les mêmes scripts et scénarios qu'en V0,
# plus un redémarrage du serveur et une relecture des données.
#
# Étapes :
#   1. REL-MAT-02 : demarrages.sh (10 tentatives, sans patch)
#   2. REL-MAT-01 + REL-TF-01 : api-scenarios.mjs all
#   3. SC-01 a SC-07 : scenarios-v0.test.js (mêmes scénarios, code V1, sans patch)
#      + SC-RELANCE : redémarrage puis relecture des données (MEASURE_RESTART=1)
#
# Les sorties sont marquées PROVISOIRE et vont par défaut hors de
# docs/mesures/v1/ (docs/mesures/control/o4/provisoire).
#
# Usage :
#   DATABASE_URL="mongodb://127.0.0.1:27018/pfe_tracker_v1_mesure" \
#     ./scripts/mesures/o4-remesure-v1.sh
#
# Variables :
#   APP_DIR    application V1 a mesurer (defaut : racine du depot)
#   OUT_DIR    dossier de sortie (defaut : docs/mesures/control/o4/provisoire)
#   LABEL      etiquette des fichiers (defaut : v1-provisoire)
#   PORT       port du backend (defaut : 5001)
#   ATTEMPTS   nombre de demarrages (defaut : 10)
# ---------------------------------------------------------------------------
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
APP_DIR="${APP_DIR:-$REPO_ROOT}"
OUT_DIR="${OUT_DIR:-$REPO_ROOT/docs/mesures/control/o4/provisoire}"
LABEL="${LABEL:-v1-provisoire}"
PORT="${PORT:-5001}"
ATTEMPTS="${ATTEMPTS:-10}"
DATABASE_URL="${DATABASE_URL:-}"
MEASURE_COMMIT="${MEASURE_COMMIT:-$(git -C "$APP_DIR" rev-parse HEAD 2>/dev/null || echo inconnu)}"

if [ -z "$DATABASE_URL" ]; then
  echo "ERREUR : DATABASE_URL est obligatoire (base MongoDB dediee)." >&2
  exit 2
fi
if [ ! -f "$APP_DIR/server.js" ]; then
  echo "ERREUR : $APP_DIR ne contient pas server.js." >&2
  exit 2
fi
if curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$PORT/" 2>/dev/null; then
  echo "ERREUR : le port $PORT repond deja. Arretez le serveur avant la mesure." >&2
  exit 2
fi

mkdir -p "$OUT_DIR"
STATUS=0
JWT_SECRET="$(node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))')"

echo "== O4 1/3 : demarrages (REL-MAT-02) =="
DATABASE_URL="$DATABASE_URL" PORT="$PORT" ATTEMPTS="$ATTEMPTS" STRICT=0 \
  bash "$SCRIPT_DIR/demarrages.sh" "$APP_DIR" "$OUT_DIR" "$LABEL" || STATUS=1

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/o4-remesure-v1-XXXXXX")"
trap 'rm -rf "$WORK_DIR"' EXIT
tar -C "$APP_DIR" \
  --exclude=.git --exclude=node_modules --exclude=coverage \
  --exclude=docs --exclude=storage \
  -cf - . | tar -C "$WORK_DIR" -xf - || {
  echo "ERREUR : copie de l'application impossible." >&2
  exit 2
}
(
  cd "$WORK_DIR" && npm ci --no-audit --no-fund --loglevel=error
) >"$OUT_DIR/npm-ci-$LABEL.txt" 2>&1 || {
  echo "ERREUR : npm ci impossible (voir npm-ci-$LABEL.txt)." >&2
  exit 2
}

echo "== O4 2/3 : REL-MAT-01 et REL-TF-01 (api-scenarios.mjs) =="
(
  APP_DIR="$WORK_DIR" OUT_DIR="$OUT_DIR" MEASURE_LABEL="$LABEL" \
    MEASURE_COMMIT="$MEASURE_COMMIT" \
    MEASURE_PATCH="aucun (V1 sans patch)" \
    MEASURE_PROVISION_SUPERVISORS="db" \
    DATABASE_URL="$DATABASE_URL" JWT_SECRET="$JWT_SECRET" PORT="$PORT" \
    node "$SCRIPT_DIR/api-scenarios.mjs" all
) >"$OUT_DIR/api-scenarios-$LABEL-execution.txt" 2>&1 || STATUS=1

echo "== O4 3/3 : SC-01 a SC-07 + redemarrage et relecture (SC-RELANCE) =="
mkdir -p "$WORK_DIR/measure-scenarios/helpers"
cp "$SCRIPT_DIR/scenarios/scenarios-v0.test.js" "$WORK_DIR/measure-scenarios/"
cp "$SCRIPT_DIR/scenarios/helpers/measure.js" "$WORK_DIR/measure-scenarios/helpers/"
(
  cd "$WORK_DIR" &&
    env APP_DIR="$WORK_DIR" DATABASE_URL="$DATABASE_URL" JWT_SECRET="$JWT_SECRET" PORT="$PORT" \
      MEASURE_OUT_DIR="$OUT_DIR" MEASURE_LABEL="$LABEL" MEASURE_TAG="v1" \
      MEASURE_COMMIT="$MEASURE_COMMIT" MEASURE_PATCH_APPLIQUE="non" \
      MEASURE_BACKEND_NOTE="code V1 sans patch" \
      MEASURE_BASE_NAME="base dediee aux mesures" \
      MEASURE_PROVISION_SUPERVISORS="db" \
      MEASURE_RESTART="1" \
      node --test measure-scenarios/scenarios-v0.test.js
) >"$OUT_DIR/scenarios-$LABEL-execution.txt" 2>&1 || STATUS=1

cat >"$OUT_DIR/LISEZMOI.md" <<EOF
# O4 — Re-mesure V1 (test d'exécution) — PROVISOIRE

- Date : $(date -Is)
- Version mesurée : commit \`$MEASURE_COMMIT\`
- Étiquette : \`$LABEL\`
- Base : base MongoDB dédiée (mot de passe masqué)
- Port : $PORT
- Application : \`$APP_DIR\`

## Contenu

- REL-MAT-02 : \`demarrages.sh\`, $ATTEMPTS tentatives, sans patch.
- REL-MAT-01 et REL-TF-01 : \`api-scenarios.mjs all\`, sans patch.
- SC-01 à SC-07 : mêmes scénarios qu'en V0, code V1 sans patch.
- SC-RELANCE : redémarrage du serveur puis relecture des données.

Ces sorties sont **provisoires**. Elles restent hors de \`docs/mesures/v1/\`
et ne remplacent pas une campagne V1 officielle.
EOF

node "$SCRIPT_DIR/marquer-provisoire.mjs" "$OUT_DIR" || STATUS=1

echo "Sorties provisoires : $OUT_DIR"
echo "Code de sortie O4 : $STATUS"
exit "$STATUS"
