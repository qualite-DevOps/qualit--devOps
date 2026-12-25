#!/usr/bin/env python3
"""P15 : découpe les deux gabarits de utils/report.js sans changer le HTML produit.
Chaque section est déplacée telle quelle dans sa propre fonction."""
import re
import sys

SPECS = {
    "generateSprintHtml": ("SPRINT", "sprint", "sprint, stats", [
        ("renderSprintInfo", "<!-- Informations générales -->"),
        ("renderSprintStats", "<!-- Statistiques globales du sprint -->"),
        ("renderSprintStories", "<!-- Détails des User Stories -->"),
    ]),
    "generateProjectHtml": ("PROJECT", "project", "project, stats", [
        ("renderProjectOverview", "<!-- Vue d'ensemble -->"),
        ("renderProjectStats", "<!-- Statistiques principales -->"),
        ("renderProjectProgress", "<!-- Avancement détaillé -->"),
        ("renderProjectSprints", "<!-- Détails des Sprints -->"),
    ]),
}
FOOTER = '<div style="text-align: center;'


def split(source, name):
    prefix, _, params, sections = SPECS[name]
    start = source.index(f"const {name} = ")
    end = source.index("\n};", start) + 3
    body = source[start:end]

    css_start = body.index("<style>") + len("<style>")
    css_end = body.index("</style>")
    css = body[css_start:css_end]
    if "${" in css or "`" in css:
        sys.exit(f"{name}: CSS dynamique, découpage annulé")
    body = body[:css_start] + "${" + prefix + "_CSS}" + body[css_end:]

    marks = [body.index(marker) for _, marker in sections]
    marks.append(body.index(FOOTER, marks[-1]))
    functions = [f"const {prefix}_CSS = `{css}`;\n"]
    calls = ""
    for i, (func, _) in enumerate(sections):
        chunk = body[marks[i]:marks[i + 1]]
        functions.append(f"const {func} = ({params}) => `{chunk}`;\n")
        calls += "${" + f"{func}({params})" + "}"
    body = body[:marks[0]] + calls + body[marks[-1]:]
    return source[:start] + "\n".join(functions) + "\n" + body + source[end:]


path = sys.argv[1] if len(sys.argv) > 1 else "utils/report.js"
with open(path, encoding="utf-8", newline="") as f:
    code = f.read()
crlf = "\r\n" in code
code = code.replace("\r\n", "\n")
for function_name in SPECS:
    code = split(code, function_name)
with open(path, "w", encoding="utf-8", newline="\r\n" if crlf else "\n") as f:
    f.write(code)
print("OK :", path)
