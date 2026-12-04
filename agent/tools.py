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
import shutil
import sys

sys.path.insert(0, os.path.dirname(__file__))
import audit  # noqa: E402
import improve  # noqa: E402
import scan  # noqa: E402

MAX_ROUNDS = 5
MODELS = ("- Modèles : sous-agents Claude Code de la commande `/audit` (`.claude/agents/audit-*.md` : auditeurs `sonnet`, "
          "relecteurs et consolidation `opus`, axe sécurité sur le modèle de la session, Mythos 5.2 si elle est lancée avec "
          "`claude --model claude-mythos-5-2`).")
SCHEMAS = {"auditeur": audit.FINDINGS_SCHEMA, "coherence": audit.CROSS_SCHEMA, "relecteur": improve.CRITIC_SCHEMA,
           "consolidation": audit.CONSOLIDATE_SCHEMA}


def fail(msg):
    print(json.dumps({"error": msg}, ensure_ascii=False))
    sys.exit(1)


def _write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf-8").write(text)


def valid(obj, schema):
    """The subset of JSON Schema our schemas use: object/required/properties, array/items, string, integer, enum.
    `claude -p --json-schema` enforces it in improve.py; sub-agents write their JSON by hand, so it is checked here."""
    t = schema.get("type")
    if "enum" in schema and obj not in schema["enum"]:
        return False
    if t == "object":
        return isinstance(obj, dict) and all(k in obj for k in schema.get("required", [])) and all(
            valid(obj[k], s) for k, s in schema.get("properties", {}).items() if k in obj)
    if t == "array":
        return isinstance(obj, list) and all(valid(x, schema.get("items", {})) for x in obj)
    if t == "string":
        return isinstance(obj, str)
    if t == "integer":
        return isinstance(obj, int) and not isinstance(obj, bool)
    return True


def _answer(path, schema):
    """A sub-agent's answer if it is JSON that fits its schema, else None: counted as a failed call, like in improve.py."""
    try:
        text = open(path, encoding="utf-8").read()
        obj = json.loads(text[text.index("{"):text.rindex("}") + 1])  # tolerate a stray sentence or a ```json fence
    except (OSError, ValueError):
        return None
    return obj if valid(obj, SCHEMAS[schema]) else None


def _load(out):
    st = json.load(open(os.path.join(out, "state.json"), encoding="utf-8"))
    scan.scan(st["root"], list(scan.inventory(st["root"])))  # refill the known secret values: every output is masked by value
    audit.LEARNED = os.path.join(out, "learned.md")  # rules proposed by this run's critics, deduplicated like improve.learn
    return st


def _save(out, st):
    _write(os.path.join(out, "state.json"), json.dumps(audit._redact_all(st), ensure_ascii=False, indent=1))


def _say(obj):
    print(json.dumps(obj, ensure_ascii=False, indent=1))


def prepare(repo, out):
    root = os.path.abspath(repo)
    if not os.path.isdir(root):
        fail(f"dépôt introuvable : {root} (cloner d'abord dans targets/)")
    out = out or os.path.join(audit.ROOT, "runs", os.path.basename(root))
    for d in ("answers", "prompts", "schemas"):  # a previous run's answers must never be read as this run's
        shutil.rmtree(os.path.join(out, d), ignore_errors=True)
    os.makedirs(out, exist_ok=True)
    shutil.copyfile(audit.LEARNED, os.path.join(out, "learned.md"))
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
          "scanner": p["findings"], "findings": p["findings"], "hints": [[r, a, h] for (r, a), h in p["hints"].items()],
          "profile": p["profile"], "jobs": jobs, "coherence": cross, "round": 0, "pending": False,
          "active": list(audit.AXIS_LABEL), "rejected": [], "removed": [], "added": 0, "moved": 0, "rows": [],
          "review_failed": 0, "rules": []}
    _save(out, st)
    _say({"out": out, "jobs": jobs, "coherence": cross, "next": f"python3 agent/tools.py collect {out}"})


