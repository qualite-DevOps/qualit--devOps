#!/usr/bin/env python3
"""O5 — Lead Time : commit -> fusion (méthode V0) et commit -> staging.

- commit -> fusion : méthode V0 (lead-time.py). Pour chaque commit de fusion
  `--merges --first-parent` de la branche, délai entre le plus ancien commit
  de la branche fusionnée (M^1..M^2) et la date de fusion.
- commit -> staging : runs GitHub Actions du workflow cd.yml réussis
  (`conclusion = success`) sur la branche et la période. Délai entre la date
  du commit déployé et la fin du job staging (ou, à défaut, la fin du run).

La période et la branche sont des paramètres obligatoires. Les dates sont
interprétées en UTC, bornes incluses. Aucune valeur n'est inventée : une
valeur absente reste `null` / « non calculable ».

Usage :
  python scripts/mesures/o5-lead-time.py \
    --branche develop --debut 2026-12-24 --fin 2026-12-25 \
    --sortie docs/mesures/control/o5/provisoire/o5-lead-time-provisoire.json

Options :
  --repo PATH        dépôt Git local (défaut : racine du dépôt)
  --depot OWNER/REPO dépôt GitHub (défaut : remote origin)
  --workflow NAME    workflow CD (défaut : cd.yml)
  --limite N         nombre max de runs lus (défaut : 500)
"""
import argparse
import json
import os
import re
import shutil
import statistics
import subprocess
import sys
from datetime import datetime, timezone

PROVISOIRE = (
    "PROVISOIRE — sortie de test O5, hors docs/mesures/v1/, "
    "ne pas utiliser comme résultat V1 officiel."
)


