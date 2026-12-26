#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# O4 — Re-mesure officielle V1 avec les mêmes scripts et scénarios qu'en V0,
# plus SC-RELANCE (redémarrage puis relecture des données) et la campagne k6.
#
# Étapes :
#   1. REL-MAT-02 : demarrages.sh (10 tentatives, sans patch)
#   2. REL-MAT-01 + REL-TF-01 : api-scenarios.mjs all
#   3. SC-01 a SC-07 : scenarios-v0.test.js (mêmes scénarios, code V1, sans patch)
#      + SC-RELANCE : redémarrage puis relecture des données (MEASURE_RESTART=1)
#   4. PERF-1 : k6 (profil load, 5 VUs, 1 min) sur les 5 endpoints du contrat
#
# Les sorties vont par défaut dans docs/mesures/v1/fiabilite/ et indiquent
# le SHA mesuré, la date et l'environnement.
#
# Usage :
#   DATABASE_URL="mongodb://127.0.0.1:27018/pfe_tracker_v1_final_mesure" \
#     APP_DIR=../v1-final ./scripts/mesures/o4-remesure-v1.sh
#
# Variables :
#   APP_DIR    application V1 a mesurer (defaut : racine du depot)
#   OUT_DIR    dossier de sortie (defaut : docs/mesures/v1/fiabilite)
#   LABEL      etiquette des fichiers (defaut : v1)
#   PORT       port du backend (defaut : 5001)
#   ATTEMPTS   nombre de demarrages (defaut : 10)
#   K6_PROFILE profil k6 (defaut : load)
# ---------------------------------------------------------------------------
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
APP_DIR="${APP_DIR:-$REPO_ROOT}"
OUT_DIR="${OUT_DIR:-$REPO_ROOT/docs/mesures/v1/fiabilite}"
LABEL="${LABEL:-v1}"
PORT="${PORT:-5001}"
ATTEMPTS="${ATTEMPTS:-10}"
K6_PROFILE="${K6_PROFILE:-load}"
DATABASE_URL="${DATABASE_URL:-}"