def collect(out):
    st = _load(out)
    if st["round"] > 0:
        fail("la relecture a commencé : relancer collect mélangerait deux numérotations (refaire prepare)")
    hints = {(r, a): h for r, a, h in st["hints"]}
    findings, dropped, discarded, calls, failed = list(st["scanner"]), 0, [], 0, 0  # idempotent: restart from the scanners
    for j in st["jobs"]:
        res = _answer(j["answer"], "auditeur")
        calls += 1
        if res is None:
            failed += 1
            continue
        lines = audit.numbered_lines(st["root"], j["file"])[0]
        kept, d, disc, _ = audit.audit_apply(j["file"], j["axis"], lines, res, hints.get((j["file"], j["axis"])))
        findings, dropped, discarded = findings + kept, dropped + d, discarded + disc
    functional = []
    if st["coherence"]:
        res = _answer(st["coherence"]["answer"], "coherence")
        calls, failed = calls + 1, failed + (res is None)
        functional = audit.crossfile_apply(st["root"], st["sources"], res) if res else []
    st["calls"], st["failed"], st["findings"] = calls, failed, audit.dedupe(findings)
    st["stats"] = {"files": st["files"], "dropped_unverified": dropped, "regex_hints": sum(len(h) for h in hints.values()),
                   "discarded": discarded, "functional": functional, "profile": st["profile"], "models": MODELS}
    audit.write_report(st["findings"], dict(st["stats"], llm_calls=calls, llm_failed=failed), st["name"], out)  # numbers F001..
    _save(out, st)
    _say({"findings": len(st["findings"]), "rejected_unverified": dropped, "failed_answers": failed,
          "next": f"python3 agent/tools.py review {out}"})


def review(out):
    st = _load(out)
    if "stats" not in st:
        fail("lancer collect avant review")
    if st["pending"]:  # asked again before merge: same round, same prompts
        return _say({"continue": True, "round": st["round"], "repo_root": st["root"], "reviews": st["reviews"],
                     "next": f"python3 agent/tools.py merge {out}"})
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
    st["pending"] = True
    _save(out, st)
    _say({"continue": True, "round": st["round"], "repo_root": st["root"], "reviews": st["reviews"],
          "next": f"python3 agent/tools.py merge {out}"})


def merge(out):
    st = _load(out)
    if not st["pending"]:
        fail("aucun round en attente : lancer review, puis les relecteurs, avant merge")
    crit = {"misses": [], "false_positives": [], "new_rules": [], "failed": []}
    for r in st["reviews"]:
        res = _answer(r["answer"], "relecteur")
        if res is None:
            st["review_failed"] += 1
            crit["failed"].append(r["axis"])
            continue
        res = improve.critic_tag(r["axis"], res)
        for k in ("misses", "false_positives", "new_rules"):
            crit[k] += res[k]
    root = os.path.realpath(st["root"])
    for m in crit["misses"]:  # sub-agents explore with absolute paths; findings keep paths relative to the repo
        path = os.path.realpath(m["file"]) if os.path.isabs(m["file"]) else ""
        if path.startswith(root + os.sep):
            m["file"] = os.path.relpath(path, root)
    byid = {f["id"]: f for f in st["findings"]}
    moved_before = {i: f["axis"] for i, f in byid.items()}
    rejected = {(f, ln, a): d for f, ln, a, d in st["rejected"]}
    findings, fp, added, moved = improve.merge(st["root"], st["findings"], crit, rejected)
    rules = improve.learn(crit["new_rules"])  # into this run's copy of the rules: deduplicated, shown to the next round
    news = improve.news_by_axis(st["active"], added, fp, moved_before, byid, rules)
    st["rows"].append(f"| {st['round']} | {', '.join(audit.AXIS_LABEL[a] for a in st['active'])} | {len(added)} | {len(fp)} | {moved} | {len(rules)} |")
    st["active"] = [a for a in st["active"] if news[a] and a not in crit["failed"]]
    st["rejected"] = [[*k, d] for k, d in rejected.items()]
    st["removed"] += [{"loc": audit.loc(f), "rule_id": f["rule_id"], "description": f["description"], "reason": why} for f, why in fp.values()]
    st["added"] += len(added)
    st["moved"] += moved
    st["rules"] += rules
    st["findings"], st["pending"] = findings, False
    audit.write_report(st["findings"], dict(st["stats"], llm_calls=st["calls"], llm_failed=st["failed"]), st["name"], out)
    _save(out, st)
    more = bool(st["active"]) and st["round"] < MAX_ROUNDS
    _say({"round": st["round"], "added": len(added), "removed": len(fp), "moved": moved, "new_rules": len(rules),
          "missing_answers": crit["failed"], "still_active": st["active"], "continue": more,
          "next": f"python3 agent/tools.py {'review' if more else 'consolidate'} {out}"})


