"""Offline self-checks (no LLM call): python3 tests/test_agent.py
After an intentional change to a prompt or a checklist: python3 tests/test_agent.py --write-golden"""
import json
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "agent"))
import audit  # noqa: E402
import improve  # noqa: E402
import llm  # noqa: E402
import prescan  # noqa: E402
import scan  # noqa: E402

F = lambda **k: dict({"rule_id": "X-01", "axis": "security", "severity": "majeure", "file": "a.js", "line": 1,
                      "snippet": "eval(req.query.x)", "description": "d", "fix": "f", "source": "llm"}, **k)


FIX = os.path.join(audit.ROOT, "tests", "fixtures", "shop-piege")
GOLDEN = os.path.join(audit.ROOT, "tests", "fixtures", "prompts-golden.json")


def render_all():
    """Every prompt rendered on the trap fixture with frozen inputs: offline (no npm audit), no learned rules (they grow
    each run), generated assets ignored. The text then only changes when a prompt or a checklist changes."""
    saved = prescan.npm_audit, audit.LEARNED, set(scan.KNOWN_SECRETS)
    prescan.npm_audit = lambda *a, **k: None
    audit.LEARNED = os.path.join(FIX, "no-learned-rules.md")
    scan.KNOWN_SECRETS.clear()
    try:
        p = audit.prepare(FIX, [(r, n) for r, n in scan.inventory(FIX) if "/img/" not in r])
        out = {}
        for rel, axis in p["jobs"]:
            out[f"auditeur:{rel}:{axis}"] = audit.prompt_for(rel, axis, audit.numbered_lines(FIX, rel)[1], p["tree"],
                                                             p["hints"].get((rel, axis)), p["known"].get((rel, axis)), p["ctx"][axis])
        out["auditeur:minimal"] = audit.prompt_for("a.js", "green", "   1 | x", "a.js (1 o)")
        refs, routes = audit.cross_inputs(FIX, p["sources"])
        out["coherence"] = audit.crossfile_prompt(refs, routes, p["tree"])
        fs = [dict(f, id=f"F{i:03d}") for i, f in enumerate(p["findings"], 1)]
        rejected = [f"[{f['axis']}] {audit.loc(f)} {f['description'][:120]}" for f in fs]
        for axis in audit.AXIS_LABEL:
            for rnd in (1, 2):
                out[f"relecteur:{axis}:r{rnd}"] = improve.critic_prompt(axis, fs, rejected, rnd, p["profile"])
            out[f"relecteur:{axis}:vide"] = improve.critic_prompt(axis, [], (), 2, None)
        out["consolidation"] = audit.consolidate_prompt(fs)[0]
        return out
    finally:
        prescan.npm_audit, audit.LEARNED = saved[0], saved[1]
        scan.KNOWN_SECRETS.clear()
        scan.KNOWN_SECRETS.update(saved[2])


