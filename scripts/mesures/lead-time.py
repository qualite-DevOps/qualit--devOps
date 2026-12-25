#!/usr/bin/env python3
"""DORA-LT — Lead Time: first commit of a merged branch -> merge into main.

Usage:
  python3 scripts/mesures/lead-time.py <repo> [branch] [out_json]

For each merge commit on the first-parent history of <branch>, the script reads
the merged branch commits (M^1..M^2), takes the oldest commit date and compares
it with the merge commit date. Prints a table and the median in hours.
No network call and no value is invented: only git history is used.
"""
import json
import statistics
import subprocess
import sys


def git(repo, *args):
    return subprocess.check_output(["git", "-C", repo, *args], text=True).strip()


def main():
    repo = sys.argv[1]
    branch = sys.argv[2] if len(sys.argv) > 2 else "main"
    out_json = sys.argv[3] if len(sys.argv) > 3 else None

    merge_shas = git(
        repo, "log", "--merges", "--first-parent", "--format=%H", branch
    ).splitlines()
    rows = []
    for sha in merge_shas:
        parents = git(repo, "rev-list", "--parents", "-n", "1", sha).split()[1:]
        subject = git(repo, "log", "-1", "--format=%s", sha)
        merge_ts = int(git(repo, "log", "-1", "--format=%ct", sha))
        if len(parents) < 2:
            rows.append(
                {
                    "merge": sha[:7],
                    "sujet": subject,
                    "commits_branche": 0,
                    "premier_commit": None,
                    "fusion": merge_ts,
                    "delai_h": None,
                    "note": "fusion sans second parent",
                }
            )
            continue
        branch_commits = git(
            repo, "rev-list", "--reverse", "--format=%H %at", f"{parents[0]}..{parents[1]}"
        ).splitlines()
        pairs = [line.split() for line in branch_commits if line and not line.startswith("commit ")]
        if not pairs:
            rows.append(
                {
                    "merge": sha[:7],
                    "sujet": subject,
                    "commits_branche": 0,
                    "premier_commit": None,
                    "fusion": merge_ts,
                    "delai_h": None,
                    "note": "aucun commit de branche listé",
                }
            )
            continue
        first_sha, first_ts = pairs[0][0], int(pairs[0][1])
        delay_h = round((merge_ts - first_ts) / 3600.0, 2)
        rows.append(
            {
                "merge": sha[:7],
                "sujet": subject,
                "commits_branche": len(pairs),
                "premier_commit": first_sha[:7],
                "premier_commit_date": first_ts,
                "fusion": merge_ts,
                "delai_h": delay_h,
            }
        )

    values = [row["delai_h"] for row in rows if row["delai_h"] is not None]
    result = {
        "branche": branch,
        "fusions_total": len(rows),
        "fusions_avec_delai": len(values),
        "mediane_h": round(statistics.median(values), 2) if values else None,
        "moyenne_h": round(statistics.mean(values), 2) if values else None,
        "min_h": min(values) if values else None,
        "max_h": max(values) if values else None,
        "part_sous_24h_pct": round(
            100.0 * sum(1 for v in values if v <= 24) / len(values), 1
        )
        if values
        else None,
        "details": rows,
    }
    print(f"branche: {branch}")
    print(f"fusions (first-parent): {len(rows)}")
    print(f"fusions avec delai calculable: {len(values)}")
    for row in rows:
        print(
            f"  {row['merge']} | {row['delai_h'] if row['delai_h'] is not None else 'N/A'} h"
            f" | commits={row['commits_branche']} | {row['sujet'][:70]}"
        )
    print(json.dumps({k: v for k, v in result.items() if k != "details"}, ensure_ascii=False, indent=2))
    if out_json:
        with open(out_json, "w", encoding="utf-8") as handle:
            json.dump(result, handle, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
