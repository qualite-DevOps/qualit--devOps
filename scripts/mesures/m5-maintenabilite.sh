#!/usr/bin/env bash
# Re-mesure maintenabilite V1 : memes outils et parametres que V0.
# A lancer depuis la racine, sur le tag v1-final. Requis : node, python3, lizard==1.26.1
set -euo pipefail
OUT="${1:?usage: m5-maintenabilite.sh <dossier-sortie>}"
mkdir -p "$OUT/jscpd"
{ git describe --tags --always; git rev-parse HEAD; node -v; lizard --version; date -u +%FT%TZ; } > "$OUT/versions.txt"

# Commandes V0. docs/, tests/, scripts/ et infra/ sont ajoutes aux exclusions :
# ils n'existaient pas sur v0-baseline et fausseraient la comparaison.
X=(-x "./node_modules/*" -x "./storage/*" -x "./docs/*" -x "./tests/*" -x "./scripts/*" -x "./infra/*" -x "./coverage/*")
IGNORE="**/node_modules/**,**/storage/**,**/docs/**,**/tests/**,**/scripts/**,**/infra/**,**/coverage/**"
lizard -l javascript "${X[@]}" . > "$OUT/lizard.txt" || true
lizard -l javascript "${X[@]}" --csv . > "$OUT/lizard.csv" || true

npx --yes jscpd@5.4.3 . --ignore "$IGNORE" --reporters json,console --output "$OUT/jscpd" > "$OUT/jscpd/console.txt"

EXCL='node_modules|^(docs|tests|scripts|infra|coverage)/'
npx --yes madge@8.0.0 --extensions js --json --exclude "$EXCL" . > "$OUT/madge-graph.json"
npx --yes madge@8.0.0 --circular --extensions js --exclude "$EXCL" . > "$OUT/madge-circular.txt" 2>&1 || true

{ echo "## classes"; git grep -n -E "^\s*(export (default )?)?class " -- "*.js" || true
  echo "## extends"; git grep -n "extends" -- "*.js" || true; } > "$OUT/oo.txt"
{ echo "## MOD-4"; git grep -n -E "(mongoIdSchema|objectIdSchema)\s*=" -- validations; } > "$OUT/mod4.txt" || true

python3 - "$OUT" <<'PY' | tee "$OUT/synthese.txt"
import csv, json, sys
out = sys.argv[1]
for nom in ("lizard",):
    rows = list(csv.reader(open(f"{out}/{nom}.csv", encoding="utf-8")))
    nloc = [int(r[0]) for r in rows]
    ccn = [int(r[1]) for r in rows]
    length = [int(r[4]) for r in rows]
    print(f"[{nom}] fonctions={len(rows)} nloc_fonctions={sum(nloc)} ccn_moy={sum(ccn)/len(ccn):.2f} "
          f"ccn_max={max(ccn)} ccn>10={sum(v > 10 for v in ccn)} ccn>15={sum(v > 15 for v in ccn)} "
          f"len>50={sum(v > 50 for v in length)} nloc>50={sum(v > 50 for v in nloc)} len_max={max(length)}")
g = json.load(open(f"{out}/madge-graph.json", encoding="utf-8-sig"))
fan_out = {k: len(v) for k, v in g.items()}
fan_in = {}
for deps in g.values():
    for d in deps:
        fan_in[d] = fan_in.get(d, 0) + 1
top_in = max(fan_in, key=fan_in.get)
top_out = max(fan_out, key=fan_out.get)
print(f"modules={len(g)} fan_out_moy={sum(fan_out.values())/len(g):.2f} "
      f"fan_out_max={fan_out[top_out]} ({top_out}) fan_in_max={fan_in[top_in]} ({top_in})")
PY
