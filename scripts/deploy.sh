#!/usr/bin/env bash
# Usage : IMAGE=ghcr.io/<owner>/<repo> ./scripts/deploy.sh <tag>
set -euo pipefail

TAG="${1:?usage: deploy.sh <tag>}"
: "${IMAGE:?definir IMAGE (ghcr.io/owner/repo)}"
HEALTH_URL="${HEALTH_URL:-http://localhost:${APP_PORT:-5000}/health}"
STATE_FILE=".deployed-tag"
export IMAGE

compose() { docker compose -f compose.yaml -f infra/compose.staging.yaml "$@"; }

start() {
  export IMAGE_TAG="$1"
  compose up -d --no-build
}

healthy() {
  for _ in $(seq 1 30); do
    curl -fsS "$HEALTH_URL" >/dev/null 2>&1 && return 0
    sleep 2
  done
  return 1
}

PREVIOUS="$(cat "$STATE_FILE" 2>/dev/null || true)"
docker pull "$IMAGE:$TAG"
start "$TAG"

if healthy; then
  echo "$TAG" > "$STATE_FILE"
  echo "Staging OK : $IMAGE:$TAG"
  exit 0
fi

echo "ECHEC : $HEALTH_URL ne repond pas (version $TAG)" >&2
compose logs --tail=100 app >&2 || true
if [ -n "$PREVIOUS" ]; then
  echo "Retour arriere vers $PREVIOUS" >&2
  start "$PREVIOUS"
fi
exit 1
