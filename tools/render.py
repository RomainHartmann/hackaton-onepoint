#!/usr/bin/env python3
"""Valide et fusionne les sorties des agents en RAPPORT.md + rapport.json.

- Vérifie chaque emplacement cité par les agents (fichier existant, ligne dans le fichier) : anti-hallucination.
- Si un agent a échoué, retombe sur les pistes brutes du pré-scan : le rapport couvre toujours les 3 axes.
Usage : python3 render.py <out_dir> <nom> [repo_dir]
"""
import datetime
import json
import os
import sys

AXES = [("a11y", "Accessibilité", "♿"), ("securite", "Sécurité", "🔒"), ("green", "Green IT", "🌱")]
LABEL = {k: l for k, l, _ in AXES}
ICON = {k: i for k, _, i in AXES}
SEV_ORDER = {"critique": 0, "majeure": 1, "mineure": 2}
SEV_ICON = {"critique": "🔴", "majeure": "🟠", "mineure": "🟡"}
SEV_WEIGHT = {"critique": 15, "majeure": 5, "mineure": 1}


def load(path):
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return None


def fallback(prescan, axis):
    grouped = {}
    for h in (f for f in prescan.get("findings", []) if f["axis"] == axis):
        g = grouped.setdefault(h["rule"], {
            "title": h["rule"], "severity": h["severity"], "locations": [], "evidence": h["evidence"],
            "impact": "Détecté par analyse statique (non confirmé par un agent).", "fix": "À analyser.",
            "reference": ""})
        g["locations"].append({"file": h["file"], "line": h["line"]})
    return {"axis": axis, "summary": "⚠️ Agent indisponible : pistes brutes du pré-scan, non vérifiées.",
            "score": None, "findings": list(grouped.values()), "discarded": [], "_fallback": True}


def line_count(repo, rel, cache={}):
    if rel not in cache:
        p = os.path.abspath(os.path.join(repo, rel))
        if not p.startswith(os.path.abspath(repo)) or not os.path.isfile(p):
            cache[rel] = -1
        else:
            try:
                with open(p, encoding="utf-8", errors="replace") as fh:
                    cache[rel] = sum(1 for _ in fh)
            except OSError:
                cache[rel] = -1
    return cache[rel]


def validate(result, repo):
    """Retire les emplacements inexistants ; un constat sans aucun emplacement valide est marqué non vérifié."""
    stats = {"locations": 0, "invalid": 0, "unverified": 0}
    if not repo:
        return stats
    for f in result["findings"]:
        good = []
        for loc in f.get("locations") or []:
            if not isinstance(loc, dict) or not loc.get("file"):
                continue
            stats["locations"] += 1
            rel = str(loc["file"]).lstrip("./")
            n = line_count(repo, rel)
            line = loc.get("line")
            if n < 0:
                stats["invalid"] += 1
                continue
            if isinstance(line, int) and not (1 <= line <= max(n, 1)):
                loc["line"] = None  # fichier réel, ligne hors bornes : on garde le fichier
                stats["invalid"] += 1
            good.append({"file": rel, "line": loc.get("line")})
        if not good and f.get("locations"):
            f["unverified"] = True
            stats["unverified"] += 1
        f["locations"] = good
    return stats


def computed_score(findings):
    return max(0, 100 - sum(SEV_WEIGHT.get(f.get("severity"), 0) for f in findings))


def loc_str(locs, limit=6):
    parts = [f"`{l['file']}`" + (f":{l['line']}" if l.get("line") else "") for l in locs[:limit]]
    if len(locs) > limit:
        parts.append(f"… (+{len(locs) - limit})")
    return ", ".join(parts) or "_global_"


def md_cell(s):
    return str(s or "").replace("|", "\\|").replace("\n", " ")


