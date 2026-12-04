"""Audit one repo: inventory -> deterministic scanners -> LLM (one file x one axis per call) -> evidence check -> report.

Usage: python3 agent/audit.py targets/<repo> [--out reports/<repo>]
"""
import argparse
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(__file__))
import llm  # noqa: E402
import scan  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECKLISTS = {"a11y": "accessibilite.md", "security": "securite.md", "green": "green-it.md"}
AXIS_LABEL = {"a11y": "Accessibilité", "security": "Sécurité", "green": "Green IT"}
SEVERITIES = ["critique", "majeure", "mineure"]
LEARNED = os.path.join(ROOT, "harness", "learned.md")
MODEL = os.environ.get("AUDIT_MODEL", "sonnet")
WORKERS = int(os.environ.get("AUDIT_WORKERS", "6"))

MARKUP = {".html", ".htm", ".ejs", ".hbs", ".twig", ".vue", ".svelte", ".jsx", ".tsx", ".php"}
STYLE = {".css", ".scss"}
CODE = {".js", ".mjs", ".cjs", ".ts", ".py", ".rb", ".go", ".java", ".sql", ".sh"}

FINDINGS_SCHEMA = {
    "type": "object", "required": ["findings"],
    "properties": {"findings": {"type": "array", "items": {
        "type": "object", "required": ["rule_id", "severity", "line", "snippet", "description", "fix"],
        "properties": {
            "rule_id": {"type": "string"}, "severity": {"type": "string", "enum": SEVERITIES},
            "line": {"type": "integer"}, "snippet": {"type": "string"},
            "description": {"type": "string"}, "fix": {"type": "string"}}}}}}


def axes_for(rel):
    name, ext = os.path.basename(rel), os.path.splitext(rel)[1].lower()
    if ext in MARKUP:
        return ["a11y", "security", "green"]
    if ext in STYLE:
        return ["a11y", "green"]
    if ext in CODE:
        return ["security", "green"]
    if name == "package.json" or name in scan.TEXT_NAMES or ext in {".conf", ".yml", ".yaml", ".toml", ".ini"} or name.startswith(".env"):
        return ["security", "green"]
    return []


