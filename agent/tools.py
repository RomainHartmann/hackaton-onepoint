"""Deterministic steps of the agent-only orchestrator (/audit in Claude Code), as a CLI.

Claude Code's sub-agents do every LLM step with the same agent/prompts/*.md; this CLI does the rest by calling the
pipeline's own functions (no new logic): pre-scan and profile, snippet verification, merges, secret masking, report.
State lives in runs/<repo>/ (ignored by git). The official reports stay those of agent/improve.py.

  python3 agent/tools.py prepare targets/<repo>   # pre-scan, profile, one prompt per file x axis (+ cross-file)
  python3 agent/tools.py collect runs/<repo>      # verify the auditors' answers, merge, interim report
  python3 agent/tools.py review runs/<repo>       # next round: one critic prompt per still-active axis
  python3 agent/tools.py merge runs/<repo>        # verify misses, apply removals, say whether to loop again
  python3 agent/tools.py consolidate runs/<repo>  # consolidation prompt
  python3 agent/tools.py finish runs/<repo>       # apply it, mask secrets, write runs/<repo>/report.md
"""
import argparse
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import audit  # noqa: E402
import improve  # noqa: E402
import scan  # noqa: E402

MAX_ROUNDS = 5
MODELS = ("- Modèles : sous-agents Claude Code de la session `/audit` (pour la sécurité sur Mythos 5.2, lancer la session avec "
          "`claude --model claude-mythos-5-2`).")
SCHEMAS = {"auditeur": audit.FINDINGS_SCHEMA, "coherence": audit.CROSS_SCHEMA, "relecteur": improve.CRITIC_SCHEMA,
           "consolidation": audit.CONSOLIDATE_SCHEMA}


def _write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf-8").write(text)