# Git dans WSL ne resout pas directement un worktree cree sous Windows :
# le fichier .git pointe vers un chemin Windows (C:/...). On le convertit.
GIT_WORKTREE_ARGS=(-C "$APP_DIR")
if ! git -C "$APP_DIR" rev-parse --git-dir >/dev/null 2>&1 && [ -f "$APP_DIR/.git" ]; then
  WORKTREE_GITDIR="$(sed -n 's/^gitdir: //p' "$APP_DIR/.git" | tr -d '\r')"
  case "$WORKTREE_GITDIR" in
    [A-Za-z]:/*)
      WORKTREE_GITDIR="/mnt/$(printf '%s' "${WORKTREE_GITDIR:0:1}" | tr 'A-Z' 'a-z')${WORKTREE_GITDIR:2}"
      ;;
  esac
  if [ -d "$WORKTREE_GITDIR" ]; then
    GIT_WORKTREE_ARGS=(--git-dir="$WORKTREE_GITDIR" --work-tree="$APP_DIR")
  fi
fi
MEASURE_COMMIT="${MEASURE_COMMIT:-$(git "${GIT_WORKTREE_ARGS[@]}" rev-parse HEAD 2>/dev/null || echo inconnu)}"
MEASURE_TAG="${MEASURE_TAG:-$(git "${GIT_WORKTREE_ARGS[@]}" describe --tags --exact-match 2>/dev/null || echo inconnu)}"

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
RUN_DATE="$(date -Is)"
NODE_VERSION="$(node --version 2>&1)"
NPM_VERSION="$(npm --version 2>&1)"
K6_VERSION="$(k6 version 2>&1 | head -1)"
OS_DESCRIPTION="$(uname -srmo 2>&1)"
GIT_STATUS_WORKTREE="$(git "${GIT_WORKTREE_ARGS[@]}" status --porcelain 2>/dev/null | wc -l | tr -d ' ')"

{
  echo "date: $RUN_DATE"
  echo "indicateur: O4 / V1 officielle"
  echo "commit_mesure: $MEASURE_COMMIT"
  echo "tag: $MEASURE_TAG"
  echo "application: $APP_DIR"
  echo "modifications_worktree: ${GIT_STATUS_WORKTREE:-inconnu} fichier(s)"
  echo "systeme: $OS_DESCRIPTION"
  echo "node: $NODE_VERSION"
  echo "npm: $NPM_VERSION"
  echo "k6: $K6_VERSION"
  echo "port: $PORT"
  echo "correctif: aucun (code V1 sans patch)"
  echo "base_mongodb: base dediee (mot de passe masque)"
} >"$OUT_DIR/environnement-$LABEL.txt"

echo "== O4 1/4 : demarrages (REL-MAT-02) =="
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

echo "== O4 2/4 : REL-MAT-01 et REL-TF-01 (api-scenarios.mjs) =="
(
  APP_DIR="$WORK_DIR" OUT_DIR="$OUT_DIR" MEASURE_LABEL="$LABEL" \
    MEASURE_COMMIT="$MEASURE_COMMIT" \
    MEASURE_PATCH="aucun (V1 sans patch)" \
    MEASURE_PROVISION_SUPERVISORS="db" \
    DATABASE_URL="$DATABASE_URL" JWT_SECRET="$JWT_SECRET" PORT="$PORT" \
    node "$SCRIPT_DIR/api-scenarios.mjs" all
) >"$OUT_DIR/api-scenarios-$LABEL-execution.txt" 2>&1 || STATUS=1

echo "== O4 3/4 : SC-01 a SC-07 + redemarrage et relecture (SC-RELANCE) =="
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

echo "== O4 4/4 : PERF-1 k6 ($K6_PROFILE, p95 sur 5 endpoints) =="
K6_SERVER_LOG="$WORK_DIR/k6-server.log"
K6_BASE_URL="http://127.0.0.1:$PORT"
(
  cd "$WORK_DIR" &&
    exec env PORT="$PORT" DATABASE_URL="$DATABASE_URL" JWT_SECRET="$JWT_SECRET" NODE_ENV=measure node server.js
) >"$K6_SERVER_LOG" 2>&1 &
K6_SERVER_PID=$!
K6_READY=0
for _ in $(seq 1 50); do
  if ! kill -0 "$K6_SERVER_PID" 2>/dev/null; then
    break
  fi
  if [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 2 "$K6_BASE_URL/" 2>/dev/null || true)" = "200" ]; then
    K6_READY=1
    break
  fi
  sleep 0.3
done
if [ "$K6_READY" = "1" ]; then
  (
    BASE_URL="$K6_BASE_URL" OUT_DIR="$OUT_DIR" LABEL="$LABEL" \
      MEASURE_COMMIT="$MEASURE_COMMIT" \
      APP_DIR="$WORK_DIR" DATABASE_URL="$DATABASE_URL" \
      MEASURE_PROVISION_SUPERVISORS="db" \
      bash "$SCRIPT_DIR/k6-campagne.sh" "$K6_PROFILE"
  ) >"$OUT_DIR/k6-$LABEL-execution.txt" 2>&1 || STATUS=1
else
  {
    echo "ECHEC k6 : le backend V1 n'a pas repondu HTTP 200 sur $K6_BASE_URL/ en 15 s."
    tail -n 40 "$K6_SERVER_LOG" 2>/dev/null || true
  } >"$OUT_DIR/k6-$LABEL-execution.txt"
  STATUS=1
fi
kill -TERM "$K6_SERVER_PID" 2>/dev/null || true
for _ in $(seq 1 30); do
  kill -0 "$K6_SERVER_PID" 2>/dev/null || break
  sleep 0.1
done
kill -KILL "$K6_SERVER_PID" 2>/dev/null || true
wait "$K6_SERVER_PID" 2>/dev/null || true

cat >"$OUT_DIR/LISEZMOI.md" <<EOF
# O4 — Re-mesure officielle V1 sur \`v1-final\`

- Date : $RUN_DATE
- Commit mesuré : \`$MEASURE_COMMIT\` (tag \`$MEASURE_TAG\`)
- Étiquette : \`$LABEL\`
- Environnement : $OS_DESCRIPTION ; Node $NODE_VERSION ; npm $NPM_VERSION ; k6 $K6_VERSION
- Base : base MongoDB dédiée (mot de passe masqué)
- Port : $PORT
- Application : \`$APP_DIR\` (worktree séparé, $GIT_STATUS_WORKTREE fichier(s) modifié(s))
- Correctif : aucun (code V1 sans patch)

## Contenu

- REL-MAT-02 : \`demarrages.sh\`, $ATTEMPTS tentatives, sans patch.
- REL-MAT-01 et REL-TF-01 : \`api-scenarios.mjs all\`, sans patch.
- SC-01 à SC-07 : mêmes scénarios qu'en V0, code V1 sans patch.
- SC-RELANCE : redémarrage du serveur puis relecture des données (présenté à part).
- PERF-1 : \`k6-campagne.sh\` profil \`$K6_PROFILE\`, p95 sur les 5 endpoints du contrat.

Détail de l'environnement : \`environnement-$LABEL.txt\`.
EOF

echo "Sorties officielles : $OUT_DIR"
echo "Code de sortie O4 : $STATUS"
exit "$STATUS"
