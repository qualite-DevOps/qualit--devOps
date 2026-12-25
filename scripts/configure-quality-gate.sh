#!/usr/bin/env bash
# Créer la Quality Gate du contrat et l'associe au projet.
# Requis : SONAR_HOST_URL, SONAR_TOKEN (droit d'administration), curl, jq
set -euo pipefail

: "${SONAR_HOST_URL:?}" "${SONAR_TOKEN:?}"
GATE="${GATE_NAME:-pfe-tracker-contrat}"
PROJECT="${SONAR_PROJECT_KEY:-pfe-tracker-backend}"

api() {
  local method="$1" path="$2"; shift 2
  local args=()
  for p in "$@"; do args+=(--data-urlencode "$p"); done
  [ "$method" = GET ] && args=(-G "${args[@]}")
  printf 'user = "%s:"\n' "$SONAR_TOKEN" | curl -fsS --config - -X "$method" "$SONAR_HOST_URL/api/$path" "${args[@]}"
}


api GET qualitygates/show "name=$GATE" >/dev/null 2>&1 ||
  api POST qualitygates/create "name=$GATE" >/dev/null

# Repartir d'un gate vide (un nouveau gate peut contenir des conditions par défaut)
gate_json="$(api GET qualitygates/show "name=$GATE")"
while IFS= read -r id; do
  [ -n "$id" ] && api POST qualitygates/delete_condition "id=$id" >/dev/null
done < <(printf '%s' "$gate_json" | jq -r '.conditions[]?.id // empty')

condition() { # métrique opérateur(LT|GT) seuil
  api POST qualitygates/create_condition "gateName=$GATE" "metric=$1" "op=$2" "error=$3" >/dev/null
}

# Seuils alignés sur docs/contrat-qualite.md §8.1
condition coverage LT "${MIN_COVERAGE:-60}"
condition duplicated_lines_density GT "${MAX_DUPLICATION:-3}"
condition security_hotspots_reviewed LT "${MIN_HOTSPOTS:-100}"
condition reliability_rating GT 1
condition security_rating GT 1
condition sqale_rating GT "${MAX_MAINTAINABILITY_RATING:-1}"
condition blocker_violations GT 0
condition critical_violations GT 0

api GET projects/search "projects=$PROJECT" | jq -e '.components | length > 0' >/dev/null ||
  api POST projects/create "project=$PROJECT" "name=$PROJECT" >/dev/null
api POST qualitygates/select "gateName=$GATE" "projectKey=$PROJECT" >/dev/null

api GET qualitygates/show "name=$GATE" | jq '{name, conditions}'