def _answer(path):
    """A sub-agent's JSON answer, or None if it wrote nothing usable (counted as a failed call)."""
    try:
        return json.load(open(path, encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _load(out):
    st = json.load(open(os.path.join(out, "state.json"), encoding="utf-8"))
    scan.scan(st["root"], list(scan.inventory(st["root"])))  # refill the known secret values: every output is masked by value
    return st


def _save(out, st):
    _write(os.path.join(out, "state.json"), json.dumps(st, ensure_ascii=False, indent=1))


def _say(obj):
    print(json.dumps(obj, ensure_ascii=False, indent=1))


def prepare(repo, out):
    root = os.path.abspath(repo)
    out = out or os.path.join(audit.ROOT, "runs", os.path.basename(root))
    p = audit.prepare(root)
    for name, schema in SCHEMAS.items():
        _write(os.path.join(out, "schemas", f"{name}.json"), json.dumps(schema, ensure_ascii=False, indent=1))
    jobs = []
    for i, (rel, axis) in enumerate(p["jobs"], 1):
        stem = f"{i:03d}-{axis}-" + re.sub(r"[^\w.-]", "_", rel)
        prompt = os.path.join(out, "prompts", "audit", f"{stem}.md")
        _write(prompt, audit.prompt_for(rel, axis, audit.numbered_lines(root, rel)[1], p["tree"],
                                        p["hints"].get((rel, axis)), p["known"].get((rel, axis)), p["ctx"][axis]))
        jobs.append({"file": rel, "axis": axis, "prompt": prompt, "answer": os.path.join(out, "answers", "audit", f"{stem}.json"),
                     "schema": os.path.join(out, "schemas", "auditeur.json")})
    refs, routes = audit.cross_inputs(root, p["sources"])
    cross = None
    if refs and routes:
        cross = {"prompt": os.path.join(out, "prompts", "coherence.md"), "answer": os.path.join(out, "answers", "coherence.json"),
                 "schema": os.path.join(out, "schemas", "coherence.json")}
        _write(cross["prompt"], audit.crossfile_prompt(refs, routes, p["tree"]))
    st = {"root": root, "name": os.path.basename(root), "out": out, "files": len(p["files"]), "sources": p["sources"],
          "findings": p["findings"], "hints": [[r, a, h] for (r, a), h in p["hints"].items()], "profile": p["profile"],
          "jobs": jobs, "coherence": cross, "round": 0, "active": list(audit.AXIS_LABEL), "rejected": [], "removed": [],
          "added": 0, "moved": 0, "rows": [], "calls": 0, "failed": 0}
    _save(out, st)
    _say({"out": out, "jobs": jobs, "coherence": cross, "next": f"python3 agent/tools.py collect {out}"})


def collect(out):
    st = _load(out)
    hints = {(r, a): h for r, a, h in st["hints"]}
    findings, dropped, discarded = st["findings"], 0, []
    for j in st["jobs"]:
        res = _answer(j["answer"])
        st["calls"] += 1
        if res is None:
            st["failed"] += 1
            continue
        lines = audit.numbered_lines(st["root"], j["file"])[0]
        kept, d, disc, _ = audit.audit_apply(j["file"], j["axis"], lines, res, hints.get((j["file"], j["axis"])))
        findings, dropped, discarded = findings + kept, dropped + d, discarded + disc
    functional = []
    if st["coherence"]:
        st["calls"] += 1
        res = _answer(st["coherence"]["answer"])
        functional = audit.crossfile_apply(st["root"], st["sources"], res) if res else []
        st["failed"] += res is None
    st["findings"] = audit.dedupe(findings)
    st["stats"] = {"files": st["files"], "dropped_unverified": dropped, "regex_hints": sum(len(h) for h in hints.values()),
                   "discarded": discarded, "functional": functional, "profile": st["profile"]}
    st["stats"]["models"] = MODELS
    audit.write_report(st["findings"], dict(st["stats"], llm_calls=st["calls"]), st["name"], out)  # numbers the findings for the critics
    _save(out, st)
    _say({"findings": len(st["findings"]), "rejected_unverified": dropped, "failed_answers": st["failed"],
          "next": f"python3 agent/tools.py review {out}"})


def review(out):
    st = _load(out)
    if not st["active"] or st["round"] >= MAX_ROUNDS:
        return _say({"continue": False, "next": f"python3 agent/tools.py consolidate {out}"})
    st["round"] += 1
    rejected = [d for *_, d in st["rejected"]]
    st["reviews"] = []
    for axis in st["active"]:
        r = {"axis": axis, "prompt": os.path.join(out, "prompts", "review", f"r{st['round']}-{axis}.md"),
             "answer": os.path.join(out, "answers", "review", f"r{st['round']}-{axis}.json"),
             "schema": os.path.join(out, "schemas", "relecteur.json")}
        _write(r["prompt"], improve.critic_prompt(axis, st["findings"], rejected, st["round"], st["profile"]))
        st["reviews"].append(r)
    _save(out, st)
    _say({"continue": True, "round": st["round"], "repo_root": st["root"], "reviews": st["reviews"],
          "next": f"python3 agent/tools.py merge {out}"})


def merge(out):
    st = _load(out)
    crit = {"misses": [], "false_positives": [], "new_rules": [], "failed": []}
    for r in st.get("reviews", []):
        res = _answer(r["answer"])
        st["calls"] += 1
        if res is None:
            st["failed"] += 1
            crit["failed"].append(r["axis"])
            continue
        res = improve.critic_tag(r["axis"], res)
        for k in ("misses", "false_positives", "new_rules"):
            crit[k] += res.get(k, [])
    byid = {f["id"]: f for f in st["findings"]}
    moved_before = {i: f["axis"] for i, f in byid.items()}
    rejected = {(f, ln, a): d for f, ln, a, d in st["rejected"]}
    findings, fp, added, moved = improve.merge(st["root"], st["findings"], crit, rejected)
    rules = [f"- [{r['axis']}] ({r['severity']}) {r['rule'].strip()}" for r in crit["new_rules"]]
    if rules:  # proposals only: the shared agent/rules/learned.md is written by improve.py
        with open(os.path.join(out, "learned-proposals.md"), "a", encoding="utf-8") as fh:
            fh.write("".join(l + "\n" for l in rules))
    news = improve.news_by_axis(st["active"], added, fp, moved_before, byid, rules)
    st["rows"].append(f"| {st['round']} | {', '.join(audit.AXIS_LABEL[a] for a in st['active'])} | {len(added)} | {len(fp)} | {moved} | {len(rules)} |")
    st["active"] = [a for a in st["active"] if news[a] and a not in crit["failed"]]
    st["rejected"] = [[*k, d] for k, d in rejected.items()]
    st["removed"] += [{"loc": audit.loc(f), "rule_id": f["rule_id"], "description": f["description"], "reason": why} for f, why in fp.values()]
    st["added"] += len(added)
    st["moved"] += moved
    st["findings"] = findings
    audit.write_report(st["findings"], dict(st["stats"], llm_calls=st["calls"]), st["name"], out)  # renumber for the next round
    _save(out, st)
    more = bool(st["active"]) and st["round"] < MAX_ROUNDS
    _say({"round": st["round"], "added": len(added), "removed": len(fp), "moved": moved, "still_active": st["active"],
          "continue": more, "next": f"python3 agent/tools.py {'review' if more else 'consolidate'} {out}"})


def consolidate(out):
    st = _load(out)
    path = os.path.join(out, "prompts", "consolidation.md")
    _write(path, audit.consolidate_prompt(st["findings"])[0])
    _say({"prompt": path, "answer": os.path.join(out, "answers", "consolidation.json"),
          "schema": os.path.join(out, "schemas", "consolidation.json"), "next": f"python3 agent/tools.py finish {out}"})


def finish(out):
    st = _load(out)
    _, byid = audit.consolidate_prompt(st["findings"])  # same ids as the prompt the sub-agent answered
    res = _answer(os.path.join(out, "answers", "consolidation.json"))
    st["calls"] += 1
    final, cons = (audit.consolidate_apply(byid, res) if res else
                   (st["findings"], {"groups": 0, "severity_changes": 0, "dropped": []}))
    st["failed"] += res is None
    stop = "plus aucune information nouvelle sur aucun axe" if not st["active"] else f"plafond de {MAX_ROUNDS} rounds atteint"
    stats = dict(st["stats"], consolidation=cons, llm_calls=st["calls"], llm_failed=st["failed"], rounds=st["round"], stop=stop,
                 critic_removed=len(st["removed"]), critic_added=st["added"], critic_moved=st["moved"])
    extra = "\n".join([
        "- Orchestration 100 % agent : commande `/audit` de Claude Code, un sous-agent par appel, mêmes prompts (`agent/prompts/`) "
        "que `agent/improve.py`. Étapes déterministes par `agent/tools.py`.",
        f"- Relecture en boucle : {st['round']} round(s), arrêt : {stop}. {len(st['removed'])} faux positifs retirés, "
        f"{st['moved']} constats changés d'axe, {st['added']} oublis ajoutés (extrait vérifié dans le code).", "",
        "| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles proposées |",
        "|---|---|---|---|---|---|", *st["rows"],
        *([f"\n<details><summary>{len(st['removed'])} constats retirés par la relecture</summary>\n"]
          + [f"- `{r['loc']}` ({r['rule_id']}) {r['description']} — **raison** : {r['reason']}" for r in st["removed"]]
          + ["\n</details>"] if st["removed"] else [])])
    audit.write_report(final, stats, st["name"], out, extra_md=extra)  # masks every secret, by pattern and by value
    _say({"report": os.path.join(out, "report.md"), "findings": len(final), "grade": audit.scores_for(final)[2],
          "failed_answers": st["failed"]})


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare")
    p.add_argument("repo")
    p.add_argument("--out")
    for name in ("collect", "review", "merge", "consolidate", "finish"):
        sub.add_parser(name).add_argument("out")
    a = ap.parse_args()
    prepare(a.repo, a.out) if a.cmd == "prepare" else globals()[a.cmd](a.out)