def main():
    out, name = sys.argv[1], sys.argv[2]
    repo = sys.argv[3] if len(sys.argv) > 3 else None
    raw = os.path.join(out, "raw")
    prescan = load(os.path.join(raw, "prescan.json")) or {"inventory": {}, "findings": []}
    run = load(os.path.join(raw, "run.json")) or {}
    results, checks, agent_stats = {}, {}, {}
    for key, _, _ in AXES:
        r = load(os.path.join(raw, f"{key}.json"))
        if not r or not isinstance(r.get("findings"), list):
            r = fallback(prescan, key)
        r["findings"] = [f for f in r["findings"] if isinstance(f, dict)]
        checks[key] = validate(r, repo)
        r["findings"].sort(key=lambda f: (SEV_ORDER.get(f.get("severity"), 3), -len(f.get("locations", []))))
        prefix = {"a11y": "A11Y", "securite": "SEC", "green": "GREEN"}[key]
        for i, f in enumerate(r["findings"], 1):
            f["id"] = f"{prefix}-{i:02d}"
        if not isinstance(r.get("score"), int):
            r["score"] = computed_score(r["findings"]) if not r.get("_fallback") else None
        results[key] = r
        s = load(os.path.join(raw, f"{key}.session.json")) or {}
        agent_stats[key] = {"cost": s.get("total_cost_usd"), "turns": s.get("num_turns"),
                            "seconds": (s.get("duration_ms") or 0) / 1000 or None}

    inv = prescan.get("inventory", {})
    scores = [results[k]["score"] for k, _, _ in AXES if results[k]["score"] is not None]
    glob = round(sum(scores) / len(scores)) if scores else None
    grade = "n/a" if glob is None else next(g for t, g in [(85, "A"), (70, "B"), (50, "C"), (30, "D"), (0, "E")] if glob >= t)

    L = [f"# Rapport d'audit — `{name}`", "",
         f"> **Note globale : {grade}** ({glob if glob is not None else 'n/a'}/100) · "
         f"accessibilité · sécurité · green IT", "",
         "| | |", "|---|---|",
         f"| Dépôt | `{run.get('source', name)}` @ `{run.get('commit', 'n/a')}` |",
         f"| Périmètre | {inv.get('files', '?')} fichiers, {inv.get('total_bytes', 0) / 1e6:.1f} Mo |",
         f"| Technologies | {', '.join(inv.get('languages', []) + inv.get('stack', [])) or 'n/a'} |",
         f"| Généré le | {datetime.datetime.now():%d/%m/%Y %H:%M} par un workflow agentique (pré-scan + 3 agents Claude Code `{run.get('model', '?')}`) |",
         "", "## Synthèse", "",
         "| Axe | Score | 🔴 Critique | 🟠 Majeure | 🟡 Mineure |", "|---|---|---|---|---|"]
    total = {"critique": 0, "majeure": 0, "mineure": 0}
    for key, label, icon in AXES:
        r = results[key]
        c = {s: sum(1 for f in r["findings"] if f.get("severity") == s) for s in total}
        for s in total:
            total[s] += c[s]
        score = "n/a" if r.get("score") is None else f"{r['score']}/100"
        L.append(f"| {icon} {label} | {score} | "
                 f"{c['critique']} | {c['majeure']} | {c['mineure']} |")
    L += [f"| **Total** | **{glob if glob is not None else 'n/a'}/100** | **{total['critique']}** | "
          f"**{total['majeure']}** | **{total['mineure']}** |", ""]
    for key, label, icon in AXES:
        L.append(f"- {icon} **{label}** : {results[key].get('summary', '')}")
    L.append("")

    # Plan d'action : critiques d'abord, puis majeures qui touchent le plus d'emplacements
    plan = sorted(((k, f) for k, _, _ in AXES for f in results[k]["findings"]
                   if f.get("severity") in ("critique", "majeure") and not f.get("unverified")),
                  key=lambda kf: (SEV_ORDER[kf[1]["severity"]], -len(kf[1].get("locations", []))))[:10]
    if plan:
        L += ["## Plan d'action prioritaire", "", "| # | Axe | Problème | Sévérité | Emplacements |", "|---|---|---|---|---|"]
        for i, (k, f) in enumerate(plan, 1):
            L.append(f"| {i} | {ICON[k]} | [{md_cell(f.get('title'))}](#{f['id'].lower()}) | "
                     f"{SEV_ICON[f['severity']]} {f['severity']} | {len(f.get('locations', []))} |")
        L.append("")

    for key, label, icon in AXES:
        r = results[key]
        L += [f"## {icon} {label}", "", f"**Score : {r['score'] if r['score'] is not None else 'n/a'}/100** — {r.get('summary', '')}", ""]
        if not r["findings"]:
            L += ["_Aucun problème relevé._", ""]
            continue
        L += ["| ID | Sévérité | Problème | Emplacement |", "|---|---|---|---|"]
        for f in r["findings"]:
            L.append(f"| [{f['id']}](#{f['id'].lower()}) | {SEV_ICON.get(f.get('severity'), '')} {f.get('severity')} | "
                     f"{md_cell(f.get('title'))} | {loc_str(f.get('locations', []), 2)} |")
        L.append("")
        for f in r["findings"]:
            L += [f'<a id="{f["id"].lower()}"></a>', f"### {f['id']} — {f.get('title')}", "",
                  f"- **Sévérité** : {SEV_ICON.get(f.get('severity'), '')} {f.get('severity')}"
                  + (" · ⚠️ _emplacement non vérifié_" if f.get("unverified") else ""),
                  f"- **Emplacement(s)** : {loc_str(f.get('locations', []), 12)}"]
            if f.get("reference"):
                L.append(f"- **Référence** : {f['reference']}")
            L.append(f"- **Impact** : {f.get('impact', '')}")
            if f.get("evidence"):
                L += ["", "```", str(f["evidence"])[:800], "```"]
            L += ["", f"**Correction** : {f.get('fix', '')}", ""]
        if r.get("discarded"):
            L += [f"<details><summary>{len(r['discarded'])} faux positifs du pré-scan écartés par l'agent</summary>", ""]
            L += [f"- `{d.get('file')}` ({d.get('rule')}) : {d.get('reason')}" for d in r["discarded"] if isinstance(d, dict)]
            L += ["", "</details>", ""]

    # Méthodologie et traçabilité
    nb_pre = {k: sum(1 for f in prescan.get("findings", []) if f["axis"] == k) for k, _, _ in AXES}
    L += ["## Méthodologie et traçabilité", "",
          "1. **Pré-scan déterministe** (`tools/prescan.py`) : ~60 règles (regex, contrastes WCAG calculés, poids des assets, "
          "dépendances, secrets y compris dans l'historique git).",
          "2. **3 agents Claude Code en parallèle**, un par axe (`prompts/`) : ils confirment ou écartent chaque piste en lisant "
          "le code, explorent le dépôt pour trouver le reste, attribuent sévérité, impact et correction.",
          "3. **Validation** (`tools/render.py`) : chaque fichier et ligne cités sont vérifiés dans le dépôt ; "
          "repli sur le pré-scan si un agent échoue.", "",
          "| Axe | Pistes pré-scan | Écartées | Constats | Emplacements vérifiés | Tours | Durée | Coût |",
          "|---|---|---|---|---|---|---|---|"]
    for key, label, icon in AXES:
        r, c, a = results[key], checks[key], agent_stats[key]
        ok = c["locations"] - c["invalid"]
        dur = f"{a['seconds']:.0f}s" if a["seconds"] else "–"
        cost = f"${a['cost']:.2f}" if a["cost"] else "–"
        L.append(f"| {icon} {label} | {nb_pre[key]} | {len(r.get('discarded') or [])} | {len(r['findings'])} | "
                 f"{ok}/{c['locations']} | {a['turns'] or '–'} | {dur} | {cost} |")
    L += ["", "Sévérités : 🔴 critique (exploitable / bloquant) · 🟠 majeure (à corriger vite) · 🟡 mineure (bonne pratique).",
          "Score par axe : donné par l'agent (0-100) ; à défaut 100 − 15×critique − 5×majeure − 1×mineure.", ""]

    with open(os.path.join(out, "RAPPORT.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(L))
    with open(os.path.join(out, "rapport.json"), "w", encoding="utf-8") as fh:
        json.dump({"repo": name, "run": run, "global_score": glob, "grade": grade, "inventory": inv,
                   "axes": results, "validation": checks, "agents": agent_stats}, fh, ensure_ascii=False, indent=2)
    inv_total = sum(c["invalid"] for c in checks.values())
    print(f"render: note {grade} ({glob}), {sum(total.values())} constats, {inv_total} emplacements invalides retirés")


if __name__ == "__main__":
    main()