class T(unittest.TestCase):
    def test_agent_cli_runs_the_whole_pipeline_with_stub_subagents(self):
        import tempfile
        import tools
        out, saved = tempfile.mkdtemp(), (prescan.npm_audit, audit.LEARNED)
        prescan.npm_audit = lambda *a, **k: None
        dump = lambda path, obj: tools._write(path, json.dumps(obj))
        state = lambda: json.load(open(os.path.join(out, "state.json")))
        try:
            tools.prepare(FIX, out)
            stale = state()["jobs"][0]["answer"]
            dump(stale, {"findings": []})
            tools.prepare(FIX, out)  # a new run never reads the previous run's answers
            self.assertFalse(os.path.exists(stale))
            st = state()
            jobs = {(j["file"], j["axis"]): j for j in st["jobs"]}
            ok = {"rule_id": "SEC-05", "severity": "critique", "line": 1, "snippet": "exec('ping -c 1 ' + req.query.host",
                  "description": "injection de commande", "fix": "execFile"}
            dump(jobs[("server/app.js", "security")]["answer"], {"findings": [ok, dict(ok, snippet="nowhere(in.this.file)")]})
            bad = ("public/index.html", "green")
            dump(jobs[bad]["answer"], {"findings": [dict(ok, severity="haute")]})  # out of schema: a failed call, not a crash
            for k, j in jobs.items():
                if k not in {("server/app.js", "security"), ("public/app.js", "green"), bad}:  # public/app.js: no answer
                    dump(j["answer"], {"findings": []})
            if st["coherence"]:
                dump(st["coherence"]["answer"], "pas du JSON")
            tools.collect(out)
            st = state()
            self.assertEqual(st["stats"]["dropped_unverified"], 1)  # the invented snippet is rejected
            self.assertEqual(st["failed"], 2 + bool(st["coherence"]))  # missing + out of schema (+ garbage) are counted
            sec05 = next(f for f in st["findings"] if f["rule_id"] == "SEC-05")
            self.assertEqual(sec05["line"], 14)  # snapped to where the snippet really is
            miss = {"rule_id": "SEC-04", "severity": "critique", "file": os.path.join(FIX, "server/app.js"), "line": 11,
                    "snippet": "SELECT * FROM users WHERE id = '\" + req.query.id", "description": "injection SQL", "fix": "requête paramétrée"}
            rule = {"severity": "mineure", "rule": "Toujours vérifier une chose générique dans un fichier."}
            answers = {1: {"security": {"misses": [miss], "false_positives": [{"id": sec05["id"], "reason": "test"}], "new_rules": [rule]},
                           "a11y": {"misses": [], "false_positives": [], "new_rules": [dict(rule, rule="Règle a11y générique.")]}},
                       2: {"security": {"misses": [dict(ok, file="server/app.js", line=14)], "false_positives": [], "new_rules": [rule]},
                           "a11y": {"misses": [], "false_positives": [], "new_rules": [dict(rule, rule="Règle a11y générique.")]}}}
            for rnd in (1, 2):
                tools.review(out)
                tools.review(out)  # asked twice before merge: same round, nothing lost
                st = state()
                self.assertEqual(st["round"], rnd)
                for r in st["reviews"]:
                    a = answers[rnd].get(r["axis"], {"misses": [], "false_positives": [], "new_rules": []})
                    dump(r["answer"], dict(a, score=7))
                tools.merge(out)
                if rnd == 1:
                    with self.assertRaises(SystemExit):
                        tools.merge(out)  # nothing pending: refusing beats re-applying stale F-ids
                    st = state()
                    added = [f for f in st["findings"] if f["rule_id"] == "SEC-04" and f["source"] == "critic"]
                    self.assertEqual([f["file"] for f in added], ["server/app.js"])  # absolute path normalised
                    self.assertFalse(any(f["rule_id"] == "SEC-05" for f in st["findings"]))  # the targeted id was removed
            st = state()
            self.assertEqual((st["round"], st["active"], len(st["rules"])), (2, [], 2))  # removed miss and duplicate rules: dry
            tools.consolidate(out)
            n = len(state()["findings"])
            dump(os.path.join(out, "answers", "consolidation.json"), {"groups": [{"ids": ["C001", "C002"], "axis": "security",
                 "severity": "critique", "description": "groupe", "fix": "f"}], "severity_changes": [], "not_findings": []})
            tools.finish(out)
            self.assertEqual(len(json.load(open(os.path.join(out, "findings.json")))["findings"]), n - 1)
            report = open(os.path.join(out, "report.md"), encoding="utf-8").read()
            self.assertIn("2 round(s), arrêt : plus aucune information nouvelle", report)
            for f in ("report.md", "findings.json", "state.json"):
                text = open(os.path.join(out, f), encoding="utf-8").read()
                for secret in ("hunter2pass", "9f8Kd2LmQx7R", "abcdefghijklmnop1234"):
                    self.assertNotIn(secret, text, f)  # fixture secrets masked everywhere, state included
        finally:
            prescan.npm_audit, audit.LEARNED = saved

    def test_prompt_renderer_is_strict_and_verbatim(self):
        with self.assertRaises(ValueError):
            llm.prompt("coherence", urls="a", routes="b")  # {{arborescence}} left without a value
        with self.assertRaises(ValueError):
            llm.prompt("coherence", urls="a", routes="b", arborescence="c", typo="d")  # value no slot uses
        text = llm.prompt("coherence", urls="{{routes}} ${x} $_GET['id'] {a}", routes="r", arborescence="t")
        self.assertIn("{{routes}} ${x} $_GET['id'] {a}", text)  # one pass: values are never re-read as slots
        self.assertNotIn("{{", text.replace("{{routes}}", ""))

    def test_prompts_render_exactly_like_the_frozen_reference(self):
        golden = json.load(open(GOLDEN, encoding="utf-8"))
        got = render_all()
        self.assertEqual(sorted(got), sorted(golden))
        for k, text in golden.items():
            self.assertEqual(got[k], text, k)

    def test_markdown_never_renders_html_from_findings(self):
        text = 'Remplacer <div onclick="x()"> par `<button type="button">` <input>\n<details><summary>2 pistes</summary>\n</details>'
        out = audit.md_safe(text)
        self.assertEqual(out.splitlines()[0], 'Remplacer &lt;div onclick="x()"> par `<button type="button">` &lt;input>')
        self.assertEqual(out.splitlines()[1:], ["<details><summary>2 pistes</summary>", "</details>"])
        self.assertEqual(audit.md_safe(out), out)

    def test_scanner_findings_get_the_checklist_fix_once(self):
        import tempfile
        ref = audit.rule_fixes()["A11Y-01"]
        self.assertTrue(ref and not ref.rstrip().endswith("]"))
        f = {"rule_id": "A11Y-01", "axis": "a11y", "severity": "majeure", "file": "a.html", "line": 1,
             "snippet": "<img src=x>", "description": "d", "fix": "Ajouter un alt.", "source": "scanner"}
        out = tempfile.mkdtemp()
        stats = {"files": 1, "llm_calls": 0, "dropped_unverified": 0}
        fs = [f]
        for _ in range(2):  # improve.py writes the report once per round, on the same list
            audit.write_report(fs, dict(stats), "x", out)
        self.assertEqual(fs[0]["fix"].count(ref), 1)

    def test_verify_snaps_line_and_rejects_short_snippets(self):
        lines = ["const a = 1;", "eval(req.query.x);"]
        self.assertEqual(audit.verify(F(line=1), lines)["line"], 2)
        self.assertIsNone(audit.verify(F(snippet="</div>"), lines))
        self.assertIsNone(audit.verify(F(snippet="eval(something_else)"), lines))

    def test_redact_known_value_and_placeholders(self):
        scan.KNOWN_SECRETS.add("gk_live_0123456789abcdef")
        self.assertEqual(scan.redact("clé gk_live_0123456789abcdef en clair"), "clé gk_l*** en clair")
        self.assertTrue(scan._PLACEHOLDER.search("remplacer-par-une-longue-chaine"))
        scan.KNOWN_SECRETS.add("gk_live_ffffffffffffffffffff")  # same prefix: both keys and the bare prefix masked
        self.assertEqual(scan.redact("a=gk_live_ffffffffffffffffffff b=gk_live_"), "a=gk_l*** b=gk_l***")
        self.assertEqual(scan.redact("mot de passe : demo-1234, à changer"), "mot de passe : demo***, à changer")
        self.assertEqual(scan.redact("mot de passe : haché en SHA1"), "mot de passe : haché en SHA1")
        scan.KNOWN_SECRETS.add("covoit-secret-2024")
        self.assertEqual(scan.redact("appli de covoiturage, clé covoit-secret-2024"), "appli de covoiturage, clé covo***")

    def test_consolidate_groups_only_known_ids(self):
        fs = [F(file=".env", line=2, severity="critique"), F(file="server.js", line=14), F(axis="green", rule_id="GREEN-01")]
        old = llm.ask
        llm.ask = lambda *a, **k: {"groups": [{"ids": ["C001", "C002", "C999"], "axis": "security", "severity": "critique",
                                               "description": "m", "fix": "x"}],
                                   "severity_changes": [{"id": "C003", "severity": "mineure", "reason": "r"}]}
        try:
            out, st = audit.consolidate(fs)
        finally:
            llm.ask = old
        self.assertEqual((st["groups"], st["severity_changes"]), (1, 1))
        self.assertEqual(len(out), 2)
        self.assertEqual(len(out[0]["locations"]), 2)
        self.assertEqual(out[1]["severity"], "mineure")

    def test_critic_cannot_remove_measured_facts(self):
        fs = [F(id="F001", source="scanner", rule_id="GREEN-01"), F(id="F002"), F(id="F003", source="scanner", rule_id="SEC-01")]
        crit = {"false_positives": [{"id": i, "reason": "r"} for i in ("F001", "F002", "F003")], "misses": []}
        final, fp, added, moved = improve.merge("/nonexistent", fs, crit)
        self.assertEqual([f["id"] for f in final], ["F001"])

    def test_committed_reports_do_not_leak_target_secrets(self):
        targets = os.path.join(audit.ROOT, "targets")
        if not os.path.isdir(targets):
            self.skipTest("no targets/ cloned")
        for t in os.listdir(targets):
            scan.scan(os.path.join(targets, t), list(scan.inventory(os.path.join(targets, t))))
        for d, _, files in os.walk(os.path.join(audit.ROOT, "reports")):
            for name in files:
                text = open(os.path.join(d, name), encoding="utf-8", errors="replace").read()
                leaks = [v[:4] + "***" for v in scan.KNOWN_SECRETS if v in text]
                self.assertEqual(leaks, [], os.path.join(d, name))

    def test_profile_finds_stack_and_only_subject_sources(self):
        root = os.path.join(audit.ROOT, "tests", "fixtures", "shop-piege")
        p = prescan.profile(root, list(scan.inventory(root)))
        self.assertIn("Express", p["frameworks"])
        self.assertIn("MySQL", p["données"])
        hosts = {u.split("/")[2] for refs in p["référentiels"].values() for _, u in refs}
        self.assertLessEqual(hosts, {"accessibilite.numerique.gouv.fr", "www.w3.org", "developer.mozilla.org", "top10.owasp.org",
                                     "cheatsheetseries.owasp.org", "github.com", "semgrep.dev",
                                     "ecoresponsable.numerique.gouv.fr", "www.ecoindex.fr"})
        self.assertIn("SQL Injection Prevention", prescan.profile_text(p, "security"))

    def test_review_loop_stops_when_dry(self):
        root = os.path.join(audit.ROOT, "tests", "fixtures", "shop-piege")
        miss = F(file="server/app.js", line=14, snippet="exec('ping -c 1 ' + req.query.host", rule_id="SEC-05")
        calls = []

        def fake_critic(root, findings, axes, rejected, rnd, prof):
            calls.append(list(axes))
            return {"misses": [dict(miss, axis="security")] if rnd == 1 else [], "false_positives": [], "new_rules": [],
                    "score": "n/a", "failed": []}
        old = improve.critic, improve.learn, audit.write_report
        ids = lambda fs, *a, **k: [f.__setitem__("id", f"F{i:03d}") for i, f in enumerate(fs, 1)]  # write_report numbers findings
        improve.critic, improve.learn, audit.write_report = fake_critic, lambda r: [], ids
        try:
            fs, loop = improve.review_until_dry(root, [], {}, "x", "/tmp", 5)
        finally:
            improve.critic, improve.learn, audit.write_report = old
        self.assertEqual(calls, [["a11y", "security", "green"], ["security"]])  # silent axes stop after round 1
        self.assertEqual((loop["rounds"], len(loop["added"])), (2, 1))
        self.assertIn("plus aucune information", loop["stop"])

    def test_contrast_formula(self):
        self.assertAlmostEqual(prescan.contrast((255, 255, 255), (0, 0, 0)), 21, places=1)
        self.assertAlmostEqual(prescan.contrast(prescan.parse_color("#fff"), prescan.parse_color("#8bc34a")), 2.10, places=1)


if __name__ == "__main__":
    if "--write-golden" in sys.argv:
        json.dump(render_all(), open(GOLDEN, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"référence réécrite : {GOLDEN}")
    else:
        unittest.main()
