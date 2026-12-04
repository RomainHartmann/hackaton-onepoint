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
        out, saved = tempfile.mkdtemp(), prescan.npm_audit
        prescan.npm_audit = lambda *a, **k: None
        dump = lambda path, obj: tools._write(path, json.dumps(obj))
        try:
            tools.prepare(FIX, out)
            st = json.load(open(os.path.join(out, "state.json")))
            jobs = {(j["file"], j["axis"]): j for j in st["jobs"]}
            self.assertTrue(all(os.path.isfile(j["prompt"]) for j in st["jobs"]))
            ok = {"rule_id": "SEC-05", "severity": "critique", "line": 1, "snippet": "exec('ping -c 1 ' + req.query.host",
                  "description": "injection de commande", "fix": "execFile"}
            dump(jobs[("server/app.js", "security")]["answer"], {"findings": [ok, dict(ok, snippet="nowhere(in.this.file)")]})
            for k, j in jobs.items():
                if k not in {("server/app.js", "security"), ("public/app.js", "green")}:  # one answer missing on purpose
                    dump(j["answer"], {"findings": []})
            if st["coherence"]:
                dump(st["coherence"]["answer"], {"findings": []})
            tools.collect(out)
            st = json.load(open(os.path.join(out, "state.json")))
            self.assertEqual(st["stats"]["dropped_unverified"], 1)  # the invented snippet is rejected
            self.assertTrue(any(f.get("rule_id") == "SEC-05" and f["line"] == 14 for f in st["findings"]))  # line snapped
            miss = {"rule_id": "SEC-04", "severity": "critique", "file": "server/app.js", "line": 11,
                    "snippet": "SELECT * FROM users WHERE id = '\" + req.query.id", "description": "injection SQL", "fix": "requête paramétrée"}
            for rnd in (1, 2):
                tools.review(out)
                st = json.load(open(os.path.join(out, "state.json")))
                for r in st["reviews"]:
                    dump(r["answer"], {"misses": [miss] if rnd == 1 and r["axis"] == "security" else [], "false_positives": [],
                                       "new_rules": [], "score": 7})
                tools.merge(out)
            st = json.load(open(os.path.join(out, "state.json")))
            self.assertEqual((st["round"], st["added"], st["active"]), (2, 1, []))  # round 2 brought nothing: dry
            tools.consolidate(out)
            dump(os.path.join(out, "answers", "consolidation.json"), {"groups": [], "severity_changes": [], "not_findings": []})
            tools.finish(out)
            report = open(os.path.join(out, "report.md"), encoding="utf-8").read()
            self.assertIn("2 round(s), arrêt : plus aucune information nouvelle", report)
            self.assertIn("dont 1 en échec", report)  # the missing answer is counted, not hidden
            self.assertNotIn("hunter2pass", report)  # fixture secret masked by value
        finally:
            prescan.npm_audit = saved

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