def run(cmd, cwd=None, check=False):
    proc = subprocess.run(
        cmd,
        cwd=cwd,
        text=True,
        encoding="utf-8",
        errors="replace",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if check and proc.returncode != 0:
        raise RuntimeError(
            f"Commande en echec ({proc.returncode}) : {' '.join(cmd)}\n{proc.stderr.strip()}"
        )
    return proc


def git(repo, *args):
    return run(["git", "-C", repo, *args], check=True).stdout.strip()


def parse_day(value, end_of_day=False):
    """Convertit YYYY-MM-DD (ou ISO) en timestamp UTC. Bornes incluses."""
    value = value.strip()
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        dt = datetime.strptime(value, "%Y-%m-%d").replace(tzinfo=timezone.utc)
        if end_of_day:
            dt = dt.replace(hour=23, minute=59, second=59)
        return dt.timestamp()
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.timestamp()


def parse_iso(value):
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp()


def iso_utc(ts):
    if ts is None:
        return None
    return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat().replace("+00:00", "Z")


def median_or_none(values):
    return round(statistics.median(values), 2) if values else None


def mean_or_none(values):
    return round(statistics.mean(values), 2) if values else None


def summarize(values):
    return {
        "valeur_mediane_h": median_or_none(values),
        "valeur_moyenne_h": mean_or_none(values),
        "valeur_min_h": min(values) if values else None,
        "valeur_max_h": max(values) if values else None,
        "part_sous_24h_pct": (
            round(100.0 * sum(1 for v in values if v <= 24) / len(values), 1)
            if values
            else None
        ),
    }


def load_depot(repo, explicit):
    if explicit:
        return explicit
    try:
        url = git(repo, "remote", "get-url", "origin")
    except RuntimeError:
        return None
    match = re.search(r"github\.com[:/]([^/]+/[^/.]+)(?:\.git)?$", url)
    return match.group(1) if match else None


def fusion_rows(repo, branch, start_ts, end_ts):
    merge_shas = git(
        repo, "log", "--merges", "--first-parent", "--format=%H", branch
    ).splitlines()
    rows = []
    for sha in merge_shas:
        merge_ts = int(git(repo, "log", "-1", "--format=%ct", sha))
        if merge_ts < start_ts or merge_ts > end_ts:
            continue
        parents = git(repo, "rev-list", "--parents", "-n", "1", sha).split()[1:]
        subject = git(repo, "log", "-1", "--format=%s", sha)
        row = {
            "merge": sha[:7],
            "merge_sha": sha,
            "sujet": subject,
            "date_fusion": iso_utc(merge_ts),
            "commits_branche": 0,
            "premier_commit": None,
            "premier_commit_date": None,
            "delai_h": None,
            "note": None,
        }
        if len(parents) < 2:
            row["note"] = "fusion sans second parent"
            rows.append(row)
            continue
        lines = git(
            repo, "rev-list", "--reverse", "--format=%H %at", f"{parents[0]}..{parents[1]}"
        ).splitlines()
        pairs = [line.split() for line in lines if line and not line.startswith("commit ")]
        if not pairs:
            row["note"] = "aucun commit de branche liste"
            rows.append(row)
            continue
        first_sha, first_ts = pairs[0][0], int(pairs[0][1])
        row.update(
            {
                "commits_branche": len(pairs),
                "premier_commit": first_sha[:7],
                "premier_commit_date": iso_utc(first_ts),
                "delai_h": round((merge_ts - first_ts) / 3600.0, 2),
            }
        )
        rows.append(row)
    return rows


def github_runs(depot, workflow, branch, limit):
    proc = run(
        [
            "gh",
            "run",
            "list",
            "--repo",
            depot,
            "--workflow",
            workflow,
            "--branch",
            branch,
            "--limit",
            str(limit),
            "--json",
            (
                "databaseId,headSha,headBranch,event,status,conclusion,"
                "createdAt,updatedAt,url,displayTitle"
            ),
        ]
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip() or "gh run list a echoue")
    try:
        return json.loads(proc.stdout or "[]")
    except json.JSONDecodeError as error:
        raise RuntimeError(f"Reponse gh run list illisible : {error}") from error


def staging_job_end(run_id, depot):
    proc = run(
        [
            "gh",
            "api",
            f"repos/{depot}/actions/runs/{run_id}/jobs",
            "--jq",
            '.jobs[] | select(.name | test("staging"; "i")) | '
            "[.name, .conclusion, (.completed_at // \"\")] | @tsv",
        ]
    )
    if proc.returncode != 0:
        return None, None
    candidates = []
    for line in proc.stdout.splitlines():
        parts = line.split("\t")
        if len(parts) < 3:
            continue
        name, conclusion, completed = parts[0], parts[1], parts[2]
        if conclusion == "success" and completed:
            candidates.append((parse_iso(completed), name))
    if not candidates:
        return None, None
    end_ts, name = max(candidates, key=lambda item: item[0] or 0)
    return end_ts, name


def commit_timestamp(repo, depot, sha):
    proc = run(["git", "-C", repo, "show", "-s", "--format=%ct", sha])
    if proc.returncode == 0 and proc.stdout.strip().isdigit():
        return int(proc.stdout.strip()), "git local"
    proc = run(
        [
            "gh",
            "api",
            f"repos/{depot}/commits/{sha}",
            "--jq",
            ".commit.committer.date",
        ]
    )
    if proc.returncode == 0 and proc.stdout.strip():
        return int(parse_iso(proc.stdout.strip())), "API GitHub"
    return None, "inconnu"


def staging_rows(repo, depot, workflow, branch, start_ts, end_ts, limit):
    runs = github_runs(depot, workflow, branch, limit)
    rows = []
    for item in runs:
        if item.get("status") != "completed" or item.get("conclusion") != "success":
            continue
        if item.get("headBranch") != branch:
            continue
        event = item.get("event")
        if event not in ("push", "workflow_dispatch"):
            continue
        staging_ts = parse_iso(item.get("updatedAt"))
        created_ts = parse_iso(item.get("createdAt"))
        ref_ts = staging_ts if staging_ts is not None else created_ts
        if ref_ts is None or ref_ts < start_ts or ref_ts > end_ts:
            continue
        sha = item.get("headSha")
        commit_ts, commit_source = commit_timestamp(repo, depot, sha)
        job_end, job_name = staging_job_end(item.get("databaseId"), depot)
        staging_ref = job_end if job_end is not None else staging_ts
        staging_source = (
            f"fin du job staging ({job_name})"
            if job_end is not None
            else "updatedAt du run (job staging non lu)"
        )
        row = {
            "run_id": item.get("databaseId"),
            "run_url": item.get("url"),
            "evenement": event,
            "head_sha": sha,
            "commit_date": iso_utc(commit_ts),
            "source_date_commit": commit_source,
            "staging_date": iso_utc(staging_ref),
            "source_date_staging": staging_source,
            "delai_h": (
                round((staging_ref - commit_ts) / 3600.0, 2)
                if staging_ref is not None and commit_ts is not None
                else None
            ),
            "titre": item.get("displayTitle"),
        }
        rows.append(row)
    return rows


def write_outputs(rows_fusion, rows_staging, args, depot, reason_staging=None):
    values_fusion = [r["delai_h"] for r in rows_fusion if r["delai_h"] is not None]
    values_staging = [r["delai_h"] for r in rows_staging if r["delai_h"] is not None]
    result = {
        "statut_provisoire": PROVISOIRE,
        "date_calcul": iso_utc(datetime.now(tz=timezone.utc).timestamp()),
        "branche": args.branche,
        "periode": {
            "debut": args.debut,
            "fin": args.fin,
            "bornes": "UTC, bornes incluses",
        },
        "depot": depot,
        "workflow_cd": args.workflow,
        "commit_vers_fusion": {
            "methode": "methode V0 (lead-time.py) : plus ancien commit de la branche fusionnee -> date de fusion",
            "source": "historique Git local",
            "fusions_avec_delai": len(values_fusion),
            "fusions_sans_delai": len(rows_fusion) - len(values_fusion),
            **summarize(values_fusion),
            "details": rows_fusion,
        },
        "commit_vers_staging": {
            "methode": "date du commit deploye -> fin du job staging (ou fin du run) pour les runs cd.yml reussis",
            "source": "GitHub Actions (gh run list / gh api)",
            "runs_reussis_avec_delai": len(values_staging),
            "runs_reussis_sans_delai": len(rows_staging) - len(values_staging),
            "statut": "non calculable" if reason_staging else ("calcule" if values_staging else "aucun run"),
            "raison": reason_staging,
            **summarize(values_staging),
            "details": rows_staging,
        },
    }

    sortie = os.path.abspath(args.sortie)
    est_v1 = "docs/mesures/v1" in sortie.replace("\\", "/")
    if est_v1:
        result.pop("statut_provisoire", None)
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    with open(sortie, "w", encoding="utf-8") as handle:
        json.dump(result, handle, ensure_ascii=False, indent=2)
        handle.write("\n")

    md_path = os.path.splitext(sortie)[0] + ".md"
    lines = []
    if not est_v1:
        lines += [
            f"> **PROVISOIRE** — {PROVISOIRE[len('PROVISOIRE — '):]}",
            "",
        ]
    else:
        lines += [
            "> **MESURE V1 OFFICIELLE** — sortie O5 dans `docs/mesures/v1/fiabilite/`.",
            "",
        ]
    lines += [
        "# O5 — Lead Time commit -> fusion et commit -> staging",
        "",
        f"- Date du calcul : {result['date_calcul']}",
        f"- Branche : `{args.branche}`",
        f"- Période : {args.debut} à {args.fin} (UTC, bornes incluses)",
        f"- Dépôt : `{depot or 'inconnu'}`",
        f"- Workflow CD : `{args.workflow}`",
        "",
        "## Commit -> fusion (méthode V0)",
        "",
        "Source : historique Git local. Délai = date de fusion moins date du plus ancien",
        "commit de la branche fusionnée (`M^1..M^2`).",
        "",
        f"- Fusions avec délai : {result['commit_vers_fusion']['fusions_avec_delai']}",
        f"- Médiane : {result['commit_vers_fusion']['valeur_mediane_h']}",
        f"- Moyenne : {result['commit_vers_fusion']['valeur_moyenne_h']}",
        f"- Min / max : {result['commit_vers_fusion']['valeur_min_h']} / {result['commit_vers_fusion']['valeur_max_h']}",
        f"- Part ≤ 24 h : {result['commit_vers_fusion']['part_sous_24h_pct']}",
        "",
    ]
    if rows_fusion:
        lines += [
            "| Fusion | Date fusion | Premier commit | Délai (h) | Sujet |",
            "|---|---|---|---:|---|",
        ]
        for row in rows_fusion:
            lines.append(
                f"| {row['merge']} | {row['date_fusion']} | {row['premier_commit'] or '—'} | "
                f"{row['delai_h'] if row['delai_h'] is not None else 'N/A'} | {row['sujet']} |"
            )
        lines.append("")
    else:
        lines += ["Aucune fusion dans la période pour cette branche.", ""]

    lines += [
        "## Commit -> staging (runs cd.yml réussis)",
        "",
        "Source : GitHub Actions. Seuls les runs `completed` avec `conclusion = success`",
        "sont retenus. Délai = date de fin du job staging moins date du commit déployé.",
        "",
        f"- Statut : {result['commit_vers_staging']['statut']}",
        f"- Runs réussis avec délai : {result['commit_vers_staging']['runs_reussis_avec_delai']}",
        f"- Médiane : {result['commit_vers_staging']['valeur_mediane_h']}",
        f"- Moyenne : {result['commit_vers_staging']['valeur_moyenne_h']}",
        f"- Min / max : {result['commit_vers_staging']['valeur_min_h']} / {result['commit_vers_staging']['valeur_max_h']}",
        f"- Part ≤ 24 h : {result['commit_vers_staging']['part_sous_24h_pct']}",
        "",
    ]
    if reason_staging:
        lines += [f"Raison : {reason_staging}", ""]
    if rows_staging:
        lines += [
            "| Run | SHA | Date commit | Fin staging | Source staging | Délai (h) | Titre |",
            "|---|---|---|---|---|---:|---|",
        ]
        for row in rows_staging:
            lines.append(
                f"| {row['run_id']} | {row['head_sha'][:7]} | {row['commit_date']} | "
                f"{row['staging_date']} | {row['source_date_staging']} | "
                f"{row['delai_h'] if row['delai_h'] is not None else 'N/A'} | {row['titre']} |"
            )
        lines.append("")
    elif not reason_staging:
        lines += ["Aucun run cd.yml réussi dans la période pour cette branche.", ""]

    lines += [
        "## Limite",
        "",
        (
            "Période courte : les valeurs ci-dessus décrivent uniquement la période demandée "
            "et ne sont pas généralisables à toute la phase V1."
            if est_v1
            else "Sortie provisoire de test, hors `docs/mesures/v1/`. Elle ne remplace pas la mesure V1 officielle."
        ),
        "",
    ]
    with open(md_path, "w", encoding="utf-8") as handle:
        handle.write("\n".join(lines))

    print(f"JSON : {sortie}")
    print(f"Markdown : {md_path}")
    print(
        json.dumps(
            {
                **({"statut_provisoire": PROVISOIRE} if not est_v1 else {}),
                "commit_vers_fusion": {
                    k: v for k, v in result["commit_vers_fusion"].items() if k != "details"
                },
                "commit_vers_staging": {
                    k: v for k, v in result["commit_vers_staging"].items() if k != "details"
                },
            },
            ensure_ascii=False,
            indent=2,
        )
    )


def main():
    repo_default = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    parser = argparse.ArgumentParser(description="O5 — Lead Time commit -> fusion et commit -> staging")
    parser.add_argument("--repo", default=repo_default)
    parser.add_argument("--depot", default=None)
    parser.add_argument("--branche", required=True, help="branche Git observee (ex. develop)")
    parser.add_argument("--ref-git", default=None, help="ref Git locale pour commit -> fusion (defaut : --branche)")
    parser.add_argument("--debut", required=True, help="debut de periode (YYYY-MM-DD ou ISO, UTC)")
    parser.add_argument("--fin", required=True, help="fin de periode (YYYY-MM-DD ou ISO, UTC)")
    parser.add_argument("--workflow", default="cd.yml")
    parser.add_argument("--limite", type=int, default=500)
    parser.add_argument(
        "--sortie",
        default=os.path.join(
            repo_default,
            "docs",
            "mesures",
            "control",
            "o5",
            "provisoire",
            "o5-lead-time-provisoire.json",
        ),
    )
    args = parser.parse_args()

    start_ts = parse_day(args.debut)
    end_ts = parse_day(args.fin, end_of_day=True)
    if start_ts > end_ts:
        print("ERREUR : --debut doit etre avant --fin.", file=sys.stderr)
        sys.exit(2)

    depot = load_depot(args.repo, args.depot)
    rows_fusion = fusion_rows(args.repo, args.ref_git or args.branche, start_ts, end_ts)
    reason_staging = None
    rows_staging = []
    if not depot:
        reason_staging = "depot GitHub introuvable (option --depot ou remote origin)"
    elif not shutil.which("gh"):
        reason_staging = "GitHub CLI (gh) absent"
    else:
        try:
            rows_staging = staging_rows(
                args.repo, depot, args.workflow, args.branche, start_ts, end_ts, args.limite
            )
        except RuntimeError as error:
            reason_staging = f"lecture GitHub Actions impossible : {error}"

    write_outputs(rows_fusion, rows_staging, args, depot, reason_staging)


if __name__ == "__main__":
    main()