def load_rules(axis):
    """Checklist table rows + learned rules for one axis, as compact text for the prompt."""
    rows = []
    for line in open(os.path.join(ROOT, "docs", "checklists", CHECKLISTS[axis]), encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 4 and re.match(r"^[A-Z0-9]+-\d+$", cells[0]):
            rows.append(f"- {cells[0]} ({cells[2]}): {cells[1]}")
    if os.path.exists(LEARNED):
        for line in open(LEARNED, encoding="utf-8"):
            m = re.match(rf"^- (LEARNED-\d+) \[{axis}\] \((\w+)\) (.+)", line.strip())
            if m:
                rows.append(f"- {m.group(1)} ({m.group(2)}): {m.group(3)}")
    return "\n".join(rows)


def prompt_for(rel, axis, numbered, tree):
    return f"""Tu es un auditeur {AXIS_LABEL[axis]}. Analyse UNIQUEMENT le fichier `{rel}` ci-dessous, pour l'axe {AXIS_LABEL[axis]} seulement.

Règles à vérifier (ID, sévérité par défaut, vérification) :
{load_rules(axis)}

Arborescence du dépôt (contexte) :
{tree}

Consignes :
- Un constat = un problème réel et concret visible dans CE fichier. Pas de supposition, pas de conseil générique.
- `line` = numéro de ligne du fichier ci-dessous ; `snippet` = copie EXACTE d'un extrait de cette ligne (sans le numéro).
- `rule_id` = l'ID de la règle la plus proche, ou "OTHER" si aucune ne colle.
- Ajuste la sévérité au contexte (critique = exploitable / bloquant, mineure = cosmétique).
- `description` et `fix` en français, une phrase chacun, concrets (citer la fonction/variable concernée).
- Ne recopie jamais un secret en entier.
- Ne signale PAS le poids des fichiers (images, polices, build) : un scanner s'en charge déjà.
- Un même problème = un seul constat (pas de doublon sur plusieurs lignes ou plusieurs règles).
- Un code correct (requête paramétrée, échappement, validation présente) n'est pas un problème : n'invente rien.
- Aucun problème pour cet axe : renvoie une liste vide.

Fichier `{rel}` :
```
{numbered}
```"""


def verify(f, lines):
    """Keep a finding only if its snippet really is in the file; snap its line to where it is."""
    snip = re.sub(r"^\s*\d+\s*\|\s?", "", f.get("snippet", "")).strip()
    if not snip:
        return None
    norm = lambda s: re.sub(r"\s+", " ", s).strip()
    target = norm(snip)[:80]
    ln = f.get("line") or 0
    order = sorted(range(len(lines)), key=lambda i: abs(i + 1 - ln))
    for i in order:
        if target and target in norm(lines[i]):
            f["line"] = i + 1
            return f
    # multi-line snippet: check its first line
    first = norm(snip.splitlines()[0])[:80] if "\n" in snip else ""
    for i in order:
        if first and first in norm(lines[i]):
            f["line"] = i + 1
            return f
    return None


def llm_findings(root, rel, axis, tree):
    lines = open(os.path.join(root, rel), encoding="utf-8", errors="replace").read().splitlines()
    numbered = "\n".join(f"{i:4d} | {l[:400]}" for i, l in enumerate(lines, 1))
    try:
        res = llm.ask(prompt_for(rel, axis, numbered, tree), FINDINGS_SCHEMA, model=MODEL)
    except Exception as e:  # one failed call must not kill the whole audit
        print(f"  ! {rel} [{axis}] {e}", file=sys.stderr)
        return [], 0
    kept, raw = [], res.get("findings", [])
    for f in raw:
        f = verify(dict(f, axis=axis, file=rel, source="llm"), lines)
        if f:
            kept.append(f)
    print(f"  {rel} [{axis}] {len(kept)}/{len(raw)} vérifiés", file=sys.stderr)
    return kept, len(raw) - len(kept)


def dedupe(findings):
    seen, out = set(), []
    for f in sorted(findings, key=lambda f: (f["source"] != "scanner", SEVERITIES.index(f["severity"]))):
        key = (f["file"], f.get("line"), f["axis"], f["rule_id"] if f["rule_id"] != "OTHER" else f["description"][:40])
        if key not in seen:
            seen.add(key)
            out.append(f)
    return out


def audit(root):
    files = list(scan.inventory(root))
    sources = [r for r, s in files if scan.is_text_source(r, s) and axes_for(r)]
    tree = "\n".join(f"{r} ({s} o)" for r, s in files)[:4000]
    findings = scan.scan(root, files)
    jobs = [(r, a) for r in sources for a in axes_for(r)]
    print(f"{root}: {len(files)} fichiers, {len(jobs)} appels LLM", file=sys.stderr)
    dropped = 0
    with ThreadPoolExecutor(WORKERS) as ex:
        for kept, d in ex.map(lambda j: llm_findings(root, j[0], j[1], tree), jobs):
            findings += kept
            dropped += d
    findings = dedupe(findings)
    stats = {"files": len(files), "llm_calls": len(jobs), "dropped_unverified": dropped}
    return findings, stats


def write_report(findings, stats, repo_name, out_dir, extra_md=""):
    os.makedirs(out_dir, exist_ok=True)
    for f in findings:
        f["snippet"] = scan.redact(f.get("snippet", ""))
        f["description"] = scan.redact(f["description"])
    findings.sort(key=lambda f: (list(AXIS_LABEL).index(f["axis"]), SEVERITIES.index(f["severity"]), f["file"], f.get("line") or 0))
    for i, f in enumerate(findings, 1):
        f["id"] = f"F{i:03d}"
    json.dump({"repo": repo_name, "stats": stats, "findings": findings},
              open(os.path.join(out_dir, "findings.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    count = lambda axis, sev: sum(1 for f in findings if f["axis"] == axis and f["severity"] == sev)
    md = [f"# Rapport d'audit : `{repo_name}`", "",
          "Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). "
          "Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).", "",
          "## Synthèse", "", "| Axe | Critique | Majeure | Mineure | Total |", "|---|---|---|---|---|"]
    for a, label in AXIS_LABEL.items():
        c = [count(a, s) for s in SEVERITIES]
        md.append(f"| {label} | {c[0]} | {c[1]} | {c[2]} | {sum(c)} |")
    md.append(f"| **Total** | {sum(count(a, 'critique') for a in AXIS_LABEL)} | {sum(count(a, 'majeure') for a in AXIS_LABEL)} | "
              f"{sum(count(a, 'mineure') for a in AXIS_LABEL)} | **{len(findings)}** |")
    top = [f for f in findings if f["severity"] == "critique"]
    if top:
        md += ["", "### À corriger en priorité", ""] + [f"- **{f['id']}** {AXIS_LABEL[f['axis']]} · `{loc(f)}` : {f['description']}" for f in top]
    for a, label in AXIS_LABEL.items():
        md += ["", f"## {label}", ""]
        items = [f for f in findings if f["axis"] == a]
        if not items:
            md.append("_Aucun problème détecté._")
        for f in items:
            md += [f"### {f['id']} · {f['severity']} · `{loc(f)}`", "",
                   f"- **Règle** : {f['rule_id']}", f"- **Problème** : {f['description']}"]
            if f.get("snippet"):
                md.append(f"- **Extrait** : `{f['snippet'].replace('`', 'ˋ')}`")
            md += [f"- **Correction** : {f['fix']}", ""]
    md += ["", "## Méthode", "",
           f"- Inventaire : {stats['files']} fichiers. Scanners déterministes (tailles, secrets, HTML) + "
           f"{stats['llm_calls']} appels LLM (un fichier × un axe par appel).",
           f"- {stats['dropped_unverified']} constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.",
           "- Secrets masqués (4 premiers caractères + `***`).", extra_md]
    open(os.path.join(out_dir, "report.md"), "w", encoding="utf-8").write(scan.redact("\n".join(md)) + "\n")


def loc(f):
    return f"{f['file']}:{f['line']}" if f.get("line") else f["file"]


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("repo")
    ap.add_argument("--out")
    a = ap.parse_args()
    name = os.path.basename(os.path.abspath(a.repo))
    fs, st = audit(os.path.abspath(a.repo))
    write_report(fs, st, name, a.out or os.path.join(ROOT, "reports", name))
    print(f"{len(fs)} constats -> reports/{name}/report.md", file=sys.stderr)