def consolidate(out):
    st = _load(out)
    if st["pending"]:
        fail("un round de relecture n'est pas fusionné : lancer merge d'abord")
    if len(st["findings"]) < 2:  # same rule as audit.consolidate: nothing to group
        return _say({"skip": True, "next": f"python3 agent/tools.py finish {out}"})
    path = os.path.join(out, "prompts", "consolidation.md")
    _write(path, audit.consolidate_prompt(st["findings"])[0])
    _say({"prompt": path, "answer": os.path.join(out, "answers", "consolidation.json"),
          "schema": os.path.join(out, "schemas", "consolidation.json"), "next": f"python3 agent/tools.py finish {out}"})


def finish(out):
    st = _load(out)
    empty = {"groups": 0, "severity_changes": 0, "dropped": []}
    res, final, cons = None, st["findings"], empty
    if len(st["findings"]) >= 2:
        _, byid = audit.consolidate_prompt(st["findings"])  # same ids as the prompt the sub-agent answered
        res = _answer(os.path.join(out, "answers", "consolidation.json"), "consolidation")
        final, cons = audit.consolidate_apply(byid, res) if res else (st["findings"], empty)
    stop = ("plus aucune information nouvelle sur aucun axe" if not st["active"] else
            f"plafond de {MAX_ROUNDS} rounds atteint (axes encore actifs : {', '.join(st['active'])})" if st["round"] >= MAX_ROUNDS
            else "relecture interrompue avant épuisement")
    stats = dict(st["stats"], consolidation=cons, llm_calls=st["calls"], llm_failed=st["failed"], rounds=st["round"], stop=stop,
                 critic_removed=len(st["removed"]), critic_added=st["added"], critic_moved=st["moved"])
    missing = [f"{st['review_failed']} réponse(s) de relecteur" if st["review_failed"] else "",
               "la consolidation" if len(st["findings"]) >= 2 and res is None else ""]
    extra = "\n".join([
        "- Orchestration 100 % agent : commande `/audit` de Claude Code, un sous-agent par appel, mêmes prompts (`agent/prompts/`) "
        "que `agent/improve.py`. Étapes déterministes par `agent/tools.py`.",
        f"- Relecture en boucle : {st['round']} round(s), arrêt : {stop}. {len(st['removed'])} faux positifs retirés, "
        f"{st['moved']} constats changés d'axe, {st['added']} oublis ajoutés (extrait vérifié dans le code), "
        f"{len(st['rules'])} règle(s) proposée(s) dans `learned.md` du dossier de sortie.",
        *([f"- Réponses manquantes ou hors schéma : {', '.join(m for m in missing if m)}."] if any(missing) else []), "",
        "| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles proposées |",
        "|---|---|---|---|---|---|", *st["rows"],
        *([f"\n<details><summary>{len(st['removed'])} constats retirés par la relecture</summary>\n"]
          + [f"- `{r['loc']}` ({r['rule_id']}) {r['description']} — **raison** : {r['reason']}" for r in st["removed"]]
          + ["\n</details>"] if st["removed"] else [])])
    audit.write_report(final, stats, st["name"], out, extra_md=extra)  # masks every secret, by pattern and by value
    _say({"report": os.path.join(out, "report.md"), "findings": len(final), "grade": audit.scores_for(final)[2],
          "rounds": st["round"], "stop": stop, "failed_answers": st["failed"] + st["review_failed"] + (len(st["findings"]) >= 2 and res is None)})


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